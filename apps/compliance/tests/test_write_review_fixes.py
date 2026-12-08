import datetime as dt
import threading
from collections.abc import Callable
from typing import Any
from unittest import mock

import pytest
from django.core.exceptions import ValidationError
from django.db import DatabaseError, connection
from django.db.models import ProtectedError
from django.test import Client
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoAssertNumQueries

from apps.audit.models import AuditEvent
from apps.compliance.models import Credential, StaffMember
from apps.compliance.services import (
    AlreadyRenewed,
    credential_create,
    credential_renew,
    credential_update,
    staff_create,
)
from apps.compliance.tests.factories import (
    CredentialFactory,
    CredentialTypeFactory,
    StaffMemberFactory,
)
from apps.orgs.models import Membership
from apps.orgs.services import organization_create
from apps.orgs.tests.factories import MembershipFactory
from apps.users.tests.factories import UserFactory

DATES = {"issued_on": dt.date(2026, 1, 1), "expires_on": dt.date(2028, 1, 1)}


def in_parallel(task: Callable[[], Any]) -> list[Any]:
    barrier = threading.Barrier(2)
    results: list[Any] = []

    def run() -> None:
        barrier.wait(timeout=5)
        try:
            results.append(task())
        except Exception as error:
            results.append(error)
        finally:
            connection.close()

    threads = [threading.Thread(target=run) for _ in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return results


@pytest.mark.django_db(transaction=True)
def test_two_adds_of_one_email_at_once_give_one_staff_member_and_one_422() -> None:
    membership = MembershipFactory.create()
    real_save = StaffMember.save
    barrier = threading.Barrier(2)

    def save_together(self: StaffMember, *args: Any, **kwargs: Any) -> None:
        barrier.wait(timeout=5)
        real_save(self, *args, **kwargs)

    with mock.patch.object(StaffMember, "save", save_together):
        results = in_parallel(
            lambda: staff_create(
                actor=membership.user,
                organization_id=membership.organization_id,
                full_name="Ana Diaz",
                email="ana@example.com",
                job_title="Nurse",
            )
        )

    errors = [result for result in results if isinstance(result, ValidationError)]
    assert StaffMember.objects.count() == 1
    assert [error.message_dict for error in errors] == [
        {"email": ["A staff member with this email already exists in this clinic."]}
    ]


@pytest.mark.django_db(transaction=True)
def test_two_renewals_at_once_leave_one_successor_and_one_409() -> None:
    membership = MembershipFactory.create()
    original = CredentialFactory.create(
        staff_member__organization=membership.organization
    )

    results = in_parallel(
        lambda: credential_renew(
            actor=membership.user,
            organization_id=membership.organization_id,
            credential_id=original.pk,
            identifier="NEW",
            **DATES,
        )
    )

    assert sorted(type(result).__name__ for result in results) == [
        "AlreadyRenewed",
        "Credential",
    ]
    assert Credential.objects.filter(supersedes=original).count() == 1


@pytest.mark.django_db
def test_an_edit_reads_the_credential_under_its_lock() -> None:
    membership = MembershipFactory.create()
    credential = CredentialFactory.create(
        staff_member__organization=membership.organization
    )

    with CaptureQueriesContext(connection) as queries:
        credential_update(
            actor=membership.user,
            organization_id=membership.organization_id,
            credential_id=credential.pk,
            identifier="X",
            **DATES,
        )

    reads = [
        query["sql"]
        for query in queries.captured_queries
        if query["sql"].startswith('SELECT "compliance_credential"')
    ]
    assert reads
    assert "FOR UPDATE" in reads[0]
    assert all("SKIP LOCKED" not in sql and "NOWAIT" not in sql for sql in reads)


@pytest.mark.django_db
def test_a_renewed_credential_cannot_be_edited() -> None:
    membership = MembershipFactory.create()
    original = CredentialFactory.create(
        staff_member__organization=membership.organization
    )
    credential_renew(
        actor=membership.user,
        organization_id=membership.organization_id,
        credential_id=original.pk,
        identifier="NEW",
        **DATES,
    )

    with pytest.raises(AlreadyRenewed):
        credential_update(
            actor=membership.user,
            organization_id=membership.organization_id,
            credential_id=original.pk,
            identifier="EDITED",
            **DATES,
        )


def create(membership: Membership) -> Credential:
    staff_member = StaffMemberFactory.create(organization=membership.organization)
    return credential_create(
        actor=membership.user,
        organization_id=membership.organization_id,
        staff_member_id=staff_member.pk,
        credential_type_id=CredentialTypeFactory.create().pk,
        identifier="BLS-1",
        **DATES,
    )


def update(membership: Membership) -> Credential:
    credential = CredentialFactory.create(
        staff_member__organization=membership.organization, identifier="BEFORE"
    )
    return credential_update(
        actor=membership.user,
        organization_id=membership.organization_id,
        credential_id=credential.pk,
        identifier="AFTER",
        **DATES,
    )


def renew(membership: Membership) -> Credential:
    credential = CredentialFactory.create(
        staff_member__organization=membership.organization
    )
    return credential_renew(
        actor=membership.user,
        organization_id=membership.organization_id,
        credential_id=credential.pk,
        identifier="NEW",
        **DATES,
    )


@pytest.mark.django_db
@pytest.mark.parametrize("write", [create, update, renew])
def test_a_failed_credential_write_changes_nothing(
    write: Callable[[Membership], Credential],
) -> None:
    membership = MembershipFactory.create()
    with mock.patch.object(AuditEvent, "save", side_effect=DatabaseError):
        rows_before = list(Credential.objects.values_list("id", "identifier"))
        with pytest.raises(DatabaseError):
            write(membership)

    rows_after = list(Credential.objects.values_list("id", "identifier"))
    assert [row for row in rows_after if row[1] in {"BLS-1", "AFTER", "NEW"}] == []
    assert len(rows_after) - len(rows_before) <= 1
    assert not AuditEvent.objects.exists()


@pytest.mark.django_db
def test_a_clinic_with_audit_history_cannot_be_deleted() -> None:
    clinic = organization_create(actor=UserFactory.create(), name="Northside Clinic")

    with pytest.raises(ProtectedError):
        clinic.delete()


@pytest.mark.django_db
def test_an_edit_without_an_identifier_is_refused(client: Client) -> None:
    membership = MembershipFactory.create()
    credential = CredentialFactory.create(
        staff_member__organization=membership.organization, identifier="KEEP"
    )
    client.force_login(membership.user)

    response = client.patch(
        f"/api/organizations/{membership.organization_id}/credentials/{credential.pk}",
        {"issued_on": "2026-01-01", "expires_on": "2028-01-01"},
        content_type="application/json",
    )

    assert response.status_code == 422
    credential.refresh_from_db()
    assert credential.identifier == "KEEP"


@pytest.mark.django_db
@pytest.mark.parametrize("rows", [1, 200])
def test_credential_types_stay_within_six_queries(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries, rows: int
) -> None:
    CredentialTypeFactory.create_batch(rows)
    client.force_login(MembershipFactory.create().user)

    with django_assert_max_num_queries(6):
        response = client.get("/api/credential-types")

    assert len(response.json()) == rows

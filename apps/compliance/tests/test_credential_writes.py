import datetime as dt
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoAssertNumQueries

from apps.audit.models import AuditEvent
from apps.compliance.models import Credential
from apps.compliance.services import (
    AlreadyRenewed,
    credential_create,
    credential_renew,
    credential_update,
)
from apps.compliance.tests.factories import (
    CredentialFactory,
    CredentialTypeFactory,
    StaffMemberFactory,
)
from apps.orgs.models import Membership
from apps.orgs.tests.factories import MembershipFactory
from config.api import api

ISSUED = dt.date(2026, 1, 1)
EXPIRES = dt.date(2028, 1, 1)
DATES = {"issued_on": ISSUED, "expires_on": EXPIRES}
JSON_DATES = {"issued_on": "2026-01-01", "expires_on": "2028-01-01"}


def clinic_credential(membership: Membership) -> Credential:
    return CredentialFactory.create(staff_member__organization=membership.organization)


def renew(membership: Membership, credential: Credential) -> Credential:
    return credential_renew(
        actor=membership.user,
        organization_id=membership.organization_id,
        credential_id=credential.pk,
        identifier="BLS-2",
        **DATES,
    )


@pytest.mark.django_db
def test_two_renewals_of_one_credential_leave_one_successor() -> None:
    membership = MembershipFactory.create()
    original = clinic_credential(membership)
    renew(membership, original)

    with pytest.raises(AlreadyRenewed):
        renew(membership, original)

    assert Credential.objects.filter(supersedes=original).count() == 1


@pytest.mark.django_db
def test_a_renewal_keeps_the_staff_member_and_type_and_is_audited() -> None:
    membership = MembershipFactory.create()
    original = clinic_credential(membership)

    renewal = renew(membership, original)

    assert renewal.supersedes == original
    assert (renewal.staff_member_id, renewal.credential_type_id) == (
        original.staff_member_id,
        original.credential_type_id,
    )
    event = AuditEvent.objects.get()
    assert (event.action, event.target_id) == ("credential.renewed", renewal.pk)
    assert event.changes == {
        "supersedes": original.pk,
        "identifier": "BLS-2",
        **JSON_DATES,
    }


@pytest.mark.django_db
def test_credential_create_records_an_audit_row() -> None:
    membership = MembershipFactory.create()
    staff_member = StaffMemberFactory.create(organization=membership.organization)
    credential_type = CredentialTypeFactory.create()

    credential = credential_create(
        actor=membership.user,
        organization_id=membership.organization_id,
        staff_member_id=staff_member.pk,
        credential_type_id=credential_type.pk,
        identifier="BLS-1",
        **DATES,
    )

    event = AuditEvent.objects.get()
    assert (event.action, event.target_id) == ("credential.created", credential.pk)
    assert event.changes == {
        "staff_member_id": staff_member.pk,
        "credential_type_id": credential_type.pk,
        "identifier": "BLS-1",
        **JSON_DATES,
    }


@pytest.mark.django_db
def test_credential_update_locks_the_row_and_audits_both_versions() -> None:
    membership = MembershipFactory.create()
    credential = clinic_credential(membership)
    before = {
        "identifier": credential.identifier,
        "issued_on": credential.issued_on.isoformat(),
        "expires_on": credential.expires_on.isoformat(),
    }

    with CaptureQueriesContext(connection) as queries:
        credential_update(
            actor=membership.user,
            organization_id=membership.organization_id,
            credential_id=credential.pk,
            identifier="BLS-9",
            **DATES,
        )

    assert any("FOR UPDATE" in query["sql"] for query in queries.captured_queries)
    event = AuditEvent.objects.get()
    assert event.action == "credential.updated"
    assert event.changes == {
        "before": before,
        "after": {"identifier": "BLS-9", **JSON_DATES},
    }


def credentials_url(organization_id: int) -> str:
    return f"/api/organizations/{organization_id}/credentials"


@pytest.mark.django_db
def test_a_second_renewal_is_a_409(client: Client) -> None:
    membership = MembershipFactory.create()
    original = clinic_credential(membership)
    client.force_login(membership.user)
    url = f"{credentials_url(membership.organization_id)}/{original.pk}/renewal"
    body = {"identifier": "BLS-2", **JSON_DATES}

    first = client.post(url, body, content_type="application/json")
    second = client.post(url, body, content_type="application/json")

    assert first.status_code == 201
    assert second.status_code == 409
    assert second.json() == {"detail": "This credential has already been renewed."}


@pytest.mark.django_db
def test_a_credential_for_another_clinics_staff_member_is_refused(
    client: Client,
) -> None:
    membership = MembershipFactory.create()
    stranger = StaffMemberFactory.create()
    client.force_login(membership.user)

    response = client.post(
        credentials_url(membership.organization_id),
        {
            "staff_member_id": stranger.pk,
            "credential_type_id": CredentialTypeFactory.create().pk,
            "identifier": "BLS-1",
            **JSON_DATES,
        },
        content_type="application/json",
    )

    assert response.status_code == 422
    assert response.json()["errors"][0]["param"] == "staff_member_id"
    assert not Credential.objects.exists()


@pytest.mark.django_db
def test_an_expiry_before_issue_is_refused(client: Client) -> None:
    membership = MembershipFactory.create()
    credential = clinic_credential(membership)
    client.force_login(membership.user)

    response = client.patch(
        f"{credentials_url(membership.organization_id)}/{credential.pk}",
        {"identifier": "BLS-1", "issued_on": "2026-01-01", "expires_on": "2025-01-01"},
        content_type="application/json",
    )

    assert response.status_code == 422
    assert response.json()["errors"] == [
        {
            "param": "expires_on",
            "code": "expires_before_issue",
            "message": "The expiry date must come after the issue date.",
        }
    ]


@pytest.mark.django_db
@pytest.mark.parametrize("write", ["update", "renew"])
def test_another_clinics_credential_is_not_found(client: Client, write: str) -> None:
    membership = MembershipFactory.create()
    other = clinic_credential(MembershipFactory.create())
    client.force_login(membership.user)
    url = f"{credentials_url(membership.organization_id)}/{other.pk}"
    body = {"identifier": "BLS-2", **JSON_DATES}

    response = (
        client.patch(url, body, content_type="application/json")
        if write == "update"
        else client.post(f"{url}/renewal", body, content_type="application/json")
    )

    assert response.status_code == 404


def write_request(
    client: Client, membership: Membership, write: str
) -> tuple[str, str, dict[str, Any]]:
    credential = clinic_credential(membership)
    base = credentials_url(membership.organization_id)
    body: dict[str, Any] = {"identifier": "BLS-2", **JSON_DATES}
    if write == "create":
        body |= {
            "staff_member_id": credential.staff_member_id,
            "credential_type_id": credential.credential_type_id,
        }
        return "post", base, body
    if write == "update":
        return "patch", f"{base}/{credential.pk}", body
    return "post", f"{base}/{credential.pk}/renewal", body


@pytest.mark.django_db
@pytest.mark.parametrize("write", ["create", "update", "renew"])
def test_a_viewer_cannot_write_credentials(client: Client, write: str) -> None:
    membership = MembershipFactory.create(role=Membership.Role.VIEWER)
    method, url, body = write_request(client, membership, write)
    client.force_login(membership.user)

    response = getattr(client, method)(url, body, content_type="application/json")

    assert response.status_code == 403
    assert not AuditEvent.objects.exists()


@pytest.mark.django_db
@pytest.mark.parametrize("write", ["create", "update", "renew"])
def test_credential_writes_stay_within_ten_queries(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries, write: str
) -> None:
    membership = MembershipFactory.create()
    method, url, body = write_request(client, membership, write)
    client.force_login(membership.user)

    with django_assert_max_num_queries(10):
        response = getattr(client, method)(url, body, content_type="application/json")

    assert response.status_code in (200, 201)


@pytest.mark.django_db
def test_credential_types_are_listed_by_name(client: Client) -> None:
    client.force_login(MembershipFactory.create().user)
    later = CredentialTypeFactory.create(name="Tuberculosis screening")
    earlier = CredentialTypeFactory.create(name="Basic Life Support")

    response = client.get("/api/credential-types")

    assert response.status_code == 200
    assert response.json() == [
        {"id": earlier.pk, "name": "Basic Life Support"},
        {"id": later.pk, "name": "Tuberculosis screening"},
    ]


def test_credential_update_declares_its_conflict() -> None:
    schema = api.get_openapi_schema()

    update = next(
        operation
        for path in schema["paths"].values()
        for operation in path.values()
        if operation["operationId"] == "credential_update"
    )

    assert 409 in update["responses"]

from unittest import mock

import pytest
from django.db import DatabaseError
from django.test import Client
from pytest_django import DjangoAssertNumQueries

from apps.audit.models import AuditEvent
from apps.compliance.models import StaffMember
from apps.compliance.services import staff_create
from apps.compliance.tests.factories import StaffMemberFactory
from apps.orgs.models import Membership
from apps.orgs.tests.factories import MembershipFactory

ANA = {"full_name": "Ana Diaz", "email": "ana@example.com", "job_title": "Nurse"}


def staff_url(organization_id: int) -> str:
    return f"/api/organizations/{organization_id}/staff"


@pytest.mark.django_db
def test_staff_create_records_an_audit_row() -> None:
    membership = MembershipFactory.create()

    staff_member = staff_create(
        actor=membership.user, organization_id=membership.organization_id, **ANA
    )

    event = AuditEvent.objects.get()
    assert event.organization_id == membership.organization_id
    assert event.actor == membership.user
    assert event.action == "staff.created"
    assert (event.target_type, event.target_id) == (
        "compliance.staffmember",
        staff_member.pk,
    )
    assert event.changes == ANA


@pytest.mark.django_db
def test_adding_staff_returns_the_new_member(client: Client) -> None:
    membership = MembershipFactory.create()
    client.force_login(membership.user)

    response = client.post(
        staff_url(membership.organization_id), ANA, content_type="application/json"
    )

    assert response.status_code == 201
    staff_member = StaffMember.objects.get()
    assert response.json() == {"id": staff_member.pk, "is_active": True, **ANA}


@pytest.mark.django_db
def test_a_viewer_cannot_add_staff(client: Client) -> None:
    membership = MembershipFactory.create(role=Membership.Role.VIEWER)
    client.force_login(membership.user)

    response = client.post(
        staff_url(membership.organization_id), ANA, content_type="application/json"
    )

    assert response.status_code == 403
    assert response.json() == {"detail": "Only an admin of this clinic can do that."}
    assert not StaffMember.objects.exists()


@pytest.mark.django_db
def test_staff_cannot_be_added_to_another_clinic(client: Client) -> None:
    membership = MembershipFactory.create()
    other = MembershipFactory.create()
    client.force_login(membership.user)

    response = client.post(
        staff_url(other.organization_id), ANA, content_type="application/json"
    )

    assert response.status_code == 404
    assert not StaffMember.objects.exists()


@pytest.mark.django_db
def test_a_duplicate_email_in_any_case_is_refused(client: Client) -> None:
    membership = MembershipFactory.create()
    StaffMemberFactory.create(
        organization=membership.organization, email="ana@example.com"
    )
    client.force_login(membership.user)

    response = client.post(
        staff_url(membership.organization_id),
        {**ANA, "email": "Ana@Example.com"},
        content_type="application/json",
    )

    assert response.status_code == 422
    assert response.json() == {
        "errors": [
            {
                "param": "email",
                "code": "duplicate_email",
                "message": "A staff member with this email already exists in this clinic.",
            }
        ]
    }


@pytest.mark.django_db
def test_a_blank_name_is_refused_beside_its_field(client: Client) -> None:
    membership = MembershipFactory.create()
    client.force_login(membership.user)

    response = client.post(
        staff_url(membership.organization_id),
        {**ANA, "full_name": ""},
        content_type="application/json",
    )

    assert response.status_code == 422
    assert response.json() == {
        "errors": [
            {
                "param": "full_name",
                "code": "blank",
                "message": "This field cannot be blank.",
            }
        ]
    }


@pytest.mark.django_db
def test_a_failed_staff_write_leaves_no_staff_and_no_audit_row() -> None:
    membership = MembershipFactory.create()

    with (
        mock.patch.object(AuditEvent, "save", side_effect=DatabaseError),
        pytest.raises(DatabaseError),
    ):
        staff_create(
            actor=membership.user, organization_id=membership.organization_id, **ANA
        )

    assert not StaffMember.objects.exists()
    assert not AuditEvent.objects.exists()


@pytest.mark.django_db
def test_staff_create_stays_within_ten_queries(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries
) -> None:
    membership = MembershipFactory.create()
    client.force_login(membership.user)

    with django_assert_max_num_queries(10):
        response = client.post(
            staff_url(membership.organization_id), ANA, content_type="application/json"
        )

    assert response.status_code == 201


@pytest.mark.django_db
@pytest.mark.parametrize(
    "name", ["Ana\nDiaz", "Ana\rDiaz", "Ana\x0bDiaz", "Ana\x85Diaz", "Ana\u2028Diaz"]
)
def test_a_line_break_in_a_name_is_refused(client: Client, name: str) -> None:
    membership = MembershipFactory.create()
    client.force_login(membership.user)

    response = client.post(
        staff_url(membership.organization_id),
        {**ANA, "full_name": name},
        content_type="application/json",
    )

    assert response.status_code == 422
    assert [error["param"] for error in response.json()["errors"]] == ["full_name"]
    assert not StaffMember.objects.exists()

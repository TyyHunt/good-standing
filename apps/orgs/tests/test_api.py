from unittest import mock

import pytest
from django.db import DatabaseError
from django.test import Client

from apps.audit.models import AuditEvent
from apps.orgs.models import Membership, Organization
from apps.orgs.services import organization_create
from apps.users.tests.factories import UserFactory


@pytest.mark.django_db
def test_creating_a_clinic_makes_the_creator_its_admin(client: Client) -> None:
    user = UserFactory.create()
    client.force_login(user)

    response = client.post(
        "/api/organizations",
        {"name": "Northside Clinic"},
        content_type="application/json",
    )

    assert response.status_code == 201
    clinic = Organization.objects.get()
    assert response.json() == {
        "id": clinic.pk,
        "name": "Northside Clinic",
        "role": "admin",
        "can": [
            "activity_list",
            "credential_create",
            "credential_list",
            "credential_renew",
            "credential_update",
            "staff_create",
            "staff_list",
        ],
    }
    membership = Membership.objects.get(organization=clinic)
    assert membership.user == user
    assert membership.role == Membership.Role.ADMIN


@pytest.mark.django_db
@pytest.mark.parametrize("name", ["", "   ", "North\u0000side"])
def test_a_clinic_needs_a_name(client: Client, name: str) -> None:
    client.force_login(UserFactory.create())

    response = client.post(
        "/api/organizations", {"name": name}, content_type="application/json"
    )

    assert response.status_code == 422
    assert not Organization.objects.exists()


@pytest.mark.django_db
def test_a_failed_membership_leaves_no_clinic() -> None:
    user = UserFactory.create()

    with (
        mock.patch.object(Membership, "save", side_effect=DatabaseError),
        pytest.raises(DatabaseError),
    ):
        organization_create(actor=user, name="Northside Clinic")

    assert not Organization.objects.exists()


@pytest.mark.django_db
def test_creating_a_clinic_records_an_audit_row() -> None:
    user = UserFactory.create()

    clinic = organization_create(actor=user, name="Northside Clinic")

    event = AuditEvent.objects.get()
    assert (event.organization, event.actor, event.action) == (
        clinic,
        user,
        "organization.created",
    )
    assert event.changes == {"name": "Northside Clinic"}

import pytest
from django.test import Client
from pytest_django import DjangoAssertNumQueries

from apps.audit.models import AuditEvent
from apps.audit.services import audit_record
from apps.orgs.models import Organization
from apps.orgs.tests.factories import MembershipFactory, OrganizationFactory
from apps.users.models import User
from apps.users.tests.factories import UserFactory


def activity_url(organization_id: int) -> str:
    return f"/api/organizations/{organization_id}/activity"


def record(
    organization: Organization, action: str, actor: User | None = None
) -> AuditEvent:
    return audit_record(
        actor=actor,
        organization=organization,
        action=action,
        target=organization,
        changes={"name": organization.name},
    )


@pytest.mark.django_db
def test_activity_lists_the_clinics_changes_newest_first(client: Client) -> None:
    membership = MembershipFactory.create(user__email="ana@example.com")
    clinic = membership.organization
    first = record(clinic, "organization.created", actor=membership.user)
    second = record(clinic, "staff.created", actor=membership.user)
    client.force_login(membership.user)

    response = client.get(activity_url(clinic.pk))

    assert response.status_code == 200
    events = response.json()
    assert [event["id"] for event in events] == [second.pk, first.pk]
    assert events[0] == {
        "id": second.pk,
        "action": "staff.created",
        "actor": "ana@example.com",
        "target_type": "orgs.organization",
        "target_id": clinic.pk,
        "changes": {"name": clinic.name},
        "created_at": second.created_at.isoformat(timespec="milliseconds").replace(
            "+00:00", "Z"
        ),
    }


@pytest.mark.django_db
def test_activity_leaves_out_other_clinics_changes(client: Client) -> None:
    membership = MembershipFactory.create()
    own = record(membership.organization, "organization.created")
    record(OrganizationFactory.create(), "organization.created")
    client.force_login(membership.user)

    response = client.get(activity_url(membership.organization_id))

    assert [event["id"] for event in response.json()] == [own.pk]


@pytest.mark.django_db
def test_activity_shows_no_actor_once_the_user_is_deleted(client: Client) -> None:
    membership = MembershipFactory.create()
    former = UserFactory.create()
    record(membership.organization, "staff.created", actor=former)
    former.delete()
    client.force_login(membership.user)

    response = client.get(activity_url(membership.organization_id))

    assert response.json()[0]["actor"] is None


@pytest.mark.django_db
def test_activity_returns_the_newest_hundred_changes(client: Client) -> None:
    membership = MembershipFactory.create()
    events = [record(membership.organization, "staff.created") for _ in range(101)]
    client.force_login(membership.user)

    response = client.get(activity_url(membership.organization_id))

    assert [event["id"] for event in response.json()] == [
        event.pk for event in reversed(events[1:])
    ]


@pytest.mark.django_db
@pytest.mark.parametrize("rows", [1, 200])
def test_activity_list_stays_within_six_queries(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries, rows: int
) -> None:
    membership = MembershipFactory.create()
    actors = UserFactory.create_batch(2)
    for index in range(rows):
        record(membership.organization, "staff.created", actor=actors[index % 2])
    client.force_login(membership.user)

    with django_assert_max_num_queries(6):
        response = client.get(activity_url(membership.organization_id))

    assert len(response.json()) == min(rows, 100)

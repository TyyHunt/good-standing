import datetime as dt

import pytest
from django.test import Client
from pytest_django import DjangoAssertNumQueries

from apps.compliance.models import Credential
from apps.compliance.selectors import credential_list
from apps.compliance.tests.factories import CredentialFactory, StaffMemberFactory
from apps.orgs.models import Membership
from apps.orgs.tests.factories import MembershipFactory

TODAY = dt.date(2026, 6, 1)


def credential_in(membership: Membership, *, days_left: int) -> Credential:
    expires_on = TODAY + dt.timedelta(days=days_left)
    return CredentialFactory.create(
        staff_member__organization=membership.organization,
        issued_on=expires_on - dt.timedelta(days=365),
        expires_on=expires_on,
    )


def statuses(membership: Membership, status: str | None = None) -> dict[int, str]:
    result = credential_list(
        actor=membership.user,
        organization_id=membership.organization_id,
        status=status,
        today=TODAY,
    )
    return {row.id: row.status for row in result.credentials}


@pytest.mark.django_db
def test_credential_expiring_in_30_days_is_expiring() -> None:
    membership = MembershipFactory.create()
    credential = credential_in(membership, days_left=30)

    assert statuses(membership) == {credential.pk: "expiring"}


@pytest.mark.django_db
@pytest.mark.parametrize(
    ("days_left", "status"), [(31, "valid"), (0, "expiring"), (-1, "expired")]
)
def test_status_at_each_boundary(days_left: int, status: str) -> None:
    membership = MembershipFactory.create()
    credential = credential_in(membership, days_left=days_left)

    assert statuses(membership) == {credential.pk: status}


@pytest.mark.django_db
def test_a_superseded_credential_is_left_out() -> None:
    membership = MembershipFactory.create()
    original = credential_in(membership, days_left=-1)
    renewal = CredentialFactory.create(
        staff_member=original.staff_member,
        supersedes=original,
        issued_on=TODAY,
        expires_on=TODAY + dt.timedelta(days=365),
    )

    assert statuses(membership) == {renewal.pk: "valid"}


@pytest.mark.django_db
def test_the_filter_keeps_one_status_and_the_counts_stay_whole() -> None:
    membership = MembershipFactory.create()
    expiring = credential_in(membership, days_left=10)
    credential_in(membership, days_left=-5)
    credential_in(membership, days_left=200)
    credential_in(membership, days_left=300)

    result = credential_list(
        actor=membership.user,
        organization_id=membership.organization_id,
        status="expiring",
        today=TODAY,
    )

    assert [row.id for row in result.credentials] == [expiring.pk]
    assert result.counts == {"valid": 2, "expiring": 1, "expired": 1}


@pytest.mark.django_db
def test_the_list_leaves_out_other_clinics_credentials() -> None:
    membership = MembershipFactory.create()
    own = credential_in(membership, days_left=10)
    credential_in(MembershipFactory.create(), days_left=10)

    assert statuses(membership) == {own.pk: "expiring"}


def credentials_url(organization_id: int) -> str:
    return f"/api/organizations/{organization_id}/credentials"


@pytest.mark.django_db
def test_credentials_of_another_clinic_are_not_found(client: Client) -> None:
    membership = MembershipFactory.create()
    other = MembershipFactory.create()
    credential_in(other, days_left=10)
    client.force_login(membership.user)

    response = client.get(credentials_url(other.organization_id))

    assert response.status_code == 404


@pytest.mark.django_db
def test_an_unknown_status_is_refused(client: Client) -> None:
    membership = MembershipFactory.create()
    client.force_login(membership.user)

    response = client.get(
        credentials_url(membership.organization_id), {"status": "late"}
    )

    assert response.status_code == 422


@pytest.mark.django_db
def test_the_credential_list_shows_each_credential_with_its_status(
    client: Client,
) -> None:
    membership = MembershipFactory.create()
    staff_member = StaffMemberFactory.create(
        organization=membership.organization, full_name="Ana Diaz"
    )
    credential = CredentialFactory.create(
        staff_member=staff_member,
        credential_type__name="Basic Life Support",
        identifier="BLS-1",
        issued_on=dt.date(2020, 1, 1),
        expires_on=dt.date(2021, 1, 1),
    )
    client.force_login(membership.user)

    response = client.get(credentials_url(membership.organization_id))

    assert response.status_code == 200
    assert response.json() == {
        "counts": {"valid": 0, "expiring": 0, "expired": 1},
        "credentials": [
            {
                "id": credential.pk,
                "staff_member": "Ana Diaz",
                "credential_type": "Basic Life Support",
                "identifier": "BLS-1",
                "issued_on": "2020-01-01",
                "expires_on": "2021-01-01",
                "status": "expired",
            }
        ],
    }


@pytest.mark.django_db
@pytest.mark.parametrize("rows", [1, 200])
def test_credential_list_stays_within_six_queries(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries, rows: int
) -> None:
    membership = MembershipFactory.create()
    staff_member = StaffMemberFactory.create(organization=membership.organization)
    CredentialFactory.create_batch(rows, staff_member=staff_member)
    client.force_login(membership.user)

    with django_assert_max_num_queries(6):
        response = client.get(credentials_url(membership.organization_id))

    assert len(response.json()["credentials"]) == rows

import pytest
from django.core.exceptions import FieldFetchBlocked
from django.test import Client
from pytest_django import DjangoAssertNumQueries

from apps.compliance.selectors import staff_list
from apps.compliance.tests.factories import StaffMemberFactory
from apps.orgs.tests.factories import MembershipFactory, OrganizationFactory


def staff_url(organization_id: int) -> str:
    return f"/api/organizations/{organization_id}/staff"


@pytest.mark.django_db
def test_staff_of_another_clinic_is_not_found(client: Client) -> None:
    membership = MembershipFactory.create()
    other = MembershipFactory.create().organization
    StaffMemberFactory.create(organization=other)
    client.force_login(membership.user)

    response = client.get(staff_url(other.pk))

    assert response.status_code == 404


@pytest.mark.django_db
def test_staff_of_an_unknown_clinic_is_not_found(client: Client) -> None:
    membership = MembershipFactory.create()
    client.force_login(membership.user)

    response = client.get(staff_url(membership.organization_id + 1000))

    assert response.status_code == 404


@pytest.mark.django_db
def test_staff_list_requires_login(client: Client) -> None:
    clinic = OrganizationFactory.create()

    response = client.get(staff_url(clinic.pk))

    assert response.status_code == 401


@pytest.mark.django_db
def test_staff_list_returns_the_clinics_staff_by_name(client: Client) -> None:
    membership = MembershipFactory.create()
    zoe = StaffMemberFactory.create(
        organization=membership.organization, full_name="Zoe Park"
    )
    ana = StaffMemberFactory.create(
        organization=membership.organization, full_name="Ana Diaz"
    )
    StaffMemberFactory.create()
    client.force_login(membership.user)

    response = client.get(staff_url(membership.organization_id))

    assert response.status_code == 200
    assert [row["id"] for row in response.json()] == [ana.pk, zoe.pk]
    assert response.json()[0] == {
        "id": ana.pk,
        "full_name": "Ana Diaz",
        "email": ana.email,
        "job_title": ana.job_title,
        "is_active": True,
    }


@pytest.mark.django_db
@pytest.mark.parametrize("rows", [1, 200])
def test_staff_list_stays_within_six_queries(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries, rows: int
) -> None:
    membership = MembershipFactory.create()
    StaffMemberFactory.create_batch(rows, organization=membership.organization)
    client.force_login(membership.user)

    with django_assert_max_num_queries(6):
        response = client.get(staff_url(membership.organization_id))

    assert len(response.json()) == rows


@pytest.mark.django_db
def test_selectors_raise_on_a_lazy_fetch_under_test() -> None:
    membership = MembershipFactory.create()
    StaffMemberFactory.create(organization=membership.organization)

    staff_member = staff_list(
        actor=membership.user, organization_id=membership.organization_id
    ).get()

    with pytest.raises(FieldFetchBlocked):
        _ = staff_member.organization

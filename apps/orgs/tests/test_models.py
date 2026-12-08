import pytest
from django.db import IntegrityError

from apps.orgs.tests.factories import MembershipFactory, OrganizationFactory


@pytest.mark.django_db
def test_a_user_has_one_membership_per_clinic() -> None:
    membership = MembershipFactory.create()

    with pytest.raises(IntegrityError):
        MembershipFactory.create(
            user=membership.user, organization=membership.organization
        )


@pytest.mark.django_db
def test_a_membership_role_is_admin_or_viewer() -> None:
    with pytest.raises(IntegrityError):
        MembershipFactory.create(role="owner")


@pytest.mark.django_db
def test_there_is_one_demo_clinic() -> None:
    OrganizationFactory.create(is_demo=True)

    with pytest.raises(IntegrityError):
        OrganizationFactory.create(is_demo=True)

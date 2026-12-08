from django.db import transaction

from apps.orgs.models import Membership, Organization
from apps.users.models import User


@transaction.atomic
def organization_create(*, actor: User, name: str) -> Organization:
    organization = Organization(name=name)
    organization.full_clean()
    organization.save()
    membership = Membership(
        user=actor, organization=organization, role=Membership.Role.ADMIN
    )
    membership.full_clean()
    membership.save()
    return organization

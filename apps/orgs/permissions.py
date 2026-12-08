from apps.orgs.models import Membership, Organization
from apps.users.models import User

ADMIN_REQUIRED = "Only an admin of this clinic can do that."


def can_manage(*, actor: User, organization: Organization) -> bool:
    return Membership.objects.filter(
        user=actor, organization=organization, role=Membership.Role.ADMIN
    ).exists()

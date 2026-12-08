from django.core.exceptions import PermissionDenied

from apps.orgs.models import Membership, Organization
from apps.orgs.selectors import membership_for
from apps.users.models import User

ADMIN_REQUIRED = "Only an admin of this clinic can do that."


def can_manage(*, membership: Membership) -> bool:
    return membership.role == Membership.Role.ADMIN


def managed_clinic(*, actor: User, organization_id: int) -> Organization:
    membership = membership_for(actor=actor, organization_id=organization_id)
    if not can_manage(membership=membership):
        raise PermissionDenied(ADMIN_REQUIRED)
    return membership.organization

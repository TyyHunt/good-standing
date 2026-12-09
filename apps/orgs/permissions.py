from django.contrib.auth.base_user import AbstractBaseUser
from django.contrib.auth.models import AnonymousUser
from django.core.exceptions import PermissionDenied

from apps.orgs.models import DEMO_VIEWER_EMAIL, Membership, Organization
from apps.orgs.selectors import membership_for
from apps.users.models import User

ADMIN_REQUIRED = "Only an admin of this clinic can do that."
DEMO_READ_ONLY = "The demo is read-only."
CLINIC_READS = ("activity_list", "credential_list", "staff_list")
CLINIC_WRITES = (
    "credential_create",
    "credential_renew",
    "credential_update",
    "staff_create",
)


def is_demo_viewer(*, user: AbstractBaseUser | AnonymousUser) -> bool:
    return getattr(user, "email", "") == DEMO_VIEWER_EMAIL


def can_create_clinic(*, actor: User) -> bool:
    return not is_demo_viewer(user=actor)


def can_manage(*, membership: Membership) -> bool:
    return membership.role == Membership.Role.ADMIN


def allowed_operations(*, membership: Membership) -> list[str]:
    if can_manage(membership=membership):
        return sorted(CLINIC_READS + CLINIC_WRITES)
    return sorted(CLINIC_READS)


def managed_clinic(*, actor: User, organization_id: int) -> Organization:
    membership = membership_for(actor=actor, organization_id=organization_id)
    if not can_manage(membership=membership):
        raise PermissionDenied(ADMIN_REQUIRED)
    return membership.organization

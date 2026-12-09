from django.core.exceptions import PermissionDenied
from django.db import transaction

from apps.audit.services import audit_record
from apps.orgs.models import Membership, Organization
from apps.orgs.permissions import DEMO_READ_ONLY, can_create_clinic
from apps.users.models import User


@transaction.atomic
def organization_create(*, actor: User, name: str) -> Organization:
    if not can_create_clinic(actor=actor):
        raise PermissionDenied(DEMO_READ_ONLY)
    organization = Organization(name=name)
    organization.full_clean()
    organization.save()
    membership = Membership(
        user=actor, organization=organization, role=Membership.Role.ADMIN
    )
    membership.full_clean()
    membership.save()
    audit_record(
        actor=actor,
        organization=organization,
        action="organization.created",
        target=organization,
        changes={"name": name},
    )
    return organization

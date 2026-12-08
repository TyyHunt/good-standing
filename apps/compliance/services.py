from django.core.exceptions import PermissionDenied
from django.db import transaction

from apps.audit.services import audit_record
from apps.compliance.models import StaffMember
from apps.orgs.permissions import ADMIN_REQUIRED, can_manage
from apps.orgs.selectors import membership_for
from apps.users.models import User


@transaction.atomic
def staff_create(
    *, actor: User, organization_id: int, full_name: str, email: str, job_title: str
) -> StaffMember:
    organization = membership_for(
        actor=actor, organization_id=organization_id
    ).organization
    if not can_manage(actor=actor, organization=organization):
        raise PermissionDenied(ADMIN_REQUIRED)
    staff_member = StaffMember(
        organization=organization,
        full_name=full_name,
        email=email,
        job_title=job_title,
    )
    staff_member.full_clean()
    staff_member.save()
    audit_record(
        actor=actor,
        organization=organization,
        action="staff.created",
        target=staff_member,
        changes={"full_name": full_name, "email": email, "job_title": job_title},
    )
    return staff_member

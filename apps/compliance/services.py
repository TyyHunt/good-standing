import datetime as dt

from django.core.exceptions import PermissionDenied
from django.db import transaction

from apps.audit.services import audit_record
from apps.compliance.models import Credential, StaffMember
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


class AlreadyRenewed(Exception):
    pass


def credential_create(
    *,
    actor: User,
    organization_id: int,
    staff_member_id: int,
    credential_type_id: int,
    identifier: str,
    issued_on: dt.date,
    expires_on: dt.date,
) -> Credential:
    return Credential()


def credential_update(
    *,
    actor: User,
    organization_id: int,
    credential_id: int,
    identifier: str,
    issued_on: dt.date,
    expires_on: dt.date,
) -> Credential:
    return Credential()


def credential_renew(
    *,
    actor: User,
    organization_id: int,
    credential_id: int,
    identifier: str,
    issued_on: dt.date,
    expires_on: dt.date,
) -> Credential:
    return Credential()

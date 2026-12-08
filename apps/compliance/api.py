import datetime as dt

from django.db.models import QuerySet
from django.http import HttpRequest
from django.utils import timezone
from ninja import Router, Schema

from apps.compliance.models import StaffMember
from apps.compliance.selectors import (
    CredentialList,
    CredentialStatus,
    credential_list,
    staff_list,
)
from config.auth import signed_in_user
from config.schemas import ErrorOut

router = Router(tags=["staff"])


class StaffMemberOut(Schema):
    id: int
    full_name: str
    email: str
    job_title: str
    is_active: bool


@router.get(
    "/{organization_id}/staff",
    response={200: list[StaffMemberOut], 401: ErrorOut, 404: ErrorOut},
    operation_id="staff_list",
)
def staff_list_endpoint(
    request: HttpRequest, organization_id: int
) -> QuerySet[StaffMember]:
    return staff_list(actor=signed_in_user(request), organization_id=organization_id)


class CredentialOut(Schema):
    id: int
    staff_member: str
    credential_type: str
    identifier: str
    issued_on: dt.date
    expires_on: dt.date
    status: CredentialStatus


class StatusCountsOut(Schema):
    valid: int
    expiring: int
    expired: int


class CredentialListOut(Schema):
    counts: StatusCountsOut
    credentials: list[CredentialOut]


@router.get(
    "/{organization_id}/credentials",
    response={200: CredentialListOut, 401: ErrorOut, 404: ErrorOut},
    operation_id="credential_list",
    tags=["credentials"],
)
def credential_list_endpoint(
    request: HttpRequest, organization_id: int, status: CredentialStatus | None = None
) -> CredentialList:
    return credential_list(
        actor=signed_in_user(request),
        organization_id=organization_id,
        status=status,
        today=timezone.localdate(),
    )

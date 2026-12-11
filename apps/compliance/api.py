import datetime as dt

from django.db.models import QuerySet
from django.http import HttpRequest
from django.utils import timezone
from ninja import Router, Schema, Status

from apps.compliance.models import CredentialType, StaffMember
from apps.compliance.selectors import (
    CredentialList,
    CredentialStatus,
    credential_list,
    credential_type_list,
    staff_list,
)
from apps.compliance.services import (
    credential_create,
    credential_renew,
    credential_update,
    staff_create,
)
from config.auth import signed_in_user
from config.schemas import ErrorOut, ErrorsOut, Text

router = Router(tags=["staff"])
types_router = Router(tags=["credential types"])


class StaffMemberOut(Schema):
    id: int
    full_name: str
    email: str
    job_title: str
    is_active: bool


class StaffMemberIn(Schema):
    full_name: Text
    email: Text
    job_title: Text = ""


@router.post(
    "/{organization_id}/staff",
    response={
        201: StaffMemberOut,
        400: ErrorOut,
        401: ErrorOut,
        403: ErrorOut,
        404: ErrorOut,
        422: ErrorsOut,
    },
    operation_id="staff_create",
)
def staff_create_endpoint(
    request: HttpRequest, organization_id: int, payload: StaffMemberIn
) -> Status[StaffMemberOut]:
    staff_member = staff_create(
        actor=signed_in_user(request),
        organization_id=organization_id,
        **payload.model_dump(),
    )
    return Status(
        201, StaffMemberOut.model_validate(staff_member, from_attributes=True)
    )


@router.get(
    "/{organization_id}/staff",
    response={200: list[StaffMemberOut], 401: ErrorOut, 404: ErrorOut, 422: ErrorsOut},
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
    response={200: CredentialListOut, 401: ErrorOut, 404: ErrorOut, 422: ErrorsOut},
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


class CredentialIn(Schema):
    staff_member_id: int
    credential_type_id: int
    identifier: Text = ""
    issued_on: dt.date
    expires_on: dt.date


class CredentialChangeIn(Schema):
    identifier: Text
    issued_on: dt.date
    expires_on: dt.date


class CredentialSavedOut(Schema):
    id: int
    identifier: str
    issued_on: dt.date
    expires_on: dt.date


WRITE_ERRORS = {
    400: ErrorOut,
    401: ErrorOut,
    403: ErrorOut,
    404: ErrorOut,
    422: ErrorsOut,
}


@router.post(
    "/{organization_id}/credentials",
    response={201: CredentialSavedOut, **WRITE_ERRORS},
    operation_id="credential_create",
    tags=["credentials"],
)
def credential_create_endpoint(
    request: HttpRequest, organization_id: int, payload: CredentialIn
) -> Status[CredentialSavedOut]:
    credential = credential_create(
        actor=signed_in_user(request),
        organization_id=organization_id,
        **payload.model_dump(),
    )
    return Status(
        201, CredentialSavedOut.model_validate(credential, from_attributes=True)
    )


@router.patch(
    "/{organization_id}/credentials/{credential_id}",
    response={200: CredentialSavedOut, 409: ErrorOut, **WRITE_ERRORS},
    operation_id="credential_update",
    tags=["credentials"],
)
def credential_update_endpoint(
    request: HttpRequest,
    organization_id: int,
    credential_id: int,
    payload: CredentialChangeIn,
) -> CredentialSavedOut:
    credential = credential_update(
        actor=signed_in_user(request),
        organization_id=organization_id,
        credential_id=credential_id,
        **payload.model_dump(),
    )
    return CredentialSavedOut.model_validate(credential, from_attributes=True)


@router.post(
    "/{organization_id}/credentials/{credential_id}/renewal",
    response={201: CredentialSavedOut, 409: ErrorOut, **WRITE_ERRORS},
    operation_id="credential_renew",
    tags=["credentials"],
)
def credential_renew_endpoint(
    request: HttpRequest,
    organization_id: int,
    credential_id: int,
    payload: CredentialChangeIn,
) -> Status[CredentialSavedOut]:
    renewal = credential_renew(
        actor=signed_in_user(request),
        organization_id=organization_id,
        credential_id=credential_id,
        **payload.model_dump(),
    )
    return Status(201, CredentialSavedOut.model_validate(renewal, from_attributes=True))


class CredentialTypeOut(Schema):
    id: int
    name: str


@types_router.get(
    "",
    response={200: list[CredentialTypeOut], 401: ErrorOut},
    operation_id="credential_type_list",
)
def credential_type_list_endpoint(request: HttpRequest) -> QuerySet[CredentialType]:
    return credential_type_list()

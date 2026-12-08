from typing import Annotated

from django.http import HttpRequest
from ninja import Router, Schema, Status
from pydantic import StringConstraints

from apps.orgs.models import Membership
from apps.orgs.services import organization_create
from config.auth import signed_in_user
from config.schemas import ErrorOut, ErrorsOut

router = Router(tags=["organizations"])


class OrganizationIn(Schema):
    name: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, min_length=1, max_length=200, pattern=r"^[^\x00]*$"
        ),
    ]


class OrganizationOut(Schema):
    id: int
    name: str
    role: Membership.Role


@router.post(
    "",
    response={
        201: OrganizationOut,
        400: ErrorOut,
        401: ErrorOut,
        403: ErrorOut,
        422: ErrorsOut,
    },
    operation_id="organization_create",
)
def organization_create_endpoint(
    request: HttpRequest, payload: OrganizationIn
) -> Status[OrganizationOut]:
    organization = organization_create(actor=signed_in_user(request), name=payload.name)
    return Status(
        201,
        OrganizationOut(
            id=organization.pk,
            name=organization.name,
            role=Membership.Role.ADMIN,
        ),
    )

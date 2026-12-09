from typing import Annotated

from django.http import HttpRequest
from ninja import Router, Schema, Status
from pydantic import StringConstraints

from apps.orgs.models import Membership
from apps.orgs.permissions import allowed_operations
from apps.orgs.selectors import membership_for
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
    can: list[str]


def organization_out(membership: Membership) -> OrganizationOut:
    return OrganizationOut(
        id=membership.organization_id,
        name=membership.organization.name,
        role=Membership.Role(membership.role),
        can=allowed_operations(membership=membership),
    )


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
    actor = signed_in_user(request)
    organization = organization_create(actor=actor, name=payload.name)
    membership = membership_for(actor=actor, organization_id=organization.pk)
    return Status(201, organization_out(membership))

from django.db.models import QuerySet
from django.http import HttpRequest
from ninja import Router, Schema

from apps.compliance.models import StaffMember
from apps.compliance.selectors import staff_list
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

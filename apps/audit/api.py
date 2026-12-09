import datetime as dt
from typing import Any

from django.db.models import QuerySet
from django.http import HttpRequest
from ninja import Router, Schema

from apps.audit.models import AuditEvent
from apps.audit.selectors import activity_list
from config.auth import signed_in_user
from config.schemas import ErrorOut, ErrorsOut

router = Router(tags=["activity"])


class ActivityOut(Schema):
    id: int
    action: str
    actor: str | None
    target_type: str
    target_id: int
    changes: dict[str, Any]
    created_at: dt.datetime

    @staticmethod
    def resolve_actor(event: AuditEvent) -> str | None:
        return event.actor.email if event.actor else None


@router.get(
    "/{organization_id}/activity",
    response={200: list[ActivityOut], 401: ErrorOut, 404: ErrorOut, 422: ErrorsOut},
    operation_id="activity_list",
)
def activity_list_endpoint(
    request: HttpRequest, organization_id: int
) -> QuerySet[AuditEvent]:
    return activity_list(actor=signed_in_user(request), organization_id=organization_id)

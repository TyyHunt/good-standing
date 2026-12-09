from django.db.models import QuerySet

from apps.audit.models import AuditEvent
from apps.orgs.selectors import membership_for
from apps.users.models import User
from config.fetch_modes import selector_fetch_mode

ACTIVITY_LIMIT = 100


def activity_list(*, actor: User, organization_id: int) -> QuerySet[AuditEvent]:
    membership = membership_for(actor=actor, organization_id=organization_id)
    return (
        AuditEvent.objects.filter(organization_id=membership.organization_id)
        .select_related("actor")
        .order_by("-created_at", "-id")
        .fetch_mode(selector_fetch_mode())[:ACTIVITY_LIMIT]
    )

from django.db.models import QuerySet

from apps.compliance.models import StaffMember
from apps.orgs.selectors import membership_for
from apps.users.models import User
from config.fetch_modes import selector_fetch_mode


def staff_list(*, actor: User, organization_id: int) -> QuerySet[StaffMember]:
    membership = membership_for(actor=actor, organization_id=organization_id)
    return (
        StaffMember.objects.filter(organization_id=membership.organization_id)
        .fetch_mode(selector_fetch_mode())
        .order_by("full_name", "pk")
    )

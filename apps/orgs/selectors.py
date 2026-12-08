from django.shortcuts import get_object_or_404

from apps.orgs.models import Membership
from apps.users.models import User
from config.fetch_modes import selector_fetch_mode


def membership_for(*, actor: User, organization_id: int) -> Membership:
    return get_object_or_404(
        Membership.objects.filter(user=actor).fetch_mode(selector_fetch_mode()),
        organization_id=organization_id,
    )

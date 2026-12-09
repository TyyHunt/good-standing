from django.db.models import QuerySet
from django.shortcuts import get_object_or_404

from apps.orgs.models import DEMO_VIEWER_EMAIL, Membership
from apps.users.models import User
from config.fetch_modes import selector_fetch_mode


def membership_for(*, actor: User, organization_id: int) -> Membership:
    return get_object_or_404(
        Membership.objects.filter(user=actor)
        .select_related("organization")
        .fetch_mode(selector_fetch_mode()),
        organization_id=organization_id,
    )


def memberships_of(*, actor: User) -> QuerySet[Membership]:
    return (
        Membership.objects.filter(user=actor)
        .select_related("organization")
        .fetch_mode(selector_fetch_mode())
        .order_by("organization__name", "organization_id")
    )


def demo_viewer() -> User:
    return get_object_or_404(
        User,
        email=DEMO_VIEWER_EMAIL,
        memberships__organization__is_demo=True,
        memberships__role=Membership.Role.VIEWER,
    )

import datetime as dt
from dataclasses import dataclass

from django.db.models import QuerySet

from apps.compliance.models import StaffMember
from apps.orgs.selectors import membership_for
from apps.users.models import User
from config.fetch_modes import selector_fetch_mode


@dataclass(frozen=True)
class CredentialRow:
    id: int
    staff_member: str
    credential_type: str
    identifier: str
    issued_on: dt.date
    expires_on: dt.date
    status: str


@dataclass(frozen=True)
class CredentialList:
    counts: dict[str, int]
    credentials: list[CredentialRow]


def staff_list(*, actor: User, organization_id: int) -> QuerySet[StaffMember]:
    membership = membership_for(actor=actor, organization_id=organization_id)
    return (
        StaffMember.objects.filter(organization_id=membership.organization_id)
        .fetch_mode(selector_fetch_mode())
        .order_by("full_name", "pk")
    )


def credential_list(
    *, actor: User, organization_id: int, status: str | None, today: dt.date
) -> CredentialList:
    return CredentialList(counts={}, credentials=[])

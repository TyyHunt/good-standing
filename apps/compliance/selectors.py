import datetime as dt
from dataclasses import dataclass
from enum import StrEnum

from django.db.models import Case, CharField, Count, QuerySet, Value, When

from apps.compliance.models import Credential, CredentialType, StaffMember
from apps.orgs.selectors import membership_for
from apps.users.models import User
from config.fetch_modes import selector_fetch_mode

EXPIRING_WITHIN = dt.timedelta(days=30)


class CredentialStatus(StrEnum):
    VALID = "valid"
    EXPIRING = "expiring"
    EXPIRED = "expired"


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
    membership = membership_for(actor=actor, organization_id=organization_id)
    credentials = Credential.objects.filter(
        staff_member__organization_id=membership.organization_id,
        superseded_by__isnull=True,
    ).annotate(
        status=Case(
            When(expires_on__lt=today, then=Value(CredentialStatus.EXPIRED)),
            When(
                expires_on__lte=today + EXPIRING_WITHIN,
                then=Value(CredentialStatus.EXPIRING),
            ),
            default=Value(CredentialStatus.VALID),
            output_field=CharField(),
        )
    )
    counts = {status: 0 for status in CredentialStatus} | {
        row["status"]: row["total"]
        for row in credentials.order_by().values("status").annotate(total=Count("pk"))
    }
    if status:
        credentials = credentials.filter(status=status)
    rows = credentials.order_by("expires_on", "pk").values(
        "id",
        "identifier",
        "issued_on",
        "expires_on",
        "status",
        "staff_member__full_name",
        "credential_type__name",
    )
    return CredentialList(
        counts=counts,
        credentials=[
            CredentialRow(
                id=row["id"],
                staff_member=row["staff_member__full_name"],
                credential_type=row["credential_type__name"],
                identifier=row["identifier"],
                issued_on=row["issued_on"],
                expires_on=row["expires_on"],
                status=row["status"],
            )
            for row in rows
        ],
    )


def credential_type_list() -> QuerySet[CredentialType]:
    return (
        CredentialType.objects.all().fetch_mode(selector_fetch_mode()).order_by("name")
    )

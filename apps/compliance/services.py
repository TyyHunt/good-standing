import datetime as dt
from functools import partial

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.mail import EmailMessage
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from apps.audit.services import audit_record
from apps.compliance import tasks
from apps.compliance.models import (
    DUPLICATE_EMAIL,
    Credential,
    CredentialType,
    ReminderLog,
    StaffMember,
)
from apps.orgs.models import Membership
from apps.orgs.permissions import managed_clinic
from apps.users.models import User

ALREADY_RENEWED = "This credential has already been renewed."
THRESHOLDS = (ReminderLog.Threshold.SEVEN_DAYS, ReminderLog.Threshold.THIRTY_DAYS)
FETCHED = ["staff_member", "credential_type", "supersedes"]


class AlreadyRenewed(Exception):
    pass


@transaction.atomic
def staff_create(
    *, actor: User, organization_id: int, full_name: str, email: str, job_title: str
) -> StaffMember:
    organization = managed_clinic(actor=actor, organization_id=organization_id)
    staff_member = StaffMember(
        organization=organization,
        full_name=full_name,
        email=email,
        job_title=job_title,
    )
    staff_member.full_clean()
    try:
        staff_member.save()
    except IntegrityError as error:
        raise ValidationError(
            {"email": ValidationError(DUPLICATE_EMAIL, code="duplicate_email")}
        ) from error
    audit_record(
        actor=actor,
        organization=organization,
        action="staff.created",
        target=staff_member,
        changes={"full_name": full_name, "email": email, "job_title": job_title},
    )
    return staff_member


@transaction.atomic
def credential_create(
    *,
    actor: User,
    organization_id: int,
    staff_member_id: int,
    credential_type_id: int,
    identifier: str,
    issued_on: dt.date,
    expires_on: dt.date,
) -> Credential:
    organization = managed_clinic(actor=actor, organization_id=organization_id)
    staff_member = StaffMember.objects.filter(
        pk=staff_member_id, organization=organization
    ).first()
    if staff_member is None:
        raise ValidationError(
            {
                "staff_member_id": ValidationError(
                    "Choose a staff member of this clinic.", code="unknown_staff_member"
                )
            }
        )
    credential_type = CredentialType.objects.filter(pk=credential_type_id).first()
    if credential_type is None:
        raise ValidationError(
            {
                "credential_type_id": ValidationError(
                    "Choose a credential type.", code="unknown_credential_type"
                )
            }
        )
    credential = Credential(
        staff_member=staff_member,
        credential_type=credential_type,
        identifier=identifier,
        issued_on=issued_on,
        expires_on=expires_on,
    )
    credential.full_clean(exclude=FETCHED, validate_constraints=False)
    credential.save()
    audit_record(
        actor=actor,
        organization=organization,
        action="credential.created",
        target=credential,
        changes={
            "staff_member_id": staff_member_id,
            "credential_type_id": credential_type_id,
            "identifier": identifier,
            "issued_on": issued_on,
            "expires_on": expires_on,
        },
    )
    return credential


@transaction.atomic
def credential_update(
    *,
    actor: User,
    organization_id: int,
    credential_id: int,
    identifier: str,
    issued_on: dt.date,
    expires_on: dt.date,
) -> Credential:
    organization = managed_clinic(actor=actor, organization_id=organization_id)
    credential = get_object_or_404(
        Credential.objects.select_for_update(of=("self",)).filter(
            staff_member__organization=organization
        ),
        pk=credential_id,
    )
    if Credential.objects.filter(supersedes=credential).exists():
        raise AlreadyRenewed(ALREADY_RENEWED)
    before = {
        "identifier": credential.identifier,
        "issued_on": credential.issued_on,
        "expires_on": credential.expires_on,
    }
    credential.identifier = identifier
    credential.issued_on = issued_on
    credential.expires_on = expires_on
    credential.full_clean(exclude=FETCHED, validate_constraints=False)
    credential.save(update_fields=["identifier", "issued_on", "expires_on"])
    if expires_on != before["expires_on"]:
        credential.reminders.all().delete()
    audit_record(
        actor=actor,
        organization=organization,
        action="credential.updated",
        target=credential,
        changes={
            "before": before,
            "after": {
                "identifier": identifier,
                "issued_on": issued_on,
                "expires_on": expires_on,
            },
        },
    )
    return credential


@transaction.atomic
def credential_renew(
    *,
    actor: User,
    organization_id: int,
    credential_id: int,
    identifier: str,
    issued_on: dt.date,
    expires_on: dt.date,
) -> Credential:
    organization = managed_clinic(actor=actor, organization_id=organization_id)
    original = get_object_or_404(
        Credential.objects.select_for_update(of=("self",)).filter(
            staff_member__organization=organization
        ),
        pk=credential_id,
    )
    renewal = Credential(
        staff_member_id=original.staff_member_id,
        credential_type_id=original.credential_type_id,
        identifier=identifier,
        issued_on=issued_on,
        expires_on=expires_on,
        supersedes=original,
    )
    renewal.full_clean(exclude=FETCHED, validate_constraints=False)
    try:
        renewal.save()
    except IntegrityError as error:
        raise AlreadyRenewed(ALREADY_RENEWED) from error
    audit_record(
        actor=actor,
        organization=organization,
        action="credential.renewed",
        target=renewal,
        changes={
            "supersedes": original.pk,
            "identifier": identifier,
            "issued_on": issued_on,
            "expires_on": expires_on,
        },
    )
    return renewal


def nearest_threshold(days: int) -> int:
    return next(threshold for threshold in THRESHOLDS if days <= threshold)


def reminders_enqueue_due(*, today: dt.date) -> int:
    if not settings.REMINDERS_SEND_ENABLED:
        return 0
    with transaction.atomic():
        due = Credential.objects.filter(
            superseded_by__isnull=True,
            expires_on__gte=today,
            expires_on__lte=today + dt.timedelta(days=max(THRESHOLDS)),
        ).select_related("staff_member__organization")
        ReminderLog.objects.bulk_create(
            [
                ReminderLog(
                    credential=credential,
                    threshold_days=nearest_threshold(
                        (credential.expires_on - today).days
                    ),
                    suppressed=credential.staff_member.organization.is_demo,
                )
                for credential in due
            ],
            ignore_conflicts=True,
        )
        unsent = list(
            ReminderLog.objects.filter(
                sent_at__isnull=True,
                suppressed=False,
                credential__superseded_by__isnull=True,
                credential__expires_on__gte=today,
            ).values_list("pk", flat=True)
        )
        for reminder_log_id in unsent:
            transaction.on_commit(partial(tasks.send_reminder.delay, reminder_log_id))
    return len(unsent)


def reminder_send(*, reminder_log_id: int) -> None:
    if not settings.REMINDERS_SEND_ENABLED:
        return
    with transaction.atomic():
        log = (
            ReminderLog.objects.select_for_update(of=("self",))
            .select_related(
                "credential__staff_member__organization", "credential__credential_type"
            )
            .filter(
                pk=reminder_log_id,
                sent_at__isnull=True,
                suppressed=False,
                credential__superseded_by__isnull=True,
            )
            .first()
        )
        if log is None:
            return
        credential = log.credential
        staff_member = credential.staff_member
        organization = staff_member.organization
        admins = Membership.objects.filter(
            organization=organization, role=Membership.Role.ADMIN
        ).values_list("user__email", flat=True)
        name = credential.credential_type.name
        if credential.identifier:
            name = f"{name} ({credential.identifier})"
        EmailMessage(
            subject=f"{staff_member.full_name}'s {credential.credential_type.name} "
            f"expires on {credential.expires_on.isoformat()}",
            body=f"{staff_member.full_name}'s {name} at {organization.name} expires "
            f"on {credential.expires_on.isoformat()}.\n\n"
            "Renew it in Good Standing before then.\n",
            to=sorted(admins),
        ).send()
        log.sent_at = timezone.now()
        log.save(update_fields=["sent_at"])

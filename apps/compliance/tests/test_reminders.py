import datetime as dt
import time
from smtplib import SMTPException
from typing import Any
from unittest import mock

import pytest
from django.core import mail
from django.core.mail import EmailMessage
from django.db import IntegrityError, transaction
from pytest_django import DjangoCaptureOnCommitCallbacks, Settings

from apps.compliance.models import Credential, ReminderLog
from apps.compliance.services import (
    credential_update,
    reminder_send,
    reminders_enqueue_due,
)
from apps.compliance.tasks import send_reminder
from apps.compliance.tests.factories import CredentialFactory
from apps.compliance.tests.test_write_review_fixes import in_parallel
from apps.orgs.models import Membership
from apps.orgs.tests.factories import MembershipFactory
from config import settings as production
from config.celery import app

TODAY = dt.date(2026, 12, 1)
NIGHTLY = "enqueue-due-reminders"

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def sending_on(settings: Settings) -> None:
    settings.REMINDERS_SEND_ENABLED = True


def due_in(days: int, **kwargs: Any) -> Credential:
    return CredentialFactory.create(
        expires_on=TODAY + dt.timedelta(days=days), **kwargs
    )


def admin_of(credential: Credential, role: str = Membership.Role.ADMIN) -> str:
    organization = credential.staff_member.organization
    return MembershipFactory.create(organization=organization, role=role).user.email


def run(callbacks: DjangoCaptureOnCommitCallbacks) -> None:
    with callbacks(execute=True):
        reminders_enqueue_due(today=TODAY)


def thresholds() -> list[int]:
    return list(ReminderLog.objects.values_list("threshold_days", flat=True))


def test_one_log_row_per_credential_and_threshold() -> None:
    credential = due_in(20)
    ReminderLog.objects.create(credential=credential, threshold_days=30)

    with pytest.raises(IntegrityError), transaction.atomic():
        ReminderLog.objects.create(credential=credential, threshold_days=30)


def test_a_threshold_is_30_or_7() -> None:
    credential = due_in(20)

    with pytest.raises(IntegrityError), transaction.atomic():
        ReminderLog.objects.create(credential=credential, threshold_days=14)


@pytest.mark.parametrize(("days", "threshold"), [(30, 30), (8, 30), (7, 7), (0, 7)])
def test_the_nearest_threshold_is_the_one_due(days: int, threshold: int) -> None:
    due_in(days)

    reminders_enqueue_due(today=TODAY)

    assert thresholds() == [threshold]


@pytest.mark.parametrize("days", [31, -1])
def test_credentials_outside_the_window_are_not_due(days: int) -> None:
    due_in(days)
    due_in(20)

    reminders_enqueue_due(today=TODAY)

    assert thresholds() == [30]


def test_a_renewed_credential_is_not_due() -> None:
    original = due_in(10)
    CredentialFactory.create(
        staff_member=original.staff_member,
        credential_type=original.credential_type,
        supersedes=original,
        issued_on=TODAY,
        expires_on=TODAY + dt.timedelta(days=730),
    )
    due_in(20)

    reminders_enqueue_due(today=TODAY)

    assert thresholds() == [30]


def test_two_runs_for_one_date_send_one_email_per_threshold(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin = admin_of(due_in(20))

    run(django_capture_on_commit_callbacks)
    run(django_capture_on_commit_callbacks)

    assert [message.to for message in mail.outbox] == [[admin]]
    assert thresholds() == [30]


def test_a_rolled_back_transaction_enqueues_nothing(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    due_in(20)

    with (
        django_capture_on_commit_callbacks() as rolled_back,
        pytest.raises(RuntimeError),
        transaction.atomic(),
    ):
        reminders_enqueue_due(today=TODAY)
        raise RuntimeError
    with django_capture_on_commit_callbacks() as committed:
        reminders_enqueue_due(today=TODAY)

    assert rolled_back == []
    assert len(committed) == 1


def test_an_emptied_broker_loses_nothing(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin_of(due_in(20))
    with django_capture_on_commit_callbacks(execute=False):
        reminders_enqueue_due(today=TODAY)
    assert mail.outbox == []

    run(django_capture_on_commit_callbacks)

    assert len(mail.outbox) == 1


def test_sending_one_reminder_twice_sends_one_email() -> None:
    admin_of(due_in(20))
    reminders_enqueue_due(today=TODAY)
    log = ReminderLog.objects.get()

    send_reminder.apply(args=[log.pk])
    send_reminder.apply(args=[log.pk])

    assert len(mail.outbox) == 1


def test_a_failed_send_retries_then_succeeds() -> None:
    admin_of(due_in(20))
    reminders_enqueue_due(today=TODAY)
    log = ReminderLog.objects.get()
    real_send = EmailMessage.send
    attempts: list[int] = []

    def fail_once(message: EmailMessage, *args: Any, **kwargs: Any) -> int:
        attempts.append(1)
        if len(attempts) == 1:
            raise SMTPException("try again")
        return real_send(message, *args, **kwargs)

    with mock.patch.object(EmailMessage, "send", fail_once):
        result = send_reminder.apply(args=[log.pk], throw=False)

    log.refresh_from_db()
    assert result.successful()
    assert len(attempts) == 2
    assert len(mail.outbox) == 1
    assert log.sent_at is not None


def test_with_sending_off_no_reminder_leaves_the_app(
    settings: Settings,
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin_of(due_in(20))
    settings.REMINDERS_SEND_ENABLED = False

    run(django_capture_on_commit_callbacks)
    assert mail.outbox == []

    settings.REMINDERS_SEND_ENABLED = True
    run(django_capture_on_commit_callbacks)
    assert len(mail.outbox) == 1


def test_a_queued_reminder_waits_while_sending_is_off(
    settings: Settings,
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin_of(due_in(20))
    with django_capture_on_commit_callbacks(execute=False):
        reminders_enqueue_due(today=TODAY)
    [log_id] = ReminderLog.objects.values_list("pk", flat=True)
    settings.REMINDERS_SEND_ENABLED = False

    reminder_send(reminder_log_id=log_id)
    assert mail.outbox == []

    settings.REMINDERS_SEND_ENABLED = True
    reminder_send(reminder_log_id=log_id)
    assert len(mail.outbox) == 1


def test_demo_clinic_reminders_are_logged_and_never_sent(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin_of(due_in(20, staff_member__organization__is_demo=True))

    run(django_capture_on_commit_callbacks)

    assert mail.outbox == []
    assert list(ReminderLog.objects.values_list("suppressed", flat=True)) == [True]


def test_a_reminder_goes_to_the_clinics_admins_only(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    credential = due_in(20)
    admin = admin_of(credential)
    admin_of(credential, Membership.Role.VIEWER)

    run(django_capture_on_commit_callbacks)

    assert [message.to for message in mail.outbox] == [[admin]]
    body = str(mail.outbox[0].body)
    assert credential.staff_member.full_name in body
    assert credential.credential_type.name in body
    assert "2026-12-21" in body


def test_the_nightly_entry_names_a_registered_task() -> None:
    entry = app.conf.beat_schedule.get(NIGHTLY)

    assert entry is not None
    assert entry["task"] in app.tasks


def move_expiry(credential: Credential, days: int) -> None:
    admin = MembershipFactory.create(
        organization=credential.staff_member.organization
    ).user
    credential_update(
        actor=admin,
        organization_id=credential.staff_member.organization_id,
        credential_id=credential.pk,
        identifier=credential.identifier,
        issued_on=credential.issued_on,
        expires_on=TODAY + dt.timedelta(days=days),
    )


def test_editing_the_expiry_starts_its_reminders_again(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    credential = due_in(20)
    admin_of(credential)
    run(django_capture_on_commit_callbacks)

    move_expiry(credential, 25)
    run(django_capture_on_commit_callbacks)

    assert [message.subject[-10:] for message in mail.outbox] == [
        "2026-12-21",
        "2026-12-26",
    ]


def test_moving_the_expiry_out_of_the_window_sends_nothing(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    credential = due_in(20)
    admin_of(credential)
    with django_capture_on_commit_callbacks(execute=False):
        reminders_enqueue_due(today=TODAY)

    move_expiry(credential, 300)
    run(django_capture_on_commit_callbacks)

    assert mail.outbox == []


def test_a_queued_reminder_for_a_renewed_credential_is_not_sent(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    credential = due_in(10)
    admin_of(credential)
    with django_capture_on_commit_callbacks(execute=False):
        reminders_enqueue_due(today=TODAY)
    [log_id] = ReminderLog.objects.values_list("pk", flat=True)
    CredentialFactory.create(
        staff_member=credential.staff_member,
        credential_type=credential.credential_type,
        supersedes=credential,
        issued_on=TODAY,
        expires_on=TODAY + dt.timedelta(days=730),
    )

    reminder_send(reminder_log_id=log_id)

    assert mail.outbox == []


def test_a_send_that_times_out_is_retried() -> None:
    admin_of(due_in(20))
    reminders_enqueue_due(today=TODAY)
    log = ReminderLog.objects.get()
    real_send = EmailMessage.send
    attempts: list[int] = []

    def time_out_once(message: EmailMessage, *args: Any, **kwargs: Any) -> int:
        attempts.append(1)
        if len(attempts) == 1:
            raise TimeoutError("timed out")
        return real_send(message, *args, **kwargs)

    with mock.patch.object(EmailMessage, "send", time_out_once):
        result = send_reminder.apply(args=[log.pk], throw=False)

    assert result.successful()
    assert len(attempts) == 2
    assert len(mail.outbox) == 1


def test_the_mail_server_has_a_timeout() -> None:
    assert production.MAILERS["default"]["OPTIONS"]["timeout"] == 10


def test_another_clinics_admin_gets_no_reminder(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin = admin_of(due_in(20))
    MembershipFactory.create(role=Membership.Role.ADMIN)

    run(django_capture_on_commit_callbacks)

    assert [message.to for message in mail.outbox] == [[admin]]


def test_an_unsent_reminder_is_dropped_once_its_credential_expires(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    admin_of(due_in(0))
    with django_capture_on_commit_callbacks(execute=False):
        reminders_enqueue_due(today=TODAY)

    with django_capture_on_commit_callbacks(execute=True):
        reminders_enqueue_due(today=TODAY + dt.timedelta(days=1))

    assert mail.outbox == []


@pytest.mark.django_db(transaction=True)
def test_two_sends_of_one_reminder_at_once_send_one_email() -> None:
    credential = due_in(20)
    admin_of(credential)
    log = ReminderLog.objects.create(credential=credential, threshold_days=30)
    real_send = EmailMessage.send

    def slow_send(message: EmailMessage, *args: Any, **kwargs: Any) -> int:
        time.sleep(0.5)
        return real_send(message, *args, **kwargs)

    with mock.patch.object(EmailMessage, "send", slow_send):
        in_parallel(lambda: reminder_send(reminder_log_id=log.pk))

    assert len(mail.outbox) == 1

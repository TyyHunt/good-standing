from smtplib import SMTPException

from celery import shared_task
from django.utils import timezone

from apps.compliance import services


@shared_task
def enqueue_due_reminders() -> int:
    return services.reminders_enqueue_due(today=timezone.localdate())


@shared_task(autoretry_for=(SMTPException, ConnectionError), retry_backoff=True)
def send_reminder(reminder_log_id: int) -> None:
    services.reminder_send(reminder_log_id=reminder_log_id)

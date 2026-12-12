from celery import shared_task
from django.utils import timezone

from apps.compliance.services import reminder_send, reminders_enqueue_due


@shared_task
def enqueue_due_reminders() -> int:
    return reminders_enqueue_due(today=timezone.localdate())


@shared_task
def send_reminder(reminder_log_id: int) -> None:
    reminder_send(reminder_log_id=reminder_log_id)

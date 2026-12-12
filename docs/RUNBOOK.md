# Runbook

Pages for the Compose stack on one machine. Run the commands from the repository root. Hosted pages wait until the app has a host.

## Reminders did not send

A clinic admin expected a reminder 30 or 7 days before a credential expires, and none arrived. Reminders are safe to run again at any point: the database records each send, so a second run does not send it again (record 0010). The one exception is a worker that dies after the mail left and before the send was recorded; that reminder goes out twice.

1. **Check sending is on.** `docker compose exec web printenv REMINDERS_SEND_ENABLED` prints `true` in Compose. With it off, the job writes and sends nothing.
2. **Check the worker and beat are up.** `docker compose ps worker beat valkey` shows all three running, and `docker compose exec worker celery --app config inspect ping` answers `pong`. If either is down, `docker compose up -d worker beat` starts it.
3. **Check beat sent the job.** `docker compose logs beat | grep "enqueue-due-reminders"` shows a "Sending due task" line each night at 06:00 UTC, or every `REMINDER_EVERY_SECONDS` when that is set.
4. **Check the worker ran it.** `docker compose logs worker | grep -E "enqueue_due_reminders|send_reminder"` shows each run with the number of reminders it enqueued, then one `send_reminder` per reminder. A `send_reminder` line that says "retry" means the mail server refused, timed out or could not be reached; the task tries again up to five times, with waits that grow from up to a minute to up to ten minutes.
5. **Count what is still owed.** `docker compose exec web python manage.py shell -c "from django.utils import timezone; from apps.compliance.models import ReminderLog; print(ReminderLog.objects.filter(sent_at__isnull=True, suppressed=False, credential__superseded_by__isnull=True, credential__expires_on__gte=timezone.localdate()).count())"` prints the reminders not yet sent for credentials still current. The next run enqueues each of them again.
6. **Send them now.** `docker compose exec web python manage.py shell -c "from apps.compliance.tasks import enqueue_due_reminders; enqueue_due_reminders.delay()"` runs the job once, outside the schedule.
7. **Check the mail.** In Compose, sent mail lands in Mailpit at http://localhost:8025.

Not a fault:

- The demo clinic's reminders are written as suppressed and never sent.
- A reminder goes to the clinic's admins, never to the staff member.
- A credential gets the reminder for its nearest threshold only: one that is first seen 5 days before it expires gets the 7-day reminder.
- A renewed or expired credential gets no reminder, and a reminder queued before a renewal is dropped when it runs.
- Editing a credential's expiry clears its reminders, so the new date gets its own.
- A reminder whose credential expired while its sends kept failing is never sent; it stays in the log without `sent_at`.

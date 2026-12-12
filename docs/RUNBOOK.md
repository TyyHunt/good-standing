# Runbook

Pages for the Compose stack on one machine. Run the commands from the repository root. Hosted pages wait until the app has a host.

## Reminders did not send

A clinic admin expected a reminder 30 or 7 days before a credential expires, and none arrived. Reminders are safe to run again at any point: the database records each send, so a second run never sends one twice (record 0010).

1. **Check sending is on.** `docker compose exec web printenv REMINDERS_SEND_ENABLED` prints `true` in Compose. With it off, the job writes and sends nothing.
2. **Check the worker and beat are up.** `docker compose ps worker beat valkey` shows all three running, and `docker compose exec worker celery --app config inspect ping` answers `pong`. If either is down, `docker compose up -d worker beat` starts it.
3. **Check beat sent the job.** `docker compose logs beat | grep "enqueue-due-reminders"` shows a "Sending due task" line each night at 06:00 UTC, or every `REMINDER_EVERY_SECONDS` when that is set.
4. **Check the worker ran it.** `docker compose logs worker | grep -E "enqueue_due_reminders|send_reminder"` shows each run with the number of reminders it enqueued, then one `send_reminder` per reminder. A `send_reminder` line that says "Retry" means the mail server refused or was unreachable; the task tries again with growing waits, three times.
5. **Count what is still owed.** `docker compose exec web python manage.py shell -c "from apps.compliance.models import ReminderLog; print(ReminderLog.objects.filter(sent_at__isnull=True, suppressed=False).count())"` prints the reminders not yet sent. The next run enqueues each of them again.
6. **Send them now.** `docker compose exec web python manage.py shell -c "from apps.compliance.tasks import enqueue_due_reminders; enqueue_due_reminders.delay()"` runs the job once, outside the schedule.
7. **Check the mail.** In Compose, sent mail lands in Mailpit at http://localhost:8025.

Not a fault:

- The demo clinic's reminders are written as suppressed and never sent.
- A reminder goes to the clinic's admins, never to the staff member.
- A credential gets the reminder for its nearest threshold only: one that is first seen 5 days before it expires gets the 7-day reminder.
- A renewed or expired credential gets no reminder.

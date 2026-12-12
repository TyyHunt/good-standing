# 0010. Idempotent reminders

## Status

Accepted, 2026-12-12. Amended the same day, before release, from review findings: an edited expiry, a renewal after the enqueue, the SMTP timeout and late acknowledgement.

## Context

Celery delivers a task at least once. Beat may fire twice, a worker may die after sending and before acknowledging, a retry may follow a send that actually reached the mail server, and an operator may run the job by hand. A clinic admin who gets the same reminder three times stops reading them. A reminder must also never go out for a row the database later rolled back.

## Decision

We will let the database decide what has been sent. `ReminderLog` has one row per credential and threshold, held by the unique constraint `reminder_log_once_per_threshold`, and a check that the threshold is 30 or 7.

- `reminders_enqueue_due(*, today)` takes the date as an argument. It writes a row for each current credential's nearest threshold with `bulk_create(ignore_conflicts=True)`, so a second or overlapping run adds nothing. It then enqueues every unsent, unsuppressed row whose credential is neither renewed nor expired, with `transaction.on_commit`, so a rollback enqueues nothing and a broker that lost its messages is filled again by the next run.
- `reminder_send(*, reminder_log_id)` locks its row with `select_for_update`, returns if it is already sent, suppressed, or its credential was renewed since, sends to the clinic's admins, and records `sent_at` in the same transaction. A second task for the same row waits on the lock, then finds it sent.
- Changing a credential's expiry deletes its reminder rows in the same transaction, so the new date gets its own reminders.
- The SMTP connection times out after 10 seconds. The send task retries on any `OSError`, which covers SMTP, connection, timeout and name-lookup failures, up to five times with waits that grow from up to a minute to up to ten minutes.
- Tasks are acknowledged after they run (`CELERY_TASK_ACKS_LATE`), and a worker that dies mid-task hands it back to the queue (`CELERY_TASK_REJECT_ON_WORKER_LOST`).
- `REMINDERS_SEND_ENABLED` is off by default; with it off, nothing is written or sent. Demo-clinic rows are written as suppressed and never sent.

## Alternative rejected

Check-then-send with no constraint: two overlapping runs both see "not sent" and both send. A unique key in the broker or a cache instead of the database, which a restart or eviction forgets.

## Consequences

The one gap is a send that succeeds when the commit after it fails, for example a worker killed between the two: the row stays unsent and the next attempt sends again. Delivery is at least once, never at most once; that is the right side to err on for a lapsing licence. The log grows by at most two rows per credential.

## How a team runs it

Every job is safe to run twice, and its test runs it twice. Looking into a missing reminder starts from `ReminderLog`: rows with no `sent_at`, not suppressed, for a credential that is neither renewed nor expired, are what the next run will try again.

# 0009. Celery over django.tasks

## Status

Accepted, 2026-12-12.

## Context

Reminder emails go out on a schedule, outside any request, and a failed send must be tried again. The work needs a queue, a worker that survives a web restart, a scheduler, and retries with backoff.

Django 6 has a tasks framework, `django.tasks`, but Django 6.1.4 ships only two backends: `ImmediateBackend`, which runs a task in the calling process, and `DummyBackend`, which stores it and runs nothing. Running tasks in a worker needs a third-party backend.

## Decision

We will run jobs on Celery 5.7 with Valkey as the broker, through `celery[redis]`. The worker and beat run the web image with a different command (record 0003), and only one beat runs. Each task is a one-line call into a service, so the logic stays in plain functions the tests call directly, and tests run tasks eagerly with `CELERY_TASK_ALWAYS_EAGER`.

## Alternative rejected

`django.tasks` now, because the worker it needs is not in Django itself. A host cron calling an HTTP endpoint, because it puts the schedule outside the code and adds an endpoint that must be secured. Both cost less to adopt later because task bodies are one line.

## Consequences

Compose runs three more services: `valkey`, `worker` and `beat`. Celery ships no type hints, so mypy follows its source and only the modules that call it may call untyped functions. A task enqueued during a request must wait for the commit (record 0010).

## How a team runs it

The worker and beat deploy with the same image as the web app. One beat per schedule. A task that exhausts its retries writes an error log line, which an alert watches once there is a host. Moving to `django.tasks` means changing the two task decorators and the one `delay` call in `reminders_enqueue_due`; the services' rules stay as they are.

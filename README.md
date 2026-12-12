# Good Standing

Good Standing tracks the licenses and certifications a clinic's staff must keep current, and emails a reminder before one lapses.

Not hosted yet.

[![ci](https://github.com/TyyHunt/good-standing/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/TyyHunt/good-standing/actions/workflows/ci.yml)

## Run it

You need git and Docker with Compose v2.

```sh
git clone https://github.com/TyyHunt/good-standing.git
cd good-standing
COMMIT_SHA=$(git rev-parse HEAD) docker compose up --build
```

Compose runs the web app, a Celery worker and Celery beat on the one image, beside Postgres, Valkey and Mailpit. Each night at 06:00 UTC, beat has the worker email each clinic's admins about credentials that expire within 30 days, and again within 7; in Compose the mail lands in Mailpit.

Open http://localhost:8000 and choose **View the demo** to look around a sample clinic with synthetic staff, read-only. The page also shows the commit the image was built from and whether the database answered. To make your own clinic, sign up there: the verification link lands in Mailpit at http://localhost:8025, and once you are in, the dashboard offers to set up your clinic. To change things in the demo clinic, run `docker compose exec web python manage.py seed_demo --admin-email <your email>`, which makes your account its admin. The demo then shows your email and your changes on its activity page to anyone who opens it, and every start of the stack restores the clinic's synthetic rows.

## Screens

Written by [frontend/e2e/screens.spec.ts](frontend/e2e/screens.spec.ts) against the seeded demo clinic.

![The landing page with View the demo](docs/screens/home.png)

![The demo clinic's dashboard as its read-only viewer](docs/screens/demo.png)

![The dashboard: status counts, a status filter and the clinic's credentials, soonest expiry first](docs/screens/dashboard.png)

![The dashboard filtered to credentials expiring within 30 days](docs/screens/dashboard-expiring.png)

![The dashboard at 390 pixels wide, with each status in words beside its colour](docs/screens/dashboard-390.png)

![The staff list](docs/screens/staff.png)

![The clinic's activity, newest first, with who made each change](docs/screens/activity.png)

## What is proven, and where

| Claim | Proven by | CI job |
|---|---|---|
| The built image serves the commit it was built from, and the page loads with no console errors under its content security policy | [frontend/e2e/meta.spec.ts](frontend/e2e/meta.spec.ts) | `image-smoke` |
| `/api/meta` reports the database, answers 503 when it is down, and says whether the demo is on | [tests/test_meta.py](tests/test_meta.py) | `python` |
| Every client route gets the app shell, and its scripts carry the request's CSP nonce | [tests/test_spa.py](tests/test_spa.py) | `python` |
| Accounts use the custom user model from the first migration, with one account per email address in any letter case, stored in lower case | [apps/users/tests/test_user.py](apps/users/tests/test_user.py) | `python` |
| Each clinic's data rules are database constraints: one membership per user and clinic, a role of admin or viewer, one staff email per clinic, one credential type per name, expiry after issue, one successor per credential and never itself, and one demo clinic. A renewal never blocks deleting its staff member or clinic | [apps/orgs/tests/test_models.py](apps/orgs/tests/test_models.py), [apps/compliance/tests/test_models.py](apps/compliance/tests/test_models.py) | `python` |
| The reference data, the demo clinic and its read-only viewer come from `seed_reference` and `seed_demo`, which Compose's `init` runs at every start, and a second run of either changes no row count, even after a name or email is edited to another letter case or a demo credential is renewed under the same identifier | [apps/compliance/tests/test_seeds.py](apps/compliance/tests/test_seeds.py) | `python` |
| Reminders go to a clinic's admins, and no other clinic's, at 30 and 7 days before a credential expires, once per credential and threshold: two runs for one date, a task run twice or two sends of one reminder at once send one email, a unique constraint backs it, a rolled-back transaction enqueues nothing, an emptied broker loses nothing, a failed or timed-out send retries, editing a credential's expiry starts its reminders again, a queued reminder for a credential renewed since is not sent, an unsent one is dropped once its credential expires, demo-clinic reminders are never sent, and with `REMINDERS_SEND_ENABLED` off nothing leaves the app. The nightly beat entry names a registered task | [apps/compliance/tests/test_reminders.py](apps/compliance/tests/test_reminders.py) | `python` |
| Celery reads its settings from Django's under the `CELERY_` prefix, and tasks run eagerly under test | [tests/test_celery.py](tests/test_celery.py) | `python` |
| The Celery worker answers a ping and beat is still running after the browser tests, on the built image | [.github/workflows/ci.yml](.github/workflows/ci.yml), the "Worker and beat" step | `image-smoke` |
| Clinics, memberships, staff, credential types and credentials are listed in the Django admin | [tests/test_admin.py](tests/test_admin.py) | `python` |
| A user of one clinic gets 404 for another clinic's staff, and the staff list stays within 6 queries at 1 row and at 200, with any lazy load raising under test | [apps/compliance/tests/test_staff_api.py](apps/compliance/tests/test_staff_api.py) | `python` |
| A credential's status is computed from its expiry date when it is read: expired before today, expiring from today to 30 days on, valid after that. Superseded credentials and other clinics' rows are left out, the counts cover every status, another clinic is a 404, and the list stays within 6 queries at 1 row and at 200 | [apps/compliance/tests/test_credentials_api.py](apps/compliance/tests/test_credentials_api.py) | `python` |
| Creating a clinic makes its creator the admin in one transaction, and `/api/me` lists the user's clinics | [apps/orgs/tests/test_api.py](apps/orgs/tests/test_api.py), [tests/test_me.py](tests/test_me.py) | `python` |
| Every write goes through a service that checks the user is an admin of the clinic, validates, saves and writes its audit row in one transaction, so a failed write leaves neither. A viewer gets 403 naming the admin role, another clinic 404, a duplicate email or a line break in a name 422 with errors by field, even when two admins add it at once, and a write takes at most 10 queries. A clinic with audit history cannot be deleted | [apps/compliance/tests/test_staff_write.py](apps/compliance/tests/test_staff_write.py), [apps/orgs/tests/test_api.py](apps/orgs/tests/test_api.py) | `python` |
| A renewal adds a row that supersedes the old one, and a second renewal of the same credential, one after another or at the same moment, leaves one successor and answers 409. A renewed credential cannot be edited, and a failed write leaves nothing behind. Creating, editing and renewing a credential are audited, an edit locks its row, another clinic's credential is a 404, a viewer gets 403, and each write takes at most 10 queries | [apps/compliance/tests/test_credential_writes.py](apps/compliance/tests/test_credential_writes.py) | `python` |
| Every API operation, read from the OpenAPI schema, has an expected answer for an admin, a viewer, a member of another clinic, an anonymous caller and the demo viewer, and an operation with no row fails the test. A refused call writes no row, a viewer's write gets 403 naming the admin role, and each clinic's `can` list names exactly the operations the user's role may call there | [tests/test_permissions_matrix.py](tests/test_permissions_matrix.py) | `python` |
| With `DEMO_ENABLED` off, `POST /api/demo/session` is a 404. With it on, it signs the visitor in as the demo clinic's viewer, who has no usable password, and refuses a request without the CSRF token. It allows ten a minute per address, and a forged `X-Forwarded-For` header does not reset the count. The demo viewer cannot set a password, add an email or create a clinic, and a demo session can still sign up or ask for a password reset | [apps/orgs/tests/test_demo_session.py](apps/orgs/tests/test_demo_session.py), [tests/test_permissions_matrix.py](tests/test_permissions_matrix.py) | `python` |
| A clinic's activity lists its latest 100 audit events, newest first, with who made each change. Other clinics' events are left out, and the list stays within 6 queries at 1 row and at 200 | [apps/audit/tests/test_activity_api.py](apps/audit/tests/test_activity_api.py) | `python` |
| Audit events, staff and credentials are listed in the Django admin and cannot be added, changed or deleted there; writes go through the app | [tests/test_admin.py](tests/test_admin.py) | `python` |
| `/api/me` answers 401 when signed out and returns the signed-in user | [tests/test_me.py](tests/test_me.py) | `python` |
| Login refuses a request without the CSRF token. Sign-up mails a verification link, and confirming it in the same session signs the account in. While sign-up is closed, the server refuses it and its config says so | [tests/test_accounts.py](tests/test_accounts.py) | `python` |
| Writes from the browser send the CSRF token, and reads do not | [frontend/src/api/fetcher.test.ts](frontend/src/api/fetcher.test.ts) | `frontend` |
| Login and logout work by keyboard alone, focus moves to each new page's heading, and axe finds no WCAG 2.1 AA violations | [frontend/e2e/login.spec.ts](frontend/e2e/login.spec.ts) | `image-smoke` |
| A wrong password shows the server's message beside the field and announces it, offline disables login, an unverified email is told so, an expired session returns to the same page after login, and five wrong passwords lock the account even for the right one, across every server worker | [frontend/e2e/login.spec.ts](frontend/e2e/login.spec.ts) | `image-smoke` |
| Sign-up, the emailed link and the first sign-in work by keyboard alone on the built image, with the mail caught by Mailpit inside the stack, and axe finds no violations | [frontend/e2e/signup.spec.ts](frontend/e2e/signup.spec.ts) | `image-smoke` |
| Sign-up shows every server message beside its field and says when sign-up is closed. Offline, an unreachable server, a used link and a link opened in another browser each have a designed state | [frontend/e2e/signup.spec.ts](frontend/e2e/signup.spec.ts) | `image-smoke` |
| A password reset works through the emailed link by keyboard alone, and the new password logs in. A used link, a weak password, offline and an unreachable server each have a designed state, and the request screen answers the same for an address with no account. A sixth request in a minute is told to wait | [frontend/e2e/reset.spec.ts](frontend/e2e/reset.spec.ts) | `image-smoke` |
| The dashboard shows a clinic's credentials with status counts and a filter kept in the URL, by keyboard, with each status in words beside its colour. Only the chosen filter is marked current, a new filter says it is loading, a session that ends sends the user to login, and "Try again" keeps focus. No credentials, an empty filter, an unreachable server and offline each have a designed state, and axe finds no violations at 1280 and at 390 pixels | [frontend/e2e/dashboard.spec.ts](frontend/e2e/dashboard.spec.ts) | `image-smoke` |
| The screenshots in this README are files a test writes | [frontend/e2e/screens.spec.ts](frontend/e2e/screens.spec.ts) | `image-smoke` |
| A new user creates a clinic from the dashboard and reaches its staff list by keyboard. A blank name, offline and an unreachable server each have a designed state, the staff list shows its rows, its empty state and an error with a way to try again, and axe finds no violations. A user who already has a clinic skips onboarding | [frontend/e2e/clinic.spec.ts](frontend/e2e/clinic.spec.ts) | `image-smoke` |
| An admin adds a staff member by keyboard and sees them in the list. A duplicate email shows the server's message beside the field and announces it, and a refusal, offline and an unreachable server each have a designed state | [frontend/e2e/staff-form.spec.ts](frontend/e2e/staff-form.spec.ts) | `image-smoke` |
| An admin adds, edits and renews a credential by keyboard, and the dashboard shows each change. A second renewal of one credential says it was already renewed, an expiry before issue shows the server's message beside the field, a clinic with no staff, an unreachable server and offline each have a designed state, and axe finds no violations | [frontend/e2e/credential-forms.spec.ts](frontend/e2e/credential-forms.spec.ts) | `image-smoke` |
| A viewer sees no write control on the dashboard or the staff list and is told the clinic is read-only, a form opened by its address says only an admin can, and a hand-made POST from the viewer's session still gets 403. An admin sees every control, and axe finds no violations | [frontend/e2e/roles.spec.ts](frontend/e2e/roles.spec.ts) | `image-smoke` |
| "View the demo" on the built image opens the seeded demo clinic's dashboard, read-only, by keyboard, and axe finds no violations on the landing page. A refused or unreachable demo visit says why and stays on the page, and logging in or signing up after a demo visit ends the demo session | [frontend/e2e/demo.spec.ts](frontend/e2e/demo.spec.ts) | `image-smoke` |
| A clinic's activity page is reached by keyboard and shows who made each change. Offline keeps the loaded rows and says so, no activity and an unreachable server each have a designed state, and axe finds no violations | [frontend/e2e/activity.spec.ts](frontend/e2e/activity.spec.ts) | `image-smoke` |
| On the built image, a new user signs up, creates a clinic, adds a staff member and a credential that expires in 20 days, and the reminder reaches their inbox in Mailpit through the worker, with the schedule at 60 seconds; one more tick adds no second message | [frontend/e2e/reminders.spec.ts](frontend/e2e/reminders.spec.ts) | `image-smoke` |
| Unknown paths and an unreachable server each have their own page, and trying again moves focus to the page that loads | [frontend/e2e/routes.spec.ts](frontend/e2e/routes.spec.ts) | `image-smoke` |
| Login redirects stay on this site | [frontend/src/safeRedirect.test.ts](frontend/src/safeRedirect.test.ts), [frontend/e2e/login.spec.ts](frontend/e2e/login.spec.ts) | `frontend`, `image-smoke` |
| The server log holds no errors and no verification or reset key | [.github/workflows/ci.yml](.github/workflows/ci.yml), the "Server log" step | `image-smoke` |
| The typed client matches the server's schema and allauth's, with no hand-written response types | [Makefile](Makefile), `make check-contract` | `frontend` |
| Entry JavaScript stays at or under 200 kB gzip and CSS at or under 30 kB | [frontend/scripts/check-bundle.ts](frontend/scripts/check-bundle.ts) | `frontend` |

Measured numbers are in [BASELINE.md](BASELINE.md), every pinned version is in [docs/VERSIONS.md](docs/VERSIONS.md), and what to do when something goes wrong is in [docs/RUNBOOK.md](docs/RUNBOOK.md).

## What no host leaves unproven

Nothing runs on a public host yet. Until one does, TLS as a browser sees it, whether mail reaches an inbox, and timings over a real network are not proven here. The page timings in `BASELINE.md` come from the local image.

## Develop

Postgres runs in compose. Django and Vite run on your machine with Python 3.14 through [uv](https://docs.astral.sh/uv/) and Node 26.

```sh
cp .env.example .env
docker compose up -d db valkey mailpit
uv sync
uv run python manage.py migrate
uv run python manage.py createcachetable
uv run python manage.py runserver
```

In a second terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:8000. Vite serves the scripts with hot reload, and Mailpit shows sent mail at http://localhost:8025. To change things in the demo clinic, sign up, then run `uv run python manage.py seed_demo --admin-email <your email>`, which makes your account its admin.

Checks, as CI runs them:

```sh
uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
make check-contract
cd frontend && npx biome ci . && npx tsc -b && npx vitest run && npm run build && npm run bundle
```

With the stack running (`REMINDER_EVERY_SECONDS=60 COMMIT_SHA=$(git rev-parse HEAD) docker compose up --build`), `cd frontend && EXPECTED_COMMIT=$(git rev-parse HEAD) npx playwright test` runs the browser tests against it. `REMINDER_EVERY_SECONDS` runs the reminder job every minute instead of nightly, which the reminder journey waits for, as CI does.

After an API change, run `make client` and commit the regenerated `schema.json`, `allauth-schema.json`, `frontend/src/api/gen` and `frontend/src/api/allauth`.

## If it does not start

- **Port 8000, 5432, 6379, 8025 or 1025 is in use.** Stop the other process. For the database, set `POSTGRES_PORT` in `.env` and change the port in `DATABASE_URL` to match. For Valkey, set `VALKEY_PORT` and change the port in `CELERY_BROKER_URL`. Compose publishes Postgres and Valkey on 127.0.0.1 only.
- **A stale database volume.** `docker compose down -v` deletes the volume and its data, and the next start migrates a fresh database.
- **`init` failed.** `web` waits for it and does not start. `docker compose logs init` shows the migration error.

## Decisions

- [0001. Same-origin SPA with a generated client](docs/adr/0001-same-origin-spa-with-generated-client.md)
- [0002. Custom user model from the first migration](docs/adr/0002-custom-user-model.md)
- [0003. No host yet: the image is the release](docs/adr/0003-no-host-yet-the-image-is-the-release.md)
- [0004. Sessions over JWT](docs/adr/0004-sessions-over-jwt.md)
- [0005. Services and selectors](docs/adr/0005-services-and-selectors.md)
- [0006. One database, the clinic key on the staff member](docs/adr/0006-one-database-clinic-key-on-staff.md)
- [0007. Renewal adds a row](docs/adr/0007-renewal-adds-a-row.md)
- [0008. Permissions as functions](docs/adr/0008-permissions-as-functions.md)
- [0009. Celery over django.tasks](docs/adr/0009-celery-over-django-tasks.md)
- [0010. Idempotent reminders](docs/adr/0010-idempotent-reminders.md)

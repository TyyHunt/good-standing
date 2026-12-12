# Versions

Every version below is the one in a committed lockfile, checked on the date given. A version changes only through a pull request that updates the lockfile and this file.

## Runtime and tools

| Tool | Version | Checked | Notes |
|---|---|---|---|
| Python | 3.14.10 | 2026-11-24 | Installed and pinned by uv through `.python-version`. |
| uv | 0.13.9 | 2026-11-24 | `uv init --app --no-package` gives a project that is not packaged, which suits Django. |
| PostgreSQL | 18.7 | 2026-11-24 | Image `postgres:18.7` in `compose.yaml` and CI. Django 6.1 refuses PostgreSQL below 15. |

## Python packages, from `uv.lock`

| Package | Version | Checked | Notes |
|---|---|---|---|
| Django | 6.1.4 | 2026-12-07 | Released 2026-12-02 with seven security fixes, two of them high severity, per its release notes and PyPI. |
| django-ninja | 1.8.0 | 2026-11-24 | Returning a `(status, body)` tuple is deprecated in 1.8. Views return `ninja.Status`. |
| django-allauth | 65.22.0 | 2026-12-07 | Installed with the `headless`, `headless-spec` and `mfa` extras; only `allauth`, `allauth.account` and `allauth.headless` are in `INSTALLED_APPS`. It ships no type hints, so mypy follows its source (`follow_untyped_imports`). |
| PyYAML | 6.0.3 | 2026-12-07 | Through allauth's `headless-spec` extra. allauth's specification views import it. |
| psycopg | 3.3.9 | 2026-11-24 | With `psycopg-pool` 3.3.3, enabled through `"OPTIONS": {"pool": True}`. |
| pydantic-settings | 2.16.3 | 2026-11-24 | Reads an untracked `.env`. Real environment variables take precedence over it. |
| whitenoise | 6.12.0 | 2026-11-24 | Serves the collected static files with compressed, hashed names. |
| django-vite | 3.2.0 | 2026-11-24 | |
| gunicorn | 27.0.1 | 2026-11-24 | |
| celery | 5.7.0 | 2026-12-11 | Installed with the `redis` extra, which brings kombu's `redis` extra: `redis` and `packaging` 26.3. kombu's Redis transport imports `packaging`; without the extra the worker in the image failed with `ModuleNotFoundError`, while the tests passed because the dev tools install it. It ships no type hints, so mypy follows its source, and `config.celery` and `tests.test_celery` allow calls to its untyped functions. |
| redis | 8.1.0 | 2026-12-11 | The Celery broker client, talking to Valkey. kombu's extra allows `>=6.4.0,<9.0.0`. |
| django-structlog | 11.0.0 | 2026-11-24 | Not used yet. |
| pytest-django | 4.14.0 | 2026-12-07 | Its metadata lists Django 5.2 and 6.0 only. The suite passes on Django 6.1.4 with warnings as errors. |
| pytest | 9.2.0 | 2026-11-24 | |
| pytest-cov | 7.1.0 | 2026-11-24 | |
| factory-boy | 3.3.3 | 2026-11-24 | Typed and generic, but its top-level module re-exports implicitly, so mypy allows that for `factory` only. |
| mypy | 2.4.1 | 2026-11-24 | Strict, with the django-stubs and pydantic plugins. |
| django-stubs | 6.1.2 | 2026-11-24 | |
| ruff | 0.17.6 | 2026-11-24 | The pre-commit hook pins the same version. |
| pre-commit | 4.7.0 | 2026-11-24 | |
| pip-audit | 2.10.1 | 2026-11-24 | Run in CI against `uv export` with hashes. |

## Database settings

`DATABASE_URL` is parsed with pydantic's `PostgresDsn`. Its user and password come back percent-encoded, so `config/settings.py` decodes them with `urllib.parse.unquote`. Checked with `postgres://app:p%40ss%3Aw0rd@db.example.com/prod`, which yields the password `p@ss:w0rd`.

## Front end, from `frontend/package-lock.json`

`frontend/.npmrc` saves exact versions. npm 11 holds back install scripts until a package is approved, and none is: esbuild's postinstall is skipped and Vite and Orval run without it.

| Tool or package | Version | Checked | Notes |
|---|---|---|---|
| Node.js | 26.13.1 | 2026-11-24 | With npm 11.20.0. CI pins the same version. |
| TypeScript | 7.0.2 | 2026-11-24 | `tsc -b` passes with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `verbatimModuleSyntax`, the generated client included. |
| React and React DOM | 19.3.1 | 2026-11-24 | |
| @tanstack/react-query | 5.108.4 | 2026-11-24 | |
| @tanstack/react-router | 1.171.0 | 2026-12-07 | Routes defined in code, with no file-based routing plugin. The router's major version is 1; only TanStack Query is on 5. It has no focus handling of its own, so `src/RouteAnnouncer.tsx` moves focus to the page heading on each navigation. |
| react-hook-form | 7.93.0 | 2026-12-07 | No schema resolver. The server validates, and its errors go beside their fields through `setError`. |
| Vite | 8.3.8 | 2026-11-24 | With `@vitejs/plugin-react` 6.3.0. `build.rolldownOptions.input` names the entry, and the manifest is written to `dist/manifest.json`. |
| Orval | 8.49.0 | 2026-11-24 | React Query hooks over `fetch`, through the mutator in `src/api/fetcher.ts`. |
| Tailwind CSS | 4.3.5 | 2026-11-24 | Through `@tailwindcss/vite` 4.3.5. |
| Biome | 2.6.8 | 2026-11-24 | Formats and lints everything except the generated client. |
| Vitest | 5.1.1 | 2026-11-24 | Reads `vite.config.ts`. Runs `src/**/*.test.ts(x)` only. |
| Playwright | 1.65.1 | 2026-11-24 | Chromium. Tests live in `frontend/e2e`. `image-smoke` runs the `@smoke` tests, then every other test, against the built image. |
| @axe-core/playwright | 4.14.1 | 2026-12-07 | Scans with the tags `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa`. |

TypeScript 7 support: `tsc -b` checks the app, the configs and the scripts. Biome, Vitest, Vite and Orval run on the same sources without errors. Node runs `scripts/check-bundle.ts` directly by stripping its types.

## The contract

- `make schema` writes `schema.json` from Django Ninja. `make client` regenerates `frontend/src/api/gen` from it. `make check-contract` runs both and fails on any difference from the committed files, untracked ones included.
- Orval's fetch client expects the mutator to resolve to `{ data, status, headers }`, and types `data` per documented status. The mutator returns every JSON response this way without throwing, so a documented error such as the 503 from `/api/meta` reaches the page typed. A network failure or a body that is not JSON rejects, and React Query reports it as an error.
- allauth's half: `HEADLESS_SERVE_SPECIFICATION` serves allauth's OpenAPI specification at `/_allauth/openapi.json`, trimmed to the settings in use and to the `browser` client. `make schema` writes it to `allauth-schema.json` with `manage.py export_allauth_schema`, and Orval generates `frontend/src/api/allauth` from it, through the same mutator. `input.filters.tags` limits the output to the tags the app calls. The specification has no `operationId`s, so the generated names come from the method and path. Orval warns that `OptionalTimestamp` puts `nullable` beside a `$ref`, and reads it as that type or `null`.
- Orval writes a JSDoc summary for each operation and an inline comment in its query-key helper. The generated files are committed as Orval writes them and are never edited by hand.

## Accounts and mail

- allauth headless serves the browser flows under `/_allauth/browser/v1/`. `HEADLESS_FRONTEND_URLS` holds paths, not full URLs: allauth makes them absolute from the request (`allauth/core/internal/httpkit.py`, `render_url`).
- `SIGNUP_OPEN` reaches allauth through the account adapter's `is_open_for_signup(request)`. When it returns false, the sign-up endpoint answers 403 and `GET /_allauth/browser/v1/config` reports `is_open_for_signup: false`.
- allauth's browser views keep Django's CSRF check. Ninja views are exempt from the middleware, and Ninja's cookie auth (`django_auth`) runs the check itself on unsafe methods.
- Mail goes through `MAILERS["default"]` over SMTP, with `host` and `port` in its `OPTIONS` from `EMAIL_HOST` and `EMAIL_PORT`. Django's test environment swaps every mailer for the in-memory backend, so tests read `mail.outbox`.
- allauth 65.22.0 defaults `ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION` to `False`; the app sets it to `True`. allauth then signs in on confirmation only while the account that signed up is still in the session (`login_on_verification` in `allauth/account/internal/flows/email_verification.py`). A link opened in another browser verifies the address and answers 401.
- A confirmation key is signed and resolves only to an unverified address (`EmailConfirmationHMAC.from_key`), so a used link and one older than `ACCOUNT_EMAIL_CONFIRMATION_EXPIRE_DAYS` (default 3) get the same 400, `invalid_or_expired_key`.
- A password reset request answers 200 whether or not an account uses the address, so the screen cannot reveal which addresses have accounts. A reset key is checked with `X-Password-Reset-Key` on `GET /_allauth/browser/v1/auth/password/reset`. It comes from allauth's subclass of Django's `PasswordResetTokenGenerator`, so it expires after `PASSWORD_RESET_TIMEOUT` (default three days) and stops working once the password changes: a used key gets 400, `invalid_password_reset`. `ACCOUNT_LOGIN_ON_PASSWORD_RESET` stays at its default, `False`, so a reset answers 401 and the user logs in with the new password.
- allauth sends one verification mail per address every three minutes (the `confirm_email` rate limit) and keeps its other rate limits in Django's cache. The cache is Django's database cache, in the `django_cache` table that `createcachetable` makes, so the image's three gunicorn workers share one count. The test settings use the in-memory cache, and the suite clears it after each test so one test's mail does not silence the next.
- `RATE_LIMITS` in the environment, a JSON object, overrides allauth's limits by action. The image leaves it empty and keeps allauth's defaults. `compose.yaml` and `.env.example` lift the per-IP limits on sign-up and login and keep the per-account parts of `login_failed` and `reset_password`, so the browser tests can run back to back and still prove the five-failure lockout.
- Django's `normalize_email` lowercases only the domain, and allauth finds an existing account by exact email. The user manager lowercases the whole address, so an account made with `createsuperuser` or the admin is found by allauth instead of tripping `user_email_unique`.
- gunicorn 27 opens a control socket under `$HOME/.gunicorn` by default (`gunicorn/config.py`, `ControlSocket`). The image's `app` user has no home directory and nothing uses the socket, so the image runs with `--no-control-socket`. It also writes no access log: verification and reset keys sit in the URL path, and gunicorn cannot redact them.
- TanStack Router builds a route's search as its parent's search with the route's validated search spread over it (`@tanstack/router-core` `router.ts`, `preMatchSearch`). A `validateSearch` that leaves a key out keeps the raw value, so the login route always returns `redirect`, cleaned or `undefined`.
- The app shell sets the `csrftoken` cookie through `ensure_csrf_cookie`, so the first login request can carry the token.
- Mailpit's REST API: `GET /api/v1/messages` lists messages with their recipients and subjects, and `GET /api/v1/message/{ID}` returns one with its plain-text body in `Text`. Checked against v1.34.1.

## Pages and the content security policy

- django-vite 3.2.0 passes extra tag arguments through as attributes, so `spa.html` puts the request's CSP nonce on every script tag.
- In development, Vite's client injects style tags. It reads the nonce from `<meta property="csp-nonce">`, which `spa.html` renders.
- Checked in Chromium with no console errors: `DEBUG=false` serving the built assets through WhiteNoise, and `DEBUG=true` with the Vite dev server.

## Images and CI actions

| Item | Version | Checked | Notes |
|---|---|---|---|
| Python base image | `python:3.14.10-slim-trixie` | 2026-11-24 | |
| Mailpit | `axllent/mailpit:v1.34.1` | 2026-12-07 | The latest release on GitHub, published 2026-11-30. SMTP on 1025, web UI and REST API on 8025. Compose only. |
| Node build stage | `node:26.13.1-slim` | 2026-11-24 | Used only to build `frontend/dist`. |
| uv image | `ghcr.io/astral-sh/uv:0.13.9` | 2026-11-24 | Copies the `uv` binary into the Python stage. |
| actions/checkout | v7.0.1 | 2026-11-24 | Pinned to `3d3c42e5aac5ba805825da76410c181273ba90b1`. |
| astral-sh/setup-uv | v10.4.0 | 2026-11-24 | Pinned to `1db35dd8eee11c5894872e0b383ae6c406cf738d`. |
| actions/setup-node | v7.1.0 | 2026-11-24 | Pinned to `949feb2413d6458794dcd2491c4babbbce0c15c1`. |
| actions/upload-artifact | v7.0.2 | 2026-11-24 | Pinned to `cf430e030ddbb5b0abf93d22962f4752f3646cd9`. |
| Lighthouse | 13.6.0 | 2026-11-24 | Run with `npx` for `BASELINE.md`. Not a dependency. |
| Valkey | `valkey/valkey:9.2.2` | 2026-12-11 | The newest release tag on Docker Hub. The Celery broker in Compose, on 6379. |

## Compose

- `init` runs `migrate`, `createcachetable` and `seed_demo`, which runs `seed_reference` first, then exits. A second `docker compose up` reruns it and changes no row count. `web` depends on it with `condition: service_completed_successfully`, so it never starts before migrations finish or after they fail.
- `docker compose up --wait` accepts the exited `init`: it returns 0 once `db` and `web` are healthy and `init` has exited 0. Checked with Compose 5.8.0.
- For day-to-day work, `docker compose up -d db valkey mailpit` starts the services beside `runserver` and `npm run dev`. `POSTGRES_PORT` moves Postgres's host port when 5432 is taken.
- `worker` and `beat` run the web image with a `celery --app config` command and wait for `init` and a healthy `valkey`. Beat keeps its schedule in `/tmp/celerybeat-schedule`: the image's `app` user cannot write to `/app`, and Celery's periodic-tasks guide says only one beat may run for a schedule. `docker compose up --wait` returned 0 while a worker that exited a second later was still starting, so `image-smoke` pings the worker and checks beat after the browser tests.
- `config/celery.py` follows Celery 5.7's "First steps with Django": `config_from_object("django.conf:settings", namespace="CELERY")` and `autodiscover_tasks()`, with `config/__init__.py` importing the app so `@shared_task` binds to it. The test settings set `CELERY_TASK_ALWAYS_EAGER` and `CELERY_TASK_EAGER_PROPAGATES`.
- Django 6.1.4 ships two `django.tasks` backends, `ImmediateBackend` and `DummyBackend` (`django/tasks/backends/`); neither runs tasks in a worker, so jobs run on Celery (record 0009).
- pytest-django 4.14.0's `django_capture_on_commit_callbacks` fixture returns `TestCase.captureOnCommitCallbacks`; with `execute=True` it runs the captured callbacks, so a test sees what a committed request would enqueue.
- In eager mode Celery's `apply()` reruns a task that raised `Retry`, but only when `throw=False`: with `task_eager_propagates` on, the tracer re-raises the `Retry` first. The retry test calls `send_reminder.apply(..., throw=False)`.
- Django 6.1 marks `send_mail`'s API as frozen and points new code to `EmailMessage`; the reminder uses `EmailMessage(...).send()`. `smtplib.SMTPException` is a subclass of `OSError`, and the send task retries on it and on `ConnectionError`.
- Beat sends an interval entry first one full interval after it starts, then every interval: with `REMINDER_EVERY_SECONDS=60`, beat started at 18:44:10.859 and first sent `enqueue-due-reminders` at 18:45:10.940 (2026-12-12, local stack). The smoke journey polls Mailpit for up to 180 seconds for that reason, then waits 75 seconds for one more tick.
- `REMINDER_EVERY_SECONDS` replaces the nightly `crontab(hour=6, minute=0)` entry with an interval when it is not 0. Compose passes `${REMINDER_EVERY_SECONDS:-0}` through, and `image-smoke` sets it to 60.
- Mailpit's `GET /api/v1/search?query=to:"<address>"` lists the messages to one address; the journey counts those whose subject is the reminder's.
- Celery 5.7 acknowledges a task just before it runs unless `task_acks_late` is set (`celery/app/defaults.py`). The app sets `CELERY_TASK_ACKS_LATE` and `CELERY_TASK_REJECT_ON_WORKER_LOST`, so a worker killed mid-send hands the task back; the send is idempotent, so a redelivery is safe.
- Django 6.1's SMTP backend takes `timeout` among its options; without it `smtplib` waits for ever. `MAILERS` sets 10 seconds. `smtplib.SMTPException`, `ConnectionError`, `TimeoutError` and `socket.gaierror` are all `OSError`s, so the send task retries on `OSError`, with `retry_backoff=60` and `max_retries=5`: Celery's full jitter waits a random time up to 60, 120, 240, 480 and 600 seconds (`retry_backoff_max`).
- `Text` in `config/schemas.py` refuses control characters and the Unicode line and paragraph separators. A line break in a staff name made Python's email policy refuse the reminder's Subject header on every send.
- Compose publishes Postgres and Valkey on 127.0.0.1 only; Valkey has no password and anyone who can reach it can stop the worker. `VALKEY_PORT` moves its host port as `POSTGRES_PORT` does.

## GitHub

- The repository is private on GitHub Free. Branch protection on a private repository returns HTTP 403, "Upgrade to GitHub Pro or make this repository public". The rule waits for the repository to go public: require `python`, `frontend` and `image-smoke`, require branches to be up to date, apply to admins, and allow no force pushes or deletions.
- The API reports no `security_and_analysis` settings for the private repository, so push protection is checked again when it goes public.
- CI runs on GitHub-hosted `ubuntu-24.04` runners.

## Clinic data and screens

- `Credential.supersedes` deletes with `RESTRICT`, not `PROTECT`. `PROTECT` refuses even when the referencing credential is being deleted in the same cascade, so a staff member or clinic with a renewal could not be deleted; `RESTRICT` allows that cascade and still refuses deleting a superseded credential alone (`django/db/models/deletion.py`, Django 6.1.4).
- A partial unique constraint, `organization_one_demo`, allows one clinic with `is_demo`; `seed_demo` finds it by that flag, so parallel seeds cannot make two.
- TanStack Router's `Link` writes `aria-current="page"` itself when active, and by default matches search params partially, so a link with `search={{}}` is active on every filtered view. The filter links set `activeOptions={{ exact: true }}`.
- With `placeholderData: keepPreviousData`, TanStack Query keeps the previous rows while a new filter loads and reports `isPlaceholderData`; the dashboard shows "Loading ... credentials" in that window so old rows never sit under a new label.
- Chromium makes a scroll container keyboard-focusable on its own; Safari does not, and Biome's `noNoninteractiveTabindex` refuses `tabIndex={0}` on a non-interactive element. The credential table fits 390 pixels instead: the identifier column hides below Tailwind's `sm` breakpoint and cells wrap.

## Roles and the demo

- django-ninja 1.8.0 throttles an operation through `throttle=`. `ninja.throttling.AnonRateThrottle` keeps its history in Django's default cache, the database cache the three workers share, and answers 429 with `{"detail": "Too many requests."}`. It counts any request whose `request.auth` is unset, so on an operation with `auth=None` it counts every caller.
- With `NINJA_NUM_PROXIES` unset, the throttle keys on the whole `X-Forwarded-For` header when one is present (`ninja/throttling.py`, `get_ident`), and a caller sets that header. The app sets `NINJA_NUM_PROXIES = 0`, so the key is the connection's address.
- Ninja views are exempt from Django's CSRF middleware, and an operation with `auth=None` runs no CSRF check. `demo_session_create` calls `ninja.utils.check_csrf` itself, so another site cannot sign a visitor out of their own session and into the demo.
- Lighthouse 13.6.0 starts each run with storage cleared, and a `Cookie` sent with `--extra-headers` did not reach the page's `/api/me` call, which got 401, so the run measured the login page. Lighthouse's "Authenticated pages" guide describes a signed-in browser with a debugging port, then `--port` and `--disable-storage-reset`. `scripts/dashboard-timings.ts` uses Playwright's persistent context as that browser. Playwright holds each new tab until its client attaches, so Lighthouse runs through the asynchronous `execFile`; `execFileSync` blocked the client and the run never started.
- `login(request, user, backend=...)` rotates the session key and the CSRF token, so a demo session keeps nothing from the visitor's earlier one.
- allauth 65.22.0 has no single hook for account changes. Its adapter's `clean_password(password, user)` runs for a password change, a first password and a reset. `clean_email(email)` is passed no user and runs for every form with an email, sign-up and a reset request included, but the adapter's `request` is the current request (`allauth.core.context`). The adapter refuses the demo viewer only when that request's view is `headless:browser:account:manage_email`, where an address is added or changed, so a demo visitor can still sign up or ask for a reset. Sign-up and login answer 409 while any session is signed in; the login and sign-up screens then end that session and submit once more. The demo viewer has no email address rows, so there is none to remove, verify or make primary.

## Writes and typed errors

- Ninja's `@api.exception_handler` turns Django's `ValidationError` from `full_clean()` and Ninja's own input `ValidationError` into one 422 body, `{"errors": [{"param", "code", "message"}]}`, the shape allauth already uses, and Django's `PermissionDenied` into a 403 `{"detail"}`. Each endpoint declares those statuses, so Orval types them.
- `full_clean()` validates each foreign key with a query. `audit_record` passes the clinic and actor it was given and excludes those two fields from validation, keeping a write within 10 queries.
- A constraint on expressions, such as `Lower("email")`, reports its violation as a non-field error. `staff_member_email_unique` sets `violation_error_code="duplicate_email"` and a readable `violation_error_message`, which reach the client as is.
- `full_clean()` checks each check constraint with its own query inside a savepoint, three queries in a test. The credential services call `full_clean(validate_constraints=False)` and `Credential.clean()` checks the dates in Python, which also puts the message on `expires_on`; the database constraint stays the guarantee.
- `credential_renew` lets the unique index on `supersedes_id` decide: the `IntegrityError` of a second renewal becomes a 409. `credential_update` locks only the credential's row with `select_for_update(of=("self",))`.
- `full_clean()` checks a unique constraint with a SELECT, so two requests can both pass it; the second insert then raises `IntegrityError` at the unique index. `staff_create` turns that into the same 422 as a sequential duplicate, and `credential_renew` into the 409. A renewal locks the credential it renews with `select_for_update`, so an edit and a renewal of one credential queue behind each other, and an edit refuses a credential that already has a successor.
- `AuditEvent.organization` is `PROTECT`: a clinic with audit history cannot be deleted by any path, which keeps the trail append-only.
- TanStack Query's `invalidateQueries` refetches only queries that are mounted. The forms navigate first and invalidate after, so the list they return to refetches; the edit and renew forms show their credential only after a read made since they mounted (`isFetchedAfterMount`), and do not refetch on window focus, so a draft survives switching tabs.

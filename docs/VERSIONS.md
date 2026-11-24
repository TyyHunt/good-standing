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
| Django | 6.1.3 | 2026-11-24 | Released 2026-11-03 with five low-severity security fixes, per its release notes and PyPI. |
| django-ninja | 1.8.0 | 2026-11-24 | Returning a `(status, body)` tuple is deprecated in 1.8. Views return `ninja.Status`. |
| django-allauth | 65.22.0 | 2026-11-24 | Installed with the `headless` and `mfa` extras. Configured from the accounts work onward. |
| psycopg | 3.3.9 | 2026-11-24 | With `psycopg-pool` 3.3.3, enabled through `"OPTIONS": {"pool": True}`. |
| pydantic-settings | 2.16.3 | 2026-11-24 | Reads an untracked `.env`. Real environment variables take precedence over it. |
| whitenoise | 6.12.0 | 2026-11-24 | Serves the collected static files with compressed, hashed names. |
| django-vite | 3.2.0 | 2026-11-24 | |
| gunicorn | 27.0.1 | 2026-11-24 | |
| celery | 5.7.0 | 2026-11-24 | Not used yet. |
| redis | 8.1.0 | 2026-11-24 | Not used yet. |
| django-structlog | 11.0.0 | 2026-11-24 | Not used yet. |
| pytest-django | 4.14.0 | 2026-11-24 | Its metadata lists Django 5.2 and 6.0 only. The suite passes on Django 6.1.3 with warnings as errors. |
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

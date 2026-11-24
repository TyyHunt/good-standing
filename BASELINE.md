# Baseline

Measured numbers for the budgets the project holds, and for the build itself. A row names where it was measured. "Local image" means the Docker image built from this repo and run under `compose.yaml` on a developer machine, not a hosted deployment.

## Budgets

| Budget | Ceiling | Measured | How | Date |
|---|---|---|---|---|
| Entry JavaScript, gzip | 200 kB | 78.6 kB | `npm run bundle`, which fails CI over the ceiling | 2026-11-24 |
| Entry CSS, gzip | 30 kB | 2.1 kB | `npm run bundle` | 2026-11-24 |

## Image

Measured on an Apple Silicon Mac with Docker Engine 29.5.2 under Colima, base images already pulled.

| Measure | Value | How | Date |
|---|---|---|---|
| Cold build | 53 s | `docker compose build --no-cache web` | 2026-11-24 |
| Image size | 136 MB | `docker image inspect good-standing:local` | 2026-11-24 |
| Stack start to healthy | 7 s | `docker compose up -d --wait` with the database already running | 2026-11-24 |

## CI

Measured on GitHub's `ubuntu-24.04` runner, run 45349426372.

| Measure | Value | How | Date |
|---|---|---|---|
| `image-smoke` wall time | 103 s | The job's last step | 2026-11-24 |
| Stack cold start in CI | 19 s | `docker compose up --wait` after the build, with a fresh database | 2026-11-24 |

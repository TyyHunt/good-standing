# Baseline

Measured numbers for the budgets the project holds, and for the build itself. A row names where it was measured. "Local image" means the Docker image built from this repo and run under `compose.yaml` on a developer machine, not a hosted deployment.

## Budgets

| Budget | Ceiling | Measured | How | Date |
|---|---|---|---|---|
| Entry JavaScript, gzip | 200 kB | 125.8 kB | `npm run bundle`, which fails CI over the ceiling | 2026-12-11 |
| Entry CSS, gzip | 30 kB | 3.2 kB | `npm run bundle` | 2026-12-11 |

## Image

Measured on an Apple Silicon Mac with Docker Engine 29.5.2 under Colima, base images already pulled.

| Measure | Value | How | Date |
|---|---|---|---|
| Cold build | 53 s | `docker compose build --no-cache web` | 2026-11-24 |
| Image size | 138 MB | `docker image inspect good-standing:local` | 2026-12-11 |
| Stack start to healthy | 9 s | `docker compose up -d --wait` with the database already running, now with Valkey, the worker and beat | 2026-12-11 |

## Data, local

Measured on the same Mac with `uv run` against the compose database, timed with `time -p`, including Python's start.

| Measure | Value | How | Date |
|---|---|---|---|
| `seed_demo --staff 250`, first run | 4.9 s | Writes 250 staff members and 1,000 credentials | 2026-12-08 |
| `seed_demo --staff 250`, second run | 3.4 s | Finds every row and adds none | 2026-12-08 |
| `GET /api/organizations/{id}/credentials` at 1,000 credentials | 15 ms | Median of 7 requests through Django's test client inside the local image, with production settings and the demo clinic seeded with `--staff 250`; network time not included | 2026-12-08 |

## CI

Measured on GitHub's `ubuntu-24.04` runner, run 49012504487, with the reminder journey in the smoke tests on a 60-second schedule, every browser test, and the worker and beat running beside `web`.

| Measure | Value | How | Date |
|---|---|---|---|
| `image-smoke` wall time | 263 s | The job's last step; the smoke tests took 1.8 minutes, most of it the reminder journey's wait for a tick and one more | 2026-12-12 |
| Stack cold start in CI | 20 s | `docker compose up --wait` after the build, with a fresh database | 2026-12-12 |

`playwright install --with-deps` fetches system packages from Ubuntu's mirror on every run. It took 27 s on run 48112777238, and 515 to 1003 s on three runs on 2026-12-08 when the mirror served 46 kB/s.

## Page timings, local image

Default Lighthouse 13.6.0 runs against pages at `http://localhost:8000`, served by the image under `compose.yaml`. The defaults are a mobile form factor with simulated throttling: 150 ms round trip, 1,638.4 Kbps throughput and a 4x CPU slowdown. These are local image numbers, not field data from a host. They are checked at each release, not in CI.

| Page | Metric | Budget | Local image | Date |
|---|---|---|---|---|
| Landing | Largest Contentful Paint | 2.5 s | 0.8 s | 2026-12-11 |
| Landing | Cumulative Layout Shift | 0.1 | 0 | 2026-12-11 |
| Landing | Total Blocking Time | 200 ms | 0 ms | 2026-12-11 |
| Dashboard, through the demo | Largest Contentful Paint | 2.5 s | 0.6 s | 2026-12-11 |
| Dashboard, through the demo | Cumulative Layout Shift | 0.1 | 0 | 2026-12-11 |
| Dashboard, through the demo | Total Blocking Time | 200 ms | 1 ms | 2026-12-11 |

Category scores on the same run: performance 100, accessibility 100, best practices 100, SEO 91. The SEO miss is `robots.txt`, which waits for a host.

To repeat it: `COMMIT_SHA=$(git rev-parse HEAD) docker compose up --build -d --wait`, then `npx lighthouse@13.6.0 http://localhost:8000/ --chrome-flags="--headless=new"`.

The dashboard needs a session, so `npm run timings` in `frontend/` signs in with "View the demo" in Playwright's Chromium, then runs the same Lighthouse defaults on `/dashboard` in that browser with `--disable-storage-reset`. It fails when Lighthouse ends anywhere but the dashboard, or when a metric is over its budget.

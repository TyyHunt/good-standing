# Baseline

Measured numbers for the budgets the project holds, and for the build itself. A row names where it was measured. "Local image" means the Docker image built from this repo and run under `compose.yaml` on a developer machine, not a hosted deployment.

## Budgets

| Budget | Ceiling | Measured | How | Date |
|---|---|---|---|---|
| Entry JavaScript, gzip | 200 kB | 122.6 kB | `npm run bundle`, which fails CI over the ceiling | 2026-12-08 |
| Entry CSS, gzip | 30 kB | 3.1 kB | `npm run bundle` | 2026-12-08 |

## Image

Measured on an Apple Silicon Mac with Docker Engine 29.5.2 under Colima, base images already pulled.

| Measure | Value | How | Date |
|---|---|---|---|
| Cold build | 53 s | `docker compose build --no-cache web` | 2026-11-24 |
| Image size | 138 MB | `docker image inspect good-standing:local` | 2026-12-08 |
| Stack start to healthy | 7 s | `docker compose up -d --wait` with the database already running | 2026-11-24 |

## Data, local

Measured on the same Mac with `uv run` against the compose database, timed with `time -p`, including Python's start.

| Measure | Value | How | Date |
|---|---|---|---|
| `seed_demo --staff 250`, first run | 4.9 s | Writes 250 staff members and 1,000 credentials | 2026-12-08 |
| `seed_demo --staff 250`, second run | 3.4 s | Finds every row and adds none | 2026-12-08 |
| `GET /api/organizations/{id}/credentials` at 1,000 credentials | 15 ms | Median of 7 requests through Django's test client inside the local image, with production settings and the demo clinic seeded with `--staff 250`; network time not included | 2026-12-08 |

## CI

Measured on GitHub's `ubuntu-24.04` runner, run 48112777238, with the sign-up journey in the smoke tests.

| Measure | Value | How | Date |
|---|---|---|---|
| `image-smoke` wall time | 91 s | The job's last step | 2026-12-08 |
| Stack cold start in CI | 19 s | `docker compose up --wait` after the build, with a fresh database | 2026-12-08 |

`playwright install --with-deps` fetches system packages from Ubuntu's mirror on every run. It took 27 s here, and 515 to 1003 s on three runs the same day when the mirror served 46 kB/s.

## Page timings, local image

A default Lighthouse 13.6.0 run against `http://localhost:8000/`, served by the image under `compose.yaml`. The defaults are a mobile form factor with simulated throttling: 150 ms round trip, 1,638.4 Kbps throughput and a 4x CPU slowdown. These are local image numbers, not field data from a host. They are checked at each release, not in CI.

| Metric | Budget | Local image | Date |
|---|---|---|---|
| Largest Contentful Paint | 2.5 s | 0.8 s | 2026-12-08 |
| Cumulative Layout Shift | 0.1 | 0 | 2026-12-08 |
| Total Blocking Time | 200 ms | 0 ms | 2026-12-08 |

Category scores on the same run: performance 100, accessibility 100, best practices 100, SEO 91. The SEO miss is `robots.txt`, which waits for a host.

To repeat it: `COMMIT_SHA=$(git rev-parse HEAD) docker compose up --build -d --wait`, then `npx lighthouse@13.6.0 http://localhost:8000/ --chrome-flags="--headless=new"`.

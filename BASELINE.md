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

Measured on GitHub's `ubuntu-24.04` runner, run 48103154290, attempt 2, with the sign-up journey in the smoke tests.

| Measure | Value | How | Date |
|---|---|---|---|
| `image-smoke` wall time | 578 s | The job's last step | 2026-12-08 |
| Installing Playwright and its system packages | 515 s | The "Install Playwright" step. `--with-deps` fetched 21.5 MB from an Ubuntu mirror at 46 kB/s; the same step took 29 to 31 s in the runs of 2026-12-07 | 2026-12-08 |
| `image-smoke` wall time without that step | 63 s | The two rows above | 2026-12-08 |
| Stack cold start in CI | 15 s | `docker compose up --wait` after the build, with a fresh database | 2026-12-08 |

## Page timings, local image

A default Lighthouse 13.6.0 run against `http://localhost:8000/`, served by the image under `compose.yaml`. The defaults are a mobile form factor with simulated throttling: 150 ms round trip, 1,638.4 Kbps throughput and a 4x CPU slowdown. These are local image numbers, not field data from a host. They are checked at each release, not in CI.

| Metric | Budget | Local image | Date |
|---|---|---|---|
| Largest Contentful Paint | 2.5 s | 0.8 s | 2026-11-24 |
| Cumulative Layout Shift | 0.1 | 0 | 2026-11-24 |
| Total Blocking Time | 200 ms | 0 ms | 2026-11-24 |

Category scores on the same run: performance 100, accessibility 100, best practices 100, SEO 91. The SEO miss is `robots.txt`, which waits for a host.

To repeat it: `COMMIT_SHA=$(git rev-parse HEAD) docker compose up --build -d --wait`, then `npx lighthouse@13.6.0 http://localhost:8000/ --chrome-flags="--headless=new"`.

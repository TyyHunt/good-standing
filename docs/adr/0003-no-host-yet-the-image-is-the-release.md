# 0003. No host yet: the image is the release

## Status

Accepted, 2026-11-24.

## Context

The app has no public host yet, and no budget for one. Without a host, a passing test suite run against `runserver` says little about what a host would run: gunicorn, collected static files, the production settings defaults and a non-root process inside an image.

## Decision

We will treat the Docker image as the release. On every pull request, CI builds the image with the commit under test and starts it under `compose.yaml` with Postgres. It then runs Django's deploy checks inside the image on its production defaults, and runs the Playwright tests tagged `@smoke` against it. A release is a git tag on a commit whose image passed `image-smoke`.

## Alternative rejected

Testing against `runserver` alone. It never exercises gunicorn, WhiteNoise's hashed files, the image's user or the defaults in `config/env.py`, and those are where faults that only show up in deployment live.

## Consequences

A host later is configuration: the same image, its environment variables and a proxy that terminates TLS. Until then, TLS in a browser, mail delivery and timings over a real network stay unproven, and the README says so. Each CI run spends about two minutes on the image.

## How a team runs it

No pull request merges while `image-smoke` is red. The README's run block and the job use the same compose file, so the command a reviewer runs is the one CI proves.

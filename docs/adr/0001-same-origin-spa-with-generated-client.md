# 0001. Same-origin SPA with a generated client

## Status

Accepted, 2026-11-24.

## Context

The app needs an interactive dashboard and forms, and a typed front end. Django must stay the authority for rules, permissions and validation, and the browser should authenticate with Django's session cookie and CSRF token, with no token stored in JavaScript. The API and the page change together, so a mismatch between them has to fail in CI, before anyone opens a browser.

## Decision

We will serve a React app from Django on the same origin. Django renders one template through django-vite, Django Ninja publishes the OpenAPI schema, and Orval generates typed React Query hooks from it. No response type is written by hand. `make check-contract` regenerates the schema and the client and fails on any difference from the committed files.

## Alternative rejected

Django templates with htmx keep one language, but give up a typed client and TypeScript's checks. Next.js adds a second server and a second origin, with CORS and cookie settings to match, for server rendering this app does not need.

## Consequences

Sessions and CSRF work as Django ships them. The build has two toolchains, and the contract check ties them together, so every API change carries its regenerated client in the same pull request.

## How a team runs it

CI runs the contract check, `tsc -b`, Biome, Vitest, the build and the bundle budget on every pull request. A drill broke each gate once on a throwaway branch and each failed alone: [contract](https://github.com/TyyHunt/good-standing/actions/runs/45352182467), [types](https://github.com/TyyHunt/good-standing/actions/runs/45352572418), [lint](https://github.com/TyyHunt/good-standing/actions/runs/45352875643), [unit tests](https://github.com/TyyHunt/good-standing/actions/runs/45353182613), [bundle budget](https://github.com/TyyHunt/good-standing/actions/runs/45353547366), [image-smoke](https://github.com/TyyHunt/good-standing/actions/runs/45353937349).

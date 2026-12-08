# 0004. Sessions over JWT

## Status

Accepted, 2026-12-07.

## Context

The browser app signs users in, keeps them signed in and signs them out. Django ships sessions and CSRF protection, and record 0001 serves the app and the API from one origin. Accounts come from django-allauth's headless API, which offers a session client for browsers and a token client for apps.

## Decision

The browser authenticates with Django's HttpOnly session cookie and sends the CSRF token in the `X-CSRFToken` header on unsafe requests. allauth runs only its `browser` client. Ninja endpoints require a session by default, and the client asks `/api/me` who is signed in. Orval generates allauth's calls from allauth's own OpenAPI specification, which `make check-contract` exports and checks like the Ninja schema.

## Alternative rejected

JWT in the browser. Any script running on the page can read a token kept where JavaScript reaches it, and a token stays valid until it expires, so logout needs a refresh flow and a revocation list. A token is the right call for a native mobile app or a third-party API client, which have no cookie jar on this origin; allauth's `app` client serves them.

## Consequences

Logout ends the session on the server at once. Every unsafe request carries the CSRF token, so the app shell sets the cookie. A second origin would need CORS and cookie changes.

## How a team runs it

Tests show a login without the token gets 403 and the same request with it succeeds. Playwright logs in, logs out and returns after an expired session, on the built image in CI.

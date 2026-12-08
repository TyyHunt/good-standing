# 0005. Services and selectors

## Status

Accepted, 2026-12-08.

## Context

Every read must show only the rows of a clinic the user belongs to, and every write must keep the database's rules. Django's ORM loads related rows lazily, so a loop over a list can run one query per row. Django 6.1 adds fetch modes: `FETCH_ONE` (the default), `FETCH_PEERS`, which loads a missing field for every instance from the same QuerySet at once, and `FETCH_RAISE`, which raises `FieldFetchBlocked`. A mode is set per QuerySet or through a custom manager. There is no global setting. It is copied to related objects fetched from an instance, but does not change a related manager's queries.

## Decision

We will put writes in `services.py`: keyword-only, typed functions that run in `transaction.atomic` and call `full_clean()` before saving. We will put reads in `selectors.py`: each starts from the user's membership in the clinic named in the URL, a 404 when there is none, and sets `selector_fetch_mode()`. That gives `FETCH_PEERS` in production and `FETCH_RAISE` when `RAISE_ON_LAZY_FETCH` is on, as in the test settings. Endpoints only call one service or selector.

## Alternative rejected

Queries in endpoints. Each would repeat the clinic filter, and one missed filter leaks a clinic.

## Consequences

One place answers which rows a user may see. A lazy load fails a test, and in production it is batched instead of repeated. Related managers sit outside fetch modes, so query-count tests cover them.

## How a team runs it

Review rejects ORM calls in `api.py`. Each endpoint has a tenancy test and a query budget: at most 6 queries at 1 row and at 200.

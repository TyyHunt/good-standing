# 0007. Renewal adds a row

## Status

Accepted, 2026-12-08.

## Context

A credential is renewed when a new certificate replaces one that is about to lapse. The old identifier and dates matter afterwards: the audit trail, an inspector's question about last year, and reminders that must not fire for a renewed credential. Two admins may press "Renew" at the same moment, or one may press it twice.

## Decision

We will renew by adding a row. `credential_renew` creates a credential for the same staff member and type whose `supersedes` points at the old one, in one transaction with its audit row. `supersedes` is a one-to-one field, so the database gives it a unique index: a second renewal of the same credential, one after another or at once, fails at that index, and the API answers 409, "This credential has already been renewed." Lists leave out any credential another one supersedes. Correcting a credential is a separate write that locks its row with `select_for_update`; the last write wins and both versions go in the audit row.

## Alternative rejected

Updating the dates in place, with a `version` column checked on every write. It loses the old identifier and dates, and every write must handle a stale version.

## Consequences

The history of a credential is a chain of rows. Every read must leave out superseded rows, and a superseded credential cannot be deleted on its own.

## How a team runs it

A test renews one credential twice and expects one successor and one 409. Only `credential_renew` sets `supersedes`; the admin shows it read-only.

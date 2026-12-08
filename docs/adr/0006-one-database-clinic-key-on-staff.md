# 0006. One database, the clinic key on the staff member

## Status

Accepted, 2026-12-08.

## Context

Each clinic's staff and credentials must stay invisible to every other clinic. The app runs on one Postgres database, and Django keeps one migration history per app. A credential belongs to a staff member, who belongs to a clinic.

## Decision

We will keep every clinic in one database and one schema, with the clinic as an ordinary foreign key. `StaffMember.organization` is the tenancy key. A credential reaches its clinic through its staff member and has no clinic key of its own. The rules the data must keep are database constraints, created in the first migration of each app: one membership per user and clinic, a role of `admin` or `viewer`, one staff email per clinic in any letter case, one credential type per name in any letter case, expiry after issue, and at most one successor per credential.

## Alternative rejected

A schema per clinic. It isolates rows by construction, but every migration runs once per clinic, and the nightly reminder job would loop over schemas. One foreign key meets the need. A second clinic key on `Credential` was rejected too: the two keys could disagree.

## Consequences

One migration path and plain queries across clinics. In exchange, any query that forgets the clinic filter leaks rows, so reads go through selectors scoped to the user's membership.

## How a team runs it

Review reads each migration's `sqlmigrate` output and rejects a domain query outside a selector. Every list endpoint has a test that one clinic's user gets 404 for another clinic. CI runs `makemigrations --check`.

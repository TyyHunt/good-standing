# 0008. Permissions as functions

## Status

Accepted, 2026-12-09.

## Context

A clinic has two roles. An admin changes its staff and credentials, and a viewer reads them. Every rule is "this role in this clinic", and one user can hold different roles in different clinics. The browser hides what a role cannot do, but a hand-made request must be refused all the same, and a new endpoint must not ship with its permission undecided.

## Decision

We will keep permission rules as plain functions in `apps/orgs/permissions.py`. `can_manage` answers whether a membership may write. Every write service calls `managed_clinic`, which loads the caller's membership, answering 404 outside the clinic, and raises `PermissionDenied` for a viewer before anything is validated or saved: 403, "Only an admin of this clinic can do that." `allowed_operations` turns the same rule into a `can` list of `operation_id`s on each clinic that `/api/me` and `organization_create` return. A role holds for the whole clinic, so the list sits on the clinic once, not on every row.

A test reads every `operation_id` from the OpenAPI schema and holds the expected status for an admin, a viewer, a member of another clinic and an anonymous caller. It fails when an operation has no row, when a refused call writes a row, and when a clinic's `can` list disagrees with the matrix.

## Alternative rejected

Django's groups and model permissions. They are global: "can change any credential" cannot say "admin of this clinic". django-rules and django-guardian were also set aside, because they add a package and a rule registry for two roles.

## Consequences

A new endpoint fails CI until it has a matrix row. A new clinic operation reaches the client's `can` list only once it is named in `CLINIC_READS` or `CLINIC_WRITES`, and the matrix test fails until it is. A new role means a new function and a new matrix column, with no change at the call sites.

## How a team runs it

A permission change ships with its matrix row. 404 for rows outside your clinic and 403 for actions your role lacks is the API's written policy. Grant the least role that does the job, and review who holds admin on a schedule.

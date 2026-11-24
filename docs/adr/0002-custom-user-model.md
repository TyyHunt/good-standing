# 0002. Custom user model from the first migration

## Status

Accepted, 2026-11-24.

## Context

Django's documentation recommends a custom user model for every new project. Changing `AUTH_USER_MODEL` after tables exist means hand-written migrations for every foreign key that points at the user, and moving existing rows. Accounts here will sign in by email, and the user will likely gain fields.

## Decision

We will define `users.User` as a subclass of `AbstractUser` with no extra fields, and set `AUTH_USER_MODEL = "users.User"` before the first `migrate`. Code reaches the user through `settings.AUTH_USER_MODEL` or `get_user_model()`, never by importing `django.contrib.auth.models.User`.

## Alternative rejected

The default `auth.User`. It works today, but moving off it once production rows exist costs a data migration that cannot be rehearsed cheaply. Adding the custom model now costs one empty class.

## Consequences

A new user field is an ordinary migration. Third-party apps must reference the swappable setting, which allauth does. `apps/users/migrations/0001_initial.py` creates the user table and is never edited.

## How a team runs it

Review rejects a direct import of the default user model. `apps/users/tests/test_user.py` asserts that `get_user_model()` returns the custom model and that a factory-built user can log in. CI runs `makemigrations --check`, so a model change without its migration fails.

import datetime as dt

import pytest
from django.core.management import CommandError, call_command
from django.utils import timezone

from apps.compliance.models import Credential, CredentialType, StaffMember
from apps.orgs.models import DEMO_VIEWER_EMAIL, Membership, Organization
from apps.users.models import User
from apps.users.tests.factories import UserFactory


def row_counts() -> dict[str, int]:
    return {
        "users": User.objects.count(),
        "organizations": Organization.objects.count(),
        "memberships": Membership.objects.count(),
        "staff": StaffMember.objects.count(),
        "types": CredentialType.objects.count(),
        "credentials": Credential.objects.count(),
    }


@pytest.mark.django_db
def test_seed_reference_twice_changes_no_row_count() -> None:
    call_command("seed_reference")
    first = CredentialType.objects.count()

    call_command("seed_reference")

    assert first > 0
    assert CredentialType.objects.count() == first


@pytest.mark.django_db
def test_seed_demo_twice_changes_no_row_count() -> None:
    call_command("seed_demo", staff=3)
    first = row_counts()

    call_command("seed_demo", staff=3)

    assert first["staff"] == 3
    assert row_counts() == first


@pytest.mark.django_db
def test_seed_demo_writes_four_credentials_per_staff_member() -> None:
    call_command("seed_demo", staff=5)

    assert Organization.objects.get().is_demo
    assert Credential.objects.count() == 20


@pytest.mark.django_db
def test_seed_demo_covers_every_status() -> None:
    today = timezone.localdate()

    call_command("seed_demo", staff=4)

    expires = list(Credential.objects.values_list("expires_on", flat=True))
    assert any(day < today for day in expires)
    assert any(today <= day <= today + dt.timedelta(days=30) for day in expires)
    assert any(day > today + dt.timedelta(days=30) for day in expires)


@pytest.mark.django_db
def test_seed_demo_admin_email_makes_one_admin_membership() -> None:
    user = UserFactory.create(email="ana@example.com")

    call_command("seed_demo", staff=1, admin_email="Ana@example.com")
    call_command("seed_demo", staff=1, admin_email="ana@example.com")

    membership = Membership.objects.get(user=user)
    assert membership.organization.is_demo
    assert membership.role == Membership.Role.ADMIN


@pytest.mark.django_db
def test_seed_demo_adds_the_demo_viewer_with_no_usable_password() -> None:
    call_command("seed_demo", staff=1)

    viewer = User.objects.get(email=DEMO_VIEWER_EMAIL)
    assert not viewer.has_usable_password()
    assert list(viewer.memberships.values_list("organization__is_demo", "role")) == [
        (True, "viewer")
    ]


@pytest.mark.django_db
def test_seed_demo_admin_email_for_an_unknown_user_fails() -> None:
    with pytest.raises(CommandError):
        call_command("seed_demo", staff=1, admin_email="nobody@example.com")


@pytest.mark.django_db
def test_seed_reference_keeps_a_type_named_in_another_case() -> None:
    CredentialType.objects.create(name="basic life support")

    call_command("seed_reference")

    assert CredentialType.objects.filter(name__iexact="Basic Life Support").count() == 1


@pytest.mark.django_db
def test_seed_demo_keeps_a_staff_email_edited_to_another_case() -> None:
    call_command("seed_demo", staff=1)
    StaffMember.objects.update(email="Staff1@demo.example")

    call_command("seed_demo", staff=1)

    assert StaffMember.objects.count() == 1


@pytest.mark.django_db
def test_seed_demo_finds_a_renamed_demo_clinic() -> None:
    call_command("seed_demo", staff=1)
    Organization.objects.update(name="Riverside demo")

    call_command("seed_demo", staff=1)

    assert Organization.objects.count() == 1


@pytest.mark.django_db
def test_seed_demo_runs_again_after_a_renewal_keeps_the_identifier() -> None:
    call_command("seed_demo", staff=1)
    original = Credential.objects.order_by("id").first()
    assert original is not None
    Credential.objects.create(
        staff_member=original.staff_member,
        credential_type=original.credential_type,
        identifier=original.identifier,
        issued_on=original.expires_on,
        expires_on=original.expires_on + dt.timedelta(days=730),
        supersedes=original,
    )
    first = row_counts()

    call_command("seed_demo", staff=1)

    assert row_counts() == first

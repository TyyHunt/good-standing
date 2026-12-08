import datetime as dt

import pytest
from django.db import IntegrityError

from apps.compliance.models import Credential, StaffMember
from apps.compliance.tests.factories import (
    CredentialFactory,
    CredentialTypeFactory,
    StaffMemberFactory,
)


@pytest.mark.django_db
@pytest.mark.parametrize("days_after_issue", [0, -1])
def test_credential_cannot_expire_before_it_is_issued(days_after_issue: int) -> None:
    issued_on = dt.date(2026, 1, 1)

    with pytest.raises(IntegrityError):
        CredentialFactory.create(
            issued_on=issued_on,
            expires_on=issued_on + dt.timedelta(days=days_after_issue),
        )


@pytest.mark.django_db
def test_a_staff_email_is_unique_within_a_clinic_ignoring_case() -> None:
    staff_member = StaffMemberFactory.create(email="Ana@Example.com")

    with pytest.raises(IntegrityError):
        StaffMemberFactory.create(
            organization=staff_member.organization, email="ana@example.com"
        )


@pytest.mark.django_db
def test_the_same_staff_email_may_join_two_clinics() -> None:
    StaffMemberFactory.create(email="ana@example.com")
    StaffMemberFactory.create(email="ana@example.com")

    assert StaffMember.objects.filter(email="ana@example.com").count() == 2


@pytest.mark.django_db
def test_a_credential_type_name_is_unique_ignoring_case() -> None:
    CredentialTypeFactory.create(name="BLS")

    with pytest.raises(IntegrityError):
        CredentialTypeFactory.create(name="bls")


@pytest.mark.django_db
def test_a_credential_is_superseded_at_most_once() -> None:
    original = CredentialFactory.create()
    CredentialFactory.create(staff_member=original.staff_member, supersedes=original)

    with pytest.raises(IntegrityError):
        CredentialFactory.create(
            staff_member=original.staff_member, supersedes=original
        )


@pytest.mark.django_db
def test_deleting_a_staff_member_with_a_renewal_deletes_both() -> None:
    original = CredentialFactory.create()
    CredentialFactory.create(staff_member=original.staff_member, supersedes=original)

    original.staff_member.delete()

    assert not Credential.objects.exists()


@pytest.mark.django_db
def test_a_superseded_credential_cannot_be_deleted_alone() -> None:
    original = CredentialFactory.create()
    CredentialFactory.create(staff_member=original.staff_member, supersedes=original)

    with pytest.raises(IntegrityError):
        original.delete()


@pytest.mark.django_db
def test_a_credential_cannot_supersede_itself() -> None:
    credential = CredentialFactory.create()
    credential.supersedes = credential

    with pytest.raises(IntegrityError):
        credential.save()

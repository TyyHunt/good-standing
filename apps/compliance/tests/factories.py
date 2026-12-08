import datetime as dt

import factory

from apps.compliance.models import Credential, CredentialType, StaffMember
from apps.orgs.tests.factories import OrganizationFactory


class StaffMemberFactory(factory.django.DjangoModelFactory[StaffMember]):
    class Meta:
        model = StaffMember

    organization = factory.SubFactory(OrganizationFactory)
    full_name = factory.Sequence(lambda n: f"Staff Member {n}")
    email = factory.Sequence(lambda n: f"staff{n}@example.com")
    job_title = "Nurse"


class CredentialTypeFactory(factory.django.DjangoModelFactory[CredentialType]):
    class Meta:
        model = CredentialType

    name = factory.Sequence(lambda n: f"Licence {n}")


class CredentialFactory(factory.django.DjangoModelFactory[Credential]):
    class Meta:
        model = Credential

    staff_member = factory.SubFactory(StaffMemberFactory)
    credential_type = factory.SubFactory(CredentialTypeFactory)
    identifier = factory.Sequence(lambda n: f"ID-{n}")
    issued_on = dt.date(2025, 1, 1)
    expires_on = dt.date(2027, 1, 1)

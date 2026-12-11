import datetime as dt
from typing import Any

from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError, CommandParser
from django.db import transaction
from django.utils import timezone

from apps.compliance.models import Credential, CredentialType, StaffMember
from apps.orgs.models import DEMO_VIEWER_EMAIL, Membership, Organization

DEMO_CLINIC = "Demo clinic"
FIRST_NAMES = (
    "Avery",
    "Blake",
    "Casey",
    "Devon",
    "Emerson",
    "Finley",
    "Harper",
    "Jordan",
    "Kendall",
    "Logan",
)
LAST_NAMES = (
    "Ashford",
    "Brennan",
    "Calloway",
    "Delgado",
    "Ellison",
    "Fairbanks",
    "Garrison",
    "Holloway",
    "Iverson",
    "Jennings",
)
JOB_TITLES = ("Registered nurse", "Medical assistant", "Physician", "Pharmacist")


def expiry_offsets(number: int) -> tuple[int, int, int, int]:
    return (-1 - number % 60, number % 31, 31 + number % 300, 365 + number % 365)


class Command(BaseCommand):
    help = "Build the demo clinic with synthetic staff. Running it again adds nothing."

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--staff", type=int, default=40)
        parser.add_argument("--admin-email")

    @transaction.atomic
    def handle(self, *args: Any, **options: Any) -> None:
        call_command("seed_reference")
        types = list(CredentialType.objects.order_by("name"))
        today = timezone.localdate()
        clinic, _ = Organization.objects.get_or_create(
            is_demo=True, defaults={"name": DEMO_CLINIC}
        )
        viewer, _ = get_user_model().objects.get_or_create(
            email=DEMO_VIEWER_EMAIL,
            defaults={"username": DEMO_VIEWER_EMAIL, "password": make_password(None)},
        )
        Membership.objects.update_or_create(
            user=viewer, organization=clinic, defaults={"role": Membership.Role.VIEWER}
        )
        if options["admin_email"]:
            user = (
                get_user_model()
                .objects.filter(email__iexact=options["admin_email"])
                .first()
            )
            if user is None:
                raise CommandError(f"No user has the email {options['admin_email']}.")
            Membership.objects.update_or_create(
                user=user, organization=clinic, defaults={"role": Membership.Role.ADMIN}
            )

        for number in range(options["staff"]):
            first = FIRST_NAMES[number % len(FIRST_NAMES)]
            last = LAST_NAMES[number // len(FIRST_NAMES) % len(LAST_NAMES)]
            email = f"staff{number + 1}@demo.example"
            staff_member, _ = StaffMember.objects.update_or_create(
                organization=clinic,
                email__iexact=email,
                defaults={
                    "email": email,
                    "full_name": f"{first} {last}",
                    "job_title": JOB_TITLES[number % len(JOB_TITLES)],
                },
            )
            for slot, offset in enumerate(expiry_offsets(number)):
                expires_on = today + dt.timedelta(days=offset)
                Credential.objects.update_or_create(
                    staff_member=staff_member,
                    identifier=f"DEMO-{number + 1:04d}-{slot + 1}",
                    supersedes__isnull=True,
                    defaults={
                        "credential_type": types[(number + slot) % len(types)],
                        "issued_on": expires_on - dt.timedelta(days=730),
                        "expires_on": expires_on,
                    },
                )

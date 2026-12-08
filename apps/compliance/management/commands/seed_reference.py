from typing import Any

from django.core.management.base import BaseCommand

from apps.compliance.models import CredentialType

CREDENTIAL_TYPES = (
    "Basic Life Support",
    "Advanced Cardiac Life Support",
    "Pediatric Advanced Life Support",
    "Registered Nurse license",
    "Controlled substance registration",
    "Tuberculosis screening",
)


class Command(BaseCommand):
    help = "Load the credential types. Running it again adds nothing."

    def handle(self, *args: Any, **options: Any) -> None:
        for name in CREDENTIAL_TYPES:
            CredentialType.objects.get_or_create(
                name__iexact=name, defaults={"name": name}
            )

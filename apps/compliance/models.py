from collections.abc import Collection

from django.core.exceptions import NON_FIELD_ERRORS, ValidationError
from django.db import models
from django.db.models.functions import Lower

DUPLICATE_EMAIL = "A staff member with this email already exists in this clinic."


class StaffMember(models.Model):
    organization = models.ForeignKey(
        "orgs.Organization", on_delete=models.CASCADE, related_name="staff_members"
    )
    full_name = models.CharField(max_length=200)
    email = models.EmailField()
    job_title = models.CharField(max_length=200, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = (
            models.UniqueConstraint(
                models.F("organization"),
                Lower("email"),
                name="staff_member_email_unique",
                violation_error_code="duplicate_email",
                violation_error_message=DUPLICATE_EMAIL,
            ),
        )

    def __str__(self) -> str:
        return self.full_name

    def validate_constraints(self, exclude: Collection[str] | None = None) -> None:
        try:
            super().validate_constraints(exclude=exclude)
        except ValidationError as error:
            errors = error.update_error_dict({})
            duplicates = [
                item
                for item in errors.get(NON_FIELD_ERRORS, [])
                if item.code == "duplicate_email"
            ]
            if not duplicates:
                raise
            raise ValidationError({"email": duplicates}) from error


class CredentialType(models.Model):
    name = models.CharField(max_length=100)

    class Meta:
        constraints = (
            models.UniqueConstraint(Lower("name"), name="credential_type_name_unique"),
        )

    def __str__(self) -> str:
        return self.name


class Credential(models.Model):
    staff_member = models.ForeignKey(
        StaffMember, on_delete=models.CASCADE, related_name="credentials"
    )
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.PROTECT, related_name="credentials"
    )
    identifier = models.CharField(max_length=100, blank=True)
    issued_on = models.DateField()
    expires_on = models.DateField()
    supersedes = models.OneToOneField(
        "self",
        on_delete=models.RESTRICT,
        null=True,
        blank=True,
        related_name="superseded_by",
    )

    class Meta:
        constraints = (
            models.CheckConstraint(
                condition=models.Q(expires_on__gt=models.F("issued_on")),
                name="credential_expires_after_issue",
                violation_error_code="expires_before_issue",
                violation_error_message=(
                    "The expiry date must come after the issue date."
                ),
            ),
            models.CheckConstraint(
                condition=~models.Q(supersedes=models.F("id")),
                name="credential_not_superseding_itself",
            ),
        )

    def __str__(self) -> str:
        return self.identifier

    def clean(self) -> None:
        if self.issued_on and self.expires_on and self.expires_on <= self.issued_on:
            raise ValidationError(
                {
                    "expires_on": ValidationError(
                        "The expiry date must come after the issue date.",
                        code="expires_before_issue",
                    )
                }
            )


class ReminderLog(models.Model):
    class Threshold(models.IntegerChoices):
        THIRTY_DAYS = 30
        SEVEN_DAYS = 7

    credential = models.ForeignKey(
        Credential, on_delete=models.CASCADE, related_name="reminders"
    )
    threshold_days = models.PositiveSmallIntegerField(choices=Threshold.choices)
    sent_at = models.DateTimeField(null=True, blank=True)
    suppressed = models.BooleanField(default=False)

    class Meta:
        constraints = (
            models.UniqueConstraint(
                fields=("credential", "threshold_days"),
                name="reminder_log_once_per_threshold",
            ),
            models.CheckConstraint(
                condition=models.Q(threshold_days__in=(30, 7)),
                name="reminder_log_threshold_30_or_7",
            ),
        )

    def __str__(self) -> str:
        return f"{self.credential} at {self.threshold_days} days"

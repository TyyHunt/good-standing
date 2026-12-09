from django.conf import settings
from django.db import models

DEMO_VIEWER_EMAIL = "viewer@demo.example"


class Organization(models.Model):
    name = models.CharField(max_length=200)
    is_demo = models.BooleanField(default=False)

    class Meta:
        constraints = (
            models.UniqueConstraint(
                fields=("is_demo",),
                condition=models.Q(is_demo=True),
                name="organization_one_demo",
            ),
        )

    def __str__(self) -> str:
        return self.name


class Membership(models.Model):
    class Role(models.TextChoices):
        ADMIN = "admin"
        VIEWER = "viewer"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="memberships"
    )
    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="memberships"
    )
    role = models.CharField(max_length=20, choices=Role)

    class Meta:
        constraints = (
            models.UniqueConstraint(
                fields=("user", "organization"),
                name="membership_user_organization_unique",
            ),
            models.CheckConstraint(
                condition=models.Q(role__in=("admin", "viewer")),
                name="membership_role_valid",
            ),
        )

    def __str__(self) -> str:
        return self.role

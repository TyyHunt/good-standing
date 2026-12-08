from typing import Any

from django.db import models

from apps.audit.models import AuditEvent
from apps.orgs.models import Organization
from apps.users.models import User


def audit_record(
    *,
    actor: User | None,
    organization: Organization,
    action: str,
    target: models.Model,
    changes: dict[str, Any],
) -> AuditEvent:
    return AuditEvent(organization=organization)

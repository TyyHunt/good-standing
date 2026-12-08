from django.db.models import QuerySet

from apps.compliance.models import StaffMember
from apps.users.models import User


def staff_list(*, actor: User, organization_id: int) -> QuerySet[StaffMember]:
    return StaffMember.objects.none()

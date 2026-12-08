from apps.compliance.models import StaffMember
from apps.users.models import User


def staff_create(
    *, actor: User, organization_id: int, full_name: str, email: str, job_title: str
) -> StaffMember:
    return StaffMember()

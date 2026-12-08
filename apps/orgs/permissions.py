from apps.orgs.models import Organization
from apps.users.models import User


def can_manage(*, actor: User, organization: Organization) -> bool:
    return True

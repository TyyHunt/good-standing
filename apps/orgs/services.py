from apps.orgs.models import Organization
from apps.users.models import User


def organization_create(*, actor: User, name: str) -> Organization:
    return Organization(name=name)

from django.core.exceptions import PermissionDenied
from django.http import HttpRequest

from apps.users.models import User


def signed_in_user(request: HttpRequest) -> User:
    if not isinstance(request.user, User):
        raise PermissionDenied
    return request.user

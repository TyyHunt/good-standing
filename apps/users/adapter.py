from allauth.account.adapter import DefaultAccountAdapter
from django.conf import settings
from django.contrib.auth.base_user import AbstractBaseUser
from django.core.exceptions import ValidationError
from django.http import HttpRequest

from apps.orgs.permissions import DEMO_READ_ONLY, is_demo_viewer


class AccountAdapter(DefaultAccountAdapter):
    def is_open_for_signup(self, request: HttpRequest) -> bool:
        return settings.SIGNUP_OPEN

    def clean_email(self, email: str) -> str:
        if self.request is not None and is_demo_viewer(user=self.request.user):
            raise ValidationError(DEMO_READ_ONLY, code="demo_read_only")
        return super().clean_email(email)

    def clean_password(
        self, password: str, user: AbstractBaseUser | None = None
    ) -> str:
        if user is not None and is_demo_viewer(user=user):
            raise ValidationError(DEMO_READ_ONLY, code="demo_read_only")
        return super().clean_password(password, user)

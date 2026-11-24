import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from apps.users.models import User
from apps.users.tests.factories import PASSWORD, UserFactory


def test_auth_uses_the_custom_user() -> None:
    assert get_user_model() is User


@pytest.mark.django_db
def test_factory_user_can_log_in(client: Client) -> None:
    user = UserFactory.create()

    assert client.login(username=user.username, password=PASSWORD)

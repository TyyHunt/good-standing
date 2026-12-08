import pytest
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import Client

from apps.users.models import User
from apps.users.tests.factories import PASSWORD, UserFactory


def test_auth_uses_the_custom_user() -> None:
    assert get_user_model() is User


@pytest.mark.django_db
def test_factory_user_can_log_in(client: Client) -> None:
    user = UserFactory.create()

    assert client.login(username=user.username, password=PASSWORD)


@pytest.mark.django_db
def test_email_is_unique_ignoring_case() -> None:
    UserFactory.create(email="Ana@Example.com")

    with pytest.raises(IntegrityError):
        UserFactory.create(email="ana@example.com")


@pytest.mark.django_db
def test_blank_emails_do_not_collide() -> None:
    UserFactory.create(email="")

    UserFactory.create(email="")

    assert User.objects.filter(email="").count() == 2


def test_cleaning_a_user_lowercases_the_whole_email() -> None:
    user = User(email="Bea@Example.com")

    user.clean()

    assert user.email == "bea@example.com"

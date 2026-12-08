import re
from urllib.parse import unquote

import pytest
from allauth.account.models import EmailAddress
from django.core import mail
from django.test import Client
from pytest_django import Settings

from apps.users.models import User
from apps.users.tests.factories import PASSWORD, UserFactory

CONFIG = "/_allauth/browser/v1/config"
LOGIN = "/_allauth/browser/v1/auth/login"
SIGNUP = "/_allauth/browser/v1/auth/signup"
VERIFY = "/_allauth/browser/v1/auth/email/verify"


def verified_user(email: str) -> User:
    user = UserFactory.create(email=email)
    EmailAddress.objects.create(user=user, email=email, verified=True, primary=True)
    return user


@pytest.mark.django_db
def test_login_without_csrf_token_is_forbidden() -> None:
    verified_user("ana@example.com")
    client = Client(enforce_csrf_checks=True)

    response = client.post(
        LOGIN,
        {"email": "ana@example.com", "password": PASSWORD},
        content_type="application/json",
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_login_with_csrf_token_signs_in() -> None:
    verified_user("ana@example.com")
    client = Client(enforce_csrf_checks=True)
    token = client.get(CONFIG).cookies["csrftoken"].value

    response = client.post(
        LOGIN,
        {"email": "ana@example.com", "password": PASSWORD},
        content_type="application/json",
        headers={"X-CSRFToken": token},
    )

    assert response.status_code == 200
    assert client.get("/api/me").json()["email"] == "ana@example.com"


@pytest.mark.django_db
def test_signup_sends_the_verification_link(client: Client, settings: Settings) -> None:
    settings.SIGNUP_OPEN = True

    response = client.post(
        SIGNUP,
        {"email": "ana@example.com", "password": PASSWORD},
        content_type="application/json",
    )

    assert response.status_code == 401
    [message] = mail.outbox
    assert message.to == ["ana@example.com"]
    assert re.search(r"http://testserver/account/verify-email/\S+", str(message.body))


@pytest.mark.django_db
def test_signup_is_refused_when_closed(client: Client, settings: Settings) -> None:
    settings.SIGNUP_OPEN = False

    response = client.post(
        SIGNUP,
        {"email": "ana@example.com", "password": PASSWORD},
        content_type="application/json",
    )

    assert response.status_code == 403
    assert not User.objects.exists()


def test_config_reports_signup_closed(client: Client, settings: Settings) -> None:
    settings.SIGNUP_OPEN = False

    response = client.get(CONFIG)

    assert response.json()["data"]["account"]["is_open_for_signup"] is False


@pytest.mark.django_db
def test_verifying_in_the_signup_session_signs_in(
    client: Client, settings: Settings
) -> None:
    settings.SIGNUP_OPEN = True
    client.post(
        SIGNUP,
        {"email": "ana@example.com", "password": PASSWORD},
        content_type="application/json",
    )
    [message] = mail.outbox
    match = re.search(r"/account/verify-email/(\S+)", str(message.body))
    assert match is not None

    response = client.post(
        VERIFY, {"key": unquote(match.group(1))}, content_type="application/json"
    )

    assert response.status_code == 200
    assert client.get("/api/me").json()["email"] == "ana@example.com"


@pytest.mark.django_db
def test_signup_for_an_address_held_in_other_case_answers_as_usual(
    client: Client, settings: Settings
) -> None:
    settings.SIGNUP_OPEN = True
    User.objects.create_user(username="ana", email="Ana@example.com")

    response = client.post(
        SIGNUP,
        {"email": "ana@example.com", "password": PASSWORD},
        content_type="application/json",
    )

    assert response.status_code == 401

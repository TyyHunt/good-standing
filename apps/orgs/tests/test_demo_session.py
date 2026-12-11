import pytest
from allauth.account.models import EmailAddress
from django.core.management import call_command
from django.test import Client
from pytest_django import Settings

from apps.orgs.models import DEMO_VIEWER_EMAIL
from apps.orgs.permissions import DEMO_READ_ONLY
from apps.users.models import User

DEMO_SESSION = "/api/demo/session"
CONFIG = "/_allauth/browser/v1/config"
PASSWORD_CHANGE = "/_allauth/browser/v1/account/password/change"
EMAIL = "/_allauth/browser/v1/account/email"
SIGNUP = "/_allauth/browser/v1/auth/signup"
PASSWORD_REQUEST = "/_allauth/browser/v1/auth/password/request"


@pytest.fixture
def demo(db: None, settings: Settings) -> None:
    settings.DEMO_ENABLED = True
    call_command("seed_demo", staff=1)


def test_demo_session_is_not_found_when_the_demo_is_off(
    client: Client, demo: None, settings: Settings
) -> None:
    settings.DEMO_ENABLED = False

    response = client.post(DEMO_SESSION)

    assert response.status_code == 404
    assert response.json() == {"detail": "Not Found"}
    assert client.get("/api/me").status_code == 401


@pytest.mark.django_db
def test_demo_session_is_not_found_before_the_demo_is_seeded(
    client: Client, settings: Settings
) -> None:
    settings.DEMO_ENABLED = True

    response = client.post(DEMO_SESSION)

    assert response.status_code == 404
    assert response.json() == {"detail": "Not Found"}


def test_demo_session_signs_in_the_demo_clinics_viewer(demo: None) -> None:
    client = Client(enforce_csrf_checks=True)
    token = client.get(CONFIG).cookies["csrftoken"].value

    response = client.post(DEMO_SESSION, headers={"X-CSRFToken": token})

    assert response.status_code == 204
    me = client.get("/api/me").json()
    assert me["email"] == DEMO_VIEWER_EMAIL
    assert [(clinic["name"], clinic["role"]) for clinic in me["organizations"]] == [
        ("Demo clinic", "viewer")
    ]


def test_demo_session_refuses_a_request_without_the_csrf_token(demo: None) -> None:
    client = Client(enforce_csrf_checks=True)

    response = client.post(DEMO_SESSION)

    assert response.status_code == 403
    assert client.get("/api/me").status_code == 401


def test_a_burst_of_demo_sessions_is_refused(client: Client, demo: None) -> None:
    statuses = [client.post(DEMO_SESSION).status_code for _ in range(11)]

    assert statuses == [204] * 10 + [429]
    assert client.post(DEMO_SESSION).json() == {"detail": "Too many requests."}


def test_a_forwarded_for_header_does_not_reset_the_limit(
    client: Client, demo: None
) -> None:
    statuses = [
        client.post(
            DEMO_SESSION, headers={"X-Forwarded-For": f"203.0.113.{number}"}
        ).status_code
        for number in range(11)
    ]

    assert statuses[-1] == 429


def test_the_demo_viewer_cannot_set_a_password(client: Client, demo: None) -> None:
    client.post(DEMO_SESSION)

    response = client.post(
        PASSWORD_CHANGE,
        {"new_password": "a-fresh-and-long-passphrase"},
        content_type="application/json",
    )

    assert response.status_code == 400
    assert [error["message"] for error in response.json()["errors"]] == [DEMO_READ_ONLY]
    assert not User.objects.get(email=DEMO_VIEWER_EMAIL).has_usable_password()


def test_the_demo_viewer_cannot_add_an_email(client: Client, demo: None) -> None:
    client.post(DEMO_SESSION)

    response = client.post(
        EMAIL, {"email": "someone@example.com"}, content_type="application/json"
    )

    assert response.status_code == 400
    assert [error["message"] for error in response.json()["errors"]] == [DEMO_READ_ONLY]
    assert not EmailAddress.objects.exists()


def test_signing_up_from_a_demo_session_is_a_conflict(
    client: Client, demo: None
) -> None:
    client.post(DEMO_SESSION)

    response = client.post(
        SIGNUP,
        {"email": "someone@example.com", "password": "a-fresh-and-long-passphrase"},
        content_type="application/json",
    )

    assert response.status_code == 409
    assert not User.objects.filter(email="someone@example.com").exists()


def test_a_demo_session_can_request_a_password_reset(
    client: Client, demo: None
) -> None:
    client.post(DEMO_SESSION)

    response = client.post(
        PASSWORD_REQUEST,
        {"email": "someone@example.com"},
        content_type="application/json",
    )

    assert response.status_code == 200

import pytest
from django.test import Client

from apps.users.tests.factories import UserFactory


@pytest.mark.django_db
def test_me_requires_login(client: Client) -> None:
    response = client.get("/api/me")

    assert response.status_code == 401


@pytest.mark.django_db
def test_me_returns_the_signed_in_user(client: Client) -> None:
    user = UserFactory.create(email="ana@example.com")
    client.force_login(user)

    response = client.get("/api/me")

    assert response.status_code == 200
    assert response.json() == {"id": user.pk, "email": "ana@example.com"}

import pytest
from django.db import OperationalError, connection
from django.test import Client
from pytest_django import Settings


@pytest.mark.django_db
def test_meta_reports_commit_and_database(
    client: Client, settings: Settings
) -> None:
    settings.COMMIT_SHA = "3f2c1ab"

    response = client.get("/api/meta")

    assert response.status_code == 200
    assert response.json() == {"commit": "3f2c1ab", "database": "ok"}


@pytest.mark.django_db
def test_meta_reports_unavailable_database(
    client: Client, settings: Settings, monkeypatch: pytest.MonkeyPatch
) -> None:
    settings.COMMIT_SHA = "3f2c1ab"

    def refuse() -> None:
        raise OperationalError("connection refused")

    monkeypatch.setattr(connection, "cursor", refuse)

    response = client.get("/api/meta")

    assert response.status_code == 503
    assert response.json() == {"commit": "3f2c1ab", "database": "unavailable"}

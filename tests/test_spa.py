import re

import pytest
from django.test import Client


@pytest.mark.parametrize("path", ["/", "/staff", "/account/login"])
def test_spa_serves_client_routes(client: Client, path: str) -> None:
    response = client.get(path)

    assert response.status_code == 200
    assert b'<div id="root"></div>' in response.content


def test_spa_scripts_carry_the_csp_nonce(client: Client) -> None:
    response = client.get("/")

    match = re.search(r"'nonce-([^']+)'", response.headers["Content-Security-Policy"])
    assert match is not None
    assert f'nonce="{match.group(1)}"'.encode() in response.content


@pytest.mark.parametrize(
    "path", ["/api/missing", "/static/missing.js", "/_allauth/missing"]
)
def test_spa_leaves_server_paths_alone(client: Client, path: str) -> None:
    response = client.get(path)

    assert response.status_code == 404


def test_spa_sets_the_csrf_cookie(client: Client) -> None:
    response = client.get("/account/login")

    assert "csrftoken" in response.cookies

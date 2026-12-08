import pytest
from django.test import Client


@pytest.mark.django_db
@pytest.mark.parametrize(
    "path",
    [
        "/admin/orgs/organization/",
        "/admin/orgs/membership/",
        "/admin/compliance/staffmember/",
        "/admin/compliance/credentialtype/",
        "/admin/compliance/credential/",
    ],
)
def test_admin_lists_each_clinic_model(admin_client: Client, path: str) -> None:
    response = admin_client.get(path)

    assert response.status_code == 200

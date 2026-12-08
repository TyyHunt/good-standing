import pytest
from django.test import Client

from apps.compliance.tests.factories import CredentialFactory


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


@pytest.mark.django_db
def test_the_admin_does_not_change_what_a_credential_supersedes(
    admin_client: Client,
) -> None:
    credential = CredentialFactory.create()
    other = CredentialFactory.create(staff_member=credential.staff_member)
    form = admin_client.get(f"/admin/compliance/credential/{credential.pk}/change/")

    assert 'name="supersedes"' not in form.content.decode()
    admin_client.post(
        f"/admin/compliance/credential/{credential.pk}/change/",
        {
            "staff_member": credential.staff_member_id,
            "credential_type": credential.credential_type_id,
            "identifier": credential.identifier,
            "issued_on": credential.issued_on,
            "expires_on": credential.expires_on,
            "supersedes": other.pk,
        },
    )
    credential.refresh_from_db()
    assert credential.supersedes is None


@pytest.mark.django_db
def test_the_admin_lists_audit_events_but_cannot_change_them(
    admin_client: Client,
) -> None:
    assert admin_client.get("/admin/audit/auditevent/").status_code == 200
    assert admin_client.get("/admin/audit/auditevent/add/").status_code == 403


@pytest.mark.django_db
@pytest.mark.parametrize("model", ["staffmember", "credential"])
def test_the_admin_cannot_add_staff_or_credentials(
    admin_client: Client, model: str
) -> None:
    assert admin_client.get(f"/admin/compliance/{model}/").status_code == 200
    assert admin_client.get(f"/admin/compliance/{model}/add/").status_code == 403

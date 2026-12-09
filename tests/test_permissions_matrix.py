import json
from dataclasses import dataclass
from enum import StrEnum
from typing import Any

import pytest
from django.test import Client
from pytest_django import Settings

from apps.audit.models import AuditEvent
from apps.compliance.models import Credential, StaffMember
from apps.compliance.tests.factories import CredentialFactory, StaffMemberFactory
from apps.orgs.models import DEMO_VIEWER_EMAIL, Membership, Organization
from apps.orgs.permissions import ADMIN_REQUIRED, DEMO_READ_ONLY
from apps.orgs.tests.factories import MembershipFactory, OrganizationFactory
from config.api import api


class Caller(StrEnum):
    ADMIN = "admin"
    VIEWER = "viewer"
    OUTSIDER = "outsider"
    ANONYMOUS = "anonymous"
    DEMO = "demo"


ADMIN, VIEWER, OUTSIDER, ANONYMOUS, DEMO = Caller

MATRIX: dict[Caller, dict[str, int]] = {
    ADMIN: {
        "meta_read": 200,
        "me_read": 200,
        "demo_session_create": 204,
        "organization_create": 201,
        "credential_type_list": 200,
        "staff_list": 200,
        "credential_list": 200,
        "activity_list": 200,
        "staff_create": 201,
        "credential_create": 201,
        "credential_update": 200,
        "credential_renew": 201,
    },
    VIEWER: {
        "meta_read": 200,
        "me_read": 200,
        "demo_session_create": 204,
        "organization_create": 201,
        "credential_type_list": 200,
        "staff_list": 200,
        "credential_list": 200,
        "activity_list": 200,
        "staff_create": 403,
        "credential_create": 403,
        "credential_update": 403,
        "credential_renew": 403,
    },
    OUTSIDER: {
        "meta_read": 200,
        "me_read": 200,
        "demo_session_create": 204,
        "organization_create": 201,
        "credential_type_list": 200,
        "staff_list": 404,
        "credential_list": 404,
        "activity_list": 404,
        "staff_create": 404,
        "credential_create": 404,
        "credential_update": 404,
        "credential_renew": 404,
    },
    ANONYMOUS: {
        "meta_read": 200,
        "me_read": 401,
        "demo_session_create": 204,
        "organization_create": 401,
        "credential_type_list": 401,
        "staff_list": 401,
        "credential_list": 401,
        "activity_list": 401,
        "staff_create": 401,
        "credential_create": 401,
        "credential_update": 401,
        "credential_renew": 401,
    },
    DEMO: {
        "meta_read": 200,
        "me_read": 200,
        "demo_session_create": 204,
        "organization_create": 403,
        "credential_type_list": 200,
        "staff_list": 200,
        "credential_list": 200,
        "activity_list": 200,
        "staff_create": 403,
        "credential_create": 403,
        "credential_update": 403,
        "credential_renew": 403,
    },
}
REFUSALS = {"organization_create": DEMO_READ_ONLY}


def schema_operations() -> dict[str, tuple[str, str]]:
    paths = api.get_openapi_schema()["paths"]
    return {
        operation["operationId"]: (method.upper(), path)
        for path, operations in paths.items()
        for method, operation in operations.items()
    }


def row_counts() -> list[int]:
    return [
        Organization.objects.count(),
        Membership.objects.count(),
        StaffMember.objects.count(),
        Credential.objects.count(),
        AuditEvent.objects.count(),
    ]


@dataclass
class Clinic:
    clients: dict[Caller, Client]
    ids: dict[str, int]
    bodies: dict[str, dict[str, Any]]


@pytest.fixture
def clinic(db: None, settings: Settings) -> Clinic:
    settings.DEMO_ENABLED = True
    organization = OrganizationFactory.create(is_demo=True)
    admin = MembershipFactory.create(organization=organization)
    viewer = MembershipFactory.create(
        organization=organization, role=Membership.Role.VIEWER
    )
    MembershipFactory.create(
        organization=organization,
        role=Membership.Role.VIEWER,
        user__email=DEMO_VIEWER_EMAIL,
    )
    outsider = MembershipFactory.create()
    credential = CredentialFactory.create(
        staff_member=StaffMemberFactory.create(organization=organization)
    )
    clients = {caller: Client() for caller in Caller}
    clients[ADMIN].force_login(admin.user)
    clients[VIEWER].force_login(viewer.user)
    clients[OUTSIDER].force_login(outsider.user)
    clients[DEMO].post("/api/demo/session")
    dates = {"issued_on": "2026-01-01", "expires_on": "2028-01-01"}
    return Clinic(
        clients=clients,
        ids={"organization_id": organization.pk, "credential_id": credential.pk},
        bodies={
            "organization_create": {"name": "Eastside Clinic"},
            "staff_create": {"full_name": "Robin Reyes", "email": "robin@example.com"},
            "credential_create": {
                "staff_member_id": credential.staff_member_id,
                "credential_type_id": credential.credential_type_id,
                "identifier": "RN-1",
                **dates,
            },
            "credential_update": {"identifier": "RN-2", **dates},
            "credential_renew": {"identifier": "RN-3", **dates},
        },
    )


def test_every_operation_has_an_answer_for_every_role() -> None:
    operations = set(schema_operations())

    assert set(MATRIX) == set(Caller)
    for caller in Caller:
        assert set(MATRIX[caller]) == operations, caller


@pytest.mark.parametrize(
    ("caller", "operation_id"),
    [
        pytest.param(caller, operation_id, id=f"{caller}-{operation_id}")
        for caller in Caller
        for operation_id in MATRIX[caller]
    ],
)
def test_each_caller_gets_its_expected_answer(
    clinic: Clinic, caller: Caller, operation_id: str
) -> None:
    method, path = schema_operations()[operation_id]
    body = clinic.bodies.get(operation_id)
    before = row_counts()

    response = clinic.clients[caller].generic(
        method,
        path.format(**clinic.ids),
        "" if body is None else json.dumps(body),
        content_type="application/json",
    )

    expected = MATRIX[caller][operation_id]
    assert response.status_code == expected, response.content
    if expected >= 400:
        assert row_counts() == before
    if expected == 403:
        assert response.json() == {"detail": REFUSALS.get(operation_id, ADMIN_REQUIRED)}


@pytest.mark.parametrize("caller", [ADMIN, VIEWER, DEMO])
def test_can_names_the_clinic_operations_the_role_may_call(
    clinic: Clinic, caller: Caller
) -> None:
    allowed = sorted(
        operation_id
        for operation_id, (_, path) in schema_operations().items()
        if "{organization_id}" in path and MATRIX[caller][operation_id] < 400
    )

    me = clinic.clients[caller].get("/api/me").json()

    assert me["organizations"][0]["can"] == allowed

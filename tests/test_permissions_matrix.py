import json
from dataclasses import dataclass
from enum import StrEnum
from typing import Any

import pytest
from django.test import Client

from apps.audit.models import AuditEvent
from apps.compliance.models import Credential, StaffMember
from apps.compliance.tests.factories import CredentialFactory, StaffMemberFactory
from apps.orgs.models import Membership, Organization
from apps.orgs.permissions import ADMIN_REQUIRED
from apps.orgs.tests.factories import MembershipFactory
from config.api import api


class Caller(StrEnum):
    ADMIN = "admin"
    VIEWER = "viewer"
    OUTSIDER = "outsider"
    ANONYMOUS = "anonymous"


ADMIN, VIEWER, OUTSIDER, ANONYMOUS = Caller

MATRIX: dict[str, dict[Caller, int]] = {
    "meta_read": {ADMIN: 200, VIEWER: 200, OUTSIDER: 200, ANONYMOUS: 200},
    "me_read": {ADMIN: 200, VIEWER: 200, OUTSIDER: 200, ANONYMOUS: 401},
    "organization_create": {ADMIN: 201, VIEWER: 201, OUTSIDER: 201, ANONYMOUS: 401},
    "credential_type_list": {ADMIN: 200, VIEWER: 200, OUTSIDER: 200, ANONYMOUS: 401},
    "staff_list": {ADMIN: 200, VIEWER: 200, OUTSIDER: 404, ANONYMOUS: 401},
    "credential_list": {ADMIN: 200, VIEWER: 200, OUTSIDER: 404, ANONYMOUS: 401},
    "activity_list": {ADMIN: 200, VIEWER: 200, OUTSIDER: 404, ANONYMOUS: 401},
    "staff_create": {ADMIN: 201, VIEWER: 403, OUTSIDER: 404, ANONYMOUS: 401},
    "credential_create": {ADMIN: 201, VIEWER: 403, OUTSIDER: 404, ANONYMOUS: 401},
    "credential_update": {ADMIN: 200, VIEWER: 403, OUTSIDER: 404, ANONYMOUS: 401},
    "credential_renew": {ADMIN: 201, VIEWER: 403, OUTSIDER: 404, ANONYMOUS: 401},
}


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
def clinic(db: None) -> Clinic:
    admin = MembershipFactory.create()
    viewer = MembershipFactory.create(
        organization=admin.organization, role=Membership.Role.VIEWER
    )
    outsider = MembershipFactory.create()
    staff_member = StaffMemberFactory.create(organization=admin.organization)
    credential = CredentialFactory.create(staff_member=staff_member)
    clients = {caller: Client() for caller in Caller}
    clients[ADMIN].force_login(admin.user)
    clients[VIEWER].force_login(viewer.user)
    clients[OUTSIDER].force_login(outsider.user)
    dates = {"issued_on": "2026-01-01", "expires_on": "2028-01-01"}
    return Clinic(
        clients=clients,
        ids={"organization_id": admin.organization_id, "credential_id": credential.pk},
        bodies={
            "organization_create": {"name": "Eastside Clinic"},
            "staff_create": {"full_name": "Robin Reyes", "email": "robin@example.com"},
            "credential_create": {
                "staff_member_id": staff_member.pk,
                "credential_type_id": credential.credential_type_id,
                "identifier": "RN-1",
                **dates,
            },
            "credential_update": {"identifier": "RN-2", **dates},
            "credential_renew": {"identifier": "RN-3", **dates},
        },
    )


def test_every_operation_has_an_answer_for_every_role() -> None:
    assert set(schema_operations()) == set(MATRIX)
    assert {operation: set(answers) for operation, answers in MATRIX.items()} == {
        operation: set(Caller) for operation in MATRIX
    }


@pytest.mark.parametrize(
    ("operation_id", "caller"),
    [
        pytest.param(operation_id, caller, id=f"{operation_id}-{caller}")
        for operation_id in MATRIX
        for caller in Caller
    ],
)
def test_each_caller_gets_its_expected_answer(
    clinic: Clinic, operation_id: str, caller: Caller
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

    expected = MATRIX[operation_id][caller]
    assert response.status_code == expected, response.content
    if expected >= 400:
        assert row_counts() == before
    if expected == 403:
        assert response.json() == {"detail": ADMIN_REQUIRED}


@pytest.mark.parametrize("caller", [ADMIN, VIEWER])
def test_can_names_the_clinic_operations_the_role_may_call(
    clinic: Clinic, caller: Caller
) -> None:
    allowed = sorted(
        operation_id
        for operation_id, (_, path) in schema_operations().items()
        if "{organization_id}" in path and MATRIX[operation_id][caller] < 400
    )

    me = clinic.clients[caller].get("/api/me").json()

    assert me["organizations"][0]["can"] == allowed

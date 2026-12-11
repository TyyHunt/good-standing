from typing import Literal

from django.conf import settings
from django.core.exceptions import NON_FIELD_ERRORS, PermissionDenied
from django.core.exceptions import ValidationError as ModelValidationError
from django.db import DatabaseError, connection
from django.http import HttpRequest, HttpResponse
from ninja import NinjaAPI, Schema, Status
from ninja.errors import ValidationError as InputValidationError
from ninja.security import django_auth

from apps.audit.api import router as activity_router
from apps.compliance.api import router as staff_router
from apps.compliance.api import types_router
from apps.compliance.services import AlreadyRenewed
from apps.orgs.api import OrganizationOut, demo_router, organization_out
from apps.orgs.api import router as organizations_router
from apps.orgs.selectors import memberships_of
from config.auth import signed_in_user
from config.schemas import ErrorOut

api = NinjaAPI(
    title="Good Standing", version="1.0.0", urls_namespace="api", auth=django_auth
)

DatabaseStatus = Literal["ok", "unavailable"]


class MetaOut(Schema):
    commit: str
    database: DatabaseStatus
    demo: bool


def database_status() -> DatabaseStatus:
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except DatabaseError:
        return "unavailable"
    return "ok"


@api.get(
    "/meta",
    response={200: MetaOut, 503: MetaOut},
    operation_id="meta_read",
    tags=["meta"],
    auth=None,
)
def meta_read(request: HttpRequest) -> Status[MetaOut]:
    database = database_status()
    status = 200 if database == "ok" else 503
    return Status(
        status,
        MetaOut(
            commit=settings.COMMIT_SHA, database=database, demo=settings.DEMO_ENABLED
        ),
    )


class MeOut(Schema):
    id: int
    email: str
    organizations: list[OrganizationOut]


@api.get(
    "/me",
    response={200: MeOut, 401: ErrorOut},
    operation_id="me_read",
    tags=["accounts"],
)
def me_read(request: HttpRequest) -> MeOut:
    user = signed_in_user(request)
    return MeOut(
        id=user.pk,
        email=user.email,
        organizations=[
            organization_out(membership) for membership in memberships_of(actor=user)
        ],
    )


api.add_router("/organizations", organizations_router)
api.add_router("/organizations", staff_router)
api.add_router("/organizations", activity_router)
api.add_router("/credential-types", types_router)
api.add_router("/demo", demo_router)


@api.exception_handler(ModelValidationError)
def model_validation_error(
    request: HttpRequest, exc: ModelValidationError
) -> HttpResponse:
    errors = [
        {
            "param": None if field == NON_FIELD_ERRORS else field,
            "code": error.code or "invalid",
            "message": next(iter(error)),
        }
        for field, field_errors in exc.update_error_dict({}).items()
        for error in field_errors
    ]
    return api.create_response(request, {"errors": errors}, status=422)


@api.exception_handler(InputValidationError)
def input_validation_error(
    request: HttpRequest, exc: InputValidationError
) -> HttpResponse:
    errors = [
        {
            "param": str(error["loc"][-1]) if error.get("loc") else None,
            "code": str(error.get("type", "invalid")),
            "message": str(error.get("msg", "")),
        }
        for error in exc.errors
    ]
    return api.create_response(request, {"errors": errors}, status=422)


@api.exception_handler(PermissionDenied)
def permission_denied(request: HttpRequest, exc: PermissionDenied) -> HttpResponse:
    return api.create_response(request, {"detail": str(exc)}, status=403)


@api.exception_handler(AlreadyRenewed)
def already_renewed(request: HttpRequest, exc: AlreadyRenewed) -> HttpResponse:
    return api.create_response(request, {"detail": str(exc)}, status=409)

from typing import Literal

from django.conf import settings
from django.db import DatabaseError, connection
from django.http import HttpRequest
from ninja import NinjaAPI, Schema, Status
from ninja.security import django_auth

from apps.compliance.api import router as staff_router
from apps.orgs.api import router as organizations_router
from config.schemas import ErrorOut

api = NinjaAPI(
    title="Good Standing", version="1.0.0", urls_namespace="api", auth=django_auth
)

DatabaseStatus = Literal["ok", "unavailable"]


class MetaOut(Schema):
    commit: str
    database: DatabaseStatus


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
    return Status(status, MetaOut(commit=settings.COMMIT_SHA, database=database))


class MeOut(Schema):
    id: int
    email: str


@api.get(
    "/me",
    response={200: MeOut, 401: ErrorOut},
    operation_id="me_read",
    tags=["accounts"],
)
def me_read(request: HttpRequest) -> MeOut:
    return MeOut.model_validate(request.user, from_attributes=True)


api.add_router("/organizations", organizations_router)
api.add_router("/organizations", staff_router)

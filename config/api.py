from typing import Literal

from django.conf import settings
from django.db import DatabaseError, connection
from django.http import HttpRequest
from ninja import NinjaAPI, Schema, Status

api = NinjaAPI(title="Good Standing", version="1.0.0", urls_namespace="api")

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
)
def meta_read(request: HttpRequest) -> Status[MetaOut]:
    database = database_status()
    status = 200 if database == "ok" else 503
    return Status(status, MetaOut(commit=settings.COMMIT_SHA, database=database))

from typing import Annotated

from ninja import Schema
from pydantic import StringConstraints

Text = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, pattern=r"^[^\x00-\x1f\x7f-\x9f\u2028\u2029]*$"
    ),
]


class ErrorOut(Schema):
    detail: str


class ErrorItemOut(Schema):
    param: str | None
    code: str
    message: str


class ErrorsOut(Schema):
    errors: list[ErrorItemOut]

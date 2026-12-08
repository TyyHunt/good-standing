import json
from pathlib import Path
from typing import Any

from django.core.management.base import BaseCommand, CommandParser
from django.test import RequestFactory
from django.urls import resolve

SPEC_PATH = "/_allauth/openapi.json"


class Command(BaseCommand):
    help = "Write allauth's OpenAPI specification for the browser client to a file."

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--output", required=True)

    def handle(self, *args: Any, **options: Any) -> None:
        response = resolve(SPEC_PATH).func(RequestFactory().get(SPEC_PATH))
        spec = json.loads(response.content)
        Path(options["output"]).write_text(json.dumps(spec, indent=2) + "\n")

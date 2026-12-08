from typing import Any

from django.core.management.base import BaseCommand, CommandParser


class Command(BaseCommand):
    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument("--staff", type=int, default=40)
        parser.add_argument("--admin-email")

    def handle(self, *args: Any, **options: Any) -> None:
        pass

import json
from pathlib import Path

from django.core.management import call_command


def test_export_allauth_schema_writes_the_browser_spec(tmp_path: Path) -> None:
    output = tmp_path / "allauth-schema.json"

    call_command("export_allauth_schema", output=str(output))

    assert output.exists()
    spec = json.loads(output.read_text())
    assert "/_allauth/browser/v1/auth/login" in spec["paths"]

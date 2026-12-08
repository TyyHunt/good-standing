.PHONY: schema client check-contract

schema:
	uv run python manage.py export_openapi_schema --api config.api.api --output schema.json --indent 2
	uv run python manage.py export_allauth_schema --output allauth-schema.json

client: schema
	cd frontend && npx orval --config orval.config.ts

check-contract: client
	@git add --intent-to-add schema.json allauth-schema.json frontend/src/api/gen frontend/src/api/allauth
	git diff --exit-code -- schema.json allauth-schema.json frontend/src/api/gen frontend/src/api/allauth

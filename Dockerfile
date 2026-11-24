FROM node:26.13.1-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json frontend/.npmrc ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM ghcr.io/astral-sh/uv:0.13.9 AS uv

FROM python:3.14.10-slim-trixie
COPY --from=uv /uv /usr/local/bin/uv
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH=/opt/venv/bin:$PATH \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
COPY pyproject.toml uv.lock .python-version ./
RUN uv sync --locked --no-dev --no-install-project
COPY manage.py ./
COPY config/ config/
COPY apps/ apps/
COPY templates/ templates/
COPY --from=frontend /app/frontend/dist frontend/dist
RUN SECRET_KEY=collectstatic DATABASE_URL=postgres://collectstatic@localhost/collectstatic \
    python manage.py collectstatic --noinput
RUN useradd --system --uid 10001 --no-create-home app
USER app
ARG COMMIT_SHA=unknown
ENV COMMIT_SHA=$COMMIT_SHA
EXPOSE 8000
CMD ["gunicorn", "config.wsgi_app", "--bind", "0.0.0.0:8000", "--workers", "3", "--access-logfile", "-"]

from django.contrib import admin
from django.urls import include, path, re_path
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.generic import TemplateView

from config.api import api

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", api.urls),
    path("_allauth/", include("allauth.headless.urls")),
    re_path(
        r"^(?!(?:api|admin|static|_allauth)(?:/|$)).*$",
        ensure_csrf_cookie(TemplateView.as_view(template_name="spa.html")),
        name="spa",
    ),
]

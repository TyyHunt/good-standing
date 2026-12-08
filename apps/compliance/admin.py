from django.contrib import admin
from django.db.models import Model
from django.http import HttpRequest

from apps.compliance.models import Credential, CredentialType, StaffMember


class ReadOnlyAdmin(admin.ModelAdmin):
    def has_add_permission(self, request: HttpRequest) -> bool:
        return False

    def has_change_permission(
        self, request: HttpRequest, obj: Model | None = None
    ) -> bool:
        return False

    def has_delete_permission(
        self, request: HttpRequest, obj: Model | None = None
    ) -> bool:
        return False


@admin.register(StaffMember)
class StaffMemberAdmin(ReadOnlyAdmin):
    list_display = ("full_name", "email", "organization", "is_active")
    list_select_related = ("organization",)


@admin.register(CredentialType)
class CredentialTypeAdmin(admin.ModelAdmin):
    list_display = ("name",)


@admin.register(Credential)
class CredentialAdmin(ReadOnlyAdmin):
    list_display = (
        "identifier",
        "staff_member",
        "credential_type",
        "issued_on",
        "expires_on",
    )
    list_select_related = ("staff_member", "credential_type")

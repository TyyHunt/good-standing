from django.contrib import admin

from apps.compliance.models import Credential, CredentialType, StaffMember


@admin.register(StaffMember)
class StaffMemberAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "organization", "is_active")
    list_select_related = ("organization",)


@admin.register(CredentialType)
class CredentialTypeAdmin(admin.ModelAdmin):
    list_display = ("name",)


@admin.register(Credential)
class CredentialAdmin(admin.ModelAdmin):
    list_display = (
        "identifier",
        "staff_member",
        "credential_type",
        "issued_on",
        "expires_on",
    )
    list_select_related = ("staff_member", "credential_type")
    readonly_fields = ("supersedes",)

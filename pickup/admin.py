
from django.contrib import admin
from .models import PickupRequest


@admin.register(PickupRequest)
class PickupRequestAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "listing",
        "collector",
        "scheduled_at",
        "status",
        "created_at",
    )
    list_filter = ("status", "scheduled_at", "created_at")
    search_fields = (
        "listing__title",
        "listing__seller__email",
        "collector__email",
        "pickup_address",
    )
    list_editable = ("status", "collector")
    readonly_fields = ("created_at", "updated_at")
    list_select_related = ("listing", "collector")

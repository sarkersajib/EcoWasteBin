
from django.contrib import admin
from .models import WasteListing


@admin.register(WasteListing)
class WasteListingAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "seller",
        "category",
        "quantity_kg",
        "price_per_kg",
        "status",
        "created_at",
    )
    list_filter = ("status", "category", "created_at")
    search_fields = (
        "title",
        "seller__email",
        "pickup_address",
    )
    readonly_fields = ("created_at", "updated_at")
    list_select_related = ("seller", "category")

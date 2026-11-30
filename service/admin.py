
from django.contrib import admin
from .models import WasteCategory, WastePrice


@admin.register(WasteCategory)
class WasteCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("name",)
    list_editable = ("is_active",)


@admin.register(WastePrice)
class WastePriceAdmin(admin.ModelAdmin):
    list_display = (
        "category",
        "price_per_kg",
        "available_quantity_kg",
        "effective_date",
    )
    list_filter = ("category", "effective_date")
    search_fields = ("category__name",)
    date_hierarchy = "effective_date"
    list_select_related = ("category",)

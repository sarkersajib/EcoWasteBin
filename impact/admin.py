
from django.contrib import admin
from .models import ImpactFactor, ImpactRecord


@admin.register(ImpactFactor)
class ImpactFactorAdmin(admin.ModelAdmin):
    list_display = (
        "category",
        "co2_saved_per_kg",
        "co2_per_tree_year",
    )
    search_fields = ("category__name",)


@admin.register(ImpactRecord)
class ImpactRecordAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "pickup",
        "category",
        "recycled_quantity_kg",
        "co2_saved_kg",
        "tree_equivalent",
        "created_at",
    )
    list_filter = ("category", "created_at")
    search_fields = ("user__email", "category__name")
    readonly_fields = ("created_at",)

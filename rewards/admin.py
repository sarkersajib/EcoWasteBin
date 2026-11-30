
from django.contrib import admin
from .models import (
    RewardAccount,
    RewardItem,
    RewardRedemption,
    RewardTransaction,
)


@admin.register(RewardAccount)
class RewardAccountAdmin(admin.ModelAdmin):
    list_display = ("user", "points_balance", "updated_at")
    search_fields = ("user__email", "user__full_name")
    readonly_fields = ("updated_at",)


@admin.register(RewardItem)
class RewardItemAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "points_required",
        "stock",
        "is_active",
    )
    list_filter = ("is_active",)
    search_fields = ("name",)
    list_editable = ("stock", "is_active")


@admin.register(RewardRedemption)
class RewardRedemptionAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "reward",
        "points_spent",
        "status",
        "created_at",
    )
    list_filter = ("status", "created_at")
    search_fields = ("user__email", "reward__name")
    readonly_fields = ("points_spent", "created_at")


@admin.register(RewardTransaction)
class RewardTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "transaction_type",
        "points",
        "pickup",
        "created_at",
    )
    list_filter = ("transaction_type", "created_at")
    search_fields = ("user__email", "description")
    readonly_fields = (
        "user",
        "pickup",
        "redemption",
        "transaction_type",
        "points",
        "description",
        "created_at",
    )

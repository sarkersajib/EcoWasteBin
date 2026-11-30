
from rest_framework import serializers
from .models import (
    RewardAccount,
    RewardItem,
    RewardRedemption,
    RewardTransaction,
)


class RewardAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = RewardAccount
        fields = ["points_balance", "updated_at"]


class RewardItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = RewardItem
        fields = [
            "id",
            "name",
            "description",
            "image",
            "points_required",
            "stock",
        ]


class RewardRedemptionSerializer(serializers.ModelSerializer):
    reward_name = serializers.CharField(
        source="reward.name",
        read_only=True,
    )

    class Meta:
        model = RewardRedemption
        fields = [
            "id",
            "reward",
            "reward_name",
            "points_spent",
            "status",
            "delivery_address",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "points_spent",
            "status",
            "created_at",
        ]


class RewardTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = RewardTransaction
        fields = [
            "id",
            "transaction_type",
            "points",
            "description",
            "created_at",
        ]

class AdminRewardRedemptionSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(
        source="user.full_name",
        read_only=True
    )
    user_email = serializers.CharField(
        source="user.email",
        read_only=True
    )
    reward_name = serializers.CharField(
        source="reward.name",
        read_only=True
    )

    class Meta:
        model = RewardRedemption
        fields = [
            "id",
            "user_name",
            "user_email",
            "reward_name",
            "points_spent",
            "status",
            "delivery_address",
            "created_at",
        ]
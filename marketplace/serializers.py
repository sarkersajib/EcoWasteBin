
from decimal import Decimal

from rest_framework import serializers
from .models import WasteListing
from service.models import WastePrice
from django.utils import timezone


class WasteListingSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(
        source="seller.full_name",
        read_only=True,
    )
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )
    estimated_total = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = WasteListing
        fields = [
            "id",
            "seller",
            "seller_name",
            "category",
            "category_name",
            "title",
            "description",
            "image",
            "quantity_kg",
            "price_per_kg",
            "estimated_total",
            "pickup_address",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "seller",
            "seller_name",
            "category_name",
            "price_per_kg",
            "estimated_total",
            "status",
            "created_at",
        ]

    def validate_quantity_kg(self, value):
        if value <= Decimal("0"):
            raise serializers.ValidationError(
                "Quantity must be greater than zero."
            )
        return value

    def validate_category(self, category):
        if not category.is_active:
            raise serializers.ValidationError(
                "This waste category is not available."
            )
        return category

    def create(self, validated_data):
        category = validated_data["category"]

        current_price = (
            WastePrice.objects.filter(
                category=category,
                effective_date__lte=timezone.localdate(),
            )
            .order_by("-effective_date", "-created_at")
            .first()
        )

        if current_price is None:
            raise serializers.ValidationError({
                "category": "No current price is available for this category."
            })

        validated_data["price_per_kg"] = current_price.price_per_kg
        validated_data["seller"] = self.context["request"].user

        return super().create(validated_data)

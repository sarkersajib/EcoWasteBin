
from rest_framework import serializers
from .models import WasteCategory, WastePrice


class WasteCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = WasteCategory
        fields = [
            "id",
            "name",
            "description",
            "image",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class WastePriceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    class Meta:
        model = WastePrice
        fields = [
            "id",
            "category",
            "category_name",
            "price_per_kg",
            "effective_date",
            "available_quantity_kg",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

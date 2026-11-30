
from rest_framework import serializers
from .models import ImpactFactor, ImpactRecord


class ImpactFactorSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    class Meta:
        model = ImpactFactor
        fields = [
            "id",
            "category",
            "category_name",
            "co2_saved_per_kg",
            "co2_per_tree_year",
        ]


class ImpactRecordSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    class Meta:
        model = ImpactRecord
        fields = [
            "id",
            "category_name",
            "recycled_quantity_kg",
            "co2_saved_kg",
            "tree_equivalent",
            "created_at",
        ]

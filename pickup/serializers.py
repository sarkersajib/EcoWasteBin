
from rest_framework import serializers
from .models import PickupRequest
from marketplace.models import WasteListing
from django.utils import timezone


class PickupRequestSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(
        source="listing.seller.full_name",
        read_only=True,
    )
    listing_title = serializers.CharField(
        source="listing.title",
        read_only=True,
    )
    collector_name = serializers.CharField(
        source="collector.full_name",
        read_only=True,
        allow_null=True,
    )

    listing = serializers.PrimaryKeyRelatedField(
        queryset=WasteListing.objects.all()
    )

    class Meta:
        model = PickupRequest
        fields = [
            "id",
            "listing",
            "listing_title",
            "seller_name",
            "collector",
            "collector_name",
            "pickup_address",
            "scheduled_at",
            "status",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "collector",
            "collector_name",
            "status",
            "created_at",
            "updated_at",
        ]
        extra_kwargs = {
        "pickup_address": {
            "required": False
        }
    }

    def validate_listing(self, listing):
        user = self.context["request"].user

        if listing.seller_id != user.id:
            raise serializers.ValidationError(
                "You can only request pickup for your own listing."
            )

        if listing.status not in [
            WasteListing.Status.PENDING,
            WasteListing.Status.ACCEPTED,
        ]:
            raise serializers.ValidationError(
                "This listing is not available for pickup."
            )

        if PickupRequest.objects.filter(listing=listing).exists():
            raise serializers.ValidationError(
                "A pickup request already exists for this listing."
            )

        return listing

    def validate_scheduled_at(self, value):
        if value and value <= timezone.now():
            raise serializers.ValidationError(
                "Pickup schedule must be in the future."
            )
        return value

    def create(self, validated_data):
        validated_data["pickup_address"] = (
            validated_data["listing"].pickup_address
        )
        return super().create(validated_data)

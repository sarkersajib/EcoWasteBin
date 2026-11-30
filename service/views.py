from django.db.models import OuterRef, Subquery
from django.utils import timezone
from accounts.views import IsAdminRole
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import WasteCategory, WastePrice
from .serializers import (
    WasteCategorySerializer,
    WastePriceSerializer,
)


class WasteCategoryListView(generics.ListAPIView):
    serializer_class = WasteCategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return WasteCategory.objects.filter(is_active=True)


class CurrentWastePriceListView(generics.ListAPIView):
    serializer_class = WastePriceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        latest_price_id = (
            WastePrice.objects.filter(
                category=OuterRef("category"),
                effective_date__lte=timezone.localdate(),
            )
            .order_by("-effective_date", "-created_at")
            .values("id")[:1]
        )

        return (
            WastePrice.objects.filter(
                id=Subquery(latest_price_id),
                category__is_active=True,
            )
            .select_related("category")
            .order_by("category__name")
        )

class AdminWastePriceView(generics.ListCreateAPIView):
    serializer_class = WastePriceSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        return WastePrice.objects.select_related(
            "category"
        ).order_by(
            "-effective_date",
            "-created_at"
        )

from decimal import Decimal

from django.db.models import Sum
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ImpactFactor, ImpactRecord
from .serializers import (
    ImpactFactorSerializer,
    ImpactRecordSerializer,
)


class ImpactSummaryView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        totals = ImpactRecord.objects.aggregate(
            total_waste=Sum("recycled_quantity_kg"),
            total_co2=Sum("co2_saved_kg"),
            total_trees=Sum("tree_equivalent"),
        )

        return Response({
            "total_recycled_waste_kg": (
                totals["total_waste"] or Decimal("0")
            ),
            "total_co2_saved_kg": (
                totals["total_co2"] or Decimal("0")
            ),
            "total_tree_equivalent": (
                totals["total_trees"] or Decimal("0")
            ),
        })


class MyImpactView(generics.ListAPIView):
    serializer_class = ImpactRecordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ImpactRecord.objects.filter(
            user=self.request.user
        ).select_related("category")


class ImpactFactorListView(generics.ListAPIView):
    queryset = ImpactFactor.objects.select_related("category").all()
    serializer_class = ImpactFactorSerializer
    permission_classes = [AllowAny]

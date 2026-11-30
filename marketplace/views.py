
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from accounts.views import IsAdminRole
from .models import WasteListing
from .serializers import WasteListingSerializer


class WasteListingListCreateView(generics.ListCreateAPIView):
    serializer_class = WasteListingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = WasteListing.objects.exclude(
            status=WasteListing.Status.CANCELLED
        ).select_related("seller", "category")

        category_id = self.request.query_params.get("category")
        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


class MyWasteListingView(generics.ListAPIView):
    serializer_class = WasteListingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WasteListing.objects.filter(
            seller=self.request.user
        ).select_related("seller", "category")

class AdminWasteListingView(generics.ListAPIView):
    serializer_class = WasteListingSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        queryset = WasteListing.objects.all().select_related(
            "seller",
            "category"
        )

        status_filter = self.request.query_params.get("status")
        category_id = self.request.query_params.get("category")

        if status_filter:
            queryset = queryset.filter(status=status_filter)

        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset
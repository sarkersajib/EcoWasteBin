
from decimal import Decimal, ROUND_HALF_UP

from django.db import transaction
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from accounts.views import IsAdminRole
from accounts.models import User
from .models import PickupRequest
from .serializers import PickupRequestSerializer
from marketplace.models import WasteListing

from rewards.models import RewardAccount, RewardTransaction
from impact.models import ImpactFactor, ImpactRecord


class PickupRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = PickupRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = PickupRequest.objects.select_related(
            "listing", "listing__seller", "collector"
        )

        if user.is_superuser or user.role == "ADMIN":
            return queryset

        if user.role == "COLLECTOR":
            return queryset.filter(collector=user)

        return queryset.filter(listing__seller=user)


class PickupStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        with transaction.atomic():

            try:
                pickup = PickupRequest.objects.select_for_update().select_related(
                    "listing"
                ).get(pk=pk)

            except PickupRequest.DoesNotExist:
                return Response(
                    {"detail": "Pickup request not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            user = request.user
            is_admin = user.is_superuser or user.role == "ADMIN"

            if not is_admin and (
                user.role != "COLLECTOR"
                or pickup.collector_id != user.id
            ):
                raise PermissionDenied(
                    "Only the assigned collector or admin can update status."
                )

            new_status = request.data.get("status")
            valid_statuses = PickupRequest.Status.values

            if new_status not in valid_statuses:
                return Response(
                    {"status": "Invalid pickup status."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if pickup.status in [
                PickupRequest.Status.COMPLETED,
                PickupRequest.Status.CANCELLED,
            ]:
                return Response(
                    {"detail": "This pickup request is already closed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            listing = pickup.listing
            impact_factor = None

            if new_status == PickupRequest.Status.COMPLETED:

                impact_factor = ImpactFactor.objects.filter(
                    category=listing.category
                ).first()

                if impact_factor is None:
                    return Response(
                        {
                            "error": (
                                "Impact factor is not configured "
                                "for this waste category."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                )

                if impact_factor.co2_per_tree_year <= 0:
                    return Response(
                        {"error": "Invalid CO2 per tree factor."},
                        status=status.HTTP_400_BAD_REQUEST,
                )
            if (
                new_status == PickupRequest.Status.ACCEPTED
                and not is_admin
                and pickup.collector_id != user.id
            ):
                raise PermissionDenied("Pickup is not assigned to you.")

            pickup.status = new_status
            pickup.save(update_fields=["status", "updated_at"])

            # listing = pickup.listing

            if new_status in [
                PickupRequest.Status.ACCEPTED,
                PickupRequest.Status.COLLECTED,
                PickupRequest.Status.COMPLETED,
            ]:
                listing.status = new_status
                listing.save(update_fields=["status", "updated_at"])

            points_earned = 0

            # Automatic reward points when pickup is completed
            if new_status == PickupRequest.Status.COMPLETED:

                quantity = listing.quantity_kg

                points_earned = int(
                    (quantity * Decimal("10")).quantize(
                        Decimal("1"),
                        rounding=ROUND_HALF_UP
                    )
                )

                # Check whether points were already earned for this pickup
                already_earned = RewardTransaction.objects.filter(
                    pickup=pickup,
                    transaction_type=RewardTransaction.TransactionType.EARNED
                ).exists()

                if points_earned > 0 and not already_earned:

                    reward_account, created = RewardAccount.objects.get_or_create(
                        user=listing.seller
                    )

                    reward_account = RewardAccount.objects.select_for_update().get(
                        pk=reward_account.pk
                    )

                    reward_account.points_balance += points_earned
                    reward_account.save(update_fields=[
                        "points_balance",
                        "updated_at"
                    ])

                    RewardTransaction.objects.create(
                        user=listing.seller,
                        pickup=pickup,
                        transaction_type=RewardTransaction.TransactionType.EARNED,
                        points=points_earned,
                        description=(
                            f"Earned {points_earned} points for "
                            f"{quantity} kg waste collection."
                        )
                    )
                
                # Automatic environmental impact calculation

                co2_saved = (
                    quantity * impact_factor.co2_saved_per_kg
                ).quantize(
                    Decimal("0.001"),
                    rounding=ROUND_HALF_UP
                )

                tree_equivalent = (
                    co2_saved / impact_factor.co2_per_tree_year
                ).quantize(
                    Decimal("0.001"),
                    rounding=ROUND_HALF_UP
                )

                ImpactRecord.objects.get_or_create(
                    pickup=pickup,
                    defaults={
                        "user": listing.seller,
                        "category": listing.category,
                        "recycled_quantity_kg": quantity,
                        "co2_saved_kg": co2_saved,
                        "tree_equivalent": tree_equivalent,
                    }
                )
    

        return Response({
            "message": "Pickup status updated successfully.",
            "pickup_id": pickup.id,
            "status": pickup.status,
            "points_earned": points_earned,
        })

class AdminAssignCollectorView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def patch(self, request, pk):
        try:
            pickup = PickupRequest.objects.get(pk=pk)
        except PickupRequest.DoesNotExist:
            return Response(
                {"error": "Pickup request not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        collector_id = request.data.get("collector")

        try:
            collector = User.objects.get(
                id=collector_id,
                role="COLLECTOR"
            )
        except (User.DoesNotExist, TypeError, ValueError):
            return Response(
                {"error": "Valid collector not found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        pickup.collector = collector
        pickup.save()

        return Response({
            "message": "Collector assigned successfully.",
            "collector_name": collector.full_name,
            "pickup_id": pickup.id
        })
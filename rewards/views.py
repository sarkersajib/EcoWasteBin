
from django.db import transaction
from django.db.models import F
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    RewardAccount,
    RewardItem,
    RewardRedemption,
    RewardTransaction,
)
from .serializers import (
    RewardAccountSerializer,
    RewardItemSerializer,
    RewardRedemptionSerializer,
    RewardTransactionSerializer,
    AdminRewardRedemptionSerializer,
)


class MyRewardAccountView(generics.RetrieveAPIView):
    serializer_class = RewardAccountSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        account, _ = RewardAccount.objects.get_or_create(
            user=self.request.user
        )
        return account


class RewardItemListView(generics.ListAPIView):
    serializer_class = RewardItemSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return RewardItem.objects.filter(
            is_active=True,
            stock__gt=0,
        )


class MyRewardHistoryView(generics.ListAPIView):
    serializer_class = RewardRedemptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return RewardRedemption.objects.filter(
            user=self.request.user
        ).select_related("reward")


class MyRewardTransactionsView(generics.ListAPIView):
    serializer_class = RewardTransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return RewardTransaction.objects.filter(
            user=self.request.user
        )


class RedeemRewardView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        reward_id = request.data.get("reward")
        address = request.data.get("delivery_address", "").strip()

        if not address:
            return Response(
                {"detail": "Delivery address is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            try:
                reward = RewardItem.objects.select_for_update().get(
                    pk=reward_id,
                    is_active=True,
                )
            except (RewardItem.DoesNotExist, ValueError, TypeError):
                return Response(
                    {"detail": "Reward not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if reward.stock < 1:
                return Response(
                    {"detail": "Reward is out of stock."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            account, _ = RewardAccount.objects.get_or_create(
                user=request.user
            )
            account = RewardAccount.objects.select_for_update().get(
                pk=account.pk
            )

            if account.points_balance < reward.points_required:
                return Response(
                    {"detail": "Not enough reward points."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            account.points_balance -= reward.points_required
            account.save(update_fields=["points_balance", "updated_at"])

            reward.stock -= 1
            reward.save(update_fields=["stock"])

            redemption = RewardRedemption.objects.create(
                user=request.user,
                reward=reward,
                points_spent=reward.points_required,
                delivery_address=address,
            )

            RewardTransaction.objects.create(
                user=request.user,
                redemption=redemption,
                transaction_type=RewardTransaction.TransactionType.SPENT,
                points=reward.points_required,
                description=f"Redeemed {reward.name}",
            )

        return Response(
            {
                "message": "Reward redemption submitted successfully.",
                "redemption": RewardRedemptionSerializer(
                    redemption
                ).data,
                "remaining_points": account.points_balance,
            },
            status=status.HTTP_201_CREATED,
        )


class LeaderboardView(generics.ListAPIView):
    serializer_class = RewardAccountSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return (
            RewardAccount.objects.filter(points_balance__gt=0)
            .select_related("user")
            .order_by("-points_balance")[:10]
        )

    def list(self, request, *args, **kwargs):
        accounts = self.get_queryset()
        data = [
            {
                "rank": index,
                "name": account.user.full_name,
                "points": account.points_balance,
            }
            for index, account in enumerate(accounts, start=1)
        ]
        return Response(data)

class AdminRewardRedemptionListView(generics.ListAPIView):
    serializer_class = AdminRewardRedemptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if not (user.is_superuser or user.role == "ADMIN"):
            return RewardRedemption.objects.none()

        return RewardRedemption.objects.select_related(
            "user", "reward"
        ).all()


class AdminRewardRedemptionStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        user = request.user

        if not (user.is_superuser or user.role == "ADMIN"):
            return Response(
                {"detail": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        new_status = request.data.get("status")

        valid_statuses = [
            RewardRedemption.Status.APPROVED,
            RewardRedemption.Status.REJECTED,
            RewardRedemption.Status.DELIVERED,
        ]

        if new_status not in valid_statuses:
            return Response(
                {"detail": "Invalid status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            try:
                redemption = RewardRedemption.objects.select_for_update().get(
                    pk=pk
                )
            except RewardRedemption.DoesNotExist:
                return Response(
                    {"detail": "Redemption not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            old_status = redemption.status

            if old_status == new_status:
                return Response({
                    "message": "Status is already updated.",
                    "redemption": AdminRewardRedemptionSerializer(
                        redemption
                    ).data,
                })

            allowed_transitions = {
                RewardRedemption.Status.PENDING: [
                    RewardRedemption.Status.APPROVED,
                    RewardRedemption.Status.REJECTED,
                ],
                RewardRedemption.Status.APPROVED: [
                    RewardRedemption.Status.DELIVERED,
                ],
            }

            if new_status not in allowed_transitions.get(old_status, []):
                return Response(
                    {"detail": "This status transition is not allowed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if new_status == RewardRedemption.Status.REJECTED:
                account = RewardAccount.objects.select_for_update().get(
                    user=redemption.user
                )

                account.points_balance += redemption.points_spent
                account.save(
                    update_fields=["points_balance", "updated_at"]
                )

                RewardItem.objects.filter(
                    pk=redemption.reward_id
                ).update(stock=F("stock") + 1)

                RewardTransaction.objects.create(
                    user=redemption.user,
                    redemption=redemption,
                    transaction_type=RewardTransaction.TransactionType.REFUND,
                    points=redemption.points_spent,
                    description=f"Refund for rejected redemption: {redemption.reward.name}",
                )

            redemption.status = new_status
            redemption.save(update_fields=["status"])

        return Response({
            "message": "Redemption status updated successfully.",
            "redemption": AdminRewardRedemptionSerializer(
                redemption
            ).data,
        })
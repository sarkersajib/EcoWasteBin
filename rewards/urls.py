
from django.urls import path
from .views import (
    MyRewardAccountView,
    RewardItemListView,
    MyRewardHistoryView,
    MyRewardTransactionsView,
    RedeemRewardView,
    LeaderboardView,
    AdminRewardRedemptionListView,
    AdminRewardRedemptionStatusView,
)

urlpatterns = [
    path("account/", MyRewardAccountView.as_view(), name="reward-account"),
    path("items/", RewardItemListView.as_view(), name="reward-items"),
    path("redeem/", RedeemRewardView.as_view(), name="redeem-reward"),
    path("history/", MyRewardHistoryView.as_view(), name="reward-history"),
    path(
        "transactions/",
        MyRewardTransactionsView.as_view(),
        name="reward-transactions",
    ),
    path("leaderboard/", LeaderboardView.as_view(), name="leaderboard"),
    path(
        "admin/redemptions/",
        AdminRewardRedemptionListView.as_view(),
        name="admin-reward-redemptions",
    ),
    path(
        "admin/redemptions/<int:pk>/status/",
        AdminRewardRedemptionStatusView.as_view(),
        name="admin-reward-redemption-status",
    ),
] 

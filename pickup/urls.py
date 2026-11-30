
from django.urls import path
from .views import (
    PickupRequestListCreateView,
    PickupStatusUpdateView,
    AdminAssignCollectorView,
)

urlpatterns = [
    path(
        "requests/",
        PickupRequestListCreateView.as_view(),
        name="pickup-requests",
    ),
    path(
        "requests/<int:pk>/status/",
        PickupStatusUpdateView.as_view(),
        name="pickup-status-update",
    ),
    path(
        "requests/<int:pk>/assign/",
        AdminAssignCollectorView.as_view(),
        name="assign-collector",
    ),
]

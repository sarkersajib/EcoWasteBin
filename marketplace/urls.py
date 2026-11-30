
from django.urls import path
from .views import (
    WasteListingListCreateView,
    MyWasteListingView,
    AdminWasteListingView,
)

urlpatterns = [
    path(
        "listings/",
        WasteListingListCreateView.as_view(),
        name="waste-listings",
    ),
    path(
        "my-listings/",
        MyWasteListingView.as_view(),
        name="my-waste-listings",
    ),
    path(
        "admin/listings/",
        AdminWasteListingView.as_view(),
        name="admin-waste-listings",
    ),
]

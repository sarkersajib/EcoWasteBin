
from django.urls import path
from .views import (
    WasteCategoryListView,
    CurrentWastePriceListView,
    AdminWastePriceView,
)

urlpatterns = [
    path(
        "categories/",
        WasteCategoryListView.as_view(),
        name="waste-categories",
    ),
    path(
        "prices/",
        CurrentWastePriceListView.as_view(),
        name="current-waste-prices",
    ),
    path(
        "admin/prices/",
        AdminWastePriceView.as_view(),
        name="admin-waste-prices",
    ),
]

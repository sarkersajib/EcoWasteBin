
from django.urls import path
from .views import (
    ImpactSummaryView,
    MyImpactView,
    ImpactFactorListView,
)

urlpatterns = [
    path("summary/", ImpactSummaryView.as_view(), name="impact-summary"),
    path("my-impact/", MyImpactView.as_view(), name="my-impact"),
    path("factors/", ImpactFactorListView.as_view(), name="impact-factors"),
]

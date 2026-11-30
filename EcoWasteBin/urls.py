
from django.contrib import admin
from django.urls import path,include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/accounts/", include("accounts.urls")),
    path("api/service/", include("service.urls")),
    path("api/marketplace/", include("marketplace.urls")),
    path("api/pickup/", include("pickup.urls")),
    path("api/rewards/", include("rewards.urls")),
    path("api/impact/", include("impact.urls")),
    path('api/contact/', include('contact_us.urls')),
    
]


from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    MyProfileView,
    AdminUserListView,
)
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("profile/", MyProfileView.as_view(), name="my-profile"),

    # Admin APIs
    path(
        "admin/users/",
        AdminUserListView.as_view(),
        name="admin-user-list",
    ),
    path(
        "refresh/",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),
]

from django.urls import path
from .views import (
    RegisterView, LoginView, LogoutView,
    CurrentUserView, ProfileUpdateView, ChangePasswordView,
    MerchantListView, MerchantDetailView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('me/', CurrentUserView.as_view(), name='current-user'),
    path('me/update/', ProfileUpdateView.as_view(), name='profile-update'),
    path('me/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('merchants/', MerchantListView.as_view(), name='merchants'),
    path('merchants/<int:pk>/', MerchantDetailView.as_view(), name='merchant-detail'),
]

from django.urls import path
from .views import ProductListingListCreateView, ProductListingDetailView, MyListingsView

urlpatterns = [
    path('listings/', ProductListingListCreateView.as_view(), name='listings'),
    path('listings/<int:pk>/', ProductListingDetailView.as_view(), name='listing-detail'),
    path('my-listings/', MyListingsView.as_view(), name='my-listings'),
]

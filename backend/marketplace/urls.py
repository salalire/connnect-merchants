from django.urls import path
from .views import (
    ProductListingListCreateView, ProductListingDetailView,
    MyListingsView, ToggleListingView, ListingsByCategoryView,
)

urlpatterns = [
    path('listings/', ProductListingListCreateView.as_view(), name='listings'),
    path('listings/<int:pk>/', ProductListingDetailView.as_view(), name='listing-detail'),
    path('listings/<int:pk>/toggle/', ToggleListingView.as_view(), name='listing-toggle'),
    path('my-listings/', MyListingsView.as_view(), name='my-listings'),
    path('categories/<str:category>/', ListingsByCategoryView.as_view(), name='listings-by-category'),
]

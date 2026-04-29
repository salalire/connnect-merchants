from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from django.db.models import Q
from .models import ProductListing
from .serializers import ProductListingSerializer
from .permissions import IsOwnerOrReadOnly


class ProductListingListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/marketplace/listings/  — public, supports filters + search + pagination
    POST /api/marketplace/listings/  — authenticated users only
    """
    serializer_class = ProductListingSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = ProductListing.objects.filter(is_active=True).select_related('merchant')

        listing_type = self.request.query_params.get('type')
        category     = self.request.query_params.get('category')
        location     = self.request.query_params.get('location')
        search       = self.request.query_params.get('search')
        merchant_type = self.request.query_params.get('merchant_type')

        if listing_type in ('available', 'request'):
            queryset = queryset.filter(listing_type=listing_type)
        if category:
            queryset = queryset.filter(category__icontains=category)
        if location:
            queryset = queryset.filter(location__icontains=location)
        if merchant_type in ('rural', 'urban'):
            queryset = queryset.filter(merchant__merchant_type=merchant_type)
        if search:
            queryset = queryset.filter(
                Q(product_name__icontains=search) |
                Q(description__icontains=search) |
                Q(location__icontains=search) |
                Q(category__icontains=search)
            )

        return queryset

    def perform_create(self, serializer):
        serializer.save(merchant=self.request.user)


class ProductListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/marketplace/listings/<id>/  — public
    PATCH  /api/marketplace/listings/<id>/  — owner only
    DELETE /api/marketplace/listings/<id>/  — owner only
    """
    serializer_class = ProductListingSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    queryset = ProductListing.objects.select_related('merchant')

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # Increment view count on each retrieve
        ProductListing.objects.filter(pk=instance.pk).update(views_count=instance.views_count + 1)
        instance.refresh_from_db()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class MyListingsView(generics.ListAPIView):
    """GET /api/marketplace/my-listings/ — returns all listings (active + inactive) for the logged-in user."""
    serializer_class = ProductListingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ProductListing.objects.filter(merchant=self.request.user).select_related('merchant')


class ToggleListingView(APIView):
    """PATCH /api/marketplace/listings/<pk>/toggle/ — activate or deactivate a listing."""
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            listing = ProductListing.objects.get(pk=pk, merchant=request.user)
        except ProductListing.DoesNotExist:
            return Response({'error': 'Listing not found or not yours.'}, status=status.HTTP_404_NOT_FOUND)

        listing.is_active = not listing.is_active
        listing.save(update_fields=['is_active', 'updated_at'])
        return Response({'is_active': listing.is_active, 'message': f"Listing {'activated' if listing.is_active else 'deactivated'}."})


class ListingsByCategoryView(generics.ListAPIView):
    """GET /api/marketplace/categories/<category>/ — listings by category."""
    serializer_class = ProductListingSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        category = self.kwargs.get('category')
        return ProductListing.objects.filter(
            is_active=True, category__iexact=category
        ).select_related('merchant')

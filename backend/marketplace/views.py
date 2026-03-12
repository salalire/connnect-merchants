from rest_framework import generics, permissions
from rest_framework.response import Response
from .models import ProductListing
from .serializers import ProductListingSerializer

class ProductListingListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductListingSerializer
    
    def get_queryset(self):
        queryset = ProductListing.objects.filter(is_active=True)
        listing_type = self.request.query_params.get('type')
        category = self.request.query_params.get('category')
        location = self.request.query_params.get('location')
        search = self.request.query_params.get('search')
        
        if listing_type:
            queryset = queryset.filter(listing_type=listing_type)
        if category:
            queryset = queryset.filter(category__icontains=category)
        if location:
            queryset = queryset.filter(location__icontains=location)
        if search:
            queryset = queryset.filter(product_name__icontains=search)
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(merchant=self.request.user)

class ProductListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ProductListing.objects.all()
    serializer_class = ProductListingSerializer
    
    def get_queryset(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return ProductListing.objects.filter(merchant=self.request.user)
        return ProductListing.objects.all()

class MyListingsView(generics.ListAPIView):
    serializer_class = ProductListingSerializer
    
    def get_queryset(self):
        return ProductListing.objects.filter(merchant=self.request.user)

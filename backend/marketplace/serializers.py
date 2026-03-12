from rest_framework import serializers
from .models import ProductListing
from accounts.serializers import UserSerializer

class ProductListingSerializer(serializers.ModelSerializer):
    merchant_details = UserSerializer(source='merchant', read_only=True)
    
    class Meta:
        model = ProductListing
        fields = ['id', 'merchant', 'merchant_details', 'listing_type', 'product_name', 
                  'category', 'quantity', 'price_range', 'description', 'location', 
                  'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'merchant', 'created_at', 'updated_at']

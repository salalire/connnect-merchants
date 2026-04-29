from rest_framework import serializers
from .models import ProductListing
from accounts.serializers import UserSerializer


class ProductListingSerializer(serializers.ModelSerializer):
    merchant_details = UserSerializer(source='merchant', read_only=True)

    class Meta:
        model = ProductListing
        fields = [
            'id', 'merchant', 'merchant_details', 'listing_type', 'product_name',
            'category', 'quantity', 'price_range', 'description', 'location',
            'is_active', 'views_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'merchant', 'views_count', 'created_at', 'updated_at']

    def validate_listing_type(self, value):
        if value not in ('available', 'request'):
            raise serializers.ValidationError("listing_type must be 'available' or 'request'.")
        return value

    def validate_category(self, value):
        valid = [c[0] for c in ProductListing.CATEGORIES]
        if value not in valid:
            raise serializers.ValidationError(f"Category must be one of: {', '.join(valid)}.")
        return value

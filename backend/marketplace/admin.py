from django.contrib import admin
from .models import ProductListing

@admin.register(ProductListing)
class ProductListingAdmin(admin.ModelAdmin):
    list_display = ['product_name', 'merchant', 'listing_type', 'category', 'location', 'is_active', 'created_at']
    list_filter = ['listing_type', 'category', 'is_active', 'location']
    search_fields = ['product_name', 'description', 'merchant__business_name']

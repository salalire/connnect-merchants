from django.db import models
from accounts.models import User


class ProductListing(models.Model):
    LISTING_TYPES = (
        ('available', 'Product Available'),
        ('request', 'Product Request'),
    )

    CATEGORIES = (
        ('coffee', 'Coffee & Tea'),
        ('grains', 'Grains & Cereals'),
        ('vegetables', 'Vegetables'),
        ('fruits', 'Fruits'),
        ('spices', 'Spices & Herbs'),
        ('livestock', 'Livestock'),
        ('other', 'Other'),
    )

    merchant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='listings')
    listing_type = models.CharField(max_length=10, choices=LISTING_TYPES)
    product_name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORIES, default='other')
    quantity = models.CharField(max_length=100)
    price_range = models.CharField(max_length=100)
    description = models.TextField()
    location = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.product_name} - {self.merchant.business_name}"

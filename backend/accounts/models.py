from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    MERCHANT_TYPES = (
        ('rural', 'Rural Merchant'),
        ('urban', 'Urban Merchant'),
    )

    merchant_type = models.CharField(max_length=10, choices=MERCHANT_TYPES)
    phone_number = models.CharField(max_length=15)
    location = models.CharField(max_length=100)
    business_name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} - {self.get_merchant_type_display()}"

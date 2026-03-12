from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'merchant_type', 'location', 'business_name']
    list_filter = ['merchant_type', 'location']
    fieldsets = UserAdmin.fieldsets + (
        ('Merchant Info', {'fields': ('merchant_type', 'phone_number', 'location', 'business_name', 'description')}),
    )

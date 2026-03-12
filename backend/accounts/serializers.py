from rest_framework import serializers
from .models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'merchant_type', 'phone_number', 
                  'location', 'business_name', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'merchant_type', 'phone_number', 
                  'location', 'business_name', 'description']
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

import uuid

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        min_length=8,
    )

    class Meta:
        model = User
        fields = ('id', 'email', 'password')
        read_only_fields = ('id',)

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )
        return email

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from exc
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=uuid.uuid4().hex,
            email=validated_data['email'],
            password=validated_data['password'],
        )


class EmailLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(trim_whitespace=False, write_only=True)

    def validate(self, attrs):
        account = User.objects.filter(email__iexact=attrs['email']).first()
        user = authenticate(
            request=self.context.get('request'),
            username=account.username if account else attrs['email'],
            password=attrs['password'],
        )
        if user is None:
            raise ValidationError({'detail': 'Invalid email or password.'})

        refresh = RefreshToken.for_user(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {'id': user.pk, 'email': user.email},
        }


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()

    def save(self, **kwargs):
        try:
            refresh = RefreshToken(self.validated_data['refresh'])
            if str(refresh.get('user_id')) != str(kwargs['user'].pk):
                raise ValidationError({'refresh': 'Invalid refresh token.'})
            refresh.blacklist()
        except TokenError as exc:
            raise ValidationError({'refresh': 'Invalid refresh token.'}) from exc

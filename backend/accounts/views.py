import hashlib
import json
import logging
import secrets
import smtplib
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.db import transaction
from django.http import HttpResponseRedirect
from django.shortcuts import redirect
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.views.decorators.http import require_GET
from rest_framework.exceptions import APIException, ValidationError
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken

from .models import GitHubOAuthFlow
from .serializers import (
    EmailLoginSerializer,
    GitHubCodeExchangeSerializer,
    LogoutSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RegisterSerializer,
    get_user_display_name,
)

User = get_user_model()
logger = logging.getLogger(__name__)


class GitHubOAuthError(Exception):
    pass


def _github_request(url, *, data=None, access_token=None):
    headers = {
        'Accept': 'application/json',
        'User-Agent': 'Todo-Manager',
    }
    if access_token:
        headers['Authorization'] = f'Bearer {access_token}'
        headers['X-GitHub-Api-Version'] = '2022-11-28'
    request = urllib.request.Request(
        url,
        data=urllib.parse.urlencode(data).encode() if data else None,
        headers=headers,
        method='POST' if data else 'GET',
    )
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            result = json.loads(response.read())
    except (
        urllib.error.URLError,
        TimeoutError,
        UnicodeDecodeError,
        json.JSONDecodeError,
    ) as exc:
        raise GitHubOAuthError('GitHub authentication could not be completed.') from exc
    if not isinstance(result, (dict, list)):
        raise GitHubOAuthError('GitHub returned an invalid response.')
    return result


def _frontend_oauth_redirect(*, code=None, error=None):
    frontend_auth_url = f'{settings.FRONTEND_URL.rstrip("/")}/auth'
    if code:
        return redirect(f'{frontend_auth_url}#github_code={urllib.parse.quote(code)}')
    return redirect(
        f'{frontend_auth_url}?{urllib.parse.urlencode({"oauth_error": error or "failed"})}'
    )


def _github_redirect_uri(request):
    return settings.GITHUB_REDIRECT_URI or request.build_absolute_uri(
        '/api/auth/github/callback/'
    )


def _get_or_create_github_user(profile, emails):
    verified_emails = [
        email for email in emails
        if email.get('verified') and email.get('email')
    ]
    primary = next(
        (email for email in verified_emails if email.get('primary')),
        verified_emails[0] if verified_emails else None,
    )
    if primary is None:
        raise GitHubOAuthError('Add and verify an email address on GitHub to continue.')

    email = primary['email'].strip().lower()
    display_name = (profile.get('name') or profile.get('login') or email.split('@')[0])
    user = User.objects.filter(email__iexact=email).first()
    if user is None:
        user = User.objects.create_user(
            username=uuid.uuid4().hex,
            email=email,
            first_name=display_name[:150],
            password=None,
        )
    elif not user.first_name:
        user.first_name = display_name[:150]
        user.save(update_fields=['first_name'])
    return user


@require_GET
def github_login(request):
    if not settings.GITHUB_CLIENT_ID or not settings.GITHUB_CLIENT_SECRET:
        return _frontend_oauth_redirect(error='not_configured')

    GitHubOAuthFlow.objects.filter(expires_at__lte=timezone.now()).delete()
    state = secrets.token_urlsafe(32)
    GitHubOAuthFlow.objects.create(
        state_hash=hashlib.sha256(state.encode()).hexdigest(),
        expires_at=timezone.now() + timedelta(minutes=5),
    )
    query = urllib.parse.urlencode(
        {
            'client_id': settings.GITHUB_CLIENT_ID,
            'redirect_uri': _github_redirect_uri(request),
            'scope': 'read:user user:email',
            'state': state,
        }
    )
    return HttpResponseRedirect(f'https://github.com/login/oauth/authorize?{query}')


@require_GET
def github_callback(request):
    if request.GET.get('error'):
        return _frontend_oauth_redirect(error='cancelled')

    state = request.GET.get('state', '')
    code = request.GET.get('code', '')
    if not state or not code:
        return _frontend_oauth_redirect(error='invalid')

    state_hash = hashlib.sha256(state.encode()).hexdigest()
    with transaction.atomic():
        flow = (
            GitHubOAuthFlow.objects.select_for_update()
            .filter(state_hash=state_hash, expires_at__gt=timezone.now())
            .first()
        )
        if flow is None:
            return _frontend_oauth_redirect(error='invalid')
        flow.state_hash = None
        flow.save(update_fields=['state_hash'])

    try:
        token_data = _github_request(
            'https://github.com/login/oauth/access_token',
            data={
                'client_id': settings.GITHUB_CLIENT_ID,
                'client_secret': settings.GITHUB_CLIENT_SECRET,
                'code': code,
                'redirect_uri': _github_redirect_uri(request),
            },
        )
        access_token = (
            token_data.get('access_token')
            if isinstance(token_data, dict)
            else None
        )
        if not access_token:
            raise GitHubOAuthError('GitHub did not grant access.')
        profile = _github_request(
            'https://api.github.com/user',
            access_token=access_token,
        )
        if not isinstance(profile, dict):
            raise GitHubOAuthError('GitHub returned an invalid profile response.')
        emails = _github_request(
            'https://api.github.com/user/emails',
            access_token=access_token,
        )
        if not isinstance(emails, list):
            raise GitHubOAuthError('GitHub returned an invalid email response.')
        user = _get_or_create_github_user(profile, emails)
        one_time_code = secrets.token_urlsafe(32)
        flow.code_hash = hashlib.sha256(one_time_code.encode()).hexdigest()
        flow.user = user
        flow.expires_at = timezone.now() + timedelta(minutes=1)
        flow.save(update_fields=['code_hash', 'user', 'expires_at'])
    except GitHubOAuthError:
        flow.delete()
        return _frontend_oauth_redirect(error='failed')

    return _frontend_oauth_redirect(code=one_time_code)


class RegisterView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'id': user.pk,
                'email': user.email,
                'name': get_user_display_name(user),
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = EmailLoginSerializer(
            data=request.data,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CurrentUserView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        return Response(
            {
                'id': request.user.pk,
                'email': request.user.email,
                'name': get_user_display_name(request.user),
            }
        )


class GitHubCodeExchangeView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = GitHubCodeExchangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code_hash = hashlib.sha256(
            serializer.validated_data['code'].encode()
        ).hexdigest()

        with transaction.atomic():
            flow = (
                GitHubOAuthFlow.objects.select_for_update()
                .filter(code_hash=code_hash, expires_at__gt=timezone.now())
                .first()
            )
            if flow is None or flow.user is None:
                return Response(
                    {'code': 'This GitHub sign-in code is invalid or expired.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user = flow.user
            flow.delete()

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {
                    'id': user.pk,
                    'email': user.email,
                    'name': get_user_display_name(user),
                },
            }
        )


class PasswordResetRequestView(APIView):
    permission_classes = (AllowAny,)
    throttle_classes = (AnonRateThrottle,)

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip()
        user = User.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

        if user is not None:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_url = (
                f'{settings.FRONTEND_URL.rstrip("/")}/auth?'
                f'{urllib.parse.urlencode({"mode": "reset-confirm", "uid": uid, "token": token})}'
            )
            message = (
                'We received a request to reset the password for your Todo Manager account.\n\n'
                f'Choose a new password using this link:\n{reset_url}\n\n'
                'If you did not request a password reset, you can ignore this email.'
            )
            try:
                sent_count = send_mail(
                    subject='Reset your Todo Manager password',
                    message=message,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=False,
                )
            except (OSError, smtplib.SMTPException) as exc:
                logger.exception('Password reset email delivery failed.')
                raise APIException(
                    'Password reset email could not be sent. Please try again later.'
                ) from exc
            if sent_count != 1:
                logger.error('Password reset email backend did not send the message.')
                raise APIException(
                    'Password reset email could not be sent. Please try again later.'
                )

        return Response(
            {
                'detail': (
                    'If an account exists for that email, password reset '
                    'instructions have been sent.'
                )
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user_id = force_str(urlsafe_base64_decode(serializer.validated_data['uid']))
            user = User.objects.get(pk=user_id, is_active=True)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist) as exc:
            raise ValidationError(
                {'detail': 'This password reset link is invalid or expired.'}
            ) from exc

        if not default_token_generator.check_token(user, serializer.validated_data['token']):
            raise ValidationError(
                {'detail': 'This password reset link is invalid or expired.'}
            )

        new_password = serializer.validated_data['new_password']
        try:
            validate_password(new_password, user=user)
        except DjangoValidationError as exc:
            raise ValidationError({'new_password': exc.messages}) from exc

        user.set_password(new_password)
        user.save(update_fields=['password'])
        return Response(status=status.HTTP_204_NO_CONTENT)

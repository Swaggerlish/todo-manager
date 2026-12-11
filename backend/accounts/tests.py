import re
from urllib.parse import parse_qs, urlparse
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core import mail
from django.test import override_settings
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework import status
from rest_framework.test import APITestCase

from .models import GitHubOAuthFlow


User = get_user_model()


class AccountApiTests(APITestCase):
    register_url = '/api/auth/register/'

    def test_registration_returns_tokens_and_normalizes_email(self):
        response = self.client.post(
            self.register_url,
            {
                'name': 'Todo User',
                'email': '  Person@Example.com ',
                'password': 'A-safe-password-845!',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['email'], 'person@example.com')
        self.assertEqual(response.data['name'], 'Todo User')
        self.assertTrue(response.data['access'])
        self.assertTrue(response.data['refresh'])
        self.assertTrue(User.objects.get().check_password('A-safe-password-845!'))

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )
        current_user = self.client.get('/api/auth/me/')
        self.assertEqual(current_user.data['name'], 'Todo User')

    def test_registration_rejects_duplicate_email_case_insensitively(self):
        User.objects.create_user(
            username='existing',
            email='person@example.com',
            password='A-safe-password-845!',
        )

        response = self.client.post(
            self.register_url,
            {'email': 'PERSON@example.com', 'password': 'A-safe-password-845!'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_login_returns_authentication_error_for_wrong_password(self):
        User.objects.create_user(
            username='existing',
            email='person@example.com',
            password='A-safe-password-845!',
        )

        response = self.client.post(
            '/api/auth/login/',
            {'email': 'person@example.com', 'password': 'wrong-password'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            str(response.data['detail'][0]),
            'Invalid email or password.',
        )

    def test_signed_out_user_cannot_access_lists(self):
        response = self.client.get('/api/lists/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    @override_settings(
        GITHUB_CLIENT_ID='github-client-id',
        GITHUB_CLIENT_SECRET='github-client-secret',
        GITHUB_REDIRECT_URI='http://localhost:8000/api/auth/github/callback/',
        FRONTEND_URL='http://localhost:5173',
    )
    @patch('accounts.views._github_request')
    def test_github_oauth_uses_verified_email_and_one_time_exchange_code(
        self,
        github_request,
    ):
        start = self.client.get('/api/auth/github/')
        authorize_url = urlparse(start['Location'])
        state = parse_qs(authorize_url.query)['state'][0]
        self.assertEqual(authorize_url.netloc, 'github.com')
        self.assertEqual(GitHubOAuthFlow.objects.count(), 1)

        github_request.side_effect = [
            {'access_token': 'github-access-token'},
            {'login': 'octocat', 'name': 'Octo Cat'},
            [
                {'email': 'octo@example.com', 'verified': True, 'primary': True},
                {'email': 'unverified@example.com', 'verified': False, 'primary': False},
            ],
        ]
        callback = self.client.get(
            '/api/auth/github/callback/',
            {'state': state, 'code': 'github-authorization-code'},
        )
        self.assertEqual(callback.status_code, status.HTTP_302_FOUND)
        callback_url = urlparse(callback['Location'])
        self.assertEqual(callback_url.query, '')
        one_time_code = parse_qs(callback_url.fragment)['github_code'][0]

        exchange = self.client.post(
            '/api/auth/github/exchange/',
            {'code': one_time_code},
            format='json',
        )
        self.assertEqual(exchange.status_code, status.HTTP_200_OK)
        self.assertEqual(exchange.data['user']['email'], 'octo@example.com')
        self.assertEqual(exchange.data['user']['name'], 'Octo Cat')
        self.assertTrue(exchange.data['access'])
        self.assertTrue(exchange.data['refresh'])
        self.assertFalse(User.objects.get(email='octo@example.com').has_usable_password())

        replay = self.client.post(
            '/api/auth/github/exchange/',
            {'code': one_time_code},
            format='json',
        )
        self.assertEqual(replay.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(github_request.call_count, 3)

    @override_settings(
        GITHUB_CLIENT_ID='github-client-id',
        GITHUB_CLIENT_SECRET='github-client-secret',
    )
    @patch('accounts.views._github_request')
    def test_github_callback_rejects_invalid_state(self, github_request):
        response = self.client.get(
            '/api/auth/github/callback/',
            {'state': 'forged-state', 'code': 'authorization-code'},
        )

        self.assertIn('oauth_error=invalid', response['Location'])
        github_request.assert_not_called()

    @override_settings(GITHUB_CLIENT_ID='', GITHUB_CLIENT_SECRET='')
    def test_github_login_shows_configuration_error_when_not_configured(self):
        response = self.client.get('/api/auth/github/')

        self.assertIn('oauth_error=not_configured', response['Location'])

    @override_settings(
        EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
        FRONTEND_URL='http://localhost:5173',
    )
    def test_password_reset_email_link_resets_password_and_token_is_single_use(self):
        user = User.objects.create_user(
            username='reset-user',
            email='reset@example.com',
            password='Original-password-892!',
        )

        request_response = self.client.post(
            '/api/auth/password-reset/',
            {'email': 'RESET@example.com'},
            format='json',
        )

        self.assertEqual(request_response.status_code, status.HTTP_200_OK)
        self.assertIn('If an account exists', request_response.data['detail'])
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, [user.email])

        reset_url = re.search(r'http://localhost:5173/auth\?\S+', mail.outbox[0].body)
        self.assertIsNotNone(reset_url)
        credentials = parse_qs(urlparse(reset_url.group()).query)
        payload = {
            'uid': credentials['uid'][0],
            'token': credentials['token'][0],
            'new_password': 'A-new-secure-4829!',
        }

        reset_response = self.client.post(
            '/api/auth/password-reset/confirm/',
            payload,
            format='json',
        )
        self.assertEqual(reset_response.status_code, status.HTTP_204_NO_CONTENT)
        user.refresh_from_db()
        self.assertTrue(user.check_password(payload['new_password']))

        replay_response = self.client.post(
            '/api/auth/password-reset/confirm/',
            payload,
            format='json',
        )
        self.assertEqual(replay_response.status_code, status.HTTP_400_BAD_REQUEST)

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
    def test_password_reset_request_does_not_disclose_unknown_email(self):
        User.objects.create_user(
            username='existing-reset-user',
            email='person@example.com',
            password='Original-password-892!',
        )
        existing_response = self.client.post(
            '/api/auth/password-reset/',
            {'email': 'missing@example.com'},
            format='json',
        )
        existing_user_response = self.client.post(
            '/api/auth/password-reset/',
            {'email': 'person@example.com'},
            format='json',
        )

        self.assertEqual(existing_response.status_code, status.HTTP_200_OK)
        self.assertEqual(existing_response.data, existing_user_response.data)
        self.assertEqual(len(mail.outbox), 1)

    def test_password_reset_rejects_invalid_link_and_weak_password(self):
        user = User.objects.create_user(
            username='reset-user',
            email='reset@example.com',
            password='Original-password-892!',
        )
        payload = {
            'uid': urlsafe_base64_encode(force_bytes(user.pk)),
            'token': default_token_generator.make_token(user),
            'new_password': '12345678',
        }

        response = self.client.post(
            '/api/auth/password-reset/confirm/',
            payload,
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        payload.update(
            {
                'token': 'invalid-token',
                'new_password': 'A-new-secure-4829!',
            }
        )
        invalid_link_response = self.client.post(
            '/api/auth/password-reset/confirm/',
            payload,
            format='json',
        )
        self.assertEqual(
            invalid_link_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        user.refresh_from_db()
        self.assertTrue(user.check_password('Original-password-892!'))

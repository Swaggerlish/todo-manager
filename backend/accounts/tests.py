from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase


User = get_user_model()


class AccountApiTests(APITestCase):
    register_url = '/api/auth/register/'

    def test_registration_returns_tokens_and_normalizes_email(self):
        response = self.client.post(
            self.register_url,
            {
                'email': '  Person@Example.com ',
                'password': 'A-safe-password-845!',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['email'], 'person@example.com')
        self.assertTrue(response.data['access'])
        self.assertTrue(response.data['refresh'])
        self.assertTrue(User.objects.get().check_password('A-safe-password-845!'))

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

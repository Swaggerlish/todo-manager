from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import TodoItem, TodoList


User = get_user_model()


class TodoApiTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner',
            email='owner@example.com',
            password='A-safe-password-845!',
        )
        self.other_user = User.objects.create_user(
            username='other',
            email='other@example.com',
            password='A-safe-password-845!',
        )
        self.todo_list = TodoList.objects.create(user=self.owner, name='Work')
        self.client.force_authenticate(self.owner)

    def test_lists_are_scoped_to_the_authenticated_user(self):
        other_list = TodoList.objects.create(user=self.other_user, name='Private')

        response = self.client.get('/api/lists/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([entry['name'] for entry in response.data], ['Work'])
        self.assertNotIn(other_list.pk, [entry['id'] for entry in response.data])

    def test_cannot_read_or_change_another_users_list(self):
        other_list = TodoList.objects.create(user=self.other_user, name='Private')

        detail = self.client.patch(
            f'/api/lists/{other_list.pk}/',
            {'name': 'Changed'},
            format='json',
        )

        self.assertEqual(detail.status_code, status.HTTP_404_NOT_FOUND)
        other_list.refresh_from_db()
        self.assertEqual(other_list.name, 'Private')

    def test_items_are_owned_by_their_parent_list(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text='Plan release')
        other_list = TodoList.objects.create(user=self.other_user, name='Other')

        response = self.client.get(
            f'/api/lists/{other_list.pk}/items/{item.pk}/'
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_list_response_includes_open_item_count(self):
        TodoItem.objects.create(todo_list=self.todo_list, text='Open')
        TodoItem.objects.create(
            todo_list=self.todo_list,
            text='Done',
            is_completed=True,
        )

        response = self.client.get('/api/lists/')

        self.assertEqual(response.data[0]['open_items_count'], 1)

    def test_item_due_date_and_order_are_persisted_by_the_api(self):
        response = self.client.post(
            f'/api/lists/{self.todo_list.pk}/items/',
            {'text': 'Book tickets', 'due_date': '2026-12-20'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['due_date'], '2026-12-20')
        self.assertEqual(response.data['position'], 0)

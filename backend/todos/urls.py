from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import TodoItemViewSet, TodoListViewSet

router = DefaultRouter()
router.register('lists', TodoListViewSet, basename='todo-list')

item_list = TodoItemViewSet.as_view({'get': 'list', 'post': 'create'})
item_detail = TodoItemViewSet.as_view(
    {'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'}
)

urlpatterns = [
    path('', include(router.urls)),
    path('lists/<int:list_pk>/items/', item_list, name='todo-item-list'),
    path(
        'lists/<int:list_pk>/items/<int:pk>/',
        item_detail,
        name='todo-item-detail',
    ),
]

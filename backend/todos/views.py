from django.db.models import Count, Max, Q
from django.shortcuts import get_object_or_404
from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import TodoItem, TodoList
from .serializers import TodoItemSerializer, TodoListSerializer


class TodoListViewSet(viewsets.ModelViewSet):
    serializer_class = TodoListSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return (
            TodoList.objects.filter(user=self.request.user)
            .annotate(
                open_items_count=Count(
                    'items',
                    filter=Q(items__is_completed=False),
                )
            )
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TodoItemViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = TodoItemSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return TodoItem.objects.filter(
            todo_list__user=self.request.user,
            todo_list_id=self.kwargs['list_pk'],
        )

    def perform_create(self, serializer):
        todo_list = get_object_or_404(
            TodoList,
            pk=self.kwargs['list_pk'],
            user=self.request.user,
        )
        last_position = todo_list.items.aggregate(last=Max('position'))['last']
        serializer.save(
            todo_list=todo_list,
            position=(last_position + 1) if last_position is not None else 0,
        )

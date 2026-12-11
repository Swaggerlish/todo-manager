from rest_framework import serializers

from .models import TodoItem, TodoList


class TodoListSerializer(serializers.ModelSerializer):
    open_items_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = TodoList
        fields = ('id', 'name', 'open_items_count', 'created_at', 'updated_at')
        read_only_fields = ('id', 'open_items_count', 'created_at', 'updated_at')


class TodoItemSerializer(serializers.ModelSerializer):
    due_date = serializers.DateField(required=False, allow_null=True)

    class Meta:
        model = TodoItem
        fields = (
            'id',
            'text',
            'is_completed',
            'due_date',
            'position',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

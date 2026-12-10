from django.contrib import admin

from .models import TodoItem, TodoList


class TodoItemInline(admin.TabularInline):
    model = TodoItem
    extra = 0


@admin.register(TodoList)
class TodoListAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'created_at', 'updated_at')
    search_fields = ('name', 'user__email')
    inlines = (TodoItemInline,)


@admin.register(TodoItem)
class TodoItemAdmin(admin.ModelAdmin):
    list_display = ('text', 'todo_list', 'is_completed', 'updated_at')
    list_filter = ('is_completed',)
    search_fields = ('text', 'todo_list__name', 'todo_list__user__email')

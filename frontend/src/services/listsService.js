import { apiRequest } from './apiClient';

function mapItem(item) {
  return {
    ...item,
    done: item.is_completed,
    due: item.due_date || '',
  };
}

function mapList(list, items) {
  return {
    ...list,
    items: items.map(mapItem),
  };
}

async function fetchItems(listId) {
  return apiRequest(`/lists/${listId}/items/`);
}

async function fetchLists() {
  const apiLists = await apiRequest('/lists/');
  return Promise.all(
    apiLists.map(async (list) => mapList(list, await fetchItems(list.id))),
  );
}

async function reloadAfterMutation() {
  return fetchLists();
}

export const listsService = {
  async fetchLists() {
    return fetchLists();
  },

  async createList(name) {
    const createdList = await apiRequest('/lists/', {
      method: 'POST',
      body: { name: name.trim() },
    });
    const lists = await reloadAfterMutation();
    const created = lists.find((list) => list.id === createdList.id);
    if (!created) throw new Error('The new list was not returned by the API.');
    return { lists, created };
  },

  async renameList(listId, name) {
    await apiRequest(`/lists/${listId}/`, {
      method: 'PATCH',
      body: { name: name.trim() },
    });
    return reloadAfterMutation();
  },

  async deleteList(listId) {
    await apiRequest(`/lists/${listId}/`, { method: 'DELETE' });
    return reloadAfterMutation();
  },

  async addItem(listId, { text, due }) {
    await apiRequest(`/lists/${listId}/items/`, {
      method: 'POST',
      body: { text: text.trim(), due_date: due || null },
    });
    return reloadAfterMutation();
  },

  async updateItem(listId, itemId, patch) {
    const payload = {};
    if (Object.hasOwn(patch, 'text')) payload.text = patch.text;
    if (Object.hasOwn(patch, 'done')) payload.is_completed = patch.done;
    if (Object.hasOwn(patch, 'due')) payload.due_date = patch.due || null;
    if (Object.hasOwn(patch, 'position')) payload.position = patch.position;

    await apiRequest(`/lists/${listId}/items/${itemId}/`, {
      method: 'PATCH',
      body: payload,
    });
    return reloadAfterMutation();
  },

  async deleteItem(listId, itemId) {
    await apiRequest(`/lists/${listId}/items/${itemId}/`, { method: 'DELETE' });
    return reloadAfterMutation();
  },

  async clearCompleted(listId) {
    const items = await fetchItems(listId);
    await Promise.all(
      items
        .filter((item) => item.is_completed)
        .map((item) =>
          apiRequest(`/lists/${listId}/items/${item.id}/`, { method: 'DELETE' }),
        ),
    );
    return reloadAfterMutation();
  },

  async reorderOpenItems(listId, orderedOpenIds) {
    await Promise.all(
      orderedOpenIds.map((id, position) =>
        apiRequest(`/lists/${listId}/items/${id}/`, {
          method: 'PATCH',
          body: { position },
        }),
      ),
    );
    return reloadAfterMutation();
  },
};

import { KEYS, createSeedLists, getInitials, readJson, writeJson } from './storage';

function getStorageKey(userId) {
  return `${KEYS.LISTS_PREFIX}${userId || 'guest'}`;
}

function loadUserLists(user) {
  const key = getStorageKey(user?.id);
  const existing = readJson(key, null);
  if (Array.isArray(existing)) {
    return existing;
  }
  const seeded = createSeedLists(user);
  writeJson(key, seeded);
  return seeded;
}

function saveUserLists(user, lists) {
  writeJson(getStorageKey(user?.id), lists);
  return lists;
}

export const listsService = {
  async fetchLists(user) {
    return loadUserLists(user);
  },

  async createList(user, name) {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('List name cannot be empty.');
    const lists = loadUserLists(user);
    const newList = {
      id: `list-${Date.now()}`,
      name: trimmed,
      collaborators: [
        {
          id: user.id,
          name: user.name,
          email: user.email,
          initials: getInitials(user.name),
          role: 'owner',
        },
      ],
      items: [],
    };
    const updated = [...lists, newList];
    saveUserLists(user, updated);
    return { lists: updated, created: newList };
  },

  async renameList(user, listId, name) {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('List name cannot be empty.');
    const lists = loadUserLists(user);
    const updated = lists.map((list) => (list.id === listId ? { ...list, name: trimmed } : list));
    return saveUserLists(user, updated);
  },

  async deleteList(user, listId) {
    const lists = loadUserLists(user);
    const updated = lists.filter((list) => list.id !== listId);
    return saveUserLists(user, updated);
  },

  async addItem(user, listId, { text, due }) {
    const trimmed = text.trim();
    if (!trimmed) throw new Error('Task description cannot be empty.');
    const lists = loadUserLists(user);
    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      done: false,
      due: due || '',
    };
    const updated = lists.map((list) =>
      list.id === listId ? { ...list, items: [newItem, ...list.items] } : list
    );
    return saveUserLists(user, updated);
  },

  async updateItem(user, listId, itemId, patch) {
    const lists = loadUserLists(user);
    const updated = lists.map((list) => {
      if (list.id !== listId) return list;
      return {
        ...list,
        items: list.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
      };
    });
    return saveUserLists(user, updated);
  },

  async deleteItem(user, listId, itemId) {
    const lists = loadUserLists(user);
    const updated = lists.map((list) =>
      list.id === listId
        ? { ...list, items: list.items.filter((item) => item.id !== itemId) }
        : list
    );
    return saveUserLists(user, updated);
  },

  async clearCompleted(user, listId) {
    const lists = loadUserLists(user);
    const updated = lists.map((list) =>
      list.id === listId ? { ...list, items: list.items.filter((item) => !item.done) } : list
    );
    return saveUserLists(user, updated);
  },

  async reorderOpenItems(user, listId, orderedOpenIds) {
    const lists = loadUserLists(user);
    const updated = lists.map((list) => {
      if (list.id !== listId) return list;
      const openMap = new Map(list.items.filter((i) => !i.done).map((i) => [i.id, i]));
      const reorderedOpen = orderedOpenIds.map((id) => openMap.get(id)).filter(Boolean);
      const doneItems = list.items.filter((i) => i.done);
      return { ...list, items: [...reorderedOpen, ...doneItems] };
    });
    return saveUserLists(user, updated);
  },

  async inviteCollaborator(user, listId, { email, role }) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new Error('Please enter a valid collaborator email address.');
    }

    const lists = loadUserLists(user);
    const targetList = lists.find((l) => l.id === listId);
    if (!targetList) throw new Error('List not found.');

    if (targetList.collaborators.some((c) => c.email.toLowerCase() === normalizedEmail)) {
      throw new Error('This person already has access to this list.');
    }

    const displayName = normalizedEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const collaborator = {
      id: `collab-${Date.now()}`,
      name: displayName,
      email: normalizedEmail,
      initials: getInitials(displayName),
      role: role === 'view' ? 'view' : 'edit',
    };

    const updated = lists.map((list) =>
      list.id === listId
        ? { ...list, collaborators: [...list.collaborators, collaborator] }
        : list
    );
    return saveUserLists(user, updated);
  },

  async updateCollaboratorRole(user, listId, collaboratorId, role) {
    const lists = loadUserLists(user);
    const updated = lists.map((list) => {
      if (list.id !== listId) return list;
      return {
        ...list,
        collaborators: list.collaborators.map((c) =>
          c.id === collaboratorId && c.role !== 'owner' ? { ...c, role } : c
        ),
      };
    });
    return saveUserLists(user, updated);
  },

  async removeCollaborator(user, listId, collaboratorId) {
    const lists = loadUserLists(user);
    const updated = lists.map((list) => {
      if (list.id !== listId) return list;
      return {
        ...list,
        collaborators: list.collaborators.filter(
          (c) => !(c.id === collaboratorId && c.role !== 'owner')
        ),
      };
    });
    return saveUserLists(user, updated);
  },
};

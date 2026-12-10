import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listsService } from '../services/listsService';
import { useAuth } from './AuthContext';

const ListsContext = createContext(null);

export function ListsProvider({ children }) {
  const { user } = useAuth();
  const [lists, setLists] = useState([]);
  const [activeListId, setActiveListId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((text, variant = 'success') => {
    setToastMessage({ id: Date.now(), text, variant });
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  useEffect(() => {
    if (!user) {
      setLists([]);
      setActiveListId(null);
      return;
    }

    let cancelled = false;
    listsService.fetchLists(user).then((loaded) => {
      if (cancelled) return;
      setLists(loaded);
      setActiveListId((prev) =>
        prev && loaded.some((l) => l.id === prev) ? prev : loaded[0]?.id || null
      );
    });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const activeList = lists.find((l) => l.id === activeListId) || lists[0] || null;

  const createList = async (name) => {
    if (!user) return null;
    const { lists: updated, created } = await listsService.createList(user, name);
    setLists(updated);
    setActiveListId(created.id);
    setFilter('all');
    showToast(`Created "${created.name}"`);
    return created;
  };

  const renameList = async (listId, name) => {
    if (!user) return;
    const updated = await listsService.renameList(user, listId, name);
    setLists(updated);
    showToast('List renamed');
  };

  const deleteList = async (listId) => {
    if (!user) return;
    const target = lists.find((l) => l.id === listId);
    const updated = await listsService.deleteList(user, listId);
    setLists(updated);
    if (activeListId === listId) {
      setActiveListId(updated[0]?.id || null);
    }
    if (target) {
      showToast(`Deleted "${target.name}"`);
    }
  };

  const addItem = async (listId, payload) => {
    if (!user) return;
    const updated = await listsService.addItem(user, listId, payload);
    setLists(updated);
  };

  const toggleItem = async (listId, itemId) => {
    if (!user) return;
    const list = lists.find((l) => l.id === listId);
    const item = list?.items.find((i) => i.id === itemId);
    if (!item) return;
    const updated = await listsService.updateItem(user, listId, itemId, { done: !item.done });
    setLists(updated);
  };

  const editItem = async (listId, itemId, patch) => {
    if (!user) return;
    const updated = await listsService.updateItem(user, listId, itemId, patch);
    setLists(updated);
  };

  const deleteItem = async (listId, itemId) => {
    if (!user) return;
    const updated = await listsService.deleteItem(user, listId, itemId);
    setLists(updated);
  };

  const clearCompleted = async (listId) => {
    if (!user) return;
    const updated = await listsService.clearCompleted(user, listId);
    setLists(updated);
    showToast('Cleared completed items');
  };

  const reorderOpenItems = async (listId, orderedOpenIds) => {
    if (!user) return;
    const updated = await listsService.reorderOpenItems(user, listId, orderedOpenIds);
    setLists(updated);
  };

  const inviteCollaborator = async (listId, payload) => {
    if (!user) return;
    const updated = await listsService.inviteCollaborator(user, listId, payload);
    setLists(updated);
    showToast(`Invited ${payload.email.trim()}`);
  };

  const updateCollaboratorRole = async (listId, collaboratorId, role) => {
    if (!user) return;
    const updated = await listsService.updateCollaboratorRole(user, listId, collaboratorId, role);
    setLists(updated);
  };

  const removeCollaborator = async (listId, collaboratorId) => {
    if (!user) return;
    const updated = await listsService.removeCollaborator(user, listId, collaboratorId);
    setLists(updated);
    showToast('Removed collaborator');
  };

  return (
    <ListsContext.Provider
      value={{
        lists,
        activeList,
        activeListId: activeList?.id || null,
        setActiveListId,
        filter,
        setFilter,
        createList,
        renameList,
        deleteList,
        addItem,
        toggleItem,
        editItem,
        deleteItem,
        clearCompleted,
        reorderOpenItems,
        inviteCollaborator,
        updateCollaboratorRole,
        removeCollaborator,
        toastMessage,
        dismissToast,
      }}
    >
      {children}
    </ListsContext.Provider>
  );
}

export function useLists() {
  const ctx = useContext(ListsContext);
  if (!ctx) throw new Error('useLists must be used within ListsProvider');
  return ctx;
}

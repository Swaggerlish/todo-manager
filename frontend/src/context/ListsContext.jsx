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
  const [isLoading, setIsLoading] = useState(Boolean(user));
  const [loadError, setLoadError] = useState(null);

  const showToast = useCallback((text, variant = 'success') => {
    setToastMessage({ id: Date.now(), text, variant });
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const reloadLists = useCallback(async () => {
    if (!user) {
      setLists([]);
      setActiveListId(null);
      setIsLoading(false);
      setLoadError(null);
      return [];
    }

    setIsLoading(true);
    setLoadError(null);
    try {
      const loaded = await listsService.fetchLists();
      setLists(loaded);
      setActiveListId((previous) =>
        previous && loaded.some((list) => list.id === previous)
          ? previous
          : loaded[0]?.id || null,
      );
      return loaded;
    } catch (error) {
      setLists([]);
      setActiveListId(null);
      setLoadError(error.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    reloadLists();
  }, [reloadLists]);

  useEffect(() => {
    const refreshVisibleLists = () => {
      if (document.visibilityState === 'visible') reloadLists();
    };
    window.addEventListener('focus', refreshVisibleLists);
    return () => window.removeEventListener('focus', refreshVisibleLists);
  }, [reloadLists]);

  const activeList = lists.find((list) => list.id === activeListId) || lists[0] || null;

  const applyMutation = async (operation) => {
    try {
      const updated = await operation();
      setLists(updated);
      return updated;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  };

  const createList = async (name) => {
    if (!user) return false;
    try {
      const result = await listsService.createList(name);
      setLists(result.lists);
      setActiveListId(result.created.id);
      setFilter('all');
      showToast(`Created "${result.created.name}"`);
      return result.created;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  };

  const renameList = async (listId, name) => {
    if (!user) return false;
    const updated = await applyMutation(() => listsService.renameList(listId, name));
    if (updated === false) return false;
    showToast('List renamed');
    return true;
  };

  const deleteList = async (listId) => {
    if (!user) return false;
    const target = lists.find((list) => list.id === listId);
    const updated = await applyMutation(() => listsService.deleteList(listId));
    if (updated === false) return false;
    if (activeListId === listId) setActiveListId(updated[0]?.id || null);
    if (target) showToast(`Deleted "${target.name}"`);
    return true;
  };

  const addItem = async (listId, payload) => {
    if (!user) return false;
    const updated = await applyMutation(() => listsService.addItem(listId, payload));
    return updated !== false;
  };

  const toggleItem = async (listId, itemId) => {
    if (!user) return false;
    const item = lists
      .find((list) => list.id === listId)
      ?.items.find((entry) => entry.id === itemId);
    if (!item) return false;
    const updated = await applyMutation(() =>
      listsService.updateItem(listId, itemId, { done: !item.done }),
    );
    return updated !== false;
  };

  const editItem = async (listId, itemId, patch) => {
    if (!user) return false;
    const updated = await applyMutation(() =>
      listsService.updateItem(listId, itemId, patch),
    );
    return updated !== false;
  };

  const deleteItem = async (listId, itemId) => {
    if (!user) return false;
    const updated = await applyMutation(() => listsService.deleteItem(listId, itemId));
    return updated !== false;
  };

  const clearCompleted = async (listId) => {
    if (!user) return false;
    const updated = await applyMutation(() => listsService.clearCompleted(listId));
    if (updated === false) return false;
    showToast('Cleared completed items');
    return true;
  };

  const reorderOpenItems = async (listId, orderedOpenIds) => {
    if (!user) return false;
    const updated = await applyMutation(() =>
      listsService.reorderOpenItems(listId, orderedOpenIds),
    );
    return updated !== false;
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
        reloadLists,
        isLoading,
        loadError,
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

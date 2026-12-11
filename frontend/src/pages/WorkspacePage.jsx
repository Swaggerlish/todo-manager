import { useState } from 'react';
import Offcanvas from 'react-bootstrap/Offcanvas';
import { useNavigate } from 'react-router-dom';
import ToastFeedback from '../components/common/ToastFeedback';
import Footer from '../components/common/Footer';
import DeleteListModal from '../components/modals/DeleteListModal';
import AddItemForm from '../components/workspace/AddItemForm';
import FilterBar from '../components/workspace/FilterBar';
import ListHeader from '../components/workspace/ListHeader';
import MobileTopBar from '../components/workspace/MobileTopBar';
import SidebarNav from '../components/workspace/SidebarNav';
import TaskSection from '../components/workspace/TaskSection';
import { useAuth } from '../context/AuthContext';
import { useLists } from '../context/ListsContext';

export default function WorkspacePage() {
  const { user, signOut } = useAuth();
  const {
    lists,
    activeList,
    activeListId,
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
  } = useLists();

  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [emptyListName, setEmptyListName] = useState('');

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      window.alert(`You were signed out locally, but the server could not revoke the token: ${error.message}`);
    } finally {
      navigate('/auth?mode=signin', { replace: true });
    }
  };

  const handleCreateFirstList = async (e) => {
    e.preventDefault();
    const trimmed = emptyListName.trim();
    if (!trimmed) return;
    const created = await createList(trimmed);
    if (created === false) return;
    setEmptyListName('');
  };

  const openItems = activeList ? activeList.items.filter((i) => !i.done) : [];
  const doneItems = activeList ? activeList.items.filter((i) => i.done) : [];

  const handleConfirmDeleteList = async () => {
    if (!activeList) return;
    const deleted = await deleteList(activeList.id);
    if (!deleted) return;
    setShowDeleteModal(false);
  };

  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-surface dark:bg-on-background text-on-surface dark:text-surface transition-colors duration-state-change">
      {/* Mobile Sticky Top Bar */}
      <MobileTopBar
        activeList={activeList}
        openCount={openItems.length}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      {/* Mobile Offcanvas Sidebar Drawer */}
      <Offcanvas
        show={drawerOpen}
        onHide={() => setDrawerOpen(false)}
        placement="start"
        className="stitch-offcanvas md:hidden"
        aria-label="Lists navigation"
      >
        <Offcanvas.Body className="p-0 h-full">
          <SidebarNav
            lists={lists}
            activeListId={activeListId}
            onSelectList={setActiveListId}
            onCreateList={createList}
            user={user}
            onSignOut={handleSignOut}
            onCloseDrawer={() => setDrawerOpen(false)}
            isMobileDrawer
          />
        </Offcanvas.Body>
      </Offcanvas>

      {/* Desktop & Tablet Grid */}
      <div className="min-h-dvh w-full grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr]">
        {/* Persistent Desktop Sidebar */}
        <aside className="hidden md:block border-r border-outline-variant dark:border-on-surface-variant md:sticky md:top-0 md:h-dvh md:overflow-y-auto">
          <SidebarNav
            lists={lists}
            activeListId={activeListId}
            onSelectList={setActiveListId}
            onCreateList={createList}
            user={user}
            onSignOut={handleSignOut}
          />
        </aside>

        {/* Main Task Canvas (Full-Width Stretch) */}
        <main className="w-full p-4 sm:p-6 lg:p-8 xl:px-12 min-w-0 flex flex-col justify-between gap-gutter-xl min-h-[calc(100dvh-61px)] md:min-h-dvh">
          {isLoading ? (
            <p className="mx-auto my-gutter-xl font-body text-body-md text-on-surface-variant dark:text-outline-variant">
              Loading your synced lists...
            </p>
          ) : loadError ? (
            <section
              role="alert"
              className="max-w-lg mx-auto my-gutter-xl rounded-lg border border-error/40 bg-error-container/40 p-gutter-xl text-center"
            >
              <p className="font-body text-body-md text-on-surface dark:text-surface">
                Could not load your lists: {loadError}
              </p>
              <button
                type="button"
                onClick={reloadLists}
                className="mt-gutter-md rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg"
              >
                Try again
              </button>
            </section>
          ) : !activeList ? (
            <div className="max-w-lg mx-auto my-gutter-xl rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-surface-variant dark:bg-primary-container/40 text-primary dark:text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  playlist_add
                </span>
              </div>
              <h1 className="font-headline text-headline-md text-on-surface dark:text-surface">
                No lists yet
              </h1>
              <p className="font-body text-body-md text-on-surface-variant dark:text-outline-variant">
                Create your first list to start organizing tasks and due dates.
              </p>
              <form
                onSubmit={handleCreateFirstList}
                className="w-full flex flex-col sm:flex-row gap-gutter-sm mt-gutter-xs"
              >
                <input
                  type="text"
                  value={emptyListName}
                  onChange={(e) => setEmptyListName(e.target.value)}
                  placeholder="e.g., Sprint 1 Launch"
                  aria-label="New list name"
                  className="flex-1 rounded-lg bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant px-gutter-md py-gutter-sm min-h-[44px] text-body-md text-on-surface dark:text-surface focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] font-label text-label-lg hover:bg-primary-container shrink-0"
                >
                  Create list
                </button>
              </form>
            </div>
          ) : (
            <div className="w-full flex flex-col gap-gutter-lg">
              <ListHeader
                list={activeList}
                openCount={openItems.length}
                onRenameList={renameList}
                onOpenDelete={() => setShowDeleteModal(true)}
              />

              <AddItemForm onAddItem={(payload) => addItem(activeList.id, payload)} />

              <FilterBar
                filter={filter}
                onChangeFilter={setFilter}
                doneCount={doneItems.length}
                onClearCompleted={() => clearCompleted(activeList.id)}
              />

              {filter !== 'done' && (
                <TaskSection
                  title="Open items · Drag to reorder"
                  countLabel={`${openItems.length} remaining`}
                  items={openItems}
                  emptyMessage="All items completed. Add a new one above."
                  onToggle={(itemId) => toggleItem(activeList.id, itemId)}
                  onEdit={(itemId, patch) => editItem(activeList.id, itemId, patch)}
                  onDelete={(itemId) => deleteItem(activeList.id, itemId)}
                  onReorder={(orderedIds) => reorderOpenItems(activeList.id, orderedIds)}
                />
              )}

              {filter !== 'open' && (
                <TaskSection
                  title="Completed"
                  countLabel={`${doneItems.length} done`}
                  items={doneItems}
                  isDoneSection
                  emptyMessage="No completed items yet."
                  onToggle={(itemId) => toggleItem(activeList.id, itemId)}
                  onEdit={(itemId, patch) => editItem(activeList.id, itemId, patch)}
                  onDelete={(itemId) => deleteItem(activeList.id, itemId)}
                />
              )}
            </div>
          )}

          <Footer padded={false} />
        </main>
      </div>

      {/* Modals */}
      <DeleteListModal
        show={showDeleteModal}
        list={activeList}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDeleteList}
      />

      {/* Feedback Toast */}
      <ToastFeedback toast={toastMessage} onClose={dismissToast} />
    </div>
  );
}

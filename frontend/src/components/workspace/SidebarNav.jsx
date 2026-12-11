import { useEffect, useRef, useState } from 'react';
import BrandLogo from '../common/BrandLogo';
import ThemeToggle from '../common/ThemeToggle';

export default function SidebarNav({
  lists,
  activeListId,
  onSelectList,
  onCreateList,
  user,
  onSignOut,
  onCloseDrawer,
  isMobileDrawer = false,
}) {
  const [showNewForm, setShowNewForm] = useState(false);
  const [newListName, setNewListName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (showNewForm) {
      inputRef.current?.focus();
    }
  }, [showNewForm]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const created = await onCreateList(trimmed);
    if (created === false) return;
    setNewListName('');
    setShowNewForm(false);
    onCloseDrawer?.();
  };

  const handleSelect = (listId) => {
    onSelectList(listId);
    onCloseDrawer?.();
  };

  return (
    <div className="h-full flex flex-col justify-between gap-gutter-lg p-gutter-lg bg-surface-container-low dark:bg-on-surface">
      <div className="flex flex-col gap-gutter-lg min-h-0">
        {/* Brand Mark & Dark Mode / Close */}
        <div className="flex items-center justify-between gap-gutter-sm">
          <BrandLogo size="sm" to="/" />
          <div className="flex items-center gap-gutter-xs">
            <ThemeToggle variant="ghost" size="sm" />
            {isMobileDrawer && (
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close lists menu"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/40"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Create New List Action */}
        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          aria-expanded={showNewForm}
          className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[42px] font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>New list</span>
        </button>

        {/* Inline New List Input */}
        {showNewForm && (
          <form
            onSubmit={handleCreateSubmit}
            className="flex flex-col gap-gutter-xs p-gutter-sm rounded bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant"
          >
            <input
              ref={inputRef}
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="List name..."
              aria-label="New list name"
              className="w-full rounded bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface dark:text-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <div className="flex items-center justify-end gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setShowNewForm(false);
                  setNewListName('');
                }}
                className="rounded-full px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/30"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-primary text-on-primary px-gutter-sm py-gutter-xs font-label text-label-md hover:bg-primary-container"
              >
                Create
              </button>
            </div>
          </form>
        )}

        {/* Lists Navigation */}
        <nav aria-label="Your lists" className="flex flex-col gap-gutter-xs overflow-y-auto pr-0.5">
          <div className="px-gutter-sm mb-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-outline-variant">
              Your lists
            </span>
          </div>

          {lists.length === 0 ? (
            <p className="px-gutter-sm py-gutter-sm font-body text-body-md text-on-surface-variant dark:text-outline-variant">
              No lists yet. Create one above.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-xs">
              {lists.map((list) => {
                const openCount = list.items.filter((i) => !i.done).length;
                const isActive = list.id === activeListId;
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => handleSelect(list.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm min-h-[42px] rounded-full text-left transition-colors duration-state-change ease-state-change ${
                      isActive
                        ? 'bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant shadow-xs'
                        : 'text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/30 hover:text-on-surface dark:hover:text-surface'
                    }`}
                  >
                    <span className="font-label text-label-lg truncate">{list.name}</span>
                    <span
                      className={`rounded-full px-gutter-sm py-0.5 font-label text-label-md tabular-nums shrink-0 ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-highest dark:bg-[#2a302d] text-on-surface-variant dark:text-outline-variant'
                      }`}
                    >
                      {openCount}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      {/* User Account & Log Out */}
      <div className="pt-gutter-md border-t border-outline-variant dark:border-on-surface-variant flex flex-col gap-gutter-sm shrink-0">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-9 h-9 rounded-full bg-surface-variant dark:bg-primary-container/40 text-on-surface-variant dark:text-on-primary-container flex items-center justify-center shrink-0">
            <span className="font-label text-label-md">{user?.initials || 'TM'}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-on-surface dark:text-surface truncate">
              {user?.name || 'User'}
            </span>
            <span className="font-body text-label-md text-on-surface-variant dark:text-outline-variant truncate">
              {user?.email}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          aria-label="Log out of your account"
          className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant px-gutter-md py-2 min-h-[40px] font-label text-label-lg text-on-surface dark:text-surface hover:bg-error-container/70 hover:text-on-error-container hover:border-error/30 dark:hover:bg-error-container/20 dark:hover:text-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-error transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            logout
          </span>
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

export default function ListHeader({
  list,
  openCount,
  onRenameList,
  onOpenShare,
  onOpenDelete,
}) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftName, setDraftName] = useState(list.name);
  const inputRef = useRef(null);

  useEffect(() => {
    setIsRenaming(false);
    setDraftName(list.name);
  }, [list.id, list.name]);

  useEffect(() => {
    if (isRenaming) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isRenaming]);

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    if (trimmed !== list.name) {
      await onRenameList(list.id, trimmed);
    }
    setIsRenaming(false);
  };

  const sharedOthersCount = Math.max(0, (list.collaborators?.length || 1) - 1);

  return (
    <header className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant dark:border-on-surface-variant">
      <div className="flex flex-wrap items-center gap-gutter-sm min-w-0 flex-1">
        {isRenaming ? (
          <form onSubmit={handleRenameSubmit} className="flex flex-wrap items-center gap-gutter-xs w-full sm:w-auto">
            <input
              ref={inputRef}
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setDraftName(list.name);
                  setIsRenaming(false);
                }
              }}
              aria-label="Rename active list"
              className="rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-primary px-gutter-md py-1.5 min-h-[40px] font-display text-title-lg text-on-surface dark:text-surface focus:outline-none focus:ring-1 focus:ring-primary w-full sm:w-64"
            />
            <button
              type="submit"
              className="rounded-full bg-primary text-on-primary px-gutter-md py-1.5 min-h-[36px] font-label text-label-md hover:bg-primary-container"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftName(list.name);
                setIsRenaming(false);
              }}
              className="rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-md py-1.5 min-h-[36px] font-label text-label-md hover:bg-surface-container-low"
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface dark:text-surface break-words">
              {list.name}
            </h1>
            <span className="rounded-full bg-surface-variant dark:bg-primary-container/40 text-on-surface-variant dark:text-on-primary-container px-gutter-md py-gutter-xs font-label text-label-md tabular-nums shrink-0">
              {openCount} open
            </span>
            {sharedOthersCount > 0 && (
              <span className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-container dark:bg-[#202422] text-on-surface-variant dark:text-outline-variant px-gutter-sm py-gutter-xs font-label text-label-md shrink-0">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  group
                </span>
                <span>Shared with {sharedOthersCount}</span>
              </span>
            )}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
        <button
          type="button"
          onClick={onOpenShare}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-3 sm:px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-md sm:text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            person_add
          </span>
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={() => setIsRenaming(true)}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-3 sm:px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-md sm:text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            edit
          </span>
          <span>Rename</span>
        </button>

        <button
          type="button"
          onClick={onOpenDelete}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-surface-container-lowest dark:bg-[#202422] text-error border border-outline-variant dark:border-on-surface-variant px-3 sm:px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-md sm:text-label-lg hover:bg-error-container dark:hover:bg-error-container/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-error transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            delete
          </span>
          <span>Delete list</span>
        </button>
      </div>
    </header>
  );
}

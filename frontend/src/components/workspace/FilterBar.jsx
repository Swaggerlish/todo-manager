const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'done', label: 'Done' },
];

export default function FilterBar({ filter, onChangeFilter, doneCount, onClearCompleted }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
      <div
        className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container-low dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant"
        role="group"
        aria-label="Filter items"
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onChangeFilter(f.id)}
              aria-pressed={active}
              className={`rounded-full px-gutter-md py-gutter-xs min-h-[32px] font-label text-label-md transition-colors duration-state-change ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-surface'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onClearCompleted}
        disabled={doneCount === 0}
        className="inline-flex items-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs min-h-[36px] font-label text-label-md text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/30 hover:text-error disabled:opacity-40 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          cleaning_services
        </span>
        <span>Clear completed</span>
      </button>
    </div>
  );
}

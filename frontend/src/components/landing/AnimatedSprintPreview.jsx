import { useEffect, useState } from 'react';

const INITIAL_PREVIEW_ITEMS = [
  {
    id: 'p1',
    text: 'Finalize product launch checklist',
    done: false,
    badge: 'Overdue',
    tone: 'error',
  },
  {
    id: 'p2',
    text: 'Send release notes to teammates',
    done: false,
    badge: 'Due today',
    tone: 'today',
  },
  {
    id: 'p3',
    text: 'Confirm team milestone schedule',
    done: true,
    badge: 'Done',
    tone: 'done',
  },
];

const EXTRA_ITEM = {
  id: 'p4',
  text: 'Review mobile layout & keyboard focus',
  done: false,
  badge: 'Tomorrow',
  tone: 'upcoming',
};

export default function AnimatedSprintPreview() {
  const [items, setItems] = useState(INITIAL_PREVIEW_ITEMS);
  const [highlightedId, setHighlightedId] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let step = 0;
    const timer = setInterval(() => {
      step = (step + 1) % 6;

      if (step === 1) {
        setHighlightedId('p2');
      } else if (step === 2) {
        setHighlightedId(null);
        setItems((prev) =>
          prev.map((item) => (item.id === 'p2' ? { ...item, done: true } : item))
        );
      } else if (step === 3) {
        setHighlightedId('p4');
        setItems((prev) =>
          prev.some((i) => i.id === 'p4') ? prev : [EXTRA_ITEM, ...prev]
        );
      } else if (step === 4) {
        setHighlightedId('p1');
        setItems((prev) =>
          prev.map((item) => (item.id === 'p1' ? { ...item, done: true } : item))
        );
      } else if (step === 5) {
        setHighlightedId(null);
      } else {
        setHighlightedId(null);
        setItems(INITIAL_PREVIEW_ITEMS);
      }
    }, 1800);

    return () => clearInterval(timer);
  }, [isPaused]);

  const openCount = items.filter((i) => !i.done).length;

  const togglePreviewItem = (id) => {
    setIsPaused(true);
    setHighlightedId(null);
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full overflow-hidden rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant/80 dark:border-on-surface-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md card-elevated transition-all duration-surface-enter"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant dark:border-on-surface-variant">
        <div className="flex items-center gap-gutter-sm">
          <span className="font-headline text-title-lg text-on-surface dark:text-surface">
            Sprint 1 Launch
          </span>
          <span className="rounded-full bg-surface-variant dark:bg-primary-container/40 text-on-surface-variant dark:text-on-primary-container px-gutter-sm py-0.5 font-label text-label-md tabular-nums transition-all duration-state-change">
            {openCount} open
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container dark:bg-on-surface text-on-surface-variant dark:text-outline-variant px-gutter-sm py-0.5 font-label text-label-md">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPaused ? 'bg-outline' : 'bg-primary dark:bg-on-primary-container animate-pulse'
              }`}
              aria-hidden="true"
            />
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              group
            </span>
            <span>Shared</span>
          </span>
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-outline-variant dark:divide-on-surface-variant">
        {items.map((item) => {
          const isHighlighted = highlightedId === item.id;
          const badgeClass = item.done
            ? 'bg-surface-container dark:bg-on-surface text-on-surface-variant dark:text-outline-variant'
            : item.tone === 'error'
              ? 'bg-error-container text-on-error-container'
              : item.tone === 'today'
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-surface-variant dark:bg-primary-container/40 text-on-surface-variant dark:text-on-primary-container';

          const badgeText = item.done ? 'Done' : item.badge;

          return (
            <li
              key={item.id}
              className={`py-gutter-sm px-2 rounded-sm flex items-center justify-between gap-gutter-sm transition-colors duration-surface-enter ${
                isHighlighted
                  ? 'bg-surface-variant/50 dark:bg-primary-container/25'
                  : 'bg-transparent'
              }`}
            >
              <button
                type="button"
                onClick={() => togglePreviewItem(item.id)}
                className="flex items-center gap-gutter-sm min-w-0 flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded"
              >
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 transition-transform duration-state-change ${
                    item.done
                      ? 'text-primary dark:text-on-primary-container scale-105'
                      : 'text-on-surface-variant dark:text-outline-variant'
                  }`}
                  aria-hidden="true"
                >
                  {item.done ? 'check_box' : 'check_box_outline_blank'}
                </span>
                <span
                  className={`font-body text-body-md truncate transition-colors duration-state-change ${
                    item.done
                      ? 'text-on-surface-variant dark:text-outline-variant line-through'
                      : 'text-on-surface dark:text-surface'
                  }`}
                >
                  {item.text}
                </span>
              </button>

              <span
                className={`rounded-full px-gutter-sm py-0.5 font-label text-label-md tabular-nums shrink-0 transition-colors duration-state-change ${badgeClass}`}
              >
                {badgeText}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

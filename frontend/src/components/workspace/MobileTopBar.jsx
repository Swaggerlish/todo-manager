import ThemeToggle from '../common/ThemeToggle';

export default function MobileTopBar({ activeList, openCount, onOpenDrawer }) {
  return (
    <header className="md:hidden sticky top-0 z-30 w-full h-16 bg-surface/95 dark:bg-on-background/95 backdrop-blur-md border-b border-outline-variant dark:border-on-surface-variant px-4 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open lists menu"
        className="inline-flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-full py-1 pr-2 hover:bg-surface-container dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
      >
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant text-on-surface dark:text-surface shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu
          </span>
        </span>
        <span className="flex items-center gap-2 min-w-0 flex-1">
          <span className="font-headline text-[16px] leading-6 font-semibold text-on-surface dark:text-surface truncate">
            {activeList ? activeList.name : 'Todo Manager'}
          </span>
          {activeList && (
            <span className="rounded-full bg-surface-variant dark:bg-primary-container/40 text-on-surface-variant dark:text-on-primary-container px-2 py-0.5 font-label text-label-md tabular-nums shrink-0">
              {openCount}
            </span>
          )}
        </span>
      </button>

      <ThemeToggle variant="bordered" />
    </header>
  );
}

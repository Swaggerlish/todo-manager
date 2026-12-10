/**
 * Returns local ISO date string (YYYY-MM-DD) for today.
 */
export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes due status and formatted display label for a task due date.
 * @param {string} due - ISO YYYY-MM-DD string or empty string
 * @param {boolean} isDone
 * @returns {{ status: 'none' | 'done' | 'overdue' | 'today' | 'upcoming', label: string } | null}
 */
export function getDueBadgeInfo(due, isDone) {
  if (!due) return null;

  const today = getTodayIsoDate();
  const parsed = new Date(`${due}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;

  const dateLabel = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  if (isDone) {
    return { status: 'done', label: dateLabel };
  }
  if (due < today) {
    return { status: 'overdue', label: `Overdue · ${dateLabel}` };
  }
  if (due === today) {
    return { status: 'today', label: 'Due today' };
  }
  return { status: 'upcoming', label: dateLabel };
}

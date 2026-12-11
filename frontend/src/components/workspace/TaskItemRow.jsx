import { useEffect, useRef, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getDueBadgeInfo } from '../../utils/dateUtils';

function DueBadge({ due, isDone }) {
  const info = getDueBadgeInfo(due, isDone);
  if (!info) return null;

  if (info.status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-gutter-xs rounded-full bg-error-container text-on-error-container px-gutter-sm py-0.5 font-label text-label-md tabular-nums shrink-0">
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          warning
        </span>
        <span>{info.label}</span>
      </span>
    );
  }

  if (info.status === 'today') {
    return (
      <span className="inline-flex items-center gap-gutter-xs rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-0.5 font-label text-label-md tabular-nums shrink-0">
        {info.label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-container dark:bg-on-background text-on-surface-variant dark:text-outline-variant px-gutter-sm py-0.5 font-label text-label-md tabular-nums shrink-0">
      {info.label}
    </span>
  );
}

export default function TaskItemRow({ item, isDone, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(item.text);
  const [draftDue, setDraftDue] = useState(item.due || '');
  const editInputRef = useRef(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: isDone || isEditing });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) return;
    const saved = await onEdit(item.id, { text: trimmed, due: draftDue });
    if (saved === false) return;
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <li className="px-gutter-md sm:px-gutter-lg py-gutter-md bg-surface-container-low/60 dark:bg-on-background/60">
        <form onSubmit={handleSaveEdit} className="flex flex-col sm:flex-row gap-gutter-sm">
          <input
            ref={editInputRef}
            type="text"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDraftText(item.text);
                setDraftDue(item.due || '');
                setIsEditing(false);
              }
            }}
            aria-label="Edit task description"
            className="flex-1 rounded bg-surface-container-lowest dark:bg-[#202422] border border-primary px-gutter-md py-gutter-xs min-h-[40px] text-body-md text-on-surface dark:text-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-gutter-xs shrink-0">
            <input
              type="date"
              value={draftDue}
              onChange={(e) => setDraftDue(e.target.value)}
              aria-label="Edit due date"
              className="flex-1 sm:flex-initial rounded bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant px-gutter-sm py-gutter-xs min-h-[40px] text-body-md text-on-surface dark:text-surface focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-primary text-on-primary px-gutter-md py-1.5 min-h-[38px] font-label text-label-md hover:bg-primary-container"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftText(item.text);
                setDraftDue(item.due || '');
                setIsEditing(false);
              }}
              className="rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-md py-1.5 min-h-[38px] font-label text-label-md hover:bg-surface-container-low"
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-gutter-md transition-colors duration-state-change ${
        isDragging
          ? 'bg-surface-variant/60 dark:bg-primary-container/25 shadow-md z-10 relative rounded-md'
          : 'bg-transparent'
      }`}
    >
      <div className="flex items-start sm:items-center gap-gutter-sm flex-1 min-w-0">
        {!isDone && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Reorder "${item.text}"`}
            title="Drag to reorder"
            className="touch-none inline-flex items-center justify-center w-7 h-7 -ml-1 mt-0.5 sm:mt-0 rounded text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/30 cursor-grab active:cursor-grabbing shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              drag_indicator
            </span>
          </button>
        )}

        <label className="flex items-start sm:items-center gap-gutter-sm sm:gap-gutter-md flex-1 min-w-0 cursor-pointer">
          <input
            type="checkbox"
            checked={isDone}
            onChange={() => onToggle(item.id)}
            className="w-5 h-5 mt-0.5 sm:mt-0 rounded-sm border-outline dark:border-outline-variant text-primary bg-surface-container-lowest dark:bg-on-background focus:ring-primary focus:ring-offset-0 cursor-pointer shrink-0"
          />
          <span
            className={`font-body text-body-lg break-words ${
              isDone
                ? 'text-on-surface-variant dark:text-outline-variant line-through'
                : 'text-on-surface dark:text-surface'
            }`}
          >
            {item.text}
          </span>
        </label>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-gutter-xs pl-8 sm:pl-0 shrink-0">
        <div className="flex items-center">
          <DueBadge due={item.due} isDone={isDone} />
        </div>

        <div className="flex items-center gap-1 ml-auto sm:ml-0">
          <button
            type="button"
            onClick={() => {
              setDraftText(item.text);
              setDraftDue(item.due || '');
              setIsEditing(true);
            }}
            aria-label={`Edit "${item.text}"`}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/30 hover:text-on-surface dark:hover:text-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              edit
            </span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Delete "${item.text}"`}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-error-container dark:hover:bg-error-container/20 hover:text-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-error transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              delete
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}

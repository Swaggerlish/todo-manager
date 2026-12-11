import { useState } from 'react';

export default function AddItemForm({ onAddItem }) {
  const [text, setText] = useState('');
  const [due, setDue] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    const saved = await onAddItem({ text: trimmed, due });
    if (saved === false) return;
    setText('');
    setDue('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
    >
      <div className="relative flex-1 min-w-0">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add an item to this list..."
          aria-label="New to-do item"
          className="w-full rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant px-gutter-md py-gutter-sm min-h-[44px] text-body-lg text-on-surface dark:text-surface placeholder:text-on-surface-variant dark:placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0 min-w-0">
        <input
          type="date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          aria-label="Due date"
          className="min-w-0 flex-1 sm:flex-initial rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant dark:border-on-surface-variant px-3 sm:px-gutter-md py-gutter-sm min-h-[44px] text-body-md text-on-surface dark:text-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        />

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-md sm:px-gutter-lg py-gutter-sm min-h-[44px] font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Add item</span>
        </button>
      </div>
    </form>
  );
}

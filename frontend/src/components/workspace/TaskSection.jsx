import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import TaskItemRow from './TaskItemRow';

export default function TaskSection({
  title,
  countLabel,
  items,
  isDoneSection = false,
  emptyMessage,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !onReorder) return;
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      const reordered = arrayMove(items, oldIndex, newIndex);
      onReorder(reordered.map((item) => item.id));
    }
  };

  const listMarkup = (
    <ul className="divide-y divide-outline-variant dark:divide-on-surface-variant">
      {items.length > 0 ? (
        items.map((item) => (
          <TaskItemRow
            key={item.id}
            item={item}
            isDone={isDoneSection}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      ) : (
        <li className="px-gutter-lg py-gutter-lg text-center font-body text-body-md text-on-surface-variant dark:text-outline-variant">
          {emptyMessage}
        </li>
      )}
    </ul>
  );

  return (
    <section
      aria-label={title}
      className={`rounded-lg border border-outline-variant/80 dark:border-on-surface-variant overflow-hidden ${
        isDoneSection
          ? 'bg-surface-container-low dark:bg-[#1d211f]'
          : 'bg-surface-container-lowest dark:bg-[#202422] card-elevated'
      }`}
    >
      <div
        className={`px-gutter-md sm:px-gutter-lg py-gutter-sm border-b border-outline-variant/80 dark:border-on-surface-variant flex items-center justify-between gap-gutter-sm ${
          isDoneSection
            ? ''
            : 'bg-surface-container-low/80 dark:bg-[#262b28]'
        }`}
      >
        <h2
          className={`font-title text-label-lg ${
            isDoneSection
              ? 'text-on-surface-variant dark:text-outline-variant'
              : 'text-on-surface dark:text-surface'
          }`}
        >
          {title}
        </h2>
        <span className="font-label text-label-md text-on-surface-variant dark:text-outline-variant tabular-nums shrink-0">
          {countLabel}
        </span>
      </div>

      {isDoneSection ? (
        listMarkup
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            {listMarkup}
          </SortableContext>
        </DndContext>
      )}
    </section>
  );
}

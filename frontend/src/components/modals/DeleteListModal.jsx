import Modal from 'react-bootstrap/Modal';

export default function DeleteListModal({ show, list, onCancel, onConfirm }) {
  if (!list) return null;

  const totalCount = list.items.length;
  const openCount = list.items.filter((i) => !i.done).length;
  const doneCount = totalCount - openCount;

  return (
    <Modal
      show={show}
      onHide={onCancel}
      centered
      dialogClassName="stitch-modal max-w-md mx-2 sm:mx-auto"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-body"
    >
      <div role="alertdialog" aria-labelledby="delete-modal-title" aria-describedby="delete-modal-body" className="p-gutter-lg">
        <header className="flex items-start gap-gutter-md mb-gutter-sm">
          <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              warning
            </span>
          </div>
          <div className="min-w-0">
            <h2
              id="delete-modal-title"
              className="font-headline text-title-lg text-on-surface dark:text-surface break-words"
            >
              Delete &ldquo;{list.name}&rdquo;?
            </h2>
            <p
              id="delete-modal-body"
              className="font-body text-body-md text-[#424B45] dark:text-[#BFC8C1] mt-gutter-xs"
            >
              This will permanently remove the list and all {totalCount}{' '}
              {totalCount === 1 ? 'item' : 'items'} inside it ({openCount} open, {doneCount}{' '}
              completed). This action cannot be undone.
            </p>
          </div>
        </header>

        <footer className="mt-gutter-lg flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-full bg-surface-container-lowest dark:bg-on-background text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-lg py-gutter-sm min-h-[42px] font-label text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center rounded-full bg-error text-on-error px-gutter-lg py-gutter-sm min-h-[42px] font-label text-label-lg hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-error transition-opacity duration-state-change ease-state-change"
          >
            Delete list
          </button>
        </footer>
      </div>
    </Modal>
  );
}

import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';

export default function ShareListModal({
  show,
  list,
  onClose,
  onInvite,
  onChangeRole,
  onRemove,
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('edit');
  const [error, setError] = useState('');

  if (!list) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await onInvite(list.id, { email, role });
      setEmail('');
    } catch (err) {
      setError(err.message || 'Unable to send invite.');
    }
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      scrollable
      dialogClassName="stitch-modal max-w-lg mx-2 sm:mx-auto"
      aria-labelledby="share-modal-title"
      aria-describedby="share-modal-desc"
    >
      <div className="p-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div className="min-w-0">
            <h2
              id="share-modal-title"
              className="font-headline text-title-lg text-on-surface dark:text-surface break-words"
            >
              Share &ldquo;{list.name}&rdquo;
            </h2>
            <p
              id="share-modal-desc"
              className="font-body text-body-md text-[#424B45] dark:text-[#BFC8C1] mt-gutter-xs"
            >
              Invite teammates by email to view or edit tasks in this list.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/30 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded bg-error-container text-on-error-container px-gutter-md py-gutter-xs mb-gutter-md flex items-center gap-gutter-sm font-body text-body-md"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        {/* Invite Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm mb-gutter-lg">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@university.edu"
            aria-label="Collaborator email address"
            required
            className="flex-1 min-w-0 rounded bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant px-gutter-md py-gutter-sm min-h-[42px] text-body-md text-on-surface dark:text-surface placeholder:text-on-surface-variant dark:placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />

          <div className="flex items-center gap-gutter-sm shrink-0">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              aria-label="Permission level"
              className="flex-1 sm:flex-initial rounded bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant px-gutter-md py-gutter-sm min-h-[42px] text-body-md text-on-surface dark:text-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="edit">Can edit</option>
              <option value="view">Can view</option>
            </select>

            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[42px] font-label text-label-lg hover:bg-primary-container shrink-0"
            >
              Send invite
            </button>
          </div>
        </form>

        {/* Collaborators List */}
        <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
          <span className="font-label text-label-md text-on-surface-variant dark:text-outline-variant">
            People with access
          </span>

          {(list.collaborators || []).map((collab) => {
            const isOwner = collab.role === 'owner';
            return (
              <div
                key={collab.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-gutter-sm py-gutter-xs"
              >
                <div className="flex items-center gap-gutter-sm min-w-0 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isOwner
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-variant dark:bg-primary-container/40 text-on-surface-variant dark:text-on-primary-container'
                    }`}
                  >
                    <span className="font-label text-label-md">{collab.initials}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-lg text-on-surface dark:text-surface truncate">
                      {collab.name}
                      {isOwner ? ' (You)' : ''}
                    </span>
                    <span className="font-body text-label-md text-on-surface-variant dark:text-outline-variant truncate">
                      {collab.email}
                    </span>
                  </div>
                </div>

                {isOwner ? (
                  <span className="font-label text-label-md text-on-surface-variant dark:text-outline-variant shrink-0">
                    Owner
                  </span>
                ) : (
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <select
                      aria-label={`Permission for ${collab.name}`}
                      value={collab.role}
                      onChange={(e) => onChangeRole(list.id, collab.id, e.target.value)}
                      className="rounded-full bg-surface-container dark:bg-on-background border border-outline-variant dark:border-on-surface-variant px-gutter-sm py-1 font-label text-label-md text-on-surface-variant dark:text-surface focus:border-primary focus:outline-none"
                    >
                      <option value="edit">Can edit</option>
                      <option value="view">Can view</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onRemove(list.id, collab.id)}
                      aria-label={`Remove ${collab.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-error-container dark:hover:bg-error-container/20 hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        person_remove
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <footer className="flex items-center justify-end pt-gutter-md border-t border-outline-variant dark:border-on-surface-variant">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full bg-surface-container-lowest dark:bg-on-background text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-lg py-gutter-sm min-h-[40px] font-label text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30"
          >
            Done
          </button>
        </footer>
      </div>
    </Modal>
  );
}

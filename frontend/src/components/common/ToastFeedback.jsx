import Toast from 'react-bootstrap/Toast';
import ToastContainer from 'react-bootstrap/ToastContainer';

export default function ToastFeedback({ toast, onClose }) {
  if (!toast) return null;
  const isError = toast.variant === 'error';

  return (
    <ToastContainer
      position="bottom-end"
      className="p-gutter-md position-fixed z-[1060]"
    >
      <Toast
        show
        onClose={onClose}
        role={isError ? 'alert' : 'status'}
        delay={2600}
        autohide
        className="rounded-md border border-outline-variant dark:border-on-surface-variant bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface shadow-lg"
      >
        <Toast.Body className="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm font-label text-label-lg">
          <span className="flex items-center gap-gutter-sm">
            <span
              className={`material-symbols-outlined text-[18px] ${
                isError ? 'text-error' : 'text-primary dark:text-on-primary-container'
              }`}
              aria-hidden="true"
            >
              {isError ? 'error' : 'check_circle'}
            </span>
            <span>{toast.text}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              close
            </span>
          </button>
        </Toast.Body>
      </Toast>
    </ToastContainer>
  );
}

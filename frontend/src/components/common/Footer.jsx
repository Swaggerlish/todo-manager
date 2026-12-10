export default function Footer({ padded = true }) {
  return (
    <footer className="w-full border-t border-outline-variant dark:border-on-surface-variant">
      <div
        className={`w-full ${
          padded ? 'px-4 sm:px-6 lg:px-10 xl:px-14 py-gutter-lg' : 'py-gutter-md'
        } flex flex-col sm:flex-row flex-wrap items-center justify-between gap-gutter-sm text-center sm:text-left text-on-surface-variant dark:text-outline-variant`}
      >
        <span className="font-label text-label-md">Powered by Team Ultimate</span>
        <span className="font-label text-label-md">
          &copy; 2026 Todo Manager · All rights reserved
        </span>
      </div>
    </footer>
  );
}

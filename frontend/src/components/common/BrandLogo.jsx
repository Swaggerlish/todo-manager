import { Link } from 'react-router-dom';

export default function BrandLogo({ size = 'md', to = '/' }) {
  const iconBoxClasses =
    size === 'sm'
      ? 'w-8 h-8 text-[18px]'
      : 'w-8 h-8 sm:w-9 sm:h-9 text-[18px] sm:text-[20px]';

  const textClasses =
    size === 'sm'
      ? 'text-[16px] leading-6'
      : 'text-[16px] sm:text-title-lg';

  const content = (
    <span className="inline-flex items-center gap-2 sm:gap-gutter-sm min-w-0">
      <span
        className={`${iconBoxClasses} rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-xs`}
      >
        <span className="material-symbols-outlined text-[inherit]" aria-hidden="true">
          check_circle
        </span>
      </span>
      <span
        className={`font-headline ${textClasses} font-semibold tracking-tight text-on-surface dark:text-surface whitespace-nowrap`}
      >
        Todo{' '}
        <span className="font-body font-medium text-primary dark:text-on-primary-container">
          Manager
        </span>
      </span>
    </span>
  );

  if (!to) return content;

  return (
    <Link
      to={to}
      className="inline-flex items-center shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-md"
    >
      {content}
    </Link>
  );
}

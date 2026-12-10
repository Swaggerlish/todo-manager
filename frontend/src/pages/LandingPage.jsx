import { useState } from 'react';
import { Link } from 'react-router-dom';
import workspaceShowcase from '../assets/workspace-showcase.svg';
import BrandLogo from '../components/common/BrandLogo';
import Footer from '../components/common/Footer';
import ThemeToggle from '../components/common/ThemeToggle';
import AnimatedSprintPreview from '../components/landing/AnimatedSprintPreview';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh w-full overflow-x-clip flex flex-col justify-between bg-surface dark:bg-on-background light-ambient-bg text-on-surface dark:text-surface transition-colors duration-state-change">
      {/* Full-Width Top Navigation */}
      <header className="w-full h-16 sm:h-[72px] border-b border-outline-variant dark:border-on-surface-variant bg-surface/95 dark:bg-on-background/95 backdrop-blur-md sticky top-0 z-30">
        <div className="w-full h-full px-4 sm:px-6 lg:px-10 xl:px-14 flex items-center justify-between gap-3">
          <BrandLogo />

          {/* Desktop & Tablet Navigation */}
          <nav aria-label="Primary" className="hidden sm:flex items-center gap-2.5">
            <ThemeToggle variant="bordered" size="lg" />
            {isAuthenticated ? (
              <Link
                to="/workspace"
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 h-10 font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change whitespace-nowrap"
              >
                Open workspace
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=signin"
                  className="inline-flex items-center justify-center rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-5 h-10 font-label text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change whitespace-nowrap"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth?mode=signup"
                  className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 h-10 font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change whitespace-nowrap"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="flex sm:hidden items-center gap-2 shrink-0">
            <ThemeToggle variant="bordered" />
            {isAuthenticated ? (
              <Link
                to="/workspace"
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-3.5 h-9 font-label text-label-md hover:bg-primary-container whitespace-nowrap"
              >
                Workspace
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline-variant dark:border-on-surface-variant bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {mobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Slide-Down Menu */}
        {!isAuthenticated && mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="sm:hidden w-full border-b border-outline-variant dark:border-on-surface-variant bg-surface dark:bg-on-background px-4 py-3 flex flex-col gap-2 shadow-md"
          >
            <Link
              to="/auth?mode=signin"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-4 h-11 font-label text-label-lg hover:bg-surface-container-low"
            >
              Sign in
            </Link>
            <Link
              to="/auth?mode=signup"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-4 h-11 font-label text-label-lg hover:bg-primary-container"
            >
              Create account
            </Link>
          </nav>
        )}
      </header>

      {/* Full-Width Hero & Animated Preview */}
      <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-10 xl:px-14 py-gutter-lg sm:py-gutter-xl md:py-section flex flex-col justify-center gap-gutter-xl md:gap-section">
        <section className="w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          {/* Hero Copy */}
          <div className="lg:col-span-6 xl:col-span-7 min-w-0 flex flex-col gap-gutter-md sm:gap-gutter-lg">
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-gradient-to-r from-surface-container-lowest to-surface-variant/65 dark:from-[#202422] dark:to-primary-container/35 border border-primary/20 dark:border-on-primary-container/25 pl-1.5 pr-3.5 py-1 shadow-[0_2px_10px_rgba(0,69,38,0.06)]">
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-on-primary shrink-0"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[12px]">lock</span>
              </span>
              <span className="font-label text-label-md tracking-[0.02em] text-primary dark:text-on-primary-container whitespace-nowrap">
                Private &amp; synced
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface dark:text-surface text-balance max-w-2xl">
              Keep your lists clear, your deadlines visible,{' '}
              <span className="text-primary dark:text-on-primary-container">
                and your team in sync.
              </span>
            </h1>

            <p className="font-body text-body-lg text-[#38423C] dark:text-[#C5CEC7] text-pretty max-w-xl pl-4 border-l-2 border-primary/35 dark:border-on-primary-container/40">
              Organize personal tasks and shared project checklists in one calm, focused
              workspace—with due dates, drag-and-drop ordering, status filters, and dark mode.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm">
              <Link
                to={isAuthenticated ? '/workspace' : '/auth?mode=signup'}
                className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm min-h-[44px] font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change"
              >
                <span>{isAuthenticated ? 'Go to your lists' : 'Get started free'}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/auth?mode=signin"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-surface-container-lowest dark:bg-[#202422] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-xl py-gutter-sm min-h-[44px] font-label text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
                >
                  <span>Sign in to your account</span>
                </Link>
              )}
            </div>
          </div>

          {/* Animated Product Preview Card */}
          <div className="lg:col-span-6 xl:col-span-5 min-w-0">
            <AnimatedSprintPreview />
          </div>
        </section>

        {/* Dedicated Showcase Image Section */}
        <section aria-label="Workspace visual preview" className="w-full">
          <div className="w-full overflow-hidden rounded-xl bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant/80 dark:border-on-surface-variant p-2 sm:p-3 card-elevated">
            <img
              src={workspaceShowcase}
              alt="Todo Manager workspace synced across desktop browser and mobile phone"
              loading="lazy"
              decoding="async"
              className="w-full aspect-[16/10] sm:aspect-[16/9] max-h-[520px] object-cover rounded-lg block dark:brightness-95"
            />
          </div>
        </section>

        {/* Full-Width Core Capabilities */}
        <section aria-label="Key capabilities" className="w-full flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1 max-w-xl">
            <span className="font-label text-label-sm uppercase tracking-[0.08em] text-primary dark:text-on-primary-container">
              Core Workflow
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface dark:text-surface">
              Everything you need, nothing in the way.
            </h2>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-gutter-md sm:gap-gutter-lg">
            <article className="rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant/80 dark:border-on-surface-variant p-gutter-lg card-elevated flex flex-col gap-gutter-sm hover:border-primary/40 dark:hover:border-on-primary-container/40 hover:-translate-y-0.5 transition-all duration-state-change">
              <div className="w-10 h-10 rounded-md bg-primary/10 dark:bg-primary-container/40 border border-primary/15 dark:border-transparent text-primary dark:text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  cloud_done
                </span>
              </div>
              <h3 className="font-title text-title-lg text-on-surface dark:text-surface mt-1">
                Saved across devices
              </h3>
              <p className="font-body text-body-md text-[#424B45] dark:text-[#BFC8C1]">
                Log in from any phone or desktop browser and pick up right where you left off.
              </p>
            </article>

            <article className="rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant/80 dark:border-on-surface-variant p-gutter-lg card-elevated flex flex-col gap-gutter-sm hover:border-primary/40 dark:hover:border-on-primary-container/40 hover:-translate-y-0.5 transition-all duration-state-change">
              <div className="w-10 h-10 rounded-md bg-primary/10 dark:bg-primary-container/40 border border-primary/15 dark:border-transparent text-primary dark:text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  event_upcoming
                </span>
              </div>
              <h3 className="font-title text-title-lg text-on-surface dark:text-surface mt-1">
                Due dates &amp; filters
              </h3>
              <p className="font-body text-body-md text-[#424B45] dark:text-[#BFC8C1]">
                Spot overdue tasks immediately, reorder open items by drag and drop, and filter by
                status.
              </p>
            </article>

            <article className="rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant/80 dark:border-on-surface-variant p-gutter-lg card-elevated flex flex-col gap-gutter-sm hover:border-primary/40 dark:hover:border-on-primary-container/40 hover:-translate-y-0.5 transition-all duration-state-change">
              <div className="w-10 h-10 rounded-md bg-primary/10 dark:bg-primary-container/40 border border-primary/15 dark:border-transparent text-primary dark:text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  group
                </span>
              </div>
              <h3 className="font-title text-title-lg text-on-surface dark:text-surface mt-1">
                Share with teammates
              </h3>
              <p className="font-body text-body-md text-[#424B45] dark:text-[#BFC8C1]">
                Invite collaborators by email with edit or view access while keeping private lists
                isolated.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* Full-Width Footer */}
      <Footer />
    </div>
  );
}

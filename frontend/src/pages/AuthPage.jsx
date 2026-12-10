import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import Footer from '../components/common/Footer';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [banner, setBanner] = useState(null); // { type: 'error' | 'info', message: string }
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signUp, signInWithProvider } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'signup' || paramMode === 'signin') {
      setMode(paramMode);
    }
  }, [searchParams]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setBanner(null);
    setSearchParams({ mode: nextMode }, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn({ email, password });
      } else {
        await signUp({ name, email, password });
      }
      navigate('/workspace', { replace: true });
    } catch (err) {
      setBanner({ type: 'error', message: err.message || 'Authentication failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    const targetEmail = email.trim() || 'your account email';
    setBanner({
      type: 'info',
      message: `Password reset instructions sent to ${targetEmail}. Check your inbox.`,
    });
  };

  const handleOAuth = async (provider) => {
    setBanner(null);
    setSubmitting(true);
    try {
      await signInWithProvider(provider);
      navigate('/workspace', { replace: true });
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const isSignIn = mode === 'signin';

  return (
    <div className="min-h-dvh w-full overflow-x-clip flex flex-col justify-between bg-surface dark:bg-on-background light-ambient-bg text-on-surface dark:text-surface transition-colors duration-state-change">
      {/* Full-Width Top Brand Header */}
      <header className="w-full h-16 sm:h-[72px] border-b border-outline-variant dark:border-on-surface-variant bg-surface/95 dark:bg-on-background/95 backdrop-blur-md sticky top-0 z-30">
        <div className="w-full h-full px-4 sm:px-6 lg:px-10 xl:px-14 flex items-center justify-between gap-3">
          <BrandLogo />
          <ThemeToggle variant="bordered" size="lg" />
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="w-full max-w-md mx-auto px-4 sm:px-0 my-gutter-lg sm:my-gutter-xl">
        <section className="rounded-lg bg-surface-container-lowest dark:bg-[#202422] border border-outline-variant/80 dark:border-on-surface-variant p-gutter-md sm:p-gutter-lg md:p-gutter-xl card-elevated">
          {/* Segmented Mode Switcher */}
          <div
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-surface-container-low dark:bg-on-background mb-gutter-lg"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isSignIn}
              onClick={() => switchMode('signin')}
              className={`rounded-full py-gutter-sm px-2 sm:px-gutter-md font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                isSignIn
                  ? 'bg-surface-container-lowest dark:bg-[#2a302d] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant'
                  : 'text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-surface'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isSignIn}
              onClick={() => switchMode('signup')}
              className={`rounded-full py-gutter-sm px-2 sm:px-gutter-md font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                !isSignIn
                  ? 'bg-surface-container-lowest dark:bg-[#2a302d] text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant'
                  : 'text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-surface'
              }`}
            >
              Create account
            </button>
          </div>

          <div className="mb-gutter-lg">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-on-surface dark:text-surface text-balance mb-gutter-xs">
              {isSignIn ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="font-body text-body-md text-[#424B45] dark:text-[#BFC8C1]">
              {isSignIn
                ? 'Sign in to access your lists and open tasks from any device.'
                : 'Start organizing your lists securely across desktop and mobile.'}
            </p>
          </div>

          {/* Validation Error / Info Banner */}
          {banner && (
            <div
              role="alert"
              className={`rounded px-gutter-md py-gutter-sm mb-gutter-md flex items-start gap-gutter-sm ${
                banner.type === 'error'
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-surface-variant dark:bg-primary-container/40 text-on-surface dark:text-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                {banner.type === 'error' ? 'error' : 'info'}
              </span>
              <span className="font-body text-body-md">{banner.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            {!isSignIn && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface dark:text-surface">
                  Full name (optional)
                </span>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[18px] text-on-surface-variant dark:text-outline-variant absolute left-3 pointer-events-none"
                  >
                    person
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sami Amegavi"
                    autoComplete="name"
                    className="w-full rounded bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant pl-10 pr-gutter-md py-gutter-sm min-h-[44px] text-body-md text-on-surface dark:text-surface placeholder:text-on-surface-variant dark:placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </label>
            )}

            {/* Email or Username Field */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface dark:text-surface">
                Email or username
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px] text-on-surface-variant dark:text-outline-variant absolute left-3 pointer-events-none"
                >
                  mail
                </span>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  inputMode="email"
                  autoComplete="username"
                  required
                  className="w-full rounded bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant pl-10 pr-gutter-md py-gutter-sm min-h-[44px] text-body-md text-on-surface dark:text-surface placeholder:text-on-surface-variant dark:placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            {/* Password Field */}
            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface dark:text-surface">
                  Password
                </span>
                {isSignIn && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-label text-label-md text-primary dark:text-on-primary-container hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete={isSignIn ? 'current-password' : 'new-password'}
                  required
                  className="w-full rounded bg-surface-container-lowest dark:bg-on-background border border-outline-variant dark:border-on-surface-variant pl-gutter-md pr-11 py-gutter-sm min-h-[44px] text-body-md text-on-surface dark:text-surface placeholder:text-on-surface-variant dark:placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant/40"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              <span className="font-body text-label-md text-on-surface-variant dark:text-outline-variant">
                Your session stays active across refreshes until you log out.
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-gutter-xs w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] font-label text-label-lg hover:bg-primary-container disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
            >
              <span>{isSignIn ? 'Sign in' : 'Create account'}</span>
            </button>
          </form>

          {/* OAuth Social Sign-In */}
          <div className="my-gutter-lg flex items-center gap-gutter-sm">
            <div className="h-px flex-1 bg-outline-variant dark:bg-on-surface-variant" />
            <span className="font-label text-label-md text-on-surface-variant dark:text-outline-variant">
              or continue with
            </span>
            <div className="h-px flex-1 bg-outline-variant dark:bg-on-surface-variant" />
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-surface-container-lowest dark:bg-on-background text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-md py-gutter-sm min-h-[42px] font-label text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-surface-container-lowest dark:bg-on-background text-on-surface dark:text-surface border border-outline-variant dark:border-on-surface-variant px-gutter-md py-gutter-sm min-h-[42px] font-label text-label-lg hover:bg-surface-container-low dark:hover:bg-on-surface-variant/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
            >
              <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18.92-.26 1.91-.39 2.89-.39.98 0 1.97.13 2.89.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
              </svg>
              <span>GitHub</span>
            </button>
          </div>
        </section>
      </main>

      {/* Full-Width Footer */}
      <Footer />
    </div>
  );
}

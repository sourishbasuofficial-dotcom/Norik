import React, { useState } from 'react';
import { ArrowRight, BookOpen, Moon, Sun } from 'lucide-react';
import { DEMO_USER } from '../data/seedData';
import { ThemeMode, UserProfile } from '../types/norik';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticate: (user: UserProfile) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  theme,
  onToggleTheme,
  onAuthenticate,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(DEMO_USER.email);
  const [password, setPassword] = useState('norik-demo-pass');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid engineering email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your display name to create a workspace.');
      return;
    }

    const derivedName =
      mode === 'signup'
        ? name.trim()
        : trimmedEmail === DEMO_USER.email
          ? DEMO_USER.name
          : trimmedEmail
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());

    onAuthenticate({
      id: `user-${Date.now()}`,
      name: derivedName,
      email: trimmedEmail,
      role: 'Engineering Workspace',
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] flex flex-col">
      {/* Top minimal bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="text-base font-semibold tracking-tight whitespace-nowrap">
            Norik
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e5e5e2] dark:border-[#303030] bg-[#f7f7f5] dark:bg-[#222222] hover:bg-[#eeeeeb] dark:hover:bg-[#2b2b2b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-3.5 h-3.5" />
              <span>Dark mode</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5" />
              <span>Light mode</span>
            </>
          )}
        </button>
      </header>

      {/* Main split container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left editorial overview */}
        <section className="lg:col-span-6 space-y-6">
          <p className="text-xs font-medium text-[#6f6f6a] dark:text-[#9b9b96]">
            Client-Side Engineering Knowledge Base · Powered by Gemini
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-balance text-[#1f1f1d] dark:text-[#f5f5f4]">
            Calm, structured notes for rigorous engineering study.
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5c5c57] dark:text-[#a8a8a2] max-w-lg">
            Turn any course syllabus or lecture screenshot into unit-by-unit Markdown notes,
            technical SVG diagrams, spaced-repetition flashcards, and exam-grade quizzes—stored
            privately in your browser.
          </p>

          <div className="pt-2 border-t border-[#ecece9] dark:border-[#2a2a2a] grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-lg">
            <div>
              <div className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
                3 Pre-Loaded Courses
              </div>
              <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-1">
                Networks, OS, and DSA ready to explore immediately.
              </p>
            </div>
            <div>
              <div className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
                Multimodal Syllabus
              </div>
              <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-1">
                Paste text or upload syllabus screenshots for auto-units.
              </p>
            </div>
            <div>
              <div className="text-sm font-semibold text-[#1f1f1d] dark:text-[#f5f5f4]">
                Offline-First Local
              </div>
              <p className="text-xs text-[#6f6f6a] dark:text-[#9b9b96] mt-1">
                Zero setup, instant PDF export, persistent local storage.
              </p>
            </div>
          </div>
        </section>

        {/* Right authentication card */}
        <section className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md rounded-xl border border-[#e5e5e2] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020] p-6 sm:p-8">
            {/* Primary 1-click Demo Entry */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => onAuthenticate(DEMO_USER)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1f1f1d] dark:bg-[#ebebea] text-white dark:text-[#191919] text-sm font-medium hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue as Demo Engineer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-xs text-center text-[#6f6f6a] dark:text-[#9b9b96] mt-2">
                Pre-filled workspace · Zero setup required
              </p>
            </div>

            <div className="relative my-6 flex items-center">
              <div className="flex-1 border-t border-[#e5e5e2] dark:border-[#303030]" />
              <span className="px-3 text-xs text-[#787872] dark:text-[#8c8c86]">
                or use local account
              </span>
              <div className="flex-1 border-t border-[#e5e5e2] dark:border-[#303030]" />
            </div>

            {/* Mode switcher */}
            <div
              className="grid grid-cols-2 p-1 rounded-lg bg-[#f0f0ed] dark:bg-[#282828] mb-5"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#f5f5f4] shadow-xs'
                    : 'text-[#6f6f6a] dark:text-[#9b9b96] hover:text-[#1f1f1d] dark:hover:text-[#ebebea]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#f5f5f4] shadow-xs'
                    : 'text-[#6f6f6a] dark:text-[#9b9b96] hover:text-[#1f1f1d] dark:hover:text-[#ebebea]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium text-[#4a4a46] dark:text-[#b5b5af] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maya Lin"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-[#4a4a46] dark:text-[#b5b5af] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@university.edu"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#4a4a46] dark:text-[#b5b5af] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#dededc] dark:border-[#343434] bg-white dark:bg-[#191919] text-[#1f1f1d] dark:text-[#ebebea] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg border border-[#dededc] dark:border-[#363636] bg-white dark:bg-[#262626] text-sm font-medium text-[#1f1f1d] dark:text-[#ebebea] hover:bg-[#f2f2ef] dark:hover:bg-[#2f2f2f] transition-colors cursor-pointer"
              >
                {mode === 'signin' ? 'Sign In to Workspace' : 'Create Local Workspace'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
};

import React from 'react';
import { useAppState } from '../context/AppStateContext';

interface AppHeaderProps {
  onOpenLogin: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onOpenLogin }) => {
  const { state, setActiveView } = useAppState();

  if (state.activeView === 'storefront') {
    return (
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="flex items-baseline gap-2 text-left focus:outline-none"
            >
              <span className="text-[15px] font-semibold tracking-tight text-slate-900">
                Lean Education
              </span>
              <span className="hidden text-xs text-slate-500 sm:inline">
                Lean Security
              </span>
            </button>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-6 text-sm text-slate-600 md:flex"
            >
              <a
                href="#qualifications"
                className="transition-colors hover:text-slate-900"
              >
                Qualifications
              </a>
              <a
                href="#pricing"
                className="transition-colors hover:text-slate-900"
              >
                Teams
              </a>
              <a
                href="#curriculum"
                className="transition-colors hover:text-slate-900"
              >
                Curriculum
              </a>
            </nav>
          </div>

          <button
            type="button"
            data-testid="portal-login-btn"
            onClick={onOpenLogin}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            Sign in
          </button>
        </div>
      </header>
    );
  }

  const breadcrumb =
    state.activeView === 'student'
      ? 'ICT50220 / ICTCYS407'
      : state.activeView === 'trainer'
        ? 'Assessor desk / ICTCYS407'
        : 'Partner RTO register';

  const defaultUserLabel =
    state.activeView === 'student'
      ? 'Lachlan Reid'
      : state.activeView === 'trainer'
        ? 'David Kowalski (TAE40122)'
        : 'Priya Nair';

  const userDisplay = state.sessionUser?.name
    ? state.sessionUser.credential && state.activeView === 'trainer'
      ? `${state.sessionUser.name} (${state.sessionUser.credential})`
      : state.sessionUser.name
    : defaultUserLabel;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('storefront')}
            className="shrink-0 text-[15px] font-semibold tracking-tight text-slate-900 hover:text-slate-700"
          >
            Lean Education
          </button>
          <span className="text-slate-300">/</span>
          <span className="truncate font-mono text-xs text-slate-500">
            {breadcrumb}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4 text-sm">
          <span className="hidden text-slate-600 sm:inline">{userDisplay}</span>
          <button
            type="button"
            data-testid="portal-login-btn"
            onClick={onOpenLogin}
            className="text-sm font-medium text-[#1D4ED8] transition-colors hover:text-blue-800"
          >
            Switch account
          </button>
        </div>
      </div>
    </header>
  );
};

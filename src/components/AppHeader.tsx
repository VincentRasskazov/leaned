import React from 'react';
import { useAppState } from '../context/AppStateContext';

interface AppHeaderProps {
  onOpenLogin: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onOpenLogin }) => {
  const { state, setActiveView } = useAppState();

  if (state.activeView === 'storefront') {
    return (
      <header className="sticky top-0 z-30 border-b border-[#252D3D] bg-[#0F1218]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="flex items-baseline gap-2 text-left focus:outline-none"
            >
              <span className="text-[15px] font-semibold tracking-tight text-[#E6EAF0]">
                Lean Education
              </span>
              <span className="hidden text-xs text-[#6E7B91] sm:inline">
                Lean Security
              </span>
            </button>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-6 text-sm text-[#9BA6B8] md:flex"
            >
              <a
                href="#qualifications"
                className="transition-colors hover:text-[#E6EAF0]"
              >
                Qualifications
              </a>
              <a
                href="#pricing"
                className="transition-colors hover:text-[#E6EAF0]"
              >
                Teams
              </a>
              <a
                href="#curriculum"
                className="transition-colors hover:text-[#E6EAF0]"
              >
                Curriculum
              </a>
            </nav>
          </div>

          <button
            type="button"
            data-testid="portal-login-btn"
            onClick={onOpenLogin}
            className="rounded-md border border-[#2F3A4F] bg-[#161B24] px-3.5 py-1.5 text-sm font-medium text-[#E6EAF0] transition-colors hover:border-[#42516E] hover:bg-[#1C222E]"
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
    <header className="sticky top-0 z-30 border-b border-[#252D3D] bg-[#141922]">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('storefront')}
            className="shrink-0 text-[15px] font-semibold tracking-tight text-[#E6EAF0] hover:text-white"
          >
            Lean Education
          </button>
          <span className="text-[#3A455A]">/</span>
          <span className="truncate font-mono text-xs text-[#9BA6B8]">
            {breadcrumb}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4 text-sm">
          <span className="hidden text-[#9BA6B8] sm:inline">{userDisplay}</span>
          <button
            type="button"
            data-testid="portal-login-btn"
            onClick={onOpenLogin}
            className="text-sm font-medium text-[#6EA8DE] transition-colors hover:text-[#93C0EB]"
          >
            Switch account
          </button>
        </div>
      </div>
    </header>
  );
};

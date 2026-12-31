import React from 'react';
import { Terminal } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

interface AppHeaderProps {
  onOpenLogin: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onOpenLogin }) => {
  const { state, setActiveView } = useAppState();

  if (state.activeView === 'storefront') {
    return (
      <header className="sticky top-0 z-30 border-b border-[#263348] bg-[#111927]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded bg-[#1A2332] border border-[#263348] text-[#9FEF00]">
                <Terminal className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-[15px] font-semibold tracking-tight text-[#F1F5F9]">
                  Lean Education
                </span>
                <span className="hidden font-mono text-[11px] text-[#6E7F9B] sm:inline">
                  by Lean Security
                </span>
              </div>
            </button>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-6 text-sm text-[#A4B1CD] md:flex"
            >
              <a
                href="#qualifications"
                className="transition-colors hover:text-white"
              >
                Diploma
              </a>
              <a
                href="#pricing"
                className="transition-colors hover:text-white"
              >
                Pricing &amp; Teams
              </a>
              <a
                href="#curriculum"
                className="transition-colors hover:text-white"
              >
                Units
              </a>
            </nav>
          </div>

          <button
            type="button"
            data-testid="portal-login-btn"
            onClick={onOpenLogin}
            className="rounded-md border border-[#263348] bg-[#1A2332] px-3.5 py-1.5 text-sm font-medium text-[#E2E8F0] transition-colors hover:border-[#3A4D6B] hover:text-white"
          >
            Sign in
          </button>
        </div>
      </header>
    );
  }

  const breadcrumb =
    state.activeView === 'student'
      ? state.studentWorkspace.activePortalTab === 'overview'
        ? 'ICT50220 / Overview'
        : state.studentWorkspace.activePortalTab === 'results'
          ? 'ICT50220 / Results & Feedback'
          : state.studentWorkspace.activePortalTab === 'requests'
            ? 'ICT50220 / Requests & Records'
            : state.studentWorkspace.activeMode === 'assessments'
              ? `ICT50220 / ICTCYS407 / ${state.studentWorkspace.activeAssessmentTab.toUpperCase()}`
              : 'ICT50220 / ICTCYS407 / Academy'
      : state.activeView === 'trainer'
        ? 'Assessor Desk / ICTCYS407'
        : 'Partner RTO Compliance Hub';

  const defaultUserLabel =
    state.activeView === 'student'
      ? 'Lachlan Reid'
      : state.activeView === 'trainer'
        ? 'David Kowalski (TAE40122)'
        : 'Priya Nair';

  const userDisplay =
    state.sessionUser?.name && state.sessionUser.role === state.activeView
      ? state.sessionUser.credential && state.activeView === 'trainer'
        ? `${state.sessionUser.name} (${state.sessionUser.credential})`
        : state.sessionUser.name
      : defaultUserLabel;

  return (
    <header className="sticky top-0 z-30 border-b border-[#263348] bg-[#141D2B]">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('storefront')}
            className="flex shrink-0 items-center gap-2 text-left text-[15px] font-semibold tracking-tight text-[#F1F5F9] hover:text-white"
          >
            <Terminal className="h-4 w-4 text-[#9FEF00]" strokeWidth={2} />
            <span>Lean Education</span>
          </button>
          <span className="text-[#33445E]">/</span>
          <span className="truncate font-mono text-xs text-[#A4B1CD]">
            {breadcrumb}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4 text-sm">
          <span className="hidden text-[#A4B1CD] sm:inline">{userDisplay}</span>
          <button
            type="button"
            data-testid="portal-login-btn"
            onClick={onOpenLogin}
            className="text-xs font-medium text-[#CAD2E2] transition-colors hover:text-white"
          >
            Switch account
          </button>
        </div>
      </div>
    </header>
  );
};

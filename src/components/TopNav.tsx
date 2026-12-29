import React from 'react';
import {
  Building2,
  ClipboardCheck,
  GraduationCap,
  LogIn,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { PARTNER_RTO_LABEL } from '../data/vetData';
import type { ViewId } from '../types';

interface TopNavProps {
  onOpenLogin: () => void;
  onResetConfirm: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  onOpenLogin,
  onResetConfirm,
}) => {
  const { state, setActiveView, dismissStagingBanner } = useAppState();

  const pendingReviewsCount = state.submissions.filter(
    (s) => s.status === 'pending_review',
  ).length;
  const readyCertsCount = state.roster.filter(
    (r) => r.certStatus === 'Ready for Certificate',
  ).length;

  const navItems: {
    id: ViewId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'storefront',
      label: 'Storefront',
      icon: <Store className="h-3.5 w-3.5" strokeWidth={1.5} />,
    },
    {
      id: 'student',
      label: 'Student',
      icon: <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.5} />,
    },
    {
      id: 'trainer',
      label: 'Trainer',
      icon: <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={1.5} />,
      badge: pendingReviewsCount,
    },
    {
      id: 'rto-admin',
      label: 'RTO Admin',
      icon: <Building2 className="h-3.5 w-3.5" strokeWidth={1.5} />,
      badge: readyCertsCount,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F2937] bg-[#0B1117]/95 backdrop-blur-sm">
      {!state.stagingBannerDismissed && (
        <div
          className="border-b border-[#1F2937] bg-[#111822] px-4 py-1.5 text-xs text-slate-400"
          data-testid="staging-banner"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <p className="truncate">
              <span className="font-medium text-amber-400">
                Private Partner Preview
              </span>
              <span className="mx-2 text-slate-600">•</span>
              <span>
                Not a live public enrolment offer • Accredited delivery subject
                to executed Third-Party Agreement with {PARTNER_RTO_LABEL}
              </span>
            </p>
            <button
              type="button"
              onClick={dismissStagingBanner}
              className="shrink-0 rounded p-0.5 text-slate-500 transition-colors hover:bg-[#182230] hover:text-slate-200"
              aria-label="Dismiss preview notice"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-3 py-2">
          {/* Left: Brand Mark */}
          <button
            type="button"
            onClick={() => setActiveView('storefront')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4.5 w-4.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" />
                <path d="M8.5 11.5l2 2-2 2" />
                <path d="M12.5 15.5h3" />
              </svg>
            </span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-semibold tracking-tight text-slate-100">
                  Lean Education
                </span>
                <span className="hidden text-[11px] text-slate-400 sm:inline">
                  by Lean Security
                </span>
              </div>
              <p className="text-[11px] leading-none text-slate-500">
                Sydney Cyber VET Platform
              </p>
            </div>
          </button>

          {/* Centre: 4-Tab View Switcher */}
          <nav
            aria-label="Workspace views"
            className="order-3 flex w-full items-center justify-between gap-1 overflow-x-auto rounded-lg border border-[#243244] bg-[#111822] p-1 md:order-2 md:w-auto"
          >
            {navItems.map((item) => {
              const isActive = state.activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`nav-tab-${item.id}`}
                  onClick={() => setActiveView(item.id)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors sm:gap-1.5 sm:px-2.5 sm:text-xs md:flex-initial md:px-3 ${
                    isActive
                      ? 'bg-[#182230] text-emerald-400 shadow-sm ring-1 ring-emerald-500/30'
                      : 'text-slate-400 hover:bg-[#161F2C] hover:text-slate-200'
                  }`}
                >
                  <span className="hidden sm:inline">{item.icon}</span>
                  <span className="whitespace-nowrap">{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`rounded px-1 py-0.2 font-mono text-[10px] sm:ml-0.5 sm:px-1.5 ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-[#1F2937] text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Portal Login & Reset Demo */}
          <div className="order-2 flex items-center gap-2 md:order-3">
            <button
              type="button"
              data-testid="portal-login-btn"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3748] bg-[#161F2C] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white"
            >
              <LogIn className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.5} />
              <span>
                {state.sessionUser ? state.sessionUser.name : 'Portal Login'}
              </span>
            </button>

            <button
              type="button"
              data-testid="reset-demo-btn"
              onClick={onResetConfirm}
              title="Reset Demo Data"
              aria-label="Reset Demo Data"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#243244] bg-[#111822] px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-amber-500/40 hover:text-amber-300"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden lg:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

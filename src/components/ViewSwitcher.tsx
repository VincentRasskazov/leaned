import React, { useState } from 'react';
import { ChevronUp, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { ViewId } from '../types';

interface ViewSwitcherProps {
  onResetConfirm: () => void;
}

const VIEWS: { id: ViewId; label: string }[] = [
  { id: 'storefront', label: 'Storefront' },
  { id: 'student', label: 'Student' },
  { id: 'trainer', label: 'Trainer' },
  { id: 'rto-admin', label: 'RTO Admin' },
];

export const ViewSwitcher: React.FC<ViewSwitcherProps> = ({
  onResetConfirm,
}) => {
  const {
    state,
    setActiveView,
    unlockAssessmentsDemo,
    prefillFullPortfolioDemo,
  } = useAppState();
  // Collapsed by default so the app opens looking 100% standalone and clean
  const [expanded, setExpanded] = useState(false);

  if (!expanded) {
    return (
      <div className="fixed right-4 bottom-4 z-40">
        <button
          type="button"
          data-testid="switcher-expand-btn"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#1A2332]/95 px-3 py-1.5 text-xs font-medium text-[#CAD2E2] shadow-lg backdrop-blur-sm transition-colors hover:border-[#3E5272] hover:text-white"
        >
          <SlidersHorizontal
            className="h-3.5 w-3.5 text-[#9FEF00]"
            strokeWidth={1.75}
          />
          <span>Preview Controls</span>
          <ChevronUp className="h-3 w-3 text-[#6E7F9B]" strokeWidth={1.75} />
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="floating-view-switcher"
      className="fixed right-3 bottom-3 z-40 max-w-[calc(100vw-24px)] rounded-md border border-[#2F405A] bg-[#141D2B]/98 p-2 shadow-2xl backdrop-blur-sm sm:right-4 sm:bottom-4"
    >
      <div className="flex flex-wrap items-center gap-1">
        {VIEWS.map((item) => {
          const isActive = state.activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-tab-${item.id}`}
              onClick={() => setActiveView(item.id)}
              className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#9FEF00] text-[#0F172A]'
                  : 'text-[#A4B1CD] hover:bg-[#1E2A3B] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}

        <span className="mx-1 h-4 w-px bg-[#263348]" aria-hidden="true" />

        <button
          type="button"
          data-testid="demo-jump-assessment-btn"
          onClick={unlockAssessmentsDemo}
          className="whitespace-nowrap rounded px-2 py-1 text-xs text-[#A4B1CD] transition-colors hover:bg-[#1E2A3B] hover:text-white"
        >
          Jump to Assessments
        </button>

        <button
          type="button"
          data-testid="demo-prefill-lab-btn"
          onClick={prefillFullPortfolioDemo}
          className="whitespace-nowrap rounded px-2 py-1 text-xs text-[#A4B1CD] transition-colors hover:bg-[#1E2A3B] hover:text-white"
        >
          Pre-fill Portfolio
        </button>

        <span className="mx-1 h-4 w-px bg-[#263348]" aria-hidden="true" />

        <button
          type="button"
          data-testid="reset-demo-btn"
          onClick={onResetConfirm}
          title="Reset demo data"
          className="inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs text-[#A4B1CD] transition-colors hover:bg-[#1E2A3B] hover:text-white"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
          Reset
        </button>

        <button
          type="button"
          data-testid="switcher-hide-btn"
          onClick={() => setExpanded(false)}
          aria-label="Hide preview controls"
          className="rounded p-1 text-[#6E7F9B] transition-colors hover:bg-[#1E2A3B] hover:text-white"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
};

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
    unlockAssessmentDemo,
    prefillAssessmentDemo,
  } = useAppState();
  // Default collapsed so it never obscures page forms or buttons
  const [expanded, setExpanded] = useState(false);

  if (!expanded) {
    return (
      <div className="fixed right-4 bottom-4 z-40">
        <button
          type="button"
          data-testid="switcher-expand-btn"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#2F3A4F] bg-[#161B24]/95 px-3 py-1.5 text-xs font-medium text-[#C5CEDE] backdrop-blur-sm transition-colors hover:border-[#465573] hover:text-white"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#6EA8DE]" strokeWidth={1.5} />
          <span>Demo views</span>
          <ChevronUp className="h-3 w-3 text-[#6E7B91]" strokeWidth={1.5} />
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="floating-view-switcher"
      className="fixed right-3 bottom-3 z-40 max-w-[calc(100vw-24px)] rounded-md border border-[#2F3A4F] bg-[#141922]/98 p-2 shadow-xl backdrop-blur-sm sm:right-4 sm:bottom-4"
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
              className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#2D6AA3] text-white'
                  : 'text-[#9BA6B8] hover:bg-[#1E2534] hover:text-[#E6EAF0]'
              }`}
            >
              {item.label}
            </button>
          );
        })}

        <span className="mx-1 h-4 w-px bg-[#252D3D]" aria-hidden="true" />

        <button
          type="button"
          data-testid="demo-jump-assessment-btn"
          onClick={unlockAssessmentDemo}
          className="whitespace-nowrap rounded px-2 py-1 text-xs text-[#9BA6B8] transition-colors hover:bg-[#1E2534] hover:text-[#E6EAF0]"
        >
          Jump to Assessment
        </button>

        <button
          type="button"
          data-testid="demo-prefill-lab-btn"
          onClick={prefillAssessmentDemo}
          className="whitespace-nowrap rounded px-2 py-1 text-xs text-[#9BA6B8] transition-colors hover:bg-[#1E2534] hover:text-[#E6EAF0]"
        >
          Pre-fill Lab
        </button>

        <span className="mx-1 h-4 w-px bg-[#252D3D]" aria-hidden="true" />

        <button
          type="button"
          data-testid="reset-demo-btn"
          onClick={onResetConfirm}
          title="Reset demo data"
          className="inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs text-[#9BA6B8] transition-colors hover:bg-[#1E2534] hover:text-[#E6EAF0]"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
          Reset
        </button>

        <button
          type="button"
          data-testid="switcher-hide-btn"
          onClick={() => setExpanded(false)}
          aria-label="Hide demo controls"
          className="rounded p-1 text-[#6E7B91] transition-colors hover:bg-[#1E2534] hover:text-[#E6EAF0]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

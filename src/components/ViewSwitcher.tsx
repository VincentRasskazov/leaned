import React, { useState } from 'react';
import { ChevronUp, RotateCcw } from 'lucide-react';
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
  const { state, setActiveView } = useAppState();
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="fixed right-4 bottom-4 z-40">
        <button
          type="button"
          data-testid="switcher-expand-btn"
          onClick={() => setCollapsed(false)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <ChevronUp className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} />
          Views
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="floating-view-switcher"
      className="fixed right-3 bottom-3 z-40 flex max-w-[calc(100vw-24px)] items-center gap-1 overflow-x-auto rounded-md border border-slate-300 bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur-sm sm:right-4 sm:bottom-4"
    >
      <span className="hidden pr-1.5 text-[11px] font-medium text-slate-400 sm:inline">
        View
      </span>
      <div className="flex items-center gap-0.5">
        {VIEWS.map((item) => {
          const isActive = state.activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-tab-${item.id}`}
              onClick={() => setActiveView(item.id)}
              className={`whitespace-nowrap rounded px-2 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden="true" />

      <button
        type="button"
        data-testid="reset-demo-btn"
        onClick={onResetConfirm}
        title="Reset demo data"
        aria-label="Reset demo data"
        className="inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
        <span>Reset</span>
      </button>

      <button
        type="button"
        data-testid="switcher-hide-btn"
        onClick={() => setCollapsed(true)}
        className="whitespace-nowrap rounded px-1.5 py-1 text-xs text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
      >
        Hide
      </button>
    </div>
  );
};

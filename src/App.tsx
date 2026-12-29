import React, { useState } from 'react';
import { LoginModal } from './components/LoginModal';
import { RtoAdminView } from './components/RtoAdminView';
import { StorefrontView } from './components/StorefrontView';
import { StudentView } from './components/StudentView';
import { TopNav } from './components/TopNav';
import { TrainerView } from './components/TrainerView';
import { AppStateProvider, useAppState } from './context/AppStateContext';

const AppShell: React.FC = () => {
  const { state, resetDemoData } = useAppState();
  const [loginOpen, setLoginOpen] = useState(false);
  const [resetToast, setResetToast] = useState(false);

  const handleReset = () => {
    resetDemoData();
    setResetToast(true);
    window.setTimeout(() => setResetToast(false), 3000);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#0B1117] text-slate-100">
      <TopNav
        onOpenLogin={() => setLoginOpen(true)}
        onResetConfirm={handleReset}
      />

      {resetToast && (
        <div
          data-testid="reset-toast"
          className="border-b border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-center text-xs text-emerald-300"
        >
          Demo state reset to clean default cohort.
        </div>
      )}

      <main className="pb-12">
        {state.activeView === 'storefront' && <StorefrontView />}
        {state.activeView === 'student' && <StudentView />}
        {state.activeView === 'trainer' && <TrainerView />}
        {state.activeView === 'rto-admin' && <RtoAdminView />}
      </main>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
};

export default App;

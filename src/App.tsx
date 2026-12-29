import React, { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { LoginModal } from './components/LoginModal';
import { RtoAdminView } from './components/RtoAdminView';
import { StorefrontView } from './components/StorefrontView';
import { StudentView } from './components/StudentView';
import { TrainerView } from './components/TrainerView';
import { ViewSwitcher } from './components/ViewSwitcher';
import { AppStateProvider, useAppState } from './context/AppStateContext';

const AppShell: React.FC = () => {
  const { state, resetDemoData } = useAppState();
  const [loginOpen, setLoginOpen] = useState(false);
  const [resetToast, setResetToast] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [state.activeView, state.studentWorkspace.activeStep]);

  const handleReset = () => {
    resetDemoData();
    setResetToast(true);
    window.setTimeout(() => setResetToast(false), 2600);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      <AppHeader onOpenLogin={() => setLoginOpen(true)} />

      {resetToast && (
        <div
          data-testid="reset-toast"
          className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-center text-xs text-slate-700"
        >
          Demo data reset to default state.
        </div>
      )}

      <main className="pb-16">
        {state.activeView === 'storefront' && <StorefrontView />}
        {state.activeView === 'student' && <StudentView />}
        {state.activeView === 'trainer' && <TrainerView />}
        {state.activeView === 'rto-admin' && <RtoAdminView />}
      </main>

      <ViewSwitcher onResetConfirm={handleReset} />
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

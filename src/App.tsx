import React, { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { LoginModal } from './components/LoginModal';
import { RtoAdminView } from './components/RtoAdminView';
import { StorefrontView } from './components/StorefrontView';
import { StudentView } from './components/student/StudentView';
import { TrainerView } from './components/TrainerView';
import { ViewSwitcher } from './components/ViewSwitcher';
import { AppStateProvider, useAppState } from './context/AppStateContext';

const AppShell: React.FC = () => {
  const { state, resetDemoData } = useAppState();
  const [loginOpen, setLoginOpen] = useState(false);
  const [resetToast, setResetToast] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [
    state.activeView,
    state.studentWorkspace.activePortalTab,
    state.studentWorkspace.activeMode,
    state.studentWorkspace.activeSectionId,
    state.studentWorkspace.activeAssessmentTab,
  ]);

  const handleReset = () => {
    resetDemoData();
    setResetToast(true);
    window.setTimeout(() => setResetToast(false), 2600);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#111927] text-[#E2E8F0]">
      <AppHeader onOpenLogin={() => setLoginOpen(true)} />

      {resetToast && (
        <div
          data-testid="reset-toast"
          className="border-b border-[#263348] bg-[#1A2332] px-4 py-2 text-center font-mono text-xs text-[#9FEF00]"
        >
          Demo state restored to clean default cohort.
        </div>
      )}

      <main className="pb-24">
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

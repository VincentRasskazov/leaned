import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { AT1_QUESTIONS } from '../../data/assessments/at1Questions';
import { ALL_SECTIONS, CURRICULUM_MODULES } from '../../data/curriculum';
import type { AssessmentTaskTab, StudentPortalTab } from '../../types';
import { At1KnowledgePanel } from './At1KnowledgePanel';
import { At2SiemWorkbench } from './At2SiemWorkbench';
import { At3ReportPanel } from './At3ReportPanel';
import { At4VerificationPanel } from './At4VerificationPanel';
import { LessonReader } from './LessonReader';
import { StudentOverviewPanel } from './StudentOverviewPanel';
import { StudentRequestsPanel } from './StudentRequestsPanel';
import { StudentResultsPanel } from './StudentResultsPanel';

function formatHoursAndMins(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const StudentView: React.FC = () => {
  const {
    state,
    setActiveView,
    setStudentPortalTab,
    openCurriculumSection,
    openAssessments,
    setAssessmentTab,
    tickStudentTimer,
  } = useAppState();

  const ws = state.studentWorkspace;
  const activeSection =
    ALL_SECTIONS.find((s) => s.id === ws.activeSectionId) ?? ALL_SECTIONS[0];

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState<
    Record<number, boolean>
  >({
    0: true,
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false,
  });
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    setExpandedModules((prev) => ({
      ...prev,
      [activeSection.moduleIndex]: true,
    }));
  }, [activeSection.moduleIndex]);

  useEffect(() => {
    const id = window.setInterval(() => {
      tickStudentTimer();
    }, 1000);
    return () => window.clearInterval(id);
  }, [tickStudentTimer]);

  const progressPct = Math.round(
    (ws.completedSectionIds.length / ALL_SECTIONS.length) * 100,
  );

  const at1Count = AT1_QUESTIONS.filter((q) => {
    const t = (ws.at1Answers[q.id] ?? '').trim();
    return (t ? t.split(/\s+/).length : 0) >= 20;
  }).length;
  const at2Count = Object.values(ws.eventTags).filter(
    (t) => t !== 'unreviewed',
  ).length;

  const portalTabs: Array<{ id: StudentPortalTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'coursework', label: 'Coursework & Labs' },
    { id: 'results', label: 'Results & Feedback' },
    { id: 'requests', label: 'Requests & Records' },
  ];

  const assessmentTabs: Array<{
    id: AssessmentTaskTab;
    code: string;
    label: string;
    meta: string;
  }> = [
    {
      id: 'at1',
      code: 'AT1',
      label: 'Written Portfolio',
      meta: `${at1Count}/10`,
    },
    {
      id: 'at2',
      code: 'AT2',
      label: 'SIEM Workbench',
      meta: `${at2Count} tagged`,
    },
    {
      id: 'at3',
      code: 'AT3',
      label: 'Incident Report',
      meta: '5 sections',
    },
    {
      id: 'at4',
      code: 'AT4',
      label: 'Verification & Submit',
      meta: ws.authenticityDeclared ? 'Signed' : 'Final',
    },
  ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-[#9FEF00]">
            ICTCYS407
          </span>
          <span className="font-mono text-[11px] text-[#6E7F9B]">
            {formatHoursAndMins(
              ws.telemetry.learningSeconds + ws.telemetry.labSeconds,
            )}
          </span>
        </div>
        <div className="mt-1 text-xs font-semibold text-[#F1F5F9]">
          Gather, analyse and interpret threat data
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#A4B1CD]">
            <span>
              {ws.completedSectionIds.length}/{ALL_SECTIONS.length} sections
            </span>
            <span className="text-[#9FEF00]">{progressPct}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#111927]">
            <div
              className="h-full bg-[#9FEF00] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <nav className="mt-5 divide-y divide-[#263348]" aria-label="Module sections">
          {CURRICULUM_MODULES.map((mod) => {
            const isOpen = Boolean(expandedModules[mod.index]);
            const doneInMod = mod.sections.filter((s) =>
              ws.completedSectionIds.includes(s.id),
            ).length;

            return (
              <div key={mod.id} className="py-1.5">
                <button
                  type="button"
                  data-testid={`module-toggle-${mod.index}`}
                  onClick={() =>
                    setExpandedModules((prev) => ({
                      ...prev,
                      [mod.index]: !prev[mod.index],
                    }))
                  }
                  className="flex w-full items-center justify-between gap-2 px-1.5 py-1.5 text-left text-xs transition-colors hover:text-white"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-[#6E7F9B]">
                      Module {mod.index} · {doneInMod}/{mod.sections.length}
                    </div>
                    <div className="truncate font-medium text-[#CAD2E2]">
                      {mod.title}
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronDown
                      className="h-3.5 w-3.5 shrink-0 text-[#6E7F9B]"
                      strokeWidth={1.75}
                    />
                  ) : (
                    <ChevronRight
                      className="h-3.5 w-3.5 shrink-0 text-[#6E7F9B]"
                      strokeWidth={1.75}
                    />
                  )}
                </button>

                {isOpen && (
                  <div className="mt-1 space-y-0.5 pl-1">
                    {mod.sections.map((sec) => {
                      const isCurrent =
                        ws.activeMode === 'curriculum' &&
                        ws.activeSectionId === sec.id;
                      const isDone = ws.completedSectionIds.includes(sec.id);

                      return (
                        <button
                          key={sec.id}
                          type="button"
                          data-testid={`nav-${sec.id}`}
                          onClick={() => {
                            openCurriculumSection(sec.id);
                            if (isMobile) setMobileDrawerOpen(false);
                          }}
                          className={`flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors ${
                            isCurrent
                              ? 'bg-[#1E2A3B] text-white'
                              : 'text-[#A4B1CD] hover:bg-[#1A2332] hover:text-white'
                          }`}
                        >
                          <span className="mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                            {isDone ? (
                              <Check
                                className="h-3.5 w-3.5 text-[#9FEF00]"
                                strokeWidth={2.25}
                              />
                            ) : (
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isCurrent ? 'bg-[#9FEF00]' : 'bg-[#3A4D6B]'
                                }`}
                              />
                            )}
                          </span>
                          <span className="leading-snug">
                            <span className="mr-1 font-mono text-[11px] text-[#6E7F9B]">
                              {sec.code}
                            </span>
                            {sec.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-4">
            <div className="px-1.5 pb-1.5 text-xs font-medium text-[#A4B1CD]">
              Formal assessments
            </div>
            <button
              type="button"
              data-testid="student-assessment-nav-btn"
              disabled={!ws.assessmentUnlocked}
              onClick={() => {
                openAssessments();
                if (isMobile) setMobileDrawerOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-xs transition-colors ${
                !ws.assessmentUnlocked
                  ? 'cursor-not-allowed border-[#263348]/50 bg-[#111927]/40 text-[#6E7F9B]'
                  : ws.activeMode === 'assessments'
                    ? 'border-[#9FEF00]/60 bg-[#1E2A3B] text-white'
                    : 'border-[#263348] bg-[#1A2332] text-[#CAD2E2] hover:border-[#3E5272]'
              }`}
            >
              <div>
                <div className="font-semibold">
                  Graded Portfolio (AT1 – AT4)
                </div>
                <div
                  data-testid="assessment-lock-status"
                  className="mt-0.5 text-[11px] text-[#6E7F9B]"
                >
                  {ws.assessmentUnlocked
                    ? 'Unlocked · 4 formal tasks'
                    : 'Complete Modules 0–6 to unlock'}
                </div>
              </div>
              {!ws.assessmentUnlocked && (
                <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </nav>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#111927] text-[#E2E8F0]">
      {/* Calm 4-Tab Student Portal Sub-Navigation */}
      <nav
        aria-label="Student portal navigation"
        className="border-b border-[#263348] bg-[#141D2B] px-4 sm:px-6"
      >
        <div className="flex items-center gap-6 overflow-x-auto">
          {portalTabs.map((tab) => {
            const active = ws.activePortalTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`student-tab-${tab.id}`}
                onClick={() => setStudentPortalTab(tab.id)}
                className={`whitespace-nowrap border-b-2 py-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#9FEF00] text-[#F1F5F9]'
                    : 'border-transparent text-[#A4B1CD] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {ws.activePortalTab === 'overview' && <StudentOverviewPanel />}
      {ws.activePortalTab === 'results' && <StudentResultsPanel />}
      {ws.activePortalTab === 'requests' && <StudentRequestsPanel />}

      {ws.activePortalTab === 'coursework' && (
        <div className="min-h-[calc(100vh-100px)] lg:flex">
          {/* Desktop Collapsible Sidebar */}
          {sidebarOpen && (
            <aside className="hidden w-[280px] shrink-0 overflow-y-auto border-r border-[#263348] bg-[#141D2B] lg:block">
              {renderSidebarContent(false)}
            </aside>
          )}

          {/* Mobile Drawer */}
          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 flex bg-black/70 lg:hidden">
              <div className="h-full w-[280px] overflow-y-auto border-r border-[#263348] bg-[#141D2B]">
                {renderSidebarContent(true)}
              </div>
              <button
                type="button"
                aria-label="Close curriculum menu"
                className="flex-1"
                onClick={() => setMobileDrawerOpen(false)}
              />
            </div>
          )}

          {/* Coursework & Labs Main Area */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263348] bg-[#141D2B]/60 px-4 py-2 sm:px-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen((v) => !v)}
                  className="hidden items-center gap-1.5 rounded px-2 py-1 text-xs text-[#A4B1CD] hover:bg-[#1E2A3B] hover:text-white lg:inline-flex"
                >
                  {sidebarOpen ? (
                    <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  <span>{sidebarOpen ? 'Hide index' : 'Modules'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded border border-[#263348] bg-[#1A2332] px-2.5 py-1 text-xs text-[#CAD2E2] lg:hidden"
                >
                  <PanelLeftOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Modules ({ws.completedSectionIds.length}/22)</span>
                </button>
              </div>

              {ws.activeMode === 'assessments' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {assessmentTabs.map((t) => {
                    const active = ws.activeAssessmentTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        data-testid={`tab-${t.id}`}
                        onClick={() => setAssessmentTab(t.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#9FEF00] text-[#0F172A]'
                            : 'bg-[#1A2332] text-[#A4B1CD] hover:text-white'
                        }`}
                      >
                        <span className="font-mono">{t.code}</span> · {t.label}{' '}
                        <span className="opacity-75">({t.meta})</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {submittedId && (
              <div
                data-testid="submission-success-toast"
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263348] bg-[#141D2B] px-6 py-3 text-xs"
              >
                <span className="text-[#E2E8F0]">
                  <strong className="font-mono text-[#9FEF00]">
                    Portfolio {submittedId} submitted.
                  </strong>{' '}
                  Your attempt is queued for assessor review and tracked under
                  Results &amp; Feedback.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="view-results-after-submit-btn"
                    onClick={() => setStudentPortalTab('results')}
                    className="rounded border border-[#263348] px-3 py-1 font-medium text-[#E2E8F0] hover:border-[#3A4D6B]"
                  >
                    View Results &amp; Feedback
                  </button>
                  <button
                    type="button"
                    data-testid="jump-to-trainer-btn"
                    onClick={() => setActiveView('trainer')}
                    className="rounded bg-[#9FEF00] px-3 py-1 font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                  >
                    Open Trainer Desk →
                  </button>
                </div>
              </div>
            )}

            {ws.activeMode === 'curriculum' ? (
              <LessonReader section={activeSection} />
            ) : (
              <div>
                {ws.activeAssessmentTab === 'at1' && <At1KnowledgePanel />}
                {ws.activeAssessmentTab === 'at2' && <At2SiemWorkbench />}
                {ws.activeAssessmentTab === 'at3' && <At3ReportPanel />}
                {ws.activeAssessmentTab === 'at4' && (
                  <At4VerificationPanel
                    onSubmitted={(id) => setSubmittedId(id)}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

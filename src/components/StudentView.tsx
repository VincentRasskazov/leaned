import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FastForward,
  FileCheck2,
  Filter,
  Flag,
  Lock,
  Play,
  Pause,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Upload,
  Video,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SIEM_LOGS } from '../data/siemLogs';
import {
  ICTCYS407_ELEMENTS,
  KNOWLEDGE_CHECK_QUESTIONS,
  LEARNING_SECTIONS,
} from '../data/vetData';
import type { SiemLogRow, SiemProtocol, SiemSeverity } from '../types';

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const StudentView: React.FC = () => {
  const {
    state,
    setActiveView,
    setStudentStep,
    markSectionRead,
    answerKnowledgeCheck,
    quickCompleteLearning,
    tickStudentTimer,
    setLogFlag,
    recordLogInspection,
    recordFilterUse,
    recordSearchQuery,
    updateTriageReport,
    loadSampleTriageResponse,
    attachSimulatedWalkthrough,
    attachCustomWalkthrough,
    setAuthenticityDeclared,
    submitLabAssessment,
  } = useAppState();

  const ws = state.studentWorkspace;

  // SIEM filters & drawer state
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SiemSeverity>(
    'All',
  );
  const [protocolFilter, setProtocolFilter] = useState<'All' | SiemProtocol>(
    'All',
  );
  const [inspectedLog, setInspectedLog] = useState<SiemLogRow | null>(
    SIEM_LOGS[2],
  );
  const [showCriteriaRef, setShowCriteriaRef] = useState(false);

  // Walkthrough preview player state
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(false);
  const [activeTranscriptIdx, setActiveTranscriptIdx] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Submission toast state
  const [submittedBannerId, setSubmittedBannerId] = useState<string | null>(
    null,
  );

  // Live session timer
  useEffect(() => {
    const timer = window.setInterval(() => {
      tickStudentTimer();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tickStudentTimer]);

  // Simulated walkthrough play timer
  useEffect(() => {
    if (!isPlayingWalkthrough || !ws.walkthrough) return;
    const id = window.setInterval(() => {
      setActiveTranscriptIdx((prev) => {
        const maxIdx = ws.walkthrough!.transcript.length - 1;
        if (prev >= maxIdx) {
          setIsPlayingWalkthrough(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2500);
    return () => window.clearInterval(id);
  }, [isPlayingWalkthrough, ws.walkthrough]);

  const correctQuizCount = KNOWLEDGE_CHECK_QUESTIONS.filter(
    (q) => ws.quizAnswers[q.id] === q.correctIndex,
  ).length;

  const learningProgressPct = ws.learningCompleted
    ? 100
    : Math.min(
        95,
        Math.round(
          ((ws.completedSectionIds.length + correctQuizCount) /
            (LEARNING_SECTIONS.length + KNOWLEDGE_CHECK_QUESTIONS.length)) *
            100,
        ),
      );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SIEM_LOGS.filter((row) => {
      if (severityFilter !== 'All' && row.severity !== severityFilter) {
        return false;
      }
      if (protocolFilter !== 'All' && row.protocol !== protocolFilter) {
        return false;
      }
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.sourceIp.toLowerCase().includes(q) ||
        row.destIp.toLowerCase().includes(q) ||
        row.sourceSystem.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q) ||
        row.rawPayload.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, severityFilter, protocolFilter]);

  const flaggedThreatIds = Object.entries(ws.flaggedLogs)
    .filter(([, status]) => status === 'threat')
    .map(([id]) => id);
  const flaggedBenignIds = Object.entries(ws.flaggedLogs)
    .filter(([, status]) => status === 'benign')
    .map(([id]) => id);

  const canSubmitAssessment =
    ws.learningCompleted &&
    flaggedThreatIds.length >= 3 &&
    ws.triageReport.trim().length >= 40 &&
    ws.walkthrough !== null &&
    ws.authenticityDeclared;

  const handleSelectLog = (row: SiemLogRow) => {
    setInspectedLog(row);
    recordLogInspection(row.id);
  };

  const handleSeverityFilterChange = (val: 'All' | SiemSeverity) => {
    setSeverityFilter(val);
    if (val !== 'All') recordFilterUse(`severity:${val}`);
  };

  const handleProtocolFilterChange = (val: 'All' | SiemProtocol) => {
    setProtocolFilter(val);
    if (val !== 'All') recordFilterUse(`protocol:${val}`);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (val.trim().length >= 3) recordSearchQuery(val.trim());
  };

  const handleSubmit = () => {
    if (!canSubmitAssessment) return;
    const record = submitLabAssessment();
    setSubmittedBannerId(record.id);
  };

  const severityBadgeClass = (sev: SiemSeverity) => {
    switch (sev) {
      case 'Critical':
        return 'border-red-500/40 bg-red-500/15 text-red-300';
      case 'High':
        return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
      case 'Medium':
        return 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300';
      default:
        return 'border-[#2B3748] bg-[#161F2C] text-slate-400';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Submission Success Banner */}
      {submittedBannerId && (
        <div
          data-testid="submission-success-toast"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-emerald-200">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-400"
              strokeWidth={1.75}
            />
            <span>
              <strong className="font-semibold text-emerald-300">
                Assessment submitted ({submittedBannerId}).
              </strong>{' '}
              Your flagged SIEM evidence, triage report, and 60s walkthrough are
              now live in the Trainer / Assessor marking queue.
            </span>
          </div>
          <button
            type="button"
            data-testid="jump-to-trainer-btn"
            onClick={() => setActiveView('trainer')}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-500"
          >
            Open Trainer View
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Sidebar: Unit Progress Gate */}
        <aside className="min-w-0 space-y-4 lg:col-span-3">
          <div className="rounded-xl border border-[#243244] bg-[#111822] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-emerald-400">
                ICT50220
              </span>
              <span className="rounded border border-[#243244] bg-[#0B1117] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                Student: Lachlan Reid
              </span>
            </div>
            <h1 className="mt-2 text-sm font-semibold text-slate-100">
              ICTCYS407 — Gather, analyse and interpret threat data
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Release 1 • 2-step gated unit delivery (Outcome Standard 1.1)
            </p>

            {/* 2-Step Gate List */}
            <div className="mt-4 space-y-2.5">
              {/* Step 1 */}
              <button
                type="button"
                data-testid="student-step-1-btn"
                onClick={() => setStudentStep(1)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  ws.activeStep === 1
                    ? 'border-emerald-500/50 bg-[#161F2C]'
                    : 'border-[#1F2937] bg-[#0B1117] hover:border-[#2B3748]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {ws.learningCompleted ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-400"
                        strokeWidth={1.75}
                      />
                    ) : (
                      <BookOpen
                        className="h-4 w-4 text-cyan-400"
                        strokeWidth={1.5}
                      />
                    )}
                    <span className="text-xs font-semibold text-slate-100">
                      Step 1: Learning Module
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    {learningProgressPct}%
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Ungraded • Prerequisite</span>
                  <span className="inline-flex items-center gap-1 font-mono text-slate-400">
                    <Clock className="h-3 w-3" strokeWidth={1.5} />
                    {formatTimer(ws.telemetry.learningSeconds)}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1F2937]">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${learningProgressPct}%` }}
                  />
                </div>
              </button>

              {/* Step 2 */}
              <button
                type="button"
                data-testid="student-step-2-btn"
                disabled={!ws.learningCompleted}
                onClick={() => setStudentStep(2)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  !ws.learningCompleted
                    ? 'cursor-not-allowed border-[#1F2937] bg-[#0B1117]/70 opacity-75'
                    : ws.activeStep === 2
                      ? 'border-emerald-500/50 bg-[#161F2C]'
                      : 'border-[#243244] bg-[#0B1117] hover:border-emerald-500/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {ws.learningCompleted ? (
                      <Terminal
                        className="h-4 w-4 text-emerald-400"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Lock
                        className="h-4 w-4 text-amber-400"
                        strokeWidth={1.5}
                      />
                    )}
                    <span className="text-xs font-semibold text-slate-100">
                      Step 2: Graded Lab Assessment
                    </span>
                  </div>
                  <span
                    data-testid="step-2-lock-status"
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      ws.learningCompleted
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {ws.learningCompleted ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                  {ws.learningCompleted
                    ? 'SIEM Threat Hunt & Triage Report active.'
                    : 'Complete the Learning Module and knowledge check to unlock graded assessment — prevents assessment-only shortcuts under Outcome Standard 1.1.'}
                </p>
                {ws.learningCompleted && (
                  <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>Lab session time</span>
                    <span>{formatTimer(ws.telemetry.labSeconds)}</span>
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Official ICTCYS407 Performance Criteria Accordion */}
          <div className="rounded-xl border border-[#1F2937] bg-[#111822]">
            <button
              type="button"
              onClick={() => setShowCriteriaRef((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-slate-300 hover:text-white"
            >
              <span>ICTCYS407 Elements & PCs</span>
              {showCriteriaRef ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>
            {showCriteriaRef && (
              <div className="space-y-3 border-t border-[#1F2937] px-4 py-3 text-[11px] text-slate-400">
                {ICTCYS407_ELEMENTS.map((el) => (
                  <div key={el.id}>
                    <div className="font-semibold text-slate-200">
                      Element {el.number}: {el.title}
                    </div>
                    <ul className="mt-1 space-y-1">
                      {el.criteria.map((pc) => (
                        <li key={pc.code} className="leading-snug">
                          <span className="font-mono text-emerald-400">
                            {pc.code}
                          </span>{' '}
                          {pc.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Pane */}
        <div className="min-w-0 lg:col-span-9">
          {ws.activeStep === 1 ? (
            /* STEP 1: UNGRADED LEARNING MODULE */
            <div className="space-y-5" data-testid="student-learning-module">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#243244] bg-[#111822] p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                      STEP 1 • UNGRADED LEARNING
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {ws.completedSectionIds.length}/{LEARNING_SECTIONS.length}{' '}
                      sections • {correctQuizCount}/
                      {KNOWLEDGE_CHECK_QUESTIONS.length} checks passed
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-slate-100">
                    Threat Data Collection, Triage & Remediation Foundations
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Review the 3 technical modules and pass both knowledge
                    checks below to unlock the graded ICTCYS407 SIEM Threat Hunt
                    assessment.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="quick-complete-learning-btn"
                  onClick={quickCompleteLearning}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3748] bg-[#161F2C] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  <FastForward className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Quick-Complete Learning (Demo Shortcut)
                </button>
              </div>

              {/* 3 Technical Micro-Sections */}
              <div className="space-y-4">
                {LEARNING_SECTIONS.map((sec) => {
                  const isRead = ws.completedSectionIds.includes(sec.id);
                  return (
                    <article
                      key={sec.id}
                      className="rounded-xl border border-[#243244] bg-[#111822] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-cyan-400">
                              {sec.pcMapping}
                            </span>
                            <span className="text-slate-600">•</span>
                            <span className="text-[11px] text-slate-400">
                              ~{sec.durationMinutes} mins reading
                            </span>
                          </div>
                          <h3 className="mt-1 text-base font-semibold text-slate-100">
                            {sec.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => markSectionRead(sec.id)}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                            isRead
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                              : 'border-[#2B3748] bg-[#161F2C] text-slate-300 hover:border-emerald-500/40 hover:text-white'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {isRead ? 'Reviewed' : 'Mark Reviewed'}
                        </button>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                        {sec.summary}
                      </p>

                      <ul className="mt-3 space-y-2 border-t border-[#1F2937] pt-3 text-xs leading-relaxed text-slate-300">
                        {sec.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 rounded-lg border border-[#1F2937] bg-[#0B1117] px-3.5 py-2.5 text-xs text-slate-300">
                        <span className="font-semibold text-emerald-400">
                          Operational Rule:
                        </span>{' '}
                        {sec.keyTakeaway}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Knowledge Check Gate */}
              <div className="rounded-xl border border-[#243244] bg-[#111822] p-5">
                <div className="mb-4">
                  <h3 className="text-base font-semibold text-slate-100">
                    Formative Knowledge Check (Required to Unlock Lab)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Answer both operational scenarios correctly to verify
                    readiness for the graded SIEM threat hunt.
                  </p>
                </div>

                <div className="space-y-5">
                  {KNOWLEDGE_CHECK_QUESTIONS.map((q, qIdx) => {
                    const selected = ws.quizAnswers[q.id];
                    const hasAnswered = typeof selected === 'number';
                    const isCorrect = selected === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        data-testid={`knowledge-check-${q.id}`}
                        className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-4"
                      >
                        <p className="text-sm font-medium text-slate-100">
                          <span className="mr-1.5 font-mono text-cyan-400">
                            Q{qIdx + 1}.
                          </span>
                          {q.prompt}
                        </p>
                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const isPicked = selected === optIdx;
                            let optStyle =
                              'border-[#243244] bg-[#111822] text-slate-300 hover:border-slate-500';
                            if (isPicked && isCorrect) {
                              optStyle =
                                'border-emerald-500 bg-emerald-500/15 text-emerald-200';
                            } else if (isPicked && !isCorrect) {
                              optStyle =
                                'border-red-500 bg-red-500/15 text-red-200';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                data-testid={`quiz-${q.id}-opt-${optIdx}`}
                                onClick={() =>
                                  answerKnowledgeCheck(q.id, optIdx)
                                }
                                className={`flex w-full items-start gap-2.5 rounded-md border px-3 py-2.5 text-left text-xs transition-colors ${optStyle}`}
                              >
                                <span className="mt-0.5 font-mono text-[11px] opacity-75">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {hasAnswered && (
                          <div
                            className={`mt-3 rounded-md border px-3 py-2 text-xs leading-relaxed ${
                              isCorrect
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                                : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                            }`}
                          >
                            <strong>
                              {isCorrect ? 'Correct:' : 'Not quite:'}
                            </strong>{' '}
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {ws.learningCompleted && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
                    <div className="flex items-center gap-2.5 text-xs text-emerald-200">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-400"
                        strokeWidth={1.75}
                      />
                      <span>
                        Learning Module 100% Complete. Step 2 (Graded SIEM Lab
                        Assessment) is now unlocked.
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="proceed-to-lab-btn"
                      onClick={() => setStudentStep(2)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
                    >
                      Launch Graded SIEM Lab
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* STEP 2: GRADED SIEM LAB ASSESSMENT */
            <div className="space-y-5" data-testid="student-siem-lab">
              {/* Lab Header */}
              <div className="rounded-xl border border-[#243244] bg-[#111822] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                        STEP 2 • GRADED ASSESSMENT
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        SIEM Dataset: syd-prod-2026-12-28 (18 events)
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-slate-100">
                      Interactive SIEM Firewall & Application Log Analyser
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Inspect raw payloads, separate true security threats (3)
                      from authorised false positives, document your triage
                      report, and attach a 60-second walkthrough.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="rounded border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-red-300">
                      Threats Flagged: {flaggedThreatIds.length}
                    </span>
                    <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-cyan-300">
                      Benign Verified: {flaggedBenignIds.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 xl:grid-cols-12 xl:items-start">
                {/* SIEM Table + Payload Inspector (7 cols) */}
                <div className="min-w-0 space-y-4 xl:col-span-7">
                  {/* Filter Bar */}
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#243244] bg-[#111822] p-3">
                    <div className="relative min-w-[180px] flex-1">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                        strokeWidth={1.5}
                      />
                      <input
                        type="text"
                        data-testid="siem-search-input"
                        value={searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        placeholder="Filter by IP, URI, payload, or log ID..."
                        className="w-full rounded-md border border-[#243244] bg-[#0B1117] py-1.5 pr-3 pl-8 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Filter
                        className="h-3.5 w-3.5 text-slate-500"
                        strokeWidth={1.5}
                      />
                      <select
                        aria-label="Filter by severity"
                        data-testid="siem-severity-filter"
                        value={severityFilter}
                        onChange={(e) =>
                          handleSeverityFilterChange(
                            e.target.value as 'All' | SiemSeverity,
                          )
                        }
                        className="rounded-md border border-[#243244] bg-[#0B1117] px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="All">Severity: All</option>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Info">Info</option>
                      </select>

                      <select
                        aria-label="Filter by protocol"
                        data-testid="siem-protocol-filter"
                        value={protocolFilter}
                        onChange={(e) =>
                          handleProtocolFilterChange(
                            e.target.value as 'All' | SiemProtocol,
                          )
                        }
                        className="rounded-md border border-[#243244] bg-[#0B1117] px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="All">Protocol: All</option>
                        <option value="HTTP/HTTPS">HTTP/HTTPS</option>
                        <option value="SSH">SSH</option>
                        <option value="TCP">TCP</option>
                      </select>
                    </div>
                  </div>

                  {/* Log Rows Table */}
                  <div className="overflow-hidden rounded-xl border border-[#243244] bg-[#111822]">
                    <div className="max-h-[400px] overflow-x-auto overflow-y-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="sticky top-0 z-10 border-b border-[#243244] bg-[#161F2C] font-mono text-[11px] text-slate-400">
                          <tr>
                            <th className="px-3 py-2.5">Log ID / Time</th>
                            <th className="px-3 py-2.5">Sev</th>
                            <th className="px-3 py-2.5">Source -&gt; Dest</th>
                            <th className="px-3 py-2.5">Event Summary</th>
                            <th className="px-3 py-2.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1F2937]">
                          {filteredLogs.map((row) => {
                            const flag =
                              ws.flaggedLogs[row.id] ?? 'unreviewed';
                            const isSelected = inspectedLog?.id === row.id;
                            return (
                              <tr
                                key={row.id}
                                data-testid={`siem-row-${row.id}`}
                                onClick={() => handleSelectLog(row)}
                                className={`cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#182230]'
                                    : 'hover:bg-[#141D29]'
                                }`}
                              >
                                <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono">
                                  <div className="font-semibold text-slate-200">
                                    {row.id}
                                  </div>
                                  <div className="text-[10px] text-slate-500">
                                    {row.timestamp.slice(11, 19)} UTC
                                  </div>
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 align-top">
                                  <span
                                    className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] ${severityBadgeClass(
                                      row.severity,
                                    )}`}
                                  >
                                    {row.severity}
                                  </span>
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono text-[11px] text-slate-300">
                                  <div>{row.sourceIp}</div>
                                  <div className="text-[10px] text-slate-500">
                                    -&gt; {row.destIp}:{row.port}
                                  </div>
                                </td>
                                <td className="px-3 py-2.5 align-top text-slate-300">
                                  <div className="line-clamp-2 leading-snug">
                                    {row.summary}
                                  </div>
                                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                                    {row.sourceSystem} • {row.protocol}
                                  </div>
                                </td>
                                <td
                                  className="whitespace-nowrap px-3 py-2.5 text-right align-top"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      data-testid={`flag-threat-${row.id}`}
                                      onClick={() =>
                                        setLogFlag(
                                          row.id,
                                          flag === 'threat'
                                            ? 'unreviewed'
                                            : 'threat',
                                        )
                                      }
                                      title="Flag as Threat"
                                      className={`rounded border px-2 py-1 text-[10px] font-medium transition-colors ${
                                        flag === 'threat'
                                          ? 'border-red-500 bg-red-500/20 text-red-200'
                                          : 'border-[#243244] bg-[#0B1117] text-slate-400 hover:border-red-500/50 hover:text-red-300'
                                      }`}
                                    >
                                      Threat
                                    </button>
                                    <button
                                      type="button"
                                      data-testid={`flag-benign-${row.id}`}
                                      onClick={() =>
                                        setLogFlag(
                                          row.id,
                                          flag === 'benign'
                                            ? 'unreviewed'
                                            : 'benign',
                                        )
                                      }
                                      title="Mark Benign (False Positive)"
                                      className={`rounded border px-2 py-1 text-[10px] font-medium transition-colors ${
                                        flag === 'benign'
                                          ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                                          : 'border-[#243244] bg-[#0B1117] text-slate-400 hover:border-cyan-500/50 hover:text-cyan-300'
                                      }`}
                                    >
                                      Benign
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredLogs.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="px-4 py-8 text-center text-xs text-slate-500"
                              >
                                No log entries match your current filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Raw Log Payload Inspector Drawer */}
                  {inspectedLog && (
                    <div
                      data-testid="raw-payload-inspector"
                      className="rounded-xl border border-[#243244] bg-[#111822] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
                        <div className="flex items-center gap-2">
                          <Terminal
                            className="h-4 w-4 text-emerald-400"
                            strokeWidth={1.5}
                          />
                          <span className="font-mono text-xs font-semibold text-slate-100">
                            Raw Payload Inspector — {inspectedLog.id}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${severityBadgeClass(
                              inspectedLog.severity,
                            )}`}
                          >
                            {inspectedLog.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setLogFlag(
                                inspectedLog.id,
                                ws.flaggedLogs[inspectedLog.id] === 'threat'
                                  ? 'unreviewed'
                                  : 'threat',
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
                              ws.flaggedLogs[inspectedLog.id] === 'threat'
                                ? 'border-red-500 bg-red-500/20 text-red-200'
                                : 'border-[#2B3748] bg-[#161F2C] text-slate-300 hover:border-red-500/50'
                            }`}
                          >
                            <Flag className="h-3 w-3" strokeWidth={1.5} />
                            {ws.flaggedLogs[inspectedLog.id] === 'threat'
                              ? 'Flagged as Threat'
                              : 'Flag as Threat'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setLogFlag(
                                inspectedLog.id,
                                ws.flaggedLogs[inspectedLog.id] === 'benign'
                                  ? 'unreviewed'
                                  : 'benign',
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
                              ws.flaggedLogs[inspectedLog.id] === 'benign'
                                ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                                : 'border-[#2B3748] bg-[#161F2C] text-slate-300 hover:border-cyan-500/50'
                            }`}
                          >
                            <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
                            {ws.flaggedLogs[inspectedLog.id] === 'benign'
                              ? 'Marked Benign'
                              : 'Mark Benign (FP)'}
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
                        <div className="rounded bg-[#0B1117] px-2.5 py-1.5">
                          <span className="block text-[10px] text-slate-500">
                            SYSTEM
                          </span>
                          <span className="text-slate-200">
                            {inspectedLog.sourceSystem}
                          </span>
                        </div>
                        <div className="rounded bg-[#0B1117] px-2.5 py-1.5">
                          <span className="block text-[10px] text-slate-500">
                            SOURCE IP
                          </span>
                          <span className="text-slate-200">
                            {inspectedLog.sourceIp}
                          </span>
                        </div>
                        <div className="rounded bg-[#0B1117] px-2.5 py-1.5">
                          <span className="block text-[10px] text-slate-500">
                            DESTINATION
                          </span>
                          <span className="text-slate-200">
                            {inspectedLog.destIp}:{inspectedLog.port}
                          </span>
                        </div>
                        <div className="rounded bg-[#0B1117] px-2.5 py-1.5">
                          <span className="block text-[10px] text-slate-500">
                            ACTION
                          </span>
                          <span className="text-slate-200">
                            {inspectedLog.action}
                          </span>
                        </div>
                      </div>

                      <pre className="mt-3 overflow-x-auto rounded-lg border border-[#1F2937] bg-[#0B1117] p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all text-emerald-300">
                        {inspectedLog.rawPayload}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Right-Hand Evidence Submission Panel (5 cols) */}
                <div className="min-w-0 space-y-4 xl:col-span-5">
                  <div className="rounded-xl border border-[#243244] bg-[#111822] p-4 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
                      <h3 className="text-sm font-semibold text-slate-100">
                        Assessment Evidence Submission
                      </h3>
                      <span className="font-mono text-[11px] text-slate-400">
                        ICTCYS407 Task 1
                      </span>
                    </div>

                    {/* Discovered Threat Counter */}
                    <div className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">
                          Flagged Threat Logs (minimum 3)
                        </span>
                        <span
                          data-testid="flagged-threat-count"
                          className={`font-mono font-semibold ${
                            flaggedThreatIds.length >= 3
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {flaggedThreatIds.length} / 3+
                        </span>
                      </div>
                      {flaggedThreatIds.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {flaggedThreatIds.map((id) => (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1 rounded border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-[11px] text-red-300"
                            >
                              <ShieldAlert
                                className="h-3 w-3"
                                strokeWidth={1.5}
                              />
                              {id}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          Inspect SIEM logs on the left and click &ldquo;Threat&rdquo;
                          on confirmed anomalies.
                        </p>
                      )}
                    </div>

                    {/* Structured Triage Report Textarea */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label
                          htmlFor="triage-report-input"
                          className="text-xs font-medium text-slate-200"
                        >
                          Triage Report & Remediation Recommendations
                        </label>
                        <button
                          type="button"
                          data-testid="load-sample-report-btn"
                          onClick={loadSampleTriageResponse}
                          className="rounded border border-[#2B3748] bg-[#161F2C] px-2 py-0.5 text-[11px] text-cyan-300 transition-colors hover:border-cyan-500/50"
                        >
                          Load Sample Student Response
                        </button>
                      </div>
                      <textarea
                        id="triage-report-input"
                        data-testid="triage-report-textarea"
                        rows={8}
                        value={ws.triageReport}
                        onPaste={(e) => {
                          const pasted = e.clipboardData.getData('text');
                          if (pasted.length > 0) {
                            updateTriageReport(ws.triageReport, {
                              pastedChars: pasted.length,
                            });
                          }
                        }}
                        onChange={(e) => {
                          const next = e.target.value;
                          const delta = Math.max(
                            0,
                            next.length - ws.triageReport.length,
                          );
                          updateTriageReport(next, {
                            typedDelta: delta <= 25 ? delta : 0,
                          });
                        }}
                        placeholder="Document your log sources (Element 1), confirmed threats vs. false positives (Element 2), risk likelihood/impact ratings, concrete remediation actions for each threat, and stakeholder distribution (Element 3)..."
                        className="w-full rounded-lg border border-[#243244] bg-[#0B1117] p-3 font-mono text-xs leading-relaxed text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                      <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                        <span>
                          Telemetry active: {ws.telemetry.inspectedLogIds.length}{' '}
                          logs inspected • {ws.telemetry.pasteEvents} paste
                          event(s)
                        </span>
                        <span className="font-mono">
                          {ws.triageReport.trim().length} chars
                        </span>
                      </div>
                    </div>

                    {/* 60-Second Walkthrough Video Verification */}
                    <div className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                          <Video
                            className="h-3.5 w-3.5 text-cyan-400"
                            strokeWidth={1.5}
                          />
                          60-Second Walkthrough Verification
                        </div>
                        {ws.walkthrough && (
                          <span className="font-mono text-[10px] text-emerald-400">
                            ATTACHED ({ws.walkthrough.durationLabel})
                          </span>
                        )}
                      </div>

                      {!ws.walkthrough ? (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            data-testid="attach-simulated-walkthrough-btn"
                            onClick={attachSimulatedWalkthrough}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                          >
                            <Video className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Record / Attach Simulated 60s Walkthrough
                          </button>

                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#243244] bg-[#161F2C] px-3 py-2 text-xs text-slate-300 hover:border-slate-500"
                          >
                            <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Upload File
                          </button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="video/*,audio/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) attachCustomWalkthrough(file.name);
                            }}
                          />
                        </div>
                      ) : (
                        <div
                          className="mt-2.5 space-y-2.5"
                          data-testid="walkthrough-preview-card"
                        >
                          <div className="flex items-center justify-between rounded border border-[#243244] bg-[#111822] px-3 py-2">
                            <div className="min-w-0">
                              <div className="truncate font-mono text-[11px] text-slate-200">
                                {ws.walkthrough.fileName}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                Attached {ws.walkthrough.attachedAt}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setIsPlayingWalkthrough((p) => !p)
                              }
                              className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-cyan-500/20"
                            >
                              {isPlayingWalkthrough ? (
                                <>
                                  <Pause
                                    className="h-3 w-3"
                                    strokeWidth={1.75}
                                  />
                                  Pause
                                </>
                              ) : (
                                <>
                                  <Play
                                    className="h-3 w-3"
                                    strokeWidth={1.75}
                                  />
                                  Preview
                                </>
                              )}
                            </button>
                          </div>

                          <div className="max-h-28 space-y-1 overflow-y-auto rounded border border-[#1F2937] bg-[#0B1117] p-2">
                            {ws.walkthrough.transcript.map((line, idx) => (
                              <button
                                key={line.timestamp}
                                type="button"
                                onClick={() => setActiveTranscriptIdx(idx)}
                                className={`flex w-full items-start gap-2 rounded px-1.5 py-1 text-left text-[11px] transition-colors ${
                                  activeTranscriptIdx === idx
                                    ? 'bg-[#182230] text-emerald-200'
                                    : 'text-slate-400 hover:bg-[#111822]'
                                }`}
                              >
                                <span className="shrink-0 font-mono text-[10px] text-cyan-400">
                                  {line.timestamp}
                                </span>
                                <span className="leading-snug">
                                  {line.text}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mandatory Student Authenticity Declaration */}
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#243244] bg-[#0B1117] p-3 text-xs">
                      <input
                        type="checkbox"
                        data-testid="authenticity-checkbox"
                        checked={ws.authenticityDeclared}
                        onChange={(e) =>
                          setAuthenticityDeclared(e.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 rounded border-[#2B3748] bg-[#111822] accent-emerald-500"
                      />
                      <span className="leading-relaxed text-slate-300">
                        <strong className="font-medium text-slate-100">
                          Student Authenticity Declaration:
                        </strong>{' '}
                        I declare this SIEM analysis, triage report, and
                        walkthrough are my own genuine work. I acknowledge
                        automated assistive tools help organise submission
                        evidence, while all competency judgements are made
                        exclusively by a qualified human assessor.
                      </span>
                    </label>

                    {/* Requirements reminder if button disabled */}
                    {!canSubmitAssessment && (
                      <div className="flex items-start gap-2 rounded-md border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                          strokeWidth={1.5}
                        />
                        <span>
                          To submit: flag at least 3 threat logs, enter your
                          triage report, attach the 60s walkthrough, and tick
                          the authenticity declaration.
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      data-testid="submit-assessment-btn"
                      disabled={!canSubmitAssessment}
                      onClick={handleSubmit}
                      className={`flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                        canSubmitAssessment
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'cursor-not-allowed bg-[#1F2937] text-slate-500'
                      }`}
                    >
                      <FileCheck2 className="h-4 w-4" strokeWidth={1.5} />
                      Submit to Assessor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

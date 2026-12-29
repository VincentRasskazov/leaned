import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Pause, Play, Search, Upload } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SIEM_LOGS } from '../data/siemLogs';
import {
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

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SiemSeverity>(
    'All',
  );
  const [protocolFilter, setProtocolFilter] = useState<'All' | SiemProtocol>(
    'All',
  );
  const [inspectedLog, setInspectedLog] = useState<SiemLogRow>(SIEM_LOGS[2]);
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(false);
  const [activeTranscriptIdx, setActiveTranscriptIdx] = useState(0);
  const [submittedBannerId, setSubmittedBannerId] = useState<string | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      tickStudentTimer();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tickStudentTimer]);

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

  const severityDotClass = (sev: SiemSeverity) => {
    switch (sev) {
      case 'Critical':
        return 'bg-red-500';
      case 'High':
        return 'bg-amber-400';
      case 'Medium':
        return 'bg-sky-400';
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-white lg:flex">
      {/* Slim 240px Sidebar */}
      <aside className="flex shrink-0 flex-col justify-between border-b border-slate-200 bg-[#F8FAFC] p-5 lg:w-60 lg:border-r lg:border-b-0">
        <div>
          <div className="text-xs font-medium text-slate-500">ICT50220</div>
          <h1 className="mt-1 text-sm font-semibold text-slate-900">
            ICTCYS407
          </h1>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Gather, analyse and interpret threat data
          </p>

          <nav className="mt-6 space-y-1" aria-label="Unit steps">
            <button
              type="button"
              data-testid="student-step-1-btn"
              onClick={() => setStudentStep(1)}
              className={`w-full rounded-md px-3 py-2 text-left transition-colors ${
                ws.activeStep === 1
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-medium">
                <span>1. Learning guide</span>
                <span className="font-mono text-xs text-slate-500">
                  {learningProgressPct}%
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                {formatTimer(ws.telemetry.learningSeconds)} elapsed
              </div>
            </button>

            <button
              type="button"
              data-testid="student-step-2-btn"
              disabled={!ws.learningCompleted}
              onClick={() => setStudentStep(2)}
              className={`w-full rounded-md px-3 py-2 text-left transition-colors ${
                !ws.learningCompleted
                  ? 'cursor-not-allowed text-slate-400'
                  : ws.activeStep === 2
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-medium">
                <span>2. Practical assessment</span>
                {!ws.learningCompleted && (
                  <Lock
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    strokeWidth={1.5}
                  />
                )}
              </div>
              <div
                data-testid="step-2-lock-status"
                className="mt-0.5 text-[11px] text-slate-400"
              >
                {ws.learningCompleted
                  ? `${formatTimer(ws.telemetry.labSeconds)} in lab`
                  : 'Locked until Step 1 complete'}
              </div>
            </button>
          </nav>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <button
            type="button"
            data-testid="quick-complete-learning-btn"
            onClick={quickCompleteLearning}
            className="text-xs text-slate-500 transition-colors hover:text-slate-900"
          >
            Skip to lab (demo)
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="min-w-0 flex-1">
        {submittedBannerId && (
          <div
            data-testid="submission-success-toast"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8FAFC] px-6 py-3 text-sm"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
              <span>
                Assessment submitted ({submittedBannerId}). Available now in the
                assessor queue.
              </span>
            </div>
            <button
              type="button"
              data-testid="jump-to-trainer-btn"
              onClick={() => setActiveView('trainer')}
              className="text-sm font-medium text-[#1D4ED8] hover:text-blue-800"
            >
              Open Trainer view
            </button>
          </div>
        )}

        {ws.activeStep === 1 ? (
          /* STEP 1: EDITORIAL LEARNING GUIDE */
          <div
            data-testid="student-learning-module"
            className="mx-auto max-w-2xl px-6 py-10 sm:px-8"
          >
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Threat data collection, analysis and reporting
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Read through the three short sections and pass both knowledge
              checks below to unlock the graded SIEM lab.
            </p>

            <div className="mt-10 divide-y divide-slate-200 border-t border-slate-200">
              {LEARNING_SECTIONS.map((sec) => {
                const isRead = ws.completedSectionIds.includes(sec.id);
                return (
                  <article key={sec.id} className="py-8">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-semibold text-slate-900">
                        {sec.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => markSectionRead(sec.id)}
                        className={`shrink-0 text-xs font-medium ${
                          isRead
                            ? 'text-[#15803D]'
                            : 'text-[#1D4ED8] hover:text-blue-800'
                        }`}
                      >
                        {isRead ? 'Read' : 'Mark read'}
                      </button>
                    </div>
                    <p className="mt-2.5 text-sm leading-7 text-slate-600">
                      {sec.summary}
                    </p>
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                      {sec.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            {/* Knowledge Checks */}
            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-base font-semibold text-slate-900">
                Knowledge check
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Answer both questions correctly to unlock Step 2.
              </p>

              <div className="mt-6 space-y-8">
                {KNOWLEDGE_CHECK_QUESTIONS.map((q, qIdx) => {
                  const selected = ws.quizAnswers[q.id];
                  const hasAnswered = typeof selected === 'number';
                  const isCorrect = selected === q.correctIndex;

                  return (
                    <fieldset key={q.id} data-testid={`knowledge-check-${q.id}`}>
                      <legend className="text-sm font-medium leading-6 text-slate-900">
                        {qIdx + 1}. {q.prompt}
                      </legend>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isPicked = selected === optIdx;
                          return (
                            <label
                              key={optIdx}
                              data-testid={`quiz-${q.id}-opt-${optIdx}`}
                              className={`flex cursor-pointer items-start gap-3 rounded-md border px-3.5 py-2.5 text-sm transition-colors ${
                                isPicked
                                  ? 'border-slate-900 bg-slate-50 text-slate-900'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={isPicked}
                                onChange={() =>
                                  answerKnowledgeCheck(q.id, optIdx)
                                }
                                className="mt-1 h-3.5 w-3.5 accent-slate-900"
                              />
                              <span className="leading-snug">{opt}</span>
                            </label>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <p
                          className={`mt-2.5 text-xs leading-relaxed ${
                            isCorrect ? 'text-[#15803D]' : 'text-[#B45309]'
                          }`}
                        >
                          {isCorrect ? 'Correct. ' : 'Try again. '}
                          {q.explanation}
                        </p>
                      )}
                    </fieldset>
                  );
                })}
              </div>

              {ws.learningCompleted && (
                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
                  <span className="text-sm font-medium text-[#15803D]">
                    Learning guide complete.
                  </span>
                  <button
                    type="button"
                    data-testid="proceed-to-lab-btn"
                    onClick={() => setStudentStep(2)}
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Open practical assessment
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* STEP 2: PRACTICAL SIEM ASSESSMENT (~65% / 35% SPLIT) */
          <div
            data-testid="student-siem-lab"
            className="grid min-w-0 xl:grid-cols-[1.85fr_1fr]"
          >
            {/* Left Column: SIEM Log Table + Raw Payload Inspector (Dark Code Surface) */}
            <div className="min-w-0 p-6 sm:p-8 xl:border-r xl:border-slate-200">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    SIEM log analyser
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Inspect payloads, flag the 3 real threats, and mark
                    authorised noise as benign.
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  18 events · syd-prod-2026-12-28
                </span>
              </div>

              {/* Compact Filter Toolbar */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <div className="relative min-w-[180px] flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    data-testid="siem-search-input"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Filter IP, endpoint, payload, or log ID"
                    className="w-full rounded-md border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by severity"
                  data-testid="siem-severity-filter"
                  value={severityFilter}
                  onChange={(e) =>
                    handleSeverityFilterChange(
                      e.target.value as 'All' | SiemSeverity,
                    )
                  }
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All">All severities</option>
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
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
                >
                  <option value="All">All protocols</option>
                  <option value="HTTP/HTTPS">HTTP/HTTPS</option>
                  <option value="SSH">SSH</option>
                  <option value="TCP">TCP</option>
                </select>
              </div>

              {/* Embedded Dark-Slate SIEM Code/Log Panel */}
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-800 bg-[#0F172A] text-slate-200">
                <div className="max-h-[370px] overflow-x-auto overflow-y-auto">
                  <table className="w-full border-collapse text-left font-mono text-xs">
                    <thead className="sticky top-0 z-10 border-b border-slate-800 bg-[#0B1222] text-[11px] text-slate-400">
                      <tr>
                        <th className="px-3 py-2.5 font-medium">Log / Time</th>
                        <th className="px-3 py-2.5 font-medium">Sev</th>
                        <th className="px-3 py-2.5 font-medium">Source</th>
                        <th className="px-3 py-2.5 font-medium">Event</th>
                        <th className="px-3 py-2.5 text-right font-medium">
                          Classify
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {filteredLogs.map((row) => {
                        const flag = ws.flaggedLogs[row.id] ?? 'unreviewed';
                        const isSelected = inspectedLog.id === row.id;
                        return (
                          <tr
                            key={row.id}
                            data-testid={`siem-row-${row.id}`}
                            onClick={() => handleSelectLog(row)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-slate-800/80'
                                : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="whitespace-nowrap px-3 py-2 align-top">
                              <div className="text-slate-100">{row.id}</div>
                              <div className="text-[10px] text-slate-500">
                                {row.timestamp.slice(11, 19)}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 align-top">
                              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${severityDotClass(
                                    row.severity,
                                  )}`}
                                />
                                {row.severity}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 align-top text-[11px] text-slate-300">
                              {row.sourceIp}
                              <div className="text-[10px] text-slate-500">
                                → {row.destIp}:{row.port}
                              </div>
                            </td>
                            <td className="px-3 py-2 align-top font-sans text-xs text-slate-300">
                              <div className="line-clamp-2 leading-snug">
                                {row.summary}
                              </div>
                            </td>
                            <td
                              className="whitespace-nowrap px-3 py-2 text-right align-top"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1 font-sans">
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
                                  className={`rounded px-2 py-0.5 text-[11px] transition-colors ${
                                    flag === 'threat'
                                      ? 'bg-red-600 text-white'
                                      : 'border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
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
                                  className={`rounded px-2 py-0.5 text-[11px] transition-colors ${
                                    flag === 'benign'
                                      ? 'bg-slate-600 text-white'
                                      : 'border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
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
                            className="px-4 py-8 text-center font-sans text-xs text-slate-500"
                          >
                            No matching log entries.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Raw Payload Inspector */}
                <div
                  data-testid="raw-payload-inspector"
                  className="border-t border-slate-800 bg-[#0B1222] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-xs text-slate-300">
                      {inspectedLog.id} · {inspectedLog.sourceSystem} ·{' '}
                      {inspectedLog.protocol}
                    </div>
                    <div className="flex items-center gap-2">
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
                        className={`rounded px-2.5 py-1 text-xs font-medium ${
                          ws.flaggedLogs[inspectedLog.id] === 'threat'
                            ? 'bg-red-600 text-white'
                            : 'border border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        Flag as threat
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
                        className={`rounded px-2.5 py-1 text-xs font-medium ${
                          ws.flaggedLogs[inspectedLog.id] === 'benign'
                            ? 'bg-slate-600 text-white'
                            : 'border border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        Mark benign
                      </button>
                    </div>
                  </div>
                  <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all text-slate-300">
                    {inspectedLog.rawPayload}
                  </pre>
                </div>
              </div>
            </div>

            {/* Right Column: Clean White Submission Panel with Hairlines */}
            <div className="min-w-0 p-6 sm:p-8">
              <h3 className="text-base font-semibold text-slate-900">
                Evidence submission
              </h3>

              {/* Flagged Summary */}
              <div className="mt-5 border-b border-slate-200 pb-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    Flagged threats (min. 3)
                  </span>
                  <span
                    data-testid="flagged-threat-count"
                    className={`font-mono font-medium ${
                      flaggedThreatIds.length >= 3
                        ? 'text-[#15803D]'
                        : 'text-slate-500'
                    }`}
                  >
                    {flaggedThreatIds.length} / 3+
                  </span>
                </div>
                {flaggedThreatIds.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-slate-800">
                    {flaggedThreatIds.map((id) => (
                      <span key={id} className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#B91C1C]" />
                        {id}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-500">
                    No threats flagged yet.
                  </p>
                )}
                {flaggedBenignIds.length > 0 && (
                  <p className="mt-1.5 text-xs text-slate-500">
                    Benign verified:{' '}
                    <span className="font-mono">
                      {flaggedBenignIds.join(', ')}
                    </span>
                  </p>
                )}
              </div>

              {/* Triage Report */}
              <div className="border-b border-slate-200 py-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="triage-report-input"
                    className="text-xs font-medium text-slate-700"
                  >
                    Triage report &amp; recommendations
                  </label>
                  <button
                    type="button"
                    data-testid="load-sample-report-btn"
                    onClick={loadSampleTriageResponse}
                    className="text-xs font-medium text-[#1D4ED8] hover:text-blue-800"
                  >
                    Fill sample response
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
                  placeholder="Document log sources, confirmed threats vs. false positives, risk impact, and remediation steps..."
                  className="w-full rounded-md border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    {ws.telemetry.inspectedLogIds.length} payloads inspected
                  </span>
                  <span className="font-mono">
                    {ws.triageReport.trim().length} chars
                  </span>
                </div>
              </div>

              {/* 60s Walkthrough */}
              <div className="border-b border-slate-200 py-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    60-second walkthrough
                  </span>
                  {ws.walkthrough && (
                    <span className="font-mono text-[#15803D]">
                      {ws.walkthrough.durationLabel} attached
                    </span>
                  )}
                </div>

                {!ws.walkthrough ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="attach-simulated-walkthrough-btn"
                      onClick={attachSimulatedWalkthrough}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                    >
                      Attach simulated 60s recording
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-blue-800"
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Upload file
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
                    data-testid="walkthrough-preview-card"
                    className="mt-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-mono text-slate-700">
                        {ws.walkthrough.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsPlayingWalkthrough((p) => !p)}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-blue-800"
                      >
                        {isPlayingWalkthrough ? (
                          <>
                            <Pause className="h-3 w-3" strokeWidth={1.75} />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" strokeWidth={1.75} />
                            Preview
                          </>
                        )}
                      </button>
                    </div>
                    <div className="max-h-24 space-y-1 overflow-y-auto rounded bg-slate-50 p-2 text-[11px] text-slate-600">
                      {ws.walkthrough.transcript.map((line, idx) => (
                        <button
                          key={line.timestamp}
                          type="button"
                          onClick={() => setActiveTranscriptIdx(idx)}
                          className={`flex w-full items-start gap-2 rounded px-1.5 py-0.5 text-left ${
                            activeTranscriptIdx === idx
                              ? 'bg-white text-slate-900'
                              : 'hover:text-slate-900'
                          }`}
                        >
                          <span className="shrink-0 font-mono text-[10px] text-slate-400">
                            {line.timestamp}
                          </span>
                          <span>{line.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Authenticity Declaration & Submit */}
              <div className="pt-5 space-y-4">
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
                  <input
                    type="checkbox"
                    data-testid="authenticity-checkbox"
                    checked={ws.authenticityDeclared}
                    onChange={(e) => setAuthenticityDeclared(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>
                    I confirm this triage report and walkthrough are my own
                    work. All competency judgements are made by a qualified
                    human assessor.
                  </span>
                </label>

                <button
                  type="button"
                  data-testid="submit-assessment-btn"
                  disabled={!canSubmitAssessment}
                  onClick={handleSubmit}
                  className={`w-full rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                    canSubmitAssessment
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                  }`}
                >
                  Submit assessment
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

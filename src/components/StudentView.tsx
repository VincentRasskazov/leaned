import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  FileText,
  Lock,
  Pause,
  Play,
  Search,
  Upload,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  ASSET_REGISTER,
  CHANGE_TICKETS,
  MINI_QUERY_SAMPLE,
  RAW_SIEM_EVENTS,
} from '../data/siemLogs';
import {
  AT1_WRITTEN_QUESTIONS,
  ICTCYS407_LESSONS,
  LIVE_CALL_SLOTS,
} from '../data/vetData';
import type {
  LogSourceSystem,
  RawSiemEvent,
  StructuredTriageReport,
  StudentSectionId,
} from '../types';

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const StudentView: React.FC = () => {
  const {
    state,
    setActiveView,
    setStudentSection,
    setAssessmentTab,
    answerLessonCheck,
    tickStudentTimer,
    updateAt1Answer,
    loadSampleAt1Answers,
    setLogFlag,
    recordLogInspection,
    recordFilterUse,
    recordSearchQuery,
    markChangeRegisterChecked,
    updateTriageField,
    loadSampleTriageResponse,
    setVerificationMode,
    attachSimulatedWalkthrough,
    attachCustomWalkthrough,
    setBookedCallSlot,
    setAuthenticityDeclared,
    submitLabAssessment,
  } = useAppState();

  const ws = state.studentWorkspace;

  // Lesson 1.3 mini-query sandbox state
  const [miniFilter, setMiniFilter] = useState<'all' | 'external' | 'large' | '401'>('all');

  // AT2 SIEM state
  const [at2SubTab, setAt2SubTab] = useState<'siem' | 'register'>('siem');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'All' | LogSourceSystem>('All');
  const [outcomeFilter, setOutcomeFilter] = useState<'All' | 'errors' | 'ok'>('All');
  const [inspectedLog, setInspectedLog] = useState<RawSiemEvent>(RAW_SIEM_EVENTS[0]);

  // AT3 walkthrough preview state
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(false);
  const [activeTranscriptIdx, setActiveTranscriptIdx] = useState(0);
  const [submittedBannerId, setSubmittedBannerId] = useState<string | null>(null);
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
    }, 2400);
    return () => window.clearInterval(id);
  }, [isPlayingWalkthrough, ws.walkthrough]);

  const completedLessonsCount = ICTCYS407_LESSONS.filter(
    (l) => ws.lessonCheckAnswers[l.check.id] === l.check.correctIndex,
  ).length;

  const activeLesson =
    ICTCYS407_LESSONS.find((l) => l.id === ws.activeSection) ?? null;

  const activeLessonIdx = activeLesson
    ? ICTCYS407_LESSONS.findIndex((l) => l.id === activeLesson.id)
    : -1;

  const miniQueryRows = useMemo(() => {
    return MINI_QUERY_SAMPLE.filter((r) => {
      if (miniFilter === 'external') return !r.src.startsWith('10.0.');
      if (miniFilter === 'large') return r.bytes.includes('MB');
      if (miniFilter === '401') return r.status >= 400;
      return true;
    });
  }, [miniFilter]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RAW_SIEM_EVENTS.filter((row) => {
      if (sourceFilter !== 'All' && row.source !== sourceFilter) return false;
      if (outcomeFilter === 'errors') {
        const isErr = /500|401|FAILED|DENY/i.test(row.outcome);
        if (!isErr) return false;
      } else if (outcomeFilter === 'ok') {
        const isOk = /200|201|ALLOW|ACCEPTED|NOERROR|CLOSED/i.test(row.outcome);
        if (!isOk) return false;
      }
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.srcIp.toLowerCase().includes(q) ||
        row.dstIp.toLowerCase().includes(q) ||
        row.source.toLowerCase().includes(q) ||
        row.excerpt.toLowerCase().includes(q) ||
        row.rawPayload.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, sourceFilter, outcomeFilter]);

  const flaggedThreatIds = Object.entries(ws.flaggedLogs)
    .filter(([, status]) => status === 'threat')
    .map(([id]) => id);
  const flaggedBenignIds = Object.entries(ws.flaggedLogs)
    .filter(([, status]) => status === 'benign')
    .map(([id]) => id);

  const at1AnsweredCount = AT1_WRITTEN_QUESTIONS.filter(
    (q) => (ws.at1Answers[q.id] ?? '').trim().length >= 15,
  ).length;

  const combinedAt3Length =
    ws.triageReport.executiveSummary.trim().length +
    ws.triageReport.threatFindings.trim().length +
    ws.triageReport.containmentRemediation.trim().length +
    ws.triageReport.stakeholderDistribution.trim().length;

  const verificationReady =
    ws.verificationMode === 'walkthrough'
      ? ws.walkthrough !== null
      : ws.bookedCallSlot.length > 0;

  const canSubmitAssessment =
    ws.assessmentUnlocked &&
    at1AnsweredCount >= 4 &&
    flaggedThreatIds.length >= 3 &&
    combinedAt3Length >= 80 &&
    verificationReady &&
    ws.authenticityDeclared;

  const handleOpenChangeRegister = () => {
    setAt2SubTab('register');
    markChangeRegisterChecked();
  };

  const handleSelectLog = (row: RawSiemEvent) => {
    setInspectedLog(row);
    recordLogInspection(row.id);
  };

  const handleSubmit = () => {
    if (!canSubmitAssessment) return;
    const record = submitLabAssessment();
    setSubmittedBannerId(record.id);
  };

  const reportFields: Array<{
    key: keyof StructuredTriageReport;
    label: string;
    placeholder: string;
    rows: number;
  }> = [
    {
      key: 'executiveSummary',
      label: '1. Executive summary',
      placeholder:
        'Summarise the investigation window, telemetry sources reviewed, and headline outcome...',
      rows: 3,
    },
    {
      key: 'threatFindings',
      label: '2. Threat findings, risk ratings & false positives',
      placeholder:
        'List each confirmed threat (event IDs, IPs, likelihood/impact rating) plus verified false positives (e.g. CHG-4192)...',
      rows: 5,
    },
    {
      key: 'containmentRemediation',
      label: '3. Immediate containment & long-term remediation',
      placeholder:
        'Separate immediate containment steps (0–30 mins) from permanent engineering fixes...',
      rows: 5,
    },
    {
      key: 'stakeholderDistribution',
      label: '4. Stakeholder distribution & lessons learnt',
      placeholder:
        'Specify internal teams receiving this report, follow-up actions, and any Privacy/NDB review handover...',
      rows: 3,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#0F1218] text-[#E6EAF0] lg:flex">
      {/* Left Curriculum Sidebar (264px) */}
      <aside className="shrink-0 border-b border-[#252D3D] bg-[#141922] p-5 lg:w-[264px] lg:border-r lg:border-b-0">
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-xs text-[#6EA8DE]">ICTCYS407</span>
          <span className="text-[11px] text-[#6E7B91]">~45 hrs nominal</span>
        </div>
        <h1 className="mt-1 text-sm font-semibold text-[#F0F3F8]">
          Gather, analyse and interpret threat data
        </h1>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] text-[#8793A8]">
            <span>{completedLessonsCount} of 5 lessons complete</span>
            <span className="font-mono">
              {formatTimer(
                ws.telemetry.learningSeconds + ws.telemetry.labSeconds,
              )}
            </span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#252D3D]">
            <div
              className="h-full bg-[#5B9BD5] transition-all"
              style={{ width: `${(completedLessonsCount / 5) * 100}%` }}
            />
          </div>
        </div>

        <nav className="mt-6 space-y-1" aria-label="Unit curriculum">
          <div className="px-2 pb-1 text-[11px] font-medium text-[#6E7B91]">
            Coursework modules
          </div>
          {ICTCYS407_LESSONS.map((lesson) => {
            const isActive = ws.activeSection === lesson.id;
            const isDone =
              ws.lessonCheckAnswers[lesson.check.id] ===
              lesson.check.correctIndex;
            return (
              <button
                key={lesson.id}
                type="button"
                data-testid={`nav-${lesson.id}`}
                onClick={() =>
                  setStudentSection(lesson.id as StudentSectionId)
                }
                className={`flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                  isActive
                    ? 'bg-[#1D2432] text-[#F0F3F8]'
                    : 'text-[#9BA6B8] hover:bg-[#191F2B] hover:text-[#E6EAF0]'
                }`}
              >
                <span
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    isDone ? 'bg-[#4EA874]' : 'bg-[#3A455A]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="leading-snug">
                    <span className="mr-1.5 font-mono text-[11px] text-[#6E7B91]">
                      {lesson.code}
                    </span>
                    <span>{lesson.title}</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#6E7B91]">
                    ~{lesson.estimatedHours} hrs
                  </div>
                </div>
              </button>
            );
          })}

          <div className="pt-4">
            <div className="px-2 pb-1 text-[11px] font-medium text-[#6E7B91]">
              Formal assessment
            </div>
            <button
              type="button"
              data-testid="student-assessment-nav-btn"
              disabled={!ws.assessmentUnlocked}
              onClick={() => setStudentSection('assessment')}
              className={`flex w-full items-start justify-between gap-2 rounded-md px-2.5 py-2.5 text-left text-xs transition-colors ${
                !ws.assessmentUnlocked
                  ? 'cursor-not-allowed text-[#5B677D]'
                  : ws.activeSection === 'assessment'
                    ? 'bg-[#1D2432] text-[#F0F3F8]'
                    : 'text-[#C5CEDE] hover:bg-[#191F2B] hover:text-white'
              }`}
            >
              <div>
                <div className="font-medium">Graded assessment (AT1–AT3)</div>
                <div
                  data-testid="assessment-lock-status"
                  className="mt-0.5 text-[11px] text-[#6E7B91]"
                >
                  {ws.assessmentUnlocked
                    ? 'Unlocked · 3 assessment tasks'
                    : 'Complete lessons 1.1–1.5 to unlock'}
                </div>
              </div>
              {!ws.assessmentUnlocked && (
                <Lock
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B677D]"
                  strokeWidth={1.5}
                />
              )}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">
        {submittedBannerId && (
          <div
            data-testid="submission-success-toast"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252D3D] bg-[#161B24] px-6 py-3 text-sm"
          >
            <div className="flex items-center gap-2 text-[#D1D8E3]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4EA874]" />
              <span>
                Assessment pack submitted ({submittedBannerId}). Ready for
                assessor review.
              </span>
            </div>
            <button
              type="button"
              data-testid="jump-to-trainer-btn"
              onClick={() => setActiveView('trainer')}
              className="text-sm font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
            >
              Open Trainer view
            </button>
          </div>
        )}

        {activeLesson ? (
          /* LESSON VIEW (1.1 – 1.5) */
          <div
            data-testid="student-lesson-view"
            className="mx-auto max-w-4xl px-6 py-8 sm:px-10"
          >
            <div className="border-b border-[#252D3D] pb-6">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#8793A8]">
                <span className="font-mono text-[#6EA8DE]">
                  Lesson {activeLesson.code}
                </span>
                <span>·</span>
                <span>~{activeLesson.estimatedHours} hrs nominal study</span>
                <span>·</span>
                <span className="font-mono">{activeLesson.pcMapping}</span>
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F0F3F8]">
                {activeLesson.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#9BA6B8]">
                {activeLesson.lead}
              </p>
            </div>

            <div className="mt-8 space-y-8">
              {activeLesson.blocks.map((block, bIdx) => {
                if (block.type === 'prose') {
                  return (
                    <div key={bIdx} className="space-y-3">
                      {block.heading && (
                        <h3 className="text-base font-semibold text-[#F0F3F8]">
                          {block.heading}
                        </h3>
                      )}
                      {block.paragraphs.map((p, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[15px] leading-7 text-[#C5CEDE]"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  );
                }

                if (block.type === 'code') {
                  return (
                    <div
                      key={bIdx}
                      className="overflow-hidden rounded-md border border-[#252D3D] bg-[#0B0E14]"
                    >
                      <div className="border-b border-[#1E2534] px-4 py-2 font-mono text-xs text-[#8793A8]">
                        {block.label}
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-[#D1D8E3]">
                        {block.content}
                      </pre>
                    </div>
                  );
                }

                if (block.type === 'table') {
                  return (
                    <div key={bIdx}>
                      {block.heading && (
                        <h3 className="mb-3 text-sm font-semibold text-[#E6EAF0]">
                          {block.heading}
                        </h3>
                      )}
                      <div className="overflow-x-auto rounded-md border border-[#252D3D] bg-[#141922]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="border-b border-[#252D3D] bg-[#181E29] text-[#8793A8]">
                            <tr>
                              {block.headers.map((h) => (
                                <th key={h} className="px-4 py-2.5 font-medium">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#252D3D] text-[#C5CEDE]">
                            {block.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-2.5 align-top leading-relaxed ${
                                      cIdx === 0
                                        ? 'font-mono text-[#E6EAF0]'
                                        : ''
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                }

                if (block.type === 'callout') {
                  return (
                    <div
                      key={bIdx}
                      className="rounded-md border-l-2 border-[#5B9BD5] bg-[#141922] px-5 py-4"
                    >
                      <div className="text-xs font-semibold text-[#E6EAF0]">
                        {block.title}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#9BA6B8]">
                        {block.body}
                      </p>
                    </div>
                  );
                }

                // Interactive mini-query sandbox inside Lesson 1.3
                return (
                  <div
                    key={bIdx}
                    data-testid="lesson-mini-query"
                    className="overflow-hidden rounded-md border border-[#252D3D] bg-[#0B0E14]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2534] bg-[#141922] px-4 py-2.5">
                      <span className="font-mono text-xs text-[#C5CEDE]">
                        Baseline filter exercise · api-gw (02:16–02:20 UTC)
                      </span>
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {(
                          [
                            ['all', 'All (6)'],
                            ['external', 'src != 10.0.*'],
                            ['large', 'bytes > 1 MB'],
                            ['401', 'status >= 400'],
                          ] as const
                        ).map(([val, label]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setMiniFilter(val)}
                            className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                              miniFilter === val
                                ? 'bg-[#2D6AA3] text-white'
                                : 'bg-[#0F1218] text-[#9BA6B8] hover:text-white'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left font-mono text-xs">
                        <thead className="border-b border-[#1E2534] text-[#6E7B91]">
                          <tr>
                            <th className="px-4 py-2">UTC</th>
                            <th className="px-4 py-2">Src IP</th>
                            <th className="px-4 py-2">Request</th>
                            <th className="px-4 py-2">Status</th>
                            <th className="px-4 py-2 text-right">Size</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1A202C] text-[#D1D8E3]">
                          {miniQueryRows.map((r, i) => (
                            <tr key={i}>
                              <td className="px-4 py-2 text-[#8793A8]">
                                {r.time}
                              </td>
                              <td className="px-4 py-2">{r.src}</td>
                              <td className="px-4 py-2">{r.route}</td>
                              <td className="px-4 py-2">{r.status}</td>
                              <td className="px-4 py-2 text-right">{r.bytes}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Inline Scenario Comprehension Check */}
            <div className="mt-10 border-t border-[#252D3D] pt-8">
              <h3 className="text-sm font-semibold text-[#F0F3F8]">
                Lesson {activeLesson.code} check
              </h3>
              <fieldset
                className="mt-3"
                data-testid={`lesson-check-${activeLesson.check.id}`}
              >
                <legend className="text-sm leading-relaxed text-[#D1D8E3]">
                  {activeLesson.check.prompt}
                </legend>
                <div className="mt-3.5 space-y-2">
                  {activeLesson.check.options.map((opt, idx) => {
                    const picked =
                      ws.lessonCheckAnswers[activeLesson.check.id] === idx;
                    return (
                      <label
                        key={idx}
                        data-testid={`${activeLesson.check.id}-opt-${idx}`}
                        className={`flex cursor-pointer items-start gap-3 rounded-md border px-4 py-3 text-sm transition-colors ${
                          picked
                            ? 'border-[#5B9BD5] bg-[#182030] text-[#F0F3F8]'
                            : 'border-[#252D3D] bg-[#141922] text-[#C5CEDE] hover:border-[#36435A]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={activeLesson.check.id}
                          checked={picked}
                          onChange={() =>
                            answerLessonCheck(activeLesson.check.id, idx)
                          }
                          className="mt-1 h-3.5 w-3.5 accent-[#5B9BD5]"
                        />
                        <span className="leading-snug">{opt}</span>
                      </label>
                    );
                  })}
                </div>

                {typeof ws.lessonCheckAnswers[activeLesson.check.id] ===
                  'number' && (
                  <p
                    className={`mt-3 text-xs leading-relaxed ${
                      ws.lessonCheckAnswers[activeLesson.check.id] ===
                      activeLesson.check.correctIndex
                        ? 'text-[#4EA874]'
                        : 'text-[#D49B45]'
                    }`}
                  >
                    {ws.lessonCheckAnswers[activeLesson.check.id] ===
                    activeLesson.check.correctIndex
                      ? activeLesson.check.explanation
                      : `Not quite. ${activeLesson.check.explanation}`}
                  </p>
                )}
              </fieldset>
            </div>

            {/* Bottom Lesson Pager */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#252D3D] pt-6">
              {activeLessonIdx > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStudentSection(
                      ICTCYS407_LESSONS[activeLessonIdx - 1]
                        .id as StudentSectionId,
                    )
                  }
                  className="text-sm text-[#9BA6B8] hover:text-[#E6EAF0]"
                >
                  ← {ICTCYS407_LESSONS[activeLessonIdx - 1].code}{' '}
                  {ICTCYS407_LESSONS[activeLessonIdx - 1].title}
                </button>
              ) : (
                <span />
              )}

              {activeLessonIdx < ICTCYS407_LESSONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStudentSection(
                      ICTCYS407_LESSONS[activeLessonIdx + 1]
                        .id as StudentSectionId,
                    )
                  }
                  className="rounded-md bg-[#1C222E] border border-[#2F3A4F] px-4 py-2 text-sm font-medium text-[#E6EAF0] hover:border-[#465573]"
                >
                  Next: {ICTCYS407_LESSONS[activeLessonIdx + 1].code} →
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="proceed-to-assessment-btn"
                  disabled={!ws.assessmentUnlocked}
                  onClick={() => setStudentSection('assessment')}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                    ws.assessmentUnlocked
                      ? 'bg-[#2D6AA3] text-white hover:bg-[#3577B5]'
                      : 'cursor-not-allowed bg-[#1A202C] text-[#5B677D]'
                  }`}
                >
                  {ws.assessmentUnlocked
                    ? 'Open Graded Assessment (AT1–AT3) →'
                    : 'Complete all 5 lesson checks to unlock'}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* 3-PART FORMAL GRADED ASSESSMENT (AT1 / AT2 / AT3) */
          <div data-testid="student-assessment-workspace" className="min-w-0">
            {/* Assessment Task Tabs Bar */}
            <div className="border-b border-[#252D3D] bg-[#12161F] px-6 pt-5 sm:px-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#F0F3F8]">
                    ICTCYS407 Formal Assessment
                  </h2>
                  <p className="mt-0.5 text-xs text-[#8793A8]">
                    Harbourline Freight perimeter handover (28 Dec 2026,
                    02:00–02:35 UTC) · Complete AT1, AT2, and AT3 before
                    submitting.
                  </p>
                </div>
                <span className="font-mono text-xs text-[#8793A8]">
                  Session {formatTimer(ws.telemetry.labSeconds)}
                </span>
              </div>

              <div className="flex flex-wrap gap-6 text-sm">
                <button
                  type="button"
                  data-testid="tab-at1"
                  onClick={() => setAssessmentTab('at1')}
                  className={`flex items-center gap-2 border-b-2 pb-3 font-medium transition-colors ${
                    ws.activeAssessmentTab === 'at1'
                      ? 'border-[#5B9BD5] text-[#F0F3F8]'
                      : 'border-transparent text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      at1AnsweredCount === 4 ? 'bg-[#4EA874]' : 'bg-[#4A5568]'
                    }`}
                  />
                  AT1 · Written knowledge ({at1AnsweredCount}/4)
                </button>

                <button
                  type="button"
                  data-testid="tab-at2"
                  onClick={() => setAssessmentTab('at2')}
                  className={`flex items-center gap-2 border-b-2 pb-3 font-medium transition-colors ${
                    ws.activeAssessmentTab === 'at2'
                      ? 'border-[#5B9BD5] text-[#F0F3F8]'
                      : 'border-transparent text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      flaggedThreatIds.length >= 3
                        ? 'bg-[#4EA874]'
                        : 'bg-[#4A5568]'
                    }`}
                  />
                  AT2 · Raw SIEM investigation ({flaggedThreatIds.length}{' '}
                  flagged)
                </button>

                <button
                  type="button"
                  data-testid="tab-at3"
                  onClick={() => setAssessmentTab('at3')}
                  className={`flex items-center gap-2 border-b-2 pb-3 font-medium transition-colors ${
                    ws.activeAssessmentTab === 'at3'
                      ? 'border-[#5B9BD5] text-[#F0F3F8]'
                      : 'border-transparent text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      combinedAt3Length >= 80 && verificationReady
                        ? 'bg-[#4EA874]'
                        : 'bg-[#4A5568]'
                    }`}
                  />
                  AT3 · Report &amp; verification
                </button>
              </div>
            </div>

            {/* AT1: WRITTEN KNOWLEDGE QUESTIONS */}
            {ws.activeAssessmentTab === 'at1' && (
              <div
                data-testid="at1-panel"
                className="mx-auto max-w-4xl px-6 py-8 sm:px-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#F0F3F8]">
                      Task 1: Written knowledge questions
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA6B8]">
                      Answer each scenario in your own words. Responses are
                      saved straight into your assessor evidence pack.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="fill-sample-at1-btn"
                    onClick={loadSampleAt1Answers}
                    className="text-xs font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
                  >
                    Fill sample AT1 responses
                  </button>
                </div>

                <div className="mt-6 space-y-6">
                  {AT1_WRITTEN_QUESTIONS.map((q) => {
                    const val = ws.at1Answers[q.id] ?? '';
                    return (
                      <div
                        key={q.id}
                        className="rounded-md border border-[#252D3D] bg-[#141922] p-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <label
                            htmlFor={q.id}
                            className="text-sm font-medium text-[#F0F3F8]"
                          >
                            {q.label}
                          </label>
                          <span className="font-mono text-[11px] text-[#6E7B91]">
                            {q.pcRef}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[#C5CEDE]">
                          {q.prompt}
                        </p>
                        <textarea
                          id={q.id}
                          data-testid={`input-${q.id}`}
                          rows={4}
                          value={val}
                          onPaste={(e) => {
                            const pasted = e.clipboardData.getData('text');
                            if (pasted.length > 0) {
                              updateAt1Answer(q.id, val, {
                                pastedChars: pasted.length,
                              });
                            }
                          }}
                          onChange={(e) => {
                            const next = e.target.value;
                            const delta = Math.max(0, next.length - val.length);
                            updateAt1Answer(q.id, next, {
                              typedDelta: delta <= 25 ? delta : 0,
                            });
                          }}
                          placeholder={q.guidance}
                          className="mt-3 w-full rounded-md border border-[#2C3649] bg-[#0F1218] p-3 text-sm leading-relaxed text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                        />
                        <div className="mt-1 text-right font-mono text-[11px] text-[#6E7B91]">
                          {val.trim().length} chars
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    data-testid="at1-next-btn"
                    onClick={() => setAssessmentTab('at2')}
                    className="rounded-md bg-[#2D6AA3] px-5 py-2 text-sm font-medium text-white hover:bg-[#3577B5]"
                  >
                    Continue to AT2: Raw SIEM investigation →
                  </button>
                </div>
              </div>
            )}

            {/* AT2: UNLABELLED RAW SIEM INVESTIGATION + CHANGE REGISTER */}
            {ws.activeAssessmentTab === 'at2' && (
              <div data-testid="at2-panel" className="px-6 py-6 sm:px-8">
                {/* Sub-tabs: Raw Telemetry vs Change Tickets & Asset Register */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252D3D] pb-4">
                  <div className="inline-flex rounded-md bg-[#141922] p-1 border border-[#252D3D]">
                    <button
                      type="button"
                      data-testid="at2-subtab-siem"
                      onClick={() => setAt2SubTab('siem')}
                      className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        at2SubTab === 'siem'
                          ? 'bg-[#212836] text-[#F0F3F8]'
                          : 'text-[#8793A8] hover:text-[#E6EAF0]'
                      }`}
                    >
                      Raw SIEM telemetry ({RAW_SIEM_EVENTS.length} events)
                    </button>
                    <button
                      type="button"
                      data-testid="at2-subtab-register"
                      onClick={handleOpenChangeRegister}
                      className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        at2SubTab === 'register'
                          ? 'bg-[#212836] text-[#F0F3F8]'
                          : 'text-[#8793A8] hover:text-[#E6EAF0]'
                      }`}
                    >
                      Change tickets &amp; asset register
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#9BA6B8]">
                    <span data-testid="flagged-threat-count">
                      Threats flagged:{' '}
                      <strong className="font-mono text-[#E6EAF0]">
                        {flaggedThreatIds.length}
                      </strong>
                    </span>
                    <span>
                      Benign verified:{' '}
                      <strong className="font-mono text-[#E6EAF0]">
                        {flaggedBenignIds.length}
                      </strong>
                    </span>
                    <button
                      type="button"
                      data-testid="at2-next-btn"
                      onClick={() => setAssessmentTab('at3')}
                      className="font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
                    >
                      Continue to AT3 →
                    </button>
                  </div>
                </div>

                {at2SubTab === 'siem' ? (
                  <div className="mt-5 space-y-4">
                    {/* Filter Bar */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative min-w-[200px] flex-1">
                        <Search
                          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7B91]"
                          strokeWidth={1.5}
                        />
                        <input
                          type="text"
                          data-testid="siem-search-input"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            if (e.target.value.trim().length >= 3) {
                              recordSearchQuery(e.target.value);
                            }
                          }}
                          placeholder="Search IP, endpoint, token, status, or event ID..."
                          className="w-full rounded-md border border-[#2C3649] bg-[#141922] py-1.5 pr-3 pl-8 font-mono text-xs text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                        />
                      </div>

                      <select
                        aria-label="Filter by log source"
                        data-testid="siem-source-filter"
                        value={sourceFilter}
                        onChange={(e) => {
                          const v = e.target.value as 'All' | LogSourceSystem;
                          setSourceFilter(v);
                          if (v !== 'All') recordFilterUse(`source:${v}`);
                        }}
                        className="rounded-md border border-[#2C3649] bg-[#141922] px-2.5 py-1.5 text-xs text-[#C5CEDE] focus:border-[#5B9BD5] focus:outline-none"
                      >
                        <option value="All">All sources</option>
                        <option value="nginx-waf">nginx-waf</option>
                        <option value="sshd-bastion">sshd-bastion</option>
                        <option value="api-gw">api-gw</option>
                        <option value="edge-fw">edge-fw</option>
                        <option value="dns-internal">dns-internal</option>
                      </select>

                      <select
                        aria-label="Filter by outcome"
                        data-testid="siem-outcome-filter"
                        value={outcomeFilter}
                        onChange={(e) => {
                          const v = e.target.value as 'All' | 'errors' | 'ok';
                          setOutcomeFilter(v);
                          if (v !== 'All') recordFilterUse(`outcome:${v}`);
                        }}
                        className="rounded-md border border-[#2C3649] bg-[#141922] px-2.5 py-1.5 text-xs text-[#C5CEDE] focus:border-[#5B9BD5] focus:outline-none"
                      >
                        <option value="All">All outcomes</option>
                        <option value="errors">Errors / Denied</option>
                        <option value="ok">200 / Allowed</option>
                      </select>
                    </div>

                    {/* Raw Unlabelled SIEM Table */}
                    <div className="overflow-hidden rounded-md border border-[#252D3D] bg-[#0B0E14]">
                      <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
                        <table className="w-full border-collapse text-left font-mono text-xs">
                          <thead className="sticky top-0 z-10 border-b border-[#252D3D] bg-[#141922] text-[11px] text-[#8793A8]">
                            <tr>
                              <th className="px-3 py-2.5 font-medium">
                                Event / UTC
                              </th>
                              <th className="px-3 py-2.5 font-medium">Source</th>
                              <th className="px-3 py-2.5 font-medium">
                                Src → Dst
                              </th>
                              <th className="px-3 py-2.5 font-medium">
                                Outcome / Size
                              </th>
                              <th className="px-3 py-2.5 font-medium">
                                Raw excerpt
                              </th>
                              <th className="px-3 py-2.5 text-right font-medium">
                                Triage
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1A202C]">
                            {filteredEvents.map((row) => {
                              const flag =
                                ws.flaggedLogs[row.id] ?? 'unreviewed';
                              const isSelected = inspectedLog.id === row.id;
                              return (
                                <tr
                                  key={row.id}
                                  data-testid={`siem-row-${row.id}`}
                                  onClick={() => handleSelectLog(row)}
                                  className={`cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-[#1A2233]'
                                      : 'hover:bg-[#131824]'
                                  }`}
                                >
                                  <td className="whitespace-nowrap px-3 py-2 align-top">
                                    <div className="text-[#E6EAF0]">
                                      {row.id}
                                    </div>
                                    <div className="text-[10px] text-[#6E7B91]">
                                      {row.utcTime}
                                    </div>
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-2 align-top text-[#9BA6B8]">
                                    {row.source}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-2 align-top text-[#C5CEDE]">
                                    <div>{row.srcIp}</div>
                                    <div className="text-[10px] text-[#6E7B91]">
                                      → {row.dstIp}:{row.port}
                                    </div>
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-2 align-top">
                                    <div className="text-[#D1D8E3]">
                                      {row.outcome}
                                    </div>
                                    <div className="text-[10px] text-[#6E7B91]">
                                      {row.bytes}
                                    </div>
                                  </td>
                                  <td className="max-w-md px-3 py-2 align-top text-[#C5CEDE]">
                                    <div className="line-clamp-2 break-all leading-snug">
                                      {row.excerpt}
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
                                            ? 'bg-[#9F3A3A] text-white'
                                            : 'border border-[#2C3649] text-[#8793A8] hover:border-[#465573] hover:text-[#E6EAF0]'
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
                                            ? 'bg-[#2C3A4E] text-[#E6EAF0]'
                                            : 'border border-[#2C3649] text-[#8793A8] hover:border-[#465573] hover:text-[#E6EAF0]'
                                        }`}
                                      >
                                        Benign
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Raw Payload Inspector */}
                      <div
                        data-testid="raw-payload-inspector"
                        className="border-t border-[#252D3D] bg-[#11151E] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-mono text-xs text-[#9BA6B8]">
                            {inspectedLog.id} · {inspectedLog.source} ·{' '}
                            {inspectedLog.utcTime} UTC · {inspectedLog.outcome}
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
                                  ? 'bg-[#9F3A3A] text-white'
                                  : 'border border-[#2F3A4F] text-[#C5CEDE] hover:border-[#465573]'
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
                                  ? 'bg-[#2C3A4E] text-white'
                                  : 'border border-[#2F3A4F] text-[#C5CEDE] hover:border-[#465573]'
                              }`}
                            >
                              Mark benign
                            </button>
                          </div>
                        </div>
                        <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all text-[#D1D8E3]">
                          {inspectedLog.rawPayload}
                        </pre>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Change Tickets & Asset Register Reference Tab */
                  <div
                    data-testid="change-register-panel"
                    className="mt-6 space-y-8"
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-[#F0F3F8]">
                        Approved Change Tickets (28 Dec 2026)
                      </h3>
                      <p className="mt-1 text-xs text-[#8793A8]">
                        Cross-check internal scanner traffic, backups, and jump
                        host logins against this CAB register before escalating.
                      </p>
                      <div className="mt-3 overflow-x-auto rounded-md border border-[#252D3D] bg-[#141922]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="border-b border-[#252D3D] bg-[#181E29] text-[#8793A8]">
                            <tr>
                              <th className="px-4 py-2.5 font-medium">Ticket</th>
                              <th className="px-4 py-2.5 font-medium">
                                Window (UTC)
                              </th>
                              <th className="px-4 py-2.5 font-medium">
                                Source Host
                              </th>
                              <th className="px-4 py-2.5 font-medium">
                                Scope &amp; Notes
                              </th>
                              <th className="px-4 py-2.5 font-medium">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#252D3D] text-[#C5CEDE]">
                            {CHANGE_TICKETS.map((t) => (
                              <tr key={t.id}>
                                <td className="whitespace-nowrap px-4 py-3 align-top font-mono font-medium text-[#6EA8DE]">
                                  {t.id}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-[#9BA6B8]">
                                  {t.windowUtc}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-[#E6EAF0]">
                                  {t.sourceHost}
                                </td>
                                <td className="px-4 py-3 align-top leading-relaxed">
                                  <div>{t.scope}</div>
                                  <div className="mt-0.5 text-[#8793A8]">
                                    {t.notes}
                                  </div>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 align-top text-[#4EA874]">
                                  {t.status}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#F0F3F8]">
                        Harbourline Production Asset Register
                      </h3>
                      <div className="mt-3 overflow-x-auto rounded-md border border-[#252D3D] bg-[#141922]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="border-b border-[#252D3D] bg-[#181E29] text-[#8793A8]">
                            <tr>
                              <th className="px-4 py-2.5 font-medium">IP</th>
                              <th className="px-4 py-2.5 font-medium">
                                Hostname
                              </th>
                              <th className="px-4 py-2.5 font-medium">Role</th>
                              <th className="px-4 py-2.5 font-medium">Zone</th>
                              <th className="px-4 py-2.5 font-medium">Owner</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#252D3D] text-[#C5CEDE]">
                            {ASSET_REGISTER.map((a) => (
                              <tr key={a.ip}>
                                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#E6EAF0]">
                                  {a.ip}
                                </td>
                                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#9BA6B8]">
                                  {a.hostname}
                                </td>
                                <td className="px-4 py-2.5">{a.role}</td>
                                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#8793A8]">
                                  {a.zone}
                                </td>
                                <td className="whitespace-nowrap px-4 py-2.5 text-[#9BA6B8]">
                                  {a.owner}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AT3: STRUCTURED TRIAGE REPORT & IDENTITY VERIFICATION */}
            {ws.activeAssessmentTab === 'at3' && (
              <div
                data-testid="at3-panel"
                className="grid min-w-0 xl:grid-cols-[1.5fr_1fr]"
              >
                {/* Left: 4-Field Structured Report */}
                <div className="min-w-0 p-6 sm:p-8 xl:border-r xl:border-[#252D3D]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#F0F3F8]">
                        Task 3: Structured incident triage report
                      </h3>
                      <p className="mt-1 text-xs text-[#8793A8]">
                        Document your findings clearly for Engineering, SOC
                        Lead, and Privacy stakeholders.
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="load-sample-report-btn"
                      onClick={loadSampleTriageResponse}
                      className="text-xs font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
                    >
                      Fill sample AT3 report
                    </button>
                  </div>

                  <div className="mt-6 space-y-5">
                    {reportFields.map((field) => {
                      const val = ws.triageReport[field.key];
                      return (
                        <div key={field.key}>
                          <label
                            htmlFor={`at3-${field.key}`}
                            className="mb-1.5 block text-xs font-medium text-[#D1D8E3]"
                          >
                            {field.label}
                          </label>
                          <textarea
                            id={`at3-${field.key}`}
                            data-testid={`at3-${field.key}`}
                            rows={field.rows}
                            value={val}
                            onPaste={(e) => {
                              const pasted = e.clipboardData.getData('text');
                              if (pasted.length > 0) {
                                updateTriageField(field.key, val, {
                                  pastedChars: pasted.length,
                                });
                              }
                            }}
                            onChange={(e) => {
                              const next = e.target.value;
                              const delta = Math.max(
                                0,
                                next.length - val.length,
                              );
                              updateTriageField(field.key, next, {
                                typedDelta: delta <= 25 ? delta : 0,
                              });
                            }}
                            placeholder={field.placeholder}
                            className="w-full rounded-md border border-[#2C3649] bg-[#141922] p-3 text-xs leading-relaxed text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Identity Verification & Final Submission */}
                <div className="min-w-0 p-6 sm:p-8 space-y-6">
                  {/* Readiness Checklist */}
                  <div className="border-b border-[#252D3D] pb-5">
                    <h4 className="text-sm font-semibold text-[#F0F3F8]">
                      Submission checklist
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs text-[#9BA6B8]">
                      <li className="flex items-center justify-between">
                        <span>AT1 written questions answered</span>
                        <span
                          className={`font-mono ${
                            at1AnsweredCount === 4
                              ? 'text-[#4EA874]'
                              : 'text-[#D49B45]'
                          }`}
                        >
                          {at1AnsweredCount}/4
                        </span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>AT2 raw SIEM threats flagged</span>
                        <span
                          className={`font-mono ${
                            flaggedThreatIds.length >= 3
                              ? 'text-[#4EA874]'
                              : 'text-[#D49B45]'
                          }`}
                        >
                          {flaggedThreatIds.length} (min 3)
                        </span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Change &amp; asset register checked</span>
                        <span className="font-mono text-[#C5CEDE]">
                          {ws.telemetry.checkedChangeRegister ? 'Yes' : 'Not yet'}
                        </span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>AT3 triage report depth</span>
                        <span className="font-mono text-[#C5CEDE]">
                          {combinedAt3Length} chars
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Identity Verification Option: Walkthrough OR Live Call */}
                  <div className="border-b border-[#252D3D] pb-5">
                    <h4 className="text-sm font-semibold text-[#F0F3F8]">
                      Assessor identity verification
                    </h4>
                    <p className="mt-1 text-xs text-[#8793A8]">
                      Choose either a recorded 60–90s walkthrough or a short
                      live verification call with your assessor.
                    </p>

                    <div className="mt-3 inline-flex w-full rounded-md bg-[#141922] p-1 border border-[#252D3D]">
                      <button
                        type="button"
                        data-testid="verify-mode-walkthrough"
                        onClick={() => setVerificationMode('walkthrough')}
                        className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                          ws.verificationMode === 'walkthrough'
                            ? 'bg-[#212836] text-[#F0F3F8]'
                            : 'text-[#8793A8] hover:text-[#E6EAF0]'
                        }`}
                      >
                        60–90s walkthrough
                      </button>
                      <button
                        type="button"
                        data-testid="verify-mode-call"
                        onClick={() => setVerificationMode('live_call')}
                        className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                          ws.verificationMode === 'live_call'
                            ? 'bg-[#212836] text-[#F0F3F8]'
                            : 'text-[#8793A8] hover:text-[#E6EAF0]'
                        }`}
                      >
                        10-min live call
                      </button>
                    </div>

                    {ws.verificationMode === 'walkthrough' ? (
                      <div className="mt-4">
                        {!ws.walkthrough ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              data-testid="attach-simulated-walkthrough-btn"
                              onClick={attachSimulatedWalkthrough}
                              className="rounded-md border border-[#2F3A4F] bg-[#161B24] px-3 py-1.5 text-xs font-medium text-[#E6EAF0] hover:border-[#465573]"
                            >
                              Attach simulated walkthrough
                            </button>
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
                            >
                              <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                              Upload recording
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
                            className="space-y-2 rounded-md border border-[#252D3D] bg-[#141922] p-3"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 truncate font-mono text-[#E6EAF0]">
                                <FileText
                                  className="h-3.5 w-3.5 shrink-0 text-[#6EA8DE]"
                                  strokeWidth={1.5}
                                />
                                {ws.walkthrough.fileName}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setIsPlayingWalkthrough((p) => !p)
                                }
                                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#6EA8DE]"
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
                            <div className="max-h-28 space-y-1 overflow-y-auto text-[11px] text-[#9BA6B8]">
                              {ws.walkthrough.transcript.map((line, idx) => (
                                <button
                                  key={line.timestamp}
                                  type="button"
                                  onClick={() => setActiveTranscriptIdx(idx)}
                                  className={`flex w-full items-start gap-2 rounded px-1.5 py-1 text-left ${
                                    activeTranscriptIdx === idx
                                      ? 'bg-[#1D2432] text-[#E6EAF0]'
                                      : 'hover:text-[#E6EAF0]'
                                  }`}
                                >
                                  <span className="shrink-0 font-mono text-[10px] text-[#6E7B91]">
                                    {line.timestamp}
                                  </span>
                                  <span>{line.text}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4 space-y-2" data-testid="live-call-slots">
                        {LIVE_CALL_SLOTS.map((slot) => {
                          const picked = ws.bookedCallSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setBookedCallSlot(slot)}
                              className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                                picked
                                  ? 'border-[#5B9BD5] bg-[#182030] text-[#F0F3F8]'
                                  : 'border-[#252D3D] bg-[#141922] text-[#C5CEDE] hover:border-[#3A455A]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Calendar
                                  className="h-3.5 w-3.5 text-[#6EA8DE]"
                                  strokeWidth={1.5}
                                />
                                {slot}
                              </span>
                              {picked && (
                                <span className="text-[#4EA874]">Selected</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Authenticity Declaration & Final Submit */}
                  <div className="space-y-4">
                    <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#9BA6B8]">
                      <input
                        type="checkbox"
                        data-testid="authenticity-checkbox"
                        checked={ws.authenticityDeclared}
                        onChange={(e) =>
                          setAuthenticityDeclared(e.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 rounded border-[#3A455A] bg-[#141922] accent-[#5B9BD5]"
                      />
                      <span>
                        I confirm my AT1 answers, SIEM triage flags, and AT3
                        report are my own work. All competency judgements are
                        made by a qualified human assessor.
                      </span>
                    </label>

                    <button
                      type="button"
                      data-testid="submit-assessment-btn"
                      disabled={!canSubmitAssessment}
                      onClick={handleSubmit}
                      className={`w-full rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                        canSubmitAssessment
                          ? 'bg-[#2D6AA3] text-white hover:bg-[#3577B5]'
                          : 'cursor-not-allowed bg-[#1A202C] text-[#5B677D]'
                      }`}
                    >
                      Submit AT1, AT2 &amp; AT3 for marking
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Video,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SIEM_LOGS, TRUE_THREAT_LOG_IDS } from '../data/siemLogs';
import type { AssessorCriterionKey } from '../types';
import { analyseSubmission } from '../utils/markingAssistant';

export const TrainerView: React.FC = () => {
  const {
    state,
    setActiveView,
    selectSubmission,
    setHumanCriterionJudgment,
    setAssessorFeedback,
    signOffSubmission,
  } = useAppState();

  const selected =
    state.submissions.find((s) => s.id === state.selectedSubmissionId) ??
    state.submissions[0];

  const analysis = useMemo(
    () => (selected ? analyseSubmission(selected) : null),
    [selected],
  );

  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [justSignedOffId, setJustSignedOffId] = useState<string | null>(null);

  // Pre-populate editable assessor feedback from deterministic draft when opening an unedited submission
  useEffect(() => {
    if (
      selected &&
      analysis &&
      !selected.assessorFeedback &&
      selected.status === 'pending_review'
    ) {
      setAssessorFeedback(selected.id, analysis.draftFeedback);
    }
  }, [selected, analysis, setAssessorFeedback]);

  useEffect(() => {
    setIsPlayingVideo(false);
    setActiveLineIdx(0);
  }, [selected?.id]);

  useEffect(() => {
    if (!isPlayingVideo || !selected) return;
    const id = window.setInterval(() => {
      setActiveLineIdx((prev) => {
        const last = selected.walkthrough.transcript.length - 1;
        if (prev >= last) {
          setIsPlayingVideo(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [isPlayingVideo, selected]);

  if (!selected || !analysis) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-400">
        No student submissions in queue.
      </div>
    );
  }

  const allThreeJudged =
    selected.humanJudgments.element1 !== 'pending' &&
    selected.humanJudgments.element2 !== 'pending' &&
    selected.humanJudgments.element3 !== 'pending';

  const handleFinalSignOff = () => {
    if (!allThreeJudged) return;
    const signed = signOffSubmission(selected.id);
    if (signed) {
      setJustSignedOffId(signed.id);
    }
  };

  const flaggedEntries = Object.entries(selected.flaggedLogs)
    .filter(([, status]) => status !== 'unreviewed')
    .map(([logId, status]) => {
      const row = SIEM_LOGS.find((l) => l.id === logId);
      return { logId, status, row };
    });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Sign-off Confirmation Banner */}
      {justSignedOffId === selected.id && selected.signedOffAt && (
        <div
          data-testid="signoff-confirmation-banner"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-emerald-200">
            <UserCheck
              className="h-4 w-4 shrink-0 text-emerald-400"
              strokeWidth={1.75}
            />
            <span>
              <strong className="font-semibold text-emerald-300">
                Human Assessor Sign-Off Recorded ({selected.signedOffBy},{' '}
                {selected.assessorCredential}).
              </strong>{' '}
              {selected.studentName} is marked{' '}
              <span className="font-mono uppercase">
                {selected.status.replace(/_/g, ' ')}
              </span>
              {selected.status === 'satisfactory'
                ? ' and moved to Ready for Certificate in Partner RTO Admin.'
                : ' for student resubmission.'}
            </span>
          </div>
          <button
            type="button"
            data-testid="go-to-rto-admin-btn"
            onClick={() => setActiveView('rto-admin')}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
          >
            View in Partner RTO Admin
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Sidebar Queue (3 cols) */}
        <aside className="min-w-0 rounded-xl border border-[#243244] bg-[#111822] p-3.5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <h1 className="text-sm font-semibold text-slate-100">
                Marking Queue
              </h1>
              <p className="text-[11px] text-slate-400">
                Assessor: David Kowalski (TAE40122)
              </p>
            </div>
            <span className="rounded bg-[#182230] px-2 py-0.5 font-mono text-[11px] text-slate-300">
              {state.submissions.length}
            </span>
          </div>

          <div className="space-y-2" data-testid="trainer-queue-list">
            {state.submissions.map((sub) => {
              const isSelected = sub.id === selected.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  data-testid={`queue-item-${sub.studentId}`}
                  onClick={() => selectSubmission(sub.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-emerald-500/50 bg-[#161F2C]'
                      : 'border-[#1F2937] bg-[#0B1117] hover:border-[#2B3748]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-100">
                      {sub.studentName}
                    </span>
                    {sub.isNewLiveSubmission ? (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                        NEW
                      </span>
                    ) : sub.status === 'satisfactory' ? (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                        SAT
                      </span>
                    ) : sub.status === 'not_yet_satisfactory' ? (
                      <span className="rounded bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] text-red-300">
                        NYS
                      </span>
                    ) : (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                        PENDING
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>
                      {sub.unitCode} • Att #{sub.attemptNumber}
                    </span>
                    <span>{sub.submittedAt.slice(5, 16)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Split-Screen Marking Workspace (9 cols) */}
        <div className="grid min-w-0 gap-5 lg:col-span-9 xl:grid-cols-12 xl:items-start">
          {/* LEFT PANE: Submitted Student Evidence (6 cols) */}
          <section
            data-testid="trainer-evidence-pane"
            className="min-w-0 space-y-4 rounded-xl border border-[#243244] bg-[#111822] p-4 xl:col-span-6"
          >
            <div className="border-b border-[#1F2937] pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">
                    {selected.studentName}
                  </h2>
                  <p className="font-mono text-[11px] text-slate-400">
                    {selected.courseCode} / {selected.unitCode} • Submission{' '}
                    {selected.id} • Attempt #{selected.attemptNumber}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Learning Module: 100% Complete • {selected.learningMinutes}{' '}
                  mins
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" strokeWidth={1.5} />
                  Submitted {selected.submittedAt}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
                  Authenticity Declaration Signed
                </span>
              </div>
            </div>

            {/* Flagged SIEM Rows */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                  Submitted SIEM Log Flags
                </h3>
                <span className="font-mono text-[11px] text-slate-400">
                  True Positives: {analysis.truePositivesFound}/
                  {analysis.truePositivesTotal}
                </span>
              </div>

              <div className="space-y-1.5">
                {flaggedEntries.map(({ logId, status, row }) => {
                  const isTrueThreat = TRUE_THREAT_LOG_IDS.includes(logId);
                  const isCorrectThreat = status === 'threat' && isTrueThreat;
                  const isMisflaggedThreat =
                    status === 'threat' && !isTrueThreat;
                  const isCorrectBenign = status === 'benign' && !isTrueThreat;

                  return (
                    <div
                      key={logId}
                      className={`rounded-lg border px-3 py-2 text-xs ${
                        isCorrectThreat
                          ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                          : isMisflaggedThreat
                            ? 'border-red-500/40 bg-red-500/10'
                            : isCorrectBenign
                              ? 'border-cyan-500/30 bg-cyan-500/[0.06]'
                              : 'border-amber-500/30 bg-amber-500/10'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-100">
                          {logId} ({row?.sourceIp ?? 'Unknown'})
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                            isCorrectThreat
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : isMisflaggedThreat
                                ? 'bg-red-500/20 text-red-200'
                                : isCorrectBenign
                                  ? 'bg-cyan-500/20 text-cyan-200'
                                  : 'bg-amber-500/20 text-amber-200'
                          }`}
                        >
                          {isCorrectThreat
                            ? 'Threat — Verified True Positive'
                            : isMisflaggedThreat
                              ? 'Threat — False Positive Misflagged'
                              : isCorrectBenign
                                ? 'Benign — Correctly Excluded'
                                : 'Benign — Missed True Threat'}
                        </span>
                      </div>
                      {row && (
                        <p className="mt-1 text-[11px] text-slate-300">
                          {row.summary}
                        </p>
                      )}
                    </div>
                  );
                })}

                {analysis.missedThreats.length > 0 && (
                  <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                    <span className="font-semibold">
                      Unflagged True Threat(s):
                    </span>{' '}
                    {analysis.missedThreats.join('; ')}
                  </div>
                )}
              </div>
            </div>

            {/* Student Triage Report */}
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-300 uppercase">
                <FileText className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
                Student Triage Report & Recommendations
              </div>
              <div
                data-testid="trainer-student-report-text"
                className="max-h-64 overflow-y-auto rounded-lg border border-[#1F2937] bg-[#0B1117] p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-200"
              >
                {selected.triageReport}
              </div>
            </div>

            {/* 60-Second Walkthrough Card */}
            <div className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Video
                    className="h-4 w-4 text-cyan-400"
                    strokeWidth={1.5}
                  />
                  <div>
                    <div className="font-mono text-xs text-slate-100">
                      {selected.walkthrough.fileName}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Duration {selected.walkthrough.durationLabel} • Click any
                      transcript line to inspect
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlayingVideo((p) => !p)}
                  className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/20"
                >
                  {isPlayingVideo ? (
                    <>
                      <Pause className="h-3 w-3" strokeWidth={1.75} />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" strokeWidth={1.75} />
                      Play
                    </>
                  )}
                </button>
              </div>

              <div className="mt-2.5 space-y-1">
                {selected.walkthrough.transcript.map((line, idx) => (
                  <button
                    key={line.timestamp}
                    type="button"
                    onClick={() => setActiveLineIdx(idx)}
                    className={`flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-[11px] transition-colors ${
                      activeLineIdx === idx
                        ? 'bg-[#182230] text-emerald-200'
                        : 'text-slate-400 hover:bg-[#111822]'
                    }`}
                  >
                    <span className="shrink-0 font-mono text-[10px] text-cyan-400">
                      {line.timestamp}
                    </span>
                    <span className="leading-snug">{line.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* RIGHT PANE: Assessor Review Assist & Human Sign-Off (6 cols) */}
          <section
            data-testid="trainer-assist-pane"
            className="min-w-0 space-y-4 rounded-xl border border-[#243244] bg-[#111822] p-4 xl:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <ClipboardCheck
                    className="h-4 w-4 text-cyan-400"
                    strokeWidth={1.5}
                  />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Assessor Review Assist
                  </h2>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Deterministic pre-screen draft support only • Human TAE40122
                  sign-off mandatory
                </p>
              </div>
              <span
                data-testid="assist-recommendation-badge"
                className={`rounded border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  analysis.recommendedOutcome === 'Satisfactory'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                }`}
              >
                Draft: {analysis.recommendedOutcome}
              </span>
            </div>

            {/* Integrity & Telemetry Signals */}
            <div className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  Integrity & Telemetry Signals
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    analysis.integrityStatus === 'Verified'
                      ? 'text-emerald-400'
                      : analysis.integrityStatus === 'Review Advised'
                        ? 'text-amber-400'
                        : 'text-red-400'
                  }`}
                >
                  {analysis.integrityStatus}
                </span>
              </div>
              <div className="space-y-2">
                {analysis.integritySignals.map((sig) => (
                  <div
                    key={sig.label}
                    className="flex items-start gap-2 text-[11px]"
                  >
                    {sig.status === 'pass' ? (
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                        strokeWidth={1.5}
                      />
                    ) : sig.status === 'warn' ? (
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <ShieldAlert
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400"
                        strokeWidth={1.5}
                      />
                    )}
                    <div>
                      <span className="font-medium text-slate-200">
                        {sig.label}:
                      </span>{' '}
                      <span className="text-slate-400">{sig.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ICTCYS407 3-Element Rubric Mapping + Human Toggle Controls */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                  ICTCYS407 Criterion Mapping & Human Judgement
                </h3>
                <span className="text-[11px] text-slate-500">
                  Toggle all 3 manually
                </span>
              </div>

              {analysis.criteriaEvaluation.map((crit) => {
                const key: AssessorCriterionKey = crit.key;
                const humanVal = selected.humanJudgments[key];

                return (
                  <div
                    key={crit.key}
                    data-testid={`criterion-card-${crit.key}`}
                    className="rounded-lg border border-[#243244] bg-[#0B1117] p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-slate-100">
                          {crit.title}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          {crit.pcCodes}
                        </div>
                      </div>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                          crit.status === 'met'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : crit.status === 'partial'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        Draft: {crit.status}
                      </span>
                    </div>

                    {crit.evidenceSnippets.length > 0 && (
                      <ul className="mt-2 space-y-1 text-[11px] text-slate-300">
                        {crit.evidenceSnippets.map((snip, i) => (
                          <li key={i} className="leading-snug">
                            • {snip}
                          </li>
                        ))}
                      </ul>
                    )}

                    {crit.gaps.length > 0 && (
                      <div className="mt-2 space-y-1 rounded border border-amber-500/25 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                        {crit.gaps.map((gap, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <AlertCircle
                              className="mt-0.5 h-3 w-3 shrink-0 text-amber-400"
                              strokeWidth={1.5}
                            />
                            <span>{gap}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Independent Manual Human Assessor Toggles */}
                    <div className="mt-3 flex items-center gap-2 border-t border-[#1F2937] pt-2.5">
                      <span className="text-[11px] text-slate-400">
                        Human Decision:
                      </span>
                      <div className="flex flex-1 gap-1.5">
                        <button
                          type="button"
                          data-testid={`judge-${crit.key}-sat`}
                          onClick={() =>
                            setHumanCriterionJudgment(
                              selected.id,
                              key,
                              'satisfactory',
                            )
                          }
                          className={`flex flex-1 items-center justify-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            humanVal === 'satisfactory'
                              ? 'border-emerald-500 bg-emerald-600/25 text-emerald-200'
                              : 'border-[#243244] bg-[#111822] text-slate-400 hover:border-emerald-500/40 hover:text-emerald-300'
                          }`}
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            strokeWidth={1.5}
                          />
                          Satisfactory
                        </button>
                        <button
                          type="button"
                          data-testid={`judge-${crit.key}-nys`}
                          onClick={() =>
                            setHumanCriterionJudgment(
                              selected.id,
                              key,
                              'not_yet_satisfactory',
                            )
                          }
                          className={`flex flex-1 items-center justify-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            humanVal === 'not_yet_satisfactory'
                              ? 'border-red-500 bg-red-600/25 text-red-200'
                              : 'border-[#243244] bg-[#111822] text-slate-400 hover:border-red-500/40 hover:text-red-300'
                          }`}
                        >
                          <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Not Yet Satisfactory
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Editable Assessor Feedback */}
            <div>
              <label
                htmlFor="assessor-feedback-box"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Assessor Feedback to Student (Editable)
              </label>
              <textarea
                id="assessor-feedback-box"
                data-testid="assessor-feedback-textarea"
                rows={4}
                value={selected.assessorFeedback}
                onChange={(e) =>
                  setAssessorFeedback(selected.id, e.target.value)
                }
                className="w-full rounded-lg border border-[#243244] bg-[#0B1117] p-3 text-xs leading-relaxed text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Signed-Off Audit Metadata or Action Button */}
            {selected.signedOffAt && (
              <div className="rounded-lg border border-[#243244] bg-[#0B1117] p-3 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-emerald-400">
                    Signed Off: {selected.signedOffBy} (
                    {selected.assessorCredential})
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {selected.signedOffAt}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Draft assist comparison:{' '}
                  {selected.overrodeAssistDraft
                    ? 'Human assessor overrode pre-screen draft recommendation (logged for Outcome Standard 1.5 validation).'
                    : 'Human assessor confirmed pre-screen draft alignment.'}
                </p>
              </div>
            )}

            <button
              type="button"
              data-testid="human-assessor-signoff-btn"
              disabled={!allThreeJudged}
              onClick={handleFinalSignOff}
              className={`flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                allThreeJudged
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'cursor-not-allowed bg-[#1F2937] text-slate-500'
              }`}
            >
              <UserCheck className="h-4 w-4" strokeWidth={1.75} />
              {selected.signedOffAt
                ? 'Update Human Assessor Final Sign-Off'
                : 'Human Assessor Final Sign-Off'}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

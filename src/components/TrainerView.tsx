import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play } from 'lucide-react';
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

  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [justSignedOffId, setJustSignedOffId] = useState<string | null>(null);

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
    setTranscriptOpen(false);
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
      <div className="p-12 text-center text-sm text-slate-500">
        No submissions in queue.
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
    <div className="min-h-[calc(100vh-56px)] bg-white lg:flex">
      {/* Slim 240px Queue Sidebar */}
      <aside className="shrink-0 border-b border-slate-200 bg-[#F8FAFC] p-4 lg:w-60 lg:border-r lg:border-b-0">
        <div className="px-2 pb-3 text-xs font-medium text-slate-500">
          Submissions ({state.submissions.length})
        </div>

        <div className="space-y-1" data-testid="trainer-queue-list">
          {state.submissions.map((sub) => {
            const isSelected = sub.id === selected.id;
            const dotClass =
              sub.status === 'satisfactory'
                ? 'bg-[#15803D]'
                : sub.status === 'not_yet_satisfactory'
                  ? 'bg-[#B91C1C]'
                  : sub.isNewLiveSubmission
                    ? 'bg-[#1D4ED8]'
                    : 'bg-[#B45309]';

            return (
              <button
                key={sub.id}
                type="button"
                data-testid={`queue-item-${sub.studentId}`}
                onClick={() => selectSubmission(sub.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    {sub.studentName}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {sub.unitCode}
                    {sub.isNewLiveSubmission ? ' · New' : ''}
                  </div>
                </div>
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Split Workspace (55% / 45% separated by 1px vertical hairline) */}
      <div className="min-w-0 flex-1">
        {justSignedOffId === selected.id && selected.signedOffAt && (
          <div
            data-testid="signoff-confirmation-banner"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8FAFC] px-6 py-3 text-sm"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
              <span>
                Signed off by {selected.signedOffBy} ({selected.assessorCredential}
                ) as{' '}
                <strong className="font-medium text-slate-900">
                  {selected.status === 'satisfactory'
                    ? 'Satisfactory'
                    : 'Not yet satisfactory'}
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              data-testid="go-to-rto-admin-btn"
              onClick={() => setActiveView('rto-admin')}
              className="text-sm font-medium text-[#1D4ED8] hover:text-blue-800"
            >
              Open RTO register
            </button>
          </div>
        )}

        <div className="grid min-w-0 xl:grid-cols-[1.22fr_1fr]">
          {/* Left Pane (55%): Submitted Student Evidence */}
          <section
            data-testid="trainer-evidence-pane"
            className="min-w-0 p-6 sm:p-8 xl:border-r xl:border-slate-200"
          >
            <div className="border-b border-slate-200 pb-5">
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                {selected.studentName}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {selected.courseCode} · {selected.unitCode} · Learning module
                complete ({selected.learningMinutes} mins logged) · Attempt #
                {selected.attemptNumber}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Submitted {selected.submittedAt} · Authenticity declaration
                signed
              </p>
            </div>

            {/* Flagged Log Summary */}
            <div className="border-b border-slate-200 py-6">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Flagged SIEM logs
                </h2>
                <span className="font-mono text-xs text-slate-500">
                  {analysis.truePositivesFound}/{analysis.truePositivesTotal}{' '}
                  true threats matched
                </span>
              </div>

              <ul className="mt-3 divide-y divide-slate-100">
                {flaggedEntries.map(({ logId, status, row }) => {
                  const isTrueThreat = TRUE_THREAT_LOG_IDS.includes(logId);
                  const isCorrectThreat = status === 'threat' && isTrueThreat;
                  const isMisflaggedThreat =
                    status === 'threat' && !isTrueThreat;
                  const isCorrectBenign = status === 'benign' && !isTrueThreat;

                  const dotColor = isCorrectThreat
                    ? 'bg-[#15803D]'
                    : isMisflaggedThreat
                      ? 'bg-[#B91C1C]'
                      : isCorrectBenign
                        ? 'bg-slate-400'
                        : 'bg-[#B45309]';

                  const label = isCorrectThreat
                    ? 'True threat'
                    : isMisflaggedThreat
                      ? 'False positive misflagged'
                      : isCorrectBenign
                        ? 'Benign verified'
                        : 'Missed threat';

                  return (
                    <li
                      key={logId}
                      className="flex items-start justify-between gap-4 py-2.5 text-sm"
                    >
                      <div className="min-w-0 flex-1 leading-snug">
                        <span className="font-mono text-xs font-medium text-slate-900">
                          {logId}
                        </span>
                        <span className="mx-2 font-mono text-xs text-slate-500">
                          {row?.sourceIp}
                        </span>
                        <span className="text-xs text-slate-600">
                          {row?.summary}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-xs text-slate-600">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                        />
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {analysis.missedThreats.length > 0 && (
                <p className="mt-3 text-xs text-[#B91C1C]">
                  Unflagged threat(s): {analysis.missedThreats.join('; ')}
                </p>
              )}
            </div>

            {/* Triage Report */}
            <div className="border-b border-slate-200 py-6">
              <h2 className="text-sm font-semibold text-slate-900">
                Student triage report
              </h2>
              <div
                data-testid="trainer-student-report-text"
                className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-700"
              >
                {selected.triageReport}
              </div>
            </div>

            {/* Compact Walkthrough Transcript Accordion */}
            <div className="pt-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setTranscriptOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-slate-700"
                >
                  <span>
                    Walkthrough recording ({selected.walkthrough.durationLabel})
                  </span>
                  {transcriptOpen ? (
                    <ChevronUp
                      className="h-4 w-4 text-slate-400"
                      strokeWidth={1.5}
                    />
                  ) : (
                    <ChevronDown
                      className="h-4 w-4 text-slate-400"
                      strokeWidth={1.5}
                    />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTranscriptOpen(true);
                    setIsPlayingVideo((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-blue-800"
                >
                  {isPlayingVideo ? (
                    <>
                      <Pause className="h-3 w-3" strokeWidth={1.75} />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" strokeWidth={1.75} />
                      Play preview
                    </>
                  )}
                </button>
              </div>
              <p className="mt-0.5 font-mono text-xs text-slate-500">
                {selected.walkthrough.fileName}
              </p>

              {transcriptOpen && (
                <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                  {selected.walkthrough.transcript.map((line, idx) => (
                    <button
                      key={line.timestamp}
                      type="button"
                      onClick={() => setActiveLineIdx(idx)}
                      className={`flex w-full items-start gap-3 rounded px-2 py-1 text-left text-xs ${
                        activeLineIdx === idx
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">
                        {line.timestamp}
                      </span>
                      <span className="leading-relaxed">{line.text}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right Pane (45%): Review Notes (Draft) + Human Decision Controls */}
          <section
            data-testid="trainer-assist-pane"
            className="min-w-0 p-6 sm:p-8"
          >
            {/* Understated Neutral Review Notes Block */}
            <div className="rounded-md border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Review notes (draft)
                </h2>
                <span
                  data-testid="assist-recommendation-badge"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      analysis.recommendedOutcome === 'Satisfactory'
                        ? 'bg-[#15803D]'
                        : 'bg-[#B45309]'
                    }`}
                  />
                  Draft: {analysis.recommendedOutcome}
                </span>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-600">
                {analysis.integritySignals.map((sig) => (
                  <div key={sig.label} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        sig.status === 'pass'
                          ? 'bg-[#15803D]'
                          : sig.status === 'warn'
                            ? 'bg-[#B45309]'
                            : 'bg-[#B91C1C]'
                      }`}
                    />
                    <span>
                      <strong className="font-medium text-slate-800">
                        {sig.label}:
                      </strong>{' '}
                      {sig.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 ICTCYS407 Rubric Stages + Manual Human Controls */}
            <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
              {analysis.criteriaEvaluation.map((crit) => {
                const key: AssessorCriterionKey = crit.key;
                const humanVal = selected.humanJudgments[key];

                return (
                  <div
                    key={crit.key}
                    data-testid={`criterion-card-${crit.key}`}
                    className="py-5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          {crit.title}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {crit.pcCodes}
                        </div>
                      </div>
                      <span className="text-xs text-slate-500">
                        {crit.status === 'met'
                          ? 'Evidence matched'
                          : crit.status === 'partial'
                            ? 'Partial evidence'
                            : 'Gap detected'}
                      </span>
                    </div>

                    {crit.evidenceSnippets.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-600">
                        {crit.evidenceSnippets.map((snip, i) => (
                          <li key={i}>{snip}</li>
                        ))}
                      </ul>
                    )}

                    {crit.gaps.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#B45309]">
                        {crit.gaps.map((gap, i) => (
                          <li key={i}>• {gap}</li>
                        ))}
                      </ul>
                    )}

                    {/* Clean Segmented Human Decision Toggle */}
                    <div className="mt-3 inline-flex w-full rounded-md bg-slate-100 p-0.5">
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
                        className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                          humanVal === 'satisfactory'
                            ? 'bg-white text-[#15803D] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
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
                        className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                          humanVal === 'not_yet_satisfactory'
                            ? 'bg-white text-[#B91C1C] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Not yet satisfactory
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Editable Feedback & Sign-Off */}
            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div>
                <label
                  htmlFor="assessor-feedback-box"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Feedback to student
                </label>
                <textarea
                  id="assessor-feedback-box"
                  data-testid="assessor-feedback-textarea"
                  rows={4}
                  value={selected.assessorFeedback}
                  onChange={(e) =>
                    setAssessorFeedback(selected.id, e.target.value)
                  }
                  className="w-full rounded-md border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              {selected.signedOffAt && (
                <p className="text-xs text-slate-500">
                  Recorded by {selected.signedOffBy} ({selected.assessorCredential}
                  ) · {selected.signedOffAt}
                  {selected.overrodeAssistDraft
                    ? ' · Overrode draft recommendation'
                    : ''}
                </p>
              )}

              <button
                type="button"
                data-testid="human-assessor-signoff-btn"
                disabled={!allThreeJudged}
                onClick={handleFinalSignOff}
                className={`w-full rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                  allThreeJudged
                    ? 'bg-slate-900 text-white hover:bg-slate-800'
                    : 'cursor-not-allowed bg-slate-100 text-slate-400'
                }`}
              >
                {selected.signedOffAt
                  ? 'Update human sign-off'
                  : 'Record human sign-off'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

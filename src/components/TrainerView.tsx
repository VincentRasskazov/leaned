import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Pause, Play } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { RAW_SIEM_EVENTS } from '../data/siemLogs';
import { AT1_WRITTEN_QUESTIONS } from '../data/vetData';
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

  const [evidenceTab, setEvidenceTab] = useState<'at1' | 'at2' | 'at3'>('at2');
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
  }, [selected?.id]);

  useEffect(() => {
    const lines = selected?.verification.walkthrough?.transcript ?? [];
    if (!isPlayingVideo || lines.length === 0) return;
    const id = window.setInterval(() => {
      setActiveLineIdx((prev) => {
        if (prev >= lines.length - 1) {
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
      <div className="p-12 text-center text-sm text-[#8793A8]">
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
      const row = RAW_SIEM_EVENTS.find((l) => l.id === logId);
      return { logId, status, row };
    });

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#0F1218] text-[#E6EAF0] lg:flex">
      {/* Slim 240px Queue Sidebar */}
      <aside className="shrink-0 border-b border-[#252D3D] bg-[#141922] p-4 lg:w-60 lg:border-r lg:border-b-0">
        <div className="px-2 pb-3 text-xs font-medium text-[#8793A8]">
          Submissions ({state.submissions.length})
        </div>

        <div className="space-y-1" data-testid="trainer-queue-list">
          {state.submissions.map((sub) => {
            const isSelected = sub.id === selected.id;
            const dotClass =
              sub.status === 'satisfactory'
                ? 'bg-[#4EA874]'
                : sub.status === 'not_yet_satisfactory'
                  ? 'bg-[#D96B6B]'
                  : sub.isNewLiveSubmission
                    ? 'bg-[#5B9BD5]'
                    : 'bg-[#D49B45]';

            return (
              <button
                key={sub.id}
                type="button"
                data-testid={`queue-item-${sub.studentId}`}
                onClick={() => selectSubmission(sub.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors ${
                  isSelected
                    ? 'bg-[#1D2432] text-[#F0F3F8]'
                    : 'text-[#9BA6B8] hover:bg-[#191F2B] hover:text-[#E6EAF0]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    {sub.studentName}
                  </div>
                  <div className="font-mono text-[11px] text-[#6E7B91]">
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

      {/* Main Split Workspace (55% / 45%) */}
      <div className="min-w-0 flex-1">
        {justSignedOffId === selected.id && selected.signedOffAt && (
          <div
            data-testid="signoff-confirmation-banner"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252D3D] bg-[#141922] px-6 py-3 text-sm"
          >
            <div className="flex items-center gap-2 text-[#D1D8E3]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4EA874]" />
              <span>
                Signed off by {selected.signedOffBy} ({selected.assessorCredential}
                ) as{' '}
                <strong className="font-medium text-[#F0F3F8]">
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
              className="text-sm font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
            >
              Open RTO register
            </button>
          </div>
        )}

        <div className="grid min-w-0 xl:grid-cols-[1.22fr_1fr]">
          {/* Left Pane (55%): Submitted Student Evidence across AT1 / AT2 / AT3 */}
          <section
            data-testid="trainer-evidence-pane"
            className="min-w-0 p-6 sm:p-8 xl:border-r xl:border-[#252D3D]"
          >
            <div className="border-b border-[#252D3D] pb-5">
              <h1 className="text-xl font-semibold tracking-tight text-[#F0F3F8]">
                {selected.studentName}
              </h1>
              <p className="mt-1 text-sm text-[#9BA6B8]">
                {selected.courseCode} · {selected.unitCode} ·{' '}
                {selected.lessonsCompletedCount}/5 lessons complete (
                {selected.learningMinutes} mins logged) · Attempt #
                {selected.attemptNumber}
              </p>
              <p className="mt-0.5 text-xs text-[#6E7B91]">
                Submitted {selected.submittedAt} · Authenticity declaration
                signed
              </p>

              {/* Evidence Part Tabs */}
              <div className="mt-5 flex flex-wrap gap-5 text-xs">
                <button
                  type="button"
                  data-testid="trainer-tab-at1"
                  onClick={() => setEvidenceTab('at1')}
                  className={`border-b-2 pb-2 font-medium transition-colors ${
                    evidenceTab === 'at1'
                      ? 'border-[#5B9BD5] text-[#F0F3F8]'
                      : 'border-transparent text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  AT1 Written ({analysis.at1PassedCount}/
                  {analysis.at1TotalCount})
                </button>
                <button
                  type="button"
                  data-testid="trainer-tab-at2"
                  onClick={() => setEvidenceTab('at2')}
                  className={`border-b-2 pb-2 font-medium transition-colors ${
                    evidenceTab === 'at2'
                      ? 'border-[#5B9BD5] text-[#F0F3F8]'
                      : 'border-transparent text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  AT2 Raw SIEM ({analysis.trueThreatGroupsFound}/
                  {analysis.trueThreatGroupsTotal} threats)
                </button>
                <button
                  type="button"
                  data-testid="trainer-tab-at3"
                  onClick={() => setEvidenceTab('at3')}
                  className={`border-b-2 pb-2 font-medium transition-colors ${
                    evidenceTab === 'at3'
                      ? 'border-[#5B9BD5] text-[#F0F3F8]'
                      : 'border-transparent text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  AT3 Report &amp; Verification
                </button>
              </div>
            </div>

            {evidenceTab === 'at1' && (
              <div className="mt-6 space-y-5" data-testid="trainer-at1-pane">
                {AT1_WRITTEN_QUESTIONS.map((q) => (
                  <div
                    key={q.id}
                    className="border-b border-[#252D3D] pb-5 last:border-b-0"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-xs font-semibold text-[#E6EAF0]">
                        {q.label}
                      </h2>
                      <span className="font-mono text-[11px] text-[#6E7B91]">
                        {q.pcRef}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#8793A8]">{q.prompt}</p>
                    <div className="mt-2.5 rounded-md border border-[#252D3D] bg-[#141922] p-3 text-sm leading-relaxed text-[#D1D8E3]">
                      {selected.at1Answers[q.id]?.trim() || (
                        <span className="italic text-[#6E7B91]">
                          No response entered.
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {evidenceTab === 'at2' && (
              <div className="mt-6 space-y-6" data-testid="trainer-at2-pane">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#F0F3F8]">
                      Raw SIEM triage flags
                    </h2>
                    <span className="text-xs text-[#8793A8]">
                      Change Register:{' '}
                      <strong className="font-mono text-[#E6EAF0]">
                        {selected.telemetry.checkedChangeRegister
                          ? 'Checked'
                          : 'Not opened'}
                      </strong>{' '}
                      · CHG-4192 FP:{' '}
                      <strong
                        className={
                          analysis.caughtChg4192FalsePositive
                            ? 'text-[#4EA874]'
                            : 'text-[#D49B45]'
                        }
                      >
                        {analysis.caughtChg4192FalsePositive
                          ? 'Verified'
                          : 'Missed'}
                      </strong>
                    </span>
                  </div>

                  <ul className="mt-3 divide-y divide-[#252D3D] border-t border-[#252D3D]">
                    {flaggedEntries.map(({ logId, status, row }) => {
                      const isTrueThreat = row?.groundTruth === 'threat';
                      const isCorrectThreat =
                        status === 'threat' && isTrueThreat;
                      const isMisflaggedThreat =
                        status === 'threat' && !isTrueThreat;
                      const isCorrectBenign =
                        status === 'benign' && !isTrueThreat;

                      const dotColor = isCorrectThreat
                        ? 'bg-[#4EA874]'
                        : isMisflaggedThreat
                          ? 'bg-[#D96B6B]'
                          : isCorrectBenign
                            ? 'bg-[#6E7B91]'
                            : 'bg-[#D49B45]';

                      const label = isCorrectThreat
                        ? 'True threat'
                        : isMisflaggedThreat
                          ? row?.relatedChangeTicket
                            ? `False positive (${row.relatedChangeTicket})`
                            : 'False positive misflagged'
                          : isCorrectBenign
                            ? 'Benign verified'
                            : 'Missed threat';

                      return (
                        <li
                          key={logId}
                          className="flex items-start justify-between gap-4 py-3 text-sm"
                        >
                          <div className="min-w-0 flex-1 leading-snug">
                            <span className="font-mono text-xs font-medium text-[#E6EAF0]">
                              {logId}
                            </span>
                            <span className="mx-2 font-mono text-xs text-[#6E7B91]">
                              {row?.srcIp}
                            </span>
                            <span className="font-mono text-xs text-[#9BA6B8]">
                              {row?.excerpt}
                            </span>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-xs text-[#C5CEDE]">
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
                    <p className="mt-3 text-xs text-[#D96B6B]">
                      Unflagged threat group(s):{' '}
                      {analysis.missedThreats.join('; ')}
                    </p>
                  )}
                </div>
              </div>
            )}

            {evidenceTab === 'at3' && (
              <div className="mt-6 space-y-6" data-testid="trainer-at3-pane">
                <div className="space-y-4">
                  {(
                    [
                      ['Executive summary', selected.triageReport.executiveSummary],
                      [
                        'Threat findings & risk ratings',
                        selected.triageReport.threatFindings,
                      ],
                      [
                        'Immediate containment & long-term remediation',
                        selected.triageReport.containmentRemediation,
                      ],
                      [
                        'Stakeholder distribution & lessons learnt',
                        selected.triageReport.stakeholderDistribution,
                      ],
                    ] as const
                  ).map(([title, body]) => (
                    <div key={title}>
                      <h3 className="text-xs font-semibold text-[#E6EAF0]">
                        {title}
                      </h3>
                      <div className="mt-1.5 rounded-md border border-[#252D3D] bg-[#141922] p-3 text-xs leading-relaxed whitespace-pre-wrap text-[#D1D8E3]">
                        {body?.trim() || (
                          <span className="italic text-[#6E7B91]">
                            Left blank.
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Verification Evidence (Walkthrough or Live Call) */}
                <div className="border-t border-[#252D3D] pt-5">
                  <h3 className="text-xs font-semibold text-[#E6EAF0]">
                    Identity &amp; oral verification
                  </h3>

                  {selected.verification.mode === 'live_call' ? (
                    <div className="mt-2.5 flex items-center gap-2 rounded-md border border-[#252D3D] bg-[#141922] px-3.5 py-3 text-xs text-[#D1D8E3]">
                      <Calendar
                        className="h-4 w-4 text-[#6EA8DE]"
                        strokeWidth={1.5}
                      />
                      <span>
                        10-minute live assessor verification call booked:{' '}
                        <strong className="font-medium text-[#F0F3F8]">
                          {selected.verification.bookedCallSlot}
                        </strong>
                      </span>
                    </div>
                  ) : (
                    selected.verification.walkthrough && (
                      <div className="mt-2.5 rounded-md border border-[#252D3D] bg-[#141922] p-3.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[#E6EAF0]">
                            {selected.verification.walkthrough.fileName} (
                            {selected.verification.walkthrough.durationLabel})
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsPlayingVideo((p) => !p)}
                            className="inline-flex items-center gap-1 font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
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
                        <div className="mt-3 space-y-1">
                          {selected.verification.walkthrough.transcript.map(
                            (line, idx) => (
                              <button
                                key={line.timestamp}
                                type="button"
                                onClick={() => setActiveLineIdx(idx)}
                                className={`flex w-full items-start gap-2.5 rounded px-2 py-1 text-left text-xs ${
                                  activeLineIdx === idx
                                    ? 'bg-[#1D2432] text-[#F0F3F8]'
                                    : 'text-[#9BA6B8] hover:bg-[#191F2B]'
                                }`}
                              >
                                <span className="shrink-0 font-mono text-[11px] text-[#6E7B91]">
                                  {line.timestamp}
                                </span>
                                <span className="leading-relaxed">
                                  {line.text}
                                </span>
                              </button>
                            ),
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Right Pane (45%): Review Notes (Draft) + Manual Human Controls */}
          <section
            data-testid="trainer-assist-pane"
            className="min-w-0 p-6 sm:p-8"
          >
            <div className="rounded-md border border-[#252D3D] bg-[#141922] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F0F3F8]">
                  Review notes (draft)
                </h2>
                <span
                  data-testid="assist-recommendation-badge"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E6EAF0]"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      analysis.recommendedOutcome === 'Satisfactory'
                        ? 'bg-[#4EA874]'
                        : 'bg-[#D49B45]'
                    }`}
                  />
                  Draft: {analysis.recommendedOutcome}
                </span>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-[#252D3D] pt-3 text-xs text-[#9BA6B8]">
                {analysis.integritySignals.map((sig) => (
                  <div key={sig.label} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        sig.status === 'pass'
                          ? 'bg-[#4EA874]'
                          : sig.status === 'warn'
                            ? 'bg-[#D49B45]'
                            : 'bg-[#D96B6B]'
                      }`}
                    />
                    <span>
                      <strong className="font-medium text-[#D1D8E3]">
                        {sig.label}:
                      </strong>{' '}
                      {sig.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 ICTCYS407 Elements + Manual Human Toggles */}
            <div className="mt-6 divide-y divide-[#252D3D] border-t border-[#252D3D]">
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
                        <div className="text-sm font-medium text-[#F0F3F8]">
                          {crit.title}
                        </div>
                        <div className="font-mono text-[11px] text-[#6E7B91]">
                          {crit.pcCodes}
                        </div>
                      </div>
                      <span className="text-xs text-[#8793A8]">
                        {crit.status === 'met'
                          ? 'Evidence matched'
                          : crit.status === 'partial'
                            ? 'Partial evidence'
                            : 'Gap detected'}
                      </span>
                    </div>

                    {crit.evidenceSnippets.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#9BA6B8]">
                        {crit.evidenceSnippets.map((snip, i) => (
                          <li key={i}>{snip}</li>
                        ))}
                      </ul>
                    )}

                    {crit.gaps.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#D49B45]">
                        {crit.gaps.map((gap, i) => (
                          <li key={i}>• {gap}</li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3 inline-flex w-full rounded-md bg-[#141922] p-0.5 border border-[#252D3D]">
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
                            ? 'bg-[#1D2D26] text-[#4EA874]'
                            : 'text-[#8793A8] hover:text-[#E6EAF0]'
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
                            ? 'bg-[#2E1E22] text-[#D96B6B]'
                            : 'text-[#8793A8] hover:text-[#E6EAF0]'
                        }`}
                      >
                        Not yet satisfactory
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Editable Assessor Feedback & Sign-Off */}
            <div className="space-y-4 border-t border-[#252D3D] pt-5">
              <div>
                <label
                  htmlFor="assessor-feedback-box"
                  className="mb-1.5 block text-xs font-medium text-[#C5CEDE]"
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
                  className="w-full rounded-md border border-[#2C3649] bg-[#141922] p-3 text-xs leading-relaxed text-[#E6EAF0] focus:border-[#5B9BD5] focus:outline-none"
                />
              </div>

              {selected.signedOffAt && (
                <p className="text-xs text-[#8793A8]">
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
                    ? 'bg-[#2D6AA3] text-white hover:bg-[#3577B5]'
                    : 'cursor-not-allowed bg-[#1A202C] text-[#5B677D]'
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

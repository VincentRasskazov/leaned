import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Pause, Play } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { AT1_QUESTIONS } from '../data/assessments/at1Questions';
import { AT2_SIEM_EVENTS } from '../data/assessments/at2SiemDataset';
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

  const [evidenceTab, setEvidenceTab] = useState<'at1' | 'at2' | 'at3' | 'at4'>(
    'at2',
  );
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
      <div className="p-12 text-center text-sm text-[#6E7F9B]">
        No submissions in queue.
      </div>
    );
  }

  const allFourJudged =
    selected.humanJudgments.element1 !== 'pending' &&
    selected.humanJudgments.element2 !== 'pending' &&
    selected.humanJudgments.element3 !== 'pending' &&
    selected.humanJudgments.overall !== 'pending';

  const handleFinalSignOff = () => {
    if (!allFourJudged) return;
    const signed = signOffSubmission(selected.id);
    if (signed) {
      setJustSignedOffId(signed.id);
    }
  };

  const classifiedEvents = Object.entries(selected.eventTags)
    .filter(([, tag]) => tag !== 'unreviewed')
    .map(([eventId, tag]) => {
      const row = AT2_SIEM_EVENTS.find((e) => e.id === eventId);
      const note = selected.eventNotes[eventId];
      return { eventId, tag, row, note };
    });

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#111927] text-[#E2E8F0] lg:flex">
      {/* Left Queue Sidebar */}
      <aside className="shrink-0 border-b border-[#263348] bg-[#141D2B] p-4 lg:w-64 lg:border-r lg:border-b-0">
        <div className="px-2 pb-3 font-mono text-xs font-semibold text-[#6E7F9B]">
          ASSESSOR QUEUE ({state.submissions.length})
        </div>

        <div className="space-y-1.5" data-testid="trainer-queue-list">
          {state.submissions.map((sub) => {
            const isSelected = sub.id === selected.id;
            const dotClass =
              sub.status === 'satisfactory'
                ? 'bg-[#9FEF00]'
                : sub.status === 'not_yet_satisfactory'
                  ? 'bg-[#FF5F5F]'
                  : sub.isNewLiveSubmission
                    ? 'bg-[#38BDF8]'
                    : 'bg-[#FFAF00]';

            return (
              <button
                key={sub.id}
                type="button"
                data-testid={`queue-item-${sub.studentId}`}
                onClick={() => selectSubmission(sub.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#9FEF00]/50 bg-[#1E2A3B] text-white'
                    : 'border-transparent bg-[#1A2332]/60 text-[#A4B1CD] hover:bg-[#1A2332] hover:text-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    {sub.studentName}
                  </div>
                  <div className="font-mono text-[11px] text-[#6E7F9B]">
                    {sub.unitCode} · Att #{sub.attemptNumber}
                    {sub.isNewLiveSubmission ? ' · NEW' : ''}
                  </div>
                </div>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Split Workspace */}
      <div className="min-w-0 flex-1">
        {justSignedOffId === selected.id && selected.signedOffAt && (
          <div
            data-testid="signoff-confirmation-banner"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263348] bg-[#1A2332] px-6 py-3 text-xs"
          >
            <div className="flex items-center gap-2 text-[#E2E8F0]">
              <span className="h-2 w-2 rounded-full bg-[#9FEF00]" />
              <span>
                Human sign-off recorded by {selected.signedOffBy} (
                {selected.assessorCredential}) as{' '}
                <strong className="font-mono text-[#9FEF00]">
                  {selected.status === 'satisfactory'
                    ? 'SATISFACTORY'
                    : 'NOT YET SATISFACTORY'}
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              data-testid="go-to-rto-admin-btn"
              onClick={() => setActiveView('rto-admin')}
              className="rounded bg-[#9FEF00] px-3 py-1 font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
            >
              Open RTO Compliance Hub →
            </button>
          </div>
        )}

        <div className="grid min-w-0 xl:grid-cols-[1.2fr_1fr]">
          {/* LEFT PANE: Tabbed Portfolio Evidence (AT1 – AT4) */}
          <section
            data-testid="trainer-evidence-pane"
            className="min-w-0 p-6 sm:p-8 xl:border-r xl:border-[#263348]"
          >
            <div className="border-b border-[#263348] pb-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="text-xl font-bold text-[#F1F5F9]">
                  {selected.studentName}
                </h1>
                <span className="font-mono text-xs text-[#9FEF00]">
                  {selected.sectionsCompletedCount}/
                  {selected.totalSectionsCount} sections ·{' '}
                  {selected.learningMinutes} mins study logged
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6E7F9B]">
                {selected.courseCode} / {selected.unitCode} · Submitted{' '}
                {selected.submittedAt} · Authenticity declaration signed
              </p>

              {/* 4 Evidence Tabs */}
              <div className="mt-5 flex flex-wrap gap-2">
                {(
                  [
                    [
                      'at1',
                      `AT1 Written (${analysis.at1PassedCount}/${analysis.at1TotalCount})`,
                    ],
                    [
                      'at2',
                      `AT2 SIEM (${analysis.campaignsDetected.length}/5 campaigns)`,
                    ],
                    ['at3', 'AT3 Report'],
                    ['at4', 'AT4 Verification'],
                  ] as const
                ).map(([tabId, label]) => (
                  <button
                    key={tabId}
                    type="button"
                    data-testid={`trainer-tab-${tabId}`}
                    onClick={() => setEvidenceTab(tabId)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      evidenceTab === tabId
                        ? 'bg-[#9FEF00] text-[#0F172A]'
                        : 'bg-[#1A2332] text-[#A4B1CD] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab 1: AT1 10 Written Answers */}
            {evidenceTab === 'at1' && (
              <div
                data-testid="trainer-at1-pane"
                className="mt-6 max-h-[700px] space-y-4 overflow-y-auto pr-1"
              >
                {AT1_QUESTIONS.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-[#263348] bg-[#1A2332] p-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-xs font-semibold text-[#F1F5F9]">
                        Q{q.number}. {q.title}
                      </h3>
                      <span className="font-mono text-[10px] text-[#6E7F9B]">
                        {q.mapping}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed whitespace-pre-wrap text-[#CAD2E2]">
                      {selected.at1Answers[q.id]?.trim() || (
                        <span className="italic text-[#6E7F9B]">
                          No response submitted.
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 2: AT2 SIEM Precision & Campaign Breakdown */}
            {evidenceTab === 'at2' && (
              <div data-testid="trainer-at2-pane" className="mt-6 space-y-5">
                <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
                  <div className="rounded border border-[#263348] bg-[#1A2332] p-3">
                    <div className="text-[10px] text-[#6E7F9B]">CAMPAIGNS</div>
                    <div className="mt-0.5 text-sm font-bold text-[#9FEF00]">
                      {analysis.campaignsDetected.length} / 5
                    </div>
                  </div>
                  <div className="rounded border border-[#263348] bg-[#1A2332] p-3">
                    <div className="text-[10px] text-[#6E7F9B]">
                      FPs CLEARED
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#38BDF8]">
                      {analysis.falsePositivesClearedCount}
                    </div>
                  </div>
                  <div className="rounded border border-[#263348] bg-[#1A2332] p-3">
                    <div className="text-[10px] text-[#6E7F9B]">
                      CLOCK SKEW GAP
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#FFAF00]">
                      {analysis.anomalyIdentified ? 'Caught' : 'Missed'}
                    </div>
                  </div>
                  <div className="rounded border border-[#263348] bg-[#1A2332] p-3">
                    <div className="text-[10px] text-[#6E7F9B]">
                      CSV EXPORTED
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-white">
                      {selected.telemetry.datasetExported ? 'Yes' : 'No'}
                    </div>
                  </div>
                </div>

                <div className="max-h-[500px] overflow-y-auto rounded-lg border border-[#263348] bg-[#141D2B]">
                  <ul className="divide-y divide-[#263348]">
                    {classifiedEvents.map(({ eventId, tag, row, note }) => {
                      const gt = row?.groundTruth;
                      let badgeText = 'Verified FP';
                      let dotCol = 'bg-[#38BDF8]';
                      let textCol = 'text-[#CAD2E2]';

                      if (tag === 'threat') {
                        if (gt === 'threat') {
                          badgeText = 'True Threat';
                          dotCol = 'bg-[#9FEF00]';
                        } else {
                          badgeText = row?.relatedTicket
                            ? `Misflagged CAB (${row.relatedTicket})`
                            : 'Misflagged Benign';
                          dotCol = 'bg-[#FF5F5F]';
                          textCol = 'text-[#FF5F5F]';
                        }
                      } else if (tag === 'benign') {
                        if (gt === 'threat') {
                          badgeText = 'Missed Threat (Marked FP)';
                          dotCol = 'bg-[#FF5F5F]';
                          textCol = 'text-[#FF5F5F]';
                        } else if (gt === 'anomaly') {
                          badgeText = 'Missed Reliability Gap (Marked FP)';
                          dotCol = 'bg-[#FFAF00]';
                          textCol = 'text-[#FFAF00]';
                        } else {
                          badgeText = 'Verified FP';
                          dotCol = 'bg-[#38BDF8]';
                        }
                      } else if (tag === 'anomaly') {
                        if (gt === 'anomaly') {
                          badgeText = 'Reliability Gap';
                          dotCol = 'bg-[#FFAF00]';
                        } else if (gt === 'threat') {
                          badgeText = 'Threat Tagged as Gap';
                          dotCol = 'bg-[#FF5F5F]';
                          textCol = 'text-[#FF5F5F]';
                        } else {
                          badgeText = 'Benign Tagged as Gap';
                          dotCol = 'bg-[#FFAF00]';
                          textCol = 'text-[#FFAF00]';
                        }
                      }

                      return (
                        <li
                          key={eventId}
                          data-testid={`trainer-at2-event-${eventId}`}
                          className="flex items-start justify-between gap-4 px-4 py-3 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-mono text-[#F1F5F9]">
                              {eventId} · {row?.device} · {row?.srcIp}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-[#6E7F9B]">
                              {row?.excerpt}
                            </div>
                            {note && (
                              <div className="mt-1 text-[#A4B1CD]">
                                Analyst note: {note}
                              </div>
                            )}
                          </div>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] ${textCol}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${dotCol}`}
                            />
                            {badgeText}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}

            {/* Tab 3: AT3 Report */}
            {evidenceTab === 'at3' && (
              <div
                data-testid="trainer-at3-pane"
                className="mt-6 max-h-[680px] space-y-4 overflow-y-auto pr-1"
              >
                {(
                  [
                    [
                      '1. Dataset Scope & Reliability Audit',
                      selected.triageReport.datasetScopeReliability,
                    ],
                    [
                      '2. Discrepancy Breakdown & 5×5 Business Risk',
                      selected.triageReport.discrepancyAnalysis,
                    ],
                    [
                      '3. Containment, Root-Cause Fixes & Verification',
                      selected.triageReport.remediationPlan,
                    ],
                    [
                      '4. Lessons Learnt & Detection Rules',
                      selected.triageReport.detectionRuleLessons,
                    ],
                    [
                      '5. Executive Summary & Stakeholder Distribution',
                      selected.triageReport.executiveBriefDistribution,
                    ],
                  ] as const
                ).map(([heading, content]) => (
                  <div
                    key={heading}
                    className="rounded-lg border border-[#263348] bg-[#1A2332] p-4"
                  >
                    <h3 className="text-xs font-semibold text-[#9FEF00]">
                      {heading}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed whitespace-pre-wrap text-[#CAD2E2]">
                      {content?.trim() || (
                        <span className="italic text-[#6E7F9B]">
                          Not provided.
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 4: AT4 Verification */}
            {evidenceTab === 'at4' && (
              <div data-testid="trainer-at4-pane" className="mt-6 space-y-5">
                {selected.verification.mode === 'live_call' ? (
                  <div className="flex items-center gap-2.5 rounded-lg border border-[#263348] bg-[#1A2332] p-4 text-xs text-[#E2E8F0]">
                    <Calendar
                      className="h-4 w-4 text-[#38BDF8]"
                      strokeWidth={1.75}
                    />
                    <span>
                      10-minute live assessor verification call booked:{' '}
                      <strong className="text-white">
                        {selected.verification.bookedCallSlot}
                      </strong>
                    </span>
                  </div>
                ) : (
                  selected.verification.walkthrough && (
                    <div className="rounded-lg border border-[#263348] bg-[#1A2332] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-[#F1F5F9]">
                          {selected.verification.walkthrough.fileName} (
                          {selected.verification.walkthrough.durationLabel})
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsPlayingVideo((p) => !p)}
                          className="inline-flex items-center gap-1 font-mono text-[#9FEF00]"
                        >
                          {isPlayingVideo ? (
                            <>
                              <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" strokeWidth={2} />
                              Play
                            </>
                          )}
                        </button>
                      </div>
                      <div className="mt-3 space-y-1 text-xs text-[#A4B1CD]">
                        {selected.verification.walkthrough.transcript.map(
                          (line, idx) => (
                            <button
                              key={line.timestamp}
                              type="button"
                              onClick={() => setActiveLineIdx(idx)}
                              className={`flex w-full items-start gap-2.5 rounded px-2 py-1 text-left ${
                                activeLineIdx === idx
                                  ? 'bg-[#141D2B] text-white'
                                  : 'hover:text-white'
                              }`}
                            >
                              <span className="shrink-0 font-mono text-[11px] text-[#9FEF00]">
                                {line.timestamp}
                              </span>
                              <span>{line.text}</span>
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  )
                )}

                <div className="space-y-3 rounded-lg border border-[#263348] bg-[#1A2332] p-4">
                  <h3 className="text-xs font-semibold text-[#F1F5F9]">
                    Student Verbal Defence Preparation Notes
                  </h3>
                  {(
                    [
                      [
                        'False-Positive Proof',
                        selected.verification.promptResponses
                          .prompt1FalsePositive,
                      ],
                      [
                        '0–30m Priority Sequencing',
                        selected.verification.promptResponses
                          .prompt2PriorityContainment,
                      ],
                      [
                        'Clock-Skew & Evidentiary Integrity',
                        selected.verification.promptResponses
                          .prompt3ChainOfCustody,
                      ],
                    ] as const
                  ).map(([label, val]) => (
                    <div
                      key={label}
                      className="rounded border border-[#263348] bg-[#111927] p-3 text-xs"
                    >
                      <div className="font-mono text-[10px] text-[#6E7F9B]">
                        {label}
                      </div>
                      <div className="mt-1 text-[#CAD2E2]">
                        {val?.trim() || 'No note entered.'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* RIGHT PANE: Deterministic Pre-Screen & Manual Human Sign-Off */}
          <section
            data-testid="trainer-assist-pane"
            className="min-w-0 p-6 sm:p-8"
          >
            <div className="rounded-lg border border-[#263348] bg-[#1A2332] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F1F5F9]">
                  Pre-Screen Review Assistant (Draft)
                </h2>
                <span
                  data-testid="assist-recommendation-badge"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-white"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      analysis.recommendedOutcome === 'Satisfactory'
                        ? 'bg-[#9FEF00]'
                        : 'bg-[#FFAF00]'
                    }`}
                  />
                  Draft: {analysis.recommendedOutcome}
                </span>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-[#263348] pt-3 text-xs text-[#A4B1CD]">
                {analysis.integritySignals.map((sig) => (
                  <div key={sig.label} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        sig.status === 'pass'
                          ? 'bg-[#9FEF00]'
                          : sig.status === 'warn'
                            ? 'bg-[#FFAF00]'
                            : 'bg-[#FF5F5F]'
                      }`}
                    />
                    <span>
                      <strong className="text-[#E2E8F0]">{sig.label}:</strong>{' '}
                      {sig.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Element 1, Element 2, Element 3 + Overall Competency Toggles */}
            <div className="mt-6 divide-y divide-[#263348] border-t border-[#263348]">
              {analysis.criteriaEvaluation.map((crit) => {
                const key: AssessorCriterionKey = crit.key;
                const humanVal = selected.humanJudgments[key];

                return (
                  <div
                    key={crit.key}
                    data-testid={`criterion-card-${crit.key}`}
                    className="py-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[#F1F5F9]">
                          {crit.title}
                        </div>
                        <div className="font-mono text-[11px] text-[#6E7F9B]">
                          {crit.pcCodes}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[#A4B1CD]">
                        {crit.status.toUpperCase()}
                      </span>
                    </div>

                    {crit.evidenceSnippets.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs text-[#A4B1CD]">
                        {crit.evidenceSnippets.map((snip, i) => (
                          <li key={i}>{snip}</li>
                        ))}
                      </ul>
                    )}

                    {crit.gaps.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs text-[#FFAF00]">
                        {crit.gaps.map((gap, i) => (
                          <li key={i}>• {gap}</li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3 inline-flex w-full rounded-md border border-[#263348] bg-[#141D2B] p-0.5">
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
                        className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors ${
                          humanVal === 'satisfactory'
                            ? 'bg-[#9FEF00] text-[#0F172A]'
                            : 'text-[#A4B1CD] hover:text-white'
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
                        className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors ${
                          humanVal === 'not_yet_satisfactory'
                            ? 'bg-[#FF5F5F] text-white'
                            : 'text-[#A4B1CD] hover:text-white'
                        }`}
                      >
                        Not yet satisfactory
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Overall Unit Competency Decision */}
              <div className="py-4" data-testid="criterion-card-overall">
                <div className="text-sm font-semibold text-[#F1F5F9]">
                  Overall Unit Competency — ICTCYS407
                </div>
                <p className="text-xs text-[#6E7F9B]">
                  Final human TAE40122 determination across Elements 1–3, PE &amp;
                  KE
                </p>
                <div className="mt-3 inline-flex w-full rounded-md border border-[#263348] bg-[#141D2B] p-0.5">
                  <button
                    type="button"
                    data-testid="judge-overall-sat"
                    onClick={() =>
                      setHumanCriterionJudgment(
                        selected.id,
                        'overall',
                        'satisfactory',
                      )
                    }
                    className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors ${
                      selected.humanJudgments.overall === 'satisfactory'
                        ? 'bg-[#9FEF00] text-[#0F172A]'
                        : 'text-[#A4B1CD] hover:text-white'
                    }`}
                  >
                    Competent / Satisfactory
                  </button>
                  <button
                    type="button"
                    data-testid="judge-overall-nys"
                    onClick={() =>
                      setHumanCriterionJudgment(
                        selected.id,
                        'overall',
                        'not_yet_satisfactory',
                      )
                    }
                    className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors ${
                      selected.humanJudgments.overall === 'not_yet_satisfactory'
                        ? 'bg-[#FF5F5F] text-white'
                        : 'text-[#A4B1CD] hover:text-white'
                    }`}
                  >
                    Not Yet Competent
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Assessor Feedback + Sign-Off */}
            <div className="space-y-4 border-t border-[#263348] pt-5">
              <div>
                <label
                  htmlFor="assessor-feedback-box"
                  className="mb-1.5 block text-xs font-semibold text-[#CAD2E2]"
                >
                  Assessor Feedback &amp; Resubmission Guidance
                </label>
                <textarea
                  id="assessor-feedback-box"
                  data-testid="assessor-feedback-textarea"
                  rows={4}
                  value={selected.assessorFeedback}
                  onChange={(e) =>
                    setAssessorFeedback(selected.id, e.target.value)
                  }
                  className="w-full rounded-md border border-[#263348] bg-[#141D2B] p-3 text-xs leading-relaxed text-white focus:border-[#9FEF00] focus:outline-none"
                />
              </div>

              {selected.signedOffAt && (
                <p className="font-mono text-xs text-[#A4B1CD]">
                  Signed: {selected.signedOffBy} ({selected.assessorCredential}) ·{' '}
                  {selected.signedOffAt}
                </p>
              )}

              <button
                type="button"
                data-testid="human-assessor-signoff-btn"
                disabled={!allFourJudged}
                onClick={handleFinalSignOff}
                className={`w-full rounded-md px-4 py-3 text-sm font-semibold transition-colors ${
                  allFourJudged
                    ? 'bg-[#9FEF00] text-[#0F172A] hover:bg-[#B2F52C]'
                    : 'cursor-not-allowed bg-[#1A2332] text-[#6E7F9B]'
                }`}
              >
                {selected.signedOffAt
                  ? 'Update Human Assessor Sign-Off'
                  : 'Record Human Assessor Final Sign-Off'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

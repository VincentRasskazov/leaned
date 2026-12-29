import React, { useEffect, useRef, useState } from 'react';
import { Calendar, FileText, Pause, Play, Send, Upload } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { AT1_QUESTIONS } from '../../data/assessments/at1Questions';
import { LIVE_ASSESSOR_SLOTS } from '../../data/assessments/at3AndAt4Data';

export const At4VerificationPanel: React.FC<{
  onSubmitted: (submissionId: string) => void;
}> = ({ onSubmitted }) => {
  const {
    state,
    setVerificationMode,
    attachSimulatedWalkthrough,
    attachCustomWalkthrough,
    setBookedCallSlot,
    updateVerificationPrompt,
    setAuthenticityDeclared,
    submitPortfolio,
  } = useAppState();

  const ws = state.studentWorkspace;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (!playing || !ws.walkthrough) return;
    const id = window.setInterval(() => {
      setLineIdx((prev) => {
        const last = ws.walkthrough!.transcript.length - 1;
        if (prev >= last) {
          setPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, ws.walkthrough]);

  const at1ReadyCount = AT1_QUESTIONS.filter(
    (q) => (ws.at1Answers[q.id] ?? '').trim().length >= 10,
  ).length;
  const at1DraftedQuestions = AT1_QUESTIONS.filter((q) => {
    const t = (ws.at1Answers[q.id] ?? '').trim();
    return (t ? t.split(/\s+/).length : 0) >= 20;
  });
  const incompleteAt1Nums = AT1_QUESTIONS.filter((q) => {
    const t = (ws.at1Answers[q.id] ?? '').trim();
    return (t ? t.split(/\s+/).length : 0) < 20;
  }).map((q) => `Q${q.number}`);

  const promptsReadyCount = Object.values(ws.verificationPrompts).filter(
    (p) => p.trim().length >= 25,
  ).length;

  const threatTagCount = Object.values(ws.eventTags).filter(
    (t) => t === 'threat',
  ).length;
  const at3TotalLen = Object.values(ws.triageReport).join('').trim().length;
  const verificationReady =
    ws.verificationMode === 'walkthrough'
      ? ws.walkthrough !== null
      : ws.bookedCallSlot.length > 0;

  const qualityWarnings: string[] = [];
  if (incompleteAt1Nums.length > 0) {
    qualityWarnings.push(
      `AT1 questions below 20-word target: ${incompleteAt1Nums.join(', ')} (pre-screen requires 9/10 substantive responses).`,
    );
  }
  if (promptsReadyCount < 3) {
    qualityWarnings.push(
      `AT4 verbal defence notes: ${promptsReadyCount}/3 completed.`,
    );
  }
  if (!ws.telemetry.datasetExported) {
    qualityWarnings.push(
      'AT2 scoped dataset has not been exported as CSV/JSON yet (PC 1.4).',
    );
  }
  if (at3TotalLen < 400) {
    qualityWarnings.push(
      'AT3 Threat Intelligence Report is brief across one or more sections.',
    );
  }

  const canSubmit =
    ws.assessmentUnlocked &&
    at1ReadyCount >= 4 &&
    threatTagCount >= 3 &&
    at3TotalLen >= 80 &&
    verificationReady &&
    ws.authenticityDeclared;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const created = submitPortfolio();
    onSubmitted(created.id);
  };

  return (
    <div
      data-testid="at4-panel"
      className="mx-auto max-w-[880px] px-5 py-8 sm:px-8"
    >
      <div className="border-b border-[#263348] pb-5">
        <div className="font-mono text-xs text-[#9FEF00]">
          ASSESSMENT TASK 4 · PRACTICAL VERIFICATION &amp; AUTHENTICITY CHECK
        </div>
        <h2 className="mt-1 text-xl font-bold text-[#F1F5F9]">
          Oral / Walkthrough Verification &amp; Final Submission
        </h2>
        <p className="mt-1 text-xs text-[#A4B1CD]">
          Verify authorship by attaching a 2–3 minute screen-and-voice
          walkthrough or booking a 10-minute live Q&amp;A call with a qualified
          assessor, complete your three defence prompts, and sign the
          authenticity declaration.
        </p>
      </div>

      {/* Step A: Walkthrough vs Live Assessor Call */}
      <div className="mt-6 rounded-lg border border-[#263348] bg-[#1A2332] p-5">
        <h3 className="text-sm font-semibold text-[#F1F5F9]">
          1. Select Identity &amp; Walkthrough Verification Method
        </h3>

        <div className="mt-3 inline-flex w-full rounded-md border border-[#263348] bg-[#111927] p-1">
          <button
            type="button"
            data-testid="verify-mode-walkthrough"
            onClick={() => setVerificationMode('walkthrough')}
            className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors ${
              ws.verificationMode === 'walkthrough'
                ? 'bg-[#1E2A3B] text-[#9FEF00]'
                : 'text-[#A4B1CD] hover:text-white'
            }`}
          >
            2–3 min Screen &amp; Voice Walkthrough
          </button>
          <button
            type="button"
            data-testid="verify-mode-call"
            onClick={() => setVerificationMode('live_call')}
            className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors ${
              ws.verificationMode === 'live_call'
                ? 'bg-[#1E2A3B] text-[#9FEF00]'
                : 'text-[#A4B1CD] hover:text-white'
            }`}
          >
            Book 10-min Live Assessor Q&amp;A Call
          </button>
        </div>

        {ws.verificationMode === 'walkthrough' ? (
          <div className="mt-4">
            {!ws.walkthrough ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="attach-simulated-walkthrough-btn"
                  onClick={attachSimulatedWalkthrough}
                  className="rounded-md border border-[#3A4D6B] bg-[#141D2B] px-4 py-2 text-xs font-semibold text-[#E2E8F0] hover:border-[#9FEF00] hover:text-white"
                >
                  Attach Simulated 2m Walkthrough
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Upload local .mp4 / .webm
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
                className="rounded-md border border-[#263348] bg-[#111927] p-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-mono text-[#F1F5F9]">
                    <FileText
                      className="h-4 w-4 text-[#9FEF00]"
                      strokeWidth={1.75}
                    />
                    {ws.walkthrough.fileName} ({ws.walkthrough.durationLabel})
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#9FEF00]"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" strokeWidth={2} />
                        Preview
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 space-y-1 text-xs text-[#A4B1CD]">
                  {ws.walkthrough.transcript.map((line, i) => (
                    <button
                      key={line.timestamp}
                      type="button"
                      onClick={() => setLineIdx(i)}
                      className={`flex w-full items-start gap-2.5 rounded px-2 py-1 text-left ${
                        lineIdx === i
                          ? 'bg-[#1A2332] text-white'
                          : 'hover:text-white'
                      }`}
                    >
                      <span className="shrink-0 font-mono text-[11px] text-[#9FEF00]">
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
            {LIVE_ASSESSOR_SLOTS.map((slot) => {
              const selected = ws.bookedCallSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setBookedCallSlot(slot)}
                  className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors ${
                    selected
                      ? 'border-[#9FEF00] bg-[#141D2B] text-white'
                      : 'border-[#263348] bg-[#111927] text-[#A4B1CD] hover:border-[#3A4D6B]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Calendar
                      className="h-3.5 w-3.5 text-[#38BDF8]"
                      strokeWidth={1.75}
                    />
                    {slot}
                  </span>
                  {selected && (
                    <span className="font-mono text-[#9FEF00]">Booked</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Step B: 3 Oral Defence Preparation Prompts */}
      <div className="mt-6 rounded-lg border border-[#263348] bg-[#1A2332] p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[#F1F5F9]">
            2. Verbal Defence Preparation Notes
          </h3>
          <p className="mt-0.5 text-xs text-[#A4B1CD]">
            Prepare concise notes on the three verification questions your
            assessor probes during review.
          </p>
        </div>

        <div>
          <label
            htmlFor="vp-1"
            className="mb-1 block text-xs font-medium text-[#CAD2E2]"
          >
            Prompt A: How did you prove 10.20.99.50 port sweeps were a false
            positive rather than lateral movement?
          </label>
          <textarea
            id="vp-1"
            data-testid="at4-prompt-1"
            rows={2}
            value={ws.verificationPrompts.prompt1FalsePositive}
            onChange={(e) =>
              updateVerificationPrompt('prompt1FalsePositive', e.target.value)
            }
            placeholder="Cite Asset Register hostname + CAB ticket ID and UTC window..."
            className="w-full rounded-md border border-[#263348] bg-[#111927] p-2.5 text-xs text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vp-2"
            className="mb-1 block text-xs font-medium text-[#CAD2E2]"
          >
            Prompt B: Which single threat did you sequence first for 0–30 minute
            containment and why?
          </label>
          <textarea
            id="vp-2"
            data-testid="at4-prompt-2"
            rows={2}
            value={ws.verificationPrompts.prompt2PriorityContainment}
            onChange={(e) =>
              updateVerificationPrompt(
                'prompt2PriorityContainment',
                e.target.value,
              )
            }
            placeholder="Explain your P1 triage priority rationale..."
            className="w-full rounded-md border border-[#263348] bg-[#111927] p-2.5 text-xs text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vp-3"
            className="mb-1 block text-xs font-medium text-[#CAD2E2]"
          >
            Prompt C: How did you handle clock-skew anomalies and preserve
            dataset integrity?
          </label>
          <textarea
            id="vp-3"
            data-testid="at4-prompt-3"
            rows={2}
            value={ws.verificationPrompts.prompt3ChainOfCustody}
            onChange={(e) =>
              updateVerificationPrompt('prompt3ChainOfCustody', e.target.value)
            }
            placeholder="Note dc-syd-01 +192s offset, record_id dedup, and read-only export..."
            className="w-full rounded-md border border-[#263348] bg-[#111927] p-2.5 text-xs text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
          />
        </div>
      </div>

      {/* Step C: Portfolio Readiness + Authenticity Declaration + Submit */}
      <div className="mt-6 rounded-lg border border-[#263348] bg-[#1A2332] p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
          <div className="rounded border border-[#263348] bg-[#111927] p-2.5">
            <div className="text-[10px] text-[#6E7F9B]">AT1 (20+ WORDS)</div>
            <div
              className={`mt-0.5 ${
                at1DraftedQuestions.length >= 9
                  ? 'text-[#9FEF00]'
                  : 'text-[#FFAF00]'
              }`}
            >
              {at1DraftedQuestions.length} / 10 drafted
            </div>
          </div>
          <div className="rounded border border-[#263348] bg-[#111927] p-2.5">
            <div className="text-[10px] text-[#6E7F9B]">AT2 THREATS</div>
            <div className="mt-0.5 text-white">{threatTagCount} tagged</div>
          </div>
          <div className="rounded border border-[#263348] bg-[#111927] p-2.5">
            <div className="text-[10px] text-[#6E7F9B]">AT3 REPORT</div>
            <div className="mt-0.5 text-white">{at3TotalLen} chars</div>
          </div>
          <div className="rounded border border-[#263348] bg-[#111927] p-2.5">
            <div className="text-[10px] text-[#6E7F9B]">AT4 VERIFY</div>
            <div className="mt-0.5 text-white">
              {verificationReady
                ? `Ready (${promptsReadyCount}/3 notes)`
                : 'Pending'}
            </div>
          </div>
        </div>

        {qualityWarnings.length > 0 && (
          <div
            data-testid="at4-readiness-warning"
            className="rounded-md border border-[#FFAF00]/40 bg-[#FFAF00]/10 p-3.5 text-xs text-[#FFAF00]"
          >
            <div className="font-mono text-[11px] font-semibold">
              PORTFOLIO COMPLETENESS NOTICE (MAY TRIGGER NOT YET SATISFACTORY)
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#FCD34D]">
              {qualityWarnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#263348] bg-[#111927] p-3.5 text-xs leading-relaxed text-[#A4B1CD]">
          <input
            type="checkbox"
            data-testid="authenticity-checkbox"
            checked={ws.authenticityDeclared}
            onChange={(e) => setAuthenticityDeclared(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#3A4D6B] bg-[#141D2B] accent-[#9FEF00]"
          />
          <span>
            <strong className="text-[#F1F5F9]">
              Student Authenticity Declaration:
            </strong>{' '}
            I declare that all responses across AT1, AT2, AT3, and AT4 are my
            own genuine work. Automated pre-screen tools assist assessors in
            organising evidence telemetry, while all competency decisions are
            made exclusively by a qualified human trainer and assessor.
          </span>
        </label>

        <button
          type="button"
          data-testid="submit-assessment-btn"
          disabled={!canSubmit}
          onClick={handleSubmit}
          className={`flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition-colors ${
            canSubmit
              ? 'bg-[#9FEF00] text-[#0F172A] hover:bg-[#B2F52C]'
              : 'cursor-not-allowed bg-[#141D2B] text-[#6E7F9B]'
          }`}
        >
          <Send className="h-4 w-4" strokeWidth={2} />
          <span>Submit Complete ICTCYS407 Portfolio (AT1–AT4)</span>
        </button>
      </div>
    </div>
  );
};

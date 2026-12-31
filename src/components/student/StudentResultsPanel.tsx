import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, RotateCcw, X } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { PARTNER_RTO_LABEL, SECTION_17_DISCLOSURE } from '../../data/vetData';
import type { CriterionJudgment } from '../../types';
import { useEscapeKey } from '../../utils/useEscapeKey';

function judgmentLabel(j: CriterionJudgment): string {
  if (j === 'satisfactory') return 'Satisfactory';
  if (j === 'not_yet_satisfactory') return 'Not Yet Satisfactory';
  return 'Pending review';
}

function judgmentColor(j: CriterionJudgment): string {
  if (j === 'satisfactory') return 'text-[#9FEF00]';
  if (j === 'not_yet_satisfactory') return 'text-[#FF5F5F]';
  return 'text-[#A4B1CD]';
}

export const StudentResultsPanel: React.FC = () => {
  const { state, startResubmission, openStudentCoursework } = useAppState();
  const [certModalOpen, setCertModalOpen] = useState(false);

  useEscapeKey(certModalOpen, () => setCertModalOpen(false));

  const activeSessionStudent =
    state.sessionUser?.role === 'student' ? state.sessionUser : null;
  const studentRecord =
    (activeSessionStudent
      ? state.roster.find(
          (r) =>
            r.email.toLowerCase() === activeSessionStudent.email.toLowerCase() ||
            r.name.toLowerCase() === activeSessionStudent.name.toLowerCase(),
        )
      : state.roster.find((r) => r.id === 'stu-lachlan')) ?? state.roster[0];

  const studentId = studentRecord?.id ?? 'stu-lachlan';
  const attempts = state.submissions
    .filter((s) => s.studentId === studentId)
    .sort((a, b) => b.attemptNumber - a.attemptNumber);

  const latest = attempts[0] ?? null;

  const officialStatus =
    studentRecord?.certStatus === 'Issued'
      ? 'Statement of Attainment Issued'
      : latest?.status === 'satisfactory' ||
          studentRecord?.assessmentStatus === 'Signed Off — Satisfactory'
        ? 'Competent'
        : latest?.status === 'not_yet_satisfactory'
          ? 'Not Yet Satisfactory — Resubmission Required'
          : latest?.status === 'pending_review'
            ? 'Submitted — Pending Assessor Review'
            : 'In Progress';

  const statusDot =
    officialStatus === 'Competent' ||
    officialStatus === 'Statement of Attainment Issued'
      ? 'bg-[#9FEF00]'
      : officialStatus.startsWith('Not Yet Satisfactory')
        ? 'bg-[#FF5F5F]'
        : officialStatus.startsWith('Submitted')
          ? 'bg-[#FFAF00]'
          : 'bg-[#6E7F9B]';

  const needsResubmission = latest?.status === 'not_yet_satisfactory';

  return (
    <div
      data-testid="student-results-panel"
      className="mx-auto max-w-5xl px-5 py-8 sm:px-8"
    >
      {/* Top Official Unit Outcome Strip */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#263348] pb-6">
        <div>
          <p className="font-mono text-xs text-[#A4B1CD]">
            ICTCYS407 · Gather, analyse and interpret threat data
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F1F5F9]">
            Results, Assessor Feedback &amp; Certification
          </h1>
          <div
            data-testid="student-official-status"
            className="mt-2.5 inline-flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]"
          >
            <span className={`h-2 w-2 rounded-full ${statusDot}`} />
            <span>{officialStatus}</span>
          </div>
        </div>

        <div className="text-right text-xs text-[#A4B1CD]">
          <div>Learner: {studentRecord?.name}</div>
          <div className="mt-0.5 font-mono text-[#6E7F9B]">
            USI: {studentRecord?.usi} (Verified)
          </div>
        </div>
      </div>

      {/* Issued AQF Statement of Attainment Card */}
      {studentRecord?.certStatus === 'Issued' && (
        <section
          data-testid="student-soa-card"
          className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#263348] bg-[#141D2B] px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[#9FEF00]"
              strokeWidth={2}
            />
            <div>
              <h2 className="text-sm font-semibold text-[#F1F5F9]">
                AQF Statement of Attainment Issued ({studentRecord.certNumber})
              </h2>
              <p className="mt-0.5 text-xs text-[#A4B1CD]">
                Issued by {PARTNER_RTO_LABEL} on {studentRecord.certIssuedAt}.
                Recorded on the 30-year AQF Certification Register.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="student-view-soa-btn"
            onClick={() => setCertModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={2} />
            View / Print Record
          </button>
        </section>
      )}

      {/* Resubmission Action Panel when latest attempt is Not Yet Satisfactory */}
      {needsResubmission && latest && (
        <section
          data-testid="student-resubmission-banner"
          className="mt-6 border-l-2 border-[#FF5F5F] bg-[#141D2B] px-5 py-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-[#F1F5F9]">
                Resubmission required for Attempt #{latest.attemptNumber}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#A4B1CD]">
                Review your assessor&apos;s feedback below, address the specific
                gaps across AT1–AT4 (your previous answers remain saved), and
                submit Attempt #{latest.attemptNumber + 1}.
              </p>
            </div>
            <button
              type="button"
              data-testid="revise-resubmit-btn"
              onClick={startResubmission}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
              Revise &amp; Submit Attempt #{latest.attemptNumber + 1}
            </button>
          </div>
        </section>
      )}

      {/* Attempt History & Element-by-Element Outcomes */}
      <section className="mt-8">
        <h2 className="text-base font-semibold text-[#F1F5F9]">
          Assessment attempt history ({attempts.length})
        </h2>

        {attempts.length === 0 ? (
          <div className="mt-4 border-t border-[#263348] py-8 text-sm text-[#A4B1CD]">
            <p>
              You have not submitted your ICTCYS407 portfolio (AT1–AT4) yet.
              Complete your coursework modules and submit your portfolio to
              receive written assessor feedback here.
            </p>
            <button
              type="button"
              onClick={() => openStudentCoursework()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
            >
              Open coursework &amp; labs
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#263348] border-t border-[#263348]">
            {attempts.map((attempt) => {
              const outcomeText =
                attempt.status === 'satisfactory'
                  ? 'Competent / Satisfactory'
                  : attempt.status === 'not_yet_satisfactory'
                    ? 'Not Yet Satisfactory'
                    : 'Pending Assessor Review';

              const outcomeColor =
                attempt.status === 'satisfactory'
                  ? 'text-[#9FEF00]'
                  : attempt.status === 'not_yet_satisfactory'
                    ? 'text-[#FF5F5F]'
                    : 'text-[#FFAF00]';

              return (
                <article
                  key={attempt.id}
                  data-testid={`student-attempt-${attempt.attemptNumber}`}
                  className="py-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="text-base font-semibold text-[#F1F5F9]">
                        Attempt #{attempt.attemptNumber}
                      </h3>
                      <span className="font-mono text-xs text-[#6E7F9B]">
                        {attempt.id} · Submitted {attempt.submittedAt}
                      </span>
                    </div>
                    <span className={`font-mono text-xs font-semibold ${outcomeColor}`}>
                      {outcomeText}
                    </span>
                  </div>

                  {attempt.signedOffBy && (
                    <p className="mt-1 text-xs text-[#A4B1CD]">
                      Assessed by {attempt.signedOffBy} (
                      {attempt.assessorCredential ?? 'TAE40122'}) on{' '}
                      {attempt.signedOffAt}
                    </p>
                  )}

                  {/* Flat 4-Column Element Outcome Row */}
                  <dl className="mt-4 grid grid-cols-2 divide-y divide-[#263348] border-t border-b border-[#263348] py-3 text-xs sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                    <div className="pb-2.5 sm:pr-4 sm:pb-0">
                      <dt className="text-[#6E7F9B]">Element 1 · Gather</dt>
                      <dd
                        className={`mt-1 font-medium ${judgmentColor(
                          attempt.humanJudgments.element1,
                        )}`}
                      >
                        {judgmentLabel(attempt.humanJudgments.element1)}
                      </dd>
                    </div>
                    <div className="pb-2.5 sm:px-4 sm:pb-0">
                      <dt className="text-[#6E7F9B]">Element 2 · Analyse</dt>
                      <dd
                        className={`mt-1 font-medium ${judgmentColor(
                          attempt.humanJudgments.element2,
                        )}`}
                      >
                        {judgmentLabel(attempt.humanJudgments.element2)}
                      </dd>
                    </div>
                    <div className="pt-2.5 sm:px-4 sm:pt-0">
                      <dt className="text-[#6E7F9B]">Element 3 · Interpret</dt>
                      <dd
                        className={`mt-1 font-medium ${judgmentColor(
                          attempt.humanJudgments.element3,
                        )}`}
                      >
                        {judgmentLabel(attempt.humanJudgments.element3)}
                      </dd>
                    </div>
                    <div className="pt-2.5 sm:pl-4 sm:pt-0">
                      <dt className="text-[#6E7F9B]">Overall unit outcome</dt>
                      <dd
                        className={`mt-1 font-semibold ${judgmentColor(
                          attempt.humanJudgments.overall,
                        )}`}
                      >
                        {judgmentLabel(attempt.humanJudgments.overall)}
                      </dd>
                    </div>
                  </dl>

                  {/* Full Written Assessor Feedback */}
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-[#CAD2E2]">
                      Assessor written feedback
                    </div>
                    {attempt.signedOffAt && attempt.assessorFeedback ? (
                      <p
                        data-testid={`attempt-feedback-${attempt.attemptNumber}`}
                        className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#E2E8F0]"
                      >
                        {attempt.assessorFeedback}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-[#6E7F9B]">
                        Your portfolio is queued for review by a qualified
                        TAE40122 assessor (typical turnaround 3–5 business
                        days).
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Printable AQF Statement of Attainment Modal (Zero NRT Logo) */}
      {certModalOpen && studentRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          data-testid="student-soa-modal"
        >
          <div className="w-full max-w-lg rounded-lg border border-[#263348] bg-[#141D2B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#263348] px-6 py-4">
              <h2 className="text-sm font-semibold text-[#F1F5F9]">
                AQF Statement of Attainment Record
              </h2>
              <button
                type="button"
                onClick={() => setCertModalOpen(false)}
                aria-label="Close statement of attainment modal"
                className="rounded p-1 text-[#6E7F9B] hover:bg-[#1E2A3B] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6">
              <div className="rounded-md border border-slate-200 bg-white px-7 py-6 text-slate-900">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
                  <div className="text-sm font-semibold text-slate-900">
                    {PARTNER_RTO_LABEL}
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    {studentRecord.certNumber}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="text-xs text-slate-500">Statement issued to</div>
                    <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                      {studentRecord.name}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">
                      Competency attained
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-slate-900">
                      ICTCYS407 — Gather, analyse and interpret threat data
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600">
                      Enrolled pathway: {studentRecord.courseCode} —{' '}
                      {studentRecord.courseTitle}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-xs">
                    <div>
                      <div className="text-slate-500">Verified USI</div>
                      <div className="mt-0.5 font-mono text-slate-800">
                        {studentRecord.usi}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Issue date</div>
                      <div className="mt-0.5 font-mono text-slate-800">
                        {studentRecord.certIssuedAt}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-slate-500">Assessor sign-off</div>
                      <div className="mt-0.5 text-slate-800">
                        {studentRecord.assessorName ?? 'David Kowalski'} (
                        {studentRecord.assessorCredential ?? 'TAE40122'})
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-5 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
                  {SECTION_17_DISCLOSURE}
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-md border border-[#263348] px-3.5 py-2 text-xs font-medium text-[#CAD2E2] hover:bg-[#1E2A3B]"
                >
                  Print record
                </button>
                <button
                  type="button"
                  onClick={() => setCertModalOpen(false)}
                  className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

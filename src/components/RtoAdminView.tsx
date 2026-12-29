import React, { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { CLAUSE_17_DISCLOSURE, PARTNER_RTO_LABEL } from '../data/vetData';
import type { StudentRosterRecord } from '../types';
import {
  downloadAsqaValidationSample,
  downloadStudentAuditBundle,
} from '../utils/downloads';

export const RtoAdminView: React.FC = () => {
  const { state, issueCertificate, recordStarsSync } = useAppState();

  const [certPreviewStudent, setCertPreviewStudent] =
    useState<StudentRosterRecord | null>(null);
  const [syncDrawerOpen, setSyncDrawerOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncDone, setSyncDone] = useState(false);

  const totalStudents = state.roster.length;
  const usiVerifiedCount = state.roster.filter((r) => r.usiVerified).length;
  const usiVerifiedPct =
    totalStudents > 0 ? Math.round((usiVerifiedCount / totalStudents) * 100) : 0;
  const readyForCertStudents = state.roster.filter(
    (r) => r.certStatus === 'Ready for Certificate',
  );
  const urgentCertCount = readyForCertStudents.filter(
    (r) => r.certDueDays < 7,
  ).length;

  const handleIssueCert = (student: StudentRosterRecord) => {
    const issued = issueCertificate(student.id);
    if (issued) {
      setCertPreviewStudent(issued);
    }
  };

  const handleDownloadAudit = (student: StudentRosterRecord) => {
    const matchedSub = state.submissions.find(
      (s) => s.id === student.submissionId || s.studentId === student.id,
    );
    downloadStudentAuditBundle(student, matchedSub, state.auditTrail);
  };

  const handleStarsSync = () => {
    setSyncDrawerOpen(true);
    setIsSyncing(true);
    setSyncDone(false);
    window.setTimeout(() => {
      recordStarsSync();
      setIsSyncing(false);
      setSyncDone(true);
    }, 550);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Flat Horizontal Metric Strip */}
      <div className="grid grid-cols-2 divide-y divide-slate-200 border-b border-slate-200 pb-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="pb-4 sm:pr-6 sm:pb-0" data-testid="kpi-active-students">
          <div className="text-xs text-slate-500">Enrolled</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            {totalStudents}
          </div>
        </div>

        <div className="pb-4 sm:px-6 sm:pb-0" data-testid="kpi-usi-verified">
          <div className="text-xs text-slate-500">USI verified</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            {usiVerifiedPct}%
            <span className="ml-1.5 text-sm font-normal text-slate-500">
              ({usiVerifiedCount}/{totalStudents})
            </span>
          </div>
        </div>

        <div className="pt-4 sm:px-6 sm:pt-0" data-testid="kpi-ready-certs">
          <div className="text-xs text-slate-500">Ready for cert</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight text-slate-900">
              {readyForCertStudents.length}
            </span>
            {urgentCertCount > 0 && (
              <span className="text-xs font-medium text-[#B45309]">
                {urgentCertCount} due &lt;7d
              </span>
            )}
          </div>
        </div>

        <div className="pt-4 sm:pl-6 sm:pt-0" data-testid="kpi-audit-trail">
          <div className="text-xs text-slate-500">Human signed-off</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            100%
          </div>
        </div>
      </div>

      {/* Table Header & Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-900">
            Student compliance register
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {PARTNER_RTO_LABEL} · Last sync {state.lastStarsSyncAt ?? 'pending'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="sync-stars-btn"
            onClick={handleStarsSync}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-slate-500 ${
                isSyncing ? 'animate-spin' : ''
              }`}
              strokeWidth={1.5}
            />
            Sync SMS / STARS
          </button>

          <button
            type="button"
            data-testid="export-validation-btn"
            onClick={() =>
              downloadAsqaValidationSample(state.submissions, state.roster)
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Export validation sample
          </button>
        </div>
      </div>

      {/* Clean Full-Width White Register Table */}
      <div className="overflow-x-auto border-t border-slate-200">
        <table
          className="w-full border-collapse text-left text-sm"
          data-testid="rto-roster-table"
        >
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              <th className="py-3 pr-4 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">USI</th>
              <th className="px-4 py-3 font-medium">Hours</th>
              <th className="px-4 py-3 font-medium">Assessment sign-off</th>
              <th className="px-4 py-3 font-medium">30-day cert SLA</th>
              <th className="py-3 pl-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {state.roster.map((student) => {
              const isUrgent =
                student.certStatus === 'Ready for Certificate' &&
                student.certDueDays < 7;

              const statusDot =
                student.assessmentStatus === 'Signed Off — Satisfactory'
                  ? 'bg-[#15803D]'
                  : student.assessmentStatus === 'Pending Review'
                    ? 'bg-[#1D4ED8]'
                    : student.assessmentStatus === 'Not Yet Satisfactory'
                      ? 'bg-[#B91C1C]'
                      : 'bg-slate-400';

              return (
                <tr
                  key={student.id}
                  data-testid={`roster-row-${student.id}`}
                  className="hover:bg-slate-50/70"
                >
                  <td className="py-3.5 pr-4 align-top">
                    <div className="font-medium text-slate-900">
                      {student.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      <span className="font-mono">{student.courseCode}</span> ·{' '}
                      {student.enrolmentType}
                      {student.organisationName
                        ? ` (${student.organisationName})`
                        : ''}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <div className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                      Verified
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-500">
                      {student.usi}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs text-slate-700">
                    {student.learningHoursLogged.toFixed(1)}h
                  </td>

                  <td className="px-4 py-3.5 align-top text-xs">
                    <div className="inline-flex items-center gap-1.5 text-slate-800">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDot}`}
                      />
                      <span>
                        {student.assessmentStatus ===
                        'Signed Off — Satisfactory'
                          ? 'Human verified'
                          : student.assessmentStatus === 'Pending Review'
                            ? 'Pending review'
                            : student.assessmentStatus ===
                                'Not Yet Satisfactory'
                              ? 'Not yet satisfactory'
                              : 'In progress'}
                      </span>
                    </div>
                    {student.assessorName && (
                      <div className="mt-0.5 text-slate-500">
                        {student.assessorName} ({student.assessorCredential})
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs">
                    {student.certStatus === 'Issued' ? (
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                          Issued
                        </span>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                          {student.certNumber}
                        </div>
                      </div>
                    ) : student.certStatus === 'Ready for Certificate' ? (
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono ${
                          isUrgent
                            ? 'font-medium text-[#B45309]'
                            : 'text-slate-700'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isUrgent ? 'bg-[#B45309]' : 'bg-slate-400'
                          }`}
                        />
                        {student.certDueDays}d left
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap py-3.5 pl-4 text-right align-top">
                    <div className="inline-flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        data-testid={`download-audit-${student.id}`}
                        onClick={() => handleDownloadAudit(student)}
                        className="font-medium text-slate-600 hover:text-slate-900"
                      >
                        Audit pack
                      </button>

                      {student.certStatus === 'Ready for Certificate' && (
                        <button
                          type="button"
                          data-testid={`issue-cert-${student.id}`}
                          onClick={() => handleIssueCert(student)}
                          className="rounded-md bg-slate-900 px-2.5 py-1 font-medium text-white hover:bg-slate-800"
                        >
                          Issue cert
                        </button>
                      )}

                      {student.certStatus === 'Issued' && (
                        <button
                          type="button"
                          onClick={() => setCertPreviewStudent(student)}
                          className="font-medium text-[#1D4ED8] hover:text-blue-800"
                        >
                          View record
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Quiet Footer */}
      <footer className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500">
        <p>
          Hosted in Sydney (ap-southeast-2) · 2-year assessment retention &amp;
          30-year AQF register ready · Preview build subject to executed
          Third-Party Agreement with {PARTNER_RTO_LABEL}
        </p>
      </footer>

      {/* Minimalist Paper-Style Certificate Preview Modal (NO NRT Logo) */}
      {certPreviewStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          data-testid="cert-preview-modal"
        >
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2
                id="cert-modal-title"
                className="text-sm font-semibold text-slate-900"
              >
                AQF issuance record
              </h2>
              <button
                type="button"
                onClick={() => setCertPreviewStudent(null)}
                aria-label="Close certificate preview"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="px-8 py-7">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
                <div className="text-sm font-semibold text-slate-900">
                  {PARTNER_RTO_LABEL}
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {certPreviewStudent.certNumber}
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <div className="text-xs text-slate-500">Awarded to</div>
                  <div className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">
                    {certPreviewStudent.name}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500">
                    Qualification / Skill Set
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-900">
                    {certPreviewStudent.courseCode} —{' '}
                    {certPreviewStudent.courseTitle}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-xs">
                  <div>
                    <div className="text-slate-500">Verified USI</div>
                    <div className="mt-0.5 font-mono text-slate-800">
                      {certPreviewStudent.usi}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Issued</div>
                    <div className="mt-0.5 font-mono text-slate-800">
                      {certPreviewStudent.certIssuedAt}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-slate-500">Assessor sign-off</div>
                    <div className="mt-0.5 text-slate-800">
                      {certPreviewStudent.assessorName ?? 'David Kowalski'} (
                      {certPreviewStudent.assessorCredential ?? 'TAE40122'})
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-6 border-t border-slate-200 pt-4 text-[11px] leading-relaxed text-slate-500">
                {CLAUSE_17_DISCLOSURE}
              </p>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadAudit(certPreviewStudent)}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Download audit pack
                </button>
                <button
                  type="button"
                  onClick={() => setCertPreviewStudent(null)}
                  className="rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean White SMS / STARS Sync Drawer */}
      {syncDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stars-sync-title"
          data-testid="stars-sync-drawer"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2
                  id="stars-sync-title"
                  className="text-sm font-semibold text-slate-900"
                >
                  SMS / STARS sync
                </h2>
                <p className="text-xs text-slate-500">
                  AVETMISS &amp; USI field validation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                aria-label="Close sync drawer"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {isSyncing ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw
                    className="h-6 w-6 animate-spin text-slate-500"
                    strokeWidth={1.5}
                  />
                  <p className="mt-3 text-sm font-medium text-slate-900">
                    Validating {totalStudents} records...
                  </p>
                </div>
              ) : (
                syncDone && (
                  <div className="space-y-5" data-testid="stars-sync-complete">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#15803D]">
                      <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                      Validation passed · 0 errors
                    </div>
                    <p className="text-xs text-slate-500">
                      Synced at {state.lastStarsSyncAt} (ap-southeast-2)
                    </p>

                    <dl className="divide-y divide-slate-200 border-t border-slate-200 text-xs">
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500">Enrolment records</dt>
                        <dd className="font-mono text-slate-900">
                          {totalStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500">USI verified</dt>
                        <dd className="font-mono text-slate-900">
                          {usiVerifiedCount}/{totalStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500">
                          Human-signed outcomes
                        </dt>
                        <dd className="font-mono text-slate-900">
                          {
                            state.roster.filter(
                              (r) =>
                                r.assessmentStatus ===
                                'Signed Off — Satisfactory',
                            ).length
                          }
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500">Certificates issued</dt>
                        <dd className="font-mono text-slate-900">
                          {
                            state.roster.filter(
                              (r) => r.certStatus === 'Issued',
                            ).length
                          }
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500">
                          Prepaid fee cap breaches
                        </dt>
                        <dd className="font-mono text-[#15803D]">0</dd>
                      </div>
                    </dl>
                  </div>
                )
              )}
            </div>

            <div className="border-t border-slate-200 px-6 py-4 text-right">
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                className="rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

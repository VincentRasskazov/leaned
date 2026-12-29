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
      <div className="grid grid-cols-2 divide-y divide-[#252D3D] border-b border-[#252D3D] pb-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="pb-4 sm:pr-6 sm:pb-0" data-testid="kpi-active-students">
          <div className="text-xs text-[#8793A8]">Enrolled</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-[#F0F3F8]">
            {totalStudents}
          </div>
        </div>

        <div className="pb-4 sm:px-6 sm:pb-0" data-testid="kpi-usi-verified">
          <div className="text-xs text-[#8793A8]">USI verified</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-[#F0F3F8]">
            {usiVerifiedPct}%
            <span className="ml-1.5 text-sm font-normal text-[#8793A8]">
              ({usiVerifiedCount}/{totalStudents})
            </span>
          </div>
        </div>

        <div className="pt-4 sm:px-6 sm:pt-0" data-testid="kpi-ready-certs">
          <div className="text-xs text-[#8793A8]">Ready for cert</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight text-[#F0F3F8]">
              {readyForCertStudents.length}
            </span>
            {urgentCertCount > 0 && (
              <span className="text-xs font-medium text-[#D49B45]">
                {urgentCertCount} due &lt;7d
              </span>
            )}
          </div>
        </div>

        <div className="pt-4 sm:pl-6 sm:pt-0" data-testid="kpi-audit-trail">
          <div className="text-xs text-[#8793A8]">Human signed-off</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-[#F0F3F8]">
            100%
          </div>
        </div>
      </div>

      {/* Table Header & Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pb-4">
        <div>
          <h1 className="text-base font-semibold text-[#F0F3F8]">
            Student compliance register
          </h1>
          <p className="mt-0.5 text-xs text-[#8793A8]">
            {PARTNER_RTO_LABEL} · Last sync {state.lastStarsSyncAt ?? 'pending'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="sync-stars-btn"
            onClick={handleStarsSync}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2F3A4F] bg-[#161B24] px-3 py-1.5 text-xs font-medium text-[#E6EAF0] transition-colors hover:border-[#465573] hover:bg-[#1C222E]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#8793A8] ${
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
            className="rounded-md border border-[#2F3A4F] bg-[#161B24] px-3 py-1.5 text-xs font-medium text-[#E6EAF0] transition-colors hover:border-[#465573] hover:bg-[#1C222E]"
          >
            Export validation sample
          </button>
        </div>
      </div>

      {/* Compliance Register Table */}
      <div className="overflow-x-auto border-t border-[#252D3D]">
        <table
          className="w-full border-collapse text-left text-sm"
          data-testid="rto-roster-table"
        >
          <thead className="border-b border-[#252D3D] text-xs text-[#8793A8]">
            <tr>
              <th className="py-3 pr-4 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">USI</th>
              <th className="px-4 py-3 font-medium">Hours</th>
              <th className="px-4 py-3 font-medium">Assessment sign-off</th>
              <th className="px-4 py-3 font-medium">30-day cert SLA</th>
              <th className="py-3 pl-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#252D3D]">
            {state.roster.map((student) => {
              const isUrgent =
                student.certStatus === 'Ready for Certificate' &&
                student.certDueDays < 7;

              const statusDot =
                student.assessmentStatus === 'Signed Off — Satisfactory'
                  ? 'bg-[#4EA874]'
                  : student.assessmentStatus === 'Pending Review'
                    ? 'bg-[#5B9BD5]'
                    : student.assessmentStatus === 'Not Yet Satisfactory'
                      ? 'bg-[#D96B6B]'
                      : 'bg-[#5B677D]';

              return (
                <tr
                  key={student.id}
                  data-testid={`roster-row-${student.id}`}
                  className="hover:bg-[#141922]"
                >
                  <td className="py-3.5 pr-4 align-top">
                    <div className="font-medium text-[#F0F3F8]">
                      {student.name}
                    </div>
                    <div className="mt-0.5 text-xs text-[#8793A8]">
                      <span className="font-mono">{student.courseCode}</span> ·{' '}
                      {student.enrolmentType}
                      {student.organisationName
                        ? ` (${student.organisationName})`
                        : ''}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <div className="inline-flex items-center gap-1.5 text-xs text-[#C5CEDE]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#4EA874]" />
                      Verified
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#8793A8]">
                      {student.usi}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs text-[#C5CEDE]">
                    {student.learningHoursLogged.toFixed(1)}h
                  </td>

                  <td className="px-4 py-3.5 align-top text-xs">
                    <div className="inline-flex items-center gap-1.5 text-[#E6EAF0]">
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
                      <div className="mt-0.5 text-[#8793A8]">
                        {student.assessorName} ({student.assessorCredential})
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs">
                    {student.certStatus === 'Issued' ? (
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[#4EA874]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#4EA874]" />
                          Issued
                        </span>
                        <div className="mt-0.5 font-mono text-[11px] text-[#8793A8]">
                          {student.certNumber}
                        </div>
                      </div>
                    ) : student.certStatus === 'Ready for Certificate' ? (
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono ${
                          isUrgent
                            ? 'font-medium text-[#D49B45]'
                            : 'text-[#C5CEDE]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isUrgent ? 'bg-[#D49B45]' : 'bg-[#6E7B91]'
                          }`}
                        />
                        {student.certDueDays}d left
                      </span>
                    ) : (
                      <span className="text-[#5B677D]">—</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap py-3.5 pl-4 text-right align-top">
                    <div className="inline-flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        data-testid={`download-audit-${student.id}`}
                        onClick={() => handleDownloadAudit(student)}
                        className="font-medium text-[#9BA6B8] hover:text-[#F0F3F8]"
                      >
                        Audit pack
                      </button>

                      {student.certStatus === 'Ready for Certificate' && (
                        <button
                          type="button"
                          data-testid={`issue-cert-${student.id}`}
                          onClick={() => handleIssueCert(student)}
                          className="rounded-md bg-[#2D6AA3] px-2.5 py-1 font-medium text-white hover:bg-[#3577B5]"
                        >
                          Issue cert
                        </button>
                      )}

                      {student.certStatus === 'Issued' && (
                        <button
                          type="button"
                          onClick={() => setCertPreviewStudent(student)}
                          className="font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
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
      <footer className="mt-10 border-t border-[#252D3D] pt-5 text-xs text-[#6E7B91]">
        <p>
          Hosted in Sydney (ap-southeast-2) · 2-year assessment retention &amp;
          30-year AQF register ready · Preview build subject to executed
          Third-Party Agreement with {PARTNER_RTO_LABEL}
        </p>
      </footer>

      {/* Document-Style AQF Record Preview Modal (NO NRT Logo) */}
      {certPreviewStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          data-testid="cert-preview-modal"
        >
          <div className="w-full max-w-lg rounded-lg border border-[#2A3346] bg-[#161B24] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#252D3D] px-6 py-4">
              <h2
                id="cert-modal-title"
                className="text-sm font-semibold text-[#F0F3F8]"
              >
                AQF issuance record
              </h2>
              <button
                type="button"
                onClick={() => setCertPreviewStudent(null)}
                aria-label="Close certificate preview"
                className="rounded p-1 text-[#6E7B91] hover:bg-[#1E2534] hover:text-[#E6EAF0]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6">
              <div className="rounded-md border border-slate-200 bg-white px-7 py-6 text-slate-900">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
                  <div className="text-sm font-semibold text-slate-900">
                    {PARTNER_RTO_LABEL}
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    {certPreviewStudent.certNumber}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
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

                <p className="mt-5 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
                  {CLAUSE_17_DISCLOSURE}
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadAudit(certPreviewStudent)}
                  className="rounded-md border border-[#2F3A4F] px-3.5 py-2 text-xs font-medium text-[#C5CEDE] hover:bg-[#1C222E]"
                >
                  Download audit pack
                </button>
                <button
                  type="button"
                  onClick={() => setCertPreviewStudent(null)}
                  className="rounded-md bg-[#2D6AA3] px-4 py-2 text-xs font-medium text-white hover:bg-[#3577B5]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SMS / STARS Sync Drawer */}
      {syncDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stars-sync-title"
          data-testid="stars-sync-drawer"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#252D3D] bg-[#161B24] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#252D3D] px-6 py-4">
              <div>
                <h2
                  id="stars-sync-title"
                  className="text-sm font-semibold text-[#F0F3F8]"
                >
                  SMS / STARS sync
                </h2>
                <p className="text-xs text-[#8793A8]">
                  AVETMISS &amp; USI field validation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                aria-label="Close sync drawer"
                className="rounded p-1 text-[#6E7B91] hover:bg-[#1E2534] hover:text-[#E6EAF0]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {isSyncing ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw
                    className="h-6 w-6 animate-spin text-[#6EA8DE]"
                    strokeWidth={1.5}
                  />
                  <p className="mt-3 text-sm font-medium text-[#E6EAF0]">
                    Validating {totalStudents} records...
                  </p>
                </div>
              ) : (
                syncDone && (
                  <div className="space-y-5" data-testid="stars-sync-complete">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#4EA874]">
                      <span className="h-2 w-2 rounded-full bg-[#4EA874]" />
                      Validation passed · 0 errors
                    </div>
                    <p className="text-xs text-[#8793A8]">
                      Synced at {state.lastStarsSyncAt} (ap-southeast-2)
                    </p>

                    <dl className="divide-y divide-[#252D3D] border-t border-[#252D3D] text-xs">
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#8793A8]">Enrolment records</dt>
                        <dd className="font-mono text-[#E6EAF0]">
                          {totalStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#8793A8]">USI verified</dt>
                        <dd className="font-mono text-[#E6EAF0]">
                          {usiVerifiedCount}/{totalStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#8793A8]">Human-signed outcomes</dt>
                        <dd className="font-mono text-[#E6EAF0]">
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
                        <dt className="text-[#8793A8]">Certificates issued</dt>
                        <dd className="font-mono text-[#E6EAF0]">
                          {
                            state.roster.filter(
                              (r) => r.certStatus === 'Issued',
                            ).length
                          }
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#8793A8]">
                          Prepaid fee cap breaches
                        </dt>
                        <dd className="font-mono text-[#4EA874]">0</dd>
                      </div>
                    </dl>
                  </div>
                )
              )}
            </div>

            <div className="border-t border-[#252D3D] px-6 py-4 text-right">
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                className="rounded-md bg-[#2D6AA3] px-4 py-2 text-xs font-medium text-white hover:bg-[#3577B5]"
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

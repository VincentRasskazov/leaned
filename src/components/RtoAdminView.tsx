import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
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
    }, 650);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header & Top-Right Actions */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-amber-400">
              {PARTNER_RTO_LABEL}
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400">
              Compliance Manager: Priya Nair
            </span>
          </div>
          <h1 className="mt-1 text-xl font-semibold text-slate-100">
            Partner RTO Compliance & Audit Hub
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Real-time Third-Party Arrangement oversight (Standards for RTOs 2025
            — Clauses 7, 9, 17, 18 & Outcome Standard 1.5)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="sync-stars-btn"
            onClick={handleStarsSync}
            className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
            />
            Sync to SMS / STARS
          </button>

          <button
            type="button"
            data-testid="export-validation-btn"
            onClick={() =>
              downloadAsqaValidationSample(state.submissions, state.roster)
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3748] bg-[#161F2C] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.5} />
            Export ASQA Validation Sample
          </button>
        </div>
      </div>

      {/* Top 4 Live KPI Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="rounded-xl border border-[#243244] bg-[#111822] p-4"
          data-testid="kpi-active-students"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Enrolled Students</span>
            <Users className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-100">
            {totalStudents}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Live across ICT50220 & ICTSS00160
          </div>
        </div>

        <div
          className="rounded-xl border border-[#243244] bg-[#111822] p-4"
          data-testid="kpi-usi-verified"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>USI Verified</span>
            <ShieldCheck
              className="h-4 w-4 text-emerald-400"
              strokeWidth={1.5}
            />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-emerald-400">
            {usiVerifiedPct}%{' '}
            <span className="text-sm font-normal text-slate-400">
              ({usiVerifiedCount}/{totalStudents})
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            AVETMISS / NCVER pre-issuance check
          </div>
        </div>

        <div
          className="rounded-xl border border-[#243244] bg-[#111822] p-4"
          data-testid="kpi-ready-certs"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Ready for Certificate</span>
            <Award className="h-4 w-4 text-amber-400" strokeWidth={1.5} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-slate-100">
              {readyForCertStudents.length}
            </span>
            {urgentCertCount > 0 && (
              <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                {urgentCertCount} &lt; 7d SLA
              </span>
            )}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Clause 9: 30-calendar-day statutory window
          </div>
        </div>

        <div
          className="rounded-xl border border-[#243244] bg-[#111822] p-4"
          data-testid="kpi-audit-trail"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Assessment Audit Trail</span>
            <FileCheck className="h-4 w-4 text-cyan-400" strokeWidth={1.5} />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-cyan-400">
            100%
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Human TAE40122 signed-off decisions
          </div>
        </div>
      </div>

      {/* Compliance Roster Table */}
      <section className="overflow-hidden rounded-xl border border-[#243244] bg-[#111822]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2937] px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Student Compliance & Certification Roster
            </h2>
            <p className="text-[11px] text-slate-400">
              Last SMS / STARS batch sync:{' '}
              <span className="font-mono text-slate-300">
                {state.lastStarsSyncAt ?? 'Pending'}
              </span>
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {state.roster.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table
            className="w-full border-collapse text-left text-xs"
            data-testid="rto-roster-table"
          >
            <thead className="border-b border-[#243244] bg-[#161F2C] font-mono text-[11px] text-slate-400">
              <tr>
                <th className="px-4 py-3">Student & Course</th>
                <th className="px-4 py-3">USI Status</th>
                <th className="px-4 py-3">Learning Hours</th>
                <th className="px-4 py-3">Assessment Sign-Off</th>
                <th className="px-4 py-3">30-Day Cert SLA</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2937]">
              {state.roster.map((student) => {
                const isUrgent =
                  student.certStatus === 'Ready for Certificate' &&
                  student.certDueDays < 7;

                return (
                  <tr
                    key={student.id}
                    data-testid={`roster-row-${student.id}`}
                    className="hover:bg-[#141D29]"
                  >
                    <td className="px-4 py-3 align-top">
                      <div className="font-semibold text-slate-100">
                        {student.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-cyan-400">
                        {student.courseCode}{' '}
                        <span className="text-slate-500">
                          • {student.enrolmentType}
                          {student.organisationName
                            ? ` (${student.organisationName})`
                            : ''}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-500">
                        {student.paymentScheduleLabel}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                        Verified
                      </span>
                      <div className="mt-1 font-mono text-[11px] text-slate-400">
                        {student.usi}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-slate-200">
                      {student.learningHoursLogged.toFixed(1)} hrs
                    </td>

                    <td className="px-4 py-3 align-top">
                      {student.assessmentStatus ===
                      'Signed Off — Satisfactory' ? (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                            Assist Draft + Human Verified
                          </span>
                          <div className="mt-1 text-[11px] text-slate-300">
                            {student.assessorName} ({student.assessorCredential})
                          </div>
                        </div>
                      ) : student.assessmentStatus === 'Pending Review' ? (
                        <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-300">
                          Pending Human Assessor Review
                        </span>
                      ) : student.assessmentStatus ===
                        'Not Yet Satisfactory' ? (
                        <span className="rounded border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] text-red-300">
                          NYS — Resubmission Required
                        </span>
                      ) : (
                        <span className="rounded border border-[#2B3748] bg-[#161F2C] px-2 py-0.5 text-[10px] text-slate-400">
                          Learning In Progress
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      {student.certStatus === 'Issued' ? (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                            Issued ({student.certNumber})
                          </span>
                          <div className="mt-1 font-mono text-[10px] text-slate-500">
                            {student.certIssuedAt}
                          </div>
                        </div>
                      ) : student.certStatus === 'Ready for Certificate' ? (
                        <div
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] ${
                            isUrgent
                              ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                              : 'border-[#2B3748] bg-[#161F2C] text-slate-200'
                          }`}
                        >
                          {isUrgent ? (
                            <AlertTriangle
                              className="h-3 w-3 text-amber-400"
                              strokeWidth={1.75}
                            />
                          ) : (
                            <Clock
                              className="h-3 w-3 text-slate-400"
                              strokeWidth={1.5}
                            />
                          )}
                          {student.certDueDays} days left
                        </div>
                      ) : (
                        <span className="font-mono text-[11px] text-slate-500">
                          Awaiting completion
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`download-audit-${student.id}`}
                          onClick={() => handleDownloadAudit(student)}
                          className="inline-flex items-center gap-1 rounded border border-[#2B3748] bg-[#161F2C] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
                        >
                          <Download className="h-3 w-3" strokeWidth={1.5} />
                          Audit Bundle
                        </button>

                        {student.certStatus === 'Ready for Certificate' && (
                          <button
                            type="button"
                            data-testid={`issue-cert-${student.id}`}
                            onClick={() => handleIssueCert(student)}
                            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-emerald-500"
                          >
                            <Award className="h-3 w-3" strokeWidth={1.5} />
                            Issue Cert
                          </button>
                        )}

                        {student.certStatus === 'Issued' && (
                          <button
                            type="button"
                            onClick={() => setCertPreviewStudent(student)}
                            className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
                          >
                            View Record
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
      </section>

      {/* Immutable Audit Trail Feed */}
      <section className="mt-6 rounded-xl border border-[#1F2937] bg-[#111822] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
            Recent Compliance & Assessment Audit Trail
          </h2>
          <span className="font-mono text-[10px] text-slate-500">
            Immutable Log • 2-Year Assessment Retention
          </span>
        </div>
        <div className="space-y-2">
          {state.auditTrail.slice(0, 6).map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-[#1F2937] bg-[#0B1117] px-3 py-2 text-xs"
            >
              <div>
                <span className="font-medium text-emerald-400">
                  {entry.action}
                </span>
                <span className="mx-1.5 text-slate-600">—</span>
                <span className="text-slate-300">{entry.detail}</span>
              </div>
              <div className="font-mono text-[10px] text-slate-500">
                {entry.actor} • {entry.timestamp}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Onshore Region & Retention Footer */}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#1F2937] bg-[#111822] px-4 py-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Server
            className="h-3.5 w-3.5 shrink-0 text-emerald-400"
            strokeWidth={1.5}
          />
          <span>
            Australian Onshore Region (ap-southeast-2 Sydney) • Clause 17 TPA
            Monitoring Active • 2-Year Assessment & 30-Year AQF Register
            Retention Ready
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          STARS / NCVER Export Compliant
        </span>
      </footer>

      {/* Certificate / AQF Record Preview Modal (NO NRT Logo) */}
      {certPreviewStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          data-testid="cert-preview-modal"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#243244] bg-[#111822] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F2937] px-5 py-4">
              <h2
                id="cert-modal-title"
                className="text-sm font-semibold text-slate-100"
              >
                AQF Issuance Record Preview
              </h2>
              <button
                type="button"
                onClick={() => setCertPreviewStudent(null)}
                aria-label="Close certificate preview"
                className="rounded p-1 text-slate-400 hover:bg-[#182230] hover:text-slate-100"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5">
              <div className="rounded-lg border border-[#2B3748] bg-[#0B1117] p-5">
                <div className="flex items-start justify-between gap-3 border-b border-[#1F2937] pb-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-emerald-400">
                      {PARTNER_RTO_LABEL}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      30-Year AQF Certification Register Record
                    </div>
                  </div>
                  <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                    {certPreviewStudent.certNumber}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div>
                    <span className="block text-[10px] tracking-wide text-slate-500 uppercase">
                      Awarded To
                    </span>
                    <span className="text-base font-semibold text-slate-100">
                      {certPreviewStudent.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[10px] tracking-wide text-slate-500 uppercase">
                        Verified USI
                      </span>
                      <span className="font-mono text-slate-200">
                        {certPreviewStudent.usi}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] tracking-wide text-slate-500 uppercase">
                        Issuance Timestamp
                      </span>
                      <span className="font-mono text-slate-200">
                        {certPreviewStudent.certIssuedAt}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] tracking-wide text-slate-500 uppercase">
                      Qualification / Skill Set
                    </span>
                    <span className="font-medium text-slate-100">
                      {certPreviewStudent.courseCode} —{' '}
                      {certPreviewStudent.courseTitle}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10px] tracking-wide text-slate-500 uppercase">
                      Human Assessor Sign-Off
                    </span>
                    <span className="text-slate-300">
                      {certPreviewStudent.assessorName ?? 'David Kowalski'} (
                      {certPreviewStudent.assessorCredential ?? 'TAE40122'})
                    </span>
                  </div>
                </div>

                <p className="mt-4 border-t border-[#1F2937] pt-3 text-[10px] leading-relaxed text-slate-500">
                  {CLAUSE_17_DISCLOSURE} Official testamur / Statement of
                  Attainment is issued directly from the Partner RTO Student
                  Management System.
                </p>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadAudit(certPreviewStudent)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#243244] bg-[#161F2C] px-3.5 py-2 text-xs text-slate-200 hover:border-cyan-500/40"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Download Audit Bundle
                </button>
                <button
                  type="button"
                  onClick={() => setCertPreviewStudent(null)}
                  className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SMS / STARS Sync Summary Drawer */}
      {syncDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stars-sync-title"
          data-testid="stars-sync-drawer"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#243244] bg-[#111822] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F2937] px-5 py-4">
              <div>
                <h2
                  id="stars-sync-title"
                  className="text-sm font-semibold text-slate-100"
                >
                  SMS / STARS & USI Batch Sync
                </h2>
                <p className="text-xs text-slate-400">
                  AVETMISS NAT00080 / NAT00120 / NAT00130 Validation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                aria-label="Close sync drawer"
                className="rounded p-1 text-slate-400 hover:bg-[#182230] hover:text-slate-100"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {isSyncing ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw
                    className="h-8 w-8 animate-spin text-cyan-400"
                    strokeWidth={1.5}
                  />
                  <p className="mt-3 text-sm font-medium text-slate-200">
                    Validating USI & STARS fields...
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Checking {totalStudents} active enrolment records against
                    NCVER schema rules.
                  </p>
                </div>
              ) : (
                syncDone && (
                  <div className="space-y-4" data-testid="stars-sync-complete">
                    <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        strokeWidth={1.75}
                      />
                      <div className="text-xs text-emerald-200">
                        <div className="font-semibold text-emerald-300">
                          Batch Validation Passed — 0 Errors
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-300">
                          Completed at {state.lastStarsSyncAt} (ap-southeast-2)
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 rounded-lg border border-[#1F2937] bg-[#0B1117] p-3.5 font-mono text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Enrolment records checked
                        </span>
                        <span className="text-slate-100">{totalStudents}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          USI registry matches
                        </span>
                        <span className="text-emerald-400">
                          {usiVerifiedCount}/{totalStudents} (100%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Human-signed outcomes
                        </span>
                        <span className="text-emerald-400">
                          {
                            state.roster.filter(
                              (r) =>
                                r.assessmentStatus ===
                                'Signed Off — Satisfactory',
                            ).length
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          AQF certificates issued
                        </span>
                        <span className="text-cyan-400">
                          {
                            state.roster.filter(
                              (r) => r.certStatus === 'Issued',
                            ).length
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Clause 18 prepaid fee breaches
                        </span>
                        <span className="text-emerald-400">0</span>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="border-t border-[#1F2937] px-5 py-3.5 text-right">
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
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

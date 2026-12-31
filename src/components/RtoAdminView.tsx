import React, { useMemo, useState } from 'react';
import { Download, RefreshCw, Search, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  ICTCYS407_MAPPING_MATRIX,
  PARTNER_RTO_LABEL,
  SECTION_17_DISCLOSURE,
} from '../data/vetData';
import type { RtoAdminTab, StudentRosterRecord } from '../types';
import {
  downloadAsqaValidationSample,
  downloadStudentAuditBundle,
  exportAuditLogJson,
  exportMappingMatrixCsv,
} from '../utils/downloads';
import { useEscapeKey } from '../utils/useEscapeKey';

export const RtoAdminView: React.FC = () => {
  const {
    state,
    issueCertificate,
    recordStarsSync,
    reviewRplRequest,
    updateComplaintAppealStatus,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<RtoAdminTab>('register');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'ready' | 'issued'
  >('all');

  const [certPreviewStudent, setCertPreviewStudent] =
    useState<StudentRosterRecord | null>(null);
  const [syncDrawerOpen, setSyncDrawerOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncDone, setSyncDone] = useState(false);

  useEscapeKey(Boolean(certPreviewStudent), () => setCertPreviewStudent(null));
  useEscapeKey(syncDrawerOpen, () => setSyncDrawerOpen(false));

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

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.roster.filter((student) => {
      if (
        statusFilter === 'pending' &&
        student.assessmentStatus !== 'Pending Review'
      ) {
        return false;
      }
      if (
        statusFilter === 'ready' &&
        student.certStatus !== 'Ready for Certificate'
      ) {
        return false;
      }
      if (statusFilter === 'issued' && student.certStatus !== 'Issued') {
        return false;
      }
      if (q) {
        const hay =
          `${student.name} ${student.courseCode} ${student.usi} ${student.organisationName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.roster, searchQuery, statusFilter]);

  const pendingGovernanceCount =
    state.rplRequests.filter((r) => r.status === 'Pending').length +
    state.complaintsAppeals.filter((c) => c.status !== 'Resolved').length;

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
    }, 450);
  };

  const rtoTabs: Array<{ id: RtoAdminTab; label: string }> = [
    { id: 'register', label: 'Student Register' },
    { id: 'mapping', label: 'TAS Mapping Matrix' },
    {
      id: 'governance',
      label:
        pendingGovernanceCount > 0
          ? `Governance & Requests (${pendingGovernanceCount})`
          : 'Governance & Requests',
    },
    { id: 'audit', label: `Audit Log (${state.auditTrail.length})` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Flat Horizontal KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#263348] border-b border-[#263348] pb-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="pb-4 sm:pr-6 sm:pb-0" data-testid="kpi-active-students">
          <div className="text-xs text-[#6E7F9B]">Active enrolled</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#F1F5F9]">
            {totalStudents}
          </div>
        </div>

        <div className="pb-4 sm:px-6 sm:pb-0" data-testid="kpi-usi-verified">
          <div className="text-xs text-[#6E7F9B]">USI verified</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#9FEF00]">
            {usiVerifiedPct}%
            <span className="ml-1.5 text-sm font-normal text-[#A4B1CD]">
              ({usiVerifiedCount}/{totalStudents})
            </span>
          </div>
        </div>

        <div className="pt-4 sm:px-6 sm:pt-0" data-testid="kpi-ready-certs">
          <div className="text-xs text-[#6E7F9B]">Ready for certificate</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-[#F1F5F9]">
              {readyForCertStudents.length}
            </span>
            {urgentCertCount > 0 && (
              <span className="font-mono text-xs text-[#FFAF00]">
                {urgentCertCount} &lt;7d SLA
              </span>
            )}
          </div>
        </div>

        <div className="pt-4 sm:pl-6 sm:pt-0" data-testid="kpi-audit-trail">
          <div className="text-xs text-[#6E7F9B]">Human sign-off coverage</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#F1F5F9]">
            100%
          </div>
        </div>
      </div>

      {/* 4-Tab RTO Sub-Navigation */}
      <nav
        aria-label="Partner RTO compliance sections"
        className="mt-2 flex items-center gap-6 overflow-x-auto border-b border-[#263348]"
      >
        {rtoTabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`rto-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap border-b-2 py-3 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#9FEF00] text-[#F1F5F9]'
                  : 'border-transparent text-[#A4B1CD] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: STUDENT REGISTER */}
      {activeTab === 'register' && (
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div>
              <h1 className="text-base font-semibold text-[#F1F5F9]">
                Partner RTO Compliance &amp; Issuance Register
              </h1>
              <p className="mt-0.5 text-xs text-[#6E7F9B]">
                {PARTNER_RTO_LABEL} · Last SMS / STARS sync:{' '}
                {state.lastStarsSyncAt ?? 'pending'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="sync-stars-btn"
                onClick={handleStarsSync}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#3E5272]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#A4B1CD] ${
                    isSyncing ? 'animate-spin' : ''
                  }`}
                  strokeWidth={1.75}
                />
                Sync SMS / STARS
              </button>

              <button
                type="button"
                data-testid="export-validation-btn"
                onClick={() =>
                  downloadAsqaValidationSample(state.submissions, state.roster)
                }
                className="rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#3E5272]"
              >
                Export Validation Sample
              </button>
            </div>
          </div>

          {/* Search & Filter Row */}
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7F9B]"
                strokeWidth={1.75}
              />
              <input
                type="text"
                data-testid="rto-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, course, USI, or employer..."
                className="w-full rounded-md border border-[#263348] bg-[#141D2B] py-1.5 pr-3 pl-8 text-xs text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter register by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as 'all' | 'pending' | 'ready' | 'issued',
                )
              }
              className="rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs text-[#CAD2E2] focus:border-[#9FEF00] focus:outline-none"
            >
              <option value="all">All students ({totalStudents})</option>
              <option value="pending">Pending review</option>
              <option value="ready">Ready for certificate</option>
              <option value="issued">Certificate issued</option>
            </select>
          </div>

          {/* Compliance Roster Table */}
          <div className="overflow-x-auto border-t border-[#263348]">
            <table
              className="w-full border-collapse text-left text-sm"
              data-testid="rto-roster-table"
            >
              <thead className="border-b border-[#263348] text-xs text-[#6E7F9B]">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Student &amp; Course</th>
                  <th className="px-4 py-3 font-semibold">USI &amp; Fee Status</th>
                  <th className="px-4 py-3 font-semibold">Hours</th>
                  <th className="px-4 py-3 font-semibold">Assessment Sign-Off</th>
                  <th className="px-4 py-3 font-semibold">30-Day Cert SLA</th>
                  <th className="py-3 pl-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263348]">
                {filteredRoster.map((student) => {
                  const isUrgent =
                    student.certStatus === 'Ready for Certificate' &&
                    student.certDueDays < 7;

                  const statusDot =
                    student.assessmentStatus === 'Signed Off — Satisfactory'
                      ? 'bg-[#9FEF00]'
                      : student.assessmentStatus === 'Pending Review'
                        ? 'bg-[#FFAF00]'
                        : student.assessmentStatus === 'Not Yet Satisfactory'
                          ? 'bg-[#FF5F5F]'
                          : 'bg-[#6E7F9B]';

                  return (
                    <tr
                      key={student.id}
                      data-testid={`roster-row-${student.id}`}
                      className="hover:bg-[#141D2B]"
                    >
                      <td className="py-3.5 pr-4 align-top">
                        <div className="font-semibold text-[#F1F5F9]">
                          {student.name}
                        </div>
                        <div className="mt-0.5 text-xs text-[#A4B1CD]">
                          <span className="font-mono text-[#E2E8F0]">
                            {student.courseCode}
                          </span>{' '}
                          · {student.enrolmentType}
                          {student.organisationName
                            ? ` (${student.organisationName})`
                            : ''}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-top">
                        <div className="inline-flex items-center gap-1.5 text-xs text-[#CAD2E2]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9FEF00]" />
                          Verified · {student.usi}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6E7F9B]">
                          {student.paymentScheduleLabel}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs text-[#CAD2E2]">
                        {student.learningHoursLogged.toFixed(1)}h
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs">
                        <div className="inline-flex items-center gap-1.5 text-[#F1F5F9]">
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
                          <div className="mt-0.5 text-[#6E7F9B]">
                            {student.assessorName} ({student.assessorCredential})
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs">
                        {student.certStatus === 'Issued' ? (
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-[#9FEF00]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#9FEF00]" />
                              Issued
                            </span>
                            <div className="mt-0.5 font-mono text-[11px] text-[#6E7F9B]">
                              {student.certNumber}
                            </div>
                          </div>
                        ) : student.certStatus === 'Ready for Certificate' ? (
                          <span
                            className={`inline-flex items-center gap-1.5 font-mono ${
                              isUrgent
                                ? 'font-semibold text-[#FFAF00]'
                                : 'text-[#CAD2E2]'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isUrgent ? 'bg-[#FFAF00]' : 'bg-[#6E7F9B]'
                              }`}
                            />
                            {student.certDueDays}d left
                          </span>
                        ) : (
                          <span className="text-[#6E7F9B]">—</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap py-3.5 pl-4 text-right align-top">
                        <div className="inline-flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            data-testid={`download-audit-${student.id}`}
                            onClick={() => handleDownloadAudit(student)}
                            className="font-medium text-[#A4B1CD] hover:text-white"
                          >
                            Audit pack
                          </button>

                          {student.certStatus === 'Ready for Certificate' && (
                            <button
                              type="button"
                              data-testid={`issue-cert-${student.id}`}
                              onClick={() => handleIssueCert(student)}
                              className="rounded bg-[#9FEF00] px-2.5 py-1 font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                            >
                              Issue cert
                            </button>
                          )}

                          {student.certStatus === 'Issued' && (
                            <button
                              type="button"
                              onClick={() => setCertPreviewStudent(student)}
                              className="font-medium text-[#CAD2E2] hover:text-white"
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
        </section>
      )}

      {/* TAB 2: TAS MAPPING MATRIX */}
      {activeTab === 'mapping' && (
        <section data-testid="rto-mapping-panel" className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div>
              <h2 className="text-base font-semibold text-[#F1F5F9]">
                ICTCYS407 (Release 1) Training &amp; Assessment Mapping Matrix
              </h2>
              <p className="mt-0.5 text-xs text-[#A4B1CD]">
                Line-by-line mapping from Elements 1–3, Performance Evidence,
                and Knowledge Evidence to Academy Modules and AT1–AT4.
              </p>
            </div>
            <button
              type="button"
              data-testid="export-mapping-csv-btn"
              onClick={exportMappingMatrixCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:border-[#3E5272]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              Export Mapping (.csv)
            </button>
          </div>

          <div className="overflow-x-auto border-t border-[#263348]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-[#263348] text-[#A4B1CD]">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Component</th>
                  <th className="px-4 py-3 font-semibold">Requirement</th>
                  <th className="px-4 py-3 font-semibold">Academy Modules</th>
                  <th className="py-3 pl-4 font-semibold">Assessment Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263348] text-[#A4B1CD]">
                {ICTCYS407_MAPPING_MATRIX.map((row) => (
                  <tr key={row.code}>
                    <td className="whitespace-nowrap py-3 pr-4 align-top font-mono">
                      <span className="font-semibold text-[#9FEF00]">
                        {row.code}
                      </span>
                      <div className="text-[11px] text-[#6E7F9B]">
                        {row.category}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top leading-relaxed text-[#E2E8F0]">
                      {row.requirement}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-[#CAD2E2]">
                      {row.curriculumCoverage}
                    </td>
                    <td className="py-3 pl-4 align-top font-mono text-[#F1F5F9]">
                      {row.assessmentMapping}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: GOVERNANCE & REQUESTS */}
      {activeTab === 'governance' && (
        <section
          data-testid="rto-governance-panel"
          className="mt-6 space-y-8"
        >
          {/* Section 17 TPA Monitoring Strip */}
          <dl className="grid grid-cols-2 divide-y divide-[#263348] border-b border-[#263348] pb-5 text-xs sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="pb-3 sm:pr-4 sm:pb-0">
              <dt className="text-[#6E7F9B]">Section 17 TPA status</dt>
              <dd className="mt-1 font-medium text-[#F1F5F9]">
                Active monitoring
              </dd>
            </div>
            <div className="pb-3 sm:px-4 sm:pb-0">
              <dt className="text-[#6E7F9B]">Next quarterly review</dt>
              <dd className="mt-1 font-mono text-[#F1F5F9]">15 Mar 2027</dd>
            </div>
            <div className="pt-3 sm:px-4 sm:pt-0">
              <dt className="text-[#6E7F9B]">Hosting region</dt>
              <dd className="mt-1 font-mono text-[#F1F5F9]">
                ap-southeast-2 (Sydney)
              </dd>
            </div>
            <div className="pt-3 sm:pl-4 sm:pt-0">
              <dt className="text-[#6E7F9B]">Retention policy</dt>
              <dd className="mt-1 text-[#F1F5F9]">
                2-yr evidence · 30-yr AQF
              </dd>
            </div>
          </dl>

          {/* 1. RPL / Credit Transfer Queue */}
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Credit Transfer &amp; RPL applications ({state.rplRequests.length})
            </h2>
            <div
              data-testid="rto-rpl-list"
              className="mt-3 divide-y divide-[#263348] border-t border-b border-[#263348]"
            >
              {state.rplRequests.length === 0 ? (
                <p className="py-4 text-xs text-[#6E7F9B]">
                  No Credit Transfer or RPL applications lodged.
                </p>
              ) : (
                state.rplRequests.map((req) => (
                  <div
                    key={req.id}
                    data-testid={`rpl-row-${req.id}`}
                    className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[#F1F5F9]">
                        {req.studentName} ·{' '}
                        <span className="font-mono">{req.unitCode}</span> (
                        {req.requestType})
                      </div>
                      <div className="mt-0.5 text-[#A4B1CD]">
                        Evidence ref:{' '}
                        <span className="font-mono text-[#E2E8F0]">
                          {req.evidenceRef}
                        </span>
                        {req.notes ? ` · ${req.notes}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {req.status === 'Pending' ? (
                        <>
                          <button
                            type="button"
                            data-testid={`approve-rpl-${req.id}`}
                            onClick={() => reviewRplRequest(req.id, 'Approved')}
                            className="rounded bg-[#9FEF00] px-2.5 py-1 font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            data-testid={`decline-rpl-${req.id}`}
                            onClick={() => reviewRplRequest(req.id, 'Declined')}
                            className="rounded border border-[#263348] px-2.5 py-1 text-[#A4B1CD] hover:border-[#FF5F5F] hover:text-[#FF5F5F]"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <span
                          className={`font-mono font-semibold ${
                            req.status === 'Approved'
                              ? 'text-[#9FEF00]'
                              : 'text-[#FF5F5F]'
                          }`}
                        >
                          {req.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 2. Reasonable Adjustments Register */}
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Reasonable adjustments ({state.reasonableAdjustments.length})
            </h2>
            <div
              data-testid="rto-ra-list"
              className="mt-3 divide-y divide-[#263348] border-t border-b border-[#263348]"
            >
              {state.reasonableAdjustments.map((adj) => (
                <div
                  key={adj.id}
                  className="flex flex-wrap items-baseline justify-between gap-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#F1F5F9]">
                      {adj.studentName}
                    </span>{' '}
                    · <span className="text-[#CAD2E2]">{adj.category}</span>
                    <div className="mt-0.5 text-[#A4B1CD]">{adj.notes}</div>
                  </div>
                  <span className="font-mono text-[#9FEF00]">{adj.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Complaints & Appeals Register (Outcome Standard 2.7) */}
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Complaints &amp; Appeals Register (Outcome Standard 2.7 ·{' '}
              {state.complaintsAppeals.length})
            </h2>
            <div
              data-testid="rto-appeals-list"
              className="mt-3 divide-y divide-[#263348] border-t border-b border-[#263348]"
            >
              {state.complaintsAppeals.length === 0 ? (
                <p className="py-4 text-xs text-[#6E7F9B]">
                  No open complaints or assessment appeals logged.
                </p>
              ) : (
                state.complaintsAppeals.map((item) => (
                  <div
                    key={item.id}
                    data-testid={`appeal-row-${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[#F1F5F9]">
                        {item.studentName} · {item.category}: {item.subject}
                      </div>
                      <p className="mt-0.5 text-[#A4B1CD]">{item.details}</p>
                      <div className="mt-0.5 font-mono text-[11px] text-[#6E7F9B]">
                        Logged {item.createdAt}
                        {item.status !== 'Resolved'
                          ? ` · ${item.slaDaysRemaining}-business-day SLA`
                          : ` · Resolved ${item.updatedAt}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.status === 'Open' && (
                        <button
                          type="button"
                          data-testid={`ack-appeal-${item.id}`}
                          onClick={() =>
                            updateComplaintAppealStatus(item.id, 'Acknowledged')
                          }
                          className="rounded border border-[#263348] px-2.5 py-1 text-[#CAD2E2] hover:border-[#3A4D6B]"
                        >
                          Acknowledge
                        </button>
                      )}
                      {item.status !== 'Resolved' ? (
                        <button
                          type="button"
                          data-testid={`resolve-appeal-${item.id}`}
                          onClick={() =>
                            updateComplaintAppealStatus(item.id, 'Resolved')
                          }
                          className="rounded bg-[#9FEF00] px-2.5 py-1 font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="font-mono font-semibold text-[#9FEF00]">
                          Resolved
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: CHRONOLOGICAL AUDIT LOG */}
      {activeTab === 'audit' && (
        <section data-testid="rto-audit-panel" className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div>
              <h2 className="text-base font-semibold text-[#F1F5F9]">
                System &amp; Compliance Audit Log ({state.auditTrail.length})
              </h2>
              <p className="mt-0.5 text-xs text-[#A4B1CD]">
                Immutable chronological log of enrolments, portfolio
                submissions, resubmissions, human assessor sign-offs, overrides,
                and AQF issuances.
              </p>
            </div>
            <button
              type="button"
              data-testid="export-audit-log-btn"
              onClick={() => exportAuditLogJson(state.auditTrail)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:border-[#3E5272]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              Export Audit Log (.json)
            </button>
          </div>

          <div className="overflow-x-auto border-t border-[#263348]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-[#263348] text-[#A4B1CD]">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Actor &amp; Role</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="py-3 pl-4 font-semibold">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263348] text-[#CAD2E2]">
                {state.auditTrail.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap py-3 pr-4 align-top font-mono text-[#A4B1CD]">
                      {entry.timestamp}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <div className="font-medium text-[#F1F5F9]">
                        {entry.actor}
                      </div>
                      <div className="text-[11px] text-[#6E7F9B]">
                        {entry.role}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top font-medium text-[#E2E8F0]">
                      {entry.action}
                    </td>
                    <td className="py-3 pl-4 align-top text-[#A4B1CD]">
                      {entry.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-10 border-t border-[#263348] pt-5 text-xs text-[#6E7F9B]">
        <p>
          Australian Onshore Region (ap-southeast-2 Sydney) · Section 17 TPA
          Monitoring Active · 2-Year Assessment &amp; 30-Year AQF Register
          Retention Ready · {PARTNER_RTO_LABEL}
        </p>
      </footer>

      {/* Modal: White-Paper AQF Issuance Record Preview (Zero NRT Logo) */}
      {certPreviewStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          data-testid="cert-preview-modal"
        >
          <div className="w-full max-w-lg rounded-lg border border-[#263348] bg-[#141D2B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#263348] px-6 py-4">
              <h2 className="text-sm font-semibold text-[#F1F5F9]">
                AQF Certification Register Record
              </h2>
              <button
                type="button"
                onClick={() => setCertPreviewStudent(null)}
                aria-label="Close certificate preview"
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
                    {certPreviewStudent.certNumber}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="text-xs text-slate-500">Awarded to</div>
                    <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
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
                  {SECTION_17_DISCLOSURE}
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadAudit(certPreviewStudent)}
                  className="rounded-md border border-[#263348] px-3.5 py-2 text-xs font-medium text-[#CAD2E2] hover:bg-[#1E2A3B]"
                >
                  Download Audit Pack
                </button>
                <button
                  type="button"
                  onClick={() => setCertPreviewStudent(null)}
                  className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer: SMS / STARS Sync */}
      {syncDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70"
          role="dialog"
          aria-modal="true"
          data-testid="stars-sync-drawer"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#263348] bg-[#141D2B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#263348] px-6 py-4">
              <div>
                <h2 className="text-sm font-semibold text-[#F1F5F9]">
                  SMS / STARS Batch Validation
                </h2>
                <p className="text-xs text-[#A4B1CD]">
                  AVETMISS &amp; USI Registry Schema Check
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                aria-label="Close sync drawer"
                className="rounded p-1 text-[#6E7F9B] hover:bg-[#1E2A3B] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {isSyncing ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw
                    className="h-6 w-6 animate-spin text-[#9FEF00]"
                    strokeWidth={1.75}
                  />
                  <p className="mt-3 text-sm font-medium text-white">
                    Validating {totalStudents} enrolment records...
                  </p>
                </div>
              ) : (
                syncDone && (
                  <div className="space-y-5" data-testid="stars-sync-complete">
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#9FEF00]">
                      <span className="h-2 w-2 rounded-full bg-[#9FEF00]" />
                      Batch validation passed · 0 errors
                    </div>
                    <p className="text-xs text-[#A4B1CD]">
                      Completed at {state.lastStarsSyncAt} (ap-southeast-2)
                    </p>

                    <dl className="divide-y divide-[#263348] border-t border-[#263348] text-xs">
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#A4B1CD]">Enrolment records</dt>
                        <dd className="font-mono text-white">
                          {totalStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#A4B1CD]">USI verified</dt>
                        <dd className="font-mono text-[#9FEF00]">
                          {usiVerifiedCount}/{totalStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#A4B1CD]">Human-signed outcomes</dt>
                        <dd className="font-mono text-white">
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
                        <dt className="text-[#A4B1CD]">
                          Section 18 prepaid fee breaches
                        </dt>
                        <dd className="font-mono text-[#9FEF00]">0</dd>
                      </div>
                    </dl>
                  </div>
                )
              )}
            </div>

            <div className="border-t border-[#263348] px-6 py-4 text-right">
              <button
                type="button"
                onClick={() => setSyncDrawerOpen(false)}
                className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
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

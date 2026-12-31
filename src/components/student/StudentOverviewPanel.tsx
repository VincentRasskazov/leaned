import React from 'react';
import { ArrowRight, Download, Lock } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { ALL_SECTIONS } from '../../data/curriculum';
import {
  PARTNER_RTO_LABEL,
  QUALIFICATION_INFO,
  SKILL_SET_INFO,
  STUDENT_ANNOUNCEMENTS,
  VERIFIED_VET_UNITS,
} from '../../data/vetData';
import { downloadTrainingPlanHtml } from '../../utils/downloads';

export const StudentOverviewPanel: React.FC = () => {
  const { state, openStudentCoursework, setStudentPortalTab } = useAppState();
  const ws = state.studentWorkspace;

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

  const progressPct = Math.round(
    (ws.completedSectionIds.length / ALL_SECTIONS.length) * 100,
  );
  const pathwayUnits = VERIFIED_VET_UNITS.filter((u) =>
    SKILL_SET_INFO.unitCodes.includes(u.code),
  );
  const coreUnits = VERIFIED_VET_UNITS.filter((u) => u.category === 'Core');

  const enrolledDate = studentRecord?.enrolledAt ?? '2026-11-12';
  const targetDate = '2027-11-12';

  const statusColor =
    studentRecord?.assessmentStatus === 'Signed Off — Satisfactory'
      ? 'bg-[#9FEF00]'
      : studentRecord?.assessmentStatus === 'Not Yet Satisfactory'
        ? 'bg-[#FF5F5F]'
        : studentRecord?.assessmentStatus === 'Pending Review'
          ? 'bg-[#FFAF00]'
          : 'bg-[#6E7F9B]';

  return (
    <div
      data-testid="student-overview-panel"
      className="mx-auto max-w-5xl px-5 py-8 sm:px-8"
    >
      {/* Qualification Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#263348] pb-6">
        <div>
          <p className="font-mono text-xs text-[#A4B1CD]">
            {QUALIFICATION_INFO.code} · Enrolled learner: {studentRecord?.name}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F1F5F9]">
            {QUALIFICATION_INFO.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#A4B1CD]">
            Stackable intermediate pathway: {SKILL_SET_INFO.code} (
            {SKILL_SET_INFO.title}, {SKILL_SET_INFO.unitCount} units) · Issued
            by {PARTNER_RTO_LABEL}
          </p>
        </div>

        <button
          type="button"
          data-testid="download-training-plan-btn"
          onClick={() => {
            if (studentRecord) downloadTrainingPlanHtml(studentRecord);
          }}
          className="inline-flex items-center gap-2 rounded-md border border-[#263348] bg-[#141D2B] px-3.5 py-2 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#3A4D6B] hover:text-white"
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
          Download Training Plan
        </button>
      </div>

      {/* Flat Horizontal Onboarding & Training Plan Summary Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#263348] border-b border-[#263348] py-5 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="pb-4 sm:pr-5 sm:pb-0">
          <div className="text-xs text-[#6E7F9B]">LLND &amp; Digital Readiness</div>
          <div className="mt-1 text-sm font-medium text-[#F1F5F9]">
            Completed · ACSF Level 3+
          </div>
        </div>
        <div className="pb-4 sm:px-5 sm:pb-0">
          <div className="text-xs text-[#6E7F9B]">USI Verification</div>
          <div className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#F1F5F9]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9FEF00]" />
            Verified ({studentRecord?.usi})
          </div>
        </div>
        <div className="pt-4 sm:px-5 sm:pt-0">
          <div className="text-xs text-[#6E7F9B]">Handbook &amp; Privacy</div>
          <div className="mt-1 text-sm font-medium text-[#F1F5F9]">
            Acknowledged
          </div>
        </div>
        <div className="pt-4 sm:pl-5 sm:pt-0">
          <div className="text-xs text-[#6E7F9B]">Enrolment Window</div>
          <div className="mt-1 font-mono text-xs text-[#CAD2E2]">
            {enrolledDate} → {targetDate}
          </div>
        </div>
      </div>

      {/* Pathway Units Progress List */}
      <section className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Cyber Security Pathway ({SKILL_SET_INFO.code} — 5 Group G units)
            </h2>
            <p className="mt-0.5 text-xs text-[#A4B1CD]">
              Completing these five units awards the {SKILL_SET_INFO.code} Skill
              Set and credits directly into {QUALIFICATION_INFO.code}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStudentPortalTab('results')}
            className="text-xs font-medium text-[#CAD2E2] hover:text-white"
          >
            View results &amp; feedback →
          </button>
        </div>

        <div className="divide-y divide-[#263348] border-t border-b border-[#263348]">
          {pathwayUnits.map((unit) => {
            const isActive = unit.code === 'ICTCYS407';
            return (
              <div
                key={unit.code}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isActive ? 'text-[#9FEF00]' : 'text-[#6E7F9B]'
                      }`}
                    >
                      {unit.code}
                    </span>
                    <span className="text-sm font-semibold text-[#F1F5F9]">
                      {unit.title}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#CAD2E2]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusColor}`}
                        />
                        {studentRecord?.certStatus === 'Issued'
                          ? 'Statement of Attainment Issued'
                          : studentRecord?.assessmentStatus ===
                              'Signed Off — Satisfactory'
                            ? 'Competent'
                            : studentRecord?.assessmentStatus ?? 'Active'}
                      </span>
                    )}
                  </div>
                  {isActive ? (
                    <div className="mt-2 flex max-w-md items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1A2332]">
                        <div
                          className="h-full bg-[#9FEF00] transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-[#A4B1CD]">
                        {progressPct}% ·{' '}
                        {studentRecord?.learningHoursLogged.toFixed(1)}h logged
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-[#6E7F9B]">
                      {unit.summary}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {isActive ? (
                    <button
                      type="button"
                      data-testid="overview-continue-unit-btn"
                      onClick={() => openStudentCoursework()}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#B2F52C]"
                    >
                      Continue unit
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6E7F9B]">
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Upcoming
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-[#6E7F9B]">
          Core ICT units scheduled next ({coreUnits.map((u) => u.code).join(', ')}
          ) plus 9 elective units aligned to Partner RTO scope.
        </p>
      </section>

      {/* Notices & Announcements */}
      <section className="mt-10 border-t border-[#263348] pt-6">
        <h2 className="text-base font-semibold text-[#F1F5F9]">
          Course notices &amp; marking schedule
        </h2>
        <div className="mt-3 divide-y divide-[#263348] border-t border-[#263348]">
          {STUDENT_ANNOUNCEMENTS.map((notice) => (
            <div
              key={notice.id}
              className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="w-28 shrink-0 font-mono text-xs text-[#6E7F9B]">
                {notice.date}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-[#F1F5F9]">
                  {notice.title}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A4B1CD]">
                  {notice.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

import { PARTNER_RTO_LABEL } from '../data/vetData';
import type {
  AuditTrailEntry,
  StudentRosterRecord,
  SubmissionRecord,
} from '../types';
import { analyseSubmission } from './markingAssistant';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadStudentAuditBundle(
  student: StudentRosterRecord,
  submission: SubmissionRecord | undefined,
  auditTrail: AuditTrailEntry[],
) {
  const assistAnalysis = submission ? analyseSubmission(submission) : null;
  const payload = {
    schemaVersion: '2.0',
    exportedAt: new Date().toISOString(),
    hostingRegion: 'ap-southeast-2 (Sydney, Australia)',
    issuingPartnerRto: PARTNER_RTO_LABEL,
    deliveryPartner: 'Lean Education (Third-Party Arrangement — Clause 17)',
    retentionPolicy: {
      assessmentEvidenceRetentionYears: 2,
      aqfCertificationRegisterYears: 30,
    },
    student: {
      id: student.id,
      name: student.name,
      email: student.email,
      usi: student.usi,
      usiVerified: student.usiVerified,
      courseCode: student.courseCode,
      courseTitle: student.courseTitle,
      enrolmentType: student.enrolmentType,
      paymentSchedule: student.paymentScheduleLabel,
      enrolledAt: student.enrolledAt,
      learningHoursLogged: student.learningHoursLogged,
      assessmentStatus: student.assessmentStatus,
      certStatus: student.certStatus,
      certNumber: student.certNumber ?? null,
      certIssuedAt: student.certIssuedAt ?? null,
    },
    assessmentEvidence: submission
      ? {
          submissionId: submission.id,
          unitCode: submission.unitCode,
          submittedAt: submission.submittedAt,
          attemptNumber: submission.attemptNumber,
          lessonsCompletedCount: submission.lessonsCompletedCount,
          learningMinutesLogged: submission.learningMinutes,
          authenticityDeclared: submission.authenticityDeclared,
          at1WrittenKnowledge: submission.at1Answers,
          at2RawSiemTriage: submission.flaggedLogs,
          at3StructuredTriageReport: submission.triageReport,
          identityVerification: submission.verification,
          telemetry: submission.telemetry,
          preScreenDraftNotes: assistAnalysis,
          humanAssessorRecord: {
            status: submission.status,
            humanJudgments: submission.humanJudgments,
            assessorFeedback: submission.assessorFeedback,
            signedOffBy: submission.signedOffBy ?? null,
            assessorCredential: submission.assessorCredential ?? null,
            signedOffAt: submission.signedOffAt ?? null,
            overrodeAssistDraft: submission.overrodeAssistDraft ?? false,
          },
        }
      : {
          note: 'Completed unit evidence archived in Partner RTO SMS.',
          assessorName: student.assessorName ?? null,
          assessorCredential: student.assessorCredential ?? null,
          signedOffAt: student.signedOffAt ?? null,
        },
    auditEvents: auditTrail.filter((e) =>
      e.detail.toLowerCase().includes(student.name.toLowerCase()),
    ),
  };

  const slug = student.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(
    `audit-bundle-${slug}-${student.courseCode.toLowerCase()}.json`,
    JSON.stringify(payload, null, 2),
    'application/json',
  );
}

export function downloadAsqaValidationSample(
  submissions: SubmissionRecord[],
  roster: StudentRosterRecord[],
) {
  const sampleRecords = submissions.map((sub) => {
    const analysis = analyseSubmission(sub);
    return {
      submissionId: sub.id,
      studentName: sub.studentName,
      unitCode: sub.unitCode,
      submittedAt: sub.submittedAt,
      at1Score: `${analysis.at1PassedCount}/${analysis.at1TotalCount}`,
      at2ThreatGroups: `${analysis.trueThreatGroupsFound}/${analysis.trueThreatGroupsTotal}`,
      caughtChg4192FalsePositive: analysis.caughtChg4192FalsePositive,
      assistRecommendedOutcome: analysis.recommendedOutcome,
      assistIntegrityStatus: analysis.integrityStatus,
      humanFinalStatus: sub.status,
      humanAssessor: sub.signedOffBy
        ? `${sub.signedOffBy} (${sub.assessorCredential ?? 'TAE40122'})`
        : 'Pending Human Sign-Off',
      signedOffAt: sub.signedOffAt ?? null,
      humanOverrodeDraft: sub.overrodeAssistDraft ?? false,
    };
  });

  const validationReport = {
    reportTitle: 'ASQA Outcome Standard 1.5 — Assessment Validation Sample',
    generatedAt: new Date().toISOString(),
    partnerRto: PARTNER_RTO_LABEL,
    hostingRegion: 'ap-southeast-2 (Sydney)',
    summary: {
      totalActiveEnrolments: roster.length,
      usiVerifiedCount: roster.filter((r) => r.usiVerified).length,
      sampledSubmissions: sampleRecords.length,
      humanSignedOffCount: sampleRecords.filter(
        (r) => r.humanFinalStatus !== 'pending_review',
      ).length,
      assistOverrideCount: sampleRecords.filter((r) => r.humanOverrodeDraft).length,
    },
    records: sampleRecords,
  };

  triggerDownload(
    'asqa-outcome-1-5-validation-sample.json',
    JSON.stringify(validationReport, null, 2),
    'application/json',
  );
}

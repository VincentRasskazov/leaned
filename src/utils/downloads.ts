import { ICTCYS407_MAPPING_MATRIX, PARTNER_RTO_LABEL } from '../data/vetData';
import type {
  AuditTrailEntry,
  EventTagStatus,
  RawSiemEvent,
  StructuredTriageReport,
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

export function exportSiemDatasetCsv(
  events: RawSiemEvent[],
  tags: Record<string, EventTagStatus>,
  notes: Record<string, string>,
) {
  const header = [
    'event_id',
    'utc_timestamp',
    'device',
    'protocol',
    'src_ip',
    'dst_ip',
    'port',
    'status_or_action',
    'bytes',
    'analyst_tag',
    'analyst_note',
    'excerpt',
  ].join(',');

  const escapeCsv = (val: string | number) =>
    `"${String(val).replace(/"/g, '""')}"`;

  const rows = events.map((ev) =>
    [
      ev.id,
      ev.utcTimestamp,
      ev.device,
      ev.protocol,
      ev.srcIp,
      ev.dstIp,
      ev.port,
      ev.statusOrAction,
      ev.bytes,
      tags[ev.id] ?? 'unreviewed',
      notes[ev.id] ?? '',
      ev.excerpt,
    ]
      .map(escapeCsv)
      .join(','),
  );

  triggerDownload(
    'portside-ictcys407-scoped-dataset.csv',
    [header, ...rows].join('\n'),
    'text/csv;charset=utf-8',
  );
}

export function exportSiemDatasetJson(
  events: RawSiemEvent[],
  tags: Record<string, EventTagStatus>,
  notes: Record<string, string>,
) {
  const payload = {
    datasetId: 'portside-syd-20261228-0200Z',
    policyCompliance: 'POL-SEC-04 (UTC normalised, secrets redacted)',
    exportedAt: new Date().toISOString(),
    eventCount: events.length,
    records: events.map((ev) => ({
      id: ev.id,
      utcTimestamp: ev.utcTimestamp,
      device: ev.device,
      protocol: ev.protocol,
      srcIp: ev.srcIp,
      dstIp: ev.dstIp,
      port: ev.port,
      statusOrAction: ev.statusOrAction,
      bytes: ev.bytes,
      analystClassification: tags[ev.id] ?? 'unreviewed',
      analystNote: notes[ev.id] ?? '',
      rawPayload: ev.rawPayload,
    })),
  };

  triggerDownload(
    'portside-ictcys407-scoped-dataset.json',
    JSON.stringify(payload, null, 2),
    'application/json',
  );
}

export function exportIncidentReportMarkdown(
  studentName: string,
  report: StructuredTriageReport,
  tags: Record<string, EventTagStatus>,
) {
  const flaggedList = Object.entries(tags)
    .filter(([, status]) => status !== 'unreviewed')
    .map(([id, status]) => `- ${id}: ${status.toUpperCase()}`)
    .join('\n');

  const md = `# PORTSIDE FREIGHT SYSTEMS — THREAT INTELLIGENCE & INCIDENT REPORT
Unit: ICTCYS407 Gather, analyse and interpret threat data
Analyst: ${studentName}
Generated: ${new Date().toISOString()}
Classification: TLP:AMBER+STRICT

## 1. Dataset Scope, Devices & Data Reliability Audit
${report.datasetScopeReliability || '(Not completed)'}

## 2. Classified SIEM Events Summary
${flaggedList || '- None tagged'}

## 3. Detailed Discrepancy Breakdown & 5x5 Business Risk Analysis
${report.discrepancyAnalysis || '(Not completed)'}

## 4. Containment, Root-Cause Remediation & Verification Plan
${report.remediationPlan || '(Not completed)'}

## 5. Lessons Learnt & Detection Rule Proposals
${report.detectionRuleLessons || '(Not completed)'}

## 6. Executive Brief & Stakeholder Distribution
${report.executiveBriefDistribution || '(Not completed)'}
`;

  triggerDownload(
    'ictcys407-threat-intelligence-report.md',
    md,
    'text/markdown;charset=utf-8',
  );
}

export function downloadStudentAuditBundle(
  student: StudentRosterRecord,
  submission: SubmissionRecord | undefined,
  auditTrail: AuditTrailEntry[],
) {
  const assistAnalysis = submission ? analyseSubmission(submission) : null;
  const payload = {
    schemaVersion: '3.0',
    exportedAt: new Date().toISOString(),
    hostingRegion: 'ap-southeast-2 (Sydney, Australia)',
    issuingPartnerRto: PARTNER_RTO_LABEL,
    deliveryPartner: 'Lean Education (Third-Party Arrangement — Section 17)',
    retentionPolicy: {
      assessmentEvidenceRetentionYears: 2,
      aqfCertificationRegisterYears: 30,
    },
    unitMappingSnapshot: ICTCYS407_MAPPING_MATRIX,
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
          sectionsCompleted: `${submission.sectionsCompletedCount}/${submission.totalSectionsCount}`,
          learningMinutesLogged: submission.learningMinutes,
          authenticityDeclared: submission.authenticityDeclared,
          at1WrittenKnowledgePortfolio: submission.at1Answers,
          at2SiemEventClassifications: submission.eventTags,
          at2AnalystNotes: submission.eventNotes,
          at3ThreatIntelligenceReport: submission.triageReport,
          at4IdentityAndOralVerification: submission.verification,
          telemetry: submission.telemetry,
          preScreenReviewAssist: assistAnalysis,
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
      at2CampaignsDetected: `${analysis.campaignsDetected.length}/5`,
      falsePositivesMisflagged: analysis.falsePositivesMisflagged.length,
      clockSkewAnomalyCaught: analysis.anomalyIdentified,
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

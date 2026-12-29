export type ViewId = 'storefront' | 'student' | 'trainer' | 'rto-admin';

export type UserRole = 'guest' | 'student' | 'trainer' | 'rto-admin';

export interface SessionUser {
  role: UserRole;
  name: string;
  title: string;
  email: string;
  credential?: string;
}

export interface VetUnit {
  code: string;
  title: string;
  category: 'Core' | 'Cyber Security Specialisation';
  interactive?: boolean;
  summary: string;
}

export interface PerformanceCriterion {
  code: string;
  text: string;
}

export interface UnitElement {
  id: 'element1' | 'element2' | 'element3';
  number: number;
  title: string;
  criteria: PerformanceCriterion[];
}

export type LogSourceSystem =
  | 'nginx-waf'
  | 'sshd-bastion'
  | 'api-gw'
  | 'edge-fw'
  | 'dns-internal';

export type FlagStatus = 'unreviewed' | 'threat' | 'benign';

export interface RawSiemEvent {
  id: string;
  utcTime: string;
  source: LogSourceSystem;
  srcIp: string;
  dstIp: string;
  port: number;
  outcome: string;
  bytes: string;
  excerpt: string;
  rawPayload: string;
  groundTruth: 'threat' | 'false_positive' | 'benign';
  threatGroup?: 'sqli' | 'ssh_bruteforce' | 'leaked_token';
  threatLabel?: string;
  relatedChangeTicket?: string;
  explanation: string;
}

export interface ChangeTicket {
  id: string;
  windowUtc: string;
  owner: string;
  sourceHost: string;
  scope: string;
  status: 'Approved' | 'Scheduled';
  notes: string;
}

export interface AssetRecord {
  ip: string;
  hostname: string;
  role: string;
  zone: string;
  owner: string;
}

export interface LessonCheck {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CurriculumLesson {
  id: string;
  code: string;
  title: string;
  estimatedHours: number;
  pcMapping: string;
  lead: string;
  blocks: Array<
    | { type: 'prose'; heading?: string; paragraphs: string[] }
    | { type: 'code'; label: string; language: string; content: string }
    | {
        type: 'table';
        heading?: string;
        headers: string[];
        rows: string[][];
      }
    | { type: 'callout'; title: string; body: string }
    | { type: 'mini-query' }
  >;
  check: LessonCheck;
}

export interface WrittenQuestion {
  id: 'at1_q1' | 'at1_q2' | 'at1_q3' | 'at1_q4';
  label: string;
  pcRef: string;
  prompt: string;
  guidance: string;
  expectedConcepts: RegExp[];
  conceptSummary: string;
}

export interface StructuredTriageReport {
  executiveSummary: string;
  threatFindings: string;
  containmentRemediation: string;
  stakeholderDistribution: string;
}

export interface LabTelemetry {
  learningSeconds: number;
  labSeconds: number;
  filtersUsed: string[];
  inspectedLogIds: string[];
  searchQueries: string[];
  checkedChangeRegister: boolean;
  pasteEvents: number;
  largestPasteChars: number;
  typedChars: number;
}

export interface WalkthroughTranscriptLine {
  timestamp: string;
  seconds: number;
  text: string;
}

export interface WalkthroughAttachment {
  fileName: string;
  durationLabel: string;
  attachedAt: string;
  isSimulated: boolean;
  transcript: WalkthroughTranscriptLine[];
}

export interface VerificationEvidence {
  mode: 'walkthrough' | 'live_call';
  walkthrough?: WalkthroughAttachment;
  bookedCallSlot?: string;
}

export type AssessorCriterionKey = 'element1' | 'element2' | 'element3';
export type CriterionJudgment = 'pending' | 'satisfactory' | 'not_yet_satisfactory';

export interface IntegritySignal {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface CriterionEvaluation {
  key: AssessorCriterionKey;
  title: string;
  pcCodes: string;
  status: 'met' | 'partial' | 'gap';
  evidenceSnippets: string[];
  gaps: string[];
}

export interface AssessorReviewAnalysis {
  recommendedOutcome: 'Satisfactory' | 'Not Yet Satisfactory';
  integrityStatus: 'Verified' | 'Review Advised' | 'Flagged';
  integritySignals: IntegritySignal[];
  criteriaEvaluation: CriterionEvaluation[];
  at1PassedCount: number;
  at1TotalCount: number;
  trueThreatGroupsFound: number;
  trueThreatGroupsTotal: number;
  falsePositivesMisflagged: string[];
  missedThreats: string[];
  caughtChg4192FalsePositive: boolean;
  draftFeedback: string;
}

export interface SubmissionRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseCode: string;
  unitCode: string;
  submittedAt: string;
  attemptNumber: number;
  isNewLiveSubmission?: boolean;
  learningComplete: boolean;
  lessonsCompletedCount: number;
  learningMinutes: number;
  at1Answers: Record<WrittenQuestion['id'], string>;
  flaggedLogs: Record<string, FlagStatus>;
  triageReport: StructuredTriageReport;
  verification: VerificationEvidence;
  authenticityDeclared: boolean;
  telemetry: LabTelemetry;
  status: 'pending_review' | 'satisfactory' | 'not_yet_satisfactory';
  humanJudgments: Record<AssessorCriterionKey, CriterionJudgment>;
  assessorFeedback: string;
  signedOffBy?: string;
  assessorCredential?: string;
  signedOffAt?: string;
  overrodeAssistDraft?: boolean;
}

export interface StudentRosterRecord {
  id: string;
  name: string;
  email: string;
  usi: string;
  usiVerified: boolean;
  courseCode: string;
  courseTitle: string;
  enrolmentType: 'B2C' | 'B2B';
  organisationName?: string;
  paymentScheduleLabel: string;
  enrolledAt: string;
  learningHoursLogged: number;
  assessmentStatus:
    | 'In Progress'
    | 'Pending Review'
    | 'Signed Off — Satisfactory'
    | 'Not Yet Satisfactory';
  assessorName?: string;
  assessorCredential?: string;
  signedOffAt?: string;
  certStatus: 'Not Ready' | 'Ready for Certificate' | 'Issued';
  certDueDays: number;
  certIssuedAt?: string;
  certNumber?: string;
  submissionId?: string;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  courseInterest: string;
  enrolmentMode: 'B2C' | 'B2B';
  createdAt: string;
}

export interface AuditTrailEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  detail: string;
}

export type StudentSectionId =
  | 'lesson-1-1'
  | 'lesson-1-2'
  | 'lesson-1-3'
  | 'lesson-1-4'
  | 'lesson-1-5'
  | 'assessment';

export type AssessmentTaskTab = 'at1' | 'at2' | 'at3';

export interface StudentWorkspaceState {
  activeSection: StudentSectionId;
  activeAssessmentTab: AssessmentTaskTab;
  lessonCheckAnswers: Record<string, number>;
  assessmentUnlocked: boolean;
  at1Answers: Record<WrittenQuestion['id'], string>;
  flaggedLogs: Record<string, FlagStatus>;
  triageReport: StructuredTriageReport;
  verificationMode: 'walkthrough' | 'live_call';
  walkthrough: WalkthroughAttachment | null;
  bookedCallSlot: string;
  authenticityDeclared: boolean;
  telemetry: LabTelemetry;
  lastSubmittedId: string | null;
}

export interface AppState {
  activeView: ViewId;
  sessionUser: SessionUser | null;
  studentWorkspace: StudentWorkspaceState;
  submissions: SubmissionRecord[];
  selectedSubmissionId: string;
  roster: StudentRosterRecord[];
  enquiries: EnquiryRecord[];
  auditTrail: AuditTrailEntry[];
  lastStarsSyncAt: string | null;
}

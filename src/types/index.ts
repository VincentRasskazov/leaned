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

export type SiemSeverity = 'Critical' | 'High' | 'Medium' | 'Info';
export type SiemProtocol = 'HTTP/HTTPS' | 'SSH' | 'TCP';
export type FlagStatus = 'unreviewed' | 'threat' | 'benign';

export interface SiemLogRow {
  id: string;
  timestamp: string;
  sourceSystem: string;
  protocol: SiemProtocol;
  severity: SiemSeverity;
  sourceIp: string;
  destIp: string;
  port: number;
  action: string;
  summary: string;
  rawPayload: string;
  groundTruth: 'threat' | 'false_positive' | 'benign';
  threatKey?: 'sqli' | 'ssh_bruteforce' | 'leaked_token';
  threatLabel?: string;
  expectedRemediationKeywords?: string[];
  explanation: string;
}

export interface LearningSection {
  id: string;
  title: string;
  durationMinutes: number;
  pcMapping: string;
  summary: string;
  bullets: string[];
  keyTakeaway: string;
}

export interface KnowledgeCheckQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LabTelemetry {
  learningSeconds: number;
  labSeconds: number;
  filtersUsed: string[];
  inspectedLogIds: string[];
  searchQueries: string[];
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
  truePositivesFound: number;
  truePositivesTotal: number;
  falsePositivesMisflagged: string[];
  missedThreats: string[];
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
  learningMinutes: number;
  flaggedLogs: Record<string, FlagStatus>;
  triageReport: string;
  walkthrough: WalkthroughAttachment;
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

export interface StudentWorkspaceState {
  activeStep: 1 | 2;
  completedSectionIds: string[];
  quizAnswers: Record<string, number>;
  learningCompleted: boolean;
  flaggedLogs: Record<string, FlagStatus>;
  triageReport: string;
  walkthrough: WalkthroughAttachment | null;
  authenticityDeclared: boolean;
  telemetry: LabTelemetry;
  lastSubmittedId: string | null;
}

export interface AppState {
  activeView: ViewId;
  sessionUser: SessionUser | null;
  stagingBannerDismissed: boolean;
  studentWorkspace: StudentWorkspaceState;
  submissions: SubmissionRecord[];
  selectedSubmissionId: string;
  roster: StudentRosterRecord[];
  enquiries: EnquiryRecord[];
  auditTrail: AuditTrailEntry[];
  lastStarsSyncAt: string | null;
}

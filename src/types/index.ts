export type ViewId = 'storefront' | 'student' | 'trainer' | 'rto-admin';

export type StudentPortalTab = 'overview' | 'coursework' | 'results' | 'requests';

export type TrainerPortalTab = 'queue' | 'messages' | 'matrix';

export type RtoAdminTab = 'register' | 'mapping' | 'governance' | 'audit';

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

export interface MappingMatrixRow {
  category: 'Element 1' | 'Element 2' | 'Element 3' | 'Performance Evidence' | 'Knowledge Evidence';
  code: string;
  requirement: string;
  curriculumCoverage: string;
  assessmentMapping: string;
}

export type DiagramId =
  | 'network-topology'
  | 'siem-pipeline'
  | 'attack-sequence'
  | 'risk-matrix';

export type LessonBlock =
  | {
      type: 'prose';
      id?: string;
      heading?: string;
      paragraphs: string[];
    }
  | {
      type: 'code';
      label: string;
      language: string;
      content: string;
    }
  | {
      type: 'table';
      id?: string;
      heading?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'callout';
      variant: 'note' | 'practice' | 'compliance';
      title: string;
      body: string;
    }
  | {
      type: 'diagram';
      id?: string;
      diagramId: DiagramId;
      caption: string;
    }
  | {
      type: 'widget';
      widgetId:
        | 'field-classifier'
        | 'log-parser'
        | 'query-lab'
        | 'risk-calculator';
    };

export type LessonChallenge =
  | {
      id: string;
      mode: 'mcq';
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      mode: 'flag';
      prompt: string;
      placeholder: string;
      acceptedAnswers: string[];
      hint: string;
      explanation: string;
    };

export interface LessonSection {
  id: string;
  moduleIndex: number;
  code: string;
  title: string;
  readMinutes: number;
  nominalHours: number;
  sectionType: 'Core Theory' | 'Technical Deep-Dive' | 'Interactive Lab' | 'Case Study';
  pcMapping: string;
  summary: string;
  blocks: LessonBlock[];
  challenge: LessonChallenge;
}

export interface CurriculumModule {
  index: number;
  id: string;
  code: string;
  title: string;
  nominalHours: number;
  sections: LessonSection[];
}

export type At1QuestionId =
  | 'at1_q1'
  | 'at1_q2'
  | 'at1_q3'
  | 'at1_q4'
  | 'at1_q5'
  | 'at1_q6'
  | 'at1_q7'
  | 'at1_q8'
  | 'at1_q9'
  | 'at1_q10';

export interface WrittenQuestion {
  id: At1QuestionId;
  number: number;
  title: string;
  mapping: string;
  minWords: number;
  scenarioPrompt: string;
  rubricHint: string;
  expectedConcepts: RegExp[];
  conceptSummary: string;
}

export type SiemDeviceSource =
  | 'edge-rtr-syd-01'
  | 'fw-perim-syd-01'
  | 'waf-app-01'
  | 'api-gw-01'
  | 'bastion-01'
  | 'dc-syd-01'
  | 'wlc-syd-hq-01';

export type SiemProtocol =
  | 'HTTPS'
  | 'SSH'
  | 'NETFLOW'
  | 'UDP'
  | 'TCP'
  | '802.11'
  | 'SMB/KERBEROS'
  | 'DNS';

export type EventTagStatus = 'unreviewed' | 'threat' | 'benign' | 'anomaly';

export type ThreatCampaignKey =
  | 'sqli'
  | 'ssh_credential_attack'
  | 'leaked_api_token'
  | 'ddos_udp_syn'
  | 'wifi_evil_twin';

export interface RawSiemEvent {
  id: string;
  utcTimestamp: string;
  device: SiemDeviceSource;
  protocol: SiemProtocol;
  srcIp: string;
  dstIp: string;
  port: number;
  statusOrAction: string;
  bytes: number;
  bytesLabel: string;
  excerpt: string;
  rawPayload: string;
  groundTruth: 'threat' | 'false_positive' | 'anomaly' | 'benign';
  threatCampaign?: ThreatCampaignKey;
  campaignLabel?: string;
  relatedTicket?: string;
  explanation: string;
}

export interface ChangeTicket {
  id: string;
  windowUtc: string;
  requester: string;
  sourceAsset: string;
  targetScope: string;
  status: 'Approved' | 'Completed';
  summary: string;
}

export interface AssetRecord {
  ip: string;
  hostname: string;
  deviceType: string;
  vlan: string;
  owner: string;
  notes: string;
}

export interface PolicyExcerpt {
  code: string;
  title: string;
  clauses: string[];
}

export interface StructuredTriageReport {
  datasetScopeReliability: string;
  discrepancyAnalysis: string;
  remediationPlan: string;
  detectionRuleLessons: string;
  executiveBriefDistribution: string;
}

export interface VerificationPrompts {
  prompt1FalsePositive: string;
  prompt2PriorityContainment: string;
  prompt3ChainOfCustody: string;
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
  promptResponses: VerificationPrompts;
}

export interface LabTelemetry {
  learningSeconds: number;
  labSeconds: number;
  filtersUsed: string[];
  inspectedLogIds: string[];
  searchQueries: string[];
  referenceTabsOpened: string[];
  datasetExported: boolean;
  reportExported: boolean;
  pasteEvents: number;
  largestPasteChars: number;
  typedChars: number;
}

export type AssessorCriterionKey =
  | 'element1'
  | 'element2'
  | 'element3'
  | 'overall';

export type CriterionJudgment =
  | 'pending'
  | 'satisfactory'
  | 'not_yet_satisfactory';

export interface IntegritySignal {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface CriterionEvaluation {
  key: 'element1' | 'element2' | 'element3';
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
  campaignsDetected: ThreatCampaignKey[];
  campaignsMissed: string[];
  falsePositivesMisflagged: string[];
  falsePositivesClearedCount: number;
  anomalyIdentified: boolean;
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
  sectionsCompletedCount: number;
  totalSectionsCount: number;
  learningMinutes: number;
  at1Answers: Record<At1QuestionId, string>;
  eventTags: Record<string, EventTagStatus>;
  eventNotes: Record<string, string>;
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

export interface AssessorMessage {
  id: string;
  studentId: string;
  studentName: string;
  senderRole: 'student' | 'trainer';
  senderName: string;
  body: string;
  timestamp: string;
}

export interface ReasonableAdjustmentRequest {
  id: string;
  studentId: string;
  studentName: string;
  category: string;
  notes: string;
  status: 'Active' | 'Completed';
  createdAt: string;
}

export interface RplCreditRequest {
  id: string;
  studentId: string;
  studentName: string;
  requestType: 'Credit Transfer' | 'RPL';
  unitCode: string;
  evidenceRef: string;
  notes: string;
  status: 'Pending' | 'Approved' | 'Declined';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ComplaintAppealRecord {
  id: string;
  studentId: string;
  studentName: string;
  category: 'Assessment Appeal' | 'Service Complaint';
  subject: string;
  details: string;
  status: 'Open' | 'Acknowledged' | 'Resolved';
  slaDaysRemaining: number;
  createdAt: string;
  updatedAt?: string;
}

export interface AssessorMatrixEntry {
  id: string;
  name: string;
  credential: string;
  role: string;
  unitsMapped: string[];
  industryCurrencyLog: string;
  pdRecord: string;
  lastVerified: string;
}

export type AssessmentTaskTab = 'at1' | 'at2' | 'at3' | 'at4';

export interface StudentWorkspaceState {
  activePortalTab: StudentPortalTab;
  activeMode: 'curriculum' | 'assessments';
  activeSectionId: string;
  activeAssessmentTab: AssessmentTaskTab;
  completedSectionIds: string[];
  challengeSolvedIds: string[];
  mcqAnswers: Record<string, number>;
  flagInputs: Record<string, string>;
  assessmentUnlocked: boolean;
  at1Answers: Record<At1QuestionId, string>;
  eventTags: Record<string, EventTagStatus>;
  eventNotes: Record<string, string>;
  scratchpadNotes: string;
  triageReport: StructuredTriageReport;
  verificationMode: 'walkthrough' | 'live_call';
  walkthrough: WalkthroughAttachment | null;
  bookedCallSlot: string;
  verificationPrompts: VerificationPrompts;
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
  messages: AssessorMessage[];
  reasonableAdjustments: ReasonableAdjustmentRequest[];
  rplRequests: RplCreditRequest[];
  complaintsAppeals: ComplaintAppealRecord[];
  lastStarsSyncAt: string | null;
}

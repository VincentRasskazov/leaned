import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SAMPLE_AT1_ANSWERS } from '../data/assessments/at1Questions';
import {
  SAMPLE_AT2_NOTES,
  SAMPLE_AT2_TAGS,
  SAMPLE_AT3_REPORT,
  SAMPLE_VERIFICATION_PROMPTS,
  SIMULATED_WALKTHROUGH_TRANSCRIPT,
} from '../data/assessments/at3AndAt4Data';
import { ALL_SECTIONS } from '../data/curriculum';
import { createInitialState, DEMO_USERS } from '../data/initialState';
import type {
  AppState,
  AssessmentTaskTab,
  AssessorCriterionKey,
  At1QuestionId,
  CriterionJudgment,
  EnquiryRecord,
  EventTagStatus,
  StructuredTriageReport,
  StudentPortalTab,
  StudentRosterRecord,
  SubmissionRecord,
  VerificationPrompts,
  ViewId,
  WalkthroughAttachment,
} from '../types';
import { analyseSubmission } from '../utils/markingAssistant';

const STORAGE_KEY = 'lean_education_portal_state_v4';

function formatAedtTimestamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())} AEDT`;
}

function getHashView(): ViewId | null {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (
    hash === 'storefront' ||
    hash === 'student' ||
    hash === 'trainer' ||
    hash === 'rto-admin'
  ) {
    return hash;
  }
  return null;
}

function loadInitialState(): AppState {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const hashView = getHashView();
      return hashView ? { ...fallback, activeView: hashView } : fallback;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const hashView = getHashView();
    return {
      ...fallback,
      ...parsed,
      activeView: hashView ?? parsed.activeView ?? fallback.activeView,
      studentWorkspace: {
        ...fallback.studentWorkspace,
        ...(parsed.studentWorkspace ?? {}),
        at1Answers: {
          ...fallback.studentWorkspace.at1Answers,
          ...(parsed.studentWorkspace?.at1Answers ?? {}),
        },
        triageReport: {
          ...fallback.studentWorkspace.triageReport,
          ...(parsed.studentWorkspace?.triageReport ?? {}),
        },
        verificationPrompts: {
          ...fallback.studentWorkspace.verificationPrompts,
          ...(parsed.studentWorkspace?.verificationPrompts ?? {}),
        },
        telemetry: {
          ...fallback.studentWorkspace.telemetry,
          ...(parsed.studentWorkspace?.telemetry ?? {}),
        },
      },
    };
  } catch {
    return fallback;
  }
}

interface EnrolStudentInput {
  name: string;
  email: string;
  usi: string;
  courseCode: 'ICT50220' | 'ICTSS00149';
  enrolmentType: 'B2C' | 'B2B';
  organisationName?: string;
  seats?: number;
  paymentScheduleLabel: string;
}

interface SubmitEnquiryInput {
  name: string;
  email: string;
  phone: string;
  courseInterest: string;
  enrolmentMode: 'B2C' | 'B2B';
}

interface AppContextValue {
  state: AppState;
  setActiveView: (view: ViewId) => void;
  loginAsDemoRole: (role: 'student' | 'trainer' | 'rto-admin') => void;
  loginWithForm: (email: string) => void;
  resetDemoData: () => void;
  // Storefront
  enrolStudent: (input: EnrolStudentInput) => StudentRosterRecord;
  submitEnquiry: (input: SubmitEnquiryInput) => EnquiryRecord;
  // Student Portal & Curriculum
  setStudentPortalTab: (tab: StudentPortalTab) => void;
  openStudentCoursework: (sectionId?: string) => void;
  startResubmission: () => void;
  openCurriculumSection: (sectionId: string) => void;
  openAssessments: (tab?: AssessmentTaskTab) => void;
  setAssessmentTab: (tab: AssessmentTaskTab) => void;
  answerSectionMcq: (challengeId: string, optionIndex: number, isCorrect: boolean) => void;
  submitSectionFlag: (challengeId: string, rawInput: string, isCorrect: boolean) => void;
  markSectionCompleteAndAdvance: (sectionId: string, nextSectionId?: string) => void;
  unlockAssessmentsDemo: () => void;
  prefillFullPortfolioDemo: () => void;
  tickStudentTimer: () => void;
  // Student Support & Governance Workflows
  sendMessage: (
    senderRole: 'student' | 'trainer',
    body: string,
    targetStudentId?: string,
  ) => void;
  submitReasonableAdjustment: (category: string, notes: string) => void;
  submitRplRequest: (input: {
    requestType: 'Credit Transfer' | 'RPL';
    unitCode: string;
    evidenceRef: string;
    notes: string;
  }) => void;
  reviewRplRequest: (id: string, status: 'Approved' | 'Declined') => void;
  submitComplaintAppeal: (input: {
    category: 'Assessment Appeal' | 'Service Complaint';
    subject: string;
    details: string;
  }) => void;
  updateComplaintAppealStatus: (
    id: string,
    status: 'Acknowledged' | 'Resolved',
  ) => void;
  // AT1
  updateAt1Answer: (
    qId: At1QuestionId,
    text: string,
    meta?: { pastedChars?: number; typedDelta?: number },
  ) => void;
  // AT2
  setEventTag: (eventId: string, tag: EventTagStatus) => void;
  setEventNote: (eventId: string, note: string) => void;
  setScratchpadNotes: (notes: string) => void;
  recordLogInspection: (eventId: string) => void;
  recordFilterUse: (filterTag: string) => void;
  recordSearchQuery: (query: string) => void;
  recordReferenceTabOpen: (tabName: string) => void;
  recordDatasetExported: () => void;
  // AT3
  updateTriageField: (
    field: keyof StructuredTriageReport,
    nextText: string,
    meta?: { pastedChars?: number; typedDelta?: number },
  ) => void;
  recordReportExported: () => void;
  // AT4
  setVerificationMode: (mode: 'walkthrough' | 'live_call') => void;
  attachSimulatedWalkthrough: () => void;
  attachCustomWalkthrough: (fileName: string) => void;
  setBookedCallSlot: (slot: string) => void;
  updateVerificationPrompt: (
    key: keyof VerificationPrompts,
    text: string,
  ) => void;
  setAuthenticityDeclared: (declared: boolean) => void;
  submitPortfolio: () => SubmissionRecord;
  // Trainer
  selectSubmission: (submissionId: string) => void;
  setHumanCriterionJudgment: (
    submissionId: string,
    criterion: AssessorCriterionKey,
    judgment: CriterionJudgment,
  ) => void;
  setAssessorFeedback: (submissionId: string, feedback: string) => void;
  signOffSubmission: (submissionId: string) => SubmissionRecord | null;
  // RTO Admin
  issueCertificate: (studentId: string) => StudentRosterRecord | null;
  recordStarsSync: () => void;
}

const AppStateContext = createContext<AppContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota limitations
    }
  }, [state]);

  useEffect(() => {
    const targetHash = `#/${state.activeView}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [state.activeView]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getHashView();
      if (next) {
        setState((prev) =>
          prev.activeView === next ? prev : { ...prev, activeView: next },
        );
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setActiveView = useCallback((view: ViewId) => {
    setState((prev) => ({ ...prev, activeView: view }));
  }, []);

  const loginAsDemoRole = useCallback(
    (role: 'student' | 'trainer' | 'rto-admin') => {
      const targetView: ViewId =
        role === 'student'
          ? 'student'
          : role === 'trainer'
            ? 'trainer'
            : 'rto-admin';
      setState((prev) => ({
        ...prev,
        sessionUser: DEMO_USERS[role],
        activeView: targetView,
      }));
    },
    [],
  );

  const loginWithForm = useCallback((email: string) => {
    const trimmed = email.trim().toLowerCase();
    if (trimmed.includes('rto') || trimmed.includes('priya')) {
      setState((prev) => ({
        ...prev,
        sessionUser: {
          ...DEMO_USERS['rto-admin'],
          email: email.trim() || DEMO_USERS['rto-admin'].email,
        },
        activeView: 'rto-admin',
      }));
    } else if (
      trimmed.includes('trainer') ||
      trimmed.includes('assessor') ||
      trimmed.includes('david')
    ) {
      setState((prev) => ({
        ...prev,
        sessionUser: {
          ...DEMO_USERS.trainer,
          email: email.trim() || DEMO_USERS.trainer.email,
        },
        activeView: 'trainer',
      }));
    } else {
      setState((prev) => {
        const matchedRoster = trimmed
          ? prev.roster.find(
              (r) => r.email.trim().toLowerCase() === trimmed,
            )
          : undefined;
        return {
          ...prev,
          sessionUser: matchedRoster
            ? {
                role: 'student',
                name: matchedRoster.name,
                title: `Student · ${matchedRoster.courseCode}`,
                email: matchedRoster.email,
              }
            : {
                ...DEMO_USERS.student,
                email: email.trim() || DEMO_USERS.student.email,
              },
          activeView: 'student',
        };
      });
    }
  }, []);

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage cleanup error
    }
    const fresh = createInitialState();
    setState(fresh);
    window.history.replaceState(null, '', '#/storefront');
  }, []);

  const enrolStudent = useCallback(
    (input: EnrolStudentInput): StudentRosterRecord => {
      const now = new Date();
      const todayIso = now.toISOString().slice(0, 10);
      const newRecord: StudentRosterRecord = {
        id: `stu-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        usi: input.usi.trim().toUpperCase(),
        usiVerified: true,
        courseCode: input.courseCode,
        courseTitle:
          input.courseCode === 'ICT50220'
            ? 'Diploma of Information Technology (Cyber Security)'
            : 'Cyber Security for Intermediate Roles (Skill Set)',
        enrolmentType: input.enrolmentType,
        organisationName: input.organisationName?.trim() || undefined,
        paymentScheduleLabel: input.paymentScheduleLabel,
        enrolledAt: todayIso,
        learningHoursLogged: 0,
        assessmentStatus: 'In Progress',
        certStatus: 'Not Ready',
        certDueDays: 30,
      };

      setState((prev) => ({
        ...prev,
        roster: [newRecord, ...prev.roster],
        auditTrail: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: formatAedtTimestamp(now),
            actor: newRecord.name,
            role: 'Storefront Enrolment',
            action: 'Enrolment & USI Verification',
            detail: `Enrolled in ${newRecord.courseCode} (${newRecord.enrolmentType}, USI ${newRecord.usi}).`,
          },
          ...prev.auditTrail,
        ],
      }));

      return newRecord;
    },
    [],
  );

  const submitEnquiry = useCallback((input: SubmitEnquiryInput): EnquiryRecord => {
    const now = new Date();
    const record: EnquiryRecord = {
      id: `ENQ-${Date.now()}`,
      ...input,
      createdAt: formatAedtTimestamp(now),
    };
    setState((prev) => ({
      ...prev,
      enquiries: [record, ...prev.enquiries],
      auditTrail: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: formatAedtTimestamp(now),
          actor: input.name,
          role: 'Enquiry',
          action: 'Course Guide Requested',
          detail: `Requested ${input.courseInterest} syllabus guide (${input.enrolmentMode}).`,
        },
        ...prev.auditTrail,
      ],
    }));
    return record;
  }, []);

  const setStudentPortalTab = useCallback((tab: StudentPortalTab) => {
    setState((prev) => ({
      ...prev,
      activeView: 'student',
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: tab,
      },
    }));
  }, []);

  const openStudentCoursework = useCallback((sectionId?: string) => {
    setState((prev) => ({
      ...prev,
      activeView: 'student',
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: 'coursework',
        activeMode: 'curriculum',
        activeSectionId: sectionId ?? prev.studentWorkspace.activeSectionId,
      },
    }));
  }, []);

  const startResubmission = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeView: 'student',
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: 'coursework',
        activeMode: 'assessments',
        assessmentUnlocked: true,
        activeAssessmentTab: 'at1',
      },
    }));
  }, []);

  const openCurriculumSection = useCallback((sectionId: string) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: 'coursework',
        activeMode: 'curriculum',
        activeSectionId: sectionId,
      },
    }));
  }, []);

  const openAssessments = useCallback((tab?: AssessmentTaskTab) => {
    setState((prev) => {
      if (!prev.studentWorkspace.assessmentUnlocked) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          activePortalTab: 'coursework',
          activeMode: 'assessments',
          activeAssessmentTab: tab ?? prev.studentWorkspace.activeAssessmentTab,
        },
      };
    });
  }, []);

  const setAssessmentTab = useCallback((tab: AssessmentTaskTab) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: 'coursework',
        activeMode: 'assessments',
        activeAssessmentTab: tab,
      },
    }));
  }, []);

  const answerSectionMcq = useCallback(
    (challengeId: string, optionIndex: number, isCorrect: boolean) => {
      setState((prev) => {
        const ws = prev.studentWorkspace;
        const solved = isCorrect && !ws.challengeSolvedIds.includes(challengeId)
          ? [...ws.challengeSolvedIds, challengeId]
          : ws.challengeSolvedIds;
        return {
          ...prev,
          studentWorkspace: {
            ...ws,
            mcqAnswers: { ...ws.mcqAnswers, [challengeId]: optionIndex },
            challengeSolvedIds: solved,
          },
        };
      });
    },
    [],
  );

  const submitSectionFlag = useCallback(
    (challengeId: string, rawInput: string, isCorrect: boolean) => {
      setState((prev) => {
        const ws = prev.studentWorkspace;
        const solved = isCorrect && !ws.challengeSolvedIds.includes(challengeId)
          ? [...ws.challengeSolvedIds, challengeId]
          : ws.challengeSolvedIds;
        return {
          ...prev,
          studentWorkspace: {
            ...ws,
            flagInputs: { ...ws.flagInputs, [challengeId]: rawInput },
            challengeSolvedIds: solved,
          },
        };
      });
    },
    [],
  );

  const markSectionCompleteAndAdvance = useCallback(
    (sectionId: string, nextSectionId?: string) => {
      setState((prev) => {
        const ws = prev.studentWorkspace;
        const completed = ws.completedSectionIds.includes(sectionId)
          ? ws.completedSectionIds
          : [...ws.completedSectionIds, sectionId];
        const allDone = completed.length >= ALL_SECTIONS.length;
        const unlocked = ws.assessmentUnlocked || allDone;

        if (nextSectionId) {
          return {
            ...prev,
            studentWorkspace: {
              ...ws,
              completedSectionIds: completed,
              assessmentUnlocked: unlocked,
              activeMode: 'curriculum',
              activeSectionId: nextSectionId,
            },
          };
        }

        return {
          ...prev,
          studentWorkspace: {
            ...ws,
            completedSectionIds: completed,
            assessmentUnlocked: true,
            activeMode: 'assessments',
            activeAssessmentTab: 'at1',
            telemetry: {
              ...ws.telemetry,
              learningSeconds: Math.max(ws.telemetry.learningSeconds, 18000),
            },
          },
        };
      });
    },
    [],
  );

  const unlockAssessmentsDemo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeView: 'student',
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: 'coursework',
        completedSectionIds: ALL_SECTIONS.map((s) => s.id),
        challengeSolvedIds: ALL_SECTIONS.map((s) => s.challenge.id),
        assessmentUnlocked: true,
        activeMode: 'assessments',
        activeAssessmentTab: 'at2',
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          learningSeconds: Math.max(
            prev.studentWorkspace.telemetry.learningSeconds,
            19800,
          ),
        },
      },
    }));
  }, []);

  const prefillFullPortfolioDemo = useCallback(() => {
    const timestamp = formatAedtTimestamp();
    setState((prev) => ({
      ...prev,
      activeView: 'student',
      studentWorkspace: {
        ...prev.studentWorkspace,
        activePortalTab: 'coursework',
        completedSectionIds: ALL_SECTIONS.map((s) => s.id),
        challengeSolvedIds: ALL_SECTIONS.map((s) => s.challenge.id),
        assessmentUnlocked: true,
        activeMode: 'assessments',
        activeAssessmentTab: 'at4',
        at1Answers: { ...SAMPLE_AT1_ANSWERS },
        eventTags: { ...SAMPLE_AT2_TAGS },
        eventNotes: { ...SAMPLE_AT2_NOTES },
        triageReport: { ...SAMPLE_AT3_REPORT },
        verificationMode: 'walkthrough',
        walkthrough: {
          fileName: 'lachlan_reid_ictcys407_walkthrough.mp4',
          durationLabel: '2:14',
          attachedAt: timestamp,
          isSimulated: true,
          transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
        },
        verificationPrompts: { ...SAMPLE_VERIFICATION_PROMPTS },
        authenticityDeclared: true,
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          learningSeconds: Math.max(
            prev.studentWorkspace.telemetry.learningSeconds,
            21600,
          ),
          labSeconds: Math.max(prev.studentWorkspace.telemetry.labSeconds, 3600),
          filtersUsed: [
            'device:waf-app-01',
            'device:api-gw-01',
            'device:wlc-syd-hq-01',
            'device:edge-rtr-syd-01',
          ],
          inspectedLogIds: [
            'EVT-109',
            'EVT-112',
            'EVT-117',
            'EVT-121',
            'EVT-124',
            'EVT-131',
            'EVT-138',
          ],
          referenceTabsOpened: ['network', 'changes', 'policies'],
          datasetExported: true,
          typedChars: 6150,
        },
      },
    }));
  }, []);

  const tickStudentTimer = useCallback(() => {
    setState((prev) => {
      if (prev.activeView !== 'student') return prev;
      const inAssessments = prev.studentWorkspace.activeMode === 'assessments';
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            learningSeconds:
              prev.studentWorkspace.telemetry.learningSeconds +
              (inAssessments ? 0 : 1),
            labSeconds:
              prev.studentWorkspace.telemetry.labSeconds +
              (inAssessments ? 1 : 0),
          },
        },
      };
    });
  }, []);

  const updateAt1Answer = useCallback(
    (
      qId: At1QuestionId,
      text: string,
      meta?: { pastedChars?: number; typedDelta?: number },
    ) => {
      setState((prev) => {
        const tel = prev.studentWorkspace.telemetry;
        const pastedChars = meta?.pastedChars ?? 0;
        const typedDelta = meta?.typedDelta ?? 0;
        return {
          ...prev,
          studentWorkspace: {
            ...prev.studentWorkspace,
            at1Answers: { ...prev.studentWorkspace.at1Answers, [qId]: text },
            telemetry: {
              ...tel,
              pasteEvents: tel.pasteEvents + (pastedChars > 0 ? 1 : 0),
              largestPasteChars: Math.max(tel.largestPasteChars, pastedChars),
              typedChars: tel.typedChars + Math.max(0, typedDelta),
            },
          },
        };
      });
    },
    [],
  );

  const setEventTag = useCallback((eventId: string, tag: EventTagStatus) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        eventTags: { ...prev.studentWorkspace.eventTags, [eventId]: tag },
      },
    }));
  }, []);

  const setEventNote = useCallback((eventId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        eventNotes: { ...prev.studentWorkspace.eventNotes, [eventId]: note },
      },
    }));
  }, []);

  const setScratchpadNotes = useCallback((notes: string) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        scratchpadNotes: notes,
      },
    }));
  }, []);

  const recordLogInspection = useCallback((eventId: string) => {
    setState((prev) => {
      const existing = prev.studentWorkspace.telemetry.inspectedLogIds;
      if (existing.includes(eventId)) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            inspectedLogIds: [...existing, eventId],
          },
        },
      };
    });
  }, []);

  const recordFilterUse = useCallback((filterTag: string) => {
    setState((prev) => {
      const existing = prev.studentWorkspace.telemetry.filtersUsed;
      if (existing.includes(filterTag)) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            filtersUsed: [...existing, filterTag],
          },
        },
      };
    });
  }, []);

  const recordSearchQuery = useCallback((query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setState((prev) => {
      const existing = prev.studentWorkspace.telemetry.searchQueries;
      if (existing.includes(trimmed)) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            searchQueries: [...existing.slice(-9), trimmed],
          },
        },
      };
    });
  }, []);

  const recordReferenceTabOpen = useCallback((tabName: string) => {
    setState((prev) => {
      const existing = prev.studentWorkspace.telemetry.referenceTabsOpened;
      if (existing.includes(tabName)) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            referenceTabsOpened: [...existing, tabName],
          },
        },
      };
    });
  }, []);

  const recordDatasetExported = useCallback(() => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          datasetExported: true,
        },
      },
    }));
  }, []);

  const updateTriageField = useCallback(
    (
      field: keyof StructuredTriageReport,
      nextText: string,
      meta?: { pastedChars?: number; typedDelta?: number },
    ) => {
      setState((prev) => {
        const tel = prev.studentWorkspace.telemetry;
        const pastedChars = meta?.pastedChars ?? 0;
        const typedDelta = meta?.typedDelta ?? 0;
        return {
          ...prev,
          studentWorkspace: {
            ...prev.studentWorkspace,
            triageReport: {
              ...prev.studentWorkspace.triageReport,
              [field]: nextText,
            },
            telemetry: {
              ...tel,
              pasteEvents: tel.pasteEvents + (pastedChars > 0 ? 1 : 0),
              largestPasteChars: Math.max(tel.largestPasteChars, pastedChars),
              typedChars: tel.typedChars + Math.max(0, typedDelta),
            },
          },
        };
      });
    },
    [],
  );

  const recordReportExported = useCallback(() => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          reportExported: true,
        },
      },
    }));
  }, []);

  const setVerificationMode = useCallback((mode: 'walkthrough' | 'live_call') => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        verificationMode: mode,
      },
    }));
  }, []);

  const attachSimulatedWalkthrough = useCallback(() => {
    const activeName =
      stateRef.current.sessionUser?.role === 'student'
        ? stateRef.current.sessionUser.name
        : 'Lachlan Reid';
    const fileSlug = activeName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const attachment: WalkthroughAttachment = {
      fileName: `${fileSlug}_ictcys407_walkthrough.mp4`,
      durationLabel: '2:14',
      attachedAt: formatAedtTimestamp(),
      isSimulated: true,
      transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
    };
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        verificationMode: 'walkthrough',
        walkthrough: attachment,
      },
    }));
  }, []);

  const attachCustomWalkthrough = useCallback((fileName: string) => {
    const attachment: WalkthroughAttachment = {
      fileName,
      durationLabel: '2:20',
      attachedAt: formatAedtTimestamp(),
      isSimulated: false,
      transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
    };
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        verificationMode: 'walkthrough',
        walkthrough: attachment,
      },
    }));
  }, []);

  const setBookedCallSlot = useCallback((slot: string) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        verificationMode: 'live_call',
        bookedCallSlot: slot,
      },
    }));
  }, []);

  const updateVerificationPrompt = useCallback(
    (key: keyof VerificationPrompts, text: string) => {
      setState((prev) => ({
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          verificationPrompts: {
            ...prev.studentWorkspace.verificationPrompts,
            [key]: text,
          },
        },
      }));
    },
    [],
  );

  const setAuthenticityDeclared = useCallback((declared: boolean) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        authenticityDeclared: declared,
      },
    }));
  }, []);

  const submitPortfolio = useCallback((): SubmissionRecord => {
    const now = new Date();
    const timestamp = formatAedtTimestamp(now);
    const id = `SUB-${now.getFullYear()}-${String(now.getTime()).slice(-4)}`;
    const current = stateRef.current;
    const ws = current.studentWorkspace;

    const activeSessionStudent =
      current.sessionUser?.role === 'student' ? current.sessionUser : null;
    const matchedStudent = activeSessionStudent
      ? current.roster.find(
          (r) =>
            r.email.toLowerCase() === activeSessionStudent.email.toLowerCase() ||
            r.name.toLowerCase() === activeSessionStudent.name.toLowerCase(),
        )
      : current.roster.find((r) => r.id === 'stu-lachlan');

    const activeStudentId = matchedStudent?.id ?? 'stu-lachlan';
    const activeStudentName =
      matchedStudent?.name ?? activeSessionStudent?.name ?? 'Lachlan Reid';
    const activeStudentEmail =
      matchedStudent?.email ??
      activeSessionStudent?.email ??
      'lachlan.reid@leaned-demo.au';
    const activeCourseCode = matchedStudent?.courseCode ?? 'ICT50220';
    const fileSlug = activeStudentName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');

    const existingAttempts = current.submissions.filter(
      (s) => s.studentId === activeStudentId,
    ).length;
    const totalSections = ALL_SECTIONS.length;
    const learningMinutes = Math.max(
      360,
      Math.round(ws.telemetry.learningSeconds / 60),
    );

    const submission: SubmissionRecord = {
      id,
      studentId: activeStudentId,
      studentName: activeStudentName,
      studentEmail: activeStudentEmail,
      courseCode: activeCourseCode,
      unitCode: 'ICTCYS407',
      submittedAt: timestamp,
      attemptNumber: existingAttempts + 1,
      isNewLiveSubmission: true,
      sectionsCompletedCount: Math.max(
        ws.completedSectionIds.length,
        ws.assessmentUnlocked ? totalSections : 0,
      ),
      totalSectionsCount: totalSections,
      learningMinutes,
      at1Answers: { ...ws.at1Answers },
      eventTags: { ...ws.eventTags },
      eventNotes: { ...ws.eventNotes },
      triageReport: { ...ws.triageReport },
      verification:
        ws.verificationMode === 'live_call'
          ? {
              mode: 'live_call',
              bookedCallSlot: ws.bookedCallSlot,
              promptResponses: { ...ws.verificationPrompts },
            }
          : {
              mode: 'walkthrough',
              walkthrough: ws.walkthrough ?? {
                fileName: `${fileSlug}_ictcys407_walkthrough.mp4`,
                durationLabel: '2:14',
                attachedAt: timestamp,
                isSimulated: true,
                transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
              },
              promptResponses: { ...ws.verificationPrompts },
            },
      authenticityDeclared: ws.authenticityDeclared,
      telemetry: {
        ...ws.telemetry,
        labSeconds: Math.max(ws.telemetry.labSeconds, 1200),
      },
      status: 'pending_review',
      humanJudgments: {
        element1: 'pending',
        element2: 'pending',
        element3: 'pending',
        overall: 'pending',
      },
      assessorFeedback: '',
    };

    setState((prev) => {
      const updatedRoster = prev.roster.map((student) =>
        student.id === activeStudentId
          ? {
              ...student,
              learningHoursLogged: Number(
                Math.max(48.0, student.learningHoursLogged + learningMinutes / 60).toFixed(1),
              ),
              assessmentStatus: 'Pending Review' as const,
              submissionId: submission.id,
            }
          : student,
      );

      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          lastSubmittedId: submission.id,
        },
        submissions: [submission, ...prev.submissions],
        selectedSubmissionId: submission.id,
        roster: updatedRoster,
        auditTrail: [
          {
            id: `AUD-${Date.now()}`,
            timestamp,
            actor: activeStudentName,
            role: 'Student',
            action: 'ICTCYS407 Portfolio Submitted (AT1–AT4)',
            detail: `Submitted attempt #${submission.attemptNumber} for ${activeStudentName} (10 written answers, AT2 multi-source SIEM triage, AT3 report, AT4 verification).`,
          },
          ...prev.auditTrail,
        ],
      };
    });

    return submission;
  }, []);

  const selectSubmission = useCallback((submissionId: string) => {
    setState((prev) => ({ ...prev, selectedSubmissionId: submissionId }));
  }, []);

  const setHumanCriterionJudgment = useCallback(
    (
      submissionId: string,
      criterion: AssessorCriterionKey,
      judgment: CriterionJudgment,
    ) => {
      setState((prev) => ({
        ...prev,
        submissions: prev.submissions.map((sub) =>
          sub.id === submissionId
            ? {
                ...sub,
                humanJudgments: {
                  ...sub.humanJudgments,
                  [criterion]: judgment,
                },
              }
            : sub,
        ),
      }));
    },
    [],
  );

  const setAssessorFeedback = useCallback(
    (submissionId: string, feedback: string) => {
      setState((prev) => ({
        ...prev,
        submissions: prev.submissions.map((sub) =>
          sub.id === submissionId
            ? { ...sub, assessorFeedback: feedback }
            : sub,
        ),
      }));
    },
    [],
  );

  const signOffSubmission = useCallback(
    (submissionId: string): SubmissionRecord | null => {
      const current = stateRef.current;
      const target = current.submissions.find((s) => s.id === submissionId);
      if (!target) return null;
      const { element1, element2, element3, overall } = target.humanJudgments;
      if (
        element1 === 'pending' ||
        element2 === 'pending' ||
        element3 === 'pending' ||
        overall === 'pending'
      ) {
        return null;
      }

      const now = new Date();
      const timestamp = formatAedtTimestamp(now);
      const allSatisfactory =
        element1 === 'satisfactory' &&
        element2 === 'satisfactory' &&
        element3 === 'satisfactory' &&
        overall === 'satisfactory';
      const finalStatus = allSatisfactory
        ? 'satisfactory'
        : 'not_yet_satisfactory';

      const analysis = analyseSubmission(target);
      const assistIsSat = analysis.recommendedOutcome === 'Satisfactory';
      const overrodeAssistDraft = allSatisfactory !== assistIsSat;

      const assessorName =
        current.sessionUser?.role === 'trainer'
          ? current.sessionUser.name
          : 'David Kowalski';
      const assessorCredential = 'TAE40122';
      const feedbackFinal =
        target.assessorFeedback.trim() || analysis.draftFeedback;

      const updatedSubmission: SubmissionRecord = {
        ...target,
        isNewLiveSubmission: false,
        status: finalStatus,
        assessorFeedback: feedbackFinal,
        signedOffBy: assessorName,
        assessorCredential,
        signedOffAt: timestamp,
        overrodeAssistDraft,
      };

      setState((prev) => {
        const updatedRoster = prev.roster.map((student) => {
          if (student.id !== target.studentId) return student;
          if (allSatisfactory) {
            return {
              ...student,
              assessmentStatus: 'Signed Off — Satisfactory' as const,
              assessorName,
              assessorCredential,
              signedOffAt: timestamp,
              certStatus:
                student.certStatus === 'Issued'
                  ? ('Issued' as const)
                  : ('Ready for Certificate' as const),
              certDueDays: student.certStatus === 'Issued' ? 0 : 29,
              submissionId: target.id,
            };
          }
          return {
            ...student,
            assessmentStatus: 'Not Yet Satisfactory' as const,
            assessorName,
            assessorCredential,
            signedOffAt: timestamp,
            certStatus: 'Not Ready' as const,
            submissionId: target.id,
          };
        });

        return {
          ...prev,
          submissions: prev.submissions.map((s) =>
            s.id === submissionId ? updatedSubmission : s,
          ),
          roster: updatedRoster,
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: `${assessorName} (${assessorCredential})`,
              role: 'Trainer / Assessor',
              action: 'Human Assessor Final Sign-Off',
              detail: `Marked ${target.studentName} (${target.unitCode}) as ${allSatisfactory ? 'Satisfactory' : 'Not Yet Satisfactory'}${overrodeAssistDraft ? ' (overrode pre-screen)' : ''}.`,
            },
            ...prev.auditTrail,
          ],
        };
      });

      return updatedSubmission;
    },
    [],
  );

  const issueCertificate = useCallback(
    (studentId: string): StudentRosterRecord | null => {
      const current = stateRef.current;
      const existing = current.roster.find((s) => s.id === studentId);
      if (!existing) return null;

      const now = new Date();
      const timestamp = formatAedtTimestamp(now);
      const certNum =
        existing.certNumber ??
        `AQF-${now.getFullYear()}-${String(now.getTime()).slice(-4)}`;
      const issuedStudent: StudentRosterRecord = {
        ...existing,
        certStatus: 'Issued',
        certDueDays: 0,
        certIssuedAt: timestamp,
        certNumber: certNum,
      };

      setState((prev) => ({
        ...prev,
        roster: prev.roster.map((student) =>
          student.id === studentId ? issuedStudent : student,
        ),
        auditTrail: [
          {
            id: `AUD-${Date.now()}`,
            timestamp,
            actor: 'Priya Nair',
            role: 'Partner RTO Compliance',
            action: 'AQF Certification Issued',
            detail: `Issued ${issuedStudent.certNumber} for ${issuedStudent.name} (${issuedStudent.courseCode}).`,
          },
          ...prev.auditTrail,
        ],
      }));

      return issuedStudent;
    },
    [],
  );

  const recordStarsSync = useCallback(() => {
    const timestamp = formatAedtTimestamp();
    setState((prev) => ({
      ...prev,
      lastStarsSyncAt: timestamp,
      auditTrail: [
        {
          id: `AUD-${Date.now()}`,
          timestamp,
          actor: 'Priya Nair',
          role: 'Partner RTO Compliance',
          action: 'SMS / STARS & USI Batch Sync',
          detail: `Validated ${prev.roster.length} active enrolment records with 0 errors.`,
        },
        ...prev.auditTrail,
      ],
    }));
  }, []);

  const resolveActiveStudent = (current: AppState) => {
    const activeSessionStudent =
      current.sessionUser?.role === 'student' ? current.sessionUser : null;
    const matched = activeSessionStudent
      ? current.roster.find(
          (r) =>
            r.email.toLowerCase() === activeSessionStudent.email.toLowerCase() ||
            r.name.toLowerCase() === activeSessionStudent.name.toLowerCase(),
        )
      : current.roster.find((r) => r.id === 'stu-lachlan');
    return {
      id: matched?.id ?? 'stu-lachlan',
      name: matched?.name ?? activeSessionStudent?.name ?? 'Lachlan Reid',
    };
  };

  const sendMessage = useCallback(
    (
      senderRole: 'student' | 'trainer',
      body: string,
      targetStudentId?: string,
    ) => {
      const cleaned = body.trim();
      if (!cleaned) return;
      const timestamp = formatAedtTimestamp();
      setState((prev) => {
        const activeStudent = resolveActiveStudent(prev);
        const rosterMatch = targetStudentId
          ? prev.roster.find((r) => r.id === targetStudentId)
          : undefined;
        const studentId = rosterMatch?.id ?? activeStudent.id;
        const studentName = rosterMatch?.name ?? activeStudent.name;
        const senderName =
          senderRole === 'trainer'
            ? prev.sessionUser?.role === 'trainer'
              ? `${prev.sessionUser.name} (${prev.sessionUser.credential ?? 'TAE40122'})`
              : 'David Kowalski (TAE40122)'
            : studentName;

        return {
          ...prev,
          messages: [
            ...prev.messages,
            {
              id: `MSG-${Date.now()}`,
              studentId,
              studentName,
              senderRole,
              senderName,
              body: cleaned,
              timestamp,
            },
          ],
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: senderName,
              role: senderRole === 'trainer' ? 'Trainer / Assessor' : 'Student',
              action: 'Portal Message Logged',
              detail: `${senderName} sent a support message regarding ${studentName}.`,
            },
            ...prev.auditTrail,
          ],
        };
      });
    },
    [],
  );

  const submitReasonableAdjustment = useCallback(
    (category: string, notes: string) => {
      const timestamp = formatAedtTimestamp();
      setState((prev) => {
        const activeStudent = resolveActiveStudent(prev);
        return {
          ...prev,
          reasonableAdjustments: [
            {
              id: `RA-${Date.now()}`,
              studentId: activeStudent.id,
              studentName: activeStudent.name,
              category: category.trim(),
              notes: notes.trim(),
              status: 'Active',
              createdAt: timestamp,
            },
            ...prev.reasonableAdjustments,
          ],
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: activeStudent.name,
              role: 'Student',
              action: 'Reasonable Adjustment Requested',
              detail: `${activeStudent.name} requested reasonable adjustment: ${category.trim()}.`,
            },
            ...prev.auditTrail,
          ],
        };
      });
    },
    [],
  );

  const submitRplRequest = useCallback(
    (input: {
      requestType: 'Credit Transfer' | 'RPL';
      unitCode: string;
      evidenceRef: string;
      notes: string;
    }) => {
      const timestamp = formatAedtTimestamp();
      setState((prev) => {
        const activeStudent = resolveActiveStudent(prev);
        return {
          ...prev,
          rplRequests: [
            {
              id: `RPL-${Date.now()}`,
              studentId: activeStudent.id,
              studentName: activeStudent.name,
              requestType: input.requestType,
              unitCode: input.unitCode,
              evidenceRef: input.evidenceRef.trim(),
              notes: input.notes.trim(),
              status: 'Pending',
              createdAt: timestamp,
            },
            ...prev.rplRequests,
          ],
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: activeStudent.name,
              role: 'Student',
              action: `${input.requestType} Application Submitted`,
              detail: `${activeStudent.name} submitted ${input.requestType} for ${input.unitCode} (${input.evidenceRef.trim()}).`,
            },
            ...prev.auditTrail,
          ],
        };
      });
    },
    [],
  );

  const reviewRplRequest = useCallback(
    (id: string, status: 'Approved' | 'Declined') => {
      const timestamp = formatAedtTimestamp();
      setState((prev) => {
        const target = prev.rplRequests.find((r) => r.id === id);
        if (!target) return prev;
        const reviewer =
          prev.sessionUser?.role === 'rto-admin'
            ? prev.sessionUser.name
            : 'Priya Nair';
        return {
          ...prev,
          rplRequests: prev.rplRequests.map((r) =>
            r.id === id
              ? { ...r, status, reviewedBy: reviewer, reviewedAt: timestamp }
              : r,
          ),
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: reviewer,
              role: 'Partner RTO Compliance',
              action: `${target.requestType} ${status}`,
              detail: `${status} ${target.requestType} for ${target.studentName} (${target.unitCode}).`,
            },
            ...prev.auditTrail,
          ],
        };
      });
    },
    [],
  );

  const submitComplaintAppeal = useCallback(
    (input: {
      category: 'Assessment Appeal' | 'Service Complaint';
      subject: string;
      details: string;
    }) => {
      const timestamp = formatAedtTimestamp();
      setState((prev) => {
        const activeStudent = resolveActiveStudent(prev);
        return {
          ...prev,
          complaintsAppeals: [
            {
              id: `CMP-${Date.now()}`,
              studentId: activeStudent.id,
              studentName: activeStudent.name,
              category: input.category,
              subject: input.subject.trim(),
              details: input.details.trim(),
              status: 'Open',
              slaDaysRemaining: 10,
              createdAt: timestamp,
            },
            ...prev.complaintsAppeals,
          ],
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: activeStudent.name,
              role: 'Student',
              action: `${input.category} Lodged`,
              detail: `${activeStudent.name} lodged ${input.category}: ${input.subject.trim()}.`,
            },
            ...prev.auditTrail,
          ],
        };
      });
    },
    [],
  );

  const updateComplaintAppealStatus = useCallback(
    (id: string, status: 'Acknowledged' | 'Resolved') => {
      const timestamp = formatAedtTimestamp();
      setState((prev) => {
        const target = prev.complaintsAppeals.find((c) => c.id === id);
        if (!target) return prev;
        const reviewer =
          prev.sessionUser?.role === 'rto-admin'
            ? prev.sessionUser.name
            : 'Priya Nair';
        return {
          ...prev,
          complaintsAppeals: prev.complaintsAppeals.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status,
                  slaDaysRemaining: status === 'Resolved' ? 0 : c.slaDaysRemaining,
                  updatedAt: timestamp,
                }
              : c,
          ),
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp,
              actor: reviewer,
              role: 'Partner RTO Compliance',
              action: `${target.category} ${status}`,
              detail: `Marked ${target.category} (${target.subject}) for ${target.studentName} as ${status}.`,
            },
            ...prev.auditTrail,
          ],
        };
      });
    },
    [],
  );

  return (
    <AppStateContext.Provider
      value={{
        state,
        setActiveView,
        loginAsDemoRole,
        loginWithForm,
        resetDemoData,
        enrolStudent,
        submitEnquiry,
        setStudentPortalTab,
        openStudentCoursework,
        startResubmission,
        openCurriculumSection,
        openAssessments,
        setAssessmentTab,
        answerSectionMcq,
        submitSectionFlag,
        markSectionCompleteAndAdvance,
        unlockAssessmentsDemo,
        prefillFullPortfolioDemo,
        tickStudentTimer,
        sendMessage,
        submitReasonableAdjustment,
        submitRplRequest,
        reviewRplRequest,
        submitComplaintAppeal,
        updateComplaintAppealStatus,
        updateAt1Answer,
        setEventTag,
        setEventNote,
        setScratchpadNotes,
        recordLogInspection,
        recordFilterUse,
        recordSearchQuery,
        recordReferenceTabOpen,
        recordDatasetExported,
        updateTriageField,
        recordReportExported,
        setVerificationMode,
        attachSimulatedWalkthrough,
        attachCustomWalkthrough,
        setBookedCallSlot,
        updateVerificationPrompt,
        setAuthenticityDeclared,
        submitPortfolio,
        selectSubmission,
        setHumanCriterionJudgment,
        setAssessorFeedback,
        signOffSubmission,
        issueCertificate,
        recordStarsSync,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}

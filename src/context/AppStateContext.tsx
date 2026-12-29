import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createInitialState, DEMO_USERS } from '../data/initialState';
import {
  SAMPLE_AT1_ANSWERS,
  SAMPLE_AT3_REPORT,
  SIMULATED_WALKTHROUGH_TRANSCRIPT,
} from '../data/siemLogs';
import { ICTCYS407_LESSONS } from '../data/vetData';
import type {
  AppState,
  AssessmentTaskTab,
  AssessorCriterionKey,
  CriterionJudgment,
  EnquiryRecord,
  FlagStatus,
  StructuredTriageReport,
  StudentRosterRecord,
  StudentSectionId,
  SubmissionRecord,
  ViewId,
  WalkthroughAttachment,
  WrittenQuestion,
} from '../types';
import { analyseSubmission } from '../utils/markingAssistant';

const STORAGE_KEY = 'lean_education_demo_state_v2';

function formatAestTimestamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())} AEST`;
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
  courseCode: 'ICT50220' | 'ICTSS00160';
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
  // Storefront actions
  enrolStudent: (input: EnrolStudentInput) => StudentRosterRecord;
  submitEnquiry: (input: SubmitEnquiryInput) => EnquiryRecord;
  // Student curriculum & assessment actions
  setStudentSection: (section: StudentSectionId) => void;
  setAssessmentTab: (tab: AssessmentTaskTab) => void;
  answerLessonCheck: (checkId: string, optionIndex: number) => void;
  unlockAssessmentDemo: () => void;
  prefillAssessmentDemo: () => void;
  tickStudentTimer: () => void;
  updateAt1Answer: (
    qId: WrittenQuestion['id'],
    text: string,
    meta?: { pastedChars?: number; typedDelta?: number },
  ) => void;
  loadSampleAt1Answers: () => void;
  setLogFlag: (logId: string, flag: FlagStatus) => void;
  recordLogInspection: (logId: string) => void;
  recordFilterUse: (filterTag: string) => void;
  recordSearchQuery: (query: string) => void;
  markChangeRegisterChecked: () => void;
  updateTriageField: (
    field: keyof StructuredTriageReport,
    nextText: string,
    meta?: { pastedChars?: number; typedDelta?: number },
  ) => void;
  loadSampleTriageResponse: () => void;
  setVerificationMode: (mode: 'walkthrough' | 'live_call') => void;
  attachSimulatedWalkthrough: () => void;
  attachCustomWalkthrough: (fileName: string) => void;
  setBookedCallSlot: (slot: string) => void;
  setAuthenticityDeclared: (declared: boolean) => void;
  submitLabAssessment: () => SubmissionRecord;
  // Trainer actions
  selectSubmission: (submissionId: string) => void;
  setHumanCriterionJudgment: (
    submissionId: string,
    criterion: AssessorCriterionKey,
    judgment: CriterionJudgment,
  ) => void;
  setAssessorFeedback: (submissionId: string, feedback: string) => void;
  signOffSubmission: (submissionId: string) => SubmissionRecord | null;
  // RTO Admin actions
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
      // Ignore storage quota errors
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
      setState((prev) => ({
        ...prev,
        sessionUser: {
          ...DEMO_USERS.student,
          email: email.trim() || DEMO_USERS.student.email,
        },
        activeView: 'student',
      }));
    }
  }, []);

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage cleanup errors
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
            : 'Cyber Security for Advanced Roles (Skill Set)',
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
            timestamp: formatAestTimestamp(now),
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
      createdAt: formatAestTimestamp(now),
    };
    setState((prev) => ({
      ...prev,
      enquiries: [record, ...prev.enquiries],
      auditTrail: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: formatAestTimestamp(now),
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

  const setStudentSection = useCallback((section: StudentSectionId) => {
    setState((prev) => {
      if (section === 'assessment' && !prev.studentWorkspace.assessmentUnlocked) {
        return prev;
      }
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          activeSection: section,
        },
      };
    });
  }, []);

  const setAssessmentTab = useCallback((tab: AssessmentTaskTab) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        activeAssessmentTab: tab,
      },
    }));
  }, []);

  const answerLessonCheck = useCallback(
    (checkId: string, optionIndex: number) => {
      setState((prev) => {
        const nextAnswers = {
          ...prev.studentWorkspace.lessonCheckAnswers,
          [checkId]: optionIndex,
        };
        const allLessonsPassed = ICTCYS407_LESSONS.every(
          (lesson) => nextAnswers[lesson.check.id] === lesson.check.correctIndex,
        );
        return {
          ...prev,
          studentWorkspace: {
            ...prev.studentWorkspace,
            lessonCheckAnswers: nextAnswers,
            assessmentUnlocked:
              prev.studentWorkspace.assessmentUnlocked || allLessonsPassed,
            telemetry: {
              ...prev.studentWorkspace.telemetry,
              learningSeconds: Math.max(
                prev.studentWorkspace.telemetry.learningSeconds,
                allLessonsPassed ? 9600 : prev.studentWorkspace.telemetry.learningSeconds,
              ),
            },
          },
        };
      });
    },
    [],
  );

  const unlockAssessmentDemo = useCallback(() => {
    setState((prev) => {
      const solvedChecks: Record<string, number> = {};
      for (const lesson of ICTCYS407_LESSONS) {
        solvedChecks[lesson.check.id] = lesson.check.correctIndex;
      }
      return {
        ...prev,
        activeView: 'student',
        studentWorkspace: {
          ...prev.studentWorkspace,
          lessonCheckAnswers: solvedChecks,
          assessmentUnlocked: true,
          activeSection: 'assessment',
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            learningSeconds: Math.max(
              prev.studentWorkspace.telemetry.learningSeconds,
              9600,
            ),
          },
        },
      };
    });
  }, []);

  const prefillAssessmentDemo = useCallback(() => {
    const timestamp = formatAestTimestamp();
    setState((prev) => {
      const solvedChecks: Record<string, number> = {};
      for (const lesson of ICTCYS407_LESSONS) {
        solvedChecks[lesson.check.id] = lesson.check.correctIndex;
      }
      return {
        ...prev,
        activeView: 'student',
        studentWorkspace: {
          ...prev.studentWorkspace,
          lessonCheckAnswers: solvedChecks,
          assessmentUnlocked: true,
          activeSection: 'assessment',
          activeAssessmentTab: 'at3',
          at1Answers: { ...SAMPLE_AT1_ANSWERS },
          flaggedLogs: {
            'EVT-006': 'threat',
            'EVT-014': 'threat',
            'EVT-021': 'threat',
            'EVT-010': 'benign',
            'EVT-024': 'benign',
            'EVT-001': 'benign',
          },
          triageReport: { ...SAMPLE_AT3_REPORT },
          verificationMode: 'walkthrough',
          walkthrough: {
            fileName: 'walkthrough_ictcys407_triage.mp4',
            durationLabel: '1:02',
            attachedAt: timestamp,
            isSimulated: true,
            transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
          },
          authenticityDeclared: true,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            learningSeconds: Math.max(
              prev.studentWorkspace.telemetry.learningSeconds,
              10800,
            ),
            labSeconds: Math.max(prev.studentWorkspace.telemetry.labSeconds, 2100),
            filtersUsed: ['source:nginx-waf', 'source:api-gw'],
            inspectedLogIds: ['EVT-006', 'EVT-010', 'EVT-014', 'EVT-021'],
            checkedChangeRegister: true,
            typedChars: 2400,
          },
        },
      };
    });
  }, []);

  const tickStudentTimer = useCallback(() => {
    setState((prev) => {
      if (prev.activeView !== 'student') return prev;
      const inAssessment = prev.studentWorkspace.activeSection === 'assessment';
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            learningSeconds:
              prev.studentWorkspace.telemetry.learningSeconds +
              (inAssessment ? 0 : 1),
            labSeconds:
              prev.studentWorkspace.telemetry.labSeconds +
              (inAssessment ? 1 : 0),
          },
        },
      };
    });
  }, []);

  const updateAt1Answer = useCallback(
    (
      qId: WrittenQuestion['id'],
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
            at1Answers: {
              ...prev.studentWorkspace.at1Answers,
              [qId]: text,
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

  const loadSampleAt1Answers = useCallback(() => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        at1Answers: { ...SAMPLE_AT1_ANSWERS },
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          typedChars: Math.max(prev.studentWorkspace.telemetry.typedChars, 950),
        },
      },
    }));
  }, []);

  const setLogFlag = useCallback((logId: string, flag: FlagStatus) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        flaggedLogs: {
          ...prev.studentWorkspace.flaggedLogs,
          [logId]: flag,
        },
      },
    }));
  }, []);

  const recordLogInspection = useCallback((logId: string) => {
    setState((prev) => {
      const existing = prev.studentWorkspace.telemetry.inspectedLogIds;
      if (existing.includes(logId)) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            inspectedLogIds: [...existing, logId],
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
            searchQueries: [...existing.slice(-7), trimmed],
          },
        },
      };
    });
  }, []);

  const markChangeRegisterChecked = useCallback(() => {
    setState((prev) => {
      if (prev.studentWorkspace.telemetry.checkedChangeRegister) return prev;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            checkedChangeRegister: true,
          },
        },
      };
    });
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

  const loadSampleTriageResponse = useCallback(() => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        triageReport: { ...SAMPLE_AT3_REPORT },
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          typedChars: Math.max(
            prev.studentWorkspace.telemetry.typedChars,
            1800,
          ),
          labSeconds: Math.max(prev.studentWorkspace.telemetry.labSeconds, 1600),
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
    const attachment: WalkthroughAttachment = {
      fileName: 'walkthrough_ictcys407_triage.mp4',
      durationLabel: '1:02',
      attachedAt: formatAestTimestamp(),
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
      durationLabel: '1:05',
      attachedAt: formatAestTimestamp(),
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

  const setAuthenticityDeclared = useCallback((declared: boolean) => {
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        authenticityDeclared: declared,
      },
    }));
  }, []);

  const submitLabAssessment = useCallback((): SubmissionRecord => {
    const now = new Date();
    const timestamp = formatAestTimestamp(now);
    const id = `SUB-${now.getFullYear()}-${String(now.getTime()).slice(-4)}`;
    const current = stateRef.current;
    const ws = current.studentWorkspace;
    const existingAttempts = current.submissions.filter(
      (s) => s.studentId === 'stu-lachlan',
    ).length;
    const lessonsCompletedCount = ICTCYS407_LESSONS.filter(
      (l) => ws.lessonCheckAnswers[l.check.id] === l.check.correctIndex,
    ).length;
    const learningMinutes = Math.max(
      160,
      Math.round(ws.telemetry.learningSeconds / 60),
    );

    const submission: SubmissionRecord = {
      id,
      studentId: 'stu-lachlan',
      studentName: 'Lachlan Reid',
      studentEmail: 'lachlan.reid@leaned-demo.au',
      courseCode: 'ICT50220',
      unitCode: 'ICTCYS407',
      submittedAt: timestamp,
      attemptNumber: existingAttempts + 1,
      isNewLiveSubmission: true,
      learningComplete: ws.assessmentUnlocked,
      lessonsCompletedCount: Math.max(lessonsCompletedCount, ws.assessmentUnlocked ? 5 : 0),
      learningMinutes,
      at1Answers: { ...ws.at1Answers },
      flaggedLogs: { ...ws.flaggedLogs },
      triageReport: { ...ws.triageReport },
      verification:
        ws.verificationMode === 'live_call'
          ? {
              mode: 'live_call',
              bookedCallSlot: ws.bookedCallSlot,
            }
          : {
              mode: 'walkthrough',
              walkthrough: ws.walkthrough ?? {
                fileName: 'walkthrough_ictcys407_triage.mp4',
                durationLabel: '1:02',
                attachedAt: timestamp,
                isSimulated: true,
                transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
              },
            },
      authenticityDeclared: ws.authenticityDeclared,
      telemetry: {
        ...ws.telemetry,
        labSeconds: Math.max(ws.telemetry.labSeconds, 900),
      },
      status: 'pending_review',
      humanJudgments: {
        element1: 'pending',
        element2: 'pending',
        element3: 'pending',
      },
      assessorFeedback: '',
    };

    setState((prev) => {
      const updatedRoster = prev.roster.map((student) =>
        student.id === 'stu-lachlan'
          ? {
              ...student,
              learningHoursLogged: Number(
                (student.learningHoursLogged + learningMinutes / 60).toFixed(1),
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
            actor: 'Lachlan Reid',
            role: 'Student',
            action: 'ICTCYS407 Assessment Submitted (AT1, AT2, AT3)',
            detail: `Submitted attempt #${submission.attemptNumber} with AT1 written answers, AT2 raw SIEM triage, and AT3 structured report.`,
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
      const { element1, element2, element3 } = target.humanJudgments;
      if (
        element1 === 'pending' ||
        element2 === 'pending' ||
        element3 === 'pending'
      ) {
        return null;
      }

      const now = new Date();
      const timestamp = formatAestTimestamp(now);
      const allSatisfactory =
        element1 === 'satisfactory' &&
        element2 === 'satisfactory' &&
        element3 === 'satisfactory';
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
              detail: `Marked ${target.studentName} (${target.unitCode}) as ${allSatisfactory ? 'Satisfactory' : 'Not Yet Satisfactory'}${overrodeAssistDraft ? ' (overrode draft)' : ''}.`,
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
      const timestamp = formatAestTimestamp(now);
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
    const timestamp = formatAestTimestamp();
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
        setStudentSection,
        setAssessmentTab,
        answerLessonCheck,
        unlockAssessmentDemo,
        prefillAssessmentDemo,
        tickStudentTimer,
        updateAt1Answer,
        loadSampleAt1Answers,
        setLogFlag,
        recordLogInspection,
        recordFilterUse,
        recordSearchQuery,
        markChangeRegisterChecked,
        updateTriageField,
        loadSampleTriageResponse,
        setVerificationMode,
        attachSimulatedWalkthrough,
        attachCustomWalkthrough,
        setBookedCallSlot,
        setAuthenticityDeclared,
        submitLabAssessment,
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

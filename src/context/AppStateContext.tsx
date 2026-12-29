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
  SAMPLE_STUDENT_TRIAGE_REPORT,
  SIMULATED_WALKTHROUGH_TRANSCRIPT,
} from '../data/siemLogs';
import { KNOWLEDGE_CHECK_QUESTIONS, LEARNING_SECTIONS } from '../data/vetData';
import type {
  AppState,
  AssessorCriterionKey,
  CriterionJudgment,
  EnquiryRecord,
  FlagStatus,
  StudentRosterRecord,
  SubmissionRecord,
  ViewId,
  WalkthroughAttachment,
} from '../types';
import { analyseSubmission } from '../utils/markingAssistant';

const STORAGE_KEY = 'lean_education_demo_state_v1';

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
  logout: () => void;
  dismissStagingBanner: () => void;
  resetDemoData: () => void;
  // Storefront actions
  enrolStudent: (input: EnrolStudentInput) => StudentRosterRecord;
  submitEnquiry: (input: SubmitEnquiryInput) => EnquiryRecord;
  // Student workspace actions
  setStudentStep: (step: 1 | 2) => void;
  markSectionRead: (sectionId: string) => void;
  answerKnowledgeCheck: (questionId: string, optionIndex: number) => void;
  quickCompleteLearning: () => void;
  tickStudentTimer: () => void;
  setLogFlag: (logId: string, flag: FlagStatus) => void;
  recordLogInspection: (logId: string) => void;
  recordFilterUse: (filterTag: string) => void;
  recordSearchQuery: (query: string) => void;
  updateTriageReport: (
    nextText: string,
    meta?: { pastedChars?: number; typedDelta?: number },
  ) => void;
  loadSampleTriageResponse: () => void;
  attachSimulatedWalkthrough: () => void;
  attachCustomWalkthrough: (fileName: string) => void;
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
      // Ignore quota errors in restricted storage contexts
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

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, sessionUser: null }));
  }, []);

  const dismissStagingBanner = useCallback(() => {
    setState((prev) => ({ ...prev, stagingBannerDismissed: true }));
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
            detail: `Enrolled in ${newRecord.courseCode} (${newRecord.enrolmentType}, USI ${newRecord.usi} verified). Schedule: ${newRecord.paymentScheduleLabel}.`,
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
          role: 'Prospective Enquirer',
          action: 'Course Guide Requested',
          detail: `Requested ${input.courseInterest} syllabus guide (${input.enrolmentMode}).`,
        },
        ...prev.auditTrail,
      ],
    }));
    return record;
  }, []);

  const setStudentStep = useCallback((step: 1 | 2) => {
    setState((prev) => {
      if (step === 2 && !prev.studentWorkspace.learningCompleted) {
        return prev;
      }
      return {
        ...prev,
        studentWorkspace: { ...prev.studentWorkspace, activeStep: step },
      };
    });
  }, []);

  const markSectionRead = useCallback((sectionId: string) => {
    setState((prev) => {
      const existing = prev.studentWorkspace.completedSectionIds;
      if (existing.includes(sectionId)) return prev;
      const nextSections = [...existing, sectionId];
      const allQuizCorrect = KNOWLEDGE_CHECK_QUESTIONS.every(
        (q) => prev.studentWorkspace.quizAnswers[q.id] === q.correctIndex,
      );
      const learningCompleted =
        prev.studentWorkspace.learningCompleted ||
        (allQuizCorrect && nextSections.length >= LEARNING_SECTIONS.length);

      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          completedSectionIds: nextSections,
          learningCompleted,
        },
      };
    });
  }, []);

  const answerKnowledgeCheck = useCallback(
    (questionId: string, optionIndex: number) => {
      setState((prev) => {
        const nextAnswers = {
          ...prev.studentWorkspace.quizAnswers,
          [questionId]: optionIndex,
        };
        const allQuizCorrect = KNOWLEDGE_CHECK_QUESTIONS.every(
          (q) => nextAnswers[q.id] === q.correctIndex,
        );
        const nextSections = allQuizCorrect
          ? LEARNING_SECTIONS.map((s) => s.id)
          : prev.studentWorkspace.completedSectionIds;

        const learningCompleted =
          prev.studentWorkspace.learningCompleted || allQuizCorrect;

        return {
          ...prev,
          studentWorkspace: {
            ...prev.studentWorkspace,
            quizAnswers: nextAnswers,
            completedSectionIds: nextSections,
            learningCompleted,
            telemetry: {
              ...prev.studentWorkspace.telemetry,
              learningSeconds: Math.max(
                prev.studentWorkspace.telemetry.learningSeconds,
                learningCompleted ? 2520 : prev.studentWorkspace.telemetry.learningSeconds,
              ),
            },
          },
        };
      });
    },
    [],
  );

  const quickCompleteLearning = useCallback(() => {
    setState((prev) => {
      const solvedAnswers: Record<string, number> = {};
      for (const q of KNOWLEDGE_CHECK_QUESTIONS) {
        solvedAnswers[q.id] = q.correctIndex;
      }
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          completedSectionIds: LEARNING_SECTIONS.map((s) => s.id),
          quizAnswers: solvedAnswers,
          learningCompleted: true,
          activeStep: 2,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            learningSeconds: Math.max(
              prev.studentWorkspace.telemetry.learningSeconds,
              2520,
            ),
          },
        },
      };
    });
  }, []);

  const tickStudentTimer = useCallback(() => {
    setState((prev) => {
      if (prev.activeView !== 'student') return prev;
      const isStep1 = prev.studentWorkspace.activeStep === 1;
      return {
        ...prev,
        studentWorkspace: {
          ...prev.studentWorkspace,
          telemetry: {
            ...prev.studentWorkspace.telemetry,
            learningSeconds:
              prev.studentWorkspace.telemetry.learningSeconds +
              (isStep1 ? 1 : 0),
            labSeconds:
              prev.studentWorkspace.telemetry.labSeconds + (isStep1 ? 0 : 1),
          },
        },
      };
    });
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

  const updateTriageReport = useCallback(
    (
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
            triageReport: nextText,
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
        triageReport: SAMPLE_STUDENT_TRIAGE_REPORT,
        telemetry: {
          ...prev.studentWorkspace.telemetry,
          typedChars: Math.max(
            prev.studentWorkspace.telemetry.typedChars,
            SAMPLE_STUDENT_TRIAGE_REPORT.length,
          ),
          labSeconds: Math.max(prev.studentWorkspace.telemetry.labSeconds, 1380),
        },
      },
    }));
  }, []);

  const attachSimulatedWalkthrough = useCallback(() => {
    const attachment: WalkthroughAttachment = {
      fileName: 'walkthrough_ictcys407_triage.mp4',
      durationLabel: '0:58',
      attachedAt: formatAestTimestamp(),
      isSimulated: true,
      transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
    };
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        walkthrough: attachment,
      },
    }));
  }, []);

  const attachCustomWalkthrough = useCallback((fileName: string) => {
    const attachment: WalkthroughAttachment = {
      fileName,
      durationLabel: '0:58',
      attachedAt: formatAestTimestamp(),
      isSimulated: false,
      transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
    };
    setState((prev) => ({
      ...prev,
      studentWorkspace: {
        ...prev.studentWorkspace,
        walkthrough: attachment,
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
    const learningMinutes = Math.max(
      42,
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
      learningComplete: ws.learningCompleted,
      learningMinutes,
      flaggedLogs: { ...ws.flaggedLogs },
      triageReport: ws.triageReport,
      walkthrough: ws.walkthrough ?? {
        fileName: 'walkthrough_ictcys407_triage.mp4',
        durationLabel: '0:58',
        attachedAt: timestamp,
        isSimulated: true,
        transcript: SIMULATED_WALKTHROUGH_TRANSCRIPT,
      },
      authenticityDeclared: ws.authenticityDeclared,
      telemetry: {
        ...ws.telemetry,
        labSeconds: Math.max(ws.telemetry.labSeconds, 600),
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
            action: 'ICTCYS407 Lab Assessment Submitted',
            detail: `Submitted attempt #${submission.attemptNumber} with ${Object.values(submission.flaggedLogs).filter((v) => v === 'threat').length} flagged threats and signed authenticity declaration.`,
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
              detail: `Marked ${target.studentName} (${target.unitCode}) as ${allSatisfactory ? 'Satisfactory' : 'Not Yet Satisfactory'}${overrodeAssistDraft ? ' — overrode draft assist recommendation' : ' — aligned with draft assist'}.`,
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
            detail: `Issued ${issuedStudent.certNumber} for ${issuedStudent.name} (${issuedStudent.courseCode}) under Compliance Standards Clause 9.`,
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
          detail: `Validated ${prev.roster.length} active enrolment records and AVETMISS/STARS fields with 0 schema errors.`,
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
        logout,
        dismissStagingBanner,
        resetDemoData,
        enrolStudent,
        submitEnquiry,
        setStudentStep,
        markSectionRead,
        answerKnowledgeCheck,
        quickCompleteLearning,
        tickStudentTimer,
        setLogFlag,
        recordLogInspection,
        recordFilterUse,
        recordSearchQuery,
        updateTriageReport,
        loadSampleTriageResponse,
        attachSimulatedWalkthrough,
        attachCustomWalkthrough,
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

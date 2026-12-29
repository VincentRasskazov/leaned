import { RAW_SIEM_EVENTS } from '../data/siemLogs';
import { AT1_WRITTEN_QUESTIONS } from '../data/vetData';
import type {
  AssessorReviewAnalysis,
  CriterionEvaluation,
  IntegritySignal,
  SubmissionRecord,
} from '../types';

function extractMatchingSnippet(text: string, regex: RegExp): string | null {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    if (regex.test(line)) {
      return line.length > 155 ? `${line.slice(0, 152)}...` : line;
    }
  }
  return null;
}

export function analyseSubmission(
  submission: SubmissionRecord,
): AssessorReviewAnalysis {
  const combinedReport = [
    submission.triageReport.executiveSummary,
    submission.triageReport.threatFindings,
    submission.triageReport.containmentRemediation,
    submission.triageReport.stakeholderDistribution,
  ]
    .join('\n')
    .trim();
  const reportLower = combinedReport.toLowerCase();

  // 1. Evaluate AT1 Written Knowledge Questions (4 questions)
  const at1Gaps: string[] = [];
  let at1PassedCount = 0;

  for (const q of AT1_WRITTEN_QUESTIONS) {
    const answer = (submission.at1Answers[q.id] ?? '').trim();
    const matchedConcepts = q.expectedConcepts.filter((rx) => rx.test(answer));
    if (answer.length >= 60 && matchedConcepts.length >= 2) {
      at1PassedCount += 1;
    } else if (answer.length < 30) {
      at1Gaps.push(`AT1 ${q.label} is blank or too brief (${answer.length} chars).`);
    } else {
      at1Gaps.push(
        `AT1 ${q.label} needs clearer coverage of ${q.conceptSummary}.`,
      );
    }
  }

  // 2. Evaluate AT2 Raw SIEM Triage by threat group (SQLi, SSH brute force, Leaked token)
  const flaggedAsThreat = Object.entries(submission.flaggedLogs)
    .filter(([, status]) => status === 'threat')
    .map(([id]) => id);
  const flaggedAsBenign = Object.entries(submission.flaggedLogs)
    .filter(([, status]) => status === 'benign')
    .map(([id]) => id);

  const threatGroups: Array<{
    key: 'sqli' | 'ssh_bruteforce' | 'leaked_token';
    label: string;
    anchorIds: string[];
  }> = [
    {
      key: 'sqli',
      label: 'SQL Injection on /api/v1/login (EVT-004/006, 192.168.1.104)',
      anchorIds: ['EVT-004', 'EVT-006'],
    },
    {
      key: 'ssh_bruteforce',
      label: 'SSH Brute Force on bastion-ssh-01 (EVT-012–014, 203.0.113.88)',
      anchorIds: ['EVT-012', 'EVT-013', 'EVT-014'],
    },
    {
      key: 'leaked_token',
      label: 'Leaked Service Token Bulk Export (EVT-020–022, 198.51.100.5)',
      anchorIds: ['EVT-020', 'EVT-021', 'EVT-022'],
    },
  ];

  const foundGroups = threatGroups.filter((g) =>
    g.anchorIds.some((id) => flaggedAsThreat.includes(id)),
  );
  const missedThreats = threatGroups
    .filter((g) => !g.anchorIds.some((id) => flaggedAsThreat.includes(id)))
    .map((g) => g.label);

  const falsePositivesMisflagged = flaggedAsThreat
    .filter((id) => {
      const row = RAW_SIEM_EVENTS.find((e) => e.id === id);
      return !row || row.groundTruth !== 'threat';
    })
    .map((id) => {
      const row = RAW_SIEM_EVENTS.find((e) => e.id === id);
      if (!row) return id;
      const ticketNote = row.relatedChangeTicket
        ? ` [${row.relatedChangeTicket}]`
        : '';
      return `${row.id} (${row.srcIp}${ticketNote} — ${row.excerpt})`;
    });

  const misflaggedChg4192 = flaggedAsThreat.some(
    (id) => id === 'EVT-010' || id === 'EVT-024',
  );
  const verifiedChg4192InReportOrFlag =
    !misflaggedChg4192 &&
    (flaggedAsBenign.includes('EVT-010') ||
      flaggedAsBenign.includes('EVT-024') ||
      /chg-4192|10\.0\.0\.250|nessus/i.test(combinedReport));

  // 3. Deterministic Integrity & Telemetry Signals
  const integritySignals: IntegritySignal[] = [];

  const inspectedCount = submission.telemetry.inspectedLogIds.length;
  const filterCount = submission.telemetry.filtersUsed.length;
  const checkedChangeReg = submission.telemetry.checkedChangeRegister;

  if (inspectedCount >= 3 && (filterCount >= 1 || checkedChangeReg)) {
    integritySignals.push({
      label: 'SIEM investigation telemetry',
      status: 'pass',
      detail: `Opened ${inspectedCount} raw payload(s), used ${filterCount} filter(s), Change Register ${checkedChangeReg ? 'checked' : 'not opened'}.`,
    });
  } else {
    integritySignals.push({
      label: 'SIEM investigation telemetry',
      status: 'warn',
      detail: `Low interactive investigation activity (${inspectedCount} payloads opened, Change Register ${checkedChangeReg ? 'checked' : 'not checked'}).`,
    });
  }

  const totalChars =
    combinedReport.length +
    Object.values(submission.at1Answers).join('').trim().length;
  const pastedLargeBlock =
    submission.telemetry.largestPasteChars >= 240 &&
    submission.telemetry.typedChars < 60;

  if (combinedReport.length < 140) {
    integritySignals.push({
      label: 'Written depth & authorship',
      status: 'fail',
      detail: `AT3 triage report is unusually short (${combinedReport.length} chars) for a Diploma-level incident report.`,
    });
  } else if (pastedLargeBlock) {
    integritySignals.push({
      label: 'Large paste detected',
      status: 'warn',
      detail: `Single paste of ${submission.telemetry.largestPasteChars} chars with minimal manual editing (${submission.telemetry.typedChars} typed chars). Verify in walkthrough or live call.`,
    });
  } else {
    integritySignals.push({
      label: 'Written depth & authorship',
      status: 'pass',
      detail: `Substantive AT1 + AT3 evidence (${totalChars} total chars) with signed authenticity declaration.`,
    });
  }

  if (submission.verification.mode === 'live_call') {
    integritySignals.push({
      label: 'Identity & oral verification',
      status: submission.verification.bookedCallSlot ? 'pass' : 'warn',
      detail: submission.verification.bookedCallSlot
        ? `10-minute live assessor verification call booked: ${submission.verification.bookedCallSlot}.`
        : 'Live verification call selected without a confirmed booking slot.',
    });
  } else {
    const transcript = (submission.verification.walkthrough?.transcript ?? [])
      .map((l) => l.text)
      .join(' ');
    const keyIps = ['192.168.1.104', '203.0.113.88', '198.51.100.5'];
    const ipsInReport = keyIps.filter((ip) => combinedReport.includes(ip));
    const alignedIps = ipsInReport.filter((ip) => transcript.includes(ip));

    if (alignedIps.length >= 2 && submission.authenticityDeclared) {
      integritySignals.push({
        label: 'Walkthrough & report alignment',
        status: 'pass',
        detail: `60s walkthrough matches written report across ${alignedIps.length}/3 confirmed threat source IPs (${alignedIps.join(', ')}).`,
      });
    } else if (ipsInReport.length === 0) {
      integritySignals.push({
        label: 'Walkthrough & report alignment',
        status: 'fail',
        detail:
          'Written report does not cite any of the three confirmed threat IPs (192.168.1.104, 203.0.113.88, 198.51.100.5).',
      });
    } else {
      integritySignals.push({
        label: 'Walkthrough & report alignment',
        status: 'warn',
        detail: `Partial IP alignment (${ipsInReport.length}/3 threat IPs referenced). Review walkthrough before sign-off.`,
      });
    }
  }

  const hasFailSignal = integritySignals.some((s) => s.status === 'fail');
  const hasWarnSignal = integritySignals.some((s) => s.status === 'warn');
  const integrityStatus: AssessorReviewAnalysis['integrityStatus'] =
    hasFailSignal ? 'Flagged' : hasWarnSignal ? 'Review Advised' : 'Verified';

  // 4. Map evidence across all 3 ICTCYS407 Elements
  // Element 1: Gather threat data (PC 1.1 – 1.4)
  const e1Snippets: string[] = [
    `Curriculum completion: ${submission.lessonsCompletedCount}/5 lessons (${submission.learningMinutes} mins logged).`,
    `AT1 Written Knowledge: ${at1PassedCount}/${AT1_WRITTEN_QUESTIONS.length} questions met expected concepts.`,
  ];
  const e1Gaps: string[] = [];

  if (!submission.learningComplete) {
    e1Gaps.push('Pre-assessment curriculum was not completed.');
  }
  if (at1PassedCount < AT1_WRITTEN_QUESTIONS.length) {
    e1Gaps.push(...at1Gaps.slice(0, 2));
  }
  const sourcesMentioned =
    /nginx|waf|bastion|sshd|api-gw|edge-fw|dns|firewall|log/i.test(
      combinedReport,
    );
  if (!sourcesMentioned) {
    e1Gaps.push(
      'AT3 Executive Summary does not identify the telemetry sources collected (PC 1.2, 1.4).',
    );
  } else {
    const scopeLine = extractMatchingSnippet(
      submission.triageReport.executiveSummary || combinedReport,
      /nginx|waf|bastion|api-gw|edge-fw|harbourline|ap-southeast-2/i,
    );
    if (scopeLine) e1Snippets.push(`AT3 scope: "${scopeLine}"`);
  }

  const element1Eval: CriterionEvaluation = {
    key: 'element1',
    title: 'Element 1: Gather threat data',
    pcCodes: 'PC 1.1, 1.2, 1.3, 1.4',
    status:
      e1Gaps.length === 0
        ? 'met'
        : at1PassedCount >= 2 || sourcesMentioned
          ? 'partial'
          : 'gap',
    evidenceSnippets: e1Snippets,
    gaps: e1Gaps,
  };

  // Element 2: Analyse threat data (PC 2.1 – 2.4)
  const e2Snippets: string[] = [
    `AT2 raw SIEM triage: ${foundGroups.length}/3 true threat groups identified; ${falsePositivesMisflagged.length} benign/false-positive event(s) misflagged.`,
  ];
  const e2Gaps: string[] = [];

  if (verifiedChg4192InReportOrFlag) {
    e2Snippets.push(
      'Correctly verified 10.0.0.250 (EVT-010/024) as authorised CHG-4192 scanning rather than a breach.',
    );
  } else {
    e2Gaps.push(
      'Did not verify internal scanner 10.0.0.250 against Change Ticket CHG-4192 (PC 2.3 false-positive check).',
    );
  }

  if (missedThreats.length > 0) {
    e2Gaps.push(`Missed threat group(s) in AT2 SIEM: ${missedThreats.join('; ')}.`);
  }
  if (falsePositivesMisflagged.length > 0) {
    e2Gaps.push(
      `Misclassified benign/false-positive log(s) as threats: ${falsePositivesMisflagged.join('; ')}.`,
    );
  }

  const mentionsSqli =
    /sql|union select|192\.168\.1\.104|evt-006|\/api\/v1\/login/i.test(
      combinedReport,
    );
  const mentionsSsh =
    /ssh|brute|203\.0\.113\.88|evt-014|evt-012|48 failed|port 22/i.test(
      combinedReport,
    );
  const mentionsToken =
    /token|bearer|svc_client_secret|198\.51\.100\.5|evt-021|18\.4|export/i.test(
      combinedReport,
    );

  if (!mentionsSqli) {
    e2Gaps.push('AT3 Threat Findings omits SQL injection on /api/v1/login (EVT-006).');
  }
  if (!mentionsSsh) {
    e2Gaps.push('AT3 Threat Findings omits SSH brute force from 203.0.113.88 (EVT-014).');
  }
  if (!mentionsToken) {
    e2Gaps.push(
      'AT3 Threat Findings omits leaked Bearer token export from 198.51.100.5 (EVT-021).',
    );
  }

  const element2Eval: CriterionEvaluation = {
    key: 'element2',
    title: 'Element 2: Analyse threat data',
    pcCodes: 'PC 2.1, 2.2, 2.3, 2.4',
    status:
      e2Gaps.length === 0
        ? 'met'
        : foundGroups.length >= 2 && e2Gaps.length <= 2
          ? 'partial'
          : 'gap',
    evidenceSnippets: e2Snippets,
    gaps: e2Gaps,
  };

  // Element 3: Interpret and finalise threat data (PC 3.1 – 3.5)
  const mentionsRisk =
    /risk|likelihood|impact|critical|p1|p2|high|exfiltrat|compromise/i.test(
      combinedReport,
    );
  const mentionsSqliFix =
    /parameter|prepared|waf|block mode|crs-942100|sanit|orm/i.test(reportLower);
  const mentionsSshFix =
    /passwordauthentication|permitrootlogin|key-only|ed25519|fail2ban|disable.*password|disable.*root|block.*203\.0\.113\.88/i.test(
      reportLower,
    );
  const mentionsTokenFix =
    /revok|rotat|cidr|allowlist|vpc|audit.*record|ndb|notifiable/i.test(
      reportLower,
    );
  const mentionsDistribution =
    /soc|engineer|infra|legal|privacy|management|distribut|lessons/i.test(
      submission.triageReport.stakeholderDistribution.toLowerCase() ||
        reportLower,
    );

  const e3Snippets: string[] = [];
  const e3Gaps: string[] = [];

  const riskLine = extractMatchingSnippet(
    submission.triageReport.threatFindings || combinedReport,
    /p1|critical|likelihood|impact/i,
  );
  if (riskLine) e3Snippets.push(`Risk rating: "${riskLine}"`);

  const remLine = extractMatchingSnippet(
    submission.triageReport.containmentRemediation || combinedReport,
    /revok|rotat|parameter|prepared|passwordauthentication|fail2ban/i,
  );
  if (remLine) e3Snippets.push(`Remediation: "${remLine}"`);

  if (!mentionsRisk) {
    e3Gaps.push('Missing explicit risk likelihood/impact ratings (PC 3.2).');
  }
  if (!mentionsSqliFix) {
    e3Gaps.push(
      'Missing concrete remediation for SQL injection (e.g. parameterised queries, WAF block mode).',
    );
  }
  if (!mentionsSshFix) {
    e3Gaps.push(
      'Missing concrete remediation for SSH brute force (e.g. key-only auth, disable root/password login, fail2ban).',
    );
  }
  if (!mentionsTokenFix) {
    e3Gaps.push(
      'Missing concrete remediation for leaked Bearer token (revoke & rotate secret, restrict VPC egress, audit exported records).',
    );
  }
  if (!mentionsDistribution) {
    e3Gaps.push(
      'AT3 Stakeholder Distribution does not specify recipients and NDB/lessons-learnt handover (PC 3.3, 3.5).',
    );
  }

  const element3Eval: CriterionEvaluation = {
    key: 'element3',
    title: 'Element 3: Interpret and finalise threat data',
    pcCodes: 'PC 3.1, 3.2, 3.3, 3.4, 3.5',
    status:
      e3Gaps.length === 0
        ? 'met'
        : e3Gaps.length <= 2 && combinedReport.length >= 220
          ? 'partial'
          : 'gap',
    evidenceSnippets: e3Snippets,
    gaps: e3Gaps,
  };

  const criteriaEvaluation = [element1Eval, element2Eval, element3Eval];
  const allMet = criteriaEvaluation.every((c) => c.status === 'met');

  const recommendedOutcome: AssessorReviewAnalysis['recommendedOutcome'] =
    allMet &&
    at1PassedCount === AT1_WRITTEN_QUESTIONS.length &&
    foundGroups.length === 3 &&
    falsePositivesMisflagged.length === 0 &&
    !hasFailSignal
      ? 'Satisfactory'
      : 'Not Yet Satisfactory';

  const allGaps = criteriaEvaluation.flatMap((c) => c.gaps);
  const draftFeedback =
    recommendedOutcome === 'Satisfactory'
      ? 'Solid work across AT1, AT2, and AT3. Your written answers cover privacy scrubbing, clock sync, change-register verification, and NDB escalation accurately. In the raw SIEM dataset you isolated all three real threats, confirmed 10.0.0.250 against CHG-4192 as a false positive, and separated immediate containment from permanent engineering fixes. Outcome: Satisfactory.'
      : `Resubmission required before Satisfactory sign-off. Please address the following gaps:\n${allGaps
          .slice(0, 5)
          .map((g, i) => `${i + 1}. ${g}`)
          .join('\n')}`;

  return {
    recommendedOutcome,
    integrityStatus,
    integritySignals,
    criteriaEvaluation,
    at1PassedCount,
    at1TotalCount: AT1_WRITTEN_QUESTIONS.length,
    trueThreatGroupsFound: foundGroups.length,
    trueThreatGroupsTotal: 3,
    falsePositivesMisflagged,
    missedThreats,
    caughtChg4192FalsePositive: verifiedChg4192InReportOrFlag,
    draftFeedback,
  };
}

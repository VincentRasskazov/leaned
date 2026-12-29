import { AT1_QUESTIONS } from '../data/assessments/at1Questions';
import { AT2_SIEM_EVENTS } from '../data/assessments/at2SiemDataset';
import type {
  AssessorReviewAnalysis,
  CriterionEvaluation,
  IntegritySignal,
  SubmissionRecord,
  ThreatCampaignKey,
} from '../types';

function extractLineSnippet(text: string, regex: RegExp): string | null {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    if (regex.test(line)) {
      return line.length > 160 ? `${line.slice(0, 157)}...` : line;
    }
  }
  return null;
}

const CAMPAIGN_DEFS: Array<{
  key: ThreatCampaignKey;
  label: string;
  eventIds: string[];
}> = [
  {
    key: 'sqli',
    label: 'SQL Injection on /api/v1/login (EVT-106/108/109, 203.0.113.104)',
    eventIds: ['EVT-106', 'EVT-108', 'EVT-109'],
  },
  {
    key: 'ssh_credential_attack',
    label: 'SSH Password Brute Force on bastion-01 (EVT-115–117, 203.0.113.88)',
    eventIds: ['EVT-115', 'EVT-116', 'EVT-117'],
  },
  {
    key: 'leaked_api_token',
    label: 'Leaked Service Bearer Token Bulk Export (EVT-123–125, 198.51.100.5)',
    eventIds: ['EVT-123', 'EVT-124', 'EVT-125'],
  },
  {
    key: 'ddos_udp_syn',
    label: 'UDP/123 Amplification & SYN DDoS Flood (EVT-131–133, 203.0.113.10)',
    eventIds: ['EVT-131', 'EVT-132', 'EVT-133'],
  },
  {
    key: 'wifi_evil_twin',
    label: 'Alexandria Wi-Fi Deauth, Evil Twin & WS-ALEX-044 Execution (EVT-137–140)',
    eventIds: ['EVT-137', 'EVT-138', 'EVT-139', 'EVT-140'],
  },
];

export function analyseSubmission(
  submission: SubmissionRecord,
): AssessorReviewAnalysis {
  const combinedReport = [
    submission.triageReport.datasetScopeReliability,
    submission.triageReport.discrepancyAnalysis,
    submission.triageReport.remediationPlan,
    submission.triageReport.detectionRuleLessons,
    submission.triageReport.executiveBriefDistribution,
  ]
    .join('\n')
    .trim();
  const reportLower = combinedReport.toLowerCase();

  // 1. Evaluate AT1 (10 Written Knowledge Questions)
  let at1PassedCount = 0;
  const at1Gaps: string[] = [];

  for (const q of AT1_QUESTIONS) {
    const answer = (submission.at1Answers[q.id] ?? '').trim();
    const wordCount = answer ? answer.split(/\s+/).length : 0;
    const matched = q.expectedConcepts.filter((rx) => rx.test(answer));
    if (wordCount >= 22 && matched.length >= Math.min(2, q.expectedConcepts.length)) {
      at1PassedCount += 1;
    } else if (wordCount < 12) {
      at1Gaps.push(`AT1 Q${q.number} (${q.title}) is incomplete (${wordCount} words).`);
    } else {
      at1Gaps.push(`AT1 Q${q.number} needs clearer technical detail on ${q.conceptSummary}.`);
    }
  }

  // 2. Evaluate AT2 Multi-Source SIEM Triage
  const taggedThreats = Object.entries(submission.eventTags)
    .filter(([, tag]) => tag === 'threat')
    .map(([id]) => id);
  const taggedBenign = Object.entries(submission.eventTags)
    .filter(([, tag]) => tag === 'benign')
    .map(([id]) => id);
  const taggedAnomaly = Object.entries(submission.eventTags)
    .filter(([, tag]) => tag === 'anomaly')
    .map(([id]) => id);

  const campaignsDetected: ThreatCampaignKey[] = [];
  const campaignsMissed: string[] = [];

  for (const camp of CAMPAIGN_DEFS) {
    if (camp.eventIds.some((id) => taggedThreats.includes(id))) {
      campaignsDetected.push(camp.key);
    } else {
      campaignsMissed.push(camp.label);
    }
  }

  const falsePositivesMisflagged = taggedThreats
    .filter((id) => {
      const ev = AT2_SIEM_EVENTS.find((e) => e.id === id);
      return !ev || ev.groundTruth !== 'threat';
    })
    .map((id) => {
      const ev = AT2_SIEM_EVENTS.find((e) => e.id === id);
      if (!ev) return id;
      const ticket = ev.relatedTicket ? ` [${ev.relatedTicket}]` : '';
      return `${ev.id} (${ev.srcIp}${ticket})`;
    });

  const falsePositivesClearedCount = taggedBenign.filter((id) => {
    const ev = AT2_SIEM_EVENTS.find((e) => e.id === id);
    return ev && ev.groundTruth === 'false_positive';
  }).length;

  const anomalyIdentified =
    taggedAnomaly.includes('EVT-121') ||
    taggedAnomaly.includes('EVT-122') ||
    /192\s*s|clock|cmos|994812|duplicate/i.test(
      submission.triageReport.datasetScopeReliability,
    );

  // 3. Deterministic Integrity & Telemetry Signals
  const integritySignals: IntegritySignal[] = [];

  const inspectedCount = submission.telemetry.inspectedLogIds.length;
  const refTabsCount = submission.telemetry.referenceTabsOpened.length;
  const filterCount = submission.telemetry.filtersUsed.length;

  if (inspectedCount >= 4 && (refTabsCount >= 1 || filterCount >= 1)) {
    integritySignals.push({
      label: 'Workbench telemetry & CAB checks',
      status: 'pass',
      detail: `Inspected ${inspectedCount} raw payloads, applied ${filterCount} filter(s), opened ${refTabsCount} reference drawer tab(s), dataset export: ${submission.telemetry.datasetExported ? 'Yes' : 'No'}.`,
    });
  } else {
    integritySignals.push({
      label: 'Workbench telemetry & CAB checks',
      status: 'warn',
      detail: `Low interactive workbench depth (${inspectedCount} payloads opened, ${refTabsCount} reference drawers checked).`,
    });
  }

  const totalWrittenChars =
    combinedReport.length +
    Object.values(submission.at1Answers).join('').trim().length;
  const largeUneditedPaste =
    submission.telemetry.largestPasteChars >= 300 &&
    submission.telemetry.typedChars < 80;

  if (combinedReport.length < 200) {
    integritySignals.push({
      label: 'Portfolio depth & authorship',
      status: 'fail',
      detail: `AT3 report is insufficient (${combinedReport.length} chars) for a Diploma threat intelligence submission.`,
    });
  } else if (largeUneditedPaste) {
    integritySignals.push({
      label: 'Paste pattern flagged for oral probe',
      status: 'warn',
      detail: `Large paste (${submission.telemetry.largestPasteChars} chars) with minimal manual typing (${submission.telemetry.typedChars} chars). Probe during AT4 verification.`,
    });
  } else {
    integritySignals.push({
      label: 'Portfolio depth & authorship',
      status: 'pass',
      detail: `Substantive AT1 + AT3 portfolio (${totalWrittenChars} chars) with signed authenticity declaration.`,
    });
  }

  const promptsFilledCount = Object.values(
    submission.verification.promptResponses,
  ).filter((p) => p.trim().length >= 25).length;

  if (submission.verification.mode === 'live_call') {
    integritySignals.push({
      label: 'AT4 oral / identity verification',
      status:
        submission.verification.bookedCallSlot && promptsFilledCount >= 2
          ? 'pass'
          : 'warn',
      detail: submission.verification.bookedCallSlot
        ? `Live 10-min Q&A booked (${submission.verification.bookedCallSlot}) · ${promptsFilledCount}/3 defence notes prepared.`
        : 'Live Q&A call selected without a confirmed slot.',
    });
  } else {
    const hasWalkthrough = Boolean(submission.verification.walkthrough);
    integritySignals.push({
      label: 'AT4 walkthrough & defence notes',
      status: hasWalkthrough && promptsFilledCount >= 2 ? 'pass' : 'warn',
      detail: hasWalkthrough
        ? `Walkthrough attached (${submission.verification.walkthrough?.fileName}) · ${promptsFilledCount}/3 defence notes prepared.`
        : 'Missing walkthrough recording attachment.',
    });
  }

  const hasFail = integritySignals.some((s) => s.status === 'fail');
  const hasWarn = integritySignals.some((s) => s.status === 'warn');
  const integrityStatus: AssessorReviewAnalysis['integrityStatus'] = hasFail
    ? 'Flagged'
    : hasWarn
      ? 'Review Advised'
      : 'Verified';

  // 4. Map across ICTCYS407 Elements 1, 2, 3
  // Element 1: Gather threat data (PC 1.1 – 1.4)
  const e1Snippets: string[] = [
    `Curriculum progress: ${submission.sectionsCompletedCount}/${submission.totalSectionsCount} sections (${submission.learningMinutes} mins logged).`,
    `AT1 Written Knowledge: ${at1PassedCount}/${AT1_QUESTIONS.length} questions satisfied technical criteria.`,
  ];
  const e1Gaps: string[] = [];

  if (at1Gaps.length > 0) {
    e1Gaps.push(...at1Gaps.slice(0, 3));
  }
  const scopeText = submission.triageReport.datasetScopeReliability;
  if (
    !/edge-rtr|fw-perim|waf-app|api-gw|bastion|dc-syd|wlc-syd|pol-sec-04|privacy/i.test(
      scopeText,
    )
  ) {
    e1Gaps.push(
      'AT3 Section 1 does not document the multi-sensor equipment scope and organisational policy boundaries (PC 1.1, 1.2, 1.4).',
    );
  } else {
    const snip = extractLineSnippet(
      scopeText,
      /edge-rtr|fw-perim|pol-sec-04|45 correlated/i,
    );
    if (snip) e1Snippets.push(`AT3 scope excerpt: "${snip}"`);
  }

  const element1Eval: CriterionEvaluation = {
    key: 'element1',
    title: 'Element 1 — Gather threat data',
    pcCodes: 'PC 1.1, 1.2, 1.3, 1.4',
    status:
      e1Gaps.length === 0
        ? 'met'
        : at1PassedCount >= 5
          ? 'partial'
          : 'gap',
    evidenceSnippets: e1Snippets,
    gaps: e1Gaps,
  };

  // Element 2: Analyse threat data (PC 2.1 – 2.4)
  const e2Snippets: string[] = [
    `AT2 threat campaigns detected: ${campaignsDetected.length}/5 (minimum 3 discrepancies required; all 5 expected for complete triage).`,
    `False positives cleared as Benign: ${falsePositivesClearedCount}; misflagged as Threat: ${falsePositivesMisflagged.length}.`,
  ];
  const e2Gaps: string[] = [];

  if (anomalyIdentified) {
    e2Snippets.push(
      'Identified dc-syd-01 +192s clock-skew & duplicate Winlogbeat record_id=994812 reliability anomaly (PC 2.2).',
    );
  } else {
    e2Gaps.push(
      'Missed dc-syd-01 +192s NTP clock-skew / duplicate record_id=994812 reliability anomaly in EVT-121/122 (PC 2.2).',
    );
  }

  if (falsePositivesMisflagged.length > 0) {
    e2Gaps.push(
      `Misflagged benign/authorised CAB events as threats: ${falsePositivesMisflagged.join(', ')} (PC 2.3).`,
    );
  }
  if (falsePositivesClearedCount === 0 && !/chg-4812|chg-4805/i.test(combinedReport)) {
    e2Gaps.push(
      'No evidence of verifying authorised CAB tickets (CHG-4812 / CHG-4805 / CHG-4819) for false-positive exclusion (PC 2.3).',
    );
  }
  if (campaignsMissed.length > 0) {
    e2Gaps.push(`Missed AT2 threat campaign(s): ${campaignsMissed.join('; ')} (PC 2.4).`);
  }

  const element2Eval: CriterionEvaluation = {
    key: 'element2',
    title: 'Element 2 — Analyse threat data',
    pcCodes: 'PC 2.1, 2.2, 2.3, 2.4',
    status:
      e2Gaps.length === 0
        ? 'met'
        : campaignsDetected.length >= 3 && falsePositivesMisflagged.length <= 1
          ? 'partial'
          : 'gap',
    evidenceSnippets: e2Snippets,
    gaps: e2Gaps,
  };

  // Element 3: Interpret and finalise threat data (PC 3.1 – 3.5)
  const e3Snippets: string[] = [];
  const e3Gaps: string[] = [];

  const hasRiskMatrix =
    /likelihood|impact|critical|p1|p2|major|availability|confidential/i.test(
      submission.triageReport.discrepancyAnalysis,
    );
  const hasSqliFix =
    /parameter|prepared|crs-942100|block/i.test(
      submission.triageReport.remediationPlan.toLowerCase(),
    );
  const hasTokenFix =
    /revok|rotat|cidr|allowlist|10\.20/i.test(
      submission.triageReport.remediationPlan.toLowerCase(),
    );
  const hasWifiOrDdosFix =
    /802\.11w|pmf|eap-tls|flowspec|syn_cookie|scrub|passwordauthentication/i.test(
      submission.triageReport.remediationPlan.toLowerCase(),
    );
  const hasLessonsRule =
    submission.triageReport.detectionRuleLessons.trim().length >= 40;
  const hasDistributionAndNdb =
    /soc|engineer|ops|exec|coo/i.test(
      submission.triageReport.executiveBriefDistribution,
    ) &&
    /ndb|notifiable|privacy|legal|oaic/i.test(
      submission.triageReport.executiveBriefDistribution || reportLower,
    );

  const riskSnip = extractLineSnippet(
    submission.triageReport.discrepancyAnalysis,
    /p1|critical|likelihood|impact/i,
  );
  if (riskSnip) e3Snippets.push(`Risk analysis: "${riskSnip}"`);

  const remSnip = extractLineSnippet(
    submission.triageReport.remediationPlan,
    /revok|parameter|802\.11w|flowspec|owner/i,
  );
  if (remSnip) e3Snippets.push(`Remediation plan: "${remSnip}"`);

  if (!hasRiskMatrix) {
    e3Gaps.push(
      'AT3 Section 2 lacks Likelihood × Impact ratings and business-function impact analysis (PC 3.2).',
    );
  }
  if (!hasSqliFix || !hasTokenFix || !hasWifiOrDdosFix) {
    e3Gaps.push(
      'AT3 Section 3 remediation plan omits concrete engineering fixes across one or more confirmed vectors (SQLi parameterisation, token rotation/CIDR binding, 802.11w/EAP-TLS, or DDoS/SSH hardening) (PC 3.3).',
    );
  }
  if (!hasLessonsRule) {
    e3Gaps.push(
      'AT3 Section 4 lessons learnt / detection rule proposal is missing or too brief (PC 3.3).',
    );
  }
  if (!hasDistributionAndNdb) {
    e3Gaps.push(
      'AT3 Section 5 executive summary & distribution omits technical/executive recipients or Privacy Officer NDB escalation (PC 3.1, 3.4, 3.5).',
    );
  }

  const element3Eval: CriterionEvaluation = {
    key: 'element3',
    title: 'Element 3 — Interpret and finalise threat data',
    pcCodes: 'PC 3.1, 3.2, 3.3, 3.4, 3.5',
    status:
      e3Gaps.length === 0
        ? 'met'
        : e3Gaps.length <= 2 && combinedReport.length >= 250
          ? 'partial'
          : 'gap',
    evidenceSnippets: e3Snippets,
    gaps: e3Gaps,
  };

  const criteriaEvaluation = [element1Eval, element2Eval, element3Eval];
  const allElementsMet = criteriaEvaluation.every((c) => c.status === 'met');

  const recommendedOutcome: AssessorReviewAnalysis['recommendedOutcome'] =
    allElementsMet &&
    at1PassedCount >= 9 &&
    campaignsDetected.length === 5 &&
    falsePositivesMisflagged.length === 0 &&
    !hasFail
      ? 'Satisfactory'
      : 'Not Yet Satisfactory';

  const allGaps = criteriaEvaluation.flatMap((c) => c.gaps);
  const draftFeedback =
    recommendedOutcome === 'Satisfactory'
      ? 'Comprehensive portfolio across AT1–AT4. Your 10 written responses demonstrate strong command of Australian privacy/NDB duties, multi-tier network sensors, SIEM/Suricata/YARA tooling, and troubleshooting. In the 45-event Portside SIEM workbench you isolated all five active threat campaigns (SQLi, SSH brute force, leaked bearer token export, UDP/SYN DDoS, and Alexandria dock Wi-Fi Evil Twin), caught the dc-syd-01 +192s clock-skew/duplicate anomaly, cleared CAB tickets CHG-4812/4805/4819 accurately, and delivered engineering-ready remediations. Recommended outcome: Satisfactory.'
      : `Not Yet Satisfactory — Resubmission required on the following items:\n${allGaps
          .slice(0, 6)
          .map((g, i) => `${i + 1}. ${g}`)
          .join('\n')}`;

  return {
    recommendedOutcome,
    integrityStatus,
    integritySignals,
    criteriaEvaluation,
    at1PassedCount,
    at1TotalCount: AT1_QUESTIONS.length,
    campaignsDetected,
    campaignsMissed,
    falsePositivesMisflagged,
    falsePositivesClearedCount,
    anomalyIdentified,
    draftFeedback,
  };
}

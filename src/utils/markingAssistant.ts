import { SIEM_LOGS, TRUE_THREAT_LOG_IDS } from '../data/siemLogs';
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
      return line.length > 160 ? `${line.slice(0, 157)}...` : line;
    }
  }
  return null;
}

export function analyseSubmission(
  submission: SubmissionRecord,
): AssessorReviewAnalysis {
  const report = submission.triageReport.trim();
  const reportLower = report.toLowerCase();
  const transcriptText = submission.walkthrough.transcript
    .map((t) => t.text)
    .join(' ')
    .toLowerCase();

  // 1. Evaluate SIEM flags against ground truth
  const flaggedAsThreat = Object.entries(submission.flaggedLogs)
    .filter(([, status]) => status === 'threat')
    .map(([id]) => id);

  const flaggedAsBenign = Object.entries(submission.flaggedLogs)
    .filter(([, status]) => status === 'benign')
    .map(([id]) => id);

  const truePositivesFoundIds = TRUE_THREAT_LOG_IDS.filter((id) =>
    flaggedAsThreat.includes(id),
  );
  const missedThreats = TRUE_THREAT_LOG_IDS.filter(
    (id) => !flaggedAsThreat.includes(id),
  ).map((id) => {
    const row = SIEM_LOGS.find((l) => l.id === id);
    return row ? `${row.id} (${row.threatLabel ?? row.summary})` : id;
  });

  const falsePositivesMisflagged = flaggedAsThreat
    .filter((id) => !TRUE_THREAT_LOG_IDS.includes(id))
    .map((id) => {
      const row = SIEM_LOGS.find((l) => l.id === id);
      return row ? `${row.id} (${row.sourceIp} — ${row.summary})` : id;
    });

  // 2. Deterministic Integrity & Telemetry Signals
  const integritySignals: IntegritySignal[] = [];

  // Signal A: Active SIEM investigation before flagging
  const inspectedCount = submission.telemetry.inspectedLogIds.length;
  const filterCount = submission.telemetry.filtersUsed.length;
  if (inspectedCount >= 3 || filterCount >= 1) {
    integritySignals.push({
      label: 'SIEM Investigation Telemetry',
      status: 'pass',
      detail: `Inspected ${inspectedCount} raw log payload(s) and applied ${filterCount} filter/search action(s) over ${Math.max(1, Math.round(submission.telemetry.labSeconds / 60))} min in lab.`,
    });
  } else {
    integritySignals.push({
      label: 'SIEM Investigation Telemetry',
      status: 'warn',
      detail: `Limited interactive log inspection recorded (${inspectedCount} payload opens, ${filterCount} filter changes). Verify student inspected raw evidence.`,
    });
  }

  // Signal B: Copy/paste vs typing ratio
  const reportLen = report.length;
  const pastedLargeBlock =
    submission.telemetry.largestPasteChars >= 220 &&
    submission.telemetry.typedChars < 40;
  if (reportLen < 120) {
    integritySignals.push({
      label: 'Report Depth & Authorship',
      status: 'fail',
      detail: `Report is unusually brief (${reportLen} chars). Insufficient documented analysis for ICTCYS407 PC 3.4.`,
    });
  } else if (pastedLargeBlock) {
    integritySignals.push({
      label: 'Paste Activity Detected',
      status: 'warn',
      detail: `Single paste event of ${submission.telemetry.largestPasteChars} characters with minimal manual edits (${submission.telemetry.typedChars} typed chars). Cross-check against 60s walkthrough.`,
    });
  } else {
    integritySignals.push({
      label: 'Authorship & Edit Pattern',
      status: 'pass',
      detail: `Substantive report (${reportLen} chars) with natural drafting telemetry and signed authenticity declaration.`,
    });
  }

  // Signal C: Cross-check report against walkthrough transcript & flagged IPs
  const threatIps = ['192.168.1.104', '203.0.113.88', '198.51.100.5'];
  const ipsInReport = threatIps.filter((ip) => report.includes(ip));
  const ipsInTranscript = threatIps.filter((ip) => transcriptText.includes(ip));
  const alignedIps = ipsInReport.filter((ip) => ipsInTranscript.includes(ip));

  if (alignedIps.length >= 2 && submission.authenticityDeclared) {
    integritySignals.push({
      label: 'Walkthrough & Evidence Alignment',
      status: 'pass',
      detail: `Walkthrough transcript aligns with written report on ${alignedIps.length}/3 key threat IPs (${alignedIps.join(', ')}).`,
    });
  } else if (ipsInReport.length === 0) {
    integritySignals.push({
      label: 'Walkthrough & Evidence Alignment',
      status: 'fail',
      detail:
        'Written triage report does not reference any of the 3 verified threat source IPs (192.168.1.104, 203.0.113.88, 198.51.100.5).',
    });
  } else {
    integritySignals.push({
      label: 'Walkthrough & Evidence Alignment',
      status: 'warn',
      detail: `Partial IP alignment (${ipsInReport.length}/3 threat IPs cited in written report). Review walkthrough recording carefully.`,
    });
  }

  const hasFailSignal = integritySignals.some((s) => s.status === 'fail');
  const hasWarnSignal = integritySignals.some((s) => s.status === 'warn');
  const integrityStatus: AssessorReviewAnalysis['integrityStatus'] =
    hasFailSignal
      ? 'Flagged'
      : hasWarnSignal
        ? 'Review Advised'
        : 'Verified';

  // 3. Criterion Evaluation across all 3 ICTCYS407 Elements
  // Element 1: Gather threat data (PC 1.1 – 1.4)
  const mentionsPolicyOrScope =
    /polic|privacy|legislat|procedure|scope|app|authoris|compliance/i.test(
      report,
    );
  const mentionsSources =
    /firewall|waf|bastion|ssh|router|api|gateway|edge-fw|core-rtr|siem|log/i.test(
      report,
    );
  const e1Snippets: string[] = [];
  const e1Gaps: string[] = [];

  if (submission.learningComplete) {
    e1Snippets.push(
      `Pre-assessment learning completed (${submission.learningMinutes} mins logged), covering PC 1.1–1.4 data scoping.`,
    );
  } else {
    e1Gaps.push('Learning module prerequisite was not marked complete.');
  }

  const scopeSnippet = extractMatchingSnippet(
    report,
    /polic|privacy|legislat|procedure|scope|firewall|waf|bastion|api-gw/i,
  );
  if (scopeSnippet) {
    e1Snippets.push(`Report excerpt: "${scopeSnippet}"`);
  }
  if (!mentionsPolicyOrScope) {
    e1Gaps.push(
      'Missing explicit reference to organisational policy, procedures, or privacy/legislative collection boundaries (PC 1.1).',
    );
  }
  if (!mentionsSources) {
    e1Gaps.push(
      'Did not identify the network security equipment / log sources reviewed (PC 1.2 & 1.4).',
    );
  }

  const element1Eval: CriterionEvaluation = {
    key: 'element1',
    title: 'Element 1 — Gather threat data',
    pcCodes: 'PC 1.1, 1.2, 1.3, 1.4',
    status:
      e1Gaps.length === 0
        ? 'met'
        : mentionsSources || submission.learningComplete
          ? 'partial'
          : 'gap',
    evidenceSnippets: e1Snippets,
    gaps: e1Gaps,
  };

  // Element 2: Analyse threat data (PC 2.1 – 2.4)
  const mentionsFalsePositive =
    /false positive|benign|nessus|10\.0\.0\.250|healthz|192\.168\.1\.15|chg-2026-1192|load balancer/i.test(
      report,
    ) || flaggedAsBenign.length >= 1;

  const mentionsSqli =
    /sql|union select|192\.168\.1\.104|log-003|\/api\/v1\/login/i.test(report);
  const mentionsSsh =
    /ssh|brute|203\.0\.113\.88|log-008|48 failed|port 22/i.test(report);
  const mentionsToken =
    /token|bearer|svc_client_secret|198\.51\.100\.5|log-011|export|leaked|credential/i.test(
      report,
    );

  const e2Snippets: string[] = [];
  const e2Gaps: string[] = [];

  e2Snippets.push(
    `SIEM flagging accuracy: ${truePositivesFoundIds.length}/${TRUE_THREAT_LOG_IDS.length} true threats flagged; ${falsePositivesMisflagged.length} benign/false-positive row(s) misflagged.`,
  );

  if (mentionsFalsePositive) {
    const fpSnippet = extractMatchingSnippet(
      report,
      /false positive|benign|nessus|10\.0\.0\.250|healthz|192\.168\.1\.15|chg-2026-1192/i,
    );
    if (fpSnippet) {
      e2Snippets.push(`False-positive check: "${fpSnippet}"`);
    } else if (flaggedAsBenign.length > 0) {
      e2Snippets.push(
        `Student explicitly marked ${flaggedAsBenign.length} SIEM row(s) as Benign (False Positive).`,
      );
    }
  } else {
    e2Gaps.push(
      'No evidence of false-positive verification (e.g., 10.0.0.250 authorised Nessus scan or 192.168.1.15 load balancer health check) for PC 2.3.',
    );
  }

  if (missedThreats.length > 0) {
    e2Gaps.push(`Missed true threat log(s) in SIEM: ${missedThreats.join('; ')}.`);
  }
  if (falsePositivesMisflagged.length > 0) {
    e2Gaps.push(
      `Misclassified benign/false-positive log(s) as threats: ${falsePositivesMisflagged.join('; ')}.`,
    );
  }
  if (!mentionsSqli) {
    e2Gaps.push('Written analysis omits Threat 1 (SQL Injection on /api/v1/login, LOG-003).');
  }
  if (!mentionsSsh) {
    e2Gaps.push('Written analysis omits Threat 2 (SSH Brute-Force from 203.0.113.88, LOG-008).');
  }
  if (!mentionsToken) {
    e2Gaps.push(
      'Written analysis omits Threat 3 (Leaked Bearer Token export from 198.51.100.5, LOG-011).',
    );
  }

  const element2Eval: CriterionEvaluation = {
    key: 'element2',
    title: 'Element 2 — Analyse threat data',
    pcCodes: 'PC 2.1, 2.2, 2.3, 2.4',
    status:
      e2Gaps.length === 0
        ? 'met'
        : truePositivesFoundIds.length >= 2 && e2Gaps.length <= 2
          ? 'partial'
          : 'gap',
    evidenceSnippets: e2Snippets,
    gaps: e2Gaps,
  };

  // Element 3: Interpret and finalise threat data (PC 3.1 – 3.5)
  const mentionsRiskAssessment =
    /risk|likelihood|impact|critical|high|severity|exfiltrat|compromise/i.test(
      report,
    );
  const mentionsSqliRem =
    /parameter|prepared|waf|sanit|validat|orm|block mode/i.test(reportLower);
  const mentionsSshRem =
    /fail2ban|key-only|disable.*password|disable.*root|ed25519|rate limit|block.*203\.0\.113\.88/i.test(
      reportLower,
    );
  const mentionsTokenRem =
    /revok|rotat|allowlist|cidr|restrict.*token|audit.*record|ndb|privacy.*notific/i.test(
      reportLower,
    );
  const mentionsDistribution =
    /distribut|soc|stakeholder|engineering|escalat|lessons|team|personnel|submit/i.test(
      reportLower,
    );

  const e3Snippets: string[] = [];
  const e3Gaps: string[] = [];

  const riskSnippet = extractMatchingSnippet(
    report,
    /likelihood|impact|critical|risk/i,
  );
  if (riskSnippet) {
    e3Snippets.push(`Risk assessment excerpt: "${riskSnippet}"`);
  }
  const remSnippet = extractMatchingSnippet(
    report,
    /revok|rotat|parameter|prepared|fail2ban|key-only/i,
  );
  if (remSnippet) {
    e3Snippets.push(`Remediation excerpt: "${remSnippet}"`);
  }

  if (!mentionsRiskAssessment) {
    e3Gaps.push(
      'Missing explicit risk likelihood/impact evaluation for identified threats (PC 3.2).',
    );
  }
  if (!mentionsSqliRem) {
    e3Gaps.push(
      'Missing concrete remediation for Threat 1 (e.g., parameterised SQL queries, WAF blocking rules).',
    );
  }
  if (!mentionsSshRem) {
    e3Gaps.push(
      'Missing concrete remediation for Threat 2 (e.g., disable SSH password/root login, enforce key-only auth, fail2ban, IP block).',
    );
  }
  if (!mentionsTokenRem) {
    e3Gaps.push(
      'Missing concrete remediation for Threat 3 (e.g., revoke & rotate svc_client_secret_prod_v2, restrict external egress, audit exported records).',
    );
  }
  if (!mentionsDistribution) {
    e3Gaps.push(
      'Does not specify stakeholder distribution or lessons-learnt handover to required personnel (PC 3.3 & 3.5).',
    );
  }

  const element3Eval: CriterionEvaluation = {
    key: 'element3',
    title: 'Element 3 — Interpret and finalise threat data',
    pcCodes: 'PC 3.1, 3.2, 3.3, 3.4, 3.5',
    status:
      e3Gaps.length === 0
        ? 'met'
        : e3Gaps.length <= 2 && reportLen >= 180
          ? 'partial'
          : 'gap',
    evidenceSnippets: e3Snippets,
    gaps: e3Gaps,
  };

  const criteriaEvaluation = [element1Eval, element2Eval, element3Eval];
  const allCriteriaMet = criteriaEvaluation.every((c) => c.status === 'met');
  const recommendedOutcome: AssessorReviewAnalysis['recommendedOutcome'] =
    allCriteriaMet &&
    truePositivesFoundIds.length === TRUE_THREAT_LOG_IDS.length &&
    falsePositivesMisflagged.length === 0 &&
    !hasFailSignal
      ? 'Satisfactory'
      : 'Not Yet Satisfactory';

  // Generate grounded, honest draft feedback based strictly on actual findings
  const allGaps = criteriaEvaluation.flatMap((c) => c.gaps);
  let draftFeedback: string;
  if (recommendedOutcome === 'Satisfactory') {
    draftFeedback = `Strong practical triage across all ICTCYS407 elements. You accurately isolated all 3 confirmed threats (LOG-003 SQL injection, LOG-008 SSH brute-force, LOG-011 leaked service bearer token), separated the authorised Nessus scan and load-balancer health checks as false positives, and provided concrete containment and engineering remediations aligned to organisational policy. Walkthrough explanation aligns cleanly with your written evidence. Result: Satisfactory.`;
  } else {
    const gapSummary = allGaps
      .slice(0, 4)
      .map((g, idx) => `${idx + 1}. ${g}`)
      .join('\n');
    draftFeedback = `Draft Review Note — Gaps identified requiring resubmission before Satisfactory sign-off:\n${gapSummary}\nPlease update your SIEM flags and triage report to address each item above, then resubmit for re-assessment.`;
  }

  return {
    recommendedOutcome,
    integrityStatus,
    integritySignals,
    criteriaEvaluation,
    truePositivesFound: truePositivesFoundIds.length,
    truePositivesTotal: TRUE_THREAT_LOG_IDS.length,
    falsePositivesMisflagged,
    missedThreats,
    draftFeedback,
  };
}

import type {
  KnowledgeCheckQuestion,
  LearningSection,
  UnitElement,
  VetUnit,
} from '../types';

export const PARTNER_RTO_LABEL = '[Partner RTO Name] (RTO #XXXXX)';

export const CLAUSE_17_DISCLOSURE =
  'Nationally recognised training and assessment are delivered under a third-party arrangement with [Partner RTO Name] (RTO #XXXXX). Qualifications and Statements of Attainment are issued by [Partner RTO Name].';

export const QUALIFICATION_INFO = {
  code: 'ICT50220',
  title: 'Diploma of Information Technology (Cyber Security)',
  totalUnits: 20,
  coreCount: 6,
  electiveCount: 14,
  priceAud: 2090,
  b2cUpfrontAud: 995,
  b2cMilestoneAud: 1095,
  durationLabel: '12 months self-paced (rolling intakes)',
  deliveryMode: 'Online interactive labs + Sydney practitioner support',
};

export const SKILL_SET_INFO = {
  code: 'ICTSS00160',
  title: 'Cyber Security for Advanced Roles',
  unitCount: 4,
  priceAud: 995,
  durationLabel: '16 weeks part-time',
  description:
    'Focused 4-unit accredited skill set for working IT administrators, SOC analysts, and junior engineers formalising threat analysis and defensive architecture skills.',
};

export const VERIFIED_VET_UNITS: VetUnit[] = [
  {
    code: 'BSBCRT512',
    title: 'Originate and develop concepts',
    category: 'Core',
    summary:
      'Structured problem framing, security architecture proposals, and stakeholder validation.',
  },
  {
    code: 'BSBXCS402',
    title: 'Promote workplace cyber security awareness and best practices',
    category: 'Core',
    summary:
      'Operational cyber hygiene, phishing resilience, and practical policy adoption across teams.',
  },
  {
    code: 'BSBXTW401',
    title: 'Lead and facilitate a team',
    category: 'Core',
    summary:
      'Coordinating incident response roles, escalation workflows, and technical task ownership.',
  },
  {
    code: 'ICTICT517',
    title: 'Match ICT needs with the strategic direction of the organisation',
    category: 'Core',
    summary:
      'Aligning technical security controls and tooling investments with organisational risk appetite.',
  },
  {
    code: 'ICTICT532',
    title: 'Apply IP, ethics and privacy in ICT environments',
    category: 'Core',
    summary:
      'Australian Privacy Principles, lawful data handling, responsible disclosure, and IP compliance.',
  },
  {
    code: 'ICTSAS527',
    title: 'Manage client problems',
    category: 'Core',
    summary:
      'Structured root-cause triage, SLA escalation, and documented technical problem resolution.',
  },
  {
    code: 'ICTCYS407',
    title: 'Gather, analyse and interpret threat data',
    category: 'Cyber Security Specialisation',
    interactive: true,
    summary:
      'Ingest firewall, router, and application logs; isolate genuine threats from false positives; and produce risk-ranked remediation reports.',
  },
  {
    code: 'ICTCYS610',
    title: 'Protect critical infrastructure for organisations',
    category: 'Cyber Security Specialisation',
    summary:
      'Hardening high-availability networks, segmentation controls, and defensive architecture monitoring.',
  },
  {
    code: 'ICTCYS613',
    title: 'Utilise design methodologies for security architecture',
    category: 'Cyber Security Specialisation',
    summary:
      'Threat modelling, zero-trust network design, and defence-in-depth blueprint verification.',
  },
  {
    code: 'ICTSAS524',
    title: 'Develop, implement and evaluate an incident response plan',
    category: 'Cyber Security Specialisation',
    summary:
      'End-to-end containment playbooks, forensic preservation, and post-incident review cycles.',
  },
];

export const ICTCYS407_ELEMENTS: UnitElement[] = [
  {
    id: 'element1',
    number: 1,
    title: 'Gather threat data',
    criteria: [
      {
        code: '1.1',
        text: 'Identify legislative requirements and organisational policies and procedures to gather, analyse and interpret threat data.',
      },
      {
        code: '1.2',
        text: 'Identify security equipment on network and data sources.',
      },
      {
        code: '1.3',
        text: 'Discuss and confirm data log requirements and strategy to process data with required personnel.',
      },
      {
        code: '1.4',
        text: 'Collect information from alerts, logs and reported events and create a dataset according to organisational policies and procedures.',
      },
    ],
  },
  {
    id: 'element2',
    number: 2,
    title: 'Analyse threat data',
    criteria: [
      {
        code: '2.1',
        text: 'Ingest data logs into analytic platform according to user instructions.',
      },
      {
        code: '2.2',
        text: 'Obtain and analyse results for reliability and consistency.',
      },
      {
        code: '2.3',
        text: 'Check for false positives and false negative results.',
      },
      {
        code: '2.4',
        text: 'Detect and describe discrepancies and inconsistencies in data.',
      },
    ],
  },
  {
    id: 'element3',
    number: 3,
    title: 'Interpret and finalise threat data',
    criteria: [
      {
        code: '3.1',
        text: 'Discuss and review threat data and results with required personnel.',
      },
      {
        code: '3.2',
        text: 'Discuss and assess identified threats, risks and their likelihood of occurrence and impacts of risks.',
      },
      {
        code: '3.3',
        text: 'Suggest and confirm lessons learnt, action steps, recommendations and mitigation strategies with required personnel.',
      },
      {
        code: '3.4',
        text: 'Document results, findings and recommendations into report according to organisational procedures.',
      },
      {
        code: '3.5',
        text: 'Distribute documentation to required personnel according to organisational procedures.',
      },
    ],
  },
];

export const LEARNING_SECTIONS: LearningSection[] = [
  {
    id: 'sec-1-gather',
    title: '1. Scoping & Collecting Threat Data Sources',
    durationMinutes: 14,
    pcMapping: 'Element 1 (PC 1.1 – 1.4)',
    summary:
      'Before querying a SIEM, an analyst must establish lawful collection boundaries under Australian privacy obligations and map which security appliances emit authoritative telemetry.',
    bullets: [
      'Confirm collection scope under organisational logging policies and the Privacy Act 1988 (Cth) — avoid capturing unmasked personal credentials or payment data in log pipelines.',
      'Inventory primary network security sources: perimeter firewalls, edge routers, SSH bastion hosts, reverse proxies, and application authentication gateways.',
      'Confirm retention windows, UTC timestamp synchronisation (NTP), and log ingestion schemas with infrastructure and security engineering leads before building the working dataset.',
    ],
    keyTakeaway:
      'Reliable threat hunting depends on correlated multi-source datasets (network + host + application) collected strictly within authorised policy boundaries.',
  },
  {
    id: 'sec-2-analyse',
    title: '2. Separating Active Threats from False Positives',
    durationMinutes: 16,
    pcMapping: 'Element 2 (PC 2.1 – 2.4)',
    summary:
      'High-volume SIEM streams mix genuine attacker behaviour with routine operational noise. Analysts verify consistency across fields and explicitly rule out false positives before escalating.',
    bullets: [
      'SQL Injection signatures: Inspect HTTP POST bodies and query parameters for tautologies, UNION SELECT clauses, or comment terminators (--) targeting login or lookup endpoints.',
      'SSH Brute-Force spikes: Correlate rapid consecutive authentication failures against privileged accounts (root, admin) from external autonomous systems over TCP port 22.',
      'Leaked credential / API token abuse: Flag service-account bearer tokens used from unauthorised external IPs or performing atypical bulk exports outside expected service boundaries.',
      'False positive verification: Cross-reference alerts against approved change windows (such as scheduled internal vulnerability scanners) and known load-balancer health-check probes.',
    ],
    keyTakeaway:
      'Never escalate on severity tags alone. Inspect raw payloads, verify source IP ownership, and separate authorised internal tooling from external compromise indicators.',
  },
  {
    id: 'sec-3-interpret',
    title: '3. Risk Assessment, Remediation & Stakeholder Reporting',
    durationMinutes: 12,
    pcMapping: 'Element 3 (PC 3.1 – 3.5)',
    summary:
      'Findings only reduce organisational risk when translated into likelihood/impact ratings, concrete containment steps, and formal distribution to operational owners.',
    bullets: [
      'Assess each confirmed threat by likelihood and business impact (e.g., credential exfiltration or unauthorised database disclosure carries High/Critical impact).',
      'Provide specific, actionable remediation per threat: parameterised SQL queries + WAF rule tuning; SSH key-only auth + fail2ban/IP block; immediate bearer token revocation + secret rotation.',
      'Document evidence chronologically (timestamps, source/destination IPs, affected endpoints), capture lessons learnt, and distribute the signed triage report to the SOC Lead and Systems Engineering team.',
    ],
    keyTakeaway:
      'An actionable triage report links every flagged event to a clear risk rating, an immediate containment action, and a longer-term engineering fix.',
  },
];

export const KNOWLEDGE_CHECK_QUESTIONS: KnowledgeCheckQuestion[] = [
  {
    id: 'q1',
    prompt:
      'A SIEM alert triggers on port scan activity from internal host 10.0.0.250 at 02:14 UTC. Before classifying it as a critical breach, what should you verify first under ICTCYS407 Element 2?',
    options: [
      'Immediately isolate the entire 10.0.0.0/24 subnet without checking operational schedules.',
      'Check authorised change records, asset ownership, and payload context to rule out a scheduled internal vulnerability scanner (false positive).',
      'Delete the log row from the SIEM dataset so it does not skew weekly metrics.',
      'Wait 72 hours to see if the scanner stops automatically.',
    ],
    correctIndex: 1,
    explanation:
      'PC 2.3 requires checking for false positives and false negatives. Verifying asset ownership and authorised change windows prevents unnecessary operational disruption while preserving audit logs intact.',
  },
  {
    id: 'q2',
    prompt:
      'You detect an external IP (198.51.100.5) using a production service bearer token to export customer records from /api/v1/export. Which remediation sequence best addresses immediate containment and root cause?',
    options: [
      'Restart the web server and leave the existing bearer token active so integrations do not break.',
      'Revoke and rotate the exposed bearer token immediately, block the external IP at the WAF/firewall, audit accessed records, and restrict service tokens to internal allowlisted egress.',
      'Email all staff to change their desktop passwords without touching the API gateway.',
      'Lower the SIEM alert severity to Info because the HTTP response returned 200 OK.',
    ],
    correctIndex: 1,
    explanation:
      'A valid 200 OK response using a leaked service token confirms active unauthorised access. Immediate token revocation, IP blocking, access auditing, and network scoping address both containment and root cause.',
  },
];

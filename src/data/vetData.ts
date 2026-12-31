import type {
  AssessorMatrixEntry,
  MappingMatrixRow,
  UnitElement,
  VetUnit,
} from '../types';

export const PARTNER_RTO_LABEL = '[Partner RTO Name] (RTO #XXXXX)';

export const SECTION_17_DISCLOSURE =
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
  durationLabel: '12 months self-paced',
};

export const SKILL_SET_INFO = {
  code: 'ICTSS00149',
  title: 'Cyber Security for Intermediate Roles',
  unitCount: 5,
  unitCodes: ['ICTCYS407', 'ICTCYS610', 'ICTCYS613', 'ICTSAS524', 'ICTSAS526'],
  priceAud: 995,
  durationLabel: '16 weeks part-time',
};

export const ASSESSOR_MATRIX_DATA: AssessorMatrixEntry[] = [
  {
    id: 'asr-david',
    name: 'David Kowalski',
    credential: 'TAE40122 Certificate IV in Training and Assessment',
    role: 'Lead Cyber Trainer & Assessor (Lean Security)',
    unitsMapped: [
      'ICTCYS407',
      'ICTCYS610',
      'ICTCYS613',
      'ICTSAS524',
      'ICTSAS526',
      'BSBXCS402',
    ],
    industryCurrencyLog:
      'Active principal penetration tester & SOC advisory lead (Lean Security Sydney); 18 commercial web/network assessments completed in 2026.',
    pdRecord:
      'ASQA Standards 2025 Outcome Standard 1.4/1.5 moderation workshop (Oct 2026); ACSC ISM log-telemetry review (Nov 2026).',
    lastVerified: '2026-11-18',
  },
  {
    id: 'asr-rachel',
    name: "Rachel O'Brien",
    credential: 'TAE40122 Certificate IV in Training and Assessment',
    role: 'Senior Cyber Assessor & Moderation Lead',
    unitsMapped: [
      'ICTCYS407',
      'ICTCYS610',
      'ICTSAS524',
      'ICTICT517',
      'ICTICT532',
      'ICTSAS527',
    ],
    industryCurrencyLog:
      'Incident response & SIEM engineering consultant (Sydney financial & logistics clients); led 6 IR engagements in 2026.',
    pdRecord:
      'Annual VET validation & reasonable adjustment seminar (Sep 2026); Suricata & Wazuh detection engineering update (Nov 2026).',
    lastVerified: '2026-11-24',
  },
];

export const STUDENT_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    date: '30 Dec 2026',
    title: 'Assessor marking turnaround',
    body: 'Submitted ICTCYS407 portfolios (AT1–AT4) are reviewed by a qualified TAE40122 assessor within 3 to 5 business days. Feedback and attempt outcomes publish directly in Results & Feedback.',
  },
  {
    id: 'ann-2',
    date: '22 Dec 2026',
    title: 'Live assessor verification calls',
    body: 'Ten-minute oral verification slots run Tuesday to Friday (AEDT). You can either upload a 2–3 minute walkthrough recording or book a live slot inside AT4.',
  },
  {
    id: 'ann-3',
    date: '15 Dec 2026',
    title: 'Dataset export & retention reminder',
    body: 'Export your scoped AT2 SIEM dataset (CSV or JSON) before final submission so your evidence pack meets Element 1.4 dataset-creation requirements.',
  },
];

export const VERIFIED_VET_UNITS: VetUnit[] = [
  {
    code: 'BSBCRT512',
    title: 'Originate and develop concepts',
    category: 'Core',
    summary: 'Framing technical proposals, scope trade-offs, and stakeholder sign-off.',
  },
  {
    code: 'BSBXCS402',
    title: 'Promote workplace cyber security awareness and best practices',
    category: 'Core',
    summary: 'Operational cyber hygiene, phishing drills, and practical team habits.',
  },
  {
    code: 'BSBXTW401',
    title: 'Lead and facilitate a team',
    category: 'Core',
    summary: 'Running technical handovers, incident roles, and clear task ownership.',
  },
  {
    code: 'ICTICT517',
    title: 'Match ICT needs with the strategic direction of the organisation',
    category: 'Core',
    summary: 'Aligning defensive controls and tooling spend with business risk.',
  },
  {
    code: 'ICTICT532',
    title: 'Apply IP, ethics and privacy in ICT environments',
    category: 'Core',
    summary: 'Australian Privacy Principles, lawful testing boundaries, and sensitive data care.',
  },
  {
    code: 'ICTSAS527',
    title: 'Manage client problems',
    category: 'Core',
    summary: 'Structured root-cause triage, SLA escalation, and documented closure.',
  },
  {
    code: 'ICTCYS407',
    title: 'Gather, analyse and interpret threat data',
    category: 'Cyber Security Specialisation',
    interactive: true,
    summary:
      '7 modules · 22 technical sections · 4 formal assessment tasks (~50 hrs nominal). Multi-source router, firewall, endpoint, WAF, and Wi-Fi telemetry analysis.',
  },
  {
    code: 'ICTCYS610',
    title: 'Protect critical infrastructure for organisations',
    category: 'Cyber Security Specialisation',
    summary: 'Network segmentation, bastion hardening, and high-availability defence.',
  },
  {
    code: 'ICTCYS613',
    title: 'Utilise design methodologies for security architecture',
    category: 'Cyber Security Specialisation',
    summary: 'Threat modelling, zero-trust boundaries, and defensive architecture blueprints.',
  },
  {
    code: 'ICTSAS524',
    title: 'Develop, implement and evaluate an incident response plan',
    category: 'Cyber Security Specialisation',
    summary: 'Containment playbooks, forensic preservation, and post-incident reviews.',
  },
  {
    code: 'ICTSAS526',
    title: 'Review and update disaster recovery and contingency plans',
    category: 'Cyber Security Specialisation',
    summary: 'Recovery objectives (RTO/RPO), failover testing, and contingency plan updates.',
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

export const ICTCYS407_MAPPING_MATRIX: MappingMatrixRow[] = [
  {
    category: 'Element 1',
    code: 'PC 1.1',
    requirement: 'Identify legislative requirements and organisational policies and procedures to gather, analyse and interpret threat data.',
    curriculumCoverage: 'Mod 0 (0.2), Mod 1 (1.1, 1.2)',
    assessmentMapping: 'AT1 Q1, Q2 · AT2 Policy Drawer · AT3 Sec 1',
  },
  {
    category: 'Element 1',
    code: 'PC 1.2',
    requirement: 'Identify security equipment on network and data sources.',
    curriculumCoverage: 'Mod 0 (0.1), Mod 2 (2.1, 2.2, 2.3)',
    assessmentMapping: 'AT1 Q3 · AT2 Network Map & 7-Device Feed',
  },
  {
    category: 'Element 1',
    code: 'PC 1.3',
    requirement: 'Discuss and confirm data log requirements and strategy to process data with required personnel.',
    curriculumCoverage: 'Mod 1 (1.3), Mod 2 (2.4)',
    assessmentMapping: 'AT1 Q2 · AT3 Sec 1 · AT4 Verbal Defence',
  },
  {
    category: 'Element 1',
    code: 'PC 1.4',
    requirement: 'Collect information from alerts, logs and reported events and create a dataset according to organisational policies and procedures.',
    curriculumCoverage: 'Mod 2 (2.4), Mod 3 (3.3)',
    assessmentMapping: 'AT2 Query Filter & CSV/JSON Dataset Export',
  },
  {
    category: 'Element 2',
    code: 'PC 2.1',
    requirement: 'Ingest data logs into analytic platform according to user instructions.',
    curriculumCoverage: 'Mod 2 (2.4), Mod 3 (3.1, 3.3)',
    assessmentMapping: 'AT1 Q4, Q5 · AT2 SIEM Workbench',
  },
  {
    category: 'Element 2',
    code: 'PC 2.2',
    requirement: 'Obtain and analyse results for reliability and consistency.',
    curriculumCoverage: 'Mod 3 (3.3), Mod 5 (5.1)',
    assessmentMapping: 'AT1 Q5 · AT2 NTP/Duplicate Anomaly · AT3 Sec 1',
  },
  {
    category: 'Element 2',
    code: 'PC 2.3',
    requirement: 'Check for false positives and false negative results.',
    curriculumCoverage: 'Mod 4 (4.1–4.5), Mod 5 (5.2)',
    assessmentMapping: 'AT1 Q9 · AT2 Change Register Verification · AT4 Q1',
  },
  {
    category: 'Element 2',
    code: 'PC 2.4',
    requirement: 'Detect and describe discrepancies and inconsistencies in data.',
    curriculumCoverage: 'Mod 4 (4.1–4.5), Mod 5 (5.1, 5.2)',
    assessmentMapping: 'AT2 5 Threat Campaigns + Anomaly Tags · AT3 Sec 2',
  },
  {
    category: 'Element 3',
    code: 'PC 3.1',
    requirement: 'Discuss and review threat data and results with required personnel.',
    curriculumCoverage: 'Mod 6 (6.3)',
    assessmentMapping: 'AT3 Sec 5 · AT4 Walkthrough / Live Q&A Call',
  },
  {
    category: 'Element 3',
    code: 'PC 3.2',
    requirement: 'Discuss and assess identified threats, risks and their likelihood of occurrence and impacts of risks.',
    curriculumCoverage: 'Mod 6 (6.1)',
    assessmentMapping: 'AT1 Q10 · AT3 Sec 2 (5x5 Risk & Business Impact)',
  },
  {
    category: 'Element 3',
    code: 'PC 3.3',
    requirement: 'Suggest and confirm lessons learnt, action steps, recommendations and mitigation strategies with required personnel.',
    curriculumCoverage: 'Mod 6 (6.2, 6.3)',
    assessmentMapping: 'AT3 Sec 3 & Sec 4 · AT4 Q2',
  },
  {
    category: 'Element 3',
    code: 'PC 3.4',
    requirement: 'Document results, findings and recommendations into report according to organisational procedures.',
    curriculumCoverage: 'Mod 6 (6.3)',
    assessmentMapping: 'AT3 Formal Report & Markdown/JSON Archive Export',
  },
  {
    category: 'Element 3',
    code: 'PC 3.5',
    requirement: 'Distribute documentation to required personnel according to organisational procedures.',
    curriculumCoverage: 'Mod 1 (1.1), Mod 6 (6.3)',
    assessmentMapping: 'AT3 Sec 5 Distribution Matrix (SOC, Infra, Exec, Privacy/NDB)',
  },
  {
    category: 'Performance Evidence',
    code: 'PE 1',
    requirement: 'Gather and analyse router, firewall and system data logs; identify at least three discrepancies; document recommendations and distribute findings.',
    curriculumCoverage: 'Mod 2–6 Practical Labs',
    assessmentMapping: 'AT2 (45 events across router, firewall, Linux/Win systems, WAF, API, Wi-Fi; 5+ discrepancies) + AT3 + AT4',
  },
  {
    category: 'Knowledge Evidence',
    code: 'KE 1–3',
    requirement: 'Legislative and organisational policy requirements, network security equipment, SIEM platforms and data recognition software tools.',
    curriculumCoverage: 'Mod 1 (1.1–1.3), Mod 2 (2.1–2.4), Mod 3 (3.1–3.2)',
    assessmentMapping: 'AT1 Q1, Q2, Q3, Q4 · AT2',
  },
  {
    category: 'Knowledge Evidence',
    code: 'KE 4–6',
    requirement: 'Basic cyber troubleshooting techniques; common threats including DDoS, SQL injection, and attacks against Wi-Fi; impact on business functions.',
    curriculumCoverage: 'Mod 3 (3.3), Mod 4 (4.1 SQLi, 4.2 DDoS, 4.3 Wi-Fi, 4.4 Creds, 4.5 C2), Mod 6 (6.1)',
    assessmentMapping: 'AT1 Q5, Q6, Q7, Q8, Q10 · AT2 Campaigns · AT3',
  },
];

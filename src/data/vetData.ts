import type { CurriculumLesson, UnitElement, VetUnit, WrittenQuestion } from '../types';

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
  durationLabel: '12 months self-paced',
};

export const SKILL_SET_INFO = {
  code: 'ICTSS00160',
  title: 'Cyber Security for Advanced Roles',
  unitCount: 4,
  priceAud: 995,
  durationLabel: '16 weeks part-time',
};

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
    summary: 'Operational hygiene, phishing drills, and practical staff habits.',
  },
  {
    code: 'BSBXTW401',
    title: 'Lead and facilitate a team',
    category: 'Core',
    summary: 'Running technical stand-ups, incident handovers, and clear ownership.',
  },
  {
    code: 'ICTICT517',
    title: 'Match ICT needs with the strategic direction of the organisation',
    category: 'Core',
    summary: 'Prioritising controls and spend against actual business risk.',
  },
  {
    code: 'ICTICT532',
    title: 'Apply IP, ethics and privacy in ICT environments',
    category: 'Core',
    summary: 'Australian Privacy Principles, lawful testing boundaries, and handling sensitive data.',
  },
  {
    code: 'ICTSAS527',
    title: 'Manage client problems',
    category: 'Core',
    summary: 'Root-cause triage, ticket escalation, and clean closure notes.',
  },
  {
    code: 'ICTCYS407',
    title: 'Gather, analyse and interpret threat data',
    category: 'Cyber Security Specialisation',
    interactive: true,
    summary: 'Collect multi-source telemetry, separate real attacks from operational noise, and produce risk-ranked remediation reports.',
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
    summary: 'Threat modelling, zero-trust boundaries, and architecture reviews.',
  },
  {
    code: 'ICTSAS524',
    title: 'Develop, implement and evaluate an incident response plan',
    category: 'Cyber Security Specialisation',
    summary: 'Containment playbooks, evidence preservation, and post-incident reviews.',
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

export const ICTCYS407_LESSONS: CurriculumLesson[] = [
  {
    id: 'lesson-1-1',
    code: '1.1',
    title: 'Scope, policy and Australian privacy law',
    estimatedHours: 8,
    pcMapping: 'Element 1 (1.1, 1.3)',
    lead: 'Good threat hunting starts before you open a SIEM. If your log pipeline quietly hoards plaintext passwords, session cookies, or Medicare numbers, you have turned a defensive tool into an extra breach surface.',
    blocks: [
      {
        type: 'prose',
        heading: 'Working scenario: Harbourline Freight',
        paragraphs: [
          'Throughout this unit you are stepping into a junior SOC analyst role at Harbourline Freight, a Sydney logistics SaaS business that recently migrated its core booking API into AWS Sydney (ap-southeast-2).',
          'Before you ingest telemetry from production routers, reverse proxies, and API gateways, you need written confirmation from Engineering and Legal on what can be captured, how long it is kept, and which fields must be scrubbed in transit.',
        ],
      },
      {
        type: 'prose',
        heading: 'Australian legal boundaries you actually hit in practice',
        paragraphs: [
          'Under the Privacy Act 1988 (Cth) and the Australian Privacy Principles (specifically APP 11), organisations must take reasonable steps to protect personal information from misuse and unauthorised access. Collecting raw HTTP request bodies across every endpoint almost always captures customer names, tokens, and login passwords unless you explicitly mask them.',
          'When telemetry confirms unauthorised access to personal data (such as a bulk customer export leaving an API gateway), the Notifiable Data Breaches (NDB) scheme requires a rapid assessment of whether the incident is likely to cause serious harm, with notification to the OAIC and affected individuals if it meets that threshold.',
        ],
      },
      {
        type: 'code',
        label: 'nginx-waf log scrubbing filter (Fluent Bit / Lua pre-ingest)',
        language: 'nginx',
        content: `# Strip Authorization tokens and login passwords before shipping to SIEM
map $http_authorization $masked_auth {
  default                   "none";
  "~^Bearer\\s+(.{6}).+$"   "Bearer $1...REDACTED";
}

log_format soc_json escape=json
  '{"ts":"$time_iso8601","src":"$remote_addr","uri":"$uri",'
  '"status":$status,"bytes":$body_bytes_sent,"auth":"$masked_auth"}';`,
      },
      {
        type: 'callout',
        title: 'Field note from Sydney engagements',
        body: 'In roughly half of the mid-market web apps we test, an engineering team turned on verbose debug logging during a release and forgot to disable it. Six months later, every user password reset token is sitting unencrypted in a shared log bucket.',
      },
    ],
    check: {
      id: 'check-1-1',
      prompt:
        'Harbourline’s API team offers to forward raw, unmasked HTTP headers and POST bodies from /api/v1/login directly into the SIEM so analysts can debug failures faster. What is the right call?',
      options: [
        'Accept the raw feed temporarily because SIEM indices are internal and exempt from privacy rules.',
        'Mask credentials and bearer tokens at the collector before ingestion while preserving status codes, source IPs, user-agents, and sanitised error indicators.',
        'Turn off authentication logging altogether so no credentials can ever touch disk.',
      ],
      correctIndex: 1,
      explanation:
        'Masking secrets before ingestion preserves investigative value (IPs, timing, HTTP 500s, rule triggers) without turning the SIEM into a store of live customer passwords and tokens.',
    },
  },
  {
    id: 'lesson-1-2',
    code: '1.2',
    title: 'Network sensors and log pipelines',
    estimatedHours: 9,
    pcMapping: 'Element 1 (1.2, 1.4)',
    lead: 'A single log source rarely tells the whole story. A firewall shows that traffic crossed the edge, a reverse proxy shows the URI and status code, and a bastion shows whether the shell login actually succeeded.',
    blocks: [
      {
        type: 'prose',
        heading: 'Mapping Harbourline’s five telemetry sources',
        paragraphs: [
          'Before building an investigation dataset, map every choke point a packet passes through. If an attacker hits the login API or scrapes an internal export endpoint, you want at least two independent logs to corroborate the event.',
        ],
      },
      {
        type: 'table',
        heading: 'Production telemetry inventory (ap-southeast-2)',
        headers: ['Source', 'Host / IP', 'What it captures', 'Blind spots'],
        rows: [
          [
            'edge-fw',
            'Perimeter firewall',
            'L3/L4 allow/deny, port sweeps, egress volumes',
            'Cannot inspect encrypted HTTPS payloads',
          ],
          [
            'nginx-waf',
            '10.0.0.45:443',
            'HTTP method, URI, status code, request body alerts',
            'Does not see direct SSH or east-west DB calls',
          ],
          [
            'sshd-bastion',
            '10.0.0.12:22',
            'SSH auth attempts, usernames, key fingerprints',
            'Only covers bastion host, not app layer',
          ],
          [
            'api-gw',
            '10.0.0.22:443',
            'API routes, service token IDs, response byte sizes',
            'Assumes valid token means authorised caller',
          ],
          [
            'dns-internal',
            '10.0.0.53:53',
            'Zone syncs, internal lookups, outbound domain queries',
            'Misses direct IP-to-IP connections',
          ],
        ],
      },
      {
        type: 'code',
        label: 'Why UTC + NTP sync matters across hosts',
        language: 'log',
        content: `2026-12-28T02:14:04Z sshd-bastion sshd[5101]: Failed password for root from 203.0.113.88 port 51922 ssh2
2026-12-28T02:14:06Z sshd-bastion sshd[5102]: Failed password for admin from 203.0.113.88 port 51924 ssh2
2026-12-28T02:14:09Z edge-fw      kernel: [FW-RATE] src=203.0.113.88 dst=10.0.0.12 dpt=22 pkts=48 action=DROP`,
      },
      {
        type: 'prose',
        paragraphs: [
          'Notice how both sensors log in UTC (`Z`). If `sshd-bastion` is left on local Sydney time (+11:00) or drifts by even five minutes without `chronyd` / NTP, correlating an SSH burst against a perimeter firewall drop becomes error-prone and can cause analysts to miss chained activity.',
        ],
      },
    ],
    check: {
      id: 'check-1-2',
      prompt:
        'During an incident review you see a suspicious 18 MB outbound transfer on edge-fw, but edge-fw cannot tell you which API route or credential was used. Which source should you correlate next?',
      options: [
        'dns-internal, because DNS logs include full HTTPS response bodies.',
        'api-gw, matching the same UTC timestamp window and destination IP to inspect the route, status code, and token identifier.',
        'Ignore the transfer because edge-fw allowed it on TCP port 443.',
      ],
      correctIndex: 1,
      explanation:
        'Perimeter firewalls log L3/L4 metadata only. Correlating timestamps against the API gateway reveals the exact URI, HTTP status, and calling credential.',
    },
  },
  {
    id: 'lesson-1-3',
    code: '1.3',
    title: 'Querying logs and establishing baselines',
    estimatedHours: 9,
    pcMapping: 'Element 2 (2.1, 2.2, 2.4)',
    lead: 'Most alerts look harmless in isolation and most real compromises hide in plain sight behind a 200 OK. You find anomalies by knowing what normal looks like for that host and hour.',
    blocks: [
      {
        type: 'prose',
        heading: 'Three quick pivots every SOC analyst runs first',
        paragraphs: [
          'Start with rare HTTP status codes (500s on authentication routes often mean an attacker broke an unparameterised SQL query), high-frequency failures from one source IP over a 10-second slice, and unusually large 200 OK responses leaving an API outside normal service-to-service subnets.',
          'Try the interactive mini-filter below on a 6-row sample from Harbourline’s API gateway. Notice how filtering by response size or non-internal source IPs surfaces the outlier immediately.',
        ],
      },
      {
        type: 'mini-query',
      },
      {
        type: 'callout',
        title: 'Watch the byte count, not just the HTTP status',
        body: 'Junior analysts often filter exclusively for 401, 403, and 500 errors. A stolen service token returns 200 OK. The tell is an external IP calling an internal-only export route and pulling megabytes instead of kilobytes.',
      },
    ],
    check: {
      id: 'check-1-3',
      prompt:
        'An API endpoint normally returns 4–18 KB JSON payloads to internal host 10.0.0.45. At 02:19 UTC an external IP receives a 200 OK response of 18.4 MB from /api/v1/clients/export. What does the 200 OK tell you?',
      options: [
        'The request was harmless because no error occurred.',
        'The server accepted the caller’s credential and actually served the data, raising urgency compared to a blocked 401.',
        'The SIEM ingestion pipeline corrupted the byte counter.',
      ],
      correctIndex: 1,
      explanation:
        'A 200 OK on an unauthorised bulk export confirms active data access rather than a failed probe.',
    },
  },
  {
    id: 'lesson-1-4',
    code: '1.4',
    title: 'Triage: true threats vs. operational noise',
    estimatedHours: 10,
    pcMapping: 'Element 2 (2.3, 2.4)',
    lead: 'Escalating an authorised internal vulnerability scanner at 2:30 am wakes up the wrong people and erodes trust in the SOC. Missing a real breach because you assumed it was noise is worse. Verification is the bridge between the two.',
    blocks: [
      {
        type: 'prose',
        heading: 'How to verify before you escalate',
        paragraphs: [
          'Every mature operations team maintains two living references: an Asset Register (which internal IPs belong to load balancers, jump boxes, and scanners) and a Change Register (approved maintenance windows and ticket IDs).',
          'When you see sequential port probing from an internal IP like 10.0.0.250 at 02:11 UTC, do not guess. Check the Asset Register for host ownership, then cross-check the Change Register to confirm the timestamp falls inside an approved window.',
        ],
      },
      {
        type: 'table',
        heading: 'Signal vs. operational noise checklist',
        headers: ['Observed behaviour', 'Check first', 'Typical classification'],
        rows: [
          [
            'Repeated GET /healthz from 192.168.1.15',
            'Asset Register (ALB health checker)',
            'Benign false positive',
          ],
          [
            'Port sweep from 10.0.0.250 at 02:11 UTC',
            'Change Register (e.g. CHG-4192 window)',
            'Benign false positive if window matches',
          ],
          [
            'POST /api/v1/login -> 500 with SQL syntax in body',
            'Raw request payload & DB error trace',
            'True threat (injection attempt)',
          ],
          [
            '40+ SSH password failures in 10s from external IP',
            'Bastion auth policy & external ASN',
            'True threat (brute force)',
          ],
          [
            'Prod service token used from external IP',
            'Allowed egress CIDR & export byte count',
            'True threat (credential compromise)',
          ],
        ],
      },
      {
        type: 'prose',
        paragraphs: [
          'Never delete false-positive rows from the SIEM dataset. Mark them verified benign with the supporting ticket number (for example, CHG-4192) so a second analyst or auditor can trace why you chose not to page on-call.',
        ],
      },
    ],
    check: {
      id: 'check-1-4',
      prompt:
        'You spot a port sweep from internal host 10.0.0.250 across ports 22, 80, 443, and 5432 at 02:11 UTC. The Change Register lists CHG-4192 authorising Nessus scanning from 10.0.0.250 between 02:00 and 03:00 UTC. How should you record it?',
      options: [
        'Flag it as a critical lateral-movement breach and isolate 10.0.0.250 immediately.',
        'Verify the host and window against CHG-4192, classify the event as a benign false positive, and note the change ticket in your triage report.',
        'Purge the rows from the log archive so weekly alert counts stay clean.',
      ],
      correctIndex: 1,
      explanation:
        'Checking the Change Register prevents false escalation while keeping a complete audit trail for review.',
    },
  },
  {
    id: 'lesson-1-5',
    code: '1.5',
    title: 'Risk rating, containment and reporting',
    estimatedHours: 9,
    pcMapping: 'Element 3 (3.1, 3.2, 3.3, 3.4, 3.5)',
    lead: 'Telling an engineering lead to "improve security and block bad IPs" wastes everyone’s time. A useful triage report ranks risk plainly, separates immediate containment from permanent fixes, and lands in the right hands.',
    blocks: [
      {
        type: 'table',
        heading: 'Simple likelihood vs. impact rating guide',
        headers: ['Threat pattern', 'Likelihood', 'Impact', 'Priority'],
        rows: [
          [
            'Active external data export using leaked service token (200 OK)',
            'Confirmed active',
            'Critical (customer PII / NDB exposure)',
            'P1 — Contain now',
          ],
          [
            'SQL injection triggering HTTP 500 on login endpoint',
            'High',
            'Critical (auth bypass / DB dump)',
            'P1 — Block & patch',
          ],
          [
            'High-velocity SSH brute force against bastion port 22',
            'High',
            'High (shell access if weak password exists)',
            'P2 — Harden & block',
          ],
        ],
      },
      {
        type: 'code',
        label: 'Concrete remediation vs. vague advice',
        language: 'text',
        content: `Weak:  "Fix SQL injection and secure SSH."

Strong:
1. Immediate containment (0–30 mins):
   - Revoke and rotate svc_client_secret_prod_v2; block 198.51.100.5 and 203.0.113.88 at edge-fw.
   - Switch WAF rule OWASP-CRS-942100 from detection to block mode for /api/v1/login.
2. Root-cause engineering fixes (24–72 hrs):
   - Replace string-concatenated SQL in auth handler with parameterised prepared statements.
   - Set PasswordAuthentication no and PermitRootLogin no in /etc/ssh/sshd_config; enforce ED25519 keys + fail2ban.
   - Restrict service-account tokens to internal VPC egress CIDRs and audit records exported at 02:19 UTC.`,
      },
      {
        type: 'prose',
        heading: 'Closing the loop with stakeholders',
        paragraphs: [
          'Document your findings in a structured report with timestamps, IPs, and exact log IDs, then distribute it to the SOC Lead, Infrastructure Engineering, and (where client data left the perimeter) Privacy / Legal for Notifiable Data Breaches review.',
        ],
      },
    ],
    check: {
      id: 'check-1-5',
      prompt:
        'Which containment action must happen first when logs confirm an external IP used Bearer svc_client_secret_prod_v2 to pull an 18.4 MB export?',
      options: [
        'Schedule a quarterly penetration test for next month.',
        'Revoke and rotate the exposed bearer token, block the external IP, and begin auditing which client records were returned.',
        'Ask staff to update their workstation antivirus definitions.',
      ],
      correctIndex: 1,
      explanation:
        'Stopping ongoing access requires revoking the compromised credential immediately, blocking the egress IP, and scoping data exposure.',
    },
  },
];

export const AT1_WRITTEN_QUESTIONS: WrittenQuestion[] = [
  {
    id: 'at1_q1',
    label: 'Question 1 — Collection policy & privacy',
    pcRef: 'PC 1.1, 1.3',
    prompt:
      'Harbourline’s developers want to log full raw HTTP POST bodies and Authorization headers on /api/v1/login into the SIEM. Explain why organisational policy and the Privacy Act 1988 (Cth) require scrubbing these fields before ingestion, and state what metadata you should keep instead.',
    guidance: 'Reference privacy/APP obligations, credential exposure risk, and safe log fields to retain.',
    expectedConcepts: [
      /privacy|app|personal|secret|password|token|credential|mask|scrub|redact/i,
      /ip|status|timestamp|uri|meta|header|rule/i,
    ],
    conceptSummary: 'privacy/secret scrubbing rationale and retained metadata fields',
  },
  {
    id: 'at1_q2',
    label: 'Question 2 — Dataset reliability & clock drift',
    pcRef: 'PC 1.4, 2.2',
    prompt:
      'During an incident investigation you notice sshd-bastion timestamps are 14 minutes ahead of edge-fw. Explain how clock drift impacts threat analysis reliability and how you confirm consistency across log sources.',
    guidance: 'Mention event correlation, timeline reconstruction, NTP/chronyd, and UTC standardisation.',
    expectedConcepts: [
      /ntp|utc|sync|clock|chrony|time/i,
      /correlat|timeline|order|sequence|reliab|consisten|chain/i,
    ],
    conceptSummary: 'UTC/NTP synchronisation and multi-source timeline correlation',
  },
  {
    id: 'at1_q3',
    label: 'Question 3 — Verifying false positives without hiding evidence',
    pcRef: 'PC 2.3, 2.4',
    prompt:
      'An internal IP (10.0.0.250) scans multiple ports across the production subnet at 02:11 UTC. Describe the steps you take to verify whether this is a false positive or lateral movement, and explain why the rows must remain in the dataset.',
    guidance: 'Cover Asset Register, Change Register / approved ticket window, and preserving the audit trail.',
    expectedConcepts: [
      /change|ticket|chg|window|asset|register|scanner|nessus|authoris/i,
      /audit|retain|keep|preserv|delete|document|record/i,
    ],
    conceptSummary: 'Asset/Change Register verification and log preservation',
  },
  {
    id: 'at1_q4',
    label: 'Question 4 — Escalation and stakeholder distribution',
    pcRef: 'PC 3.1, 3.2, 3.5',
    prompt:
      'If SIEM telemetry confirms an external IP exported 18.4 MB of client records using a leaked production token, who must receive your triage report and what Australian breach obligation should Legal/Privacy assess?',
    guidance: 'Name technical and governance recipients (SOC/Engineering/Privacy) plus Notifiable Data Breaches (NDB / OAIC).',
    expectedConcepts: [
      /soc|engineer|infra|lead|legal|privacy|management|security/i,
      /ndb|notifiable|oaic|breach|serious harm|privacy act/i,
    ],
    conceptSummary: 'stakeholder distribution and Notifiable Data Breaches (NDB) review',
  },
];

export const LIVE_CALL_SLOTS = [
  'Thu 31 Dec · 10:30 AEST (David Kowalski)',
  'Thu 31 Dec · 14:00 AEST (David Kowalski)',
  'Fri 01 Jan · 09:30 AEST (David Kowalski)',
];

import type { CurriculumModule } from '../../types';

export const MODULES_5_TO_6: CurriculumModule[] = [
  {
    index: 5,
    id: 'mod-5',
    code: 'MODULE 5',
    title: 'Reliability, False Positives & False Negatives',
    nominalHours: 4,
    sections: [
      {
        id: 'sec-5-1',
        moduleIndex: 5,
        code: '5.1',
        title: 'Data Quality Audits: Clock Skew, NAT & Drop Gaps',
        readMinutes: 20,
        nominalHours: 2,
        sectionType: 'Core Theory',
        pcMapping: 'PC 2.2, 2.4',
        summary:
          'Auditing an ingested SIEM dataset for reliability defects before drawing investigative conclusions.',
        blocks: [
          {
            type: 'prose',
            id: 'reliability-checks',
            heading: 'Four reliability defects that corrupt incident timelines',
            paragraphs: [
              'PC 2.2 requires obtaining and analysing results for reliability and consistency before signing off findings. If you treat corrupted or incomplete logs as gospel, your timeline falls apart under executive or legal scrutiny.',
              'Before starting threat triage on any dataset, run a quick four-point data reliability audit across your ingested table:',
            ],
          },
          {
            type: 'table',
            id: 'reliability-defects-table',
            heading: 'Dataset reliability & consistency audit checklist',
            headers: ['Defect Type', 'How it Appears in SIEM Data', 'Analyst Action'],
            rows: [
              [
                'NTP Clock Skew / Timezone Misconfiguration',
                'Host emits +11:00 local time labelled as Z, or w32tm drifts +420s ahead of firewall session start.',
                'Calculate exact offset against NTP-verified edge firewall, document skew in report Section 1, and normalise timeline.',
              ],
              [
                'Duplicate Forwarder Replay',
                'Identical event_id, timestamp, and byte count indexed twice after a Winlogbeat/syslog buffer retry.',
                'De-duplicate by event hash/record ID before counting failed logins or bytes exfiltrated.',
              ],
              [
                'Payload Truncation',
                'UDP 514 syslog cuts lines at 1,024 bytes, chopping off the end of long SQLi or PowerShell command lines.',
                'Flag truncation gap and recommend upgrading forwarder transport to TCP/TLS RFC 5424 with 8–64 KB max message size.',
              ],
              [
                'Unattributed Reverse-Proxy / NAT IP',
                'Web server logs load-balancer IP 10.20.0.15 for every customer instead of reading X-Forwarded-For.',
                'Correlate against ALB/WAF logs and fix real_ip_header / X-Forwarded-For parsing.',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Spotting a clock-skew + duplicate replay anomaly on dc-syd-01',
            language: 'log',
            content: `2026-12-28T02:18:04Z dc-syd-01 winlogbeat[2044]: record_id=994812 EventID=4624 user="svc_sql" logon_type=3 host_clock_offset_sec=+192 note="NTP_UNSYNCED_LOCAL_CMOS"
2026-12-28T02:18:04Z dc-syd-01 winlogbeat[2044]: record_id=994812 EventID=4624 user="svc_sql" logon_type=3 host_clock_offset_sec=+192 note="RETRY_DUPLICATE_BATCH"`,
          },
        ],
        challenge: {
          id: 'chal-5-1',
          mode: 'flag',
          prompt:
            'In the dc-syd-01 reliability snippet above, how many seconds (`host_clock_offset_sec`, numeric value only) has the Domain Controller’s clock drifted?',
          placeholder: 'e.g. 192',
          acceptedAnswers: ['192', '+192'],
          hint: 'Inspect `host_clock_offset_sec=` on the dc-syd-01 event lines.',
          explanation:
            'dc-syd-01 drifted +192 seconds (3m 12s) and emitted a duplicate record_id=994812 on forwarder retry. Both anomalies must be noted in a dataset reliability audit.',
        },
      },
      {
        id: 'sec-5-2',
        moduleIndex: 5,
        code: '5.2',
        title: 'False Positives vs. False Negatives: Worked Triage Cases',
        readMinutes: 20,
        nominalHours: 2,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.3, 2.4',
        summary:
          'Separating noisy benign alerts from genuine attacks while hunting for dangerous false negatives hidden by passive WAFs or low-rate thresholds.',
        blocks: [
          {
            type: 'table',
            id: 'fp-vs-fn-table',
            heading: 'Comparing False Positives and False Negatives in SOC Operations',
            headers: ['Dimension', 'False Positive (FP)', 'False Negative (FN)'],
            rows: [
              [
                'Definition',
                'An alert fires on benign, authorised activity.',
                'Malicious activity occurs in the environment, but no alert fires (or it is dismissed).',
              ],
              [
                'Real Portside Example',
                'Internal Nessus host 10.20.99.50 sweeps ports 22/80/443 during approved CAB window CHG-4812.',
                'WAF rule OWASP-CRS-942100 is left in DETECT_ONLY mode, or an API export returns 200 OK using a stolen valid token.',
              ],
              [
                'Operational Risk',
                'Alert fatigue, wasted after-hours callouts, accidental blocking of production scanners or CI/CD runners.',
                'Uncontained data breach, prolonged attacker dwell time, missed NDB statutory reporting obligations.',
              ],
              [
                'Correct Verification Step',
                'Cross-check Asset Register + Change Register (exact IP, ports, and UTC window) and tag Benign with CHG ID.',
                'Proactively hunt raw logs by byte outliers, rare ASNs, HTTP 500->200 transitions, and WLC deauth spikes.',
              ],
            ],
          },
          {
            type: 'callout',
            variant: 'practice',
            title: 'An authorised scanner IP is ONLY a false positive inside its approved scope',
            body: 'Check all three parameters on a CAB ticket: Source IP, Target Scope, and UTC Window. If sec-nessus-01 (10.20.99.50) is approved for 02:00–03:00 UTC internal scanning, a connection from 10.20.99.50 to an external Russian VPS at 04:40 UTC is NOT a false positive—it means your vulnerability scanner itself was compromised!',
          },
        ],
        challenge: {
          id: 'chal-5-2',
          mode: 'mcq',
          prompt:
            'Which scenario below is a dangerous FALSE NEGATIVE that an analyst must catch during manual log hunting?',
          options: [
            'AWS Application Load Balancer 10.20.0.15 requesting GET /healthz every 30 seconds.',
            'An attacker using a valid leaked production bearer token from external IP 198.51.100.5 to download 18.4 MB of client data with HTTP 200 OK, triggering zero authentication-failure alerts.',
            'An approved nightly database backup running inside ticket CHG-4809.',
          ],
          correctIndex: 1,
          explanation:
            'Because the stolen token is cryptographically valid, standard auth-failure rules stay silent—creating a false negative unless egress CIDR/byte-volume rules or manual threat hunts catch it.',
        },
      },
    ],
  },
  {
    index: 6,
    id: 'mod-6',
    code: 'MODULE 6',
    title: 'Risk Assessment, Remediation & Stakeholder Reporting',
    nominalHours: 4,
    sections: [
      {
        id: 'sec-6-1',
        moduleIndex: 6,
        code: '6.1',
        title: '5x5 Risk Matrix & Business Function Impact',
        readMinutes: 15,
        nominalHours: 1.5,
        sectionType: 'Interactive Lab',
        pcMapping: 'PC 3.2 · KE Impact of Threats on Business Functions',
        summary:
          'Scoring confirmed threats across Likelihood × Impact and translating technical indicators into concrete business-function consequences.',
        blocks: [
          {
            type: 'prose',
            id: 'business-impact',
            heading: 'Connecting log lines to real business functions',
            paragraphs: [
              'Boards and operations directors do not fund fixes because "CRS-942100 fired". They act when you explain how a threat disrupts core business functions: cold-chain dispatch availability, customer privacy obligations, contractual SLAs, financial settlement, and brand trust.',
              'Explore the 5×5 Likelihood × Impact diagram and interactive scenario scorer below.',
            ],
          },
          {
            type: 'diagram',
            id: 'risk-matrix-diagram',
            diagramId: 'risk-matrix',
            caption:
              'Figure 6.1: Standard 5×5 Qualitative Cyber Risk Matrix mapping Likelihood and Business Impact to P1–P4 response SLAs.',
          },
          {
            type: 'widget',
            widgetId: 'risk-calculator',
          },
        ],
        challenge: {
          id: 'chal-6-1',
          mode: 'mcq',
          prompt:
            'A 600 Mbps UDP/SYN DDoS flood saturates Portside’s booking portal (503 Service Unavailable) during peak morning Port Botany truck slot allocations. Which primary business function impact should lead your executive risk assessment?',
          options: [
            'Operational outage halting freight slot dispatch and breaching cold-chain SLA penalties, paired with immediate customer-facing service degradation.',
            'Minor cosmetic typo on the intranet footer.',
            'Long-term archival tape wear.',
          ],
          correctIndex: 0,
          explanation:
            'DDoS primarily strikes operational availability, halting time-critical dispatch workflows and triggering contractual SLA penalties.',
        },
      },
      {
        id: 'sec-6-2',
        moduleIndex: 6,
        code: '6.2',
        title: 'Engineering-Ready Containment & Remediation Plans',
        readMinutes: 15,
        nominalHours: 1,
        sectionType: 'Core Theory',
        pcMapping: 'PC 3.3',
        summary:
          'Structuring immediate containment, root-cause fixes, owners, and post-change verification steps that engineers can execute without guesswork.',
        blocks: [
          {
            type: 'prose',
            id: 'remediation-craft',
            heading: 'Four columns every remediation recommendation needs',
            paragraphs: [
              'Never hand an engineering team a bullet list that says "harden SSH and fix SQLi". Separate Urgent Containment (0–30 minutes, focused on stopping active bleeding) from Root-Cause Eradication & Hardening (24–72 hours), and assign an explicit Owner and Verification Test to every row.',
            ],
          },
          {
            type: 'table',
            id: 'remediation-blueprint',
            heading: 'Actionable remediation specification pattern',
            headers: ['Threat', 'Containment (0–30m)', 'Root-Cause Fix (24–72h)', 'Verification Check'],
            rows: [
              [
                'SQL Injection',
                'Switch WAF CRS-942100 to BLOCK; block attacker IP at fw-perim-syd-01; rotate DB app password.',
                'Refactor SQL string concatenation to parameterised prepared statements; strip verbose DB errors.',
                'Replay sqlmap / UNION test against staging & prod WAF; confirm HTTP 403 + zero DB syntax errors.',
              ],
              [
                'Leaked API Token',
                'Revoke compromised token ID immediately; block external source IP; pull audit log of accessed rows.',
                'Bind service tokens to private VPC/NAT CIDR allowlists; move secrets to AWS Secrets Manager + short TTL.',
                'Attempt token replay from external IP -> confirm HTTP 401/403 and SIEM alert trigger.',
              ],
              [
                'SSH Brute Force',
                'Drop attacker IP/24 at edge-rtr-syd-01 / fw-perim-syd-01; terminate any active rogue pty.',
                'Set PasswordAuthentication no & PermitRootLogin no in sshd_config; require ED25519 + WireGuard/VPN.',
                'Run ssh -o PreferredAuthentications=password against bastion-01 -> confirm immediate Permission denied.',
              ],
              [
                'Wi-Fi Evil Twin',
                'Physically locate & remove rogue transmitter near dock; force password reset + session revoke for affected user.',
                'Enable 802.11w PMF (mandatory) on WLC; migrate 802.1X from PEAP-MSCHAPv2 to EAP-TLS certificates.',
                'Send test deauth frame in lab -> confirm client remains associated and rejects untrusted RADIUS cert.',
              ],
              [
                'UDP/SYN DDoS',
                'Activate ISP BGP Flowspec / upstream Anycast DDoS scrubbing; enforce edge UDP rate policer + SYN cookies.',
                'Place public portal behind CDN/WAF Anycast edge; hide origin IP 203.0.113.10 from direct internet hits.',
                'Verify direct-to-origin non-CDN packets drop at edge-rtr-syd-01 ACL.',
              ],
            ],
          },
        ],
        challenge: {
          id: 'chal-6-2',
          mode: 'mcq',
          prompt:
            'After rotating a leaked production service bearer token, what architectural hardening step prevents a future leaked service token from being replayed from an overseas VPS?',
          options: [
            'Renaming the HTTP header from Authorization to X-Token.',
            'Binding service-account tokens to an explicit source IP / private VPC CIDR allowlist and enforcing short-lived rotated credentials.',
            'Increasing the API response page limit from 50,000 to 500,000.',
          ],
          correctIndex: 1,
          explanation:
            'Network/CIDR binding ensures that even if a service token leaks in a CI log, requests originating outside approved internal/partner subnets are rejected at the API gateway.',
        },
      },
      {
        id: 'sec-6-3',
        moduleIndex: 6,
        code: '6.3',
        title: 'Stakeholder Reporting & Annotated Reference Report',
        readMinutes: 20,
        nominalHours: 1.5,
        sectionType: 'Case Study',
        pcMapping: 'PC 3.1, 3.4, 3.5',
        summary:
          'Tailoring your findings for executives, engineers, and privacy officers, illustrated with a complete annotated post-incident reference report.',
        blocks: [
          {
            type: 'prose',
            id: 'audience-tailoring',
            heading: 'One investigation, three audiences (PC 3.1 & 3.5)',
            paragraphs: [
              'Distributing documentation according to organisational procedures means matching detail and classification handling (e.g. TLP:AMBER+STRICT) to each recipient’s role: Executives need business impact, containment status, and regulatory exposure in 150 words; Engineers need exact UTC timestamps, event IDs, IPs, and config diffs; Legal/Privacy needs the exact count and sensitivity of personal records accessed to run an NDB serious-harm assessment.',
              'Study the complete annotated reference report below (drawn from an earlier Q3 Melbourne depot phishing incident) to see the structure expected in Assessment Task 3.',
            ],
          },
          {
            type: 'code',
            label: 'Annotated Reference Report — INC-2026-0819 (Melbourne Depot VPN Spray)',
            language: 'markdown',
            content: `# THREAT DATA ANALYSIS & INCIDENT REPORT — INC-2026-0819
Classification: TLP:AMBER+STRICT | Author: T. Gallagher (SOC) | Verified UTC Window: 2026-09-14 15:00–16:30Z

## 1. Dataset Scope & Reliability Audit (PC 1.1–1.4, 2.2)
Ingested 1,420 events from mel-fw-01, entra-id-sso, and mel-filesrv-02 under POL-SEC-04 (PII masked).
Reliability finding: mel-filesrv-02 clock lagged -48s behind NTP; offset corrected prior to correlation.

## 2. Confirmed Discrepancies & False Positives Excluded (PC 2.3–2.4, 3.2)
- [CONFIRMED THREAT — HIGH RISK (Likelihood: Likely, Impact: Major)] Low-rate password spray from 45.155.205.19 across 64 depot accounts (1 attempt/account every 25m), succeeding on legacy non-MFA contractor account c.bates@portside.com.au at 15:44:12Z. Business impact: unauthorised read of 14 freight manifests on mel-filesrv-02 (no customer PII/NDB data present).
- [FALSE POSITIVE — BENIGN] High SMB volume from 10.40.8.20 verified against Veeam backup ticket CHG-3904.

## 3. Action Steps, Remediation & Verification (PC 3.3)
- Immediate (Completed 16:05Z): Disabled c.bates account, revoked Entra refresh tokens, blocked 45.155.205.0/24 on mel-fw-01.
- Permanent (Owner: IAM Lead, Due 48h): Remove legacy MFA exemption group; enforce FIDO2/Authenticator across all contractor accounts; deploy cross-account spray rule (>15 distinct users failing from 1 ASN/30m).

## 4. Stakeholder Distribution (PC 3.1, 3.5)
Distributed via encrypted SOC portal to: SOC Lead, IAM Engineering, Melbourne Depot Operations Manager. Legal/Privacy notified (closed: zero personal information accessed).`,
          },
        ],
        challenge: {
          id: 'chal-6-3',
          mode: 'mcq',
          prompt:
            'You have now reviewed all 7 modules! Ready check: why does the reference report above apply TLP:AMBER+STRICT and distribute tailored summaries strictly to authorised internal stakeholders?',
          options: [
            'To comply with organisational confidentiality procedures (PC 3.5), preventing active vulnerability details, internal IPs, and breach evidence from leaking outside need-to-know responders.',
            'Because TLP:AMBER means the report can be posted on public social media.',
            'To avoid documenting remediation owners.',
          ],
          correctIndex: 0,
          explanation:
            'TLP:AMBER+STRICT restricts distribution exclusively to the named organisation’s authorised responders and governance owners in line with PC 3.5.',
        },
      },
    ],
  },
];

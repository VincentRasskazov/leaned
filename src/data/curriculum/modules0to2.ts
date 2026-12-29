import type { CurriculumModule } from '../../types';

export const MODULES_0_TO_2: CurriculumModule[] = [
  {
    index: 0,
    id: 'mod-0',
    code: 'MODULE 0',
    title: 'Unit Orientation & Workplace Brief',
    nominalHours: 4,
    sections: [
      {
        id: 'sec-0-1',
        moduleIndex: 0,
        code: '0.1',
        title: 'Portside Freight Systems & Network Architecture',
        readMinutes: 15,
        nominalHours: 2,
        sectionType: 'Case Study',
        pcMapping: 'PC 1.2 · Unit Context',
        summary:
          'Meet the simulated Sydney workplace you will defend across this unit, inspect its hybrid network topology, and see where every sensor sits along the packet path.',
        blocks: [
          {
            type: 'prose',
            id: 'workplace-brief',
            heading: 'Simulated workplace: Portside Freight Systems Pty Ltd',
            paragraphs: [
              'Across ICTCYS407 you operate as a Tier-2 SOC Analyst contracted to Portside Freight Systems Pty Ltd, a 210-person container and cold-chain logistics operator headquartered in Alexandria, NSW, with depot links into Port Botany and workloads hosted in AWS Sydney (ap-southeast-2).',
              'Portside runs a hybrid environment: an on-premise Alexandria headquarters (corporate Windows Active Directory, 802.1X enterprise Wi-Fi, and Zebra warehouse scanners) peered over redundant IPsec/Direct Connect links to a production VPC hosting its customer booking portal and partner dispatch API.',
            ],
          },
          {
            type: 'diagram',
            id: 'topology-diagram',
            diagramId: 'network-topology',
            caption:
              'Figure 0.1: Portside Freight Systems hybrid network and sensor placement across Alexandria HQ and AWS ap-southeast-2.',
          },
          {
            type: 'table',
            id: 'sensor-inventory',
            heading: 'Authoritative telemetry emitters in scope',
            headers: ['Device ID', 'IP / Subnet', 'Role', 'Log Format'],
            rows: [
              [
                'edge-rtr-syd-01',
                '203.0.113.2 /29',
                'BGP edge router & NetFlow v9 exporter',
                'Syslog + NetFlow v9',
              ],
              [
                'fw-perim-syd-01',
                '10.20.0.1',
                'Stateful perimeter firewall & NAT gateway',
                'CEF / Syslog',
              ],
              [
                'waf-app-01',
                '10.20.10.45 (DMZ)',
                'Reverse proxy & OWASP CRS web firewall',
                'JSON access + alert log',
              ],
              [
                'api-gw-01',
                '10.20.10.22 (App)',
                'Partner & client REST API gateway',
                'Structured JSON',
              ],
              [
                'bastion-01',
                '10.20.4.12 (Mgmt)',
                'Ubuntu 24.04 administrative SSH jump host',
                'Syslog (/var/log/auth.log)',
              ],
              [
                'dc-syd-01',
                '10.20.20.10 (Corp)',
                'Windows Server 2022 Domain Controller & DNS',
                'Windows Event XML / Winlogbeat',
              ],
              [
                'wlc-syd-hq-01',
                '10.20.30.5 (Wi-Fi)',
                'Alexandria HQ wireless LAN controller (802.1X)',
                'Syslog (802.11 + RADIUS)',
              ],
            ],
          },
          {
            type: 'callout',
            variant: 'practice',
            title: 'In Practice: Why multi-sensor correlation matters',
            body: 'No single box sees an entire intrusion. The edge router sees volumetric UDP floods before the firewall drops state; the WLC sees an Evil Twin deauthentication burst inside the Alexandria carpark that never touches the AWS WAF; and the API gateway records a 200 OK bulk data dump that looks like ordinary HTTPS bytes to the perimeter firewall.',
          },
        ],
        challenge: {
          id: 'chal-0-1',
          mode: 'flag',
          prompt:
            'Inspect the Portside sensor table above. Enter the hostname of the wireless LAN controller monitoring Alexandria HQ 802.1X traffic:',
          placeholder: 'e.g. host-name-01',
          acceptedAnswers: ['wlc-syd-hq-01'],
          hint: 'Check the bottom row of the authoritative telemetry emitters table (10.20.30.5).',
          explanation:
            'wlc-syd-hq-01 (10.20.30.5) emits 802.11 association, deauthentication, rogue AP beacon, and RADIUS authentication telemetry for the Alexandria office.',
        },
      },
      {
        id: 'sec-0-2',
        moduleIndex: 0,
        code: '0.2',
        title: 'Study Plan, Evidence Rules & Workplace Policies',
        readMinutes: 15,
        nominalHours: 2,
        sectionType: 'Core Theory',
        pcMapping: 'Elements 1, 2 & 3 Overview',
        summary:
          'Understand how the 50 nominal study hours are structured, how competency is judged across AT1–AT4, and what Portside’s internal logging policy permits.',
        blocks: [
          {
            type: 'prose',
            id: 'unit-structure',
            heading: 'How this 50-hour Diploma unit is assessed',
            paragraphs: [
              'Vocational competency in ICTCYS407 is not a multiple-choice trivia test. Under the ICT Information and Communications Technology Training Package, you must demonstrate both technical knowledge (legislation, security appliances, SIEM/data-recognition tools, troubleshooting, DDoS, SQLi, Wi-Fi threats, and business impact) and practical execution across router, firewall, and system logs.',
              'Work sequentially through Modules 0 to 6 (~36 hours of guided technical reading, raw log breakdowns, and inline lab checks), then complete the four formal assessment tasks (~14 hours): AT1 Written Knowledge Portfolio (10 questions), AT2 Multi-Source SIEM Workbench (45 raw events), AT3 Formal Threat Intelligence & Incident Report, and AT4 Oral/Walkthrough Verification.',
            ],
          },
          {
            type: 'table',
            id: 'study-allocation',
            heading: 'Nominal hours & assessment breakdown',
            headers: ['Stage', 'Focus', 'Nominal Hours', 'Output'],
            rows: [
              [
                'Modules 0–2',
                'Privacy law, policy scoping, routers, firewalls, OS & Wi-Fi logs',
                '18 hrs',
                '9 section challenges + parser exercise',
              ],
              [
                'Modules 3–4',
                'SIEMs, Suricata/YARA, troubleshooting, SQLi, DDoS, Wi-Fi & creds',
                '18 hrs',
                '8 section challenges + query lab',
              ],
              [
                'Modules 5–6',
                'Reliability audits, FP/FN analysis, 5x5 risk matrix & reporting',
                '8 hrs',
                '5 section challenges + risk matrix',
              ],
              [
                'AT1 – AT4',
                'Written portfolio, 45-event SIEM investigation, report & defence',
                '6 hrs',
                'Formal assessor sign-off (TAE40122)',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Excerpt: Portside Policy POL-SEC-04 (Logging & Incident Handling v3.2)',
            language: 'text',
            content: `1. TIME STANDARD: All network appliances, Linux hosts, Windows servers, and cloud gateways MUST synchronise via chronyd/w32tm to pool.ntp.org and emit timestamps in UTC (ISO-8601).
2. CREDENTIAL & PII REDACTION: Collectors MUST mask HTTP Authorization secrets, plaintext passwords, TFN/Medicare identifiers, and payment card numbers prior to SIEM indexing.
3. FALSE-POSITIVE TRACEABILITY: Analysts MUST NOT delete raw events from SIEM indices. Authorised maintenance activity must be cross-checked against CAB Change Tickets (CHG-xxxx) and tagged Benign with the ticket ID.
4. ESCALATION SLA: Confirmed P1 threats (active data exfiltration, credential compromise, or uncontained availability attack) require verbal + written notification to the SOC Lead within 30 minutes and Privacy Officer review where customer records are exposed.`,
          },
          {
            type: 'callout',
            variant: 'compliance',
            title: 'Academic Integrity & Reasonable Adjustment',
            body: 'All written explanations and incident reports must be your own technical analysis. Assistive pre-screen checks help assessors organise telemetry, while every competency decision (Satisfactory / Not Yet Satisfactory) is made solely by a qualified human trainer and assessor. Learners requiring reasonable adjustment (such as extended live verbal Q&A or assistive screen-reader formats) can arrange adjustments with their assessor prior to submission.',
          },
        ],
        challenge: {
          id: 'chal-0-2',
          mode: 'mcq',
          prompt:
            'Under Portside Policy POL-SEC-04 Clause 3, what must an analyst do after confirming a port sweep came from an approved internal vulnerability scan?',
          options: [
            'Purge the noisy rows from the SIEM index so weekly alert charts remain accurate.',
            'Retain the raw log entries intact and classify them as Benign with the matching CHG-xxxx ticket reference.',
            'Block the internal scanner IP on fw-perim-syd-01 until the next business day.',
          ],
          correctIndex: 1,
          explanation:
            'Raw telemetry is forensic evidence. Deleting rows destroys auditability; tagging them Benign with the verified CHG ticket documents why escalation was not triggered.',
        },
      },
    ],
  },
  {
    index: 1,
    id: 'mod-1',
    code: 'MODULE 1',
    title: 'Governance, Australian Privacy Law & Scoping',
    nominalHours: 7,
    sections: [
      {
        id: 'sec-1-1',
        moduleIndex: 1,
        code: '1.1',
        title: 'Privacy Act 1988, APPs & Notifiable Data Breaches',
        readMinutes: 20,
        nominalHours: 2.5,
        sectionType: 'Core Theory',
        pcMapping: 'PC 1.1 · KE Legislative Requirements',
        summary:
          'How federal privacy legislation shapes what a SOC is allowed to collect, how SIEM indices must be protected, and when log evidence triggers statutory breach assessment.',
        blocks: [
          {
            type: 'prose',
            id: 'privacy-act-context',
            heading: 'Why privacy law applies directly to SIEM indices',
            paragraphs: [
              'Security analysts frequently assume privacy legislation only applies to marketing databases or CRM exports. Under the Privacy Act 1988 (Cth), "personal information" covers any information or opinion about an identified individual, or an individual who is reasonably identifiable. When a reverse proxy logs an email address alongside an IP address, device fingerprint, and consignee delivery address, that SIEM index holds personal information regulated by the Australian Privacy Principles (APPs).',
              'Two APPs matter most during threat collection: APP 3 (only collect personal information reasonably necessary for your lawful functions, such as defending network integrity) and APP 11 (take reasonable steps to protect held information from misuse, interference, loss, and unauthorised access, and destroy or de-identify it once no longer needed).',
            ],
          },
          {
            type: 'table',
            id: 'legislation-summary',
            heading: 'Key Australian legal & regulatory instruments for log collection',
            headers: ['Instrument', 'Operational Requirement for Threat Analysts'],
            rows: [
              [
                'Privacy Act 1988 (Cth) — APP 3 & APP 11',
                'Limit log capture to fields needed for security triage; lock SIEM role-based access (RBAC); encrypt archives in ap-southeast-2; enforce retention expiry.',
              ],
              [
                'Notifiable Data Breaches (NDB) Scheme',
                'When logs show unauthorised access/disclosure of personal data (e.g. HTTP 200 bulk client export), preserve evidence and escalate to Legal/Privacy to assess likelihood of serious harm within 30 days and notify the OAIC + affected individuals if eligible.',
              ],
              [
                'Workplace Surveillance Act 2005 (NSW) (general workplace context)',
                'Employee computer/network monitoring in NSW workplaces requires prior written policy notice (typically 14 days) outlining how and when network/email/access logs are monitored.',
              ],
              [
                'ACSC Information Security Manual (ISM) & Essential Eight',
                'Centralise event logs off local hosts swiftly so an attacker with root/SYSTEM cannot wipe their tracks; retain logs in an append-only store.',
              ],
            ],
          },
          {
            type: 'callout',
            variant: 'note',
            title: 'Access vs. Exfiltration under the NDB Scheme',
            body: 'Under Part IIIC of the Privacy Act, an eligible data breach occurs on unauthorised access OR unauthorised disclosure. Even if you cannot prove the attacker sold the database, a confirmed 200 OK download of unencrypted customer records by an external IP constitutes unauthorised access and must be escalated for NDB assessment.',
          },
        ],
        challenge: {
          id: 'chal-1-1',
          mode: 'mcq',
          prompt:
            'While reviewing api-gw-01 logs you confirm an unauthorised external IP downloaded an 18 MB JSON export containing customer names, mobile numbers, and delivery addresses (HTTP 200 OK). Which Australian statutory scheme requires immediate escalation to Portside’s Privacy Officer / Legal counsel?',
          options: [
            'The Spam Act 2003 commercial unsubscribe exemption.',
            'The Notifiable Data Breaches (NDB) scheme under the Privacy Act 1988 (Cth), to assess serious harm and OAIC notification duties.',
            'No escalation is needed unless the attacker posts the file publicly within 90 days.',
          ],
          correctIndex: 1,
          explanation:
            'Confirmed unauthorised access to personal information triggers an obligation under the NDB scheme to contain the breach and assess whether serious harm is likely.',
        },
      },
      {
        id: 'sec-1-2',
        moduleIndex: 1,
        code: '1.2',
        title: 'Pre-Ingest Scrubbing & Field Classification',
        readMinutes: 20,
        nominalHours: 2.5,
        sectionType: 'Interactive Lab',
        pcMapping: 'PC 1.1, 1.4',
        summary:
          'Configure collector redaction rules so live bearer tokens, session cookies, and plaintext passwords never land in your SIEM index.',
        blocks: [
          {
            type: 'prose',
            id: 'log-scrubbing',
            heading: 'Stopping your SIEM from becoming a credential vault',
            paragraphs: [
              'During penetration tests in Sydney, one of the fastest privilege-escalation paths we see is compromising a read-only Kibana, Splunk, or Graylog account and searching for "Bearer ", "password=", or "Set-Cookie". If developers dump raw HTTP headers or failed login passwords into syslog, anyone with SIEM read access can hijack active production sessions.',
              'Redaction belongs at the edge forwarder (Fluent Bit, Vector, Logstash, or rsyslog) before events ever hit central storage. Keep a short prefix or keyed SHA-256 hash of a token identifier so you can still correlate whether two requests used the same credential without exposing the usable secret.',
            ],
          },
          {
            type: 'code',
            label: 'Vector / VRL pre-ingest redaction transform (production pattern)',
            language: 'toml',
            content: `[transforms.scrub_auth_secrets]
type = "remap"
inputs = ["nginx_waf_raw"]
source = '''
  # Mask Bearer secrets while keeping token ID prefix for correlation
  if exists(.http_authorization) {
    .auth_fingerprint = encode_hex(sha2(string!(.http_authorization), variant: "SHA-256"))
    .http_authorization = replace!(string!(.http_authorization), r'^(Bearer\\s+[A-Za-z0-9_]{8}).+$', "$$1...[REDACTED]")
  }
  # Strip password keys from JSON error payloads while preserving SQLi syntax outside password
  if exists(.request_body) {
    .request_body = replace!(string!(.request_body), r'("password"\\s*:\\s*")[^"]+(")', '$${1}[REDACTED]$${2}')
  }
'''`,
          },
          {
            type: 'widget',
            widgetId: 'field-classifier',
          },
        ],
        challenge: {
          id: 'chal-1-2',
          mode: 'mcq',
          prompt:
            'Why do mature SOC pipelines store a keyed hash or truncated prefix of an API bearer token rather than either storing the full raw secret OR deleting the header completely?',
          options: [
            'Storing a prefix/hash lets analysts correlate all requests made by the same compromised credential without exposing a live secret inside the SIEM.',
            'Keyed hashes automatically block the attacker at the perimeter router.',
            'Truncated tokens reduce disk usage by 99% on NetFlow routers.',
          ],
          correctIndex: 0,
          explanation:
            'Correlation requires knowing which token ID was abused so Engineering can revoke it, while redacting the secret body prevents replay from the SIEM.',
        },
      },
      {
        id: 'sec-1-3',
        moduleIndex: 1,
        code: '1.3',
        title: 'Stakeholder Scoping, Time Sync & Chain of Custody',
        readMinutes: 15,
        nominalHours: 2,
        sectionType: 'Core Theory',
        pcMapping: 'PC 1.3, 1.4',
        summary:
          'Confirming log requirements with network and platform owners, enforcing UTC synchronisation across AEST/AEDT transitions, and preserving evidentiary integrity.',
        blocks: [
          {
            type: 'prose',
            id: 'stakeholder-scoping',
            heading: 'Confirming collection strategy with required personnel',
            paragraphs: [
              'PC 1.3 requires discussing and confirming data log requirements and processing strategies with required personnel before pulling datasets. In a real workplace, turning on debug-level packet logging or Windows Process Creation auditing without talking to Infrastructure Ops can saturate disk IOPS or drop WAN links.',
              'Before starting a collection run, confirm four specifics in writing with the Infrastructure Lead and SOC Manager: (1) exact target hosts and UTC time window, (2) log verbosity level and redaction filters, (3) storage bucket / retention duration, and (4) authoritative NTP reference and timezone handling.',
            ],
          },
          {
            type: 'table',
            id: 'stakeholder-matrix',
            heading: 'Portside log-scoping sign-off matrix',
            headers: ['Role', 'What you confirm before collection'],
            rows: [
              [
                'SOC Lead',
                'Investigation hypothesis, priority indicators, escalation thresholds, and dataset naming convention.',
              ],
              [
                'Infrastructure / Network Lead',
                'Router NetFlow sampling rate (e.g. 1:1 vs 1:100), firewall syslog facility, NTP sync offsets, and CAB change-window register.',
              ],
              [
                'Platform / API Engineering Lead',
                'JSON schema fields on waf-app-01 and api-gw-01, service-account naming conventions, and secret-masking verification.',
              ],
              [
                'Privacy / Compliance Officer',
                'Approval when exporting datasets containing customer identifiers outside primary SIEM controls; retention and access boundaries.',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Verifying clock sync & hashing an exported dataset for chain of custody',
            language: 'bash',
            content: `# 1. Verify NTP stratum and offset (< 5 ms target) on bastion-01
$ chronyc tracking
Reference ID    : A29FC801 (time.cloudflare.com)
Stratum         : 3
System time     : 0.000381420 seconds fast of NTP time

# 2. Export scoped UTC dataset and record SHA-256 digest for evidentiary integrity
$ jq -c 'select(.ts >= "2026-12-28T02:00:00Z" and .ts <= "2026-12-28T02:45:00Z")' raw_feed.jsonl > portside_20261228_0200Z.jsonl
$ sha256sum portside_20261228_0200Z.jsonl > portside_20261228_0200Z.jsonl.sha256`,
          },
          {
            type: 'callout',
            variant: 'practice',
            title: 'Australian Daylight Saving traps (AEST vs AEDT vs UTC)',
            body: 'In December, Sydney observes AEDT (UTC+11), whereas Brisbane stays on AEST (UTC+10). If an appliance logs local wall-clock time without a timezone offset, 02:15 UTC is 13:15 AEDT in Sydney and 12:15 AEST in Brisbane. Always store and correlate in UTC, converting to local time only in executive summaries.',
          },
        ],
        challenge: {
          id: 'chal-1-3',
          mode: 'flag',
          prompt:
            'An event occurs at 02:15 UTC on 28 December during NSW daylight saving (AEDT, UTC+11). What is the corresponding 24-hour local Sydney time (HH:MM)?',
          placeholder: 'HH:MM',
          acceptedAnswers: ['13:15'],
          hint: 'Add 11 hours to 02:15 UTC.',
          explanation:
            'During December Sydney runs on AEDT (UTC+11), so 02:15 UTC corresponds to 13:15 AEDT.',
        },
      },
    ],
  },
  {
    index: 2,
    id: 'mod-2',
    code: 'MODULE 2',
    title: 'Security Equipment, Log Sources & Ingestion',
    nominalHours: 10,
    sections: [
      {
        id: 'sec-2-1',
        moduleIndex: 2,
        code: '2.1',
        title: 'Edge Routers, NetFlow & Stateful Firewalls',
        readMinutes: 25,
        nominalHours: 2.5,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 1.2, 1.4 · KE Network Security Equipment',
        summary:
          'Reading router NetFlow v9 records, ACL counters, and stateful perimeter firewall session logs to detect volumetric floods, port sweeps, and asymmetric egress.',
        blocks: [
          {
            type: 'prose',
            id: 'routers-vs-firewalls',
            heading: 'What an edge router sees that a firewall does not',
            paragraphs: [
              'ICTCYS407 Performance Evidence specifically requires gathering and analysing router, firewall, and system logs together. Beginners often blur routers and firewalls into one mental box, yet they answer different questions.',
              'An edge router (`edge-rtr-syd-01`) sits on the ISP handoff speaking BGP and exporting NetFlow / IPFIX summaries (5-tuple: source IP, destination IP, protocol, source port, destination port, packet count, byte count, and TCP flag bitwise OR). When a 4 Gbps UDP amplification flood arrives, the router’s ingress ACL and NetFlow counters record the full blast even if downstream firewall state tables drop packets to protect CPU.',
              'A stateful perimeter firewall (`fw-perim-syd-01`) tracks connection state (`SYN` -> `ESTABLISHED` -> `FIN/RST`), applies zone-to-zone security policies, performs Network Address Translation (NAT), and logs explicit `ALLOW`, `DENY`, or `DROP` verdicts per session.',
            ],
          },
          {
            type: 'code',
            label: 'Annotated router NetFlow + firewall CEF session logs',
            language: 'log',
            content: `# 1. Edge Router NetFlow v9 flow record (UDP amplification spike on port 443/80)
2026-12-28T02:16:02Z edge-rtr-syd-01 netflowd[1104]: flow_export proto=UDP src=185.220.101.44 sport=53 dst=203.0.113.10 dport=443 pkts=142800 bytes=198492000 duration_ms=4100 acl="WAN_INGRESS_RATE_LIMIT" action=POLICED_DROP

# 2. Perimeter Firewall CEF log (Stateful SYN sweep across DMZ/App subnets)
2026-12-28T02:11:05Z fw-perim-syd-01 CEF:0|PaloAlto|PAN-OS|11.1|TRAFFIC|end|3|src=10.20.99.50 dst=10.20.10.45 spt=48210 dpt=22 proto=TCP act=allow app=ssh pkts_sent=2 pkts_rcvd=1 session_end_reason=tcp-rst-from-server`,
          },
          {
            type: 'callout',
            variant: 'practice',
            title: 'Spotting NAT blind spots in firewall logs',
            body: 'When forty Alexandria warehouse staff browse the internet behind one PAT overload address (203.0.113.2), external logs only show 203.0.113.2. You need fw-perim-syd-01 NAT translation fields (nat_src_ip + nat_src_port at the exact UTC second) to attribute traffic back to an internal workstation like 10.20.25.114.',
          },
        ],
        challenge: {
          id: 'chal-2-1',
          mode: 'flag',
          prompt:
            'In the edge-rtr-syd-01 NetFlow record above, how many packets (`pkts`) arrived in that 4.1-second UDP burst?',
          placeholder: 'Enter integer count',
          acceptedAnswers: ['142800', '142,800'],
          hint: 'Look at the `pkts=` key in the edge-rtr-syd-01 netflowd line.',
          explanation:
            '142,800 UDP packets (nearly 198.5 MB) hit 203.0.113.10 in 4.1 seconds from source port 53 (classic DNS amplification signature) and triggered WAN_INGRESS_RATE_LIMIT.',
        },
      },
      {
        id: 'sec-2-2',
        moduleIndex: 2,
        code: '2.2',
        title: 'Linux & Windows System Telemetry',
        readMinutes: 25,
        nominalHours: 2.5,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 1.2, 1.4 · PE System Logs',
        summary:
          'Interpreting Linux /var/log/auth.log SSH sessions alongside Windows Active Directory Security Event IDs (4624, 4625, 4688, 4720) to catch host-level compromise.',
        blocks: [
          {
            type: 'prose',
            id: 'host-telemetry',
            heading: 'System logs confirm whether network attacks actually landed',
            paragraphs: [
              'Network logs show attempts; host operating system logs show outcomes. If `fw-perim-syd-01` shows 50 inbound connections to TCP port 22 on `bastion-01`, only `/var/log/auth.log` (or `journalctl -u ssh`) reveals whether attempt #50 succeeded with a forgotten password or whether all 50 failed.',
              'Similarly, inside corporate Windows environments (`dc-syd-01`), Windows Security Event Logs provide structured authentication and privilege telemetry critical to every Australian SOC.',
            ],
          },
          {
            type: 'table',
            id: 'windows-event-ids',
            heading: 'Essential Windows Security Event IDs for SOC triage',
            headers: ['Event ID', 'Meaning', 'High-Value Fields to Inspect'],
            rows: [
              [
                '4624',
                'Successful account logon',
                'LogonType (3 = Network/SMB, 10 = RDP), TargetUserName, IpAddress, WorkstationName',
              ],
              [
                '4625',
                'Failed account logon',
                'SubStatus (0xC000006A = bad password, 0xC0000064 = non-existent user, 0xC0000234 = locked out)',
              ],
              [
                '4688',
                'New process created',
                'NewProcessName, CommandLine (watch for powershell.exe -enc, certutil, rundll32), ParentProcessName',
              ],
              [
                '4720 / 4728',
                'User created / added to privileged group',
                'SamAccountName, SubjectUserName (unscheduled admin creation outside IAM ticket)',
              ],
              [
                '1102',
                'Audit log cleared',
                'SubjectUserName — immediate high-severity indicator of anti-forensic tampering',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Linux sshd auth.log vs Windows Event 4625/4624 JSON (Winlogbeat)',
            language: 'log',
            content: `# Linux bastion-01 (/var/log/auth.log)
2026-12-28T02:14:07Z bastion-01 sshd[5104]: Failed password for invalid user admin from 203.0.113.88 port 51924 ssh2
2026-12-28T02:05:31Z bastion-01 sshd[4821]: Accepted publickey for ops_deploy from 10.20.4.88 port 54120 ssh2: ED25519 SHA256:k9vT2aR8pL4

# Windows Domain Controller dc-syd-01 (Winlogbeat JSON summary)
{"ts":"2026-12-28T02:14:42Z","host":"dc-syd-01","event_id":4625,"logon_type":3,"target_user":"svc_backup","src_ip":"10.20.30.118","sub_status":"0xC000006A","count":22}`,
          },
        ],
        challenge: {
          id: 'chal-2-2',
          mode: 'flag',
          prompt:
            'Which four-digit Windows Security Event ID indicates that the security audit log itself was cleared on a host?',
          placeholder: '4-digit Event ID',
          acceptedAnswers: ['1102'],
          hint: 'Check the bottom row of the Windows Security Event IDs table.',
          explanation:
            'Event ID 1102 ("The audit log was cleared") is a classic anti-forensic indicator requiring immediate host investigation.',
        },
      },
      {
        id: 'sec-2-3',
        moduleIndex: 2,
        code: '2.3',
        title: 'Web/WAF, API Gateways & Corporate Wi-Fi Controllers',
        readMinutes: 20,
        nominalHours: 2.5,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 1.2, 1.4 · KE Wi-Fi & Web Equipment',
        summary:
          'Inspecting reverse-proxy WAF alerts, REST API gateway token telemetry, and 802.1X Wireless LAN Controller logs.',
        blocks: [
          {
            type: 'prose',
            id: 'app-and-wireless-logs',
            heading: 'Application gateways and 802.11 wireless controllers',
            paragraphs: [
              'Modern breaches rarely stop at port 22. Application-layer telemetry from `waf-app-01` and `api-gw-01` exposes URI paths, query strings, HTTP methods, response byte sizes, WAF rule hits (such as OWASP Core Rule Set `942100` for SQL injection), and whether the WAF was set to `BLOCK` or passive `DETECT_ONLY` mode.',
              'Meanwhile, physical proximity threats against warehouses and offices show up on the Wireless LAN Controller (`wlc-syd-hq-01`). Enterprise Wi-Fi networks using WPA2/WPA3-Enterprise (802.1X / EAP-TLS) log every AP BSSID, client MAC, RADIUS reject, deauthentication frame spike, and unapproved ("rogue") access point broadcasting your corporate SSID on an adjacent channel.',
            ],
          },
          {
            type: 'code',
            label: 'Corporate Wireless LAN Controller (wlc-syd-hq-01) syslog sample',
            language: 'log',
            content: `2026-12-28T02:21:14Z wlc-syd-hq-01 dot11-ids[882]: %WIDS-1-DEAUTH_FLOOD: ap=AP-ALEX-DOCK-02 ch=6 bssid_legit=00:24:97:8A:11:C0 deauth_frames=340 window_sec=5 reason_code=7
2026-12-28T02:21:19Z wlc-syd-hq-01 dot11-ids[882]: %WIDS-1-ROGUE_AP_SSID_SPOOF: ssid="Portside-Corp-WiFi" rogue_bssid=DE:AD:BE:EF:44:10 ch=6 rssi=-48dBm enc="WPA2-Enterprise-EAP" near_ap=AP-ALEX-DOCK-02`,
          },
          {
            type: 'callout',
            variant: 'note',
            title: 'Why RSSI -48 dBm on a loading dock AP matters',
            body: 'An RSSI of -48 dBm detected by AP-ALEX-DOCK-02 indicates a strong transmitter physically within 10–20 metres of the Alexandria loading dock (such as a battery-powered WiFi Pineapple or laptop in a parked van running hostapd-wpe to harvest MSCHAPv2 hashes).',
          },
        ],
        challenge: {
          id: 'chal-2-3',
          mode: 'flag',
          prompt:
            'In the wlc-syd-hq-01 log excerpt above, enter the spoofed `rogue_bssid` MAC address broadcasting "Portside-Corp-WiFi":',
          placeholder: 'XX:XX:XX:XX:XX:XX',
          acceptedAnswers: ['DE:AD:BE:EF:44:10', 'de:ad:be:ef:44:10'],
          hint: 'Check the `rogue_bssid=` attribute on the second WIDS alert line.',
          explanation:
            'Rogue BSSID DE:AD:BE:EF:44:10 stood up a spoofed "Portside-Corp-WiFi" SSID right after a 340-frame deauthentication flood knocked clients off legitimate BSSID 00:24:97:8A:11:C0.',
        },
      },
      {
        id: 'sec-2-4',
        moduleIndex: 2,
        code: '2.4',
        title: 'Ingestion, Normalisation & Dataset Creation',
        readMinutes: 25,
        nominalHours: 2.5,
        sectionType: 'Interactive Lab',
        pcMapping: 'PC 1.4, 2.1',
        summary:
          'How raw syslog, CEF, and JSON streams are parsed into a common schema (ECS / CIM) and exported as a clean, reproducible investigation dataset.',
        blocks: [
          {
            type: 'diagram',
            id: 'pipeline-diagram',
            diagramId: 'siem-pipeline',
            caption:
              'Figure 2.1: Multi-source ingestion pipeline from raw sensors through collector redaction, ECS normalisation, and SIEM correlation.',
          },
          {
            type: 'prose',
            id: 'schema-normalisation',
            heading: 'Why schema normalisation makes or breaks cross-device queries',
            paragraphs: [
              'Notice how every vendor names the source IP differently: `edge-rtr-syd-01` writes `src=`, Windows Event XML writes `IpAddress`, nginx JSON writes `remote_addr`, and AWS VPC Flow Logs write `srcaddr`. Without normalising those fields into a common schema (such as Elastic Common Schema `source.ip` or Splunk CIM `src_ip`) during ingestion, a single search for `203.0.113.88` misses half your fleet.',
              'Try the interactive log-parser exercise below to diagnose broken timestamp normalisation and field extraction across three raw Portside log lines.',
            ],
          },
          {
            type: 'widget',
            widgetId: 'log-parser',
          },
        ],
        challenge: {
          id: 'chal-2-4',
          mode: 'mcq',
          prompt:
            'When ingesting logs from seven different vendors into an analytic platform (PC 2.1), what is the primary operational benefit of normalising vendor fields into a unified schema like Elastic Common Schema (ECS)?',
          options: [
            'It allows a single correlation rule or analyst query (e.g. source.ip == 198.51.100.5) to match events across routers, firewalls, endpoints, and APIs simultaneously.',
            'It encrypts the hard drive without needing cloud IAM roles.',
            'It disables NTP checks so out-of-order logs are accepted silently.',
          ],
          correctIndex: 0,
          explanation:
            'Schema normalisation maps disparate vendor field names to canonical attributes so cross-source queries and detection rules execute reliably across all telemetry.',
        },
      },
    ],
  },
];

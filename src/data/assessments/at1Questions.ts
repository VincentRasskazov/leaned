import type { At1QuestionId, WrittenQuestion } from '../../types';

export const AT1_QUESTIONS: WrittenQuestion[] = [
  {
    id: 'at1_q1',
    number: 1,
    title: 'Australian Privacy Law, APPs & Pre-Ingest Scrubbing',
    mapping: 'PC 1.1 · KE Legislative Requirements',
    minWords: 45,
    scenarioPrompt:
      'Portside’s web developers want to forward unmasked HTTP POST bodies and raw Authorization headers from /api/v1/login into the central SIEM. Explain how Australian Privacy Principles (APP 3 and APP 11) and internal logging policy apply, what fields must be scrubbed at the collector, and when confirmed customer data exposure triggers the Notifiable Data Breaches (NDB) scheme.',
    rubricHint:
      'Cover APP 3/11 data minimisation & protection, pre-ingest masking of passwords/bearer secrets (retaining safe correlation hashes/IPs/status codes), and NDB serious-harm assessment + OAIC notification.',
    expectedConcepts: [
      /privacy|app\s*3|app\s*11|personal/i,
      /mask|scrub|redact|hash|password|bearer|token|secret/i,
      /ndb|notifiable|oaic|serious harm/i,
    ],
    conceptSummary: 'APP 3/11 obligations, collector secret redaction, and NDB trigger thresholds',
  },
  {
    id: 'at1_q2',
    number: 2,
    title: 'Stakeholder Scoping, Retention & Evidentiary Integrity',
    mapping: 'PC 1.3, 1.4',
    minWords: 40,
    scenarioPrompt:
      'Before extracting a 45-minute production incident dataset across Portside’s Alexandria HQ and AWS Sydney VPC, which internal personnel must you consult to confirm log scope and processing strategy, and how do you preserve evidentiary integrity when exporting the dataset?',
    rubricHint:
      'Identify technical & governance stakeholders (SOC Lead, Network/Infra Ops, API/Platform Lead, Privacy Officer), confirm UTC window/verbosity/retention, and explain read-only export + SHA-256 hashing.',
    expectedConcepts: [
      /soc|infra|network|engineer|privacy|lead|manager/i,
      /utc|window|scope|retention|sha-?256|hash|integrit|read-only|chain/i,
    ],
    conceptSummary: 'stakeholder scoping confirmation and SHA-256/UTC evidentiary preservation',
  },
  {
    id: 'at1_q3',
    number: 3,
    title: 'Multi-Tier Network Security Equipment & Visibility Boundaries',
    mapping: 'PC 1.2 · KE Network Security Equipment',
    minWords: 45,
    scenarioPrompt:
      'Compare the distinct telemetry captured by (a) an edge router exporting NetFlow, (b) a stateful perimeter firewall, (c) a reverse-proxy WAF / API gateway, (d) Windows/Linux OS logs, and (e) an 802.1X Wireless LAN Controller. Give one example of an attack each device sees that the others miss.',
    rubricHint:
      'Contrast L3/L4 flow volume (router) vs stateful session/NAT verdicts (firewall) vs decrypted URI/body/token metadata (WAF/API) vs host auth/process events (OS) vs 802.11 deauth/rogue BSSIDs (WLC).',
    expectedConcepts: [
      /router|netflow/i,
      /firewall|nat|state/i,
      /waf|api|uri|http|wlc|wi-?fi|802\.11|endpoint|event|auth/i,
    ],
    conceptSummary: 'distinct telemetry visibility across routers, firewalls, WAF/API, OS hosts, and WLCs',
  },
  {
    id: 'at1_q4',
    number: 4,
    title: 'SIEM Platforms & Data Recognition Software Tools',
    mapping: 'PC 2.1 · KE SIEM & Data Recognition Tools',
    minWords: 45,
    scenarioPrompt:
      'Explain how a SIEM platform works alongside data recognition software tools (such as Suricata/Snort IDS, YARA, Sigma/regex extractors, and statistical UEBA baselining) to detect both known attack signatures and previously unseen credential abuse.',
    rubricHint:
      'Distinguish centralised log normalisation/correlation (SIEM) from deterministic signature matching (Suricata/YARA/Sigma) and behavioural anomaly detection (UEBA/Z-score baselines).',
    expectedConcepts: [
      /siem|correlat|normalis|ingest/i,
      /suricata|snort|yara|sigma|regex|ids|signature/i,
      /ueba|baseline|anomal|behaviour|statistical/i,
    ],
    conceptSummary: 'SIEM correlation paired with deterministic (Suricata/YARA/Sigma) and behavioural (UEBA) recognition tools',
  },
  {
    id: 'at1_q5',
    number: 5,
    title: 'Cyber Troubleshooting & Dataset Reliability Audits',
    mapping: 'PC 2.2 · KE Basic Cyber Troubleshooting',
    minWords: 40,
    scenarioPrompt:
      'At 02:18 UTC you notice dc-syd-01 logs appear 3 minutes ahead of fw-perim-syd-01 and contain duplicated Windows Event record IDs, while another host stopped sending logs completely. Outline your step-by-step troubleshooting workflow to separate collector/NTP faults from active tampering.',
    rubricHint:
      'Check forwarder service/TLS/disk status vs Event ID 1102 tampering, verify chronyd/w32tm NTP offset & UTC config, de-duplicate replayed record_ids, and document offsets before correlating.',
    expectedConcepts: [
      /ntp|clock|utc|skew|offset|drift|time/i,
      /duplicat|dedup|record_id|forwarder|agent|disk|tls|1102/i,
    ],
    conceptSummary: 'collector/agent troubleshooting, NTP skew correction, and duplicate event handling',
  },
  {
    id: 'at1_q6',
    number: 6,
    title: 'SQL Injection Detection & Engineering Remediation',
    mapping: 'PC 2.4, 3.3 · KE Common Threats (SQLi)',
    minWords: 40,
    scenarioPrompt:
      'Describe how an analyst spots a successful UNION-based SQL injection attack in WAF and database logs even when the final HTTP status code is 200 OK, and specify both the immediate containment action and the permanent code-level fix.',
    rubricHint:
      'Note initial HTTP 500 quote/syntax errors transitioning to a large HTTP 200 response while WAF is in DETECT_ONLY mode; contain via WAF BLOCK + IP drop; fix via parameterised prepared statements.',
    expectedConcepts: [
      /union|select|500|200|syntax|detect_only/i,
      /parameter|prepared|waf|block/i,
    ],
    conceptSummary: 'SQLi 500-to-200 log progression, WAF block containment, and parameterised queries',
  },
  {
    id: 'at1_q7',
    number: 7,
    title: 'DDoS Vector Differentiation & Mitigation',
    mapping: 'PC 2.4, 3.3 · KE Common Threats (DDoS)',
    minWords: 40,
    scenarioPrompt:
      'How do log signatures differ between a volumetric UDP NTP amplification flood, a TCP SYN state-exhaustion flood, and a Layer-7 HTTP cache-bypass flood? State which device sees each best and how you mitigate them.',
    rubricHint:
      'Map UDP sport 123 Mbps spikes to Edge Router NetFlow (BGP Flowspec/scrubbing), half-open SYN table saturation to Firewall (SYN cookies/timeouts), and 503 high-latency URI floods to WAF/CDN rate limiting.',
    expectedConcepts: [
      /udp|amplif|netflow|router|123|53/i,
      /syn|half-open|state|firewall|cookie/i,
      /layer-?7|l7|http|503|waf|cdn|rate|scrub|flowspec/i,
    ],
    conceptSummary: 'L3/L4 UDP & SYN vs L7 HTTP DDoS log signatures and layered mitigations',
  },
  {
    id: 'at1_q8',
    number: 8,
    title: 'Attacks Against Corporate Wi-Fi',
    mapping: 'PC 2.4, 3.3 · KE Common Threats (Attacks Against Wi-Fi)',
    minWords: 40,
    scenarioPrompt:
      'What sequence of events in Wireless LAN Controller (WLC) and authentication logs indicates an Evil Twin rogue AP attack against WPA2-Enterprise staff devices, and which wireless security standards permanently prevent it?',
    rubricHint:
      'Describe 802.11 deauth frame floods knocking clients off legitimate BSSIDs, a high-RSSI rogue BSSID spoofing the corporate SSID to harvest MSCHAPv2 hashes, and hardening with 802.11w PMF + EAP-TLS certificates.',
    expectedConcepts: [
      /deauth|rogue|evil twin|bssid|ssid|rssi/i,
      /802\.11w|pmf|wpa3|eap-tls|certificat/i,
    ],
    conceptSummary: 'WLC deauth + rogue BSSID Evil Twin indicators and 802.11w PMF + EAP-TLS hardening',
  },
  {
    id: 'at1_q9',
    number: 9,
    title: 'Verifying False Positives & Uncovering False Negatives',
    mapping: 'PC 2.3',
    minWords: 40,
    scenarioPrompt:
      'Explain how you verify whether an internal port scan is an authorised false positive using organisational records, why raw false-positive events must not be deleted, and give one example of a dangerous false negative in API or identity logs.',
    rubricHint:
      'Cross-check Asset Register + CAB Change Ticket (exact IP, target subnet, UTC window) and tag Benign with ticket ID; contrast with false negatives like stolen valid Bearer tokens returning 200 OK or low-rate spraying.',
    expectedConcepts: [
      /change|cab|ticket|chg|asset|window/i,
      /false negative|200|valid|token|spray|detect_only/i,
    ],
    conceptSummary: 'CAB/Asset Register false-positive verification and hunting silent false negatives',
  },
  {
    id: 'at1_q10',
    number: 10,
    title: 'Risk Likelihood × Impact & Business Function Consequences',
    mapping: 'PC 3.1, 3.2, 3.5 · KE Business Function Impact',
    minWords: 40,
    scenarioPrompt:
      'Using a 5×5 Likelihood × Impact framework, compare the primary business-function impacts at Portside Freight Systems of (a) an 18.4 MB customer database exfiltration versus (b) a 600 Mbps DDoS outage on the Port Botany dispatch portal, and list who receives the final report.',
    rubricHint:
      'Contrast confidentiality/regulatory NDB & reputational harm (data export) against operational cold-chain dispatch halt & SLA penalties (DDoS); name SOC Lead, Engineering, Executive/Ops, and Privacy/Legal recipients.',
    expectedConcepts: [
      /likelihood|impact|critical|high|risk/i,
      /dispatch|availability|sla|outage|privacy|ndb|reputat|confidential/i,
      /soc|engineer|exec|legal|privacy|ops/i,
    ],
    conceptSummary: '5x5 risk rating, operational vs regulatory business impacts, and stakeholder distribution',
  },
];

export const EMPTY_AT1_ANSWERS: Record<At1QuestionId, string> = {
  at1_q1: '',
  at1_q2: '',
  at1_q3: '',
  at1_q4: '',
  at1_q5: '',
  at1_q6: '',
  at1_q7: '',
  at1_q8: '',
  at1_q9: '',
  at1_q10: '',
};

export const SAMPLE_AT1_ANSWERS: Record<At1QuestionId, string> = {
  at1_q1:
    'Under the Privacy Act 1988 (Cth), APP 3 restricts collection to reasonably necessary security telemetry and APP 11 mandates protecting held personal information from unauthorised access. Collectors must scrub plaintext passwords, session cookies, and raw Bearer token secrets before indexing—retaining only a keyed SHA-256 token fingerprint, source IP, URI, HTTP status, and byte count. If logs confirm unauthorised access to customer PII (such as a 200 OK bulk client export), the Notifiable Data Breaches (NDB) scheme requires immediate containment and a serious-harm assessment for OAIC and affected-individual notification.',
  at1_q2:
    'Before extracting the dataset, I confirm scope, UTC window, verbosity, redaction rules, and storage retention in writing with the SOC Lead, Network/Infrastructure Lead, Platform/API Engineering Lead, and Privacy Officer (where customer identifiers may appear). Evidentiary integrity is preserved by exporting read-only UTC JSON/CSV slices without altering raw indices, computing a SHA-256 digest immediately on export, and storing the archive in an append-only Sydney (ap-southeast-2) bucket.',
  at1_q3:
    'An edge router exports L3/L4 NetFlow packet/byte summaries and catches volumetric UDP amplification before downstream links saturate. A stateful perimeter firewall tracks TCP session states, zone policies, and NAT translations, catching internal port sweeps and blocked lateral probes. A WAF/API gateway terminates TLS to inspect URIs, POST bodies, and token IDs, catching SQL injection and 200 OK API bulk exports. Linux/Windows OS logs (sshd, Event IDs 4624/4625/4688) confirm whether logins succeeded or spawned encoded PowerShell. Finally, an 802.1X WLC captures 802.11 deauth floods and Evil Twin rogue BSSIDs physically near the office.',
  at1_q4:
    'A SIEM ingests, normalises (e.g. ECS/CIM), and correlates events across multiple sensors over time, while data recognition software tools supply the underlying detection logic. Deterministic engines—Suricata/Snort for wire packets, YARA for webshells/binaries, and Sigma/PCRE regex rules for log strings—match known exploit patterns with high precision. Statistical anomaly and UEBA engines complement signatures by modelling normal per-user/token baselines to flag unknown credential abuse such as off-hours 18 MB API exports from unfamiliar ASNs.',
  at1_q5:
    'First, verify whether the silent host suffered an operational collector fault (service crash, expired TLS cert, 100% disk) or anti-forensic tampering (Windows Event ID 1102 / killed process). Second, inspect chronyd/w32tm NTP tracking on dc-syd-01 to measure the exact +192s CMOS clock drift against authoritative NTP and normalise timestamps to UTC before multi-host correlation. Third, de-duplicate repeated Winlogbeat retry batches by record_id so login counts are accurate, and document all anomalies in Section 1 of the report.',
  at1_q6:
    'A successful UNION-based SQL injection typically begins with HTTP 500 database syntax errors (single-quote probes) from a source IP, followed suddenly by an HTTP 200 OK with an abnormally large response byte count once column counts match—especially dangerous when the WAF rule (OWASP-CRS-942100) is left in passive DETECT_ONLY mode. Immediate containment is switching WAF CRS-942100 to BLOCK mode and dropping the attacker IP at the firewall; permanent remediation is refactoring string-concatenated SQL into parameterised prepared statements.',
  at1_q7:
    'Volumetric UDP amplification (e.g. spoofed UDP sport 123 NTP responses) appears best in Edge Router NetFlow as hundreds of Mbps/kpps and is mitigated via ISP BGP Flowspec or Anycast scrubbing plus edge UDP policers. Protocol TCP SYN floods appear in Perimeter Firewall state tables as tens of thousands of half-open SYN sessions (pkts_rcvd=0) and are mitigated with SYN cookies and aggressive half-open timeouts. Layer-7 HTTP floods appear in WAF/API logs as high-rate cache-bypassing requests driving upstream 503 latencies and are mitigated via CDN/WAF per-IP/JA4 rate limiting.',
  at1_q8:
    'In WLC and RADIUS logs, an Evil Twin attack presents as a sudden burst of 802.11 deauthentication frames (reason code 7) knocking clients off a legitimate BSSID, immediately followed by a high-RSSI rogue BSSID broadcasting the exact corporate SSID on the same channel to capture PEAP-MSCHAPv2 challenge hashes. Permanent architectural prevention requires enforcing 802.11w Protected Management Frames (PMF / WPA3) to block spoofed deauth frames and migrating 802.1X authentication from PEAP passwords to mutual certificate EAP-TLS with strict CA pinning.',
  at1_q9:
    'To verify an internal port sweep as a false positive, cross-check the source IP in the Asset Register (e.g. sec-nessus-01) and verify the exact target subnet, ports, and UTC timestamp against an approved CAB Change Ticket (e.g. CHG-4812). Raw events must never be deleted because doing so destroys forensic audit trails; instead, tag them Benign citing the ticket ID. A classic false negative is an external attacker using a valid leaked service bearer token to pull bulk client exports with HTTP 200 OK, triggering zero auth-failure alerts.',
  at1_q10:
    'Under a 5×5 matrix, both active threats rate Critical/High priority but strike different business functions: the 18.4 MB customer data exfiltration (Confirmed/Almost Certain × Critical) creates severe confidentiality, statutory Privacy Act / NDB notification, and customer trust harm; whereas the 600 Mbps DDoS outage (Likely/Confirmed × Major) halts time-critical Port Botany freight dispatch and triggers cold-chain SLA penalties. The final report is distributed under TLP:AMBER+STRICT to the SOC Lead, Infrastructure & API Engineering, Executive/Operations Leadership, and the Privacy Officer / Legal.',
};

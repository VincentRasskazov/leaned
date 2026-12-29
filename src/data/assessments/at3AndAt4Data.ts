import type {
  EventTagStatus,
  StructuredTriageReport,
  VerificationPrompts,
  WalkthroughTranscriptLine,
} from '../../types';

export const EMPTY_AT3_REPORT: StructuredTriageReport = {
  datasetScopeReliability: '',
  discrepancyAnalysis: '',
  remediationPlan: '',
  detectionRuleLessons: '',
  executiveBriefDistribution: '',
};

export const EMPTY_VERIFICATION_PROMPTS: VerificationPrompts = {
  prompt1FalsePositive: '',
  prompt2PriorityContainment: '',
  prompt3ChainOfCustody: '',
};

function getUpcomingWeekdayLabel(baseDate: Date, weekdaysAhead: number): string {
  const d = new Date(baseDate.getTime());
  let added = 0;
  while (added < weekdaysAhead) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const dd = String(d.getDate()).padStart(2, '0');
  return `${dayNames[d.getDay()]} ${dd} ${monthNames[d.getMonth()]}`;
}

export function getUpcomingAssessorSlots(baseDate = new Date()): string[] {
  const slotDay1 = getUpcomingWeekdayLabel(baseDate, 2);
  const slotDay2 = getUpcomingWeekdayLabel(baseDate, 3);
  return [
    `${slotDay1} · 10:30 AEDT — David Kowalski (TAE40122)`,
    `${slotDay1} · 14:00 AEDT — David Kowalski (TAE40122)`,
    `${slotDay2} · 09:30 AEDT — Rachel O’Brien (TAE40122)`,
  ];
}

export const LIVE_ASSESSOR_SLOTS = getUpcomingAssessorSlots();

export const SIMULATED_WALKTHROUGH_TRANSCRIPT: WalkthroughTranscriptLine[] = [
  {
    timestamp: '00:08',
    seconds: 8,
    text: 'Walking through my 45-event Portside Freight dataset across edge-rtr-syd-01, fw-perim-syd-01, waf-app-01, api-gw-01, bastion-01, dc-syd-01, and wlc-syd-hq-01.',
  },
  {
    timestamp: '00:29',
    seconds: 29,
    text: 'First data reliability finding: EVT-121 and EVT-122 on dc-syd-01 show a +192-second CMOS NTP drift and a duplicate Winlogbeat batch for record_id 994812, which I normalised and tagged as Data Anomaly.',
  },
  {
    timestamp: '00:54',
    seconds: 54,
    text: 'Across the five real threat campaigns: EVT-106 to EVT-109 show UNION SELECT SQL injection from 203.0.113.104 dumping 14.8 KB from staff_users because CRS-942100 was in DETECT_ONLY mode; EVT-115 to EVT-117 show 52 SSH password brute-force failures from 203.0.113.88 on bastion-01.',
  },
  {
    timestamp: '01:26',
    seconds: 86,
    text: 'Highest business risk is EVT-123 to EVT-125: external IP 198.51.100.5 used Bearer svc_portside_sync_prod to export 41,850 client records (18.4 MB) with HTTP 200, triggering immediate token revocation and Notifiable Data Breaches escalation.',
  },
  {
    timestamp: '01:55',
    seconds: 115,
    text: 'I also isolated the 618 Mbps NTP UDP + TCP SYN DDoS flood on 203.0.113.10 (EVT-131 to EVT-133) and the Alexandria dock Wi-Fi deauth + Evil Twin rogue AP DE:AD:BE:EF:44:10 leading to encoded PowerShell on WS-ALEX-044 (EVT-137 to EVT-140), while clearing CHG-4812, CHG-4805, and CHG-4819 as authorised false positives.',
  },
];

export const SAMPLE_AT2_TAGS: Record<string, EventTagStatus> = {
  'EVT-106': 'threat',
  'EVT-108': 'threat',
  'EVT-109': 'threat',
  'EVT-115': 'threat',
  'EVT-116': 'threat',
  'EVT-117': 'threat',
  'EVT-123': 'threat',
  'EVT-124': 'threat',
  'EVT-125': 'threat',
  'EVT-131': 'threat',
  'EVT-132': 'threat',
  'EVT-133': 'threat',
  'EVT-137': 'threat',
  'EVT-138': 'threat',
  'EVT-139': 'threat',
  'EVT-140': 'threat',
  'EVT-112': 'benign',
  'EVT-128': 'benign',
  'EVT-104': 'benign',
  'EVT-120': 'benign',
  'EVT-101': 'benign',
  'EVT-121': 'anomaly',
  'EVT-122': 'anomaly',
};

export const SAMPLE_AT2_NOTES: Record<string, string> = {
  'EVT-109': 'P1 SQLi UNION SELECT dump (14.8 KB, 200 OK) via DETECT_ONLY WAF.',
  'EVT-117': 'P2 External SSH password brute force (52 fails/12s) from 203.0.113.88.',
  'EVT-124': 'P1 Leaked service bearer token bulk export (41,850 client rows, 18.4 MB).',
  'EVT-131': 'P1 618.2 Mbps UDP/123 NTP amplification + SYN flood causing 503 outage.',
  'EVT-138': 'P1 Evil Twin rogue AP DE:AD:BE:EF:44:10 (-46 dBm) + WS-ALEX-044 PowerShell.',
  'EVT-112': 'Verified authorised Nessus scan sec-nessus-01 under CAB ticket CHG-4812.',
  'EVT-104': 'Verified CI/CD ED25519 deploy from ops-runner-01 under CHG-4805.',
  'EVT-120': 'Verified SRE synthetic burst under CHG-4819.',
  'EVT-121': 'dc-syd-01 CMOS clock skew (+192s) + duplicate Winlogbeat record_id=994812.',
};

export const SAMPLE_AT3_REPORT: StructuredTriageReport = {
  datasetScopeReliability:
    'Collected and exported 45 correlated UTC telemetry events (2026-12-28 02:00:14Z – 02:39:30Z) across all seven Portside Freight Systems sensors (edge-rtr-syd-01, fw-perim-syd-01, waf-app-01, api-gw-01, bastion-01, dc-syd-01, wlc-syd-hq-01) under POL-SEC-04 with pre-ingest credential masking and SHA-256 dataset hashing.\nReliability & Consistency Audit (PC 2.2): Identified two telemetry defects on dc-syd-01 (EVT-121, EVT-122): host CMOS clock drifted +192 seconds ahead of NTP (UNSYNCED_CMOS) and Winlogbeat replayed duplicate record_id=994812. Corrected the +192s offset during timeline correlation and de-duplicated record_id=994812.',
  discrepancyAnalysis:
    '1. [P1 Critical | Likelihood: Confirmed, Impact: Critical — Privacy/NDB] Leaked Service Bearer Token Exfiltration (EVT-123, EVT-124, EVT-125): External IP 198.51.100.5 used Bearer svc_portside_sync_prod outside 10.20.0.0/16 to export 41,850 customer records (18.4 MB, HTTP 200), corroborated by edge-rtr-syd-01 NetFlow.\n2. [P1 Critical | Likelihood: Confirmed, Impact: Critical — Credential DB Exposure] SQL Injection on /api/v1/login (EVT-106, EVT-108, EVT-109): External host 203.0.113.104 progressed from single-quote/ORDER BY 500 errors to a UNION SELECT dump returning 14.8 KB of staff_users hashes (HTTP 200) while OWASP-CRS-942100 ran in DETECT_ONLY mode.\n3. [P1 High/Critical | Likelihood: Confirmed, Impact: Major — Wireless & Endpoint Compromise] Alexandria Dock Wi-Fi Evil Twin & Lateral Execution (EVT-137–EVT-140): 385 deauth frames (PMF disabled) forced dispatch laptop WS-ALEX-044 onto rogue BSSID DE:AD:BE:EF:44:10 (-46 dBm), followed by 9 SMB Administrator failures (Event 4625) and hidden Base64 PowerShell execution (Event 4688) under d.mercer.\n4. [P1 High | Likelihood: Confirmed, Impact: Major — Dispatch Availability] Multi-Vector UDP/123 + TCP SYN DDoS (EVT-131–EVT-133): 618.2 Mbps NTP amplification + 49,100 half-open SYNs saturated fw-perim-syd-01 (89% state table), causing HTTP 503 dispatch booking failures.\n5. [P2 High | Likelihood: High, Impact: Major] External SSH Brute Force (EVT-115–EVT-117): 203.0.113.88 fired 52 password failures in 12s against root/admin on bastion-01 via leftover rule LEGACY_SSH_WAN_TEMP.\nFalse Positives Verified & Retained: EVT-112/128 (10.20.99.50 Nessus scan approved under CHG-4812); EVT-104/129 (10.20.4.88 CI/CD deploy under CHG-4805); EVT-120 (10.20.4.90 synthetic check under CHG-4819); EVT-101/119/144 (10.20.0.15 ALB /healthz).',
  remediationPlan:
    'Immediate Containment (0–30 mins):\n- [Owner: Core API Lead] Revoke & rotate svc_portside_sync_prod; block 198.51.100.5, 203.0.113.88, and 203.0.113.104 at fw-perim-syd-01.\n- [Owner: Web Platform] Switch OWASP-CRS-942100 on waf-app-01 from DETECT_ONLY to BLOCK; force password reset on all staff_users accounts.\n- [Owner: Network/SOC] Isolate WS-ALEX-044 from VLAN-25, suspend d.mercer AD credentials, physically sweep Alexandria Dock 2 for rogue transmitter DE:AD:BE:EF:44:10, and trigger upstream ISP BGP Flowspec UDP/123 scrubbing.\n\nRoot-Cause Engineering Fixes (24–72 hrs) & Verification:\n- [Owner: Web/API Eng] Refactor /api/v1/login to parameterised prepared SQL statements; bind all svc_* tokens to private 10.20.0.0/16 CIDR allowlists (verify external replay returns 403).\n- [Owner: Infra Ops] Remove LEGACY_SSH_WAN_TEMP firewall rule; set PasswordAuthentication no and PermitRootLogin no on bastion-01; fix w32tm NTP sync on dc-syd-01.\n- [Owner: Network Ops] Enforce 802.11w PMF (mandatory) and migrate Portside-Corp-WiFi from PEAP to EAP-TLS machine/user certificates.',
  detectionRuleLessons:
    'Lessons Learnt & New Detection Rules:\n1. Alert on any svc_* bearer token authenticating from non-RFC1918 external ASNs or returning >2 MB on /api/v1/clients/* regardless of HTTP 200 status (eliminates stolen-token false negatives).\n2. Audit and alert if any production WAF CRS-942* SQLi rule remains in DETECT_ONLY mode >24 hours.\n3. Correlate WLC %WIDS-1-DEAUTH_FLOOD + %WIDS-1-ROGUE_AP with subsequent AD Event 4625/4688 activity from affected client MAC/host mappings.',
  executiveBriefDistribution:
    'Executive Summary: Between 13:00 and 13:40 AEDT (02:00–02:40 UTC) on 28 Dec 2026, SOC monitoring contained five security events across Portside’s Sydney infrastructure, including an unauthorised export of 41,850 client records via a compromised integration token, a web login SQL injection dump, a brief DDoS dispatch slowdown, and a rogue Wi-Fi access point at Alexandria Dock 2. All compromised tokens and accounts are being rotated and WS-ALEX-044 is isolated.\nDistribution (TLP:AMBER+STRICT per POL-IR-02): SOC Lead, Core API & Web Platform Leads, Infrastructure & Network Ops, COO / Executive Crisis Team, and Privacy Officer / General Counsel (urgent Notifiable Data Breaches serious-harm assessment under Privacy Act 1988).',
};

export const SAMPLE_VERIFICATION_PROMPTS: VerificationPrompts = {
  prompt1FalsePositive:
    'I cross-checked 10.20.99.50 in the Asset Register (sec-nessus-01) and verified EVT-112 (02:08:19Z) and EVT-128 (02:20:51Z) fell strictly inside CAB ticket CHG-4812 (02:05–02:45 UTC across DMZ & Mgmt ports 22/80/443/5432), tagging both Benign without deleting raw rows.',
  prompt2PriorityContainment:
    'Revoking svc_portside_sync_prod and isolating WS-ALEX-044 come first because both represent active, authenticated access (41,850 customer records already exported via 200 OK, and active Base64 PowerShell running inside the corporate domain).',
  prompt3ChainOfCustody:
    'I exported the scoped 45-event UTC slice read-only without mutating raw SIEM indices, recorded the +192s dc-syd-01 clock offset and duplicate record_id=994812 explicitly, and preserved the exported JSON/CSV evidence pack for the 2-year compliance archive.',
};

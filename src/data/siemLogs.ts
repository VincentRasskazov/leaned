import type { SiemLogRow } from '../types';

export const SIEM_LOGS: SiemLogRow[] = [
  {
    id: 'LOG-001',
    timestamp: '2026-12-28 02:01:12 UTC',
    sourceSystem: 'edge-fw-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Info',
    sourceIp: '192.168.1.15',
    destIp: '10.0.0.45',
    port: 443,
    action: 'ALLOW',
    summary: 'Load balancer HTTPS health check GET /healthz -> 200 OK',
    rawPayload:
      '2026-12-28T02:01:12Z edge-fw-syd-01 proto=HTTPS src=192.168.1.15 dst=10.0.0.45 dport=443 method=GET uri="/healthz" ua="AWS-ELB-HealthChecker/2.0" status=200 bytes=128 note="Known LB health monitor"',
    groundTruth: 'false_positive',
    explanation:
      'Benign false positive: routine internal load balancer health probe from 192.168.1.15 to web tier 10.0.0.45.',
  },
  {
    id: 'LOG-002',
    timestamp: '2026-12-28 02:03:44 UTC',
    sourceSystem: 'core-rtr-syd-02',
    protocol: 'TCP',
    severity: 'Info',
    sourceIp: '10.0.0.10',
    destIp: '10.0.0.53',
    port: 53,
    action: 'ALLOW',
    summary: 'Internal DNS resolver sync between dc-01 and dns-cache-02',
    rawPayload:
      '2026-12-28T02:03:44Z core-rtr-syd-02 proto=TCP src=10.0.0.10 dst=10.0.0.53 dport=53 action=ALLOW flags=SYN,ACK bytes=512 zone="corp.leansec.internal"',
    groundTruth: 'benign',
    explanation: 'Standard internal DNS zone transfer traffic between authoritative internal hosts.',
  },
  {
    id: 'LOG-003',
    timestamp: '2026-12-28 02:06:19 UTC',
    sourceSystem: 'waf-app-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Critical',
    sourceIp: '192.168.1.104',
    destIp: '10.0.0.45',
    port: 443,
    action: 'ALERT',
    summary: 'POST /api/v1/login payload contains SQL UNION SELECT injection string',
    rawPayload:
      '2026-12-28T02:06:19Z waf-app-syd-01 proto=HTTPS src=192.168.1.104 dst=10.0.0.45 dport=443 method=POST uri="/api/v1/login" status=500 body="{\\"email\\":\\"admin@corp.local\' UNION SELECT username, password_hash FROM users --\\",\\"password\\":\\"x\\"}" rule="OWASP-CRS-942100"',
    groundTruth: 'threat',
    threatKey: 'sqli',
    threatLabel: 'SQL Injection on /api/v1/login',
    expectedRemediationKeywords: [
      'parameter',
      'prepared',
      'waf',
      'sanit',
      'validat',
      'block',
      'orm',
      'sql',
    ],
    explanation:
      'True Threat #1: Classic UNION-based SQL injection attempt against /api/v1/login from 192.168.1.104 returning HTTP 500 (indicating unhandled database syntax error).',
  },
  {
    id: 'LOG-004',
    timestamp: '2026-12-28 02:07:02 UTC',
    sourceSystem: 'waf-app-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Info',
    sourceIp: '198.51.100.41',
    destIp: '10.0.0.45',
    port: 443,
    action: 'ALLOW',
    summary: 'Standard authenticated user login POST /api/v1/login -> 200 OK',
    rawPayload:
      '2026-12-28T02:07:02Z waf-app-syd-01 proto=HTTPS src=198.51.100.41 dst=10.0.0.45 dport=443 method=POST uri="/api/v1/login" status=200 mfa="TOTP_PASS" latency_ms=84',
    groundTruth: 'benign',
    explanation: 'Normal user authentication with MFA verification.',
  },
  {
    id: 'LOG-005',
    timestamp: '2026-12-28 02:09:31 UTC',
    sourceSystem: 'bastion-ssh-01',
    protocol: 'SSH',
    severity: 'Info',
    sourceIp: '10.0.0.88',
    destIp: '10.0.0.12',
    port: 22,
    action: 'ALLOW',
    summary: 'Public-key SSH login accepted for ops_deploy from jump host',
    rawPayload:
      '2026-12-28T02:09:31Z bastion-ssh-01 sshd[4821]: Accepted publickey for ops_deploy from 10.0.0.88 port 54120 ssh2: ED25519 SHA256:k9vT2...pL4',
    groundTruth: 'benign',
    explanation: 'Authorised ED25519 key-based login from internal jump host.',
  },
  {
    id: 'LOG-006',
    timestamp: '2026-12-28 02:11:05 UTC',
    sourceSystem: 'edge-fw-syd-01',
    protocol: 'TCP',
    severity: 'Medium',
    sourceIp: '10.0.0.250',
    destIp: '10.0.0.0/24',
    port: 443,
    action: 'ALLOW',
    summary: 'Sequential port probe from 10.0.0.250 (CHG-2026-1192 Nessus Scanner)',
    rawPayload:
      '2026-12-28T02:11:05Z edge-fw-syd-01 proto=TCP src=10.0.0.250 dst=10.0.0.14-10.0.0.60 dport=22,80,443,5432 asset_tag="SEC-VULN-SCAN-01" change_ticket="CHG-2026-1192" window="02:00-03:00 UTC AUTHORISED"',
    groundTruth: 'false_positive',
    explanation:
      'Benign false positive: Authorised weekly internal vulnerability scanner (10.0.0.250) operating within approved change ticket CHG-2026-1192.',
  },
  {
    id: 'LOG-007',
    timestamp: '2026-12-28 02:12:18 UTC',
    sourceSystem: 'core-rtr-syd-02',
    protocol: 'TCP',
    severity: 'Info',
    sourceIp: '10.0.0.30',
    destIp: '10.0.0.99',
    port: 5432,
    action: 'ALLOW',
    summary: 'Scheduled encrypted backup stream app-db-01 -> backup-vault-syd',
    rawPayload:
      '2026-12-28T02:12:18Z core-rtr-syd-02 proto=TCP src=10.0.0.30 dst=10.0.0.99 dport=5432 tls="1.3" bytes=48291044 job="nightly_pg_basebackup"',
    groundTruth: 'benign',
    explanation: 'Expected nightly encrypted database backup traffic.',
  },
  {
    id: 'LOG-008',
    timestamp: '2026-12-28 02:14:09 UTC',
    sourceSystem: 'bastion-ssh-01',
    protocol: 'SSH',
    severity: 'Critical',
    sourceIp: '203.0.113.88',
    destIp: '10.0.0.12',
    port: 22,
    action: 'DENY',
    summary: '48 failed SSH logins (root/admin) in 10s from external IP 203.0.113.88',
    rawPayload:
      '2026-12-28T02:14:09Z bastion-ssh-01 sshd[5104]: burst_alert count=48 window_sec=10 users=["root","admin","ubuntu","oracle"] src=203.0.113.88 dst=10.0.0.12 dport=22 auth_method="password" status="FAILED_AUTH_LOCKOUT_THRESHOLD"',
    groundTruth: 'threat',
    threatKey: 'ssh_bruteforce',
    threatLabel: 'SSH Brute-Force Attack (203.0.113.88)',
    expectedRemediationKeywords: [
      'key',
      'fail2ban',
      'block',
      'disable',
      'root',
      'password',
      'rate',
      'firewall',
      'mfa',
      'bastion',
    ],
    explanation:
      'True Threat #2: High-velocity SSH password brute-force attack targeting root and admin accounts on 10.0.0.12 from external host 203.0.113.88.',
  },
  {
    id: 'LOG-009',
    timestamp: '2026-12-28 02:15:40 UTC',
    sourceSystem: 'waf-app-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Info',
    sourceIp: '192.168.1.15',
    destIp: '10.0.0.45',
    port: 443,
    action: 'ALLOW',
    summary: 'TLS 1.3 handshake keep-alive from internal load balancer 192.168.1.15',
    rawPayload:
      '2026-12-28T02:15:40Z waf-app-syd-01 proto=HTTPS src=192.168.1.15 dst=10.0.0.45 dport=443 cipher="TLS_AES_256_GCM_SHA384" uri="/healthz" status=200',
    groundTruth: 'false_positive',
    explanation: 'Benign load balancer TLS keep-alive probe.',
  },
  {
    id: 'LOG-010',
    timestamp: '2026-12-28 02:17:22 UTC',
    sourceSystem: 'api-gw-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Info',
    sourceIp: '10.0.0.45',
    destIp: '10.0.0.22',
    port: 443,
    action: 'ALLOW',
    summary: 'Internal microservice call GET /api/v1/catalog -> 200 OK',
    rawPayload:
      '2026-12-28T02:17:22Z api-gw-syd-01 proto=HTTPS src=10.0.0.45 dst=10.0.0.22 dport=443 method=GET uri="/api/v1/catalog" auth="mTLS_internal" status=200 bytes=14200',
    groundTruth: 'benign',
    explanation: 'Routine internal mTLS microservice request.',
  },
  {
    id: 'LOG-011',
    timestamp: '2026-12-28 02:19:03 UTC',
    sourceSystem: 'api-gw-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'High',
    sourceIp: '198.51.100.5',
    destIp: '10.0.0.22',
    port: 443,
    action: 'ALLOW',
    summary: 'External IP using prod service token Bearer svc_client_secret_prod_v2 for bulk export',
    rawPayload:
      '2026-12-28T02:19:03Z api-gw-syd-01 proto=HTTPS src=198.51.100.5 dst=10.0.0.22 dport=443 method=GET uri="/api/v1/clients/export?limit=50000" auth="Bearer svc_client_secret_prod_v2" status=200 bytes=18492011 anomaly="SERVICE_TOKEN_EXTERNAL_EGRESS"',
    groundTruth: 'threat',
    threatKey: 'leaked_token',
    threatLabel: 'Leaked Service Bearer Token Abuse (198.51.100.5)',
    expectedRemediationKeywords: [
      'revok',
      'rotat',
      'token',
      'secret',
      'block',
      'allowlist',
      'restrict',
      'audit',
      'cred',
    ],
    explanation:
      'True Threat #3: Production service token svc_client_secret_prod_v2 was used from an unauthorised external IP (198.51.100.5) to pull an 18.4 MB bulk client export with HTTP 200 OK.',
  },
  {
    id: 'LOG-012',
    timestamp: '2026-12-28 02:20:51 UTC',
    sourceSystem: 'edge-fw-syd-01',
    protocol: 'TCP',
    severity: 'Info',
    sourceIp: '10.0.0.18',
    destIp: '13.236.44.12',
    port: 443,
    action: 'ALLOW',
    summary: 'Outbound package security metadata update (ap-southeast-2 mirror)',
    rawPayload:
      '2026-12-28T02:20:51Z edge-fw-syd-01 proto=TCP src=10.0.0.18 dst=13.236.44.12 dport=443 sni="ap-southeast-2.ec2.archive.ubuntu.com" status=ALLOW',
    groundTruth: 'benign',
    explanation: 'Authorised OS security repository check in AWS Sydney region.',
  },
  {
    id: 'LOG-013',
    timestamp: '2026-12-28 02:22:14 UTC',
    sourceSystem: 'waf-app-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Medium',
    sourceIp: '203.0.113.19',
    destIp: '10.0.0.45',
    port: 443,
    action: 'DENY',
    summary: 'Expired session cookie rejected on GET /portal/dashboard -> 401',
    rawPayload:
      '2026-12-28T02:22:14Z waf-app-syd-01 proto=HTTPS src=203.0.113.19 dst=10.0.0.45 dport=443 method=GET uri="/portal/dashboard" status=401 reason="JWT_EXPIRED_NORMAL"',
    groundTruth: 'benign',
    explanation: 'Ordinary expired user session redirected to login.',
  },
  {
    id: 'LOG-014',
    timestamp: '2026-12-28 02:24:37 UTC',
    sourceSystem: 'core-rtr-syd-02',
    protocol: 'TCP',
    severity: 'Info',
    sourceIp: '10.0.0.250',
    destIp: '10.0.0.45',
    port: 443,
    action: 'ALLOW',
    summary: 'Internal vulnerability scanner TLS cipher audit (CHG-2026-1192)',
    rawPayload:
      '2026-12-28T02:24:37Z core-rtr-syd-02 proto=TCP src=10.0.0.250 dst=10.0.0.45 dport=443 scanner="Nessus-Enterprise" change_ticket="CHG-2026-1192" status=ALLOW',
    groundTruth: 'false_positive',
    explanation: 'Continuation of authorised change window CHG-2026-1192 TLS cipher check.',
  },
  {
    id: 'LOG-015',
    timestamp: '2026-12-28 02:26:02 UTC',
    sourceSystem: 'bastion-ssh-01',
    protocol: 'SSH',
    severity: 'Info',
    sourceIp: '10.0.0.88',
    destIp: '10.0.0.12',
    port: 22,
    action: 'ALLOW',
    summary: 'SSH session closed cleanly for ops_deploy (exit 0)',
    rawPayload:
      '2026-12-28T02:26:02Z bastion-ssh-01 sshd[4821]: Disconnected from user ops_deploy 10.0.0.88 port 54120 duration=991s',
    groundTruth: 'benign',
    explanation: 'Clean logout from authorised ops_deploy session.',
  },
  {
    id: 'LOG-016',
    timestamp: '2026-12-28 02:27:49 UTC',
    sourceSystem: 'api-gw-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Info',
    sourceIp: '10.0.0.60',
    destIp: '10.0.0.22',
    port: 443,
    action: 'ALLOW',
    summary: 'Metrics scrape GET /metrics by internal Prometheus collector',
    rawPayload:
      '2026-12-28T02:27:49Z api-gw-syd-01 proto=HTTPS src=10.0.0.60 dst=10.0.0.22 dport=443 method=GET uri="/metrics" ua="Prometheus/2.54" status=200',
    groundTruth: 'benign',
    explanation: 'Routine internal observability scrape.',
  },
  {
    id: 'LOG-017',
    timestamp: '2026-12-28 02:29:15 UTC',
    sourceSystem: 'edge-fw-syd-01',
    protocol: 'TCP',
    severity: 'Info',
    sourceIp: '10.0.0.12',
    destIp: '162.159.200.1',
    port: 123,
    action: 'ALLOW',
    summary: 'NTP clock sync check against Cloudflare AU time pool',
    rawPayload:
      '2026-12-28T02:29:15Z edge-fw-syd-01 proto=TCP src=10.0.0.12 dst=162.159.200.1 dport=123 service="chronyd" offset_ms=0.4',
    groundTruth: 'benign',
    explanation: 'Standard NTP time synchronisation ensuring accurate SIEM timestamps.',
  },
  {
    id: 'LOG-018',
    timestamp: '2026-12-28 02:31:08 UTC',
    sourceSystem: 'waf-app-syd-01',
    protocol: 'HTTP/HTTPS',
    severity: 'Info',
    sourceIp: '192.168.1.15',
    destIp: '10.0.0.45',
    port: 443,
    action: 'ALLOW',
    summary: 'Load balancer periodic readiness check GET /healthz -> 200 OK',
    rawPayload:
      '2026-12-28T02:31:08Z waf-app-syd-01 proto=HTTPS src=192.168.1.15 dst=10.0.0.45 dport=443 method=GET uri="/healthz" status=200 latency_ms=4',
    groundTruth: 'false_positive',
    explanation: 'Routine internal health-check probe.',
  },
];

export const TRUE_THREAT_LOG_IDS = SIEM_LOGS.filter(
  (l) => l.groundTruth === 'threat',
).map((l) => l.id);

export const SAMPLE_STUDENT_TRIAGE_REPORT = `ICTCYS407 Threat Triage Report — Sydney Production Perimeter Dataset (02:00–02:35 UTC)

1. Scope & Data Sources (Element 1)
Reviewed 18 correlated log entries ingested from edge-fw-syd-01, core-rtr-syd-02, waf-app-syd-01, bastion-ssh-01, and api-gw-syd-01 in accordance with organisational logging policy and Australian Privacy Principles (no raw user secrets stored outside secure SIEM controls).

2. Confirmed Threats vs. False Positives (Element 2)
- Threat 1 [LOG-003] — SQL Injection on /api/v1/login (192.168.1.104 -> 10.0.0.45:443):
  A POST request injected "' UNION SELECT username, password_hash FROM users --" and triggered an HTTP 500 error, indicating unsanitised query execution.
- Threat 2 [LOG-008] — SSH Brute-Force Attack (203.0.113.88 -> 10.0.0.12:22):
  48 failed password login attempts against root and admin accounts within 10 seconds on bastion-ssh-01.
- Threat 3 [LOG-011] — Leaked Service Bearer Token Abuse (198.51.100.5 -> 10.0.0.22:443):
  An unauthorised external IP used production credential "Bearer svc_client_secret_prod_v2" to export 18.4 MB from /api/v1/clients/export with HTTP 200 OK.
- False Positives Verified & Excluded:
  LOG-006 and LOG-014 from 10.0.0.250 were verified as authorised Nessus vulnerability scanning under change ticket CHG-2026-1192. LOG-001, LOG-009, and LOG-018 from 192.168.1.15 are routine AWS ELB load-balancer /healthz checks.

3. Risk Assessment, Remediation & Distribution (Element 3)
- Threat 1 (Likelihood: High, Impact: Critical — credential table exposure): Enforce parameterised/prepared SQL queries in the auth service, block 192.168.1.104, switch OWASP-CRS-942100 from alert to block mode on the WAF, and run a code review of authentication endpoints.
- Threat 2 (Likelihood: High, Impact: High — bastion host compromise): Block 203.0.113.88 at edge-fw-syd-01, disable SSH password authentication and root login on bastion-ssh-01 (enforce ED25519 key-only auth), and enable fail2ban rate limiting.
- Threat 3 (Likelihood: Confirmed Active, Impact: Critical — client data exfiltration under NDB scheme): Immediately revoke and rotate svc_client_secret_prod_v2, block 198.51.100.5, audit all records accessed during the 02:19 UTC export, restrict service tokens to internal allowlisted CIDR ranges, and trigger privacy incident notification review.

Distribution: Submitted to SOC Lead and Infrastructure Engineering for immediate containment and lessons-learnt review.`;

export const SIMULATED_WALKTHROUGH_TRANSCRIPT = [
  {
    timestamp: '00:04',
    seconds: 4,
    text: 'Opening the ICTCYS407 SIEM dataset covering edge firewall, WAF, SSH bastion, and API gateway logs from 02:00 to 02:35 UTC.',
  },
  {
    timestamp: '00:16',
    seconds: 16,
    text: 'First confirmed threat is LOG-003: an HTTP POST to /api/v1/login from 192.168.1.104 containing a UNION SELECT SQL injection payload that returned a 500 error.',
  },
  {
    timestamp: '00:29',
    seconds: 29,
    text: 'Second threat is LOG-008 on port 22: 48 failed SSH logins targeting root and admin in 10 seconds from external IP 203.0.113.88.',
  },
  {
    timestamp: '00:41',
    seconds: 41,
    text: 'Third critical threat is LOG-011: external IP 198.51.100.5 used Bearer svc_client_secret_prod_v2 to pull an 18.4 MB bulk client export with status 200. That token must be revoked and rotated immediately.',
  },
  {
    timestamp: '00:52',
    seconds: 52,
    text: 'I also confirmed 10.0.0.250 is our scheduled Nessus scan under CHG-2026-1192 and 192.168.1.15 is the load balancer health check, so both are marked benign false positives.',
  },
];

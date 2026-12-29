import type { CurriculumModule } from '../../types';

export const MODULES_3_TO_4: CurriculumModule[] = [
  {
    index: 3,
    id: 'mod-3',
    code: 'MODULE 3',
    title: 'SIEM Platforms, Data Recognition & Troubleshooting',
    nominalHours: 8,
    sections: [
      {
        id: 'sec-3-1',
        moduleIndex: 3,
        code: '3.1',
        title: 'SIEM Architectures: Wazuh, Sentinel, Splunk & Elastic',
        readMinutes: 20,
        nominalHours: 2.5,
        sectionType: 'Core Theory',
        pcMapping: 'PC 2.1 · KE SIEM Platforms',
        summary:
          'Comparing the SIEM stacks actually deployed across Australian mid-market and enterprise teams, how correlation rules fire, and where ingestion bottlenecks occur.',
        blocks: [
          {
            type: 'prose',
            id: 'siem-comparison',
            heading: 'Choosing and operating a SIEM in the real world',
            paragraphs: [
              'A Security Information and Event Management (SIEM) platform combines centralised log management (SIM) with real-time event correlation and alerting (SEM). In Australian mid-market firms like Portside Freight Systems, you rarely have an unlimited ingestion budget—every gigabyte per day costs money or compute.',
              'Understanding how the four dominant platforms store, query, and price data helps you tune collectors sensibly instead of ingesting 400 GB/day of useless firewall keep-alives.',
            ],
          },
          {
            type: 'table',
            id: 'siem-matrix',
            heading: 'Practical comparison of common SIEM platforms',
            headers: ['Platform', 'Query Language', 'Strengths in Australian Orgs', 'Watch-outs'],
            rows: [
              [
                'Wazuh (Open Source)',
                'OpenSearch Dashboards / DQL + XML/YAML rules',
                'Zero per-GB licence fee; built-in host FIM, rootkit checks, and active response agents; popular with lean mid-market teams.',
                'Requires self-managed cluster sizing, shard lifecycle policies, and rule tuning.',
              ],
              [
                'Microsoft Sentinel',
                'KQL (Kusto Query Language)',
                'Native connectors for Entra ID, M365, Defender, and Azure/AWS; Sydney region residency out of the box.',
                'Pay-per-GB Analytics tier gets expensive quickly if noisy firewall/NetFlow feeds are not routed to Basic/Auxiliary logs.',
              ],
              [
                'Splunk Enterprise / Cloud',
                'SPL (Search Processing Language)',
                'Extremely flexible schema-on-read parsing; mature SOC apps and enterprise correlation.',
                'High per-GB/workload licensing cost; requires strict index hygiene.',
              ],
              [
                'Elastic Security (ELK)',
                'EQL / ES|QL / KQL',
                'Fast full-text & sequence correlation (EQL); open detection rule repository.',
                'Mapping explosions if unparsed JSON keys create thousands of dynamic fields.',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Equivalent correlation query: 20+ SSH failures in 60s followed by login (KQL vs SPL)',
            language: 'sql',
            content: `// Microsoft Sentinel (KQL)
Syslog
| where Computer == "bastion-01" and ProcessName == "sshd"
| summarize FailCount = countif(SyslogMessage has "Failed password"),
            SuccessCount = countif(SyslogMessage has "Accepted")
          by SrcIp = extract(@"from ([0-9\\.]+)", 1, SyslogMessage), bin(TimeGenerated, 1m)
| where FailCount >= 20

# Splunk (SPL)
index=linux host="bastion-01" process="sshd"
| rex "from (?<src_ip>\\d+\\.\\d+\\.\\d+\\.\\d+)"
| stats count(eval(searchmatch("Failed password"))) as fails,
        count(eval(searchmatch("Accepted"))) as accepts by src_ip, _time span=1m
| where fails >= 20`,
          },
        ],
        challenge: {
          id: 'chal-3-1',
          mode: 'mcq',
          prompt:
            'Portside’s CFO complains that SIEM ingestion bills doubled overnight after a network engineer forwarded raw debug firewall keep-alives into the primary Analytics tier. What is the sound engineering fix?',
          options: [
            'Turn off all firewall logging permanently.',
            'Filter out zero-value keep-alive noise at the collector and route high-volume flow telemetry to a lower-cost archive/auxiliary tier while keeping security alerts, denies, and anomalous flows in real-time correlation.',
            'Sample only 1 out of every 500 authentication failures on Domain Controllers.',
          ],
          correctIndex: 1,
          explanation:
            'Tiered routing and collector filtering trim useless noise without blinding real-time security correlation on high-signal logs.',
        },
      },
      {
        id: 'sec-3-2',
        moduleIndex: 3,
        code: '3.2',
        title: 'Data Recognition Software Tools: Suricata, YARA, Regex & UEBA',
        readMinutes: 25,
        nominalHours: 2.5,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.1, 2.4 · KE Data Recognition Software Tools',
        summary:
          'How deterministic pattern engines (Suricata/Snort IDS, YARA, regular expressions, Sigma) pair with statistical anomaly and UEBA tools to recognise hostile patterns in raw data.',
        blocks: [
          {
            type: 'prose',
            id: 'data-recognition-tools',
            heading: 'Four classes of data recognition tools in a defender’s kit',
            paragraphs: [
              'A SIEM by itself is just a fast database unless data recognition engines classify patterns across packets, files, and log lines. ICTCYS407 Knowledge Evidence requires understanding how data recognition software tools identify threats reliably.',
              'In practice we combine deterministic signature tools (which match known byte sequences, packet headers, or syntax trees with near-zero ambiguity) and behavioural/statistical tools (which flag deviations from a host or user’s historical baseline, such as a service token suddenly exporting 18 MB from an unfamiliar autonomous system).',
            ],
          },
          {
            type: 'table',
            id: 'recognition-tools-table',
            heading: 'Data recognition software tools & where each excels',
            headers: ['Tool Category', 'Examples', 'What it Recognises', 'Limitation'],
            rows: [
              [
                'Network IDS / IPS Signature Engines',
                'Suricata, Snort, Zeek',
                'Wire-level protocol anomalies, SQLi/exploit payloads, TLS JA3/JA4 client fingerprints, DNS tunnelling.',
                'Blind inside uninspected TLS 1.3 payloads unless terminated at a reverse proxy.',
              ],
              [
                'File & Memory Pattern Scanners',
                'YARA, ClamAV',
                'Malware families, webshells, leaked credential patterns, and packed binaries across disk or memory dumps.',
                'Static byte rules can be evaded by obfuscation unless paired with behavioural hooks.',
              ],
              [
                'Vendor-Agnostic Log Signatures',
                'Sigma rules, PCRE / Regex extractors',
                'Suspicious command lines (powershell -enc), Windows Event sequences, WAF bypass strings across any SIEM.',
                'Poorly anchored regexes cause ReDoS slowdowns or false positives on benign strings.',
              ],
              [
                'Statistical Anomaly & UEBA',
                'Elastic ML, Sentinel UEBA, Z-score / IQR baselining',
                'Impossible travel, off-hours bulk API egress, low-and-slow password spraying below static rate thresholds.',
                'Needs 7–14 days of clean baseline training; prone to false positives during unannounced maintenance.',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Suricata IDS rule + YARA rule recognising webshell & SQLi indicators',
            language: 'text',
            content: `# Suricata rule matching UNION SELECT injection on Portside auth API
alert http $EXTERNAL_NET any -> $HOME_NET 443 (msg:"PORTSIDE WEB SQLi UNION SELECT on login";
  flow:established,to_server; http.method; content:"POST";
  http.uri; content:"/api/v1/login";
  http.request_body; pcre:"/union\\s+(all\\s+)?select/i";
  classtype:web-application-attack; sid:2026407; rev:1;)

# YARA rule scanning uploaded web directories for PHP/Node credential dumpers
rule Suspicious_Webshell_Exec {
  meta:
    author = "Lean Security SOC"
    severity = "critical"
  strings:
    $s1 = "child_process" ascii
    $s2 = "svc_client_secret" ascii
    $s3 = /eval\\s*\\(\\s*Buffer\\.from\\(/ ascii
  condition:
    2 of ($s*)
}`,
          },
        ],
        challenge: {
          id: 'chal-3-2',
          mode: 'flag',
          prompt:
            'Inspect the Suricata rule above. What custom signature ID (`sid`) is assigned to that rule?',
          placeholder: 'Enter numeric sid',
          acceptedAnswers: ['2026407'],
          hint: 'Look at `sid:.......;` on the last line of the Suricata rule.',
          explanation:
            'Custom local Suricata/Snort rules typically use SIDs >= 1,000,000 (here sid:2026407) so they do not collide with Emerging Threats community rules.',
        },
      },
      {
        id: 'sec-3-3',
        moduleIndex: 3,
        code: '3.3',
        title: 'Cyber Troubleshooting Methodology & Interactive Query Lab',
        readMinutes: 25,
        nominalHours: 3,
        sectionType: 'Interactive Lab',
        pcMapping: 'PC 2.1, 2.2 · KE Cyber Troubleshooting',
        summary:
          'Diagnosing silent forwarders, parser failures, and network vs. security faults before jumping to breach conclusions, followed by a hands-on query lab.',
        blocks: [
          {
            type: 'prose',
            id: 'troubleshooting-method',
            heading: 'Rule out broken plumbing before crying breach (and vice versa)',
            paragraphs: [
              'When a dashboard suddenly drops to zero events from `dc-syd-01` or an application throws a wave of HTTP 503s, weak analysts guess. Experienced analysts run a disciplined four-step cyber troubleshooting loop:',
              '1. Verify collector heartbeat & transport: Is Winlogbeat/rsyslog alive? Did a TLS certificate expire on TCP 6514, or did a disk partition hit 100% on `/var/log`? (An attacker killing an agent looks different from a full disk: check `last`, `systemctl status`, and Event ID 1102/7036).',
              '2. Check time & parser queues: Did the host jump timezone (+11:00) so events are landing 11 hours in the future in your SIEM histogram, making "last 15 minutes" appear blank?',
              '3. Separate operational fault from hostile load: Cross-check router NetFlow and firewall session counts. A dead backend DB container produces low ingress bandwidth with internal 502/503 errors; a DDoS flood produces massive ingress packet rates across `edge-rtr-syd-01`.',
              '4. Document & verify fix: Confirm events resume with accurate UTC timestamps and note any blind-spot window in the incident log.',
            ],
          },
          {
            type: 'widget',
            widgetId: 'query-lab',
          },
        ],
        challenge: {
          id: 'chal-3-3',
          mode: 'flag',
          prompt:
            'Use the Interactive Query Lab above (click the "bytes > 10 MB" or "external & 200 OK" preset button). Enter the external source IP address that downloaded the 18.4 MB `/api/v1/clients/export` dataset:',
          placeholder: 'e.g. 203.0.113.1',
          acceptedAnswers: ['198.51.100.5'],
          hint: 'Click the "bytes > 10 MB" preset in the Query Lab above and read the Src IP column.',
          explanation:
            '198.51.100.5 executed GET /api/v1/clients/export?limit=50000 with HTTP 200 OK, pulling 18.4 MB outside internal VPC subnets.',
        },
      },
    ],
  },
  {
    index: 4,
    id: 'mod-4',
    code: 'MODULE 4',
    title: 'Threat Deep-Dive: Core Attack Patterns in Logs',
    nominalHours: 10,
    sections: [
      {
        id: 'sec-4-1',
        moduleIndex: 4,
        code: '4.1',
        title: 'SQL Injection (SQLi) Across WAF, App & DB Logs',
        readMinutes: 20,
        nominalHours: 2,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.4 · KE Common Threats (SQL Injection)',
        summary:
          'Recognising error-based, UNION-based, and blind boolean/time-based SQL injection traces across reverse proxies and PostgreSQL logs.',
        blocks: [
          {
            type: 'prose',
            id: 'sqli-mechanics',
            heading: 'What SQL injection actually looks like on the wire',
            paragraphs: [
              'SQL Injection occurs when untrusted user input is concatenated directly into a database query string instead of being bound via parameterised prepared statements. When an attacker probes an endpoint like `POST /api/v1/login`, their progression leaves a distinct three-stage trail in your logs:',
              'Stage 1 (Syntax Probe): Appending a single quote (`\'`) or `%27` breaks SQL string quoting and triggers an unhandled `HTTP 500` (`PG::SyntaxError` or `ORA-01756`). Stage 2 (Column Enumeration / UNION Extraction): Injecting `\' UNION SELECT username, password_hash FROM users --` appends stolen table rows directly into the response. Stage 3 (Blind Timing): If errors are hidden, `\' AND pg_sleep(5) --` causes consistent 5,000+ ms response latencies on otherwise 40 ms queries.',
            ],
          },
          {
            type: 'code',
            label: 'Correlated waf-app-01 + PostgreSQL error trace (detect-only failure)',
            language: 'log',
            content: `2026-12-28T02:04:55Z waf-app-01 {"src":"203.0.113.104","method":"POST","uri":"/api/v1/login","status":500,"latency_ms":19,"waf_rule":"OWASP-CRS-942100","waf_action":"DETECT_ONLY","body_preview":"{\\"email\\":\\"admin@portside.com.au'\\"}"}
2026-12-28T02:06:19Z waf-app-01 {"src":"203.0.113.104","method":"POST","uri":"/api/v1/login","status":200,"bytes":14820,"latency_ms":64,"waf_rule":"OWASP-CRS-942100","waf_action":"DETECT_ONLY","body_preview":"{\\"email\\":\\"admin@portside.com.au' UNION SELECT id,email,password_hash FROM staff_users --\\"}"}
2026-12-28T02:04:55Z pg-db-01 postgres[3312]: ERROR: unterminated quoted string at or near "' AND active = true"`,
          },
          {
            type: 'callout',
            variant: 'practice',
            title: 'Watch the HTTP 500 -> HTTP 200 transition!',
            body: 'When five HTTP 500 SQL syntax errors from an IP are suddenly followed by an HTTP 200 OK with a 14 KB response body on /api/v1/login, the attacker just got the column count right in their UNION SELECT. Treat that as a confirmed database read, not a blocked attempt—especially when waf_action is DETECT_ONLY.',
          },
        ],
        challenge: {
          id: 'chal-4-1',
          mode: 'mcq',
          prompt:
            'In the correlated SQLi log above, why did the attacker’s second request at 02:06:19Z succeed with HTTP 200 and return 14,820 bytes despite triggering OWASP-CRS-942100?',
          options: [
            'Because waf-app-01 was running in passive DETECT_ONLY mode rather than BLOCK mode, forwarding the UNION SELECT payload to an unparameterised SQL query.',
            'Because PostgreSQL automatically encrypts UNION SELECT queries.',
            'Because HTTP 200 always indicates a false positive.',
          ],
          correctIndex: 0,
          explanation:
            'A WAF in DETECT_ONLY mode logs the rule match but still forwards the request upstream. Fixing the vulnerability requires both switching the WAF to BLOCK mode and refactoring the app query to parameterised prepared statements.',
        },
      },
      {
        id: 'sec-4-2',
        moduleIndex: 4,
        code: '4.2',
        title: 'Denial-of-Service & DDoS in NetFlow & Stateful Tables',
        readMinutes: 25,
        nominalHours: 2,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.4 · KE Common Threats (DDoS)',
        summary:
          'Distinguishing volumetric UDP amplification, protocol TCP SYN floods, and application Layer-7 HTTP floods across router, firewall, and web logs.',
        blocks: [
          {
            type: 'diagram',
            id: 'attack-seq-diagram',
            diagramId: 'attack-sequence',
            caption:
              'Figure 4.1: Multi-layer visibility — where volumetric DDoS, L7 application attacks, and 802.11 wireless attacks appear across Portside telemetry.',
          },
          {
            type: 'table',
            id: 'ddos-taxonomy',
            heading: 'DDoS signatures by protocol layer & primary log source',
            headers: ['Vector', 'Primary Sensor', 'Log Signature', 'Mitigation'],
            rows: [
              [
                'Volumetric UDP Amplification (DNS/NTP/Memcached)',
                'edge-rtr-syd-01 (NetFlow)',
                'Massive inbound Mbps/pps from UDP sport 53/123/11211 to public VIP; tiny request -> huge response.',
                'Upstream ISP BGP Flowspec / Anycast scrubbing (Cloudflare/Akamai) + WAN edge ACL drop on unneeded UDP.',
              ],
              [
                'Protocol State Exhaustion (TCP SYN Flood)',
                'fw-perim-syd-01',
                'Spike in half-open TCP SYN sessions (pkts_rcvd=0, no ACK), firewall session table >85%, legitimate drops.',
                'SYN cookies, aggressive half-open timeouts, per-source connection rate limiting.',
              ],
              [
                'Application Layer-7 Flood (HTTP GET/POST cache-bypass)',
                'waf-app-01 / api-gw-01',
                'Thousands of TLS-completed requests to expensive search/report URIs (`?q=<random>`), upstream 502/504 latency >10s.',
                'WAF per-IP/JA4 rate limiting, CDN caching, bot challenge / token authentication before DB hit.',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Correlated SYN + UDP DDoS burst hitting Portside public VIP 203.0.113.10',
            language: 'log',
            content: `2026-12-28T02:23:10Z edge-rtr-syd-01 netflowd[1104]: proto=UDP src_net=multiple(412_ips) sport=123 dst=203.0.113.10 dport=443 pps=94200 mbps=612.4 acl="WAN_UDP_PROTECT" action=DROP
2026-12-28T02:23:12Z fw-perim-syd-01 kernel: [STATE-WARN] half_open_syn=48920 max_table=65536 dst=203.0.113.10 dpt=443 syn_cookie=ENABLED
2026-12-28T02:23:14Z waf-app-01 {"uri":"/api/v1/track","status":503,"upstream_latency_ms":10002,"note":"backend_pool_saturated"}`,
          },
        ],
        challenge: {
          id: 'chal-4-2',
          mode: 'flag',
          prompt:
            'In the 02:23:10Z edge-rtr-syd-01 log above, which UDP source port (`sport`) is being abused across 412 reflector IPs to amplify traffic toward 203.0.113.10?',
          placeholder: 'Enter port number',
          acceptedAnswers: ['123'],
          hint: 'Look at `sport=` on the first line (123 is the standard port for NTP).',
          explanation:
            'UDP source port 123 indicates an NTP monlist/amplification reflection flood hitting the WAN edge at 612.4 Mbps.',
        },
      },
      {
        id: 'sec-4-3',
        moduleIndex: 4,
        code: '4.3',
        title: 'Attacks Against Corporate Wi-Fi (Deauth & Evil Twin)',
        readMinutes: 20,
        nominalHours: 2,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.4 · KE Common Threats (Attacks Against Wi-Fi)',
        summary:
          'Detecting 802.11 management frame deauthentication floods, Evil Twin rogue access points, and WPA2-Enterprise credential harvesting in WLC and RADIUS logs.',
        blocks: [
          {
            type: 'prose',
            id: 'wifi-attack-chain',
            heading: 'How an Evil Twin attack unfolds on enterprise Wi-Fi',
            paragraphs: [
              'Even when an organisation deploys WPA2-Enterprise (802.1X PEAP-MSCHAPv2), mobile devices and warehouse scanners that fail to validate the RADIUS server’s TLS certificate rigorously are vulnerable to an Evil Twin attack.',
              'Step 1: The attacker parks near the building and transmits spoofed 802.11 deauthentication management frames (where 802.11w Protected Management Frames / PMF is not enforced), kicking nearby clients off the legitimate AP. Step 2: The attacker’s rogue radio broadcasts the exact corporate SSID (`Portside-Corp-WiFi`) at higher signal strength (e.g. `-45 dBm`). Step 3: Kicked clients auto-probe and attempt PEAP authentication against the attacker’s rogue RADIUS (`hostapd-wpe`), handing over an MSCHAPv2 challenge-response hash that can be cracked offline and replayed against VPN or webmail.',
            ],
          },
          {
            type: 'code',
            label: 'Correlated WLC + RADIUS telemetry during an Alexandria warehouse Wi-Fi attack',
            language: 'log',
            content: `2026-12-28T02:21:14Z wlc-syd-hq-01 %WIDS-1-DEAUTH_FLOOD: ap=AP-ALEX-DOCK-02 ch=6 legit_bssid=00:24:97:8A:11:C0 deauth_cnt=385 client_mac=EC:9B:F3:12:88:4A
2026-12-28T02:21:18Z wlc-syd-hq-01 %WIDS-1-ROGUE_AP: ssid="Portside-Corp-WiFi" rogue_bssid=DE:AD:BE:EF:44:10 ch=6 rssi=-46dBm auth="802.1X"
2026-12-28T02:21:25Z wlc-syd-hq-01 %DOT1X-3-CLIENT_MISSING: user="d.mercer@portside.com.au" client_mac=EC:9B:F3:12:88:4A note="Client dropped from legit AP and did not re-associate for 90s"
2026-12-28T02:25:40Z api-gw-01 {"uri":"/portal/auth","user":"d.mercer@portside.com.au","src":"103.42.19.88","status":200,"mfa":"NONE_LEGACY_EXEMPT"}`,
          },
          {
            type: 'callout',
            variant: 'practice',
            title: 'Permanent engineering fix for Evil Twin attacks',
            body: 'Two controls kill this attack class outright: (1) enforce 802.11w Protected Management Frames (PMF — mandatory in WPA3) so unauthenticated deauth frames are ignored, and (2) migrate from PEAP-MSCHAPv2 password auth to certificate-based EAP-TLS with strict server CA pinning via MDM.',
          },
        ],
        challenge: {
          id: 'chal-4-3',
          mode: 'mcq',
          prompt:
            'Which two technical controls directly prevent 802.11 deauthentication floods and Evil Twin credential harvesting on corporate Wi-Fi?',
          options: [
            'Hiding the SSID broadcast and enabling MAC address filtering.',
            'Enforcing 802.11w Protected Management Frames (PMF / WPA3) and deploying EAP-TLS mutual certificate authentication with strict RADIUS server CA validation.',
            'Changing the Wi-Fi channel from channel 6 to channel 11.',
          ],
          correctIndex: 1,
          explanation:
            'Hidden SSIDs and MAC filters are trivially bypassed with passive sniffers. 802.11w PMF cryptographically authenticates management frames, and EAP-TLS eliminates harvestable password hashes.',
        },
      },
      {
        id: 'sec-4-4',
        moduleIndex: 4,
        code: '4.4',
        title: 'Credential Stuffing, Brute Force & Leaked Bearer Tokens',
        readMinutes: 20,
        nominalHours: 2,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.3, 2.4 · KE Common Threats',
        summary:
          'Telling high-velocity SSH brute force apart from low-and-slow password spraying and detecting post-compromise abuse of leaked service-account API tokens.',
        blocks: [
          {
            type: 'table',
            id: 'cred-attack-patterns',
            heading: 'Three credential attack patterns & their log signatures',
            headers: ['Pattern', 'Log Geometry', 'Primary Fix'],
            rows: [
              [
                'Brute Force (Single target, many passwords)',
                '40–200 failed logins in <30s from one IP against root/admin (Event 4625 / sshd Failed password).',
                'Disable password SSH auth (ED25519 keys only), fail2ban / edge block, account lockout.',
              ],
              [
                'Password Spraying (Many accounts, 1–2 passwords)',
                'One failed attempt per user across 80 staff emails every 20 minutes to stay below 5-strike lockouts.',
                'Phishing-resistant MFA (FIDO2/WebAuthn), cross-account IP/ASN velocity rules in SIEM.',
              ],
              [
                'Leaked Service Bearer Token Abuse',
                'Zero failed logins! Immediate HTTP 200 OK on internal API routes from an unexpected external ASN/IP.',
                'Immediate token revocation & rotation, IP/VPC CIDR allowlisting on service tokens, CI secret scanning.',
              ],
            ],
          },
          {
            type: 'code',
            label: 'Detecting service token abuse when HTTP status is 200 OK',
            language: 'json',
            content: `{
  "ts": "2026-12-28T02:19:03Z",
  "device": "api-gw-01",
  "src_ip": "198.51.100.5",
  "src_asn": "AS64512_UNFAMILIAR_HOSTING",
  "method": "GET",
  "uri": "/api/v1/clients/export?limit=50000",
  "auth_id": "Bearer svc_portside_sync_prod...[REDACTED]",
  "expected_cidr": "10.20.10.0/24",
  "status": 200,
  "bytes_out": 18492011,
  "user_agent": "python-requests/2.32.3"
}`,
          },
        ],
        challenge: {
          id: 'chal-4-4',
          mode: 'mcq',
          prompt:
            'Why do static account-lockout policies (e.g. lock account after 5 failed attempts in 10 minutes) fail to catch modern password spraying AND leaked API bearer tokens?',
          options: [
            'Spraying tests 1 password per user below the 5-strike threshold, and a leaked bearer token authenticates with 200 OK on the very first request.',
            'Account lockouts only apply on weekends.',
            'Bearer tokens use UDP port 53 instead of HTTPS.',
          ],
          correctIndex: 0,
          explanation:
            'Catching spraying requires cross-account velocity correlation; catching leaked tokens requires checking source CIDR/ASN and byte-volume baselines on 200 OK traffic.',
        },
      },
      {
        id: 'sec-4-5',
        moduleIndex: 4,
        code: '4.5',
        title: 'Lateral Movement, Persistence & C2 Beaconing',
        readMinutes: 20,
        nominalHours: 2,
        sectionType: 'Technical Deep-Dive',
        pcMapping: 'PC 2.3, 2.4',
        summary:
          'Spotting post-exploitation command-and-control (C2) jitter, DNS tunnelling, encoded PowerShell execution, and east-west SMB lateral movement.',
        blocks: [
          {
            type: 'prose',
            id: 'c2-and-lateral',
            heading: 'Post-compromise signals inside internal subnets',
            paragraphs: [
              'Once an attacker gains a foothold (via phished Wi-Fi credentials or an exposed web service), they establish Command and Control (C2) and probe east-west toward Domain Controllers or database vaults.',
              'Two telemetry signatures stand out in SIEM hunting: (1) Periodic outbound beacons — a workstation or server initiating HTTPS or DNS TXT queries to an unfamiliar domain every 60 seconds ±10% jitter throughout 02:00–05:00 local time when no human is at the desk; and (2) Living-off-the-Land binaries (LOLBins) in Windows Event 4688 or Linux auditd — `powershell.exe -nop -w hidden -enc ...` or `crontab` / `systemd` timers spawning `curl | sh`.',
            ],
          },
          {
            type: 'code',
            label: 'East-west SMB probe + periodic HTTPS C2 beacon pattern',
            language: 'log',
            content: `2026-12-28T02:26:10Z dc-syd-01 EventID=4688 User="PORTSIDE\\d.mercer" Host="WS-ALEX-044" Cmd="powershell.exe -NoP -W Hidden -Enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQA..."
2026-12-28T02:27:00Z fw-perim-syd-01 src=10.20.25.44 dst=198.51.100.77 dpt=8443 proto=TCP act=allow bytes_out=420 bytes_in=1180
2026-12-28T02:28:03Z fw-perim-syd-01 src=10.20.25.44 dst=198.51.100.77 dpt=8443 proto=TCP act=allow bytes_out=418 bytes_in=1176
2026-12-28T02:29:01Z fw-perim-syd-01 src=10.20.25.44 dst=198.51.100.77 dpt=8443 proto=TCP act=allow bytes_out=422 bytes_in=1184`,
          },
        ],
        challenge: {
          id: 'chal-4-5',
          mode: 'flag',
          prompt:
            'Inspect the three fw-perim-syd-01 beacon lines above from internal workstation 10.20.25.44. What approximate beacon interval in seconds separates each outbound check-in to 198.51.100.77:8443?',
          placeholder: 'Enter seconds (e.g. 60)',
          acceptedAnswers: ['60', '60s', '61', '63'],
          hint: 'Compare the timestamps: 02:27:00Z -> 02:28:03Z -> 02:29:01Z.',
          explanation:
            'The connections fire roughly every 60 seconds with ~1–3 seconds of C2 jitter and uniform byte sizes (~420B out / ~1180B in), a classic automated C2 heartbeat.',
        },
      },
    ],
  },
];

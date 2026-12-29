import React from 'react';
import type { DiagramId } from '../../types';

export const TechnicalDiagram: React.FC<{
  diagramId: DiagramId;
  caption?: string;
}> = ({ diagramId, caption }) => {
  return (
    <figure
      data-testid={`svg-diagram-${diagramId}`}
      className="overflow-hidden rounded-lg border border-[#263348] bg-[#141D2B]"
    >
      <div className="overflow-x-auto p-4 sm:p-5">
        {diagramId === 'network-topology' && <NetworkTopologySvg />}
        {diagramId === 'siem-pipeline' && <SiemPipelineSvg />}
        {diagramId === 'attack-sequence' && <AttackSequenceSvg />}
        {diagramId === 'risk-matrix' && <RiskMatrixSvg />}
      </div>
      {caption && (
        <figcaption className="border-t border-[#263348] bg-[#111927] px-4 py-2.5 text-xs text-[#6E7F9B]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

const NetworkTopologySvg: React.FC = () => (
  <svg
    viewBox="0 0 780 340"
    className="mx-auto block w-full min-w-[640px] max-w-[780px]"
    role="img"
    aria-label="Portside Freight Systems Hybrid Network Topology"
  >
    <rect width="780" height="340" rx="6" fill="#111927" />
    {/* Zone backgrounds */}
    <rect x="275" y="18" width="235" height="145" rx="6" fill="#162032" stroke="#263348" />
    <text x="287" y="36" fill="#9FEF00" fontSize="10" fontFamily="monospace">
      AWS SYDNEY (ap-southeast-2) · VLAN-10 DMZ
    </text>

    <rect x="275" y="178" width="235" height="144" rx="6" fill="#162032" stroke="#263348" />
    <text x="287" y="196" fill="#38BDF8" fontSize="10" fontFamily="monospace">
      VLAN-04 MGMT &amp; VLAN-99 SEC
    </text>

    <rect x="530" y="18" width="232" height="304" rx="6" fill="#162032" stroke="#263348" />
    <text x="542" y="36" fill="#FFAF00" fontSize="10" fontFamily="monospace">
      ALEXANDRIA HQ (CORP &amp; 802.1X WI-FI)
    </text>

    {/* Connecting lines */}
    <line x1="92" y1="170" x2="132" y2="170" stroke="#47597A" strokeWidth="2" />
    <line x1="238" y1="170" x2="275" y2="95" stroke="#47597A" strokeWidth="1.75" />
    <line x1="238" y1="170" x2="275" y2="245" stroke="#47597A" strokeWidth="1.75" />
    <line x1="510" y1="170" x2="530" y2="170" stroke="#47597A" strokeWidth="1.75" strokeDasharray="4 3" />

    {/* Internet + Edge Router + Firewall */}
    <rect x="16" y="142" width="76" height="56" rx="5" fill="#1A2332" stroke="#33445E" />
    <text x="54" y="166" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
      Internet
    </text>
    <text x="54" y="182" textAnchor="middle" fill="#6E7F9B" fontSize="9" fontFamily="monospace">
      WAN / ISP
    </text>

    <rect x="132" y="88" width="106" height="68" rx="5" fill="#1A2332" stroke="#9FEF00" strokeOpacity="0.55" />
    <text x="185" y="110" textAnchor="middle" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      edge-rtr-syd-01
    </text>
    <text x="185" y="126" textAnchor="middle" fill="#A4B1CD" fontSize="9.5" fontFamily="monospace">
      203.0.113.10 VIP
    </text>
    <text x="185" y="142" textAnchor="middle" fill="#9FEF00" fontSize="8.5" fontFamily="monospace">
      NetFlow v9 / ACL
    </text>

    <rect x="132" y="182" width="106" height="68" rx="5" fill="#1A2332" stroke="#38BDF8" strokeOpacity="0.55" />
    <text x="185" y="204" textAnchor="middle" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      fw-perim-syd-01
    </text>
    <text x="185" y="220" textAnchor="middle" fill="#A4B1CD" fontSize="9.5" fontFamily="monospace">
      10.20.0.1
    </text>
    <text x="185" y="236" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontFamily="monospace">
      Stateful CEF / NAT
    </text>
    <line x1="185" y1="156" x2="185" y2="182" stroke="#47597A" strokeWidth="2" />

    {/* DMZ Nodes */}
    <rect x="290" y="50" width="204" height="46" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="300" y="69" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      waf-app-01 · 10.20.10.45
    </text>
    <text x="300" y="84" fill="#A4B1CD" fontSize="9.5">
      Reverse Proxy &amp; OWASP CRS (/api/v1/login)
    </text>

    <rect x="290" y="106" width="204" height="46" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="300" y="125" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      api-gw-01 · 10.20.10.22
    </text>
    <text x="300" y="140" fill="#A4B1CD" fontSize="9.5">
      REST API Gateway (/api/v1/clients/export)
    </text>

    {/* Mgmt & Sec Nodes */}
    <rect x="290" y="210" width="204" height="46" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="300" y="229" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      bastion-01 · 10.20.4.12
    </text>
    <text x="300" y="244" fill="#A4B1CD" fontSize="9.5">
      Ubuntu SSH Jump Host (/var/log/auth.log)
    </text>

    <rect x="290" y="264" width="204" height="46" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="300" y="283" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      sec-nessus-01 · 10.20.99.50
    </text>
    <text x="300" y="298" fill="#A4B1CD" fontSize="9.5">
      CAB Authorised Vuln Scanner (CHG-4812)
    </text>

    {/* Alexandria HQ Nodes */}
    <rect x="544" y="54" width="204" height="62" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="554" y="75" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      dc-syd-01 · 10.20.20.10
    </text>
    <text x="554" y="91" fill="#A4B1CD" fontSize="9.5">
      Win Server 2022 AD DC &amp; Internal DNS
    </text>
    <text x="554" y="105" fill="#6E7F9B" fontSize="8.5" fontFamily="monospace">
      Event IDs 4624 / 4625 / 4688 / 4720
    </text>

    <rect x="544" y="132" width="204" height="64" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="554" y="153" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      wlc-syd-hq-01 · 10.20.30.5
    </text>
    <text x="554" y="169" fill="#A4B1CD" fontSize="9.5">
      802.1X Wireless Controller (Dock APs)
    </text>
    <text x="554" y="184" fill="#FFAF00" fontSize="8.5" fontFamily="monospace">
      WIDS Deauth &amp; Rogue BSSID Alerts
    </text>

    <rect x="544" y="212" width="204" height="54" rx="4" fill="#1E2A3B" stroke="#2D3D56" />
    <text x="554" y="233" fill="#F1F5F9" fontSize="10.5" fontWeight="600" fontFamily="monospace">
      WS-ALEX-044 · 10.20.25.44
    </text>
    <text x="554" y="249" fill="#A4B1CD" fontSize="9.5">
      Dispatch Laptop (d.mercer@portside)
    </text>

    <text x="544" y="294" fill="#6E7F9B" fontSize="9.5" fontFamily="monospace">
      IPsec / Direct Connect Tunnel ↔ VPC
    </text>
  </svg>
);

const SiemPipelineSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 190"
    className="mx-auto block w-full min-w-[620px] max-w-[760px]"
    role="img"
    aria-label="SIEM Log Ingestion and Normalisation Pipeline"
  >
    <rect width="760" height="190" rx="6" fill="#111927" />
    {[
      {
        x: 18,
        title: '1. Raw Emitters',
        sub1: 'NetFlow · CEF · JSON',
        sub2: 'Syslog · WinEvent · WLC',
        accent: '#38BDF8',
      },
      {
        x: 204,
        title: '2. Edge Collector',
        sub1: 'Mask Bearer & PII (APP 11)',
        sub2: 'UTC / NTP Offset Tagging',
        accent: '#9FEF00',
      },
      {
        x: 390,
        title: '3. Schema Parser',
        sub1: 'Map to ECS / CIM Fields',
        sub2: 'De-dup Retry Batch IDs',
        accent: '#38BDF8',
      },
      {
        x: 576,
        title: '4. SIEM & Archive',
        sub1: 'Suricata / Sigma / UEBA',
        sub2: '2-Yr Append-Only Store',
        accent: '#9FEF00',
      },
    ].map((step, i) => (
      <g key={step.title}>
        <rect
          x={step.x}
          y="38"
          width="166"
          height="114"
          rx="6"
          fill="#1A2332"
          stroke="#263348"
        />
        <rect x={step.x} y="38" width="166" height="4" rx="2" fill={step.accent} />
        <text
          x={step.x + 14}
          y="68"
          fill="#F1F5F9"
          fontSize="12"
          fontWeight="600"
        >
          {step.title}
        </text>
        <text
          x={step.x + 14}
          y="96"
          fill="#A4B1CD"
          fontSize="10"
          fontFamily="monospace"
        >
          {step.sub1}
        </text>
        <text
          x={step.x + 14}
          y="116"
          fill="#6E7F9B"
          fontSize="10"
          fontFamily="monospace"
        >
          {step.sub2}
        </text>
        {i < 3 && (
          <path
            d={`M ${step.x + 170} 95 L ${step.x + 198} 95`}
            stroke="#9FEF00"
            strokeWidth="1.75"
          />
        )}
      </g>
    ))}
  </svg>
);

const AttackSequenceSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 220"
    className="mx-auto block w-full min-w-[620px] max-w-[760px]"
    role="img"
    aria-label="Multi-Layer Attack Visibility Across Network, Application, and Wireless Sensors"
  >
    <rect width="760" height="220" rx="6" fill="#111927" />
    {/* Row 1: L3/L4 DDoS */}
    <rect x="20" y="22" width="720" height="50" rx="5" fill="#162032" stroke="#263348" />
    <text x="36" y="44" fill="#FF5F5F" fontSize="11" fontWeight="600" fontFamily="monospace">
      L3/L4 DDoS (UDP/123 + SYN)
    </text>
    <text x="36" y="60" fill="#6E7F9B" fontSize="9.5">
      618 Mbps · 96.4 kpps · 49k half-open SYNs
    </text>
    <text x="330" y="51" fill="#A4B1CD" fontSize="10.5" fontFamily="monospace">
      → edge-rtr-syd-01 (NetFlow DROP) → fw-perim-syd-01 (89% state table) → 503 Outage
    </text>

    {/* Row 2: L7 SQLi & Token Exfil */}
    <rect x="20" y="85" width="720" height="50" rx="5" fill="#162032" stroke="#263348" />
    <text x="36" y="107" fill="#FFAF00" fontSize="11" fontWeight="600" fontFamily="monospace">
      L7 App (SQLi &amp; Bearer Exfil)
    </text>
    <text x="36" y="123" fill="#6E7F9B" fontSize="9.5">
      Normal TLS on port 443 to router/FW
    </text>
    <text x="330" y="114" fill="#A4B1CD" fontSize="10.5" fontFamily="monospace">
      → TLS Terminated at waf-app-01 &amp; api-gw-01 → UNION SELECT / 18.4 MB 200 OK
    </text>

    {/* Row 3: 802.11 Wi-Fi Evil Twin */}
    <rect x="20" y="148" width="720" height="50" rx="5" fill="#162032" stroke="#263348" />
    <text x="36" y="170" fill="#38BDF8" fontSize="11" fontWeight="600" fontFamily="monospace">
      802.11 RF (Deauth + Evil Twin)
    </text>
    <text x="36" y="186" fill="#6E7F9B" fontSize="9.5">
      Local Alexandria Dock RF (bypasses WAN)
    </text>
    <text x="330" y="177" fill="#A4B1CD" fontSize="10.5" fontFamily="monospace">
      → wlc-syd-hq-01 (%WIDS-1-ROGUE_AP -46dBm) → dc-syd-01 (Event 4625 / 4688 PS)
    </text>
  </svg>
);

const RiskMatrixSvg: React.FC = () => {
  const likelihoods = ['Almost Certain', 'Likely', 'Possible', 'Unlikely', 'Rare'];
  const impacts = ['Insignificant', 'Minor', 'Moderate', 'Major', 'Critical'];
  const cellColor = (r: number, c: number) => {
    const score = (5 - r) * (c + 1);
    if (score >= 15) return '#4A1D24';
    if (score >= 8) return '#463218';
    if (score >= 4) return '#1B3144';
    return '#182635';
  };
  const cellLabel = (r: number, c: number) => {
    const score = (5 - r) * (c + 1);
    if (score >= 15) return 'P1 Critical';
    if (score >= 8) return 'P2 High';
    if (score >= 4) return 'P3 Med';
    return 'P4 Low';
  };

  return (
    <svg
      viewBox="0 0 680 260"
      className="mx-auto block w-full min-w-[540px] max-w-[680px]"
      role="img"
      aria-label="5 by 5 Cyber Risk Likelihood and Impact Matrix"
    >
      <rect width="680" height="260" rx="6" fill="#111927" />
      {impacts.map((imp, c) => (
        <text
          key={imp}
          x={185 + c * 96}
          y="28"
          textAnchor="middle"
          fill="#A4B1CD"
          fontSize="10.5"
          fontWeight="600"
        >
          {imp}
        </text>
      ))}
      {likelihoods.map((lik, r) => (
        <g key={lik}>
          <text
            x="125"
            y={64 + r * 40}
            textAnchor="end"
            fill="#A4B1CD"
            fontSize="10.5"
          >
            {lik}
          </text>
          {impacts.map((_, c) => (
            <g key={c}>
              <rect
                x={140 + c * 96}
                y={42 + r * 40}
                width="90"
                height="34"
                rx="4"
                fill={cellColor(r, c)}
                stroke="#2B3A52"
              />
              <text
                x={185 + c * 96}
                y={63 + r * 40}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="10"
                fontFamily="monospace"
              >
                {cellLabel(r, c)}
              </text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
};

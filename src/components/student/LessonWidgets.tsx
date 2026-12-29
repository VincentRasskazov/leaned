import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export const CopyableCodeBlock: React.FC<{
  label: string;
  content: string;
}> = ({ label, content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#263348] bg-[#0D131F]">
      <div className="flex items-center justify-between border-b border-[#1E2A3B] bg-[#141D2B] px-4 py-2">
        <span className="font-mono text-xs text-[#A4B1CD]">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] text-[#A4B1CD] transition-colors hover:bg-[#1E2A3B] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#9FEF00]" strokeWidth={2} />
              <span className="text-[#9FEF00]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" strokeWidth={1.75} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-[#D6DFEE]">
        {content}
      </pre>
    </div>
  );
};

export const FieldClassifierWidget: React.FC = () => {
  const fields = [
    {
      name: 'http.request.headers.authorization ("Bearer svc_prod_991a...")',
      expected: 'Hash/Mask',
      why: 'Keep a keyed SHA-256 fingerprint or prefix for correlation, mask the live secret.',
    },
    {
      name: 'source.ip ("198.51.100.5") & http.response.status_code (200)',
      expected: 'Ingest Raw',
      why: 'Essential network triage metadata required for attribution and firewall blocking.',
    },
    {
      name: 'request.body.password ("Summer2026!")',
      expected: 'Drop',
      why: 'Plaintext user passwords have zero investigative value and violate APP 11 protection.',
    },
  ] as const;

  const [choices, setChoices] = useState<Record<number, string>>({});

  return (
    <div
      data-testid="widget-field-classifier"
      className="rounded-lg border border-[#263348] bg-[#1A2332] p-5"
    >
      <div className="font-mono text-xs font-semibold text-[#9FEF00]">
        INTERACTIVE DRILL · COLLECTOR FIELD SCRUBBING
      </div>
      <p className="mt-1 text-xs text-[#A4B1CD]">
        Classify how Fluent Bit / Vector should handle each incoming field
        before indexing into the SIEM:
      </p>
      <div className="mt-4 space-y-3">
        {fields.map((f, idx) => {
          const picked = choices[idx];
          const isRight = picked === f.expected;
          return (
            <div
              key={f.name}
              className="rounded-md border border-[#263348] bg-[#111927] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#F1F5F9]">
                  {f.name}
                </span>
                <div className="inline-flex gap-1.5">
                  {(['Ingest Raw', 'Hash/Mask', 'Drop'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setChoices((prev) => ({ ...prev, [idx]: opt }))
                      }
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        picked === opt
                          ? isRight
                            ? 'bg-[#9FEF00] text-[#0F172A]'
                            : 'bg-[#FF5F5F] text-white'
                          : 'border border-[#263348] bg-[#1A2332] text-[#A4B1CD] hover:text-white'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              {picked && (
                <p
                  className={`mt-2 text-xs ${
                    isRight ? 'text-[#9FEF00]' : 'text-[#FFAF00]'
                  }`}
                >
                  {isRight ? 'Correct: ' : `Expected ${f.expected}: `}
                  {f.why}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LogParserWidget: React.FC = () => {
  const samples = [
    {
      id: 'bastion',
      label: '1. bastion-01 (sshd)',
      broken: `Dec 28 13:14:07 bastion-01 sshd[5210]: Failed password for root from 203.0.113.88 port 51910 ssh2
# Problem: Local AEDT wall-clock without year or timezone offset; source IP buried in free-text string.`,
      ecs: `{
  "@timestamp": "2026-12-28T02:14:07.000Z",
  "host.hostname": "bastion-01",
  "process.name": "sshd",
  "event.category": "authentication",
  "event.outcome": "failure",
  "user.name": "root",
  "source.ip": "203.0.113.88",
  "source.port": 51910
}`,
    },
    {
      id: 'waf',
      label: '2. waf-app-01 (nginx)',
      broken: `28/Dec/2026:13:05:44 +1100 waf-app-01 remote_addr=203.0.113.104 req="POST /api/v1/login" status=200 body_bytes=14820 rule=942100
# Problem: Non-ISO timestamp with +1100 offset and vendor-specific key "remote_addr" instead of "source.ip".`,
      ecs: `{
  "@timestamp": "2026-12-28T02:05:44.000Z",
  "host.hostname": "waf-app-01",
  "event.category": "web",
  "http.request.method": "POST",
  "url.path": "/api/v1/login",
  "http.response.status_code": 200,
  "http.response.body.bytes": 14820,
  "source.ip": "203.0.113.104",
  "rule.id": "OWASP-CRS-942100"
}`,
    },
    {
      id: 'dc',
      label: '3. dc-syd-01 (WinEvent 4625)',
      broken: `2026-12-28 13:21:48 dc-syd-01 Security EventID=4625 TargetUserName=Administrator IpAddress=10.20.25.44 SubStatus=0xC000006A
# Problem: Local Windows clock (+192s CMOS drift, no Z suffix) and Windows field "IpAddress" breaks cross-sensor source.ip joins.`,
      ecs: `{
  "@timestamp": "2026-12-28T02:18:36.000Z",
  "host.hostname": "dc-syd-01",
  "event.code": "4625",
  "event.category": "authentication",
  "event.outcome": "failure",
  "user.name": "Administrator",
  "source.ip": "10.20.25.44",
  "host.clock_skew_corrected_sec": -192
}`,
    },
  ] as const;

  const [sampleIdx, setSampleIdx] = useState(0);
  const [selectedPattern, setSelectedPattern] = useState<'broken' | 'ecs'>('ecs');
  const activeSample = samples[sampleIdx];

  return (
    <div
      data-testid="widget-log-parser"
      className="rounded-lg border border-[#263348] bg-[#1A2332] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-xs font-semibold text-[#9FEF00]">
            INTERACTIVE PARSER · ECS SCHEMA &amp; UTC NORMALISATION
          </div>
          <p className="mt-0.5 text-xs text-[#A4B1CD]">
            Inspect all three raw Portside sensor formats and compare against
            ECS-normalised UTC JSON.
          </p>
        </div>
        <div className="inline-flex rounded border border-[#263348] bg-[#111927] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setSelectedPattern('broken')}
            className={`rounded px-2.5 py-1 font-mono ${
              selectedPattern === 'broken'
                ? 'bg-[#1E2A3B] text-[#FFAF00]'
                : 'text-[#A4B1CD]'
            }`}
          >
            Raw Vendor Line
          </button>
          <button
            type="button"
            onClick={() => setSelectedPattern('ecs')}
            className={`rounded px-2.5 py-1 font-mono ${
              selectedPattern === 'ecs'
                ? 'bg-[#1E2A3B] text-[#9FEF00]'
                : 'text-[#A4B1CD]'
            }`}
          >
            ECS Normalised (UTC)
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {samples.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            data-testid={`log-parser-sample-${s.id}`}
            onClick={() => setSampleIdx(idx)}
            className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
              sampleIdx === idx
                ? 'bg-[#9FEF00] font-semibold text-[#0F172A]'
                : 'border border-[#263348] bg-[#111927] text-[#A4B1CD] hover:text-white'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <pre className="mt-3 overflow-x-auto rounded border border-[#263348] bg-[#0D131F] p-3.5 font-mono text-xs leading-6 text-[#D6DFEE]">
        {selectedPattern === 'broken' ? activeSample.broken : activeSample.ecs}
      </pre>
    </div>
  );
};

export const QueryLabWidget: React.FC = () => {
  const rows = [
    {
      ts: '02:16:04Z',
      device: 'api-gw-01',
      src: '10.20.10.45',
      uri: 'GET /api/v1/shipments?depot=BOTANY',
      status: 200,
      bytes: '8.4 KB',
    },
    {
      ts: '02:17:19Z',
      device: 'waf-app-01',
      src: '203.0.113.104',
      uri: 'POST /api/v1/login (SQL syntax err)',
      status: 500,
      bytes: '0.4 KB',
    },
    {
      ts: '02:18:11Z',
      device: 'bastion-01',
      src: '203.0.113.88',
      uri: 'sshd: Failed password for root (x24)',
      status: 401,
      bytes: '0.0 KB',
    },
    {
      ts: '02:19:03Z',
      device: 'api-gw-01',
      src: '198.51.100.5',
      uri: 'GET /api/v1/clients/export?limit=50000',
      status: 200,
      bytes: '18.4 MB',
    },
    {
      ts: '02:20:40Z',
      device: 'waf-app-01',
      src: '10.20.0.15',
      uri: 'GET /healthz (ALB checker)',
      status: 200,
      bytes: '0.1 KB',
    },
  ];

  const [preset, setPreset] = useState<'all' | 'large' | 'errors' | 'external200'>(
    'all',
  );

  const filtered = rows.filter((r) => {
    if (preset === 'large') return r.bytes.includes('MB');
    if (preset === 'errors') return r.status >= 400;
    if (preset === 'external200')
      return !r.src.startsWith('10.20.') && r.status === 200;
    return true;
  });

  return (
    <div
      data-testid="widget-query-lab"
      className="overflow-hidden rounded-lg border border-[#263348] bg-[#0D131F]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2A3B] bg-[#141D2B] px-4 py-3">
        <span className="font-mono text-xs font-semibold text-[#9FEF00]">
          QUERY LAB · BASELINE ANOMALY PIVOTS
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All (5)'],
              ['errors', 'status >= 400'],
              ['large', 'bytes > 10 MB'],
              ['external200', 'external & 200 OK'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPreset(id)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                preset === id
                  ? 'bg-[#9FEF00] font-semibold text-[#0F172A]'
                  : 'border border-[#263348] bg-[#111927] text-[#A4B1CD] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead className="border-b border-[#1E2A3B] text-[#6E7F9B]">
            <tr>
              <th className="px-4 py-2">UTC</th>
              <th className="px-4 py-2">Device</th>
              <th className="px-4 py-2">Src IP</th>
              <th className="px-4 py-2">Event / URI</th>
              <th className="px-4 py-2">Code</th>
              <th className="px-4 py-2 text-right">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1A2332] text-[#D6DFEE]">
            {filtered.map((r, i) => (
              <tr key={i}>
                <td className="px-4 py-2 text-[#6E7F9B]">{r.ts}</td>
                <td className="px-4 py-2 text-[#38BDF8]">{r.device}</td>
                <td className="px-4 py-2">{r.src}</td>
                <td className="px-4 py-2">{r.uri}</td>
                <td className="px-4 py-2">{r.status}</td>
                <td className="px-4 py-2 text-right">{r.bytes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const RiskCalculatorWidget: React.FC = () => {
  const [likelihood, setLikelihood] = useState(5);
  const [impact, setImpact] = useState(5);

  const score = likelihood * impact;
  const rating =
    score >= 15
      ? { label: 'P1 Critical (Immediate 30m SLA)', color: 'text-[#FF5F5F]' }
      : score >= 8
        ? { label: 'P2 High (4h Containment SLA)', color: 'text-[#FFAF00]' }
        : score >= 4
          ? { label: 'P3 Medium (24h Engineering Queue)', color: 'text-[#38BDF8]' }
          : { label: 'P4 Low (Routine Hardening)', color: 'text-[#A4B1CD]' };

  return (
    <div
      data-testid="widget-risk-calculator"
      className="rounded-lg border border-[#263348] bg-[#1A2332] p-5"
    >
      <div className="font-mono text-xs font-semibold text-[#9FEF00]">
        INTERACTIVE SCORER · 5×5 LIKELIHOOD × BUSINESS IMPACT
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs text-[#A4B1CD]">
            Likelihood (1 Rare – 5 Confirmed)
          </label>
          <select
            value={likelihood}
            onChange={(e) => setLikelihood(Number(e.target.value))}
            className="mt-1.5 w-full rounded border border-[#263348] bg-[#111927] px-3 py-2 text-xs text-white focus:border-[#9FEF00] focus:outline-none"
          >
            <option value={5}>5 — Almost Certain / Active</option>
            <option value={4}>4 — Likely</option>
            <option value={3}>3 — Possible</option>
            <option value={2}>2 — Unlikely</option>
            <option value={1}>1 — Rare</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#A4B1CD]">
            Business Impact (1 Minor – 5 Critical)
          </label>
          <select
            value={impact}
            onChange={(e) => setImpact(Number(e.target.value))}
            className="mt-1.5 w-full rounded border border-[#263348] bg-[#111927] px-3 py-2 text-xs text-white focus:border-[#9FEF00] focus:outline-none"
          >
            <option value={5}>5 — Critical (NDB Breach / Total Halt)</option>
            <option value={4}>4 — Major (Depot Outage / Cred Dump)</option>
            <option value={3}>3 — Moderate (Single Host / Degraded)</option>
            <option value={2}>2 — Minor</option>
            <option value={1}>1 — Insignificant</option>
          </select>
        </div>

        <div className="rounded border border-[#263348] bg-[#111927] p-3">
          <div className="text-[11px] text-[#6E7F9B]">Computed Priority</div>
          <div className={`mt-1 font-mono text-sm font-bold ${rating.color}`}>
            Score {score}/25 · {rating.label}
          </div>
        </div>
      </div>
    </div>
  );
};

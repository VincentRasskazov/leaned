import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Download,
  Map,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import {
  AT2_SIEM_EVENTS,
  PORTSIDE_ASSETS,
  PORTSIDE_CHANGE_REGISTER,
  PORTSIDE_POLICIES,
} from '../../data/assessments/at2SiemDataset';
import type {
  EventTagStatus,
  RawSiemEvent,
  SiemDeviceSource,
  SiemProtocol,
} from '../../types';
import {
  exportSiemDatasetCsv,
  exportSiemDatasetJson,
} from '../../utils/downloads';
import { useEscapeKey } from '../../utils/useEscapeKey';
import { TechnicalDiagram } from '../diagrams/TechnicalDiagrams';

type RefTabId = 'network' | 'changes' | 'policies' | 'timesync';

function matchesKeyValueQuery(ev: RawSiemEvent, rawQuery: string): boolean {
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    if (tok.includes(':')) {
      const [key, val] = tok.split(':', 2);
      if (!val) continue;
      if (key === 'source' || key === 'device' || key === 'host') {
        if (!ev.device.toLowerCase().includes(val)) return false;
      } else if (key === 'src' || key === 'srcip') {
        if (!ev.srcIp.toLowerCase().includes(val)) return false;
      } else if (key === 'dst' || key === 'dstip') {
        if (!ev.dstIp.toLowerCase().includes(val)) return false;
      } else if (key === 'status' || key === 'code' || key === 'act') {
        if (!ev.statusOrAction.toLowerCase().includes(val)) return false;
      } else if (key === 'port' || key === 'dport') {
        if (String(ev.port) !== val) return false;
      } else if (key === 'proto') {
        if (!ev.protocol.toLowerCase().includes(val)) return false;
      } else if (
        !ev.rawPayload.toLowerCase().includes(tok) &&
        !ev.excerpt.toLowerCase().includes(tok)
      ) {
        return false;
      }
    } else {
      const hay =
        `${ev.id} ${ev.utcTimestamp} ${ev.device} ${ev.protocol} ${ev.srcIp} ${ev.dstIp} ${ev.port} ${ev.statusOrAction} ${ev.excerpt} ${ev.rawPayload}`.toLowerCase();
      if (!hay.includes(tok)) return false;
    }
  }
  return true;
}

export const At2SiemWorkbench: React.FC = () => {
  const {
    state,
    setAssessmentTab,
    setEventTag,
    setEventNote,
    setScratchpadNotes,
    recordLogInspection,
    recordFilterUse,
    recordSearchQuery,
    recordReferenceTabOpen,
    recordDatasetExported,
  } = useAppState();

  const ws = state.studentWorkspace;

  const [query, setQuery] = useState('');
  const [deviceFilter, setDeviceFilter] = useState<'All' | SiemDeviceSource>(
    'All',
  );
  const [protoFilter, setProtoFilter] = useState<'All' | SiemProtocol>('All');
  const [tagFilter, setTagFilter] = useState<'All' | EventTagStatus>('All');

  // Slide-over drawers
  const [inspectedEvent, setInspectedEvent] = useState<RawSiemEvent | null>(
    null,
  );
  const [refDrawerTab, setRefDrawerTab] = useState<RefTabId | null>(null);

  useEscapeKey(Boolean(inspectedEvent), () => setInspectedEvent(null));
  useEscapeKey(Boolean(refDrawerTab), () => setRefDrawerTab(null));

  // Time-sync converter state
  const [utcHourInput, setUtcHourInput] = useState('02:19');

  const filteredEvents = useMemo(() => {
    return AT2_SIEM_EVENTS.filter((ev) => {
      if (deviceFilter !== 'All' && ev.device !== deviceFilter) return false;
      if (protoFilter !== 'All' && ev.protocol !== protoFilter) return false;
      const currentTag = ws.eventTags[ev.id] ?? 'unreviewed';
      if (tagFilter !== 'All' && currentTag !== tagFilter) return false;
      if (query.trim() && !matchesKeyValueQuery(ev, query)) return false;
      return true;
    });
  }, [deviceFilter, protoFilter, tagFilter, query, ws.eventTags]);

  const threatCount = Object.values(ws.eventTags).filter(
    (t) => t === 'threat',
  ).length;
  const benignCount = Object.values(ws.eventTags).filter(
    (t) => t === 'benign',
  ).length;
  const anomalyCount = Object.values(ws.eventTags).filter(
    (t) => t === 'anomaly',
  ).length;

  const openRefTab = (tab: RefTabId) => {
    setRefDrawerTab(tab);
    recordReferenceTabOpen(tab);
  };

  const handleOpenEvent = (ev: RawSiemEvent) => {
    setInspectedEvent(ev);
    recordLogInspection(ev.id);
  };

  const convertUtcToSydney = (hhmm: string) => {
    const match = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return { aedt: 'Invalid HH:MM', aest: 'Invalid HH:MM' };
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h > 23 || m > 59) return { aedt: 'Invalid HH:MM', aest: 'Invalid HH:MM' };
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      aedt: `${pad((h + 11) % 24)}:${pad(m)} AEDT (Sydney Summer UTC+11)`,
      aest: `${pad((h + 10) % 24)}:${pad(m)} AEST (Brisbane / Winter UTC+10)`,
    };
  };

  const convertedTime = convertUtcToSydney(utcHourInput);

  return (
    <div data-testid="at2-panel" className="px-5 py-6 sm:px-8">
      {/* Top Workbench Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#263348] pb-5">
        <div>
          <div className="font-mono text-xs text-[#A4B1CD]">
            Assessment Task 2 · Multi-Source SIEM Workbench (45 correlated events)
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#F1F5F9]">
            Portside Freight Systems — Raw Telemetry Triage
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#A4B1CD]">
            Query raw events (
            <code className="rounded bg-[#1A2332] px-1.5 py-0.5 font-mono text-[11px] text-[#E2E8F0]">
              source:wlc
            </code>
            ,{' '}
            <code className="rounded bg-[#1A2332] px-1.5 py-0.5 font-mono text-[11px] text-[#E2E8F0]">
              src:198.51.100.5
            </code>
            ,{' '}
            <code className="rounded bg-[#1A2332] px-1.5 py-0.5 font-mono text-[11px] text-[#E2E8F0]">
              status:500
            </code>
            ,{' '}
            <code className="rounded bg-[#1A2332] px-1.5 py-0.5 font-mono text-[11px] text-[#E2E8F0]">
              port:22
            </code>
            ), cross-check CAB tickets in the Reference Drawer, tag threats,
            false positives, and reliability gaps, and export your scoped
            dataset.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="open-ref-network-btn"
            onClick={() => openRefTab('network')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#CAD2E2] hover:border-[#3E5272] hover:text-white"
          >
            <Map className="h-3.5 w-3.5 text-[#A4B1CD]" strokeWidth={1.75} />
            Network Map
          </button>
          <button
            type="button"
            data-testid="open-ref-changes-btn"
            onClick={() => openRefTab('changes')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#CAD2E2] hover:border-[#3E5272] hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#A4B1CD]" strokeWidth={1.75} />
            Change Register &amp; Assets
          </button>
          <button
            type="button"
            data-testid="open-ref-policies-btn"
            onClick={() => openRefTab('policies')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#CAD2E2] hover:border-[#3E5272] hover:text-white"
          >
            <Shield className="h-3.5 w-3.5 text-[#A4B1CD]" strokeWidth={1.75} />
            Org Policies
          </button>
          <button
            type="button"
            data-testid="open-ref-timesync-btn"
            onClick={() => openRefTab('timesync')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-1.5 text-xs font-medium text-[#CAD2E2] hover:border-[#3E5272] hover:text-white"
          >
            <Clock className="h-3.5 w-3.5 text-[#A4B1CD]" strokeWidth={1.75} />
            Time-Sync &amp; Notes
          </button>
        </div>
      </div>

      {/* Filter & Export Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[260px] flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7F9B]"
              strokeWidth={1.75}
            />
            <input
              type="text"
              data-testid="siem-search-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim().length >= 3) {
                  recordSearchQuery(e.target.value);
                }
              }}
              placeholder="Query e.g. source:wlc, src:198.51.100.5, status:500, port:22, UNION..."
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] py-2 pr-3 pl-8 font-mono text-xs text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by device"
            data-testid="siem-device-filter"
            value={deviceFilter}
            onChange={(e) => {
              const v = e.target.value as 'All' | SiemDeviceSource;
              setDeviceFilter(v);
              if (v !== 'All') recordFilterUse(`device:${v}`);
            }}
            className="rounded-md border border-[#263348] bg-[#141D2B] px-2.5 py-2 font-mono text-xs text-[#CAD2E2] focus:border-[#9FEF00] focus:outline-none"
          >
            <option value="All">All devices (7)</option>
            <option value="edge-rtr-syd-01">edge-rtr-syd-01</option>
            <option value="fw-perim-syd-01">fw-perim-syd-01</option>
            <option value="waf-app-01">waf-app-01</option>
            <option value="api-gw-01">api-gw-01</option>
            <option value="bastion-01">bastion-01</option>
            <option value="dc-syd-01">dc-syd-01</option>
            <option value="wlc-syd-hq-01">wlc-syd-hq-01</option>
          </select>

          <select
            aria-label="Filter by protocol"
            data-testid="siem-proto-filter"
            value={protoFilter}
            onChange={(e) => {
              const v = e.target.value as 'All' | SiemProtocol;
              setProtoFilter(v);
              if (v !== 'All') recordFilterUse(`proto:${v}`);
            }}
            className="rounded-md border border-[#263348] bg-[#141D2B] px-2.5 py-2 font-mono text-xs text-[#CAD2E2] focus:border-[#9FEF00] focus:outline-none"
          >
            <option value="All">All protocols</option>
            <option value="HTTPS">HTTPS</option>
            <option value="SSH">SSH</option>
            <option value="NETFLOW">NETFLOW</option>
            <option value="UDP">UDP</option>
            <option value="TCP">TCP</option>
            <option value="802.11">802.11</option>
            <option value="SMB/KERBEROS">SMB/KERBEROS</option>
            <option value="DNS">DNS</option>
          </select>

          <select
            aria-label="Filter by analyst tag"
            value={tagFilter}
            onChange={(e) =>
              setTagFilter(e.target.value as 'All' | EventTagStatus)
            }
            className="rounded-md border border-[#263348] bg-[#141D2B] px-2.5 py-2 text-xs text-[#CAD2E2] focus:border-[#9FEF00] focus:outline-none"
          >
            <option value="All">All statuses</option>
            <option value="threat">Confirmed Threat ({threatCount})</option>
            <option value="benign">False Positive ({benignCount})</option>
            <option value="anomaly">Data Anomaly ({anomalyCount})</option>
            <option value="unreviewed">Unreviewed</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="export-dataset-csv-btn"
            onClick={() => {
              recordDatasetExported();
              exportSiemDatasetCsv(
                AT2_SIEM_EVENTS,
                ws.eventTags,
                ws.eventNotes,
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-xs font-medium text-[#CAD2E2] hover:border-[#3E5272] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-[#A4B1CD]" strokeWidth={1.75} />
            Export CSV
          </button>
          <button
            type="button"
            data-testid="export-dataset-json-btn"
            onClick={() => {
              recordDatasetExported();
              exportSiemDatasetJson(
                AT2_SIEM_EVENTS,
                ws.eventTags,
                ws.eventNotes,
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-xs font-medium text-[#CAD2E2] hover:border-[#3E5272] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-[#A4B1CD]" strokeWidth={1.75} />
            JSON
          </button>
        </div>
      </div>

      {/* Live Counter Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#6E7F9B]">
        <div>
          Showing <span className="text-white">{filteredEvents.length}</span> of{' '}
          {AT2_SIEM_EVENTS.length} events · Click any row to inspect full raw
          payload &amp; add analyst note
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span data-testid="flagged-threat-count" className="text-[#FF5F5F]">
            Threats: {threatCount}
          </span>
          <span className="text-[#38BDF8]">False Positives: {benignCount}</span>
          <span className="text-[#FFAF00]">Anomalies: {anomalyCount}</span>
        </div>
      </div>

      {/* Full-Width Raw SIEM Telemetry Table */}
      <div className="mt-3 overflow-hidden rounded-lg border border-[#263348] bg-[#0D131F]">
        <div className="max-h-[540px] overflow-x-auto overflow-y-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="sticky top-0 z-10 border-b border-[#263348] bg-[#141D2B] text-[11px] text-[#A4B1CD]">
              <tr>
                <th className="px-3 py-2.5 font-semibold">ID / UTC</th>
                <th className="px-3 py-2.5 font-semibold">Device / Proto</th>
                <th className="px-3 py-2.5 font-semibold">Src → Dst:Port</th>
                <th className="px-3 py-2.5 font-semibold">Code / Bytes</th>
                <th className="px-3 py-2.5 font-semibold">Raw Event Excerpt</th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  Classify
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2332]">
              {filteredEvents.map((ev) => {
                const tag = ws.eventTags[ev.id] ?? 'unreviewed';
                const hasNote = Boolean(ws.eventNotes[ev.id]?.trim());
                return (
                  <tr
                    key={ev.id}
                    data-testid={`siem-row-${ev.id}`}
                    onClick={() => handleOpenEvent(ev)}
                    className={`cursor-pointer transition-colors ${
                      inspectedEvent?.id === ev.id
                        ? 'bg-[#1E2A3B]'
                        : 'hover:bg-[#141D2B]'
                    }`}
                  >
                    <td className="whitespace-nowrap px-3 py-2.5 align-top">
                      <div className="font-semibold text-[#F1F5F9]">
                        {ev.id}
                      </div>
                      <div className="text-[10px] text-[#6E7F9B]">
                        {ev.utcTimestamp}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 align-top">
                      <div className="text-[#CAD2E2]">{ev.device}</div>
                      <div className="text-[10px] text-[#6E7F9B]">
                        {ev.protocol}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 align-top text-[#CAD2E2]">
                      <div>{ev.srcIp}</div>
                      <div className="text-[10px] text-[#6E7F9B]">
                        → {ev.dstIp}:{ev.port}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 align-top">
                      <div className="text-[#E2E8F0]">{ev.statusOrAction}</div>
                      <div className="text-[10px] text-[#6E7F9B]">
                        {ev.bytesLabel}
                      </div>
                    </td>
                    <td className="max-w-lg px-3 py-2.5 align-top text-[#A4B1CD]">
                      <div className="line-clamp-2 break-all leading-snug">
                        {ev.excerpt}
                      </div>
                      {hasNote && (
                        <div className="mt-1 font-sans text-[11px] text-[#9FEF00]">
                          Note: {ws.eventNotes[ev.id]}
                        </div>
                      )}
                    </td>
                    <td
                      className="whitespace-nowrap px-3 py-2.5 text-right align-top"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1 font-sans">
                        <button
                          type="button"
                          data-testid={`flag-threat-${ev.id}`}
                          onClick={() =>
                            setEventTag(
                              ev.id,
                              tag === 'threat' ? 'unreviewed' : 'threat',
                            )
                          }
                          className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            tag === 'threat'
                              ? 'bg-[#FF5F5F] text-white'
                              : 'border border-[#263348] text-[#6E7F9B] hover:border-[#FF5F5F] hover:text-white'
                          }`}
                        >
                          Threat
                        </button>
                        <button
                          type="button"
                          data-testid={`flag-benign-${ev.id}`}
                          onClick={() =>
                            setEventTag(
                              ev.id,
                              tag === 'benign' ? 'unreviewed' : 'benign',
                            )
                          }
                          className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            tag === 'benign'
                              ? 'bg-[#38BDF8] text-[#0F172A]'
                              : 'border border-[#263348] text-[#6E7F9B] hover:border-[#38BDF8] hover:text-white'
                          }`}
                        >
                          FP
                        </button>
                        <button
                          type="button"
                          data-testid={`flag-anomaly-${ev.id}`}
                          onClick={() =>
                            setEventTag(
                              ev.id,
                              tag === 'anomaly' ? 'unreviewed' : 'anomaly',
                            )
                          }
                          className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            tag === 'anomaly'
                              ? 'bg-[#FFAF00] text-[#0F172A]'
                              : 'border border-[#263348] text-[#6E7F9B] hover:border-[#FFAF00] hover:text-white'
                          }`}
                        >
                          Gap
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Step Navigation */}
      <div className="mt-6 flex justify-start">
        <button
          type="button"
          data-testid="at2-next-btn"
          onClick={() => setAssessmentTab('at3')}
          className="inline-flex items-center gap-2 rounded-md bg-[#9FEF00] px-5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
        >
          <span>Continue to AT3: Incident Report</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Slide-Over 1: Raw Payload & Analyst Note Inspector Drawer */}
      {inspectedEvent && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60"
          role="dialog"
          aria-modal="true"
          data-testid="raw-payload-drawer"
        >
          <div className="flex h-full w-full max-w-xl flex-col border-l border-[#263348] bg-[#141D2B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#263348] px-6 py-4">
              <div>
                <div className="font-mono text-xs font-semibold text-[#F1F5F9]">
                  Raw event payload · {inspectedEvent.id}
                </div>
                <div className="mt-0.5 font-mono text-xs text-[#A4B1CD]">
                  {inspectedEvent.device} · {inspectedEvent.utcTimestamp} ·{' '}
                  {inspectedEvent.protocol}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedEvent(null)}
                aria-label="Close payload drawer"
                className="rounded p-1 text-[#6E7F9B] hover:bg-[#1E2A3B] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-2 divide-x divide-[#263348] border-b border-[#263348] pb-4 font-mono text-xs">
                <div className="pr-4">
                  <div className="font-sans text-xs text-[#6E7F9B]">Source IP</div>
                  <div className="mt-0.5 text-white">{inspectedEvent.srcIp}</div>
                </div>
                <div className="pl-4">
                  <div className="font-sans text-xs text-[#6E7F9B]">Destination</div>
                  <div className="mt-0.5 text-white">
                    {inspectedEvent.dstIp}:{inspectedEvent.port}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-mono text-xs text-[#A4B1CD]">
                  Unmodified Collector Payload
                </div>
                <pre className="overflow-x-auto rounded-lg border border-[#263348] bg-[#0D131F] p-4 font-mono text-xs leading-6 whitespace-pre-wrap break-all text-[#E2E8F0]">
                  {inspectedEvent.rawPayload}
                </pre>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-[#F1F5F9]">
                  Analyst Classification
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['threat', 'Confirmed Threat', 'bg-[#FF5F5F] text-white'],
                      [
                        'benign',
                        'False Positive (Benign)',
                        'bg-[#38BDF8] text-[#0F172A]',
                      ],
                      [
                        'anomaly',
                        'Data Anomaly / Gap',
                        'bg-[#FFAF00] text-[#0F172A]',
                      ],
                    ] as const
                  ).map(([tagVal, label, activeCls]) => {
                    const current =
                      ws.eventTags[inspectedEvent.id] ?? 'unreviewed';
                    return (
                      <button
                        key={tagVal}
                        type="button"
                        onClick={() =>
                          setEventTag(
                            inspectedEvent.id,
                            current === tagVal ? 'unreviewed' : tagVal,
                          )
                        }
                        className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                          current === tagVal
                            ? activeCls
                            : 'border border-[#263348] bg-[#1A2332] text-[#A4B1CD] hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="event-analyst-note"
                  className="mb-1.5 block text-xs font-semibold text-[#F1F5F9]"
                >
                  Analyst Triage Note (ticket ID, indicator, or risk note)
                </label>
                <textarea
                  id="event-analyst-note"
                  rows={3}
                  value={ws.eventNotes[inspectedEvent.id] ?? ''}
                  onChange={(e) =>
                    setEventNote(inspectedEvent.id, e.target.value)
                  }
                  placeholder="e.g. Approved under CHG-4812, or UNION SELECT SQLi dumping 14.8 KB..."
                  className="w-full rounded-md border border-[#263348] bg-[#111927] p-3 text-xs text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-[#263348] px-6 py-4 text-right">
              <button
                type="button"
                onClick={() => setInspectedEvent(null)}
                className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over 2: Reference Drawer (Network Map / Change Register / Policies / Time-Sync) */}
      {refDrawerTab && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65"
          role="dialog"
          aria-modal="true"
          data-testid="reference-drawer"
        >
          <div className="flex h-full w-full max-w-3xl flex-col border-l border-[#263348] bg-[#141D2B] shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263348] px-6 py-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['network', 'Network Map'],
                    ['changes', 'Change Register & Assets'],
                    ['policies', 'Org Policies'],
                    ['timesync', 'Time-Sync & Notes'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`ref-tab-${id}`}
                    onClick={() => openRefTab(id)}
                    className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                      refDrawerTab === id
                        ? 'bg-[#9FEF00] text-[#0F172A]'
                        : 'bg-[#1A2332] text-[#A4B1CD] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-testid="close-ref-drawer-btn"
                onClick={() => setRefDrawerTab(null)}
                aria-label="Close reference drawer"
                className="rounded p-1 text-[#6E7F9B] hover:bg-[#1E2A3B] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {refDrawerTab === 'network' && (
                <div className="space-y-4">
                  <h3 className="text-base font-semibold text-[#F1F5F9]">
                    Portside Freight Systems — Hybrid Network &amp; Sensor Map
                  </h3>
                  <TechnicalDiagram
                    diagramId="network-topology"
                    caption="All internal corporate subnets sit under 10.20.0.0/16; public portal ingress enters via 203.0.113.10."
                  />
                </div>
              )}

              {refDrawerTab === 'changes' && (
                <div className="space-y-6" data-testid="change-register-panel">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F1F5F9]">
                      CAB Approved Change Register (28 Dec 2026)
                    </h3>
                    <div className="mt-2.5 overflow-x-auto rounded-lg border border-[#263348] bg-[#111927]">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="border-b border-[#263348] bg-[#1A2332] text-[#CAD2E2]">
                          <tr>
                            <th className="px-3 py-2.5">Ticket</th>
                            <th className="px-3 py-2.5">UTC Window</th>
                            <th className="px-3 py-2.5">Source Asset</th>
                            <th className="px-3 py-2.5">Approved Scope</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#263348] text-[#A4B1CD]">
                          {PORTSIDE_CHANGE_REGISTER.map((c) => (
                            <tr key={c.id}>
                              <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono font-semibold text-[#9FEF00]">
                                {c.id}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono">
                                {c.windowUtc}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono text-white">
                                {c.sourceAsset}
                              </td>
                              <td className="px-3 py-2.5 align-top leading-relaxed">
                                <div className="text-[#E2E8F0]">
                                  {c.targetScope}
                                </div>
                                <div className="mt-0.5 text-[#6E7F9B]">
                                  {c.summary}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#F1F5F9]">
                      Authoritative Asset &amp; VLAN Inventory
                    </h3>
                    <div className="mt-2.5 overflow-x-auto rounded-lg border border-[#263348] bg-[#111927]">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="border-b border-[#263348] bg-[#1A2332] text-[#CAD2E2]">
                          <tr>
                            <th className="px-3 py-2.5">IP</th>
                            <th className="px-3 py-2.5">Hostname</th>
                            <th className="px-3 py-2.5">VLAN</th>
                            <th className="px-3 py-2.5">Role &amp; Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#263348] text-[#A4B1CD]">
                          {PORTSIDE_ASSETS.map((a) => (
                            <tr key={a.ip}>
                              <td className="whitespace-nowrap px-3 py-2 font-mono text-white">
                                {a.ip}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 font-mono text-[#E2E8F0]">
                                {a.hostname}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2 font-mono">
                                {a.vlan}
                              </td>
                              <td className="px-3 py-2">
                                <strong className="text-[#E2E8F0]">
                                  {a.deviceType}:
                                </strong>{' '}
                                {a.notes}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {refDrawerTab === 'policies' && (
                <div className="space-y-4">
                  {PORTSIDE_POLICIES.map((pol) => (
                    <div
                      key={pol.code}
                      className="rounded-lg border border-[#263348] bg-[#1A2332] p-4"
                    >
                      <div className="font-mono text-xs font-semibold text-[#9FEF00]">
                        {pol.code} · {pol.title}
                      </div>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#A4B1CD]">
                        {pol.clauses.map((cl, i) => (
                          <li key={i}>{cl}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {refDrawerTab === 'timesync' && (
                <div className="space-y-5">
                  <div className="border-b border-[#263348] pb-5">
                    <div className="text-sm font-semibold text-[#F1F5F9]">
                      UTC to Australian local time converter
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs text-[#A4B1CD]">
                          UTC Time (HH:MM)
                        </label>
                        <input
                          type="text"
                          value={utcHourInput}
                          onChange={(e) => setUtcHourInput(e.target.value)}
                          className="mt-1 w-full rounded border border-[#263348] bg-[#111927] px-3 py-1.5 font-mono text-xs text-white focus:border-[#9FEF00] focus:outline-none"
                        />
                      </div>
                      <div className="pt-1">
                        <div className="text-xs text-[#6E7F9B]">
                          Sydney (Dec Daylight Saving)
                        </div>
                        <div className="mt-1 font-mono text-xs text-white">
                          {convertedTime.aedt}
                        </div>
                      </div>
                      <div className="pt-1">
                        <div className="text-xs text-[#6E7F9B]">
                          Standard AEST (UTC+10)
                        </div>
                        <div className="mt-1 font-mono text-xs text-white">
                          {convertedTime.aest}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="analyst-scratchpad"
                      className="mb-1.5 block text-xs font-semibold text-[#F1F5F9]"
                    >
                      Investigation Scratchpad (saved automatically)
                    </label>
                    <textarea
                      id="analyst-scratchpad"
                      rows={8}
                      value={ws.scratchpadNotes}
                      onChange={(e) => setScratchpadNotes(e.target.value)}
                      placeholder="Jot down correlated IPs, clock offsets (+192s on dc-syd-01), CAB ticket numbers, and timeline notes..."
                      className="w-full rounded-lg border border-[#263348] bg-[#111927] p-3.5 font-mono text-xs leading-6 text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { AT2_SIEM_EVENTS } from '../../data/assessments/at2SiemDataset';
import type { StructuredTriageReport } from '../../types';
import { exportIncidentReportMarkdown } from '../../utils/downloads';

export const At3ReportPanel: React.FC = () => {
  const {
    state,
    updateTriageField,
    recordReportExported,
    setAssessmentTab,
  } = useAppState();
  const ws = state.studentWorkspace;

  const taggedList = Object.entries(ws.eventTags)
    .filter(([, tag]) => tag !== 'unreviewed')
    .map(([id, tag]) => {
      const ev = AT2_SIEM_EVENTS.find((e) => e.id === id);
      return { id, tag, ev };
    });

  const sections: Array<{
    key: keyof StructuredTriageReport;
    title: string;
    pcRef: string;
    placeholder: string;
    rows: number;
  }> = [
    {
      key: 'datasetScopeReliability',
      title: '1. Dataset Scope, Sensor Inventory & Reliability Audit',
      pcRef: 'PC 1.1–1.4, 2.2',
      placeholder:
        'Specify UTC window, all 7 devices ingested under POL-SEC-04, redaction controls, and any clock-skew or duplicate batch anomalies uncovered during your reliability audit...',
      rows: 4,
    },
    {
      key: 'discrepancyAnalysis',
      title:
        '2. Discrepancy Breakdown, 5×5 Risk Ratings & Business Function Impacts',
      pcRef: 'PC 2.3, 2.4, 3.2',
      placeholder:
        'Document each confirmed threat campaign (Event IDs, IPs, Likelihood × Impact rating, and impact on Portside dispatch/privacy/operations) plus verified CAB false positives excluded...',
      rows: 6,
    },
    {
      key: 'remediationPlan',
      title: '3. Containment, Root-Cause Engineering Fixes & Verification Plan',
      pcRef: 'PC 3.3',
      placeholder:
        'Separate immediate containment (0–30m) from permanent engineering fixes (24–72h). Assign owners, concrete technical configs (e.g. parameterised SQL, CIDR token binding, 802.11w PMF/EAP-TLS, BGP Flowspec), and post-change verification tests...',
      rows: 6,
    },
    {
      key: 'detectionRuleLessons',
      title: '4. Lessons Learnt & New Detection Rule Proposals',
      pcRef: 'PC 3.3',
      placeholder:
        'Propose SIEM / Suricata / WAF rule improvements so silent false negatives (such as external 200 OK service token exports or DETECT_ONLY drift) trigger immediate alerts...',
      rows: 4,
    },
    {
      key: 'executiveBriefDistribution',
      title: '5. Executive Summary & Stakeholder Distribution Matrix',
      pcRef: 'PC 3.1, 3.4, 3.5',
      placeholder:
        'Write a crisp non-jargon executive brief for the COO/Board and list exact distribution recipients under TLP:AMBER+STRICT (including Privacy Officer / Legal NDB escalation)...',
      rows: 4,
    },
  ];

  return (
    <div
      data-testid="at3-panel"
      className="mx-auto max-w-[920px] px-5 py-8 sm:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263348] pb-5">
        <div>
          <div className="font-mono text-xs text-[#9FEF00]">
            ASSESSMENT TASK 3 · FORMAL THREAT INTELLIGENCE &amp; INCIDENT REPORT
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#F1F5F9]">
            Structured Post-Incident Report &amp; Executive Brief
          </h2>
          <p className="mt-1 text-xs text-[#A4B1CD]">
            Translate your AT2 telemetry classifications into an audit-ready
            organisational report aligned to Elements 3.1–3.5.
          </p>
        </div>

        <button
          type="button"
          data-testid="export-report-md-btn"
          onClick={() => {
            recordReportExported();
            exportIncidentReportMarkdown(
              state.sessionUser?.name ?? 'Lachlan Reid',
              ws.triageReport,
              ws.eventTags,
            );
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#263348] bg-[#1A2332] px-3.5 py-2 text-xs font-medium text-[#CAD2E2] hover:border-[#9FEF00] hover:text-white"
        >
          <Download className="h-3.5 w-3.5 text-[#9FEF00]" strokeWidth={1.75} />
          Export Report (.md)
        </button>
      </div>

      {/* Auto-linked AT2 Tagged Events Strip */}
      <div className="mt-6 rounded-lg border border-[#263348] bg-[#141D2B] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#E2E8F0]">
            Your Classified AT2 Events ({taggedList.length})
          </span>
          <button
            type="button"
            onClick={() => setAssessmentTab('at2')}
            className="font-mono text-[#38BDF8] hover:underline"
          >
            Edit in SIEM Workbench →
          </button>
        </div>
        {taggedList.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
            {taggedList.map(({ id, tag, ev }) => (
              <span
                key={id}
                className={`rounded border px-2 py-0.5 ${
                  tag === 'threat'
                    ? 'border-[#FF5F5F]/40 bg-[#FF5F5F]/10 text-[#FF5F5F]'
                    : tag === 'benign'
                      ? 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]'
                      : 'border-[#FFAF00]/40 bg-[#FFAF00]/10 text-[#FFAF00]'
                }`}
              >
                {id} ({ev?.device.split('-')[0]}) · {tag.toUpperCase()}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-[#6E7F9B]">
            No events classified in AT2 yet. Tag threats, false positives, and
            anomalies in AT2 so they appear here.
          </p>
        )}
      </div>

      {/* 5 Structured Report Sections */}
      <div className="mt-6 space-y-6">
        {sections.map((sec) => {
          const val = ws.triageReport[sec.key];
          return (
            <div
              key={sec.key}
              className="rounded-lg border border-[#263348] bg-[#1A2332] p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor={`at3-${sec.key}`}
                  className="text-sm font-semibold text-[#F1F5F9]"
                >
                  {sec.title}
                </label>
                <span className="font-mono text-[11px] text-[#6E7F9B]">
                  {sec.pcRef}
                </span>
              </div>

              <textarea
                id={`at3-${sec.key}`}
                data-testid={`at3-${sec.key}`}
                rows={sec.rows}
                value={val}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text');
                  if (pasted.length > 0) {
                    updateTriageField(sec.key, val, {
                      pastedChars: pasted.length,
                    });
                  }
                }}
                onChange={(e) => {
                  const next = e.target.value;
                  const delta = Math.max(0, next.length - val.length);
                  updateTriageField(sec.key, next, {
                    typedDelta: delta <= 25 ? delta : 0,
                  });
                }}
                placeholder={sec.placeholder}
                className="mt-3 w-full rounded-md border border-[#263348] bg-[#111927] p-3.5 text-sm leading-relaxed text-[#F1F5F9] placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
              />
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-start border-t border-[#263348] pt-6">
        <button
          type="button"
          data-testid="at3-next-btn"
          onClick={() => setAssessmentTab('at4')}
          className="inline-flex items-center gap-2 rounded-md bg-[#9FEF00] px-5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
        >
          <span>Continue to AT4: Verification &amp; Sign-Off</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};

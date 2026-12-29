import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Info,
  Server,
  Shield,
  Terminal,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  CLAUSE_17_DISCLOSURE,
  PARTNER_RTO_LABEL,
  QUALIFICATION_INFO,
  SKILL_SET_INFO,
  VERIFIED_VET_UNITS,
} from '../data/vetData';
import type { StudentRosterRecord } from '../types';

function formatAud(amount: number): string {
  return `$${amount.toLocaleString('en-AU')}`;
}

export const StorefrontView: React.FC = () => {
  const { setActiveView, enrolStudent, submitEnquiry } = useAppState();

  const [pricingMode, setPricingMode] = useState<'B2C' | 'B2B'>('B2C');
  const [b2bSeats, setB2bSeats] = useState<number>(6);
  const [showClause18Tooltip, setShowClause18Tooltip] = useState(false);
  const [unitsExpanded, setUnitsExpanded] = useState(true);

  // Checkout Modal State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutCourse, setCheckoutCourse] = useState<'ICT50220' | 'ICTSS00160'>(
    'ICT50220',
  );
  const [enrolName, setEnrolName] = useState('');
  const [enrolEmail, setEnrolEmail] = useState('');
  const [enrolUsi, setEnrolUsi] = useState('');
  const [enrolOrg, setEnrolOrg] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [enrolledResult, setEnrolledResult] =
    useState<StudentRosterRecord | null>(null);

  // Enquiry Modal State
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqSubmitted, setEnqSubmitted] = useState(false);

  // B2B Volume Pricing Calculation
  const b2bDiscountRate = b2bSeats >= 15 ? 0.15 : b2bSeats > 5 ? 0.1 : 0;
  const b2bPerSeat = Math.round(
    QUALIFICATION_INFO.priceAud * (1 - b2bDiscountRate),
  );
  const b2bTotal = b2bPerSeat * b2bSeats;

  const coreUnits = VERIFIED_VET_UNITS.filter((u) => u.category === 'Core');
  const specUnits = VERIFIED_VET_UNITS.filter(
    (u) => u.category === 'Cyber Security Specialisation',
  );

  const openCheckout = (course: 'ICT50220' | 'ICTSS00160') => {
    setCheckoutCourse(course);
    setEnrolledResult(null);
    setCheckoutError('');
    setCheckoutOpen(true);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUsi = enrolUsi.trim().toUpperCase();
    if (!enrolName.trim() || !enrolEmail.trim()) {
      setCheckoutError('Please enter both full name and email address.');
      return;
    }
    if (!/^[A-Z0-9]{10}$/.test(cleanedUsi)) {
      setCheckoutError(
        'Australian USI must be exactly 10 alphanumeric characters (e.g. 4K8M2P9Q7R).',
      );
      return;
    }
    if (pricingMode === 'B2B' && !enrolOrg.trim()) {
      setCheckoutError(
        'Please enter the employer organisation name for B2B tax invoicing.',
      );
      return;
    }

    const paymentLabel =
      checkoutCourse === 'ICTSS00160'
        ? pricingMode === 'B2B'
          ? 'Employer Tax Invoice ($995 ex/GST exempt)'
          : '$995 upfront (Under $1,500 cap)'
        : pricingMode === 'B2B'
          ? `Employer Tax Invoice (${b2bSeats} seats @ ${formatAud(b2bPerSeat)} — Clause 18 exempt)`
          : '$995 upfront + $1,095 at Unit 10 (Clause 18 compliant)';

    const created = enrolStudent({
      name: enrolName,
      email: enrolEmail,
      usi: cleanedUsi,
      courseCode: checkoutCourse,
      enrolmentType: pricingMode,
      organisationName: pricingMode === 'B2B' ? enrolOrg : undefined,
      seats: pricingMode === 'B2B' ? b2bSeats : 1,
      paymentScheduleLabel: paymentLabel,
    });

    setEnrolledResult(created);
    setCheckoutError('');
    setEnrolName('');
    setEnrolEmail('');
    setEnrolUsi('');
    setEnrolOrg('');
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqName.trim() || !enqEmail.trim()) return;
    submitEnquiry({
      name: enqName.trim(),
      email: enqEmail.trim(),
      phone: enqPhone.trim() || 'Not provided',
      courseInterest: `${QUALIFICATION_INFO.code} — ${QUALIFICATION_INFO.title}`,
      enrolmentMode: pricingMode,
    });
    setEnqSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Hero + Pricing Grid */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-md border border-[#243244] bg-[#111822] px-3 py-1.5 text-xs text-slate-300">
            <span className="font-mono font-semibold text-emerald-400">
              {QUALIFICATION_INFO.code}
            </span>
            <span className="text-slate-600">|</span>
            <span>Practitioner-Built by Lean Security (Sydney)</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
              {QUALIFICATION_INFO.title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-400">
              Practical Australian VET cyber security training designed by
              working penetration testers and SOC engineers. Every technical
              unit pairs structured pre-assessment learning with hands-on log
              analysis, remediation reporting, and human TAE40122 assessor
              review.
            </p>
          </div>

          {/* Grounded Key Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#1F2937] bg-[#111822] p-3.5">
              <div className="font-mono text-lg font-semibold text-slate-100">
                20 Units
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                6 Core + 14 Electives
              </div>
            </div>
            <div className="rounded-lg border border-[#1F2937] bg-[#111822] p-3.5">
              <div className="font-mono text-lg font-semibold text-emerald-400">
                $2,090
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                All-inclusive tuition
              </div>
            </div>
            <div className="rounded-lg border border-[#1F2937] bg-[#111822] p-3.5">
              <div className="font-mono text-lg font-semibold text-cyan-400">
                100%
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                Human TAE Sign-Off
              </div>
            </div>
            <div className="rounded-lg border border-[#1F2937] bg-[#111822] p-3.5">
              <div className="font-mono text-lg font-semibold text-slate-100">
                Sydney
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                ap-southeast-2 hosted
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-testid="hero-preview-lab-btn"
              onClick={() => setActiveView('student')}
              className="inline-flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <Terminal className="h-4 w-4" strokeWidth={1.5} />
              Preview Live ICTCYS407 SIEM Lab
            </button>

            <button
              type="button"
              data-testid="open-enquiry-btn"
              onClick={() => {
                setEnqSubmitted(false);
                setEnquiryOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-md border border-[#2B3748] bg-[#161F2C] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
            >
              <FileText className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
              Request Course Guide / Enquire
            </button>
          </div>

          {/* Delivery & Compliance Integrity Strip */}
          <div className="rounded-lg border border-[#1F2937] bg-[#111822] p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Shield
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs font-medium text-slate-200">
                    Standards for RTOs 2025
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Structured learning gates prevent assessment-only shortcuts
                    (Outcome 1.1).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Server
                  className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs font-medium text-slate-200">
                    Australian Data Sovereignty
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Student telemetry, USI logs, and 2-year assessment records
                    stored onshore in Sydney.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs font-medium text-slate-200">
                    Third-Party Transparency
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Delivered under Clause 17 arrangement with{' '}
                    {PARTNER_RTO_LABEL}.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Pricing & B2C / B2B Card */}
        <div className="min-w-0 lg:col-span-5">
          <div className="rounded-xl border border-[#243244] bg-[#111822] p-5 shadow-lg">
            {/* B2C / B2B Toggle */}
            <div className="mb-5 flex rounded-lg border border-[#243244] bg-[#0B1117] p-1">
              <button
                type="button"
                data-testid="toggle-b2c"
                onClick={() => setPricingMode('B2C')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
                  pricingMode === 'B2C'
                    ? 'bg-[#182230] text-emerald-400 ring-1 ring-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <User className="h-3.5 w-3.5" strokeWidth={1.5} />
                Individual (B2C)
              </button>
              <button
                type="button"
                data-testid="toggle-b2b"
                onClick={() => setPricingMode('B2B')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
                  pricingMode === 'B2B'
                    ? 'bg-[#182230] text-cyan-400 ring-1 ring-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                Employer / Team (B2B)
              </button>
            </div>

            {pricingMode === 'B2C' ? (
              <div data-testid="b2c-pricing-panel" className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="font-mono text-xs text-slate-400">
                      ICT50220 FULL DIPLOMA
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-mono text-3xl font-semibold text-slate-100">
                        $2,090
                      </span>
                      <span className="text-xs text-slate-400">
                        AUD total (no hidden fees)
                      </span>
                    </div>
                  </div>
                  <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                    Clause 18 Cap
                  </span>
                </div>

                {/* Clause 18 Compliant Instalment Breakdown */}
                <div className="rounded-lg border border-[#243244] bg-[#161F2C] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200">
                      Compliant 2-Stage Payment Schedule
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowClause18Tooltip((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300"
                    >
                      <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Why split?
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="rounded border border-[#243244] bg-[#0B1117] p-2.5">
                      <div className="text-[11px] text-slate-400">
                        Upfront Enrolment
                      </div>
                      <div
                        className="mt-0.5 font-mono text-lg font-semibold text-emerald-400"
                        data-testid="b2c-upfront-amount"
                      >
                        $995
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Strictly under $1,500 cap
                      </div>
                    </div>
                    <div className="rounded border border-[#243244] bg-[#0B1117] p-2.5">
                      <div className="text-[11px] text-slate-400">
                        Milestone (Unit 10)
                      </div>
                      <div
                        className="mt-0.5 font-mono text-lg font-semibold text-slate-100"
                        data-testid="b2c-milestone-amount"
                      >
                        $1,095
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Billed after 9 units completed
                      </div>
                    </div>
                  </div>

                  {showClause18Tooltip && (
                    <div className="mt-3 rounded border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-[11px] leading-relaxed text-cyan-200">
                      Under Clause 18 of the Compliance Standards 2025, an RTO
                      must not collect more than $1,500 in prepaid fees from an
                      individual domestic student at any time without an
                      approved fee-protection mechanism. Collecting $995 upfront
                      and $1,095 at Unit 10 keeps student exposure compliant by
                      design.
                    </div>
                  )}
                </div>

                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                      strokeWidth={1.75}
                    />
                    <span>
                      Zero enrolment, lab hosting, or certificate issuance fees.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                      strokeWidth={1.75}
                    />
                    <span>
                      Structured Price Match Guarantee against comparable
                      full-fee Australian private RTO online delivery (excludes
                      government-subsidised / Free TAFE places and limited flash
                      sales).
                    </span>
                  </li>
                </ul>

                <button
                  type="button"
                  data-testid="enrol-now-btn"
                  onClick={() => openCheckout('ICT50220')}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
                >
                  Enrol Now (Demo Checkout)
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div data-testid="b2b-pricing-panel" className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="font-mono text-xs text-slate-400">
                      TEAM COHORT • TAX INVOICE
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span
                        className="font-mono text-3xl font-semibold text-slate-100"
                        data-testid="b2b-total-price"
                      >
                        {formatAud(b2bTotal)}
                      </span>
                      <span className="text-xs text-slate-400">
                        ({formatAud(b2bPerSeat)} / staff)
                      </span>
                    </div>
                  </div>
                  {b2bDiscountRate > 0 && (
                    <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                      {Math.round(b2bDiscountRate * 100)}% Volume Saving
                    </span>
                  )}
                </div>

                {/* Seat Calculator */}
                <div className="rounded-lg border border-[#243244] bg-[#161F2C] p-3.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="b2b-seats-slider"
                      className="text-xs font-medium text-slate-200"
                    >
                      Staff Seats (1–25)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="b2b-seats-dec"
                        onClick={() => setB2bSeats((s) => Math.max(1, s - 1))}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#2B3748] bg-[#0B1117] font-mono text-xs text-slate-300 hover:border-cyan-500"
                        aria-label="Decrease seats"
                      >
                        -
                      </button>
                      <span
                        className="w-8 text-center font-mono text-sm font-semibold text-cyan-300"
                        data-testid="b2b-seats-value"
                      >
                        {b2bSeats}
                      </span>
                      <button
                        type="button"
                        data-testid="b2b-seats-inc"
                        onClick={() => setB2bSeats((s) => Math.min(25, s + 1))}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#2B3748] bg-[#0B1117] font-mono text-xs text-slate-300 hover:border-cyan-500"
                        aria-label="Increase seats"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <input
                    id="b2b-seats-slider"
                    type="range"
                    min={1}
                    max={25}
                    value={b2bSeats}
                    onChange={(e) => setB2bSeats(Number(e.target.value))}
                    className="mt-3 w-full accent-cyan-500"
                  />

                  <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-400">
                    <span>1–5: $2,090/ea</span>
                    <span>6–14: 10% off</span>
                    <span>15–25: 15% off</span>
                  </div>
                </div>

                <div className="rounded-lg border border-[#243244] bg-[#0B1117] p-3 text-xs leading-relaxed text-slate-300">
                  <div className="flex items-center gap-1.5 font-medium text-cyan-300">
                    <Building2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Upfront Corporate Tax Invoice Available
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Employer-funded corporate invoices paid directly by an
                    organisation are exempt from the $1,500 individual domestic
                    prepaid fee cap (Compliance Standards Clause 18). Includes
                    quarterly cohort progress reporting.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="enrol-now-btn"
                  onClick={() => openCheckout('ICT50220')}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cyan-500"
                >
                  Request Team Enrolment / Invoice
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>

          {/* Secondary Offer: ICTSS00160 Skill Set */}
          <div className="mt-4 rounded-xl border border-[#1F2937] bg-[#111822] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-cyan-400">
                    {SKILL_SET_INFO.code}
                  </span>
                  <span className="rounded bg-[#182230] px-1.5 py-0.5 text-[10px] text-slate-300">
                    4-Unit Accredited Skill Set
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-100">
                  {SKILL_SET_INFO.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {SKILL_SET_INFO.description}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-mono text-xl font-semibold text-emerald-400">
                  $995
                </div>
                <div className="text-[10px] text-slate-500">Single payment</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#1F2937] pt-3">
              <span className="text-[11px] text-slate-400">
                {SKILL_SET_INFO.durationLabel} • Credits towards ICT50220
              </span>
              <button
                type="button"
                data-testid="enrol-skillset-btn"
                onClick={() => openCheckout('ICTSS00160')}
                className="rounded border border-[#2B3748] bg-[#161F2C] px-3 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
              >
                Enrol in Skill Set
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Expandable Unit Breakdown */}
      <section className="mt-10 rounded-xl border border-[#243244] bg-[#111822]">
        <button
          type="button"
          onClick={() => setUnitsExpanded((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              ICT50220 Unit Structure & Specialisation Outline
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              20 total units — 6 verified Core units + Cyber Security
              Specialisation units (training.gov.au aligned)
            </p>
          </div>
          <span className="rounded border border-[#243244] bg-[#161F2C] p-1.5 text-slate-400">
            {unitsExpanded ? (
              <ChevronUp className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
            )}
          </span>
        </button>

        {unitsExpanded && (
          <div className="border-t border-[#1F2937] px-5 py-5">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Core Units */}
              <div>
                <h3 className="mb-3 flex items-center justify-between text-xs font-semibold tracking-wide text-slate-300 uppercase">
                  <span>Core Units (6 Required)</span>
                  <span className="font-mono text-[11px] font-normal text-slate-500">
                    Verified VET Codes
                  </span>
                </h3>
                <div className="space-y-2">
                  {coreUnits.map((unit) => (
                    <div
                      key={unit.code}
                      className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-200">
                          {unit.code}
                        </span>
                        <span className="text-xs font-medium text-slate-100">
                          {unit.title}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {unit.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cyber Security Specialisation Units */}
              <div>
                <h3 className="mb-3 flex items-center justify-between text-xs font-semibold tracking-wide text-slate-300 uppercase">
                  <span>Cyber Security Specialisation Units</span>
                  <span className="font-mono text-[11px] font-normal text-emerald-400">
                    Interactive Lab Available
                  </span>
                </h3>
                <div className="space-y-2">
                  {specUnits.map((unit) => (
                    <div
                      key={unit.code}
                      className={`rounded-lg border p-3 ${
                        unit.interactive
                          ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                          : 'border-[#1F2937] bg-[#0B1117]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-xs font-semibold ${
                              unit.interactive
                                ? 'text-emerald-400'
                                : 'text-cyan-400'
                            }`}
                          >
                            {unit.code}
                          </span>
                          <span className="text-xs font-medium text-slate-100">
                            {unit.title}
                          </span>
                        </div>
                        {unit.interactive && (
                          <button
                            type="button"
                            data-testid="unit-preview-lab-btn"
                            onClick={() => setActiveView('student')}
                            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-emerald-500"
                          >
                            <Terminal className="h-3 w-3" strokeWidth={1.5} />
                            Preview Live Lab
                          </button>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {unit.summary}
                      </p>
                    </div>
                  ))}

                  <div className="rounded-lg border border-dashed border-[#2B3748] bg-[#0D141D] p-3 text-xs text-slate-400">
                    <span className="font-medium text-slate-300">
                      Remaining Elective Allocation:
                    </span>{' '}
                    10 additional ICT/Cyber elective units aligned to Partner
                    RTO scope ({PARTNER_RTO_LABEL}). Final Training and
                    Assessment Strategy (TAS) unit selection confirmed prior to
                    cohort launch.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Mandatory Clause 17 Plain-Text Footer Disclosure (No NRT Logo) */}
      <footer className="mt-10 rounded-lg border border-[#1F2937] bg-[#111822] px-5 py-4 text-xs text-slate-400">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <p className="leading-relaxed text-slate-300">
            {CLAUSE_17_DISCLOSURE}
          </p>
          <span className="shrink-0 font-mono text-[11px] text-slate-500">
            Compliance Standards 2025 • Clause 17
          </span>
        </div>
      </footer>

      {/* Demo Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          data-testid="checkout-modal"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#243244] bg-[#111822] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F2937] px-5 py-4">
              <div>
                <h2
                  id="checkout-modal-title"
                  className="text-sm font-semibold text-slate-100"
                >
                  Demo Enrolment Checkout — {checkoutCourse}
                </h2>
                <p className="text-xs text-slate-400">
                  Adds the student directly into the live Partner RTO Admin
                  roster
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout modal"
                className="rounded p-1 text-slate-400 hover:bg-[#182230] hover:text-slate-100"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {enrolledResult ? (
              <div
                className="space-y-4 p-5"
                data-testid="checkout-confirmation"
              >
                <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                    strokeWidth={1.5}
                  />
                  <div>
                    <div className="text-sm font-semibold text-emerald-300">
                      Enrolment Recorded & USI Format Verified
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      <span className="font-medium text-white">
                        {enrolledResult.name}
                      </span>{' '}
                      has been added to the active {enrolledResult.courseCode}{' '}
                      cohort with USI{' '}
                      <span className="font-mono text-emerald-300">
                        {enrolledResult.usi}
                      </span>
                      .
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Payment schedule: {enrolledResult.paymentScheduleLabel}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-[#243244] px-3.5 py-2 text-xs text-slate-300 hover:bg-[#161F2C]"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    data-testid="view-enrolled-in-rto-btn"
                    onClick={() => {
                      setCheckoutOpen(false);
                      setActiveView('rto-admin');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    View in Partner RTO Admin
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-3.5 p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      Student Full Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={enrolName}
                      onChange={(e) => setEnrolName(e.target.value)}
                      placeholder="e.g. Daniel Kowalski"
                      className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={enrolEmail}
                      onChange={(e) => setEnrolEmail(e.target.value)}
                      placeholder="daniel.k@domain.com.au"
                      className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="checkout-usi"
                        className="text-xs font-medium text-slate-300"
                      >
                        Unique Student Identifier (USI)
                      </label>
                      <button
                        type="button"
                        onClick={() => setEnrolUsi('4K8M2P9Q7R')}
                        className="font-mono text-[10px] text-cyan-400 hover:underline"
                      >
                        Fill sample USI
                      </button>
                    </div>
                    <input
                      id="checkout-usi"
                      type="text"
                      required
                      maxLength={10}
                      value={enrolUsi}
                      onChange={(e) => setEnrolUsi(e.target.value.toUpperCase())}
                      placeholder="10 alphanumeric chars"
                      className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 font-mono text-sm text-slate-100 uppercase placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-course"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      Course Selection
                    </label>
                    <select
                      id="checkout-course"
                      value={checkoutCourse}
                      onChange={(e) =>
                        setCheckoutCourse(
                          e.target.value as 'ICT50220' | 'ICTSS00160',
                        )
                      }
                      className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="ICT50220">
                        ICT50220 Diploma ($2,090)
                      </option>
                      <option value="ICTSS00160">
                        ICTSS00160 Skill Set ($995)
                      </option>
                    </select>
                  </div>
                </div>

                {pricingMode === 'B2B' && (
                  <div>
                    <label
                      htmlFor="checkout-org"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      Employer Organisation Name (Tax Invoice)
                    </label>
                    <input
                      id="checkout-org"
                      type="text"
                      value={enrolOrg}
                      onChange={(e) => setEnrolOrg(e.target.value)}
                      placeholder="e.g. Tasman Infrastructure Pty Ltd"
                      className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                )}

                <div className="rounded-lg border border-[#1F2937] bg-[#0B1117] p-3 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Payment Mode</span>
                    <span className="font-mono font-medium text-emerald-400">
                      {checkoutCourse === 'ICTSS00160'
                        ? '$995 upfront'
                        : pricingMode === 'B2C'
                          ? '$995 upfront + $1,095 at Unit 10'
                          : `${formatAud(b2bTotal)} Tax Invoice (${b2bSeats} seats)`}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Issuing RTO: {PARTNER_RTO_LABEL}. No real payment is
                    charged in this preview.
                  </p>
                </div>

                {checkoutError && (
                  <p className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {checkoutError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-[#243244] px-3.5 py-2 text-xs text-slate-300 hover:bg-[#161F2C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="checkout-submit-btn"
                    className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    Confirm Demo Enrolment
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      {enquiryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          data-testid="enquiry-modal"
        >
          <div className="w-full max-w-md rounded-xl border border-[#243244] bg-[#111822] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F2937] px-5 py-4">
              <h2
                id="enquiry-modal-title"
                className="text-sm font-semibold text-slate-100"
              >
                Request ICT50220 Course Guide
              </h2>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close enquiry modal"
                className="rounded p-1 text-slate-400 hover:bg-[#182230] hover:text-slate-100"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {enqSubmitted ? (
              <div className="space-y-4 p-5" data-testid="enquiry-confirmation">
                <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    strokeWidth={1.5}
                  />
                  <p className="text-xs leading-relaxed text-slate-200">
                    Enquiry logged. In live delivery, the ICT50220 unit outline
                    and pre-enrolment information pack from {PARTNER_RTO_LABEL}{' '}
                    are sent immediately to{' '}
                    <span className="font-mono text-emerald-300">
                      {enqEmail}
                    </span>
                    .
                  </p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-3.5 p-5">
                <div>
                  <label
                    htmlFor="enq-name"
                    className="mb-1 block text-xs font-medium text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    placeholder="Rachel O'Brien"
                    className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-email"
                    className="mb-1 block text-xs font-medium text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    placeholder="rachel.obrien@domain.com.au"
                    className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-phone"
                    className="mb-1 block text-xs font-medium text-slate-300"
                  >
                    Phone (Optional)
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="04XX XXX XXX"
                    className="w-full rounded-md border border-[#243244] bg-[#0B1117] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md border border-[#243244] px-3.5 py-2 text-xs text-slate-300 hover:bg-[#161F2C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="enquiry-submit-btn"
                    className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    Send Course Guide
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

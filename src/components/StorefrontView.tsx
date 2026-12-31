import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Info, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  PARTNER_RTO_LABEL,
  QUALIFICATION_INFO,
  SECTION_17_DISCLOSURE,
  SKILL_SET_INFO,
  VERIFIED_VET_UNITS,
} from '../data/vetData';
import type { StudentRosterRecord } from '../types';
import { useEscapeKey } from '../utils/useEscapeKey';

function formatAud(amount: number): string {
  return `$${amount.toLocaleString('en-AU')}`;
}

export const StorefrontView: React.FC = () => {
  const { setActiveView, openStudentCoursework, enrolStudent, submitEnquiry } =
    useAppState();

  const [pricingMode, setPricingMode] = useState<'B2C' | 'B2B'>('B2C');
  const [b2bSeats, setB2bSeats] = useState<number>(6);
  const [showCapTip, setShowCapTip] = useState(false);
  const [unitsOpen, setUnitsOpen] = useState(true);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutCourse, setCheckoutCourse] = useState<
    'ICT50220' | 'ICTSS00149'
  >('ICT50220');
  const [enrolName, setEnrolName] = useState('');
  const [enrolEmail, setEnrolEmail] = useState('');
  const [enrolUsi, setEnrolUsi] = useState('');
  const [enrolOrg, setEnrolOrg] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [enrolledResult, setEnrolledResult] =
    useState<StudentRosterRecord | null>(null);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqSubmitted, setEnqSubmitted] = useState(false);

  useEscapeKey(checkoutOpen, () => setCheckoutOpen(false));
  useEscapeKey(enquiryOpen, () => setEnquiryOpen(false));

  const b2bDiscountRate = b2bSeats >= 15 ? 0.15 : b2bSeats > 5 ? 0.1 : 0;
  const b2bPerSeat = Math.round(
    QUALIFICATION_INFO.priceAud * (1 - b2bDiscountRate),
  );
  const b2bTotal = b2bPerSeat * b2bSeats;

  const coreUnits = VERIFIED_VET_UNITS.filter((u) => u.category === 'Core');
  const specUnits = VERIFIED_VET_UNITS.filter(
    (u) => u.category === 'Cyber Security Specialisation',
  );

  const openCheckout = (course: 'ICT50220' | 'ICTSS00149') => {
    setCheckoutCourse(course);
    setEnrolledResult(null);
    setCheckoutError('');
    setCheckoutOpen(true);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUsi = enrolUsi.trim().toUpperCase();
    if (!enrolName.trim() || !enrolEmail.trim()) {
      setCheckoutError('Enter both full name and email address.');
      return;
    }
    if (!/^[A-Z0-9]{10}$/.test(cleanedUsi) && !/^DEMO-USI-\d{2}$/.test(cleanedUsi)) {
      setCheckoutError(
        'USI must follow the 10-character alphanumeric format (e.g. DEMOUSI099).',
      );
      return;
    }
    if (pricingMode === 'B2B' && !enrolOrg.trim()) {
      setCheckoutError('Enter the organisation name for invoicing.');
      return;
    }

    const paymentLabel =
      checkoutCourse === 'ICTSS00149'
        ? pricingMode === 'B2B'
          ? 'Employer tax invoice ($995)'
          : '$995 upfront'
        : pricingMode === 'B2B'
          ? `Employer tax invoice (${b2bSeats} seats @ ${formatAud(b2bPerSeat)})`
          : '$995 upfront · $1,095 at Unit 10';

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
    <div className="relative bg-[#111927] text-[#E2E8F0]">
      {/* Subtle geometric vector grid backdrop on hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, #263348 1px, transparent 1px), linear-gradient(to bottom, #263348 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'linear-gradient(to bottom, black 35%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, black 35%, transparent 100%)',
        }}
      />

      {/* Hero Section */}
      <section
        id="qualifications"
        className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#9FEF00]">
              <span>ICT50220</span>
              <span className="text-[#3E5272]">·</span>
              <span className="text-[#A4B1CD]">
                Practitioner-built in Sydney by Lean Security
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#F1F5F9] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              {QUALIFICATION_INFO.title}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-[1.7] text-[#A4B1CD]">
              Hands-on Australian cyber security training written by working
              penetration testers and SOC leads. Study deep technical modules,
              investigate raw multi-sensor router, firewall, endpoint, and
              wireless telemetry, and have every portfolio reviewed by a
              qualified Australian practitioner.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                data-testid="enrol-now-btn"
                onClick={() => openCheckout('ICT50220')}
                className="inline-flex items-center gap-2 rounded-md bg-[#9FEF00] px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#B2F52C]"
              >
                Enrol now
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </button>

              <button
                type="button"
                data-testid="hero-preview-lab-btn"
                onClick={() => openStudentCoursework()}
                className="rounded-md border border-[#263348] bg-[#1A2332] px-5 py-2.5 text-sm font-medium text-[#E2E8F0] transition-colors hover:border-[#3E5272] hover:bg-[#1E2A3B]"
              >
                Explore ICTCYS407 Academy &amp; Lab
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#263348] pt-6">
              <div>
                <div className="font-mono text-lg font-semibold text-[#F1F5F9]">
                  20 Units
                </div>
                <div className="mt-0.5 text-xs text-[#6E7F9B]">
                  6 Core + 14 Cyber/ICT
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-[#F1F5F9]">
                  12 Months
                </div>
                <div className="mt-0.5 text-xs text-[#6E7F9B]">
                  Self-paced rolling start
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-[#F1F5F9]">
                  Sydney
                </div>
                <div className="mt-0.5 text-xs text-[#6E7F9B]">
                  ap-southeast-2 onshore
                </div>
              </div>
            </div>
          </div>

          {/* Right Pricing Card */}
          <div id="pricing" className="min-w-0 lg:col-span-5">
            <div className="rounded-lg border border-[#263348] bg-[#1A2332] p-6">
              <div className="inline-flex w-full rounded-md bg-[#111927] p-1 border border-[#263348]">
                <button
                  type="button"
                  data-testid="toggle-b2c"
                  onClick={() => setPricingMode('B2C')}
                  className={`flex-1 rounded py-1.5 text-sm font-medium transition-colors ${
                    pricingMode === 'B2C'
                      ? 'bg-[#1E2A3B] text-[#9FEF00]'
                      : 'text-[#A4B1CD] hover:text-white'
                  }`}
                >
                  Individual
                </button>
                <button
                  type="button"
                  data-testid="toggle-b2b"
                  onClick={() => setPricingMode('B2B')}
                  className={`flex-1 rounded py-1.5 text-sm font-medium transition-colors ${
                    pricingMode === 'B2B'
                      ? 'bg-[#1E2A3B] text-[#9FEF00]'
                      : 'text-[#A4B1CD] hover:text-white'
                  }`}
                >
                  Team / Employer
                </button>
              </div>

              {pricingMode === 'B2C' ? (
                <div data-testid="b2c-pricing-panel" className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-3xl font-bold tracking-tight text-[#F1F5F9]">
                      $2,090
                    </span>
                    <span className="text-xs text-[#6E7F9B]">
                      AUD total · zero hidden fees
                    </span>
                  </div>

                  <div className="mt-4 border-t border-[#263348] pt-4">
                    <div className="flex items-center justify-between text-sm text-[#CAD2E2]">
                      <span data-testid="b2c-upfront-amount">
                        $995 to start · $1,095 at Unit 10
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCapTip((v) => !v)}
                        aria-label="Instalment cap details"
                        className="rounded p-1 text-[#6E7F9B] transition-colors hover:bg-[#1E2A3B] hover:text-white"
                      >
                        <Info className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[#6E7F9B]">
                      Two straightforward stages; second payment billed halfway
                      through.
                    </p>

                    {showCapTip && (
                      <div className="mt-3 rounded-md border border-[#263348] bg-[#141D2B] p-3 text-xs leading-relaxed text-[#A4B1CD]">
                        Australian VET rules (Compliance Standards 2025 Section
                        18) cap unearned prepaid fees collected from an
                        individual domestic student at $1,500 at any time. The
                        $995 initial instalment covers the first half of the
                        course; the remaining $1,095 is only invoiced once Units
                        1–9 have been delivered so prepaid fees in advance never
                        exceed $1,500.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openCheckout('ICT50220')}
                    className="mt-6 w-full rounded-md bg-[#9FEF00] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#B2F52C]"
                  >
                    Enrol now
                  </button>
                </div>
              ) : (
                <div data-testid="b2b-pricing-panel" className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span
                      className="font-mono text-3xl font-bold tracking-tight text-[#F1F5F9]"
                      data-testid="b2b-total-price"
                    >
                      {formatAud(b2bTotal)}
                    </span>
                    <span className="text-xs text-[#A4B1CD]">
                      {formatAud(b2bPerSeat)} / seat
                      {b2bDiscountRate > 0
                        ? ` (${Math.round(b2bDiscountRate * 100)}% volume discount)`
                        : ''}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#263348] pt-4">
                    <span className="text-sm text-[#CAD2E2]">Team seats</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="b2b-seats-dec"
                        onClick={() => setB2bSeats((s) => Math.max(1, s - 1))}
                        aria-label="Decrease seats"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-[#263348] bg-[#111927] font-mono text-sm text-[#E2E8F0] hover:border-[#3E5272]"
                      >
                        −
                      </button>
                      <span
                        data-testid="b2b-seats-value"
                        className="w-8 text-center font-mono text-sm font-semibold text-[#9FEF00]"
                      >
                        {b2bSeats}
                      </span>
                      <button
                        type="button"
                        data-testid="b2b-seats-inc"
                        onClick={() => setB2bSeats((s) => Math.min(25, s + 1))}
                        aria-label="Increase seats"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-[#263348] bg-[#111927] font-mono text-sm text-[#E2E8F0] hover:border-[#3E5272]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#6E7F9B]">
                    10% off 6–14 seats, 15% off 15+ seats. Direct employer tax
                    invoices include quarterly cohort progress reporting.
                  </p>

                  <button
                    type="button"
                    onClick={() => openCheckout('ICT50220')}
                    className="mt-6 w-full rounded-md bg-[#9FEF00] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#B2F52C]"
                  >
                    Request team invoice
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Unit Catalogue */}
      <section
        id="curriculum"
        className="border-t border-[#263348] bg-[#141D2B] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">
                Qualification unit catalogue (20 units)
              </h2>
              <p className="mt-1 text-sm text-[#A4B1CD]">
                Six core ICT units plus fourteen cyber security and technical
                electives.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUnitsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A4B1CD] hover:text-white"
            >
              <span>{unitsOpen ? 'Collapse' : 'Expand'}</span>
              {unitsOpen ? (
                <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>

          {unitsOpen && (
            <div className="mt-8 grid gap-10 lg:grid-cols-2">
              <div>
                <h3 className="pb-3 text-sm font-semibold text-[#CAD2E2]">
                  Core units (6)
                </h3>
                <ul className="divide-y divide-[#263348] border-t border-[#263348]">
                  {coreUnits.map((unit) => (
                    <li
                      key={unit.code}
                      className="flex items-baseline gap-4 py-3.5 text-sm"
                    >
                      <span className="w-24 shrink-0 font-mono text-xs text-[#6E7F9B]">
                        {unit.code}
                      </span>
                      <span className="text-[#CAD2E2]">{unit.title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="pb-3 text-sm font-semibold text-[#CAD2E2]">
                  Cyber security specialisation
                </h3>
                <ul className="divide-y divide-[#263348] border-t border-[#263348]">
                  {specUnits.map((unit) => (
                    <li
                      key={unit.code}
                      className="py-3.5 text-sm"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex min-w-0 items-baseline gap-4">
                          <span
                            className={`w-24 shrink-0 font-mono text-xs ${
                              unit.interactive
                                ? 'font-semibold text-[#9FEF00]'
                                : 'text-[#6E7F9B]'
                            }`}
                          >
                            {unit.code}
                          </span>
                          <span className="font-medium text-[#F1F5F9]">
                            {unit.title}
                          </span>
                        </div>
                        {unit.interactive && (
                          <button
                            type="button"
                            data-testid="unit-preview-lab-btn"
                            onClick={() => openStudentCoursework()}
                            className="shrink-0 font-mono text-xs font-semibold text-[#9FEF00] hover:underline"
                          >
                            Launch Unit →
                          </button>
                        )}
                      </div>
                      {unit.interactive && (
                        <p className="mt-1 pl-28 text-xs text-[#A4B1CD]">
                          7 modules · 22 sections · 4 formal assessment tasks ·
                          ~50 hrs nominal
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-[#6E7F9B]">
                  Plus 9 additional ICT/Cyber elective units aligned to Partner
                  RTO scope ({PARTNER_RTO_LABEL}).
                </p>
              </div>
            </div>
          )}

          {/* Secondary Offer Row: ICTSS00149 */}
          <div className="mt-12 flex flex-col justify-between gap-4 rounded-lg border border-[#263348] bg-[#1A2332] p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#CAD2E2]">
                  {SKILL_SET_INFO.code}
                </span>
                <span className="text-sm font-semibold text-[#F1F5F9]">
                  {SKILL_SET_INFO.title}
                </span>
                <span className="text-xs text-[#6E7F9B]">
                  {SKILL_SET_INFO.unitCount}-unit accredited skill set ·{' '}
                  {SKILL_SET_INFO.durationLabel}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#A4B1CD]">
                Shorter technical pathway for sysadmins and SOC analysts,
                credited directly towards {QUALIFICATION_INFO.code}.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="font-mono text-lg font-bold text-[#F1F5F9]">
                $995
              </span>
              <button
                type="button"
                data-testid="enrol-skillset-btn"
                onClick={() => openCheckout('ICTSS00149')}
                className="rounded-md border border-[#3A4D6B] bg-[#141D2B] px-4 py-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#9FEF00] hover:text-white"
              >
                Enrol in Skill Set
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#263348] bg-[#111927] py-12">
        <div className="mx-auto max-w-6xl space-y-4 px-4 text-xs leading-relaxed text-[#6E7F9B] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#F1F5F9]">
              Lean Education
            </span>
            <button
              type="button"
              data-testid="open-enquiry-btn"
              onClick={() => {
                setEnqSubmitted(false);
                setEnquiryOpen(true);
              }}
              className="text-xs font-medium text-[#CAD2E2] hover:text-white"
            >
              Enquire or request syllabus pack
            </button>
          </div>

          <p className="text-[#A4B1CD]">{SECTION_17_DISCLOSURE}</p>
          <p data-testid="preview-footer-notice">
            Preview build · Nationally recognised delivery subject to executed
            Third-Party Agreement with {PARTNER_RTO_LABEL}
          </p>
        </div>
      </footer>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          data-testid="checkout-modal"
        >
          <div className="w-full max-w-md rounded-lg border border-[#263348] bg-[#1A2332] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#263348] px-6 py-4">
              <h2
                id="checkout-modal-title"
                className="text-base font-semibold text-[#F1F5F9]"
              >
                Enrol in {checkoutCourse}
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout modal"
                className="rounded p-1 text-[#6E7F9B] hover:bg-[#1E2A3B] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {enrolledResult ? (
              <div
                className="space-y-4 px-6 py-5"
                data-testid="checkout-confirmation"
              >
                <p className="text-sm font-semibold text-[#9FEF00]">
                  Enrolment recorded and USI format verified.
                </p>
                <p className="text-sm text-[#A4B1CD]">
                  <strong className="font-medium text-white">
                    {enrolledResult.name}
                  </strong>{' '}
                  ({enrolledResult.courseCode}, USI{' '}
                  <span className="font-mono text-white">
                    {enrolledResult.usi}
                  </span>
                  ) is now live on the Partner RTO register.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-[#263348] px-3.5 py-2 text-xs text-[#CAD2E2] hover:bg-[#1E2A3B]"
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
                    className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                  >
                    Open RTO Register
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleCheckoutSubmit}
                className="space-y-4 px-6 py-5"
              >
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                  >
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={enrolName}
                    onChange={(e) => setEnrolName(e.target.value)}
                    placeholder="Daniel Kowalski"
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={enrolEmail}
                    onChange={(e) => setEnrolEmail(e.target.value)}
                    placeholder="daniel.kowalski@domain.com.au"
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="checkout-usi"
                      className="text-xs font-medium text-[#CAD2E2]"
                    >
                      USI (10-character alphanumeric format)
                    </label>
                    <button
                      type="button"
                      onClick={() => setEnrolUsi('DEMOUSI099')}
                      className="text-xs text-[#CAD2E2] hover:text-white hover:underline"
                    >
                      Fill sample format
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
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 font-mono text-sm uppercase text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-course"
                    className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                  >
                    Qualification / Skill Set
                  </label>
                  <select
                    id="checkout-course"
                    value={checkoutCourse}
                    onChange={(e) =>
                      setCheckoutCourse(
                        e.target.value as 'ICT50220' | 'ICTSS00149',
                      )
                    }
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white focus:border-[#9FEF00] focus:outline-none"
                  >
                    <option value="ICT50220">ICT50220 Diploma ($2,090)</option>
                    <option value="ICTSS00149">
                      ICTSS00149 Skill Set ($995)
                    </option>
                  </select>
                </div>

                {pricingMode === 'B2B' && (
                  <div>
                    <label
                      htmlFor="checkout-org"
                      className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                    >
                      Employer organisation
                    </label>
                    <input
                      id="checkout-org"
                      type="text"
                      value={enrolOrg}
                      onChange={(e) => setEnrolOrg(e.target.value)}
                      placeholder="Tasman Infrastructure Pty Ltd"
                      className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                    />
                  </div>
                )}

                <p className="border-t border-[#263348] pt-3 text-xs text-[#A4B1CD]">
                  Schedule:{' '}
                  <span className="font-mono text-white">
                    {checkoutCourse === 'ICTSS00149'
                      ? '$995 upfront'
                      : pricingMode === 'B2C'
                        ? '$995 upfront · $1,095 at Unit 10'
                        : `${formatAud(b2bTotal)} invoice (${b2bSeats} seats)`}
                  </span>
                </p>

                {checkoutError && (
                  <p className="text-xs text-[#FF5F5F]">{checkoutError}</p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-[#263348] px-3.5 py-2 text-xs text-[#CAD2E2] hover:bg-[#1E2A3B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="checkout-submit-btn"
                    className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                  >
                    Confirm enrolment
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          data-testid="enquiry-modal"
        >
          <div className="w-full max-w-md rounded-lg border border-[#263348] bg-[#1A2332] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#263348] px-6 py-4">
              <h2
                id="enquiry-modal-title"
                className="text-base font-semibold text-[#F1F5F9]"
              >
                Request syllabus &amp; course guide
              </h2>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close enquiry modal"
                className="rounded p-1 text-[#6E7F9B] hover:bg-[#1E2A3B] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {enqSubmitted ? (
              <div
                className="space-y-4 px-6 py-5"
                data-testid="enquiry-confirmation"
              >
                <p className="text-sm text-[#CAD2E2]">
                  Enquiry recorded. The ICT50220 syllabus pack will be sent to{' '}
                  <span className="font-mono text-white">{enqEmail}</span>.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleEnquirySubmit}
                className="space-y-4 px-6 py-5"
              >
                <div>
                  <label
                    htmlFor="enq-name"
                    className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                  >
                    Full name
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    placeholder="Rachel O'Brien"
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-email"
                    className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                  >
                    Email
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    placeholder="rachel.obrien@domain.com.au"
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-phone"
                    className="mb-1 block text-xs font-medium text-[#CAD2E2]"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="04XX XXX XXX"
                    className="w-full rounded-md border border-[#263348] bg-[#111927] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md border border-[#263348] px-3.5 py-2 text-xs text-[#CAD2E2] hover:bg-[#1E2A3B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="enquiry-submit-btn"
                    className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
                  >
                    Send syllabus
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

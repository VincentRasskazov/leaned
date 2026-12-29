import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, X } from 'lucide-react';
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
  const [showCapTip, setShowCapTip] = useState(false);
  const [unitsOpen, setUnitsOpen] = useState(true);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutCourse, setCheckoutCourse] = useState<
    'ICT50220' | 'ICTSS00160'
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
      setCheckoutError('Enter both full name and email address.');
      return;
    }
    if (!/^[A-Z0-9]{10}$/.test(cleanedUsi)) {
      setCheckoutError(
        'Australian USI must be 10 alphanumeric characters (e.g. 4K8M2P9Q7R).',
      );
      return;
    }
    if (pricingMode === 'B2B' && !enrolOrg.trim()) {
      setCheckoutError('Enter the organisation name for invoicing.');
      return;
    }

    const paymentLabel =
      checkoutCourse === 'ICTSS00160'
        ? pricingMode === 'B2B'
          ? 'Employer tax invoice ($995)'
          : '$995 upfront'
        : pricingMode === 'B2B'
          ? `Employer tax invoice (${b2bSeats} seats @ ${formatAud(b2bPerSeat)})`
          : '$995 to start · $1,095 at Unit 10';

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
    <div className="bg-[#0F1218] text-[#E6EAF0]">
      {/* Hero */}
      <section
        id="qualifications"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-sm text-[#9BA6B8]">
              Lean Security, Sydney · 20 units · Self-paced online
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#F0F3F8] sm:text-4xl lg:leading-[1.16]">
              {QUALIFICATION_INFO.code} {QUALIFICATION_INFO.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#9BA6B8]">
              Written by Sydney penetration testers and SOC engineers. Work
              through real log pipelines, raw incident telemetry, and structured
              remediation reports reviewed directly by working Australian
              practitioners.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="enrol-now-btn"
                onClick={() => openCheckout('ICT50220')}
                className="rounded-md bg-[#2D6AA3] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3577B5]"
              >
                Enrol now
              </button>
              <button
                type="button"
                data-testid="hero-preview-lab-btn"
                onClick={() => setActiveView('student')}
                className="rounded-md border border-[#2F3A4F] bg-[#161B24] px-5 py-2.5 text-sm font-medium text-[#E6EAF0] transition-colors hover:border-[#43526E] hover:bg-[#1C222E]"
              >
                Preview ICTCYS407 unit
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2 border-t border-[#252D3D] pt-6 text-sm text-[#9BA6B8]">
              <span>12 months rolling intake</span>
              <span>Assessed by working Australian practitioners</span>
              <span>Hosted in Sydney</span>
            </div>
          </div>

          {/* Pricing Card */}
          <div id="pricing" className="min-w-0 lg:col-span-5">
            <div className="rounded-lg border border-[#252D3D] bg-[#161B24] p-6">
              <div className="inline-flex w-full rounded-md bg-[#0F1218] p-1">
                <button
                  type="button"
                  data-testid="toggle-b2c"
                  onClick={() => setPricingMode('B2C')}
                  className={`flex-1 rounded py-1.5 text-sm font-medium transition-colors ${
                    pricingMode === 'B2C'
                      ? 'bg-[#212836] text-[#F0F3F8]'
                      : 'text-[#8793A8] hover:text-[#E6EAF0]'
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
                      ? 'bg-[#212836] text-[#F0F3F8]'
                      : 'text-[#8793A8] hover:text-[#E6EAF0]'
                  }`}
                >
                  Team
                </button>
              </div>

              {pricingMode === 'B2C' ? (
                <div data-testid="b2c-pricing-panel" className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-semibold tracking-tight text-[#F0F3F8]">
                      $2,090
                    </span>
                    <span className="text-xs text-[#8793A8]">
                      AUD · no enrolment or lab fees
                    </span>
                  </div>

                  <div className="mt-4 border-t border-[#252D3D] pt-4">
                    <div className="flex items-center justify-between text-sm text-[#D1D8E3]">
                      <span data-testid="b2c-upfront-amount">
                        $995 to start, $1,095 halfway through
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCapTip((v) => !v)}
                        aria-label="Fee schedule details"
                        className="rounded p-1 text-[#6E7B91] transition-colors hover:bg-[#212836] hover:text-[#E6EAF0]"
                      >
                        <Info className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[#8793A8]">
                      Second payment is due once you reach Unit 10.
                    </p>

                    {showCapTip && (
                      <div className="mt-3 rounded-md border border-[#2C3649] bg-[#12161F] p-3 text-xs leading-relaxed text-[#9BA6B8]">
                        Under Clause 18 of the Compliance Standards 2025,
                        individual domestic students cannot be charged more than
                        $1,500 upfront. Splitting tuition into $995 on enrolment
                        and $1,095 at Unit 10 keeps student fees protected.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openCheckout('ICT50220')}
                    className="mt-6 w-full rounded-md bg-[#2D6AA3] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3577B5]"
                  >
                    Enrol now
                  </button>
                </div>
              ) : (
                <div data-testid="b2b-pricing-panel" className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span
                      className="text-3xl font-semibold tracking-tight text-[#F0F3F8]"
                      data-testid="b2b-total-price"
                    >
                      {formatAud(b2bTotal)}
                    </span>
                    <span className="text-xs text-[#8793A8]">
                      {formatAud(b2bPerSeat)} / seat
                      {b2bDiscountRate > 0
                        ? ` (${Math.round(b2bDiscountRate * 100)}% off)`
                        : ''}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#252D3D] pt-4">
                    <span className="text-sm text-[#D1D8E3]">Staff seats</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="b2b-seats-dec"
                        onClick={() => setB2bSeats((s) => Math.max(1, s - 1))}
                        aria-label="Decrease seats"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2F3A4F] bg-[#0F1218] text-sm text-[#E6EAF0] hover:border-[#465573]"
                      >
                        −
                      </button>
                      <span
                        data-testid="b2b-seats-value"
                        className="w-8 text-center font-mono text-sm font-medium text-[#F0F3F8]"
                      >
                        {b2bSeats}
                      </span>
                      <button
                        type="button"
                        data-testid="b2b-seats-inc"
                        onClick={() => setB2bSeats((s) => Math.min(25, s + 1))}
                        aria-label="Increase seats"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2F3A4F] bg-[#0F1218] text-sm text-[#E6EAF0] hover:border-[#465573]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#8793A8]">
                    10% off 6+ seats, 15% off 15+ seats. Corporate tax invoices
                    are issued upfront with quarterly progress summaries.
                  </p>

                  <button
                    type="button"
                    onClick={() => openCheckout('ICT50220')}
                    className="mt-6 w-full rounded-md bg-[#2D6AA3] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3577B5]"
                  >
                    Request invoice
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Course Structure */}
      <section
        id="curriculum"
        className="border-t border-[#252D3D] bg-[#12161F] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#F0F3F8]">
                Course structure (20 units)
              </h2>
              <p className="mt-1 text-sm text-[#9BA6B8]">
                Six core ICT units and fourteen cyber security and technical
                electives.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUnitsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9BA6B8] hover:text-[#E6EAF0]"
            >
              <span>{unitsOpen ? 'Collapse' : 'Expand'}</span>
              {unitsOpen ? (
                <ChevronUp className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>

          {unitsOpen && (
            <div className="mt-8 grid gap-10 lg:grid-cols-2">
              <div>
                <h3 className="pb-3 text-sm font-semibold text-[#E6EAF0]">
                  Core units (6)
                </h3>
                <ul className="divide-y divide-[#252D3D] border-t border-[#252D3D]">
                  {coreUnits.map((unit) => (
                    <li
                      key={unit.code}
                      className="flex items-baseline gap-4 py-3 text-sm"
                    >
                      <span className="w-24 shrink-0 font-mono text-xs text-[#6E7B91]">
                        {unit.code}
                      </span>
                      <span className="text-[#C5CEDE]">{unit.title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="pb-3 text-sm font-semibold text-[#E6EAF0]">
                  Cyber security specialisation
                </h3>
                <ul className="divide-y divide-[#252D3D] border-t border-[#252D3D]">
                  {specUnits.map((unit) => (
                    <li
                      key={unit.code}
                      className="flex items-baseline justify-between gap-4 py-3 text-sm"
                    >
                      <div className="flex min-w-0 items-baseline gap-4">
                        <span className="w-24 shrink-0 font-mono text-xs text-[#6E7B91]">
                          {unit.code}
                        </span>
                        <span className="text-[#E6EAF0]">{unit.title}</span>
                      </div>
                      {unit.interactive && (
                        <button
                          type="button"
                          data-testid="unit-preview-lab-btn"
                          onClick={() => setActiveView('student')}
                          className="shrink-0 text-sm font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
                        >
                          Open unit
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-[#6E7B91]">
                  Plus 10 additional ICT/Cyber elective units aligned to Partner
                  RTO scope ({PARTNER_RTO_LABEL}).
                </p>
              </div>
            </div>
          )}

          {/* Compact Skill Set Row */}
          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#252D3D] pt-8 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono text-xs text-[#6E7B91]">
                  {SKILL_SET_INFO.code}
                </span>
                <span className="text-sm font-semibold text-[#F0F3F8]">
                  {SKILL_SET_INFO.title}
                </span>
                <span className="text-xs text-[#8793A8]">
                  4-unit skill set · {SKILL_SET_INFO.durationLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#9BA6B8]">
                Focused pathway for working systems administrators and junior
                analysts, credited towards {QUALIFICATION_INFO.code}.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="text-lg font-semibold text-[#F0F3F8]">$995</span>
              <button
                type="button"
                data-testid="enrol-skillset-btn"
                onClick={() => openCheckout('ICTSS00160')}
                className="rounded-md border border-[#2F3A4F] bg-[#161B24] px-4 py-2 text-sm font-medium text-[#E6EAF0] transition-colors hover:border-[#465573] hover:bg-[#1C222E]"
              >
                Enrol
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="border-t border-[#252D3D] bg-[#0F1218] py-12">
        <div className="mx-auto max-w-6xl space-y-4 px-4 text-xs leading-relaxed text-[#8793A8] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#E6EAF0]">
              Lean Education
            </span>
            <button
              type="button"
              data-testid="open-enquiry-btn"
              onClick={() => {
                setEnqSubmitted(false);
                setEnquiryOpen(true);
              }}
              className="text-sm font-medium text-[#6EA8DE] hover:text-[#93C0EB]"
            >
              Enquire or request course guide
            </button>
          </div>

          <p>
            Price Match Guarantee applies to comparable full-fee private RTO
            online delivery (excludes government-subsidised or Free TAFE places
            and limited flash sales).
          </p>
          <p>{CLAUSE_17_DISCLOSURE}</p>
          <p className="text-[#6E7B91]" data-testid="preview-footer-notice">
            Preview build · Nationally recognised delivery subject to executed
            Third-Party Agreement with {PARTNER_RTO_LABEL}
          </p>
        </div>
      </footer>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          data-testid="checkout-modal"
        >
          <div className="w-full max-w-md rounded-lg border border-[#2A3346] bg-[#161B24] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#252D3D] px-6 py-4">
              <h2
                id="checkout-modal-title"
                className="text-base font-semibold text-[#E6EAF0]"
              >
                Enrol in {checkoutCourse}
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout modal"
                className="rounded p-1 text-[#6E7B91] hover:bg-[#1E2534] hover:text-[#E6EAF0]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {enrolledResult ? (
              <div
                className="space-y-4 px-6 py-5"
                data-testid="checkout-confirmation"
              >
                <p className="text-sm font-medium text-[#4EA874]">
                  Enrolment recorded and USI verified.
                </p>
                <p className="text-sm text-[#9BA6B8]">
                  <strong className="font-medium text-[#E6EAF0]">
                    {enrolledResult.name}
                  </strong>{' '}
                  ({enrolledResult.courseCode}, USI{' '}
                  <span className="font-mono text-[#E6EAF0]">
                    {enrolledResult.usi}
                  </span>
                  ) has been added to the Partner RTO register.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-[#2F3A4F] px-3.5 py-2 text-sm text-[#C5CEDE] hover:bg-[#1C222E]"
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
                    className="rounded-md bg-[#2D6AA3] px-4 py-2 text-sm font-medium text-white hover:bg-[#3577B5]"
                  >
                    View in RTO register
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
                    className="mb-1 block text-xs font-medium text-[#C5CEDE]"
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
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="mb-1 block text-xs font-medium text-[#C5CEDE]"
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
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="checkout-usi"
                      className="text-xs font-medium text-[#C5CEDE]"
                    >
                      USI (10 characters)
                    </label>
                    <button
                      type="button"
                      onClick={() => setEnrolUsi('4K8M2P9Q7R')}
                      className="text-xs text-[#6EA8DE] hover:underline"
                    >
                      Fill sample
                    </button>
                  </div>
                  <input
                    id="checkout-usi"
                    type="text"
                    required
                    maxLength={10}
                    value={enrolUsi}
                    onChange={(e) => setEnrolUsi(e.target.value.toUpperCase())}
                    placeholder="4K8M2P9Q7R"
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 font-mono text-sm uppercase text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-course"
                    className="mb-1 block text-xs font-medium text-[#C5CEDE]"
                  >
                    Course
                  </label>
                  <select
                    id="checkout-course"
                    value={checkoutCourse}
                    onChange={(e) =>
                      setCheckoutCourse(
                        e.target.value as 'ICT50220' | 'ICTSS00160',
                      )
                    }
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] focus:border-[#5B9BD5] focus:outline-none"
                  >
                    <option value="ICT50220">ICT50220 Diploma ($2,090)</option>
                    <option value="ICTSS00160">
                      ICTSS00160 Skill Set ($995)
                    </option>
                  </select>
                </div>

                {pricingMode === 'B2B' && (
                  <div>
                    <label
                      htmlFor="checkout-org"
                      className="mb-1 block text-xs font-medium text-[#C5CEDE]"
                    >
                      Organisation
                    </label>
                    <input
                      id="checkout-org"
                      type="text"
                      value={enrolOrg}
                      onChange={(e) => setEnrolOrg(e.target.value)}
                      placeholder="Tasman Infrastructure Pty Ltd"
                      className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                    />
                  </div>
                )}

                <p className="border-t border-[#252D3D] pt-3 text-xs text-[#8793A8]">
                  Schedule:{' '}
                  <span className="font-medium text-[#D1D8E3]">
                    {checkoutCourse === 'ICTSS00160'
                      ? '$995 upfront'
                      : pricingMode === 'B2C'
                        ? '$995 to start · $1,095 at Unit 10'
                        : `${formatAud(b2bTotal)} invoice (${b2bSeats} seats)`}
                  </span>
                </p>

                {checkoutError && (
                  <p className="text-xs text-[#D96B6B]">{checkoutError}</p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-[#2F3A4F] px-3.5 py-2 text-sm text-[#C5CEDE] hover:bg-[#1C222E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="checkout-submit-btn"
                    className="rounded-md bg-[#2D6AA3] px-4 py-2 text-sm font-medium text-white hover:bg-[#3577B5]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          data-testid="enquiry-modal"
        >
          <div className="w-full max-w-md rounded-lg border border-[#2A3346] bg-[#161B24] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#252D3D] px-6 py-4">
              <h2
                id="enquiry-modal-title"
                className="text-base font-semibold text-[#E6EAF0]"
              >
                Request course guide
              </h2>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close enquiry modal"
                className="rounded p-1 text-[#6E7B91] hover:bg-[#1E2534] hover:text-[#E6EAF0]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {enqSubmitted ? (
              <div
                className="space-y-4 px-6 py-5"
                data-testid="enquiry-confirmation"
              >
                <p className="text-sm text-[#C5CEDE]">
                  Enquiry logged. The ICT50220 unit outline and pre-enrolment
                  pack will be sent to{' '}
                  <span className="font-mono text-[#E6EAF0]">{enqEmail}</span>.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md bg-[#2D6AA3] px-4 py-2 text-sm font-medium text-white hover:bg-[#3577B5]"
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
                    className="mb-1 block text-xs font-medium text-[#C5CEDE]"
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
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-email"
                    className="mb-1 block text-xs font-medium text-[#C5CEDE]"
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
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-phone"
                    className="mb-1 block text-xs font-medium text-[#C5CEDE]"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="04XX XXX XXX"
                    className="w-full rounded-md border border-[#2C3649] bg-[#0F1218] px-3 py-2 text-sm text-[#E6EAF0] placeholder-[#5B677D] focus:border-[#5B9BD5] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md border border-[#2F3A4F] px-3.5 py-2 text-sm text-[#C5CEDE] hover:bg-[#1C222E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="enquiry-submit-btn"
                    className="rounded-md bg-[#2D6AA3] px-4 py-2 text-sm font-medium text-white hover:bg-[#3577B5]"
                  >
                    Send guide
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

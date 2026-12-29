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

  // Checkout Modal State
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

  // Enquiry Modal State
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
    <div className="bg-white text-slate-900">
      {/* Hero */}
      <section
        id="qualifications"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-sm font-medium text-slate-500">
              Built by Lean Security, Sydney · 20 units · Self-paced online
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.15]">
              {QUALIFICATION_INFO.code} {QUALIFICATION_INFO.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              Practical vocational cyber security training written by working
              penetration testers and SOC analysts. Complete structured unit
              guides, investigate real firewall and application logs, and submit
              evidence directly to a qualified Australian assessor.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="enrol-now-btn"
                onClick={() => openCheckout('ICT50220')}
                className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                Enrol now
              </button>
              <button
                type="button"
                data-testid="hero-preview-lab-btn"
                onClick={() => setActiveView('student')}
                className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                Try sample lab
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-2 border-t border-slate-200 pt-6 text-sm text-slate-600">
              <span>12 months rolling intake</span>
              <span>Human TAE40122 marking</span>
              <span>Australian onshore hosting</span>
            </div>
          </div>

          {/* Right Pricing Card */}
          <div id="pricing" className="min-w-0 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="inline-flex w-full rounded-md bg-slate-100 p-1">
                <button
                  type="button"
                  data-testid="toggle-b2c"
                  onClick={() => setPricingMode('B2C')}
                  className={`flex-1 rounded py-1.5 text-sm font-medium transition-colors ${
                    pricingMode === 'B2C'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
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
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Team
                </button>
              </div>

              {pricingMode === 'B2C' ? (
                <div data-testid="b2c-pricing-panel" className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-semibold tracking-tight text-slate-900">
                      $2,090
                    </span>
                    <span className="text-xs text-slate-500">
                      AUD · no enrolment fees
                    </span>
                  </div>

                  <div className="mt-4 border-t border-slate-200 pt-4">
                    <div className="flex items-center justify-between text-sm text-slate-700">
                      <span data-testid="b2c-upfront-amount">
                        $995 upfront · $1,095 at Unit 10
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCapTip((v) => !v)}
                        aria-label="Fee schedule details"
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Info className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Split automatically to stay under the $1,500 prepaid cap.
                    </p>

                    {showCapTip && (
                      <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                        Under Compliance Standards 2025 Clause 18, individual
                        domestic students cannot be billed more than $1,500
                        upfront. Paying $995 on enrolment and $1,095 at Unit 10
                        keeps fees compliant.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openCheckout('ICT50220')}
                    className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    Enrol now
                  </button>
                </div>
              ) : (
                <div data-testid="b2b-pricing-panel" className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span
                      className="text-3xl font-semibold tracking-tight text-slate-900"
                      data-testid="b2b-total-price"
                    >
                      {formatAud(b2bTotal)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatAud(b2bPerSeat)} / seat
                      {b2bDiscountRate > 0
                        ? ` (${Math.round(b2bDiscountRate * 100)}% off)`
                        : ''}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                    <span className="text-sm text-slate-700">Staff seats</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="b2b-seats-dec"
                        onClick={() => setB2bSeats((s) => Math.max(1, s - 1))}
                        aria-label="Decrease seats"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        −
                      </button>
                      <span
                        data-testid="b2b-seats-value"
                        className="w-8 text-center font-mono text-sm font-medium text-slate-900"
                      >
                        {b2bSeats}
                      </span>
                      <button
                        type="button"
                        data-testid="b2b-seats-inc"
                        onClick={() => setB2bSeats((s) => Math.min(25, s + 1))}
                        aria-label="Increase seats"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    10% off 6+ seats, 15% off 15+ seats. Employer tax invoices
                    are exempt from the $1,500 individual prepaid cap.
                  </p>

                  <button
                    type="button"
                    onClick={() => openCheckout('ICT50220')}
                    className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    Request invoice
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Course Structure */}
      <section
        id="curriculum"
        className="border-t border-slate-200 bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                Course structure (20 units)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Six core ICT units plus fourteen cyber security and technical
                electives.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUnitsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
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
                <h3 className="pb-3 text-sm font-semibold text-slate-900">
                  Core units (6)
                </h3>
                <ul className="divide-y divide-slate-200 border-t border-slate-200">
                  {coreUnits.map((unit) => (
                    <li
                      key={unit.code}
                      className="flex items-baseline gap-4 py-3 text-sm"
                    >
                      <span className="w-24 shrink-0 font-mono text-xs text-slate-500">
                        {unit.code}
                      </span>
                      <span className="text-slate-800">{unit.title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="pb-3 text-sm font-semibold text-slate-900">
                  Cyber security specialisation
                </h3>
                <ul className="divide-y divide-slate-200 border-t border-slate-200">
                  {specUnits.map((unit) => (
                    <li
                      key={unit.code}
                      className="flex items-baseline justify-between gap-4 py-3 text-sm"
                    >
                      <div className="flex min-w-0 items-baseline gap-4">
                        <span className="w-24 shrink-0 font-mono text-xs text-slate-500">
                          {unit.code}
                        </span>
                        <span className="text-slate-800">{unit.title}</span>
                      </div>
                      {unit.interactive && (
                        <button
                          type="button"
                          data-testid="unit-preview-lab-btn"
                          onClick={() => setActiveView('student')}
                          className="shrink-0 text-sm font-medium text-[#1D4ED8] hover:text-blue-800"
                        >
                          Open lab
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-slate-500">
                  Plus 10 additional ICT/Cyber elective units aligned to Partner
                  RTO scope ({PARTNER_RTO_LABEL}).
                </p>
              </div>
            </div>
          )}

          {/* Compact Skill Set Callout Row */}
          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono text-xs text-slate-500">
                  {SKILL_SET_INFO.code}
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {SKILL_SET_INFO.title}
                </span>
                <span className="text-xs text-slate-500">
                  4-unit accredited skill set · {SKILL_SET_INFO.durationLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Shorter pathway for working IT staff, credited towards{' '}
                {QUALIFICATION_INFO.code}.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="text-lg font-semibold text-slate-900">$995</span>
              <button
                type="button"
                data-testid="enrol-skillset-btn"
                onClick={() => openCheckout('ICTSS00160')}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                Enrol
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Simple Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-6xl space-y-4 px-4 text-xs leading-relaxed text-slate-600 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-900">
              Lean Education
            </span>
            <button
              type="button"
              data-testid="open-enquiry-btn"
              onClick={() => {
                setEnqSubmitted(false);
                setEnquiryOpen(true);
              }}
              className="text-sm font-medium text-[#1D4ED8] hover:text-blue-800"
            >
              Enquire or request course guide
            </button>
          </div>

          <p>
            Transparent pricing with a Price Match Guarantee against comparable
            full-fee private RTO online delivery (excludes government-subsidised
            or Free TAFE places and limited flash sales).
          </p>
          <p>{CLAUSE_17_DISCLOSURE}</p>
          <p className="text-slate-500" data-testid="preview-footer-notice">
            Preview build · Nationally recognised delivery subject to executed
            Third-Party Agreement with {PARTNER_RTO_LABEL}
          </p>
        </div>
      </footer>

      {/* Minimal Demo Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          data-testid="checkout-modal"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2
                id="checkout-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Enrol — {checkoutCourse}
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout modal"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {enrolledResult ? (
              <div
                className="space-y-4 px-6 py-5"
                data-testid="checkout-confirmation"
              >
                <p className="text-sm font-medium text-[#15803D]">
                  Enrolment recorded and USI verified.
                </p>
                <p className="text-sm text-slate-600">
                  <strong className="font-medium text-slate-900">
                    {enrolledResult.name}
                  </strong>{' '}
                  ({enrolledResult.courseCode}, USI{' '}
                  <span className="font-mono text-slate-800">
                    {enrolledResult.usi}
                  </span>
                  ) has been added to the Partner RTO register.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-slate-300 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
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
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="checkout-usi"
                      className="text-xs font-medium text-slate-700"
                    >
                      USI (10 characters)
                    </label>
                    <button
                      type="button"
                      onClick={() => setEnrolUsi('4K8M2P9Q7R')}
                      className="text-xs text-[#1D4ED8] hover:underline"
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
                    className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-course"
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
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
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      Organisation
                    </label>
                    <input
                      id="checkout-org"
                      type="text"
                      value={enrolOrg}
                      onChange={(e) => setEnrolOrg(e.target.value)}
                      placeholder="Tasman Infrastructure Pty Ltd"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                )}

                <p className="border-t border-slate-200 pt-3 text-xs text-slate-500">
                  Schedule:{' '}
                  <span className="font-medium text-slate-700">
                    {checkoutCourse === 'ICTSS00160'
                      ? '$995 upfront'
                      : pricingMode === 'B2C'
                        ? '$995 upfront · $1,095 at Unit 10'
                        : `${formatAud(b2bTotal)} invoice (${b2bSeats} seats)`}
                  </span>
                </p>

                {checkoutError && (
                  <p className="text-xs text-[#B91C1C]">{checkoutError}</p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="rounded-md border border-slate-300 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="checkout-submit-btn"
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Confirm enrolment
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Minimal Enquiry Modal */}
      {enquiryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          data-testid="enquiry-modal"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2
                id="enquiry-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Request course guide
              </h2>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close enquiry modal"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {enqSubmitted ? (
              <div
                className="space-y-4 px-6 py-5"
                data-testid="enquiry-confirmation"
              >
                <p className="text-sm text-slate-700">
                  Enquiry logged. The ICT50220 outline and pre-enrolment pack
                  will be sent to{' '}
                  <span className="font-mono text-slate-900">{enqEmail}</span>.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-email"
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enq-phone"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="04XX XXX XXX"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-md border border-slate-300 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="enquiry-submit-btn"
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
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

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { VERIFIED_VET_UNITS } from '../../data/vetData';

export const StudentRequestsPanel: React.FC = () => {
  const {
    state,
    sendMessage,
    submitReasonableAdjustment,
    submitRplRequest,
    submitComplaintAppeal,
  } = useAppState();

  const activeSessionStudent =
    state.sessionUser?.role === 'student' ? state.sessionUser : null;
  const studentRecord =
    (activeSessionStudent
      ? state.roster.find(
          (r) =>
            r.email.toLowerCase() === activeSessionStudent.email.toLowerCase() ||
            r.name.toLowerCase() === activeSessionStudent.name.toLowerCase(),
        )
      : state.roster.find((r) => r.id === 'stu-lachlan')) ?? state.roster[0];
  const studentId = studentRecord?.id ?? 'stu-lachlan';

  // 1. Messages state
  const [msgBody, setMsgBody] = useState('');
  const [msgError, setMsgError] = useState('');

  // 2. Reasonable adjustment state
  const [raCategory, setRaCategory] = useState(
    'Extended live verbal Q&A (15 mins)',
  );
  const [raNotes, setRaNotes] = useState('');
  const [raError, setRaError] = useState('');
  const [raSaved, setRaSaved] = useState(false);

  // 3. RPL / Credit Transfer state
  const [rplType, setRplType] = useState<'Credit Transfer' | 'RPL'>(
    'Credit Transfer',
  );
  const [rplUnit, setRplUnit] = useState('BSBXCS402');
  const [rplRef, setRplRef] = useState('');
  const [rplNotes, setRplNotes] = useState('');
  const [rplError, setRplError] = useState('');
  const [rplSaved, setRplSaved] = useState(false);

  // 4. Complaints & Appeals state
  const [appealCat, setAppealCat] = useState<
    'Assessment Appeal' | 'Service Complaint'
  >('Assessment Appeal');
  const [appealSubject, setAppealSubject] = useState('');
  const [appealDetails, setAppealDetails] = useState('');
  const [appealError, setAppealError] = useState('');
  const [appealSaved, setAppealSaved] = useState(false);

  const threadMessages = state.messages.filter(
    (m) => m.studentId === studentId,
  );
  const myAdjustments = state.reasonableAdjustments.filter(
    (a) => a.studentId === studentId,
  );
  const myRpl = state.rplRequests.filter((r) => r.studentId === studentId);
  const myAppeals = state.complaintsAppeals.filter(
    (c) => c.studentId === studentId,
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgBody.trim()) {
      setMsgError('Enter a message before sending.');
      return;
    }
    sendMessage('student', msgBody);
    setMsgBody('');
    setMsgError('');
  };

  const handleSubmitRa = (e: React.FormEvent) => {
    e.preventDefault();
    if (raNotes.trim().length < 10) {
      setRaError('Add a short note describing the adjustment needed.');
      return;
    }
    submitReasonableAdjustment(raCategory, raNotes);
    setRaNotes('');
    setRaError('');
    setRaSaved(true);
  };

  const handleSubmitRpl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rplRef.trim()) {
      setRplError('Enter a USI transcript or Statement of Attainment reference.');
      return;
    }
    submitRplRequest({
      requestType: rplType,
      unitCode: rplUnit,
      evidenceRef: rplRef,
      notes: rplNotes,
    });
    setRplRef('');
    setRplNotes('');
    setRplError('');
    setRplSaved(true);
  };

  const handleSubmitAppeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealSubject.trim() || appealDetails.trim().length < 12) {
      setAppealError('Enter a subject and summary of your appeal or complaint.');
      return;
    }
    submitComplaintAppeal({
      category: appealCat,
      subject: appealSubject,
      details: appealDetails,
    });
    setAppealSubject('');
    setAppealDetails('');
    setAppealError('');
    setAppealSaved(true);
  };

  return (
    <div
      data-testid="student-requests-panel"
      className="mx-auto max-w-5xl px-5 py-8 sm:px-8"
    >
      <div className="border-b border-[#263348] pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9]">
          Support, Adjustments &amp; Formal Requests
        </h1>
        <p className="mt-1 text-sm text-[#A4B1CD]">
          Contact your assessor directly, request reasonable adjustments, lodge
          Credit Transfer or RPL applications, or submit a formal appeal.
        </p>
      </div>

      {/* 1. Message Your Assessor */}
      <section className="border-b border-[#263348] py-7">
        <h2 className="text-base font-semibold text-[#F1F5F9]">
          Message your assessor (David Kowalski, TAE40122)
        </h2>
        <p className="mt-0.5 text-xs text-[#A4B1CD]">
          Messages sync directly to the Trainer inbox.
        </p>

        <div
          data-testid="student-message-thread"
          className="mt-4 space-y-3 border-t border-[#263348] pt-4"
        >
          {threadMessages.length === 0 ? (
            <p className="text-xs text-[#6E7F9B]">
              No messages yet. Ask a question about ICTCYS407 labs or assessment
              requirements below.
            </p>
          ) : (
            threadMessages.map((msg) => (
              <div
                key={msg.id}
                className={`border-l-2 pl-3.5 py-1 ${
                  msg.senderRole === 'trainer'
                    ? 'border-[#9FEF00]'
                    : 'border-[#3A4D6B]'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#F1F5F9]">
                    {msg.senderName}
                  </span>
                  <span className="font-mono text-[11px] text-[#6E7F9B]">
                    {msg.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#CAD2E2]">{msg.body}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSendMessage} className="mt-4 space-y-2.5">
          <textarea
            rows={2}
            data-testid="student-msg-input"
            value={msgBody}
            onChange={(e) => setMsgBody(e.target.value)}
            placeholder="Write a question for your assessor..."
            className="w-full rounded-md border border-[#263348] bg-[#141D2B] p-3 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
          />
          {msgError && <p className="text-xs text-[#FF5F5F]">{msgError}</p>}
          <button
            type="submit"
            data-testid="student-msg-send-btn"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
          >
            <Send className="h-3.5 w-3.5" strokeWidth={2} />
            Send message
          </button>
        </form>
      </section>

      {/* 2. Reasonable Adjustment Request */}
      <section className="border-b border-[#263348] py-7">
        <h2 className="text-base font-semibold text-[#F1F5F9]">
          Reasonable adjustment request
        </h2>
        <p className="mt-0.5 text-xs text-[#A4B1CD]">
          Standard 1.4 / 2.6 accommodations appear immediately on your assessor&apos;s
          marking screen without altering unit competency standards.
        </p>

        <form onSubmit={handleSubmitRa} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ra-category"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Adjustment type
            </label>
            <select
              id="ra-category"
              data-testid="ra-category-select"
              value={raCategory}
              onChange={(e) => setRaCategory(e.target.value)}
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-sm text-white focus:border-[#9FEF00] focus:outline-none"
            >
              <option value="Extended live verbal Q&A (15 mins)">
                Extended live verbal Q&amp;A (15 mins)
              </option>
              <option value="Screen-reader / high-contrast accessible format">
                Screen-reader / high-contrast accessible format
              </option>
              <option value="Additional assessment submission timeframe">
                Additional assessment submission timeframe
              </option>
              <option value="Oral response option for AT1 written questions">
                Oral response option for AT1 written questions
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ra-notes"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Details for your assessor
            </label>
            <input
              id="ra-notes"
              data-testid="ra-notes-input"
              type="text"
              value={raNotes}
              onChange={(e) => {
                setRaNotes(e.target.value);
                setRaSaved(false);
              }}
              placeholder="e.g. Requesting 15-minute live Q&A slot after 16:00 AEDT"
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              data-testid="ra-submit-btn"
              className="rounded-md border border-[#3A4D6B] bg-[#141D2B] px-4 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#9FEF00]"
            >
              Log adjustment request
            </button>
            {raError && <span className="text-xs text-[#FF5F5F]">{raError}</span>}
            {raSaved && (
              <span className="text-xs text-[#9FEF00]">
                Adjustment logged and surfaced on your assessor&apos;s desk.
              </span>
            )}
          </div>
        </form>

        {myAdjustments.length > 0 && (
          <ul
            data-testid="student-ra-list"
            className="mt-4 divide-y divide-[#263348] border-t border-[#263348] text-xs"
          >
            {myAdjustments.map((adj) => (
              <li key={adj.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-[#F1F5F9]">
                    {adj.category}
                  </span>
                  <span className="ml-2 text-[#A4B1CD]">{adj.notes}</span>
                </div>
                <span className="font-mono text-[#9FEF00]">{adj.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Credit Transfer / RPL Application */}
      <section className="border-b border-[#263348] py-7">
        <h2 className="text-base font-semibold text-[#F1F5F9]">
          Credit Transfer &amp; Recognition of Prior Learning (RPL)
        </h2>
        <p className="mt-0.5 text-xs text-[#A4B1CD]">
          Submitted applications go directly to Partner RTO Governance for
          verification.
        </p>

        <form onSubmit={handleSubmitRpl} className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="rpl-type"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Application type
            </label>
            <select
              id="rpl-type"
              value={rplType}
              onChange={(e) =>
                setRplType(e.target.value as 'Credit Transfer' | 'RPL')
              }
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-sm text-white focus:border-[#9FEF00] focus:outline-none"
            >
              <option value="Credit Transfer">Credit Transfer</option>
              <option value="RPL">Recognition of Prior Learning (RPL)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="rpl-unit"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Unit code
            </label>
            <select
              id="rpl-unit"
              data-testid="rpl-unit-select"
              value={rplUnit}
              onChange={(e) => setRplUnit(e.target.value)}
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 font-mono text-sm text-white focus:border-[#9FEF00] focus:outline-none"
            >
              {VERIFIED_VET_UNITS.map((u) => (
                <option key={u.code} value={u.code}>
                  {u.code} — {u.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rpl-ref"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Transcript / evidence reference
            </label>
            <input
              id="rpl-ref"
              data-testid="rpl-ref-input"
              type="text"
              value={rplRef}
              onChange={(e) => {
                setRplRef(e.target.value);
                setRplSaved(false);
              }}
              placeholder="e.g. USI-SOA-2025-882"
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 font-mono text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="rpl-notes"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Supporting context (optional)
            </label>
            <input
              id="rpl-notes"
              type="text"
              value={rplNotes}
              onChange={(e) => setRplNotes(e.target.value)}
              placeholder="Issuing RTO or workplace evidence summary"
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              data-testid="rpl-submit-btn"
              className="rounded-md border border-[#3A4D6B] bg-[#141D2B] px-4 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#9FEF00]"
            >
              Submit application
            </button>
            {rplError && <span className="text-xs text-[#FF5F5F]">{rplError}</span>}
            {rplSaved && (
              <span className="text-xs text-[#9FEF00]">
                Application lodged in Partner RTO Governance queue.
              </span>
            )}
          </div>
        </form>

        {myRpl.length > 0 && (
          <ul
            data-testid="student-rpl-list"
            className="mt-4 divide-y divide-[#263348] border-t border-[#263348] text-xs"
          >
            {myRpl.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <div>
                  <span className="font-mono font-semibold text-[#F1F5F9]">
                    {r.unitCode}
                  </span>{' '}
                  · {r.requestType} ·{' '}
                  <span className="font-mono text-[#A4B1CD]">
                    {r.evidenceRef}
                  </span>
                </div>
                <span
                  className={`font-mono ${
                    r.status === 'Approved'
                      ? 'text-[#9FEF00]'
                      : r.status === 'Declined'
                        ? 'text-[#FF5F5F]'
                        : 'text-[#FFAF00]'
                  }`}
                >
                  {r.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Formal Complaints & Appeals */}
      <section className="py-7">
        <h2 className="text-base font-semibold text-[#F1F5F9]">
          Complaints &amp; assessment appeals
        </h2>
        <p className="mt-0.5 text-xs text-[#A4B1CD]">
          Lodged directly on the Partner RTO Complaints &amp; Appeals Register
          under Outcome Standard 2.7 (10-business-day response SLA).
        </p>

        <form
          onSubmit={handleSubmitAppeal}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label
              htmlFor="appeal-category"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Category
            </label>
            <select
              id="appeal-category"
              value={appealCat}
              onChange={(e) =>
                setAppealCat(
                  e.target.value as 'Assessment Appeal' | 'Service Complaint',
                )
              }
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-sm text-white focus:border-[#9FEF00] focus:outline-none"
            >
              <option value="Assessment Appeal">Assessment Appeal</option>
              <option value="Service Complaint">Service Complaint</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="appeal-subject"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Subject
            </label>
            <input
              id="appeal-subject"
              data-testid="appeal-subject-input"
              type="text"
              value={appealSubject}
              onChange={(e) => {
                setAppealSubject(e.target.value);
                setAppealSaved(false);
              }}
              placeholder="e.g. Review request for ICTCYS407 Element 2 judgement"
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="appeal-details"
              className="mb-1 block text-xs font-medium text-[#CAD2E2]"
            >
              Summary &amp; grounds
            </label>
            <textarea
              id="appeal-details"
              data-testid="appeal-details-input"
              rows={2}
              value={appealDetails}
              onChange={(e) => setAppealDetails(e.target.value)}
              placeholder="Provide concise details and relevant attempt/date references..."
              className="w-full rounded-md border border-[#263348] bg-[#141D2B] p-3 text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              data-testid="appeal-submit-btn"
              className="rounded-md border border-[#3A4D6B] bg-[#141D2B] px-4 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#9FEF00]"
            >
              Lodge formal record
            </button>
            {appealError && (
              <span className="text-xs text-[#FF5F5F]">{appealError}</span>
            )}
            {appealSaved && (
              <span className="text-xs text-[#9FEF00]">
                Logged on the Partner RTO Complaints &amp; Appeals Register.
              </span>
            )}
          </div>
        </form>

        {myAppeals.length > 0 && (
          <ul
            data-testid="student-appeals-list"
            className="mt-4 divide-y divide-[#263348] border-t border-[#263348] text-xs"
          >
            {myAppeals.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-[#F1F5F9]">
                    {c.category}: {c.subject}
                  </span>
                  <span className="ml-2 text-[#6E7F9B]">({c.createdAt})</span>
                </div>
                <span
                  className={`font-mono ${
                    c.status === 'Resolved'
                      ? 'text-[#9FEF00]'
                      : 'text-[#FFAF00]'
                  }`}
                >
                  {c.status}
                  {c.status !== 'Resolved'
                    ? ` · ${c.slaDaysRemaining}d SLA`
                    : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

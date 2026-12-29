import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { ALL_SECTIONS, CURRICULUM_MODULES } from '../../data/curriculum';
import type { LessonSection } from '../../types';
import { TechnicalDiagram } from '../diagrams/TechnicalDiagrams';
import {
  CopyableCodeBlock,
  FieldClassifierWidget,
  LogParserWidget,
  QueryLabWidget,
  RiskCalculatorWidget,
} from './LessonWidgets';

export const LessonReader: React.FC<{ section: LessonSection }> = ({
  section,
}) => {
  const {
    state,
    openCurriculumSection,
    answerSectionMcq,
    submitSectionFlag,
    markSectionCompleteAndAdvance,
  } = useAppState();

  const ws = state.studentWorkspace;
  const parentModule = CURRICULUM_MODULES.find(
    (m) => m.index === section.moduleIndex,
  );
  const currentIndex = ALL_SECTIONS.findIndex((s) => s.id === section.id);
  const prevSection = currentIndex > 0 ? ALL_SECTIONS[currentIndex - 1] : null;
  const nextSection =
    currentIndex < ALL_SECTIONS.length - 1
      ? ALL_SECTIONS[currentIndex + 1]
      : null;

  const [flagText, setFlagText] = useState(
    ws.flagInputs[section.challenge.id] ?? '',
  );
  const [flagAttempted, setFlagAttempted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setFlagText(ws.flagInputs[section.challenge.id] ?? '');
    setFlagAttempted(false);
    setShowHint(false);
  }, [section.id, section.challenge.id, ws.flagInputs]);

  const challengeSolved = ws.challengeSolvedIds.includes(section.challenge.id);
  const isSectionDone = ws.completedSectionIds.includes(section.id);

  const anchors = section.blocks
    .filter(
      (b): b is Extract<typeof b, { id?: string; heading?: string }> =>
        ('heading' in b && Boolean(b.heading) && Boolean(b.id)) ||
        (b.type === 'diagram' && Boolean(b.id)),
    )
    .map((b) => ({
      id: b.id!,
      label:
        'heading' in b && b.heading
          ? b.heading
          : b.type === 'diagram'
            ? 'Technical Diagram'
            : 'Section',
    }));

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (section.challenge.mode !== 'flag') return;
    const cleaned = flagText.trim().toLowerCase();
    const matched = section.challenge.acceptedAnswers.some(
      (ans) => ans.trim().toLowerCase() === cleaned,
    );
    setFlagAttempted(true);
    submitSectionFlag(section.challenge.id, flagText.trim(), matched);
  };

  return (
    <div
      data-testid="student-lesson-reader"
      className="mx-auto flex max-w-[1160px] items-start justify-center gap-10 px-5 py-8 sm:px-10 lg:py-10"
    >
      {/* Focused Main Reading Column (max-w-[820px]) */}
      <article className="min-w-0 w-full max-w-[820px]">
        {/* Section Header */}
        <header className="border-b border-[#263348] pb-6">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <span className="text-[#9FEF00]">
              {parentModule?.code} · SECTION {section.code}
            </span>
            <span className="text-[#3A4D6B]">|</span>
            <span className="text-[#A4B1CD]">{section.sectionType}</span>
            <span className="text-[#3A4D6B]">|</span>
            <span className="inline-flex items-center gap-1 text-[#6E7F9B]">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
              {section.readMinutes} min read (~{section.nominalHours}h nominal)
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
            {section.title}
          </h1>

          <p className="mt-3 text-base leading-[1.7] text-[#A4B1CD]">
            {section.summary}
          </p>

          <div className="mt-3 font-mono text-[11px] text-[#6E7F9B]">
            Unit Mapping: {section.pcMapping}
          </div>
        </header>

        {/* Rich Technical Blocks */}
        <div className="mt-8 space-y-8">
          {section.blocks.map((block, idx) => {
            if (block.type === 'prose') {
              return (
                <section key={idx} id={block.id} className="space-y-3.5">
                  {block.heading && (
                    <h2 className="text-lg font-semibold tracking-tight text-[#F1F5F9]">
                      {block.heading}
                    </h2>
                  )}
                  {block.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[16px] leading-[1.75] text-[#A4B1CD]"
                    >
                      {p}
                    </p>
                  ))}
                </section>
              );
            }

            if (block.type === 'code') {
              return (
                <CopyableCodeBlock
                  key={idx}
                  label={block.label}
                  content={block.content}
                />
              );
            }

            if (block.type === 'diagram') {
              return (
                <div key={idx} id={block.id}>
                  <TechnicalDiagram
                    diagramId={block.diagramId}
                    caption={block.caption}
                  />
                </div>
              );
            }

            if (block.type === 'table') {
              return (
                <section key={idx} id={block.id}>
                  {block.heading && (
                    <h3 className="mb-3 text-sm font-semibold text-[#E2E8F0]">
                      {block.heading}
                    </h3>
                  )}
                  <div className="overflow-x-auto rounded-lg border border-[#263348] bg-[#141D2B]">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="border-b border-[#263348] bg-[#1A2332] text-[#CAD2E2]">
                        <tr>
                          {block.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#263348] text-[#A4B1CD]">
                        {block.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#1A2332]/60">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-mono font-medium text-[#F1F5F9]'
                                    : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            }

            if (block.type === 'callout') {
              const borderCol =
                block.variant === 'practice'
                  ? 'border-l-[#9FEF00]'
                  : block.variant === 'compliance'
                    ? 'border-l-[#FFAF00]'
                    : 'border-l-[#38BDF8]';
              const tagLabel =
                block.variant === 'practice'
                  ? 'IN PRACTICE'
                  : block.variant === 'compliance'
                    ? 'COMPLIANCE CONTEXT'
                    : 'TECHNICAL NOTE';

              return (
                <div
                  key={idx}
                  className={`rounded-r-lg border border-[#263348] border-l-2 ${borderCol} bg-[#1A2332] px-5 py-4`}
                >
                  <div className="font-mono text-[10px] font-semibold text-[#6E7F9B]">
                    {tagLabel}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#F1F5F9]">
                    {block.title}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A4B1CD]">
                    {block.body}
                  </p>
                </div>
              );
            }

            if (block.type === 'widget') {
              if (block.widgetId === 'field-classifier')
                return <FieldClassifierWidget key={idx} />;
              if (block.widgetId === 'log-parser')
                return <LogParserWidget key={idx} />;
              if (block.widgetId === 'query-lab')
                return <QueryLabWidget key={idx} />;
              return <RiskCalculatorWidget key={idx} />;
            }

            return null;
          })}
        </div>

        {/* HTB Academy–Style Bottom Section Challenge */}
        <section
          id="section-challenge"
          data-testid={`challenge-${section.challenge.id}`}
          className="mt-12 rounded-lg border border-[#263348] bg-[#1A2332] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#9FEF00]">
              <Flag className="h-3.5 w-3.5" strokeWidth={2} />
              <span>
                {section.challenge.mode === 'flag'
                  ? 'HANDS-ON FLAG CHECK'
                  : 'SECTION KNOWLEDGE CHECK'}
              </span>
            </div>
            {challengeSolved && (
              <span
                data-testid="challenge-solved-badge"
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#9FEF00]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                Solved
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0]">
            {section.challenge.prompt}
          </p>

          {(() => {
            const chal = section.challenge;
            if (chal.mode === 'mcq') {
              return (
                <div className="mt-4 space-y-2">
                  {chal.options.map((opt, oIdx) => {
                    const selectedIdx = ws.mcqAnswers[chal.id];
                    const isPicked = selectedIdx === oIdx;
                    const isCorrect = oIdx === chal.correctIndex;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        data-testid={`${chal.id}-opt-${oIdx}`}
                        onClick={() =>
                          answerSectionMcq(
                            chal.id,
                            oIdx,
                            oIdx === chal.correctIndex,
                          )
                        }
                        className={`flex w-full items-start gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors ${
                          isPicked
                            ? isCorrect
                              ? 'border-[#9FEF00] bg-[#141D2B] text-white'
                              : 'border-[#FF5F5F] bg-[#141D2B] text-white'
                            : 'border-[#263348] bg-[#141D2B] text-[#A4B1CD] hover:border-[#3A4D6B] hover:text-white'
                        }`}
                      >
                        <span className="mt-0.5 font-mono text-xs text-[#6E7F9B]">
                          [{String.fromCharCode(65 + oIdx)}]
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                  {typeof ws.mcqAnswers[chal.id] === 'number' && (
                    <p
                      className={`mt-3 text-xs leading-relaxed ${
                        challengeSolved ? 'text-[#9FEF00]' : 'text-[#FFAF00]'
                      }`}
                    >
                      {challengeSolved ? 'Verified: ' : 'Review: '}
                      {chal.explanation}
                    </p>
                  )}
                </div>
              );
            }

            return (
              <div className="mt-4">
                <form
                  onSubmit={handleFlagSubmit}
                  className="flex flex-wrap items-center gap-2.5"
                >
                  <input
                    type="text"
                    data-testid={`flag-input-${chal.id}`}
                    value={flagText}
                    onChange={(e) => setFlagText(e.target.value)}
                    placeholder={chal.placeholder}
                    className="min-w-[220px] flex-1 rounded-md border border-[#263348] bg-[#111927] px-3.5 py-2 font-mono text-sm text-white placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-testid={`flag-submit-${chal.id}`}
                    className="rounded-md bg-[#9FEF00] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#B2F52C]"
                  >
                    Submit Answer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#263348] bg-[#141D2B] px-3 py-2 text-xs text-[#A4B1CD] hover:text-white"
                  >
                    <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Hint
                  </button>
                </form>

                {showHint && (
                  <p className="mt-2.5 text-xs text-[#38BDF8]">
                    Hint: {chal.hint}
                  </p>
                )}

                {(challengeSolved || flagAttempted) && (
                  <p
                    className={`mt-2.5 text-xs leading-relaxed ${
                      challengeSolved ? 'text-[#9FEF00]' : 'text-[#FF5F5F]'
                    }`}
                  >
                    {challengeSolved
                      ? `Flag accepted. ${chal.explanation}`
                      : 'Answer did not match expected indicator. Check the hint or raw log output above.'}
                  </p>
                )}
              </div>
            );
          })()}
        </section>

        {/* Bottom Prev / Mark Complete & Next Bar */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#263348] pt-6">
          {prevSection ? (
            <button
              type="button"
              data-testid="lesson-prev-btn"
              onClick={() => openCurriculumSection(prevSection.id)}
              className="inline-flex items-center gap-2 rounded-md border border-[#263348] bg-[#1A2332] px-4 py-2.5 text-xs font-medium text-[#CAD2E2] transition-colors hover:border-[#3A4D6B] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>
                {prevSection.code} {prevSection.title}
              </span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex flex-col items-end gap-1.5">
            <button
              type="button"
              data-testid="lesson-complete-next-btn"
              disabled={!challengeSolved && !isSectionDone}
              onClick={() =>
                markSectionCompleteAndAdvance(section.id, nextSection?.id)
              }
              className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-xs font-semibold transition-colors ${
                challengeSolved || isSectionDone
                  ? 'bg-[#9FEF00] text-[#0F172A] hover:bg-[#B2F52C]'
                  : 'cursor-not-allowed border border-[#263348] bg-[#1A2332] text-[#6E7F9B]'
              }`}
            >
              <span>
                {nextSection
                  ? `${isSectionDone ? 'Next' : 'Mark Complete & Next'}: ${nextSection.code}`
                  : 'Finish Curriculum & Unlock Assessments'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            {!challengeSolved && !isSectionDone && (
              <span
                data-testid="lesson-gate-hint"
                className="font-mono text-[11px] text-[#6E7F9B]"
              >
                Solve the section check above to mark complete &amp; continue
              </span>
            )}
          </div>
        </footer>
      </article>

      {/* Optional Compact Right-Hand "On this page" Anchor Rail on Wide Desktop */}
      {anchors.length > 0 && (
        <aside
          aria-label="On this page"
          className="sticky top-24 hidden w-52 shrink-0 2xl:block"
        >
          <div className="border-l border-[#263348] pl-4">
            <div className="font-mono text-[11px] font-semibold text-[#6E7F9B]">
              ON THIS PAGE
            </div>
            <ul className="mt-2.5 space-y-2 text-xs text-[#A4B1CD]">
              {anchors.map((a) => (
                <li key={a.id}>
                  <a
                    href={`#${a.id}`}
                    className="block leading-snug transition-colors hover:text-[#9FEF00]"
                  >
                    {a.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#section-challenge"
                  className="block font-medium text-[#9FEF00]"
                >
                  Section Check
                </a>
              </li>
            </ul>
          </div>
        </aside>
      )}
    </div>
  );
};

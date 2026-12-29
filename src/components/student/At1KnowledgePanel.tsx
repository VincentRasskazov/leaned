import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { AT1_QUESTIONS } from '../../data/assessments/at1Questions';

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export const At1KnowledgePanel: React.FC = () => {
  const { state, updateAt1Answer, setAssessmentTab } = useAppState();
  const answers = state.studentWorkspace.at1Answers;
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  const completedCount = AT1_QUESTIONS.filter(
    (q) => countWords(answers[q.id] ?? '') >= 20,
  ).length;

  return (
    <div
      data-testid="at1-panel"
      className="mx-auto max-w-[880px] px-5 py-8 sm:px-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#263348] pb-5">
        <div>
          <div className="font-mono text-xs text-[#9FEF00]">
            ASSESSMENT TASK 1 · WRITTEN KNOWLEDGE PORTFOLIO
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#F1F5F9]">
            10 Scenario &amp; Technical Knowledge Questions
          </h2>
          <p className="mt-1 text-sm text-[#A4B1CD]">
            Respond in your own words referencing Portside Freight Systems
            operations. Drafts save automatically in your browser.
          </p>
        </div>
        <span className="font-mono text-xs text-[#CAD2E2]">
          {completedCount} / {AT1_QUESTIONS.length} drafted
        </span>
      </div>

      <div className="mt-6 space-y-6">
        {AT1_QUESTIONS.map((q) => {
          const val = answers[q.id] ?? '';
          const words = countWords(val);
          const hintOpen = Boolean(openHints[q.id]);

          return (
            <div
              key={q.id}
              className="rounded-lg border border-[#263348] bg-[#1A2332] p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor={q.id}
                  className="text-sm font-semibold text-[#F1F5F9]"
                >
                  Q{q.number}. {q.title}
                </label>
                <span className="font-mono text-[11px] text-[#6E7F9B]">
                  {q.mapping} · Guide: {q.minWords}+ words
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#A4B1CD]">
                {q.scenarioPrompt}
              </p>

              <textarea
                id={q.id}
                data-testid={`input-${q.id}`}
                rows={4}
                value={val}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text');
                  if (pasted.length > 0) {
                    updateAt1Answer(q.id, val, {
                      pastedChars: pasted.length,
                    });
                  }
                }}
                onChange={(e) => {
                  const next = e.target.value;
                  const delta = Math.max(0, next.length - val.length);
                  updateAt1Answer(q.id, next, {
                    typedDelta: delta <= 25 ? delta : 0,
                  });
                }}
                placeholder="Write your technical analysis here..."
                className="mt-3.5 w-full rounded-md border border-[#263348] bg-[#111927] p-3.5 text-sm leading-relaxed text-[#F1F5F9] placeholder-[#6E7F9B] focus:border-[#9FEF00] focus:outline-none"
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setOpenHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1 text-[#38BDF8] hover:text-white"
                >
                  <span>Assessor rubric scope</span>
                  {hintOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </button>

                <span
                  className={`font-mono text-[11px] ${
                    words >= q.minWords
                      ? 'text-[#9FEF00]'
                      : words >= 20
                        ? 'text-[#CAD2E2]'
                        : 'text-[#6E7F9B]'
                  }`}
                >
                  {words} words
                </span>
              </div>

              {hintOpen && (
                <p className="mt-2 rounded border border-[#263348] bg-[#141D2B] px-3 py-2 text-xs leading-relaxed text-[#A4B1CD]">
                  Scope check: {q.rubricHint}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-start border-t border-[#263348] pt-6">
        <button
          type="button"
          data-testid="at1-next-btn"
          onClick={() => setAssessmentTab('at2')}
          className="inline-flex items-center gap-2 rounded-md bg-[#9FEF00] px-5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#B2F52C]"
        >
          <span>Continue to AT2: SIEM Workbench</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};

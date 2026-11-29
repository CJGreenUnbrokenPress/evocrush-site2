/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { TRICKY_PAIRS, VOCAB_ITEMS } from "../data/vocabData";
import { sfxCorrect, sfxWrong } from "../utils/soundEngine";
import { CandyIcon } from "./CandyIcon";

export const TrickyPairsView: React.FC = () => {
  const [activeSetIdx, setActiveSetIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});

  const currentSet = TRICKY_PAIRS[activeSetIdx];
  const termsInSet = currentSet.termIds.map((id) => VOCAB_ITEMS[id]);

  const handleChoose = (promptIdx: number, chosenId: number, rightId: number) => {
    const key = `${currentSet.id}_${promptIdx}`;
    setSelectedAnswers((prev) => ({ ...prev, [key]: chosenId }));
    if (chosenId === rightId) {
      sfxCorrect();
    } else {
      sfxWrong();
    }
  };

  const resetCurrentSet = () => {
    const next = { ...selectedAnswers };
    currentSet.sortingPrompts.forEach((_, i) => {
      delete next[`${currentSet.id}_${i}`];
    });
    setSelectedAnswers(next);
  };

  return (
    <section className="w-full max-w-5xl mx-auto py-4 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Mr. Green&apos;s Tricky Pairs Lab
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            8th-grade science tests love to mix up closely related terms! Compare
            each group side-by-side, then test your instincts on the quick
            checkup scenarios below.
          </p>
        </div>

        <button
          type="button"
          onClick={resetCurrentSet}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#131B33] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
          Reset Answers
        </button>
      </div>

      {/* Pair Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {TRICKY_PAIRS.map((pair, idx) => (
          <button
            key={pair.id}
            type="button"
            onClick={() => setActiveSetIdx(idx)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
              activeSetIdx === idx
                ? "bg-amber-400 text-slate-950 border-amber-400"
                : "bg-[#131B33] text-slate-300 border-slate-700/80 hover:border-slate-500 hover:text-white"
            }`}
          >
            {pair.title}
          </button>
        ))}
      </div>

      {/* Side-by-Side Comparison Stage */}
      <div className="rounded-2xl bg-[#131B33] border border-slate-800 p-6 flex flex-col gap-5">
        <div>
          <h2 className="text-xl font-bold text-white">{currentSet.title}</h2>
          <p className="text-sm text-amber-200/95 mt-0.5 font-medium">
            {currentSet.subtitle}
          </p>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {currentSet.keyTakeaway}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 ${
            termsInSet.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"
          } gap-4 pt-2 border-t border-slate-800`}
        >
          {termsInSet.map((term) => (
            <div
              key={term.id}
              className="rounded-xl bg-[#0B1021]/85 border border-slate-800 p-4 flex flex-col gap-2.5"
            >
              <div className="flex items-center gap-3">
                <CandyIcon vocabId={term.id} size={44} />
                <div>
                  <h3 className="text-base font-bold text-white">{term.word}</h3>
                  <p className="text-xs text-slate-400">{term.phonics}</p>
                </div>
              </div>
              <p className="text-sm text-slate-200 leading-snug">
                {term.definition}
              </p>
              <p className="text-xs text-emerald-300 leading-relaxed mt-auto pt-2 border-t border-slate-800/80">
                <strong className="text-emerald-200">Example:</strong>{" "}
                {term.example}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Quick-Sort Scenarios */}
      <div className="flex flex-col gap-3">
        <h3 className="text-base font-bold text-white">
          Spot the Difference: Which term fits each real-world clue?
        </h3>

        {currentSet.sortingPrompts.map((sp, idx) => {
          const key = `${currentSet.id}_${idx}`;
          const pickedId = selectedAnswers[key];
          const isAnswered = pickedId !== undefined;
          const isRight = pickedId === sp.answerId;

          return (
            <div
              key={key}
              className="rounded-2xl bg-[#131B33] border border-slate-800 p-5 flex flex-col gap-3.5"
            >
              <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
                <span className="font-mono text-amber-300 font-bold mr-2">
                  {idx + 1}.
                </span>
                {sp.prompt}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                {termsInSet.map((t) => {
                  const isThisPicked = pickedId === t.id;
                  const isCorrectOption = t.id === sp.answerId;

                  let btnStyle =
                    "bg-slate-800/90 hover:bg-slate-700 border-slate-600/80 text-slate-100";
                  if (isAnswered) {
                    if (isCorrectOption) {
                      btnStyle =
                        "bg-emerald-500/20 border-emerald-400 text-emerald-200";
                    } else if (isThisPicked && !isCorrectOption) {
                      btnStyle = "bg-rose-500/20 border-rose-400 text-rose-200";
                    } else {
                      btnStyle =
                        "bg-slate-900/60 border-slate-800 text-slate-400 opacity-70";
                    }
                  }

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleChoose(idx, t.id, sp.answerId)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${btnStyle}`}
                    >
                      <CandyIcon vocabId={t.id} size={22} />
                      {t.word}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`flex items-start gap-2 text-xs sm:text-sm pt-2 border-t border-slate-800 ${
                    isRight ? "text-emerald-300" : "text-amber-200"
                  }`}
                >
                  {isRight ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  )}
                  <span>
                    <strong>
                      {isRight
                        ? "Spot on!"
                        : `Good try — the match is ${
                            VOCAB_ITEMS[sp.answerId].word
                          }:`}
                    </strong>{" "}
                    {sp.explanation}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

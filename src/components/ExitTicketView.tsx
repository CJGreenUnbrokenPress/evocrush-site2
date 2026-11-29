/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useState } from "react";
import { Check, Copy, Printer, RotateCcw } from "lucide-react";
import { VOCAB_ITEMS } from "../data/vocabData";
import { TermStats } from "../types/game";
import { CandyIcon } from "./CandyIcon";

interface ExitTicketViewProps {
  bestScore: number;
  currentScore: number;
  highestLevel: number;
  termStats: TermStats[];
  onResetProgress: () => void;
  onShowToast: (msg: string) => void;
}

export const ExitTicketView: React.FC<ExitTicketViewProps> = ({
  bestScore,
  currentScore,
  highestLevel,
  termStats,
  onResetProgress,
  onShowToast,
}) => {
  const [studentName, setStudentName] = useState("");
  const [classPeriod, setClassPeriod] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalAttempts = termStats.reduce((acc, s) => acc + s.attempts, 0);
  const totalCorrect = termStats.reduce((acc, s) => acc + s.correct, 0);
  const accuracyPct =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const masteredCount = termStats.filter((s) => s.mastered).length;

  const wordsToReview = VOCAB_ITEMS.filter(
    (v) => !termStats[v.id]?.mastered
  ).map((v) => v.word);

  const handleCopySummary = async () => {
    const lines = [
      `MR. GREEN'S EVO CRUSH — 8TH GRADE SCIENCE EXIT TICKET`,
      `Student: ${studentName.trim() || "Not Entered"} | Period: ${
        classPeriod.trim() || "Not Entered"
      }`,
      `Date: ${new Date().toLocaleDateString()}`,
      `Best Score: ${bestScore.toLocaleString()} pts | Current Session: ${currentScore.toLocaleString()} pts | Highest Level: ${highestLevel}`,
      `Vocabulary Mastered: ${masteredCount} / 10 Terms | Quiz Accuracy: ${accuracyPct}% (${totalCorrect}/${totalAttempts})`,
      `Mastered Words: ${
        VOCAB_ITEMS.filter((v) => termStats[v.id]?.mastered)
          .map((v) => v.word)
          .join(", ") || "None yet"
      }`,
      `Words Still Practicing: ${
        wordsToReview.length > 0 ? wordsToReview.join(", ") : "All 10 Mastered!"
      }`,
      `© CJ Green and Unbroken Press LLC`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      onShowToast("Exit Ticket copied! Ready to paste into Google Classroom.");
      setTimeout(() => setCopied(false), 2400);
    } catch {
      onShowToast("Could not copy automatically—use Print / Save PDF instead.");
    }
  };

  return (
    <section className="w-full max-w-4xl mx-auto py-4 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Student Mastery &amp; Exit Ticket
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track your progress across all 10 Evolution &amp; Genetics terms and
            copy your summary for Mr. Green&apos;s class.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? "Copied Summary" : "Copy for Classroom"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#131B33] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4 text-cyan-300" />
            Print
          </button>
        </div>
      </div>

      {/* Student Info Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#131B33] border border-slate-800 p-5">
        <div>
          <label
            htmlFor="student-name-input"
            className="block text-xs font-semibold text-slate-300 mb-1.5"
          >
            Student Name
          </label>
          <input
            id="student-name-input"
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g., Jordan M."
            className="w-full rounded-xl bg-[#0B1021] border border-slate-700 focus:border-amber-400 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="class-period-input"
            className="block text-xs font-semibold text-slate-300 mb-1.5"
          >
            Science Class Period
          </label>
          <input
            id="class-period-input"
            type="text"
            value={classPeriod}
            onChange={(e) => setClassPeriod(e.target.value)}
            placeholder="e.g., Period 4 — Mr. Green"
            className="w-full rounded-xl bg-[#0B1021] border border-slate-700 focus:border-amber-400 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
          />
        </div>
      </div>

      {/* 4 Key Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#131B33] border border-slate-800 p-4">
          <p className="text-xs text-slate-400 font-medium">Terms Mastered</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">
            {masteredCount} / 10
          </p>
        </div>
        <div className="rounded-xl bg-[#131B33] border border-slate-800 p-4">
          <p className="text-xs text-slate-400 font-medium">Quiz Accuracy</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-cyan-300 mt-1">
            {totalAttempts > 0 ? `${accuracyPct}%` : "—"}
          </p>
        </div>
        <div className="rounded-xl bg-[#131B33] border border-slate-800 p-4">
          <p className="text-xs text-slate-400 font-medium">Best Score</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-300 mt-1">
            {bestScore.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl bg-[#131B33] border border-slate-800 p-4">
          <p className="text-xs text-slate-400 font-medium">Highest Level</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            Level {highestLevel}
          </p>
        </div>
      </div>

      {/* Term-by-Term Mastery Table */}
      <div className="rounded-2xl bg-[#131B33] border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            Term-by-Term Mastery Breakdown (3 Correct = Mastered)
          </h2>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {totalCorrect} / {totalAttempts} total correct
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {VOCAB_ITEMS.map((item) => {
            const st = termStats[item.id] || {
              vocabId: item.id,
              attempts: 0,
              correct: 0,
              streak: 0,
              mastered: false,
            };
            const stars = Math.min(3, st.streak);
            return (
              <div
                key={item.id}
                className="px-5 py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CandyIcon vocabId={item.id} size={32} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {item.word}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {item.phonics}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0 text-xs font-mono tabular-nums">
                  <span className="text-slate-300 hidden sm:inline">
                    {st.correct}/{st.attempts} correct
                  </span>
                  <span
                    className={`font-semibold ${
                      st.mastered ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {st.mastered
                      ? "★★★ Mastered"
                      : `${"★".repeat(stars)}${"☆".repeat(3 - stars)} (${stars}/3)`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Saved Progress Reset */}
      <div className="flex items-center justify-between gap-4 pt-2 text-xs text-slate-400">
        <span>
          © 2026 CJ Green and Unbroken Press LLC. All rights reserved.
        </span>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Saved Mastery
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-rose-300 font-semibold">Reset all stars?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
            >
              Yes, Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

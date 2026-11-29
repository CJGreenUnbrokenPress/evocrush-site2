/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { EarthquakeEvent } from "../types/game";
import { sfxSelect } from "../utils/soundEngine";
import { CandyIcon } from "./CandyIcon";

interface EarthquakeOverlayProps {
  earthquake: EarthquakeEvent | null;
  onComplete: () => void;
}

const TOTAL_DURATION_MS = 5000;

export const EarthquakeOverlay: React.FC<EarthquakeOverlayProps> = ({
  earthquake,
  onComplete,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const completedRef = useRef(false);
  const lastCardIdxRef = useRef(0);

  useEffect(() => {
    if (!earthquake) return;
    completedRef.current = false;
    lastCardIdxRef.current = 0;
    setElapsedMs(0);

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      setElapsedMs(Math.min(TOTAL_DURATION_MS, elapsed));

      const cardCount = earthquake.cards.length || 1;
      const msPerCard = TOTAL_DURATION_MS / cardCount;
      const currIdx = Math.min(cardCount - 1, Math.floor(elapsed / msPerCard));
      if (currIdx !== lastCardIdxRef.current) {
        lastCardIdxRef.current = currIdx;
        sfxSelect();
      }

      if (elapsed >= TOTAL_DURATION_MS) {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [earthquake, onComplete]);

  if (!earthquake) return null;

  const cardCount = earthquake.cards.length || 1;
  const msPerCard = TOTAL_DURATION_MS / cardCount;
  const activeIndex = Math.min(
    cardCount - 1,
    Math.floor(elapsedMs / msPerCard)
  );
  const activeCard = earthquake.cards[activeIndex] || earthquake.cards[0];
  const remainingSec = Math.max(0, (TOTAL_DURATION_MS - elapsedMs) / 1000);
  const progressPct = Math.max(
    0,
    ((TOTAL_DURATION_MS - elapsedMs) / TOTAL_DURATION_MS) * 100
  );

  return (
    <div
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#090D1C]/94 backdrop-blur-md p-5 overflow-hidden"
      role="status"
      aria-live="assertive"
    >
      <style>{`
        @keyframes card-roll-in {
          0% { opacity: 0; transform: translateX(48px) scale(0.95); }
          18% { opacity: 1; transform: translateX(0) scale(1); }
          85% { opacity: 1; transform: translateX(0) scale(1); }
          100% { opacity: 0.92; transform: translateX(-18px) scale(0.98); }
        }
      `}</style>

      <div className="w-full max-w-2xl flex flex-col items-center gap-5 text-center">
        {/* Seismic Header Callout */}
        <div>
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold tracking-wider text-amber-300">
            <Sparkles className="w-4 h-4" />
            <span>
              1-IN-10,000 EARTHQUAKE SHAKE-UP!
              {earthquake.isTeacherPreview ? " · PREVIEW" : ""}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
            Board Cleared · +{earthquake.bonusPoints.toLocaleString()} Bonus
            Points!
          </h2>
          <p className="text-xs sm:text-sm text-emerald-300 font-medium mt-1">
            No Quiz Needed! Enjoy this 5-second rolling Evolution flashcard
            reveal:
          </p>
        </div>

        {/* Rolling Conveyor Indicator Strip */}
        <div className="flex items-center justify-center gap-2.5">
          {earthquake.cards.map((c, idx) => {
            const isCurrent = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <div
                key={`${c.id}-${idx}`}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all ${
                  isCurrent
                    ? "bg-amber-400/20 border-amber-400 scale-105"
                    : isPast
                    ? "bg-emerald-500/15 border-emerald-500/40 opacity-75"
                    : "bg-slate-900/70 border-slate-700/70 opacity-50"
                }`}
              >
                <CandyIcon vocabId={c.id} size={24} />
                <span className="text-xs font-bold text-white hidden sm:inline whitespace-nowrap">
                  {c.word}
                </span>
              </div>
            );
          })}
        </div>

        {/* Active Rolling Flashcard Spotlight */}
        <div
          key={`${activeCard.id}-${activeIndex}`}
          className="w-full rounded-2xl bg-[#131B33] border-2 border-amber-400/80 p-6 sm:p-7 shadow-2xl text-left flex flex-col gap-3.5"
          style={{
            animation: `card-roll-in ${msPerCard}ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <CandyIcon vocabId={activeCard.id} size={68} />
              <div>
                <p className="text-xs font-semibold text-cyan-300">
                  Rolling Flashcard {activeIndex + 1} of {cardCount}
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  {activeCard.word}
                </h3>
                <p className="text-xs sm:text-sm text-amber-200/95 mt-0.5">
                  {activeCard.phonics} · {activeCard.syllables} syllable
                  {activeCard.syllables === "1" ? "" : "s"} · {activeCard.pos}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#0B1021]/90 border border-slate-800 p-4">
            <p className="text-xs font-semibold text-emerald-300 mb-1">
              Definition Reveal
            </p>
            <p className="text-base sm:text-xl font-bold text-white leading-snug">
              {activeCard.definition}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="rounded-xl bg-emerald-950/35 border border-emerald-800/50 p-3 text-emerald-200">
              <strong className="text-emerald-300">Real Example:</strong>{" "}
              {activeCard.example}
            </div>
            <div className="rounded-xl bg-amber-950/35 border border-amber-800/50 p-3 text-amber-100">
              <strong className="text-amber-300">Mr. Green&apos;s Hook:</strong>{" "}
              {activeCard.memoryHook}
            </div>
          </div>
        </div>

        {/* 5.0-Second Countdown Bar */}
        <div className="w-full max-w-md">
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 rounded-full"
              style={{
                width: `${progressPct}%`,
                transition: "width 60ms linear",
              }}
            />
          </div>
          <p className="mt-1.5 text-xs font-mono tabular-nums text-slate-300">
            Rolling 5-second flashcard bonus: {remainingSec.toFixed(1)}s
          </p>
        </div>
      </div>
    </div>
  );
};

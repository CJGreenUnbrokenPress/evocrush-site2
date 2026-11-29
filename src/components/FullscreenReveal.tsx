/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  CheckCircle2,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { RevealState } from "../types/game";
import { speakText, stopSpeech } from "../utils/soundEngine";
import { CandyIcon } from "./CandyIcon";

interface FullscreenRevealProps {
  reveal: RevealState | null;
  readAloudEnabled: boolean;
  muted: boolean;
  onToggleReadAloud: () => void;
  onWatch3DCutscene: (vocabId: number) => void;
  onComplete: () => void;
}

export const FullscreenReveal: React.FC<FullscreenRevealProps> = ({
  reveal,
  readAloudEnabled,
  muted,
  onToggleReadAloud,
  onWatch3DCutscene,
  onComplete,
}) => {
  const [remainingMs, setRemainingMs] = useState<number>(2000);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!reveal) return;
    completedRef.current = false;
    setRemainingMs(reveal.durationMs);

    if (reveal.isManual) {
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!completedRef.current) {
            completedRef.current = true;
            stopSpeech();
            onComplete();
          }
        }
      };
      window.addEventListener("keydown", handleKey);
      return () => window.removeEventListener("keydown", handleKey);
    }

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const left = Math.max(0, reveal.durationMs - elapsed);
      setRemainingMs(left);
      if (left <= 0) {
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
  }, [reveal, onComplete]);

  useEffect(() => {
    if (!reveal || !reveal.isManual || !readAloudEnabled || muted) {
      return;
    }
    speakText(
      `${reveal.vocab.word}. ${reveal.vocab.definition} Example: ${reveal.vocab.example}`
    );
    return () => stopSpeech();
  }, [reveal, readAloudEnabled, muted]);

  if (!reveal) return null;

  const isReadAloudActive = readAloudEnabled && !muted;
  const { vocab, awardedPoints, outcome, choiceCount, durationMs, isManual } =
    reveal;
  const pct = isManual ? 100 : Math.max(0, (remainingMs / durationMs) * 100);

  const bgGradient =
    outcome === "jackpot"
      ? "bg-gradient-to-b from-amber-900 via-indigo-950 to-[#090D1D]"
      : outcome === "correct"
      ? "bg-gradient-to-b from-emerald-900 via-emerald-950 to-[#061C17]"
      : "bg-gradient-to-b from-amber-950 via-[#2B1208] to-[#140804]";

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 text-center ${bgGradient}`}
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-2xl flex flex-col items-center gap-4 animate-pop-in">
        {/* Outcome Status Line */}
        <div className="inline-flex items-center gap-2 text-sm sm:text-base font-bold tracking-wide text-white">
          {outcome === "jackpot" ? (
            <>
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span className="text-amber-200">
                1-IN-20,000 EXACT ANSWER! +{awardedPoints.toLocaleString()} PTS
                (10× BONUS)
              </span>
            </>
          ) : outcome === "correct" ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
              <span className="text-emerald-200">
                CORRECT! +{awardedPoints.toLocaleString()} POINTS ({choiceCount}{" "}
                Choices)
              </span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 text-amber-300" />
              <span className="text-amber-200">
                NOT QUITE — LOCK IN THE RIGHT ANSWER (+0 PTS)
              </span>
            </>
          )}
        </div>

        {/* Hero Candy Gem */}
        <div className="drop-shadow-2xl my-1">
          <CandyIcon vocabId={vocab.id} size={108} />
        </div>

        {/* Term & Clean Unboxed Metadata */}
        <div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            {vocab.word}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base font-medium text-amber-200/95">
            <span>{vocab.phonics}</span>
            <span className="mx-2 opacity-60" aria-hidden="true">
              ·
            </span>
            <span>
              {vocab.syllables} syllable{vocab.syllables === "1" ? "" : "s"}
            </span>
            <span className="mx-2 opacity-60" aria-hidden="true">
              ·
            </span>
            <span>{vocab.pos}</span>
          </p>
        </div>

        {/* Core Definition & Memory Hook Card */}
        <div className="w-full rounded-2xl bg-black/35 border border-white/20 p-5 sm:p-6 text-center shadow-xl">
          <p className="text-xs font-semibold tracking-wider text-emerald-200/90 mb-2">
            Right Answer &amp; Definition
          </p>
          <p
            className="text-lg sm:text-2xl font-bold text-white leading-snug"
            style={{ textWrap: "balance" }}
          >
            {vocab.definition}
          </p>
          <p className="mt-3 text-sm sm:text-base text-slate-200 italic">
            Example: {vocab.example}
          </p>
          <p className="mt-2 text-xs sm:text-sm text-amber-200/95 font-medium">
            Mr. Green&apos;s Tip: {vocab.memoryHook}
          </p>
        </div>

        {/* Timer Progress OR Manual Continue Controls */}
        {isManual ? (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <button
              type="button"
              onClick={onToggleReadAloud}
              aria-pressed={isReadAloudActive}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm transition-all cursor-pointer whitespace-nowrap ${
                isReadAloudActive
                  ? "bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_16px_rgba(251,191,36,0.45)]"
                  : "bg-black/45 hover:bg-black/60 text-slate-300 border border-white/15 font-medium opacity-65 hover:opacity-95"
              }`}
            >
              {isReadAloudActive ? (
                <>
                  <Volume2 className="w-4 h-4 text-slate-950" />
                  Read Aloud: On
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  Read Aloud: Off
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!completedRef.current) {
                  completedRef.current = true;
                  stopSpeech();
                  onWatch3DCutscene(vocab.id);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-300/60 text-cyan-100 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Box className="w-4 h-4 text-cyan-300" />
              Watch 3D Cutscene
            </button>
            <button
              type="button"
              onClick={() => {
                if (!completedRef.current) {
                  completedRef.current = true;
                  stopSpeech();
                  onComplete();
                }
              }}
              className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Continue Playing
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md mt-1 flex flex-col items-center gap-2.5">
            <div className="w-full">
              <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-amber-300 rounded-full"
                  style={{
                    width: `${pct}%`,
                    transition: "width 60ms linear",
                  }}
                />
              </div>
              <p className="mt-1.5 text-xs font-mono tabular-nums text-white/85">
                Full-screen study pause: {(remainingMs / 1000).toFixed(1)}s
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!completedRef.current) {
                  completedRef.current = true;
                  stopSpeech();
                  onWatch3DCutscene(vocab.id);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-300/60 text-cyan-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Box className="w-3.5 h-3.5 text-cyan-300" />
              Watch 3D Cutscene for {vocab.word}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

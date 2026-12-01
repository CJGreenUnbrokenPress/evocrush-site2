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
      ? "bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.45)_0%,_rgba(30,27,75,0.96)_45%,_rgba(7,11,24,0.99)_100%)]"
      : outcome === "correct"
      ? "bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.42)_0%,_rgba(6,55,44,0.95)_48%,_rgba(5,18,16,0.99)_100%)]"
      : "bg-[radial-gradient(ellipse_at_top,_rgba(217,119,6,0.34)_0%,_rgba(48,20,8,0.96)_48%,_rgba(16,8,5,0.99)_100%)]";

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 text-center backdrop-blur-md ${bgGradient}`}
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-2xl flex flex-col items-center gap-4 animate-pop-in">
        {/* Outcome Status Line */}
        <div className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold tracking-wide text-white">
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

        {/* Hero Candy Gem with Bioluminescent Halo */}
        <div className="p-3 rounded-3xl bg-white/5 border border-white/15 shadow-[0_0_48px_rgba(255,255,255,0.16)] animate-float-gentle my-1">
          <CandyIcon vocabId={vocab.id} size={108} />
        </div>

        {/* Term & Clean Unboxed Metadata */}
        <div>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
            {vocab.word}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base font-medium text-amber-200/95">
            <span className="font-mono">{vocab.phonics}</span>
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
        <div className="w-full rounded-3xl bg-black/40 border border-white/20 p-5 sm:p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md">
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-200/90 mb-2">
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
          <p className="mt-2 text-xs sm:text-sm text-amber-200/95 font-semibold">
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
              className={`evo-btn-tactile inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl text-sm cursor-pointer whitespace-nowrap ${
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
              className="evo-btn-tactile inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-300/60 text-cyan-100 text-sm font-bold cursor-pointer whitespace-nowrap"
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
              className="evo-btn-amber evo-cta-sheen min-h-[44px] px-6 py-2.5 rounded-xl text-slate-950 text-sm font-extrabold cursor-pointer whitespace-nowrap"
            >
              Continue Playing
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md mt-1 flex flex-col items-center gap-2.5">
            <div className="w-full">
              <div className="w-full h-3 rounded-full bg-white/15 border border-white/15 overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-emerald-300 via-amber-300 to-amber-400 rounded-full shadow-[0_0_12px_rgba(251,191,36,0.65)]"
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
              className="evo-btn-tactile inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-300/60 text-cyan-100 text-xs font-bold cursor-pointer whitespace-nowrap"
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

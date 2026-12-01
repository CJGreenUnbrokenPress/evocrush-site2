/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useState } from "react";
import { Box, RotateCw, Volume2, VolumeX } from "lucide-react";
import { VOCAB_ITEMS } from "../data/vocabData";
import { TermStats } from "../types/game";
import { speakText } from "../utils/soundEngine";
import { CandyIcon } from "./CandyIcon";
import { LabCrystalStars } from "./LabCrystalStars";
import { TrickyPairsView } from "./TrickyPairsView";

interface FieldGuideViewProps {
  termStats: TermStats[];
  readAloudEnabled: boolean;
  muted: boolean;
  onToggleReadAloud: () => void;
  onOpen3DCutscene: (vocabId: number) => void;
  onShowToast: (msg: string) => void;
}

export const FieldGuideView: React.FC<FieldGuideViewProps> = ({
  termStats,
  readAloudEnabled,
  muted,
  onToggleReadAloud,
  onOpen3DCutscene,
  onShowToast,
}) => {
  const [viewStyle, setViewStyle] = useState<"GUIDE" | "FLASHCARDS" | "PAIRS">(
    "GUIDE"
  );
  const [filterMode, setFilterMode] = useState<"ALL" | "NEEDS_PRACTICE">("ALL");
  const [flippedIds, setFlippedIds] = useState<Record<number, boolean>>({});

  const isReadAloudActive = readAloudEnabled && !muted;

  const filteredItems = VOCAB_ITEMS.filter((item) => {
    if (filterMode === "ALL") return true;
    const st = termStats[item.id];
    return !st || !st.mastered;
  });

  const toggleFlip = (id: number) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSpeak = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!readAloudEnabled) {
      onShowToast(
        "Read Aloud is turned Off — switch 'Read Aloud: On' at the top to listen."
      );
      return;
    }
    const ok = speakText(text);
    if (!ok) {
      onShowToast("Sound is muted or speech synthesis is unavailable.");
    }
  };

  return (
    <section className="w-full max-w-6xl mx-auto py-4 flex flex-col gap-6">
      {/* Header & Interactive Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Evolution &amp; Genetics Study Deck
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Every gem on Mr. Green&apos;s game board represents one of these 10
            essential 8th-grade vocabulary terms. Listen to the pronunciation,
            compare examples vs. non-examples, or test yourself with flashcards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Bright / Dim Read Aloud Toggle */}
          <button
            type="button"
            onClick={onToggleReadAloud}
            aria-pressed={isReadAloudActive}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
              isReadAloudActive
                ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 font-bold shadow-[0_0_16px_rgba(251,191,36,0.45)]"
                : "bg-slate-900/80 hover:bg-slate-800/85 text-slate-400 hover:text-slate-200 border border-slate-700/60 font-medium opacity-60 hover:opacity-90"
            }`}
          >
            {isReadAloudActive ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-slate-950" />
                Read Aloud: On
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                Read Aloud: Off
              </>
            )}
          </button>
          {/* Segmented View Toggle */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#131B33] border border-slate-700/80">
            <button
              type="button"
              onClick={() => setViewStyle("GUIDE")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewStyle === "GUIDE"
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Full Field Guide
            </button>
            <button
              type="button"
              onClick={() => setViewStyle("FLASHCARDS")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewStyle === "FLASHCARDS"
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Flip Flashcards
            </button>
            <button
              type="button"
              onClick={() => setViewStyle("PAIRS")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewStyle === "PAIRS"
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Tricky Pairs
            </button>
          </div>

          {/* Segmented Filter Toggle */}
          {viewStyle !== "PAIRS" && (
            <div className="inline-flex items-center p-1 rounded-lg bg-[#131B33] border border-slate-700/80">
            <button
              type="button"
              onClick={() => setFilterMode("ALL")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === "ALL"
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              All 10 Terms
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("NEEDS_PRACTICE")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === "NEEDS_PRACTICE"
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Needs Practice
            </button>
          </div>
          )}
        </div>
      </div>

      {viewStyle === "PAIRS" ? (
        <TrickyPairsView />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-[#131B33] border border-slate-800 p-10 text-center">
          <h2 className="text-xl font-bold text-emerald-300">
            All 10 Vocabulary Terms Mastered!
          </h2>
          <p className="text-sm text-slate-300 mt-2">
            You have earned 3/3 mastery stars on every single word. Switch back
            to &ldquo;All 10 Terms&rdquo; anytime for a quick review.
          </p>
        </div>
      ) : viewStyle === "GUIDE" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const st = termStats[item.id];
            const stars = Math.min(3, st?.streak || 0);
            return (
              <article
                key={item.id}
                className="rounded-2xl bg-[#131B33] border border-slate-800 p-5 flex flex-col gap-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CandyIcon vocabId={item.id} size={56} />
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-white leading-tight">
                        {item.id + 1}. {item.word}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-amber-200/90 mt-0.5">
                        <span>{item.phonics}</span>
                        <span className="opacity-60" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.syllables} syl</span>
                        <span className="opacity-60" aria-hidden="true">
                          ·
                        </span>
                        <LabCrystalStars
                          filled={stars}
                          mastered={Boolean(st?.mastered)}
                          size="sm"
                          showMasteredLabel={true}
                          showCountSuffix={true}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpen3DCutscene(item.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      aria-label={`Watch 3D cutscene for ${item.word}`}
                    >
                      <Box className="w-3.5 h-3.5 text-cyan-300" />
                      3D Cue
                    </button>
                    <button
                      type="button"
                      onClick={(e) =>
                        handleSpeak(
                          `${item.word}. ${item.definition} For example: ${item.example}`,
                          e
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      aria-label={`Read ${item.word} aloud`}
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                      Listen
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-100 leading-relaxed font-medium">
                  {item.definition}
                </p>

                <div className="pt-3 border-t border-slate-800/90 flex flex-col gap-2 text-xs leading-relaxed">
                  <p className="text-emerald-300">
                    <span className="font-bold text-emerald-200">
                      Real Example:{" "}
                    </span>
                    {item.example}
                  </p>
                  <p className="text-rose-300">
                    <span className="font-bold text-rose-200">
                      Non-Example Trap:{" "}
                    </span>
                    {item.nonExample}
                  </p>
                  <p className="text-amber-200/95">
                    <span className="font-bold text-amber-300">
                      Mr. Green&apos;s Memory Hook:{" "}
                    </span>
                    {item.memoryHook}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isFlipped = !!flippedIds[item.id];
            return (
              <div
                key={item.id}
                onClick={() => toggleFlip(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleFlip(item.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className="rounded-2xl bg-[#131B33] hover:bg-[#17213E] border border-slate-700/80 hover:border-amber-400/60 p-6 min-h-[260px] flex flex-col justify-between transition-colors cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                {!isFlipped ? (
                  <>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Card {item.id + 1} of 10</span>
                      <button
                        type="button"
                        onClick={(e) => handleSpeak(item.word, e)}
                        className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Pronounce
                      </button>
                    </div>

                    <div className="my-4 flex flex-col items-center text-center gap-3">
                      <CandyIcon vocabId={item.id} size={72} />
                      <h2 className="text-2xl font-bold text-white">
                        {item.word}
                      </h2>
                      <p className="text-xs text-amber-200/90">
                        {item.phonics} · {item.syllables} syllable
                        {item.syllables === "1" ? "" : "s"}
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 text-xs text-cyan-300 font-medium">
                      <RotateCw className="w-3.5 h-3.5" />
                      Click card to reveal definition
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs text-amber-300 font-semibold">
                      <span>{item.word}</span>
                      <button
                        type="button"
                        onClick={(e) =>
                          handleSpeak(
                            `${item.definition} Example: ${item.example}`,
                            e
                          )
                        }
                        className="inline-flex items-center gap-1 hover:text-amber-200 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Read
                      </button>
                    </div>

                    <div className="my-3 flex flex-col gap-2.5 text-left">
                      <p className="text-sm font-semibold text-white leading-snug">
                        {item.definition}
                      </p>
                      <p className="text-xs text-emerald-300 leading-relaxed">
                        <strong className="text-emerald-200">Example:</strong>{" "}
                        {item.example}
                      </p>
                      <p className="text-xs text-amber-200/90 leading-relaxed">
                        <strong>Tip:</strong> {item.memoryHook}
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      Click to flip back
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

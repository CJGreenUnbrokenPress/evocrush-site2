/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect } from "react";
import { RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { CHOICE_BASE_POINTS } from "../data/vocabData";
import { ActiveQuiz } from "../types/game";
import { speakText, stopSpeech } from "../utils/soundEngine";
import { CandyIcon } from "./CandyIcon";
import { LabCrystalStar } from "./LabCrystalStars";

interface QuizModalProps {
  quiz: ActiveQuiz | null;
  readAloudEnabled: boolean;
  muted: boolean;
  onToggleReadAloud: () => void;
  onSelectRiskCount: (choiceCount: number) => void;
  onSelectAnswer: (choiceIndex: number) => void;
  onShowToast: (msg: string) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  quiz,
  readAloudEnabled,
  muted,
  onToggleReadAloud,
  onSelectRiskCount,
  onSelectAnswer,
  onShowToast,
}) => {
  const buildSpeechScript = useCallback((q: ActiveQuiz): string => {
    if (q.awaitingRiskChoice) {
      return `${q.vocab.word}. Pronunciation: ${q.vocab.phonics}. How confident are you in defining ${q.vocab.word}? Pick 2, 3, 4, or 5 choices to set your point reward.`;
    }
    if (q.isJackpot) {
      return `Golden DNA Jackpot! ${q.vocab.word}. ${q.vocab.definition}`;
    }
    return `${q.vocab.word}. ${q.headline} ${
      q.subclue ? `${q.subclue} ` : ""
    }${q.choices.map((c, idx) => `Choice ${idx + 1}: ${c.label}`).join(". ")}`;
  }, []);

  useEffect(() => {
    if (!quiz) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (quiz.awaitingRiskChoice) {
        if (e.key >= "2" && e.key <= "5") {
          e.preventDefault();
          onSelectRiskCount(parseInt(e.key, 10));
        }
        return;
      }
      if (e.key >= "1" && e.key <= "5") {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < quiz.choices.length) {
          e.preventDefault();
          onSelectAnswer(idx);
        }
      } else if (e.key === "Enter" && quiz.isJackpot) {
        e.preventDefault();
        onSelectAnswer(0);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [quiz, onSelectRiskCount, onSelectAnswer]);

  // Automatically read aloud when Read Aloud is ON (bright), and silence when closed or turned OFF (dim)
  useEffect(() => {
    if (!quiz || !readAloudEnabled || muted) {
      stopSpeech();
      return;
    }
    speakText(buildSpeechScript(quiz));
    return () => {
      stopSpeech();
    };
  }, [quiz, readAloudEnabled, muted, buildSpeechScript]);

  if (!quiz) return null;

  const isReadAloudActive = readAloudEnabled && !muted;

  const handleReplaySpeech = () => {
    const ok = speakText(buildSpeechScript(quiz));
    if (!ok) {
      onShowToast("Speech synthesis is unavailable in this browser.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060916]/85 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-headline"
    >
      <div
        className={`w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-7 animate-pop-in border ${
          quiz.isJackpot
            ? "bg-gradient-to-br from-amber-950/95 via-indigo-950 to-[#0B1228] border-amber-400 shadow-[0_24px_65px_rgba(245,158,11,0.35),inset_0_1px_0_rgba(254,243,199,0.45)]"
            : "evo-panel border-cyan-400/25 shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
        }`}
      >
        {/* Top Action & Stakes Row */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="text-xs font-extrabold tracking-wide text-amber-300 font-mono tabular-nums">
            {quiz.awaitingRiskChoice ? (
              <span>
                CHOOSE YOUR STAKES
                {quiz.matchLengthMult > 1
                  ? ` · ${quiz.totalMatchedTiles}-TILE ${quiz.matchLengthMult}× COMBO`
                  : ""}
              </span>
            ) : quiz.isJackpot ? (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <Zap className="w-3.5 h-3.5" />
                1-IN-20,000 JACKPOT · 10× POINTS (+
                {quiz.finalPointsIfCorrect.toLocaleString()} PTS)
                {quiz.isTeacherPreview ? " · PREVIEW" : ""}
              </span>
            ) : (
              <span>
                {quiz.choiceCount} CHOICES · WORTH +
                {quiz.normalPoints.toLocaleString()} PTS
                {quiz.matchLengthMult > 1
                  ? ` · ${quiz.totalMatchedTiles}-TILE ${quiz.matchLengthMult}×`
                  : ""}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isReadAloudActive && (
              <button
                type="button"
                onClick={handleReplaySpeech}
                title="Replay audio"
                aria-label="Replay question audio"
                className="evo-btn-tactile inline-flex items-center justify-center min-h-[38px] min-w-[38px] p-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-300 border border-slate-600/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleReadAloud}
              aria-pressed={isReadAloudActive}
              className={`evo-btn-tactile inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isReadAloudActive
                  ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 font-bold shadow-[0_0_18px_rgba(251,191,36,0.45)]"
                  : "bg-slate-900/80 hover:bg-slate-800/85 text-slate-400 hover:text-slate-200 border border-slate-700/60 font-medium opacity-65 hover:opacity-95"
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
          </div>
        </div>

        {/* Large Vocabulary Term Heading with Specimen Pedestal Glow */}
        <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-700/70">
          <div className="shrink-0 p-2 rounded-2xl bg-[#091124]/90 border border-cyan-400/25 shadow-[0_0_24px_rgba(56,189,248,0.2)] animate-float-gentle">
            <CandyIcon vocabId={quiz.vocab.id} size={76} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-cyan-300">
              {quiz.awaitingRiskChoice
                ? `Matched ${quiz.totalMatchedTiles} ${quiz.vocab.iconDesc} Tiles`
                : quiz.kicker}
            </p>
            <h2
              id="quiz-modal-headline"
              className="font-display text-3xl sm:text-4xl md:text-[2.5rem] font-black tracking-tight text-white leading-tight mt-0.5"
              style={{ textWrap: "balance" }}
            >
              {quiz.vocab.word}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-xs sm:text-sm text-slate-300">
              <span className="font-mono text-amber-300 font-semibold">
                {quiz.vocab.phonics}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span>
                {quiz.vocab.syllables}{" "}
                {quiz.vocab.syllables === "1" ? "syllable" : "syllables"}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span>{quiz.vocab.pos}</span>
            </div>
          </div>
        </div>

        {/* Question Prompt */}
        <div className="mb-4">
          <p
            className="text-base sm:text-lg font-bold text-slate-100 leading-snug"
            style={{ textWrap: "balance" }}
          >
            {quiz.awaitingRiskChoice
              ? `How confident are you in defining "${quiz.vocab.word}"?`
              : quiz.headline}
          </p>
          {quiz.awaitingRiskChoice ? (
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              Pick how many answer choices you want to face. More choices give
              bigger points!
            </p>
          ) : (
            quiz.subclue && (
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                {quiz.subclue}
              </p>
            )
          )}
        </div>

        {/* Either Risk Selector OR Multiple Choice Options */}
        {quiz.awaitingRiskChoice ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[2, 3, 4, 5].map((count) => {
              const pts = Math.round(
                CHOICE_BASE_POINTS[count] * quiz.matchLengthMult
              );
              const desc =
                count === 2
                  ? "Warm-Up (50/50)"
                  : count === 3
                  ? "Standard Lab"
                  : count === 4
                  ? "Honors Challenge"
                  : "Max Mastery";
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onSelectRiskCount(count)}
                  className="evo-btn-tactile flex items-center justify-between gap-3 min-h-[68px] p-4 rounded-2xl bg-[#162241]/90 hover:bg-[#1E2E57] border border-slate-600/80 hover:border-amber-400/90 text-left shadow-md hover:shadow-[0_8px_24px_rgba(251,191,36,0.18)] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <div>
                    <div className="text-sm font-extrabold text-white whitespace-nowrap">
                      {count} Choices
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">{desc}</div>
                  </div>
                  <div className="text-base font-extrabold font-mono tabular-nums text-amber-300 whitespace-nowrap">
                    +{pts.toLocaleString()} pts
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {quiz.choices.map((ch, idx) => (
              <button
                key={`${ch.vocabId}-${idx}`}
                type="button"
                onClick={() => onSelectAnswer(idx)}
                className={`evo-btn-tactile w-full text-left rounded-2xl min-h-[52px] px-4 py-3.5 flex items-start gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  quiz.isJackpot
                    ? "evo-cta-sheen bg-amber-500/25 hover:bg-amber-500/35 border-2 border-amber-300 text-amber-50 font-extrabold text-base py-4 shadow-[0_0_24px_rgba(251,191,36,0.3)]"
                    : "bg-[#15213E]/90 hover:bg-[#1C2C52] border border-slate-600/80 hover:border-cyan-400/90 text-slate-100 text-sm sm:text-[15px] font-medium leading-snug shadow-sm hover:shadow-[0_6px_20px_rgba(34,211,238,0.16)]"
                }`}
              >
                <span className="w-7 h-7 rounded-lg bg-[#091124] border border-slate-600/90 text-amber-300 font-mono text-xs font-extrabold inline-flex items-center justify-center shrink-0 mt-0.5">
                  {quiz.isJackpot ? <LabCrystalStar filled={true} size={16} /> : idx + 1}
                </span>
                <span className="flex-1 pt-0.5">{ch.label}</span>
              </button>
            ))}
          </div>
        )}

        <p className="mt-4 text-xs text-slate-400 text-center">
          {quiz.awaitingRiskChoice
            ? "Press keys 2–5 or click a tier to reveal your question."
            : quiz.isJackpot
            ? "1-in-20,000 exact right answer unlocked! Press Enter or click to claim."
            : `Press keys 1–${quiz.choices.length} or click your answer. Every question is followed by a full-screen definition check.`}
        </p>
      </div>
    </div>
  );
};

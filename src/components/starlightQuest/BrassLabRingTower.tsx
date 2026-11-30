/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import { BRAIN_CHAMBER_COPY } from "../../config/brainChamberConfig";
import { QuestLang } from "../../config/starlightQuestConfig";
import { brainChamberAudio } from "../../utils/brainChamberAudio";

interface BrassLabRingTowerProps {
  lang: QuestLang;
  calmLights: boolean;
  muted: boolean;
  alreadySolved: boolean;
  onSolved: () => void;
}

type PegState = [number[], number[], number[]];

function buildInitialPegs(ringCount: 3 | 5): PegState {
  // Bottom-to-top: largest number at bottom (index 0), smallest (1) on top
  const peg0: number[] = [];
  for (let size = ringCount; size >= 1; size--) {
    peg0.push(size);
  }
  return [peg0, [], []];
}

export const BrassLabRingTower: React.FC<BrassLabRingTowerProps> = ({
  lang,
  calmLights,
  muted,
  alreadySolved,
  onSolved,
}) => {
  const copy = BRAIN_CHAMBER_COPY[lang].tower;
  const [ringCount, setRingCount] = useState<3 | 5>(3);
  const [pegs, setPegs] = useState<PegState>(() => buildInitialPegs(3));
  const [selectedPeg, setSelectedPeg] = useState<number | null>(null);
  const [moves, setMoves] = useState<number>(0);
  const [illegalNotice, setIllegalNotice] = useState<boolean>(false);
  const [localSolved, setLocalSolved] = useState<boolean>(false);
  const [masterCleared, setMasterCleared] = useState<boolean>(false);

  const optimalMoves = ringCount === 3 ? 7 : 31;
  const isCleared = alreadySolved || localSolved;

  const selectedRing = useMemo(() => {
    if (selectedPeg === null) return null;
    const stack = pegs[selectedPeg];
    return stack.length > 0 ? stack[stack.length - 1] : null;
  }, [pegs, selectedPeg]);

  const resetWithCount = (nextCount: 3 | 5) => {
    setRingCount(nextCount);
    setPegs(buildInitialPegs(nextCount));
    setSelectedPeg(null);
    setMoves(0);
    setIllegalNotice(false);
    setLocalSolved(false);
    brainChamberAudio.playDialClick(muted, false);
  };

  const handlePegTap = (pegIdx: number) => {
    setIllegalNotice(false);

    // If no peg is currently selected, lift top ring from tapped peg
    if (selectedPeg === null) {
      if (pegs[pegIdx].length === 0) return;
      const top = pegs[pegIdx][pegs[pegIdx].length - 1];
      setSelectedPeg(pegIdx);
      brainChamberAudio.playRingLift(muted, top);
      return;
    }

    // Tapping same peg puts ring gently back down
    if (selectedPeg === pegIdx) {
      const top = pegs[pegIdx][pegs[pegIdx].length - 1];
      setSelectedPeg(null);
      if (top) brainChamberAudio.playRingDrop(muted, top);
      return;
    }

    // Attempt transfer from selectedPeg -> pegIdx
    const sourceStack = pegs[selectedPeg];
    const targetStack = pegs[pegIdx];
    const movingRing = sourceStack[sourceStack.length - 1];
    const targetTop =
      targetStack.length > 0 ? targetStack[targetStack.length - 1] : null;

    if (targetTop !== null && movingRing > targetTop) {
      setIllegalNotice(true);
      brainChamberAudio.playRingInvalid(muted);
      return;
    }

    const nextPegs: PegState = [
      [...pegs[0]],
      [...pegs[1]],
      [...pegs[2]],
    ];
    nextPegs[selectedPeg].pop();
    nextPegs[pegIdx].push(movingRing);

    const nextMoves = moves + 1;
    setPegs(nextPegs);
    setSelectedPeg(null);
    setMoves(nextMoves);

    // Check victory: all rings cleanly stacked on Peg C (index 2)
    if (nextPegs[2].length === ringCount) {
      setLocalSolved(true);
      if (ringCount === 5) {
        setMasterCleared(true);
      }
      brainChamberAudio.playTowerUnlock(muted);
      onSolved();
    } else {
      brainChamberAudio.playRingDrop(muted, movingRing);
    }
  };

  return (
    <div className="rounded-2xl bg-[#0D162C] border border-cyan-500/35 p-4 sm:p-5 flex flex-col gap-4 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            {copy.beatLabel}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-white mt-0.5">
            {copy.title}
          </h3>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            {copy.prompt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* 3-Ring vs 5-Ring Master Challenge Toggle */}
          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#070D1D] border border-slate-700/90"
            role="group"
            aria-label="Tower Ring Count"
          >
            <button
              type="button"
              onClick={() => resetWithCount(3)}
              aria-pressed={ringCount === 3}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                ringCount === 3
                  ? "bg-cyan-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {copy.mode3Btn}
            </button>
            <button
              type="button"
              onClick={() => resetWithCount(5)}
              aria-pressed={ringCount === 5}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                ringCount === 5
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {copy.mode5Btn}
            </button>
          </div>

          <button
            type="button"
            onClick={() => resetWithCount(ringCount)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isCleared && localSolved ? copy.replayBtn : copy.resetBtn}
          </button>
        </div>
      </div>

      {/* Solved Banner */}
      {isCleared && (
        <div className="rounded-xl bg-emerald-950/55 border border-emerald-400/60 px-4 py-3 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-emerald-200 flex items-center gap-1.5">
              {masterCleared ? (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  {copy.solvedMasterBanner}
                </>
              ) : (
                copy.solvedBanner
              )}
            </p>
            <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
              {copy.solvedSub}
            </p>
          </div>
        </div>
      )}

      {/* Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
        <span className="font-mono font-bold text-cyan-200 tabular-nums">
          {copy.movesCount(moves, optimalMoves)}
        </span>
        <span
          className={`font-semibold ${
            illegalNotice
              ? "text-rose-300"
              : selectedRing !== null
              ? "text-amber-300"
              : "text-slate-300"
          }`}
        >
          {illegalNotice
            ? copy.illegalMove
            : selectedRing !== null
            ? copy.selectedNote(selectedRing)
            : copy.tapPrompt}
        </span>
      </div>

      {/* Interactive 3-Peg Brass Beaker-Ring Stage */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {pegs.map((stack, pegIdx) => {
          const isSource = selectedPeg === pegIdx;
          const topRing = stack.length > 0 ? stack[stack.length - 1] : null;
          const canReceive =
            selectedRing !== null &&
            selectedPeg !== pegIdx &&
            (topRing === null || selectedRing < topRing);

          return (
            <button
              key={pegIdx}
              type="button"
              onClick={() => handlePegTap(pegIdx)}
              className={`relative rounded-2xl border-2 px-2 pt-4 pb-3 transition-all cursor-pointer flex flex-col items-center justify-end min-h-[205px] sm:min-h-[225px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                isSource
                  ? "bg-cyan-950/50 border-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.28)]"
                  : canReceive
                  ? "bg-[#112242] border-amber-400/75 hover:border-amber-300"
                  : pegIdx === 2
                  ? "bg-[#0B1429] border-cyan-500/45 hover:border-cyan-400/80"
                  : "bg-[#091122] border-slate-700/85 hover:border-slate-500"
              }`}
              aria-label={`${copy.pegLabels[pegIdx]} (${stack.length})`}
            >
              {/* Brass Vertical Beaker Rod */}
              <div
                className="absolute bottom-11 left-1/2 -translate-x-1/2 w-2.5 h-[132px] sm:h-[146px] rounded-t-full bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700 shadow-inner pointer-events-none"
                aria-hidden="true"
              />

              {/* Lifted Ring Hover Slot */}
              <div className="relative z-10 w-full h-7 mb-auto flex items-center justify-center">
                {isSource && selectedRing !== null && (
                  <div
                    className={`h-6 rounded-full border-2 border-cyan-100 bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400 text-slate-950 font-mono text-[11px] font-extrabold flex items-center justify-center shadow-[0_0_18px_rgba(56,189,248,0.7)] ${
                      calmLights ? "" : "-translate-y-1 transition-transform"
                    }`}
                    style={{
                      width: `${34 + (selectedRing / ringCount) * 58}%`,
                    }}
                  >
                    {selectedRing}
                  </div>
                )}
              </div>

              {/* Stacked Concentric Glowing Cobalt Rings */}
              <div className="relative z-10 w-full flex flex-col-reverse items-center gap-1.5 mb-2 min-h-[118px] justify-start">
                {stack.map((ringSize, stackPos) => {
                  const isLiftedHere =
                    isSource && stackPos === stack.length - 1;
                  if (isLiftedHere) return null;
                  const widthPct = 34 + (ringSize / ringCount) * 58;
                  return (
                    <div
                      key={ringSize}
                      className="h-6 sm:h-7 rounded-full border border-cyan-200/85 bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-600 text-slate-950 font-mono text-[11px] font-extrabold flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.4)] transition-all"
                      style={{ width: `${widthPct}%` }}
                    >
                      {ringSize}
                    </div>
                  );
                })}
              </div>

              {/* Brushed Brass Base Plate */}
              <div
                className="relative z-10 w-full h-2.5 rounded-full bg-gradient-to-r from-amber-800 via-amber-400 to-amber-800 border border-amber-200/40"
                aria-hidden="true"
              />

              <span className="mt-2 text-[11px] font-bold text-slate-200 text-center leading-tight">
                {copy.pegLabels[pegIdx]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-400 leading-relaxed">{copy.tip}</p>
    </div>
  );
};

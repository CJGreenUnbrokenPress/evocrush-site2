/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { HAND_CHAMBER_COPY } from "../../config/handChamberConfig";
import { QuestLang } from "../../config/starlightQuestConfig";
import { handChamberAudio } from "../../utils/handChamberAudio";

interface BrassSlidePuzzleProps {
  lang: QuestLang;
  muted: boolean;
  alreadySolved: boolean;
  onSolved: () => void;
}

const SOLVED_BOARD = [
  1, 2, 3, 4,
  5, 6, 7, 8,
  9, 10, 11, 12,
  13, 14, 15, 0,
];

function getNeighborIndices(emptyIdx: number): number[] {
  const r = Math.floor(emptyIdx / 4);
  const c = emptyIdx % 4;
  const neighbors: number[] = [];
  if (r > 0) neighbors.push((r - 1) * 4 + c);
  if (r < 3) neighbors.push((r + 1) * 4 + c);
  if (c > 0) neighbors.push(r * 4 + (c - 1));
  if (c < 3) neighbors.push(r * 4 + (c + 1));
  return neighbors;
}

/**
 * Generates a guaranteed-solvable 10-move non-backtracking scramble from the solved
 * 4x4 state so players can clear it briskly in 30–60 seconds on mobile or desktop.
 */
function createTenMoveScramble(): number[] {
  const board = [...SOLVED_BOARD];
  let emptyIdx = 15;
  let prevEmptyIdx = -1;

  for (let step = 0; step < 10; step++) {
    const candidates = getNeighborIndices(emptyIdx).filter(
      (idx) => idx !== prevEmptyIdx
    );
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    board[emptyIdx] = board[chosen];
    board[chosen] = 0;
    prevEmptyIdx = emptyIdx;
    emptyIdx = chosen;
  }

  // Ensure it didn't accidentally loop back into solved state
  if (board.every((val, i) => val === SOLVED_BOARD[i])) {
    return [
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 15, 11,
      13, 14, 0, 12,
    ];
  }
  return board;
}

function countAlignedTiles(board: number[]): number {
  let count = 0;
  for (let i = 0; i < 15; i++) {
    if (board[i] === i + 1) count++;
  }
  return count;
}

export const BrassSlidePuzzle: React.FC<BrassSlidePuzzleProps> = ({
  lang,
  muted,
  alreadySolved,
  onSolved,
}) => {
  const t = HAND_CHAMBER_COPY[lang].slide;
  const [board, setBoard] = useState<number[]>(() =>
    alreadySolved ? [...SOLVED_BOARD] : createTenMoveScramble()
  );
  const [moves, setMoves] = useState<number>(0);
  const [solvedNow, setSolvedNow] = useState<boolean>(alreadySolved);

  const emptyIdx = board.indexOf(0);
  const movableSet = useMemo(
    () => new Set(solvedNow ? [] : getNeighborIndices(emptyIdx)),
    [emptyIdx, solvedNow]
  );
  const alignedCount = countAlignedTiles(board);

  const handleTileClick = (idx: number) => {
    if (solvedNow || !movableSet.has(idx)) return;
    const next = [...board];
    next[emptyIdx] = next[idx];
    next[idx] = 0;
    setBoard(next);
    setMoves((m) => m + 1);
    handChamberAudio.playBrassSlide(muted);

    if (next.every((val, i) => val === SOLVED_BOARD[i])) {
      setSolvedNow(true);
      handChamberAudio.playForgeTriumph(muted);
      onSolved();
    }
  };

  const handleReset = () => {
    setBoard(createTenMoveScramble());
    setMoves(0);
    setSolvedNow(false);
    handChamberAudio.playBrassSlide(muted);
  };

  return (
    <div className="rounded-2xl bg-[#18130E] border border-amber-500/45 p-4 sm:p-5 flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-bold tracking-wide text-amber-300">
            {t.beatLabel}
          </p>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white leading-tight">
            {t.title}
          </h3>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
          <span
            className={
              alignedCount === 15
                ? "text-emerald-300 font-bold"
                : "text-amber-300 font-bold"
            }
          >
            {t.alignedCount(alignedCount)}
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-300">{t.movesCount(moves)}</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {solvedNow ? t.replayBtn : t.resetBtn}
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
        {t.prompt}
      </p>

      {/* 4x4 Brushed Brass Tray + Status */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div
          className="w-full max-w-[296px] aspect-square rounded-xl p-2.5 bg-gradient-to-b from-[#3b2914] to-[#23180c] border-2 border-amber-500/65 shadow-[inset_0_4px_18px_rgba(0,0,0,0.65)] shrink-0"
          role="grid"
          aria-label={t.title}
        >
          <div className="grid grid-cols-4 grid-rows-4 gap-1.5 w-full h-full">
            {board.map((val, idx) => {
              if (val === 0) {
                return (
                  <div
                    key="empty"
                    aria-label="Empty slot"
                    className="rounded-lg bg-[#120c06] border border-amber-900/50 shadow-inner"
                  />
                );
              }

              const isMovable = movableSet.has(idx);
              const isCorrectSpot = val === idx + 1;

              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleTileClick(idx)}
                  disabled={!isMovable}
                  className={`rounded-lg font-mono text-lg sm:text-xl font-extrabold transition-all min-h-[54px] flex items-center justify-center relative select-none ${
                    isMovable
                      ? "bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 hover:from-amber-200 hover:to-amber-500 text-slate-950 border-2 border-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.45)] cursor-pointer active:scale-95"
                      : isCorrectSpot
                      ? "bg-gradient-to-b from-[#6b4f24] to-[#4a3517] text-amber-100 border border-emerald-400/55 cursor-default"
                      : "bg-gradient-to-b from-[#544024] to-[#3a2b17] text-amber-200/85 border border-amber-700/60 cursor-default"
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 w-full flex flex-col gap-3">
          {solvedNow ? (
            <div className="rounded-xl bg-emerald-950/60 border border-emerald-400/60 p-4 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-200">
                  {t.solvedBanner}
                </p>
                <p className="text-xs text-emerald-100/85 mt-1 leading-relaxed">
                  {t.solvedSub}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#100C08] border border-amber-900/50 p-4 flex flex-col gap-2">
              <p className="text-xs text-slate-200 leading-relaxed">{t.tip}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

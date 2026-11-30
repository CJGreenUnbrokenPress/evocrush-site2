/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useMemo, useState } from "react";
import { CheckCircle2, Crown, RotateCcw } from "lucide-react";
import { HEART_CHAMBER_COPY } from "../../config/heartChamberConfig";
import { QuestLang } from "../../config/starlightQuestConfig";
import { heartChamberAudio } from "../../utils/heartChamberAudio";

interface ParlorCheckersGameProps {
  lang: QuestLang;
  muted: boolean;
  alreadySolved: boolean;
  onSolved: () => void;
}

interface Coord {
  r: number;
  c: number;
}

interface JumpOption {
  to: Coord;
  captured: Coord;
}

const BOARD_SIZE = 6;
const INITIAL_KING: Coord = { r: 5, c: 2 };
// Verified 3-jump diagonal sweep on 6x6 dark squares:
// (5,2) -> jump (4,1) to (3,0) -> jump (2,1) to (1,2) -> jump (2,3) to (3,4)
const INITIAL_BLOCKERS: Coord[] = [
  { r: 4, c: 1 },
  { r: 2, c: 1 },
  { r: 2, c: 3 },
];

function coordKey(p: Coord): string {
  return `${p.r},${p.c}`;
}

export const ParlorCheckersGame: React.FC<ParlorCheckersGameProps> = ({
  lang,
  muted,
  alreadySolved,
  onSolved,
}) => {
  const t = HEART_CHAMBER_COPY[lang].checkers;
  const [kingPos, setKingPos] = useState<Coord>(
    alreadySolved ? { r: 3, c: 4 } : INITIAL_KING
  );
  const [blockers, setBlockers] = useState<Coord[]>(
    alreadySolved ? [] : INITIAL_BLOCKERS
  );
  const [kingSelected, setKingSelected] = useState<boolean>(true);
  const [solvedNow, setSolvedNow] = useState<boolean>(alreadySolved);
  const [jumpsMade, setJumpsMade] = useState<number>(alreadySolved ? 3 : 0);

  const legalJumps = useMemo<JumpOption[]>(() => {
    if (solvedNow) return [];
    const blockerSet = new Set(blockers.map(coordKey));
    const dirs: Array<[number, number]> = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];
    const results: JumpOption[] = [];
    for (const [dr, dc] of dirs) {
      const midR = kingPos.r + dr;
      const midC = kingPos.c + dc;
      const landR = kingPos.r + dr * 2;
      const landC = kingPos.c + dc * 2;
      if (
        landR < 0 ||
        landR >= BOARD_SIZE ||
        landC < 0 ||
        landC >= BOARD_SIZE
      ) {
        continue;
      }
      const midKey = `${midR},${midC}`;
      const landKey = `${landR},${landC}`;
      if (blockerSet.has(midKey) && !blockerSet.has(landKey)) {
        results.push({
          to: { r: landR, c: landC },
          captured: { r: midR, c: midC },
        });
      }
    }
    return results;
  }, [blockers, kingPos, solvedNow]);

  const legalJumpByKey = useMemo(() => {
    const map = new Map<string, JumpOption>();
    legalJumps.forEach((opt) => map.set(coordKey(opt.to), opt));
    return map;
  }, [legalJumps]);

  const handleReset = () => {
    setKingPos(INITIAL_KING);
    setBlockers(INITIAL_BLOCKERS);
    setKingSelected(true);
    setSolvedNow(false);
    setJumpsMade(0);
    heartChamberAudio.playDialClick(muted);
  };

  const handleSquareClick = (r: number, c: number) => {
    if (solvedNow) return;
    if (r === kingPos.r && c === kingPos.c) {
      setKingSelected(true);
      heartChamberAudio.playDialClick(muted);
      return;
    }

    const opt = legalJumpByKey.get(`${r},${c}`);
    if (opt && kingSelected) {
      const nextBlockers = blockers.filter(
        (b) => !(b.r === opt.captured.r && b.c === opt.captured.c)
      );
      const nextJumpCount = jumpsMade + 1;
      setKingPos(opt.to);
      setBlockers(nextBlockers);
      setJumpsMade(nextJumpCount);
      setKingSelected(true);
      heartChamberAudio.playWoodJump(muted, nextJumpCount - 1);

      if (nextBlockers.length === 0) {
        setSolvedNow(true);
        onSolved();
      }
    }
  };

  return (
    <div className="rounded-2xl bg-[#140E1F] border border-rose-500/40 p-4 sm:p-5 flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-bold tracking-wide text-rose-300">
            {t.beatLabel}
          </p>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white leading-tight">
            {t.title}
          </h3>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
          <span
            className={
              blockers.length === 0
                ? "text-emerald-300 font-bold"
                : "text-amber-300 font-bold"
            }
          >
            {t.jumpsRemaining(blockers.length)}
          </span>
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

      {/* One-line Bilingual Prompt */}
      <p className="text-xs sm:text-sm text-amber-100/95 font-medium leading-relaxed">
        {t.prompt}
      </p>

      {/* Cozy Tabletop 6x6 Parlor Checkerboard */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div
          className="w-full max-w-[312px] aspect-square rounded-xl p-2 bg-[#3d2317] border-2 border-[#b45309]/75 shadow-[0_12px_32px_rgba(0,0,0,0.45)] shrink-0"
          role="grid"
          aria-label={t.title}
        >
          <div className="grid grid-cols-6 grid-rows-6 w-full h-full rounded-lg overflow-hidden border border-[#24130b]">
            {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, idx) => {
              const r = Math.floor(idx / BOARD_SIZE);
              const c = idx % BOARD_SIZE;
              const isDark = (r + c) % 2 === 1;
              const isKing = kingPos.r === r && kingPos.c === c;
              const isBlocker = blockers.some((b) => b.r === r && b.c === c);
              const isLegalTarget = kingSelected && legalJumpByKey.has(`${r},${c}`);

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleSquareClick(r, c)}
                  disabled={!isDark || (!isKing && !isLegalTarget)}
                  aria-label={`Row ${r + 1} Column ${c + 1}${
                    isKing
                      ? " Crimson King"
                      : isBlocker
                      ? " Dark Blocker"
                      : isLegalTarget
                      ? " Legal Jump Square"
                      : ""
                  }`}
                  className={`relative flex items-center justify-center transition-colors min-h-[44px] ${
                    isDark
                      ? isLegalTarget
                        ? "bg-[#2a3b2c] hover:bg-[#35523a] cursor-pointer"
                        : "bg-[#2b1a14]"
                      : "bg-[#dfc69d]"
                  }`}
                >
                  {/* Legal Jump Highlight Ring */}
                  {isLegalTarget && (
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-dashed border-amber-300 bg-amber-400/25 flex items-center justify-center shadow-[0_0_12px_rgba(251,191,36,0.45)]">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                    </span>
                  )}

                  {/* Dark Blocker Checker */}
                  {isBlocker && (
                    <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-slate-600 via-slate-800 to-slate-950 border-2 border-slate-400/70 shadow-md flex items-center justify-center">
                      <span className="w-4 h-4 rounded-full border border-slate-500/70" />
                    </span>
                  )}

                  {/* Crimson King Checker */}
                  {isKing && (
                    <span
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-rose-400 via-rose-600 to-rose-900 border-2 ${
                        kingSelected && !solvedNow
                          ? "border-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.65)]"
                          : "border-rose-200/80 shadow-md"
                      } flex items-center justify-center`}
                    >
                      <Crown className="w-4 h-4 text-amber-200 fill-amber-300/40" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Side Guidance / Solved Confirmation */}
        <div className="flex-1 flex flex-col gap-3 w-full">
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
            <div className="rounded-xl bg-[#0C0816] border border-slate-800 p-4 flex flex-col gap-2">
              <p className="text-xs text-slate-200 leading-relaxed">{t.tip}</p>
              <p className="text-[11px] font-mono text-amber-300/90 tabular-nums">
                {lang === "es"
                  ? `Saltos encadenados: ${jumpsMade} / 3`
                  : `Chain Jumps Completed: ${jumpsMade} / 3`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

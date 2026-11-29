/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useState } from "react";
import { ChevronDown, ChevronUp, LogIn, LogOut, Trash2, Trophy } from "lucide-react";
import { User } from "firebase/auth";
import { INITIALS_PATTERN } from "../firebase";
import { GameMode, LeaderboardEntry } from "../types/game";

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentUser: User | null;
  isTeacherAdmin: boolean;
  isSubmitting: boolean;
  currentScore: number;
  currentLevel: number;
  masteredCount: number;
  bestMultiplier: number;
  currentMode: GameMode;
  canSubmitCurrentScore: boolean;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onSubmitScore: (initials: string) => void;
  onClearCloudBoard?: () => void;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentUser,
  isTeacherAdmin,
  isSubmitting,
  currentScore,
  currentLevel,
  masteredCount,
  bestMultiplier,
  currentMode,
  canSubmitCurrentScore,
  onSignInGoogle,
  onSignOutGoogle,
  onSubmitScore,
  onClearCloudBoard,
}) => {
  const [letters, setLetters] = useState<[string, string, string]>([
    "E",
    "V",
    "O",
  ]);
  const [confirmClear, setConfirmClear] = useState(false);

  const cycleLetter = (idx: 0 | 1 | 2, delta: 1 | -1) => {
    setLetters((prev) => {
      const next: [string, string, string] = [...prev] as [
        string,
        string,
        string,
      ];
      const pos = ALPHABET.indexOf(next[idx]);
      const nextPos = (pos + delta + ALPHABET.length) % ALPHABET.length;
      next[idx] = ALPHABET[nextPos];
      return next;
    });
  };

  const handleDirectInput = (raw: string) => {
    const cleaned = raw
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 3);
    const next: [string, string, string] = [
      cleaned[0] || "A",
      cleaned[1] || "A",
      cleaned[2] || "A",
    ];
    setLetters(next);
  };

  const candidateInitials = letters.join("");
  const isValidInitials = INITIALS_PATTERN.test(candidateInitials);
  const top50 = entries.slice(0, 50);

  return (
    <section className="w-full max-w-4xl mx-auto py-4 flex flex-col gap-6">
      {/* Header & Classroom Cloud Sync Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Top 50 Arcade Leaderboard
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Mr. Green&apos;s Hall of Fame — Enter your 3-letter arcade initials
            to lock in high scores across the classroom!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {currentUser ? (
            <>
              <span className="text-xs text-emerald-300 font-medium">
                Cloud Synced · {currentUser.displayName || currentUser.email}
              </span>
              <button
                type="button"
                onClick={onSignOutGoogle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131B33] hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google for Class Top 50
            </button>
          )}
        </div>
      </div>

      {!currentUser && (
        <div className="rounded-xl bg-[#131B33] border border-slate-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300">
          <span>
            Playing in local device mode. Sign in with your school Google
            account to sync and compete on Mr. Green&apos;s shared live Top 50
            Leaderboard!
          </span>
          <button
            type="button"
            onClick={onSignInGoogle}
            className="text-cyan-300 hover:text-cyan-200 font-bold whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            Connect Google Account →
          </button>
        </div>
      )}

      {/* Submit Current Session Score Box */}
      {canSubmitCurrentScore && currentScore > 0 && (
        <div className="rounded-2xl bg-[#131B33] border-2 border-amber-400/80 p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-5 shadow-xl">
          <div>
            <p className="text-xs font-bold tracking-wider text-amber-300">
              POST YOUR CURRENT RUN TO THE TOP 50
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5 font-mono tabular-nums">
              {currentScore.toLocaleString()} PTS
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              {currentMode === "LEVEL"
                ? `Level ${currentLevel}`
                : "Free Play"}{" "}
              · {masteredCount}/10 Mastered · Best Combo {bestMultiplier}×
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              {([0, 1, 2] as const).map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center bg-[#0B1021] border border-slate-700 rounded-xl p-1.5 w-14"
                >
                  <button
                    type="button"
                    onClick={() => cycleLetter(idx, 1)}
                    className="text-slate-400 hover:text-amber-300 p-0.5 cursor-pointer"
                    aria-label={`Next letter slot ${idx + 1}`}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <span className="text-2xl font-extrabold font-mono text-amber-300 leading-none py-1">
                    {letters[idx]}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleLetter(idx, -1)}
                    className="text-slate-400 hover:text-amber-300 p-0.5 cursor-pointer"
                    aria-label={`Previous letter slot ${idx + 1}`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <input
                type="text"
                maxLength={3}
                aria-label="Type 3-letter initials"
                placeholder="Type 3 letters"
                onChange={(e) => handleDirectInput(e.target.value)}
                className="w-36 rounded-lg bg-[#0B1021] border border-slate-700 focus:border-amber-400 px-3 py-1.5 text-xs font-mono uppercase text-center text-white placeholder:text-slate-500 outline-none"
              />
              <button
                type="button"
                disabled={!isValidInitials || isSubmitting}
                onClick={() => onSubmitScore(candidateInitials)}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                {isSubmitting
                  ? "Saving..."
                  : `Save ${candidateInitials} Score`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top 50 Table */}
      <div className="rounded-2xl bg-[#131B33] border border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-300">
            {currentUser
              ? "Live Classroom Cloud Top 50"
              : "Device Top 50 (Sign in above for Live Class Board)"}
          </span>
          <span className="text-xs font-mono tabular-nums text-amber-300">
            {top50.length} / 50 Slots Filled
          </span>
        </div>

        {top50.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="w-10 h-10 text-amber-300 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-white">
              The Top 50 Board Is Wide Open!
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Play a round of Mr. Green&apos;s Evo Crush and post the very first
              3-letter high score!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400">
                  <th className="py-3.5 px-5">Rank</th>
                  <th className="py-3.5 px-4">Initials</th>
                  <th className="py-3.5 px-4 text-right">Score</th>
                  <th className="py-3.5 px-4 text-right hidden sm:table-cell">
                    Best Combo
                  </th>
                  <th className="py-3.5 px-4 text-right hidden md:table-cell">
                    Mastered
                  </th>
                  <th className="py-3.5 px-5 text-right">Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/75 text-sm font-mono tabular-nums">
                {top50.map((entry, index) => {
                  const rank = index + 1;
                  const rankColor =
                    rank === 1
                      ? "text-amber-300 font-extrabold"
                      : rank === 2
                      ? "text-slate-200 font-bold"
                      : rank === 3
                      ? "text-amber-500 font-bold"
                      : "text-slate-400";

                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className={`py-3 px-5 ${rankColor}`}>#{rank}</td>
                      <td className="py-3 px-4 font-bold tracking-widest text-white text-base">
                        {entry.initials}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-amber-300">
                        {entry.score.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right text-cyan-300 hidden sm:table-cell">
                        {entry.bestMultiplier}×
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-300 hidden md:table-cell">
                        {entry.masteredCount}/10
                      </td>
                      <td className="py-3 px-5 text-right text-xs font-sans text-slate-300 whitespace-nowrap">
                        {entry.mode === "LEVEL"
                          ? `Lvl ${entry.level}`
                          : "Free Play"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Teacher Admin Reset Control (Only visible to Mr. Green) */}
      {isTeacherAdmin && onClearCloudBoard && (
        <div className="flex items-center justify-end gap-3 pt-1 text-xs">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Teacher Admin: Clear Top 50 Board
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-rose-300 font-semibold">
                Reset Classroom Top 50?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearCloudBoard();
                  setConfirmClear(false);
                }}
                className="px-3 py-1 rounded bg-rose-600 text-white font-bold cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-1 rounded bg-slate-800 text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

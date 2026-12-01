/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  Play,
  Unlock,
  X,
} from "lucide-react";
import {
  DOOR_ENGINES,
  DoorEngineId,
  DoorEngineMeta,
  EVO_CRUSH_GATE_CONFIG,
  verifyEnginePassphrase,
} from "../config/evoCrushGateConfig";
import { ensureAudio, sfxCheer, sfxInvalid, sfxSelect } from "../utils/soundEngine";
import { CandyIcon } from "./CandyIcon";

interface TitleLaunchScreenProps {
  bestScore: number;
  masteredCount: number;
  onPlayNow: () => void;
  onNavigateTab: (tab: "LAB" | "LEADERBOARD" | "GUIDE" | "TICKET") => void;
}

type UnlockedDoorsMap = Partial<Record<DoorEngineId, boolean>>;

function loadUnlockedDoors(): UnlockedDoorsMap {
  try {
    const raw = localStorage.getItem(EVO_CRUSH_GATE_CONFIG.storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return {
        heart: Boolean(parsed.heart),
        hand: Boolean(parsed.hand),
        brain: Boolean(parsed.brain),
      };
    }
  } catch {
    // Ignore storage read errors in restricted school iframes
  }
  return {};
}

function saveUnlockedDoors(next: UnlockedDoorsMap): void {
  try {
    localStorage.setItem(
      EVO_CRUSH_GATE_CONFIG.storageKey,
      JSON.stringify(next)
    );
  } catch {
    // Ignore storage write errors in restricted school iframes
  }
}

/**
 * Custom crisp SVG emblems for the Three Doors — Evolution Engine Gate.
 */
const EngineEmblem: React.FC<{
  id: DoorEngineId;
  unlocked: boolean;
  size?: number;
}> = ({ id, unlocked, size = 54 }) => {
  const uid = `${id}_${unlocked ? "u" : "l"}_${size}`;
  const ringStroke = unlocked ? "#34d399" : `url(#${uid}_brass)`;

  if (id === "heart") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={unlocked ? "animate-emblem-glow" : ""}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}_brass`} x1="6" y1="6" x2="58" y2="58">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <radialGradient id={`${uid}_bg`} cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#2e1836" />
            <stop offset="100%" stopColor="#120c1c" />
          </radialGradient>
          <radialGradient id={`${uid}_core`} cx="40%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="44%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="29.5" fill={`url(#${uid}_bg)`} stroke={ringStroke} strokeWidth="2.6" />
        <circle cx="32" cy="32" r="25" stroke={unlocked ? "#6ee7b7" : "#d97706"} strokeWidth="1" strokeDasharray="3 3" opacity="0.72" />
        {/* Cardinal brass rivets */}
        <circle cx="32" cy="5.5" r="1.4" fill="#fef3c7" />
        <circle cx="32" cy="58.5" r="1.4" fill="#fef3c7" />
        <circle cx="5.5" cy="32" r="1.4" fill="#fef3c7" />
        <circle cx="58.5" cy="32" r="1.4" fill="#fef3c7" />
        {/* Mechanical Heart Chamber */}
        <path
          d="M32 50C20.5 41.5 14 34.4 14 26.2C14 20.4 18.5 16 24 16C27.5 16 30.3 17.9 32 20.8C33.7 17.9 36.5 16 40 16C45.5 16 50 20.4 50 26.2C50 34.4 43.5 41.5 32 50Z"
          fill={`url(#${uid}_core)`}
          stroke="#fef3c7"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M19.5 23.5C20.5 20.5 23 19.2 25.8 19.8" stroke="#fffbeb" strokeWidth="1.7" strokeLinecap="round" opacity="0.78" />
        {/* Clockwork Escapement Gear Inside Heart */}
        <circle cx="32" cy="30.5" r="7.2" fill="#3b0712" stroke="#fde68a" strokeWidth="1.6" />
        <circle cx="32" cy="30.5" r="3.4" fill={unlocked ? "#34d399" : "#fbbf24"} />
        <circle cx="31" cy="29.5" r="1.1" fill="#ffffff" />
        <path
          d="M32 20.8V23.4M32 37.6V40.2M22.3 30.5H24.9M39.1 30.5H41.7M25.2 23.7L27 25.5M37 35.5L38.8 37.3M38.8 23.7L37 25.5M27 35.5L25.2 37.3"
          stroke="#fef3c7"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "hand") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={unlocked ? "animate-emblem-glow" : ""}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}_brass`} x1="6" y1="6" x2="58" y2="58">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <radialGradient id={`${uid}_bg`} cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#1e2d45" />
            <stop offset="100%" stopColor="#0d1524" />
          </radialGradient>
          <linearGradient id={`${uid}_gauntlet`} x1="16" y1="12" x2="48" y2="52">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="46%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29.5" fill={`url(#${uid}_bg)`} stroke={ringStroke} strokeWidth="2.6" />
        <circle cx="32" cy="32" r="25" stroke={unlocked ? "#6ee7b7" : "#d97706"} strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
        <circle cx="32" cy="5.5" r="1.4" fill="#fef3c7" />
        <circle cx="32" cy="58.5" r="1.4" fill="#fef3c7" />
        <circle cx="5.5" cy="32" r="1.4" fill="#fef3c7" />
        <circle cx="58.5" cy="32" r="1.4" fill="#fef3c7" />
        {/* Forged Star-Iron Anvil Base */}
        <path
          d="M16.5 44.5H47.5L44.8 49.5H19.2L16.5 44.5Z"
          fill="#334155"
          stroke="#cbd5e1"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <line x1="21" y1="46.8" x2="43" y2="46.8" stroke="#94a3b8" strokeWidth="1" opacity="0.6" />
        {/* Articulated Brass Gauntlet */}
        <path
          d="M22.5 34.5V22.5C22.5 21.1 23.6 20 25 20C26.4 20 27.5 21.1 27.5 22.5V28M27.5 28V18.5C27.5 17.1 28.6 16 30 16C31.4 16 32.5 17.1 32.5 18.5V28M32.5 28V19.5C32.5 18.1 33.6 17 35 17C36.4 17 37.5 18.1 37.5 19.5V29M37.5 29V23.5C37.5 22.1 38.6 21 40 21C41.4 21 42.5 22.1 42.5 23.5V35.5C42.5 39.8 39 43 34.6 43H28.4C24.5 43 21.6 40.3 20.5 36.6L18.4 31.2C17.8 29.8 18.6 28.2 20.1 27.9C21.3 27.7 22.5 28.6 22.5 29.9"
          fill={`url(#${uid}_gauntlet)`}
          stroke="#fef3c7"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Knuckle Plates & Glowing Cuff Gem */}
        <line x1="24" y1="35.5" x2="40" y2="35.5" stroke="#451a03" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="25" y1="32" x2="39" y2="32" stroke="#fffbeb" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        <circle cx="27" cy="39.2" r="1.4" fill="#fef3c7" />
        <circle cx="32" cy="39.2" r="2.1" fill={unlocked ? "#34d399" : "#38bdf8"} stroke="#0f172a" strokeWidth="0.9" />
        <circle cx="37" cy="39.2" r="1.4" fill="#fef3c7" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={unlocked ? "animate-emblem-glow" : ""}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}_brass`} x1="6" y1="6" x2="58" y2="58">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <radialGradient id={`${uid}_bg`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#0f2c33" />
          <stop offset="100%" stopColor="#071319" />
        </radialGradient>
        <radialGradient id={`${uid}_helix`} cx="45%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="48%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#065f46" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29.5" fill={`url(#${uid}_bg)`} stroke={ringStroke} strokeWidth="2.6" />
      <circle cx="32" cy="32" r="25" stroke={unlocked ? "#6ee7b7" : "#10b981"} strokeWidth="1" strokeDasharray="3 3" opacity="0.72" />
      <circle cx="32" cy="5.5" r="1.4" fill="#fef3c7" />
      <circle cx="32" cy="58.5" r="1.4" fill="#fef3c7" />
      <circle cx="5.5" cy="32" r="1.4" fill="#fef3c7" />
      <circle cx="58.5" cy="32" r="1.4" fill="#fef3c7" />
      {/* Left & Right Bioluminescent Hemispheres */}
      <path
        d="M31 17.5C24.2 17.5 19 22 19 28C16.7 29.4 15.5 32 16 35C16.5 38.3 19.2 40.5 22.2 40.8C23.5 43.9 26.8 45.8 31 45.8V17.5Z"
        fill={`url(#${uid}_helix)`}
        stroke="#d1fae5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M33 17.5C39.8 17.5 45 22 45 28C47.3 29.4 48.5 32 48 35C47.5 38.3 44.8 40.5 41.8 40.8C40.5 43.9 37.2 45.8 33 45.8V17.5Z"
        fill={`url(#${uid}_helix)`}
        stroke="#d1fae5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Neural Fold Lines */}
      <path d="M22.5 26C24.5 24 27 24.5 28 26.5M21.5 35C23.5 33.5 26.5 34 27.5 36" stroke="#064e3b" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      <path d="M41.5 26C39.5 24 37 24.5 36 26.5M42.5 35C40.5 33.5 37.5 34 36.5 36" stroke="#064e3b" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      {/* Luminous Central DNA Helix & Synapse Nodes */}
      <path d="M27.2 20.5C36.8 25.5 27.2 35.8 36.8 42" stroke="#fde047" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M36.8 20.5C27.2 25.5 36.8 35.8 27.2 42" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="23.5" cy="27.5" r="1.8" fill="#fde047" />
      <circle cx="40.5" cy="27.5" r="1.8" fill="#fde047" />
      <circle cx="23.5" cy="36.5" r="1.8" fill="#67e8f9" />
      <circle cx="40.5" cy="36.5" r="1.8" fill="#67e8f9" />
    </svg>
  );
};

export const TitleLaunchScreen: React.FC<TitleLaunchScreenProps> = ({
  bestScore,
  masteredCount,
  onPlayNow,
  onNavigateTab,
}) => {
  const [unlockedDoors, setUnlockedDoors] = useState<UnlockedDoorsMap>(() =>
    loadUnlockedDoors()
  );
  const [verifiedDestinations, setVerifiedDestinations] = useState<
    Partial<Record<DoorEngineId, string>>
  >({});
  const [activeDoor, setActiveDoor] = useState<DoorEngineMeta | null>(null);
  const [phraseInput, setPhraseInput] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [justUnlocked, setJustUnlocked] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openDoorModal = (door: DoorEngineMeta) => {
    ensureAudio();
    sfxSelect();
    setActiveDoor(door);
    setPhraseInput("");
    setShowHint(false);
    setErrorMessage(null);
    setJustUnlocked(Boolean(unlockedDoors[door.id]));
  };

  const closeDoorModal = useCallback(() => {
    setActiveDoor(null);
    setPhraseInput("");
    setShowHint(false);
    setErrorMessage(null);
    setJustUnlocked(false);
  }, []);

  // Escape-key support & focus input when modal opens
  useEffect(() => {
    if (!activeDoor) return;
    const focusTimer = window.setTimeout(() => {
      if (!unlockedDoors[activeDoor.id]) {
        inputRef.current?.focus();
      }
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDoorModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeDoor, closeDoorModal, unlockedDoors]);

  const handleVerifyKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoor || isVerifying) return;
    ensureAudio();

    if (!phraseInput.trim()) {
      sfxInvalid();
      setErrorMessage("Enter a Key Phrase before unlocking the gate.");
      inputRef.current?.focus();
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyEnginePassphrase(activeDoor.id, phraseInput);
      if (result.valid && result.destinationUrl) {
        const updated: UnlockedDoorsMap = {
          ...unlockedDoors,
          [activeDoor.id]: true,
        };
        setUnlockedDoors(updated);
        saveUnlockedDoors(updated);
        setVerifiedDestinations((prev) => ({
          ...prev,
          [activeDoor.id]: result.destinationUrl || EVO_CRUSH_GATE_CONFIG.destinationBaseUrl,
        }));
        setErrorMessage(null);
        setJustUnlocked(true);
        sfxCheer(2);
      } else {
        sfxInvalid();
        setErrorMessage(
          "That Key Phrase did not turn the lock. Check your spelling or select Reveal Clue."
        );
        inputRef.current?.focus();
      }
    } catch {
      sfxInvalid();
      setErrorMessage("Unable to verify phrase in this browser. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const unlockedCount = DOOR_ENGINES.filter((d) => unlockedDoors[d.id]).length;

  return (
    <section
      className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center py-2 sm:py-4 gap-5 sm:gap-6"
      aria-label="Mr. Green's Evo Crush Title Screen"
    >
      {/* HERO CLASSROOM LAUNCHPAD — Optimized to keep PLAY NOW + Three Doors visible on iPad landscape */}
      <div className="w-full evo-panel rounded-3xl border border-amber-400/40 px-5 py-6 sm:px-8 sm:py-7 text-center shadow-[0_24px_65px_rgba(0,0,0,0.6),0_0_45px_rgba(245,158,11,0.12)] flex flex-col items-center gap-4">
        {/* Showcase Quartet of Evo Crush Tiles */}
        <div
          className="flex items-center justify-center gap-3 sm:gap-4 animate-float-gentle"
          aria-hidden="true"
        >
          <CandyIcon vocabId={0} size={48} />
          <CandyIcon vocabId={2} size={54} />
          <CandyIcon vocabId={6} size={48} />
          <CandyIcon vocabId={9} size={48} />
        </div>

        {/* Title & Clean Unboxed Subtitle */}
        <div className="max-w-2xl">
          <h1
            className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.06] drop-shadow-sm"
            style={{ textWrap: "balance" }}
          >
            Mr. Green&apos;s Evo Crush
          </h1>
          <p className="mt-2 text-xs sm:text-sm font-medium text-amber-200/90">
            <span>8th Grade Evolution &amp; Genetics Vocabulary Lab</span>
            <span className="mx-2 opacity-50" aria-hidden="true">
              ·
            </span>
            <span>evocrush.com</span>
            {masteredCount > 0 && (
              <>
                <span className="mx-2 opacity-50" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums text-emerald-300 font-bold">
                  {masteredCount}/10 Mastered
                </span>
              </>
            )}
            {bestScore > 0 && (
              <>
                <span className="mx-2 opacity-50" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums text-amber-300 font-bold">
                  Best {bestScore.toLocaleString()}
                </span>
              </>
            )}
          </p>
        </div>

        {/* PRIMARY ZERO-FRICTION CLASSROOM CTA ("PLAY NOW") */}
        <div className="w-full flex flex-col items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              ensureAudio();
              sfxSelect();
              onPlayNow();
            }}
            className="evo-btn-amber evo-cta-sheen inline-flex items-center justify-center gap-2.5 min-h-[60px] px-11 sm:px-16 py-3.5 rounded-2xl text-slate-950 font-display text-lg sm:text-xl font-black tracking-wide cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <Play className="w-5 h-5 fill-slate-950 text-slate-950" />
            PLAY NOW
          </button>

          {/* Quiet Classroom Quick-Jump Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-semibold text-slate-300">
            <button
              type="button"
              onClick={() => onNavigateTab("LAB")}
              className="hover:text-amber-300 transition-colors cursor-pointer py-1.5 whitespace-nowrap"
            >
              3D Cutscenes &amp; Video Lab
            </button>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("LEADERBOARD")}
              className="hover:text-amber-300 transition-colors cursor-pointer py-1.5 whitespace-nowrap"
            >
              Top 50 Leaderboard
            </button>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("GUIDE")}
              className="hover:text-amber-300 transition-colors cursor-pointer py-1.5 whitespace-nowrap"
            >
              Field Guide &amp; Flashcards
            </button>
          </div>
        </div>
      </div>

      {/* THE THREE DOORS — EVOLUTION ENGINE GATE */}
      <div className="w-full flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h2 className="font-display text-sm sm:text-base font-black tracking-wider text-amber-300">
            THE THREE DOORS — EVOLUTION ENGINE GATE
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            <span>Unbroken Press Cross-Site Puzzle Hunt</span>
            <span className="mx-1.5 opacity-50" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-emerald-300 font-bold">
              {unlockedCount}/3 Unlocked
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {DOOR_ENGINES.map((door) => {
            const isUnlocked = Boolean(unlockedDoors[door.id]);
            const accentHover =
              door.id === "heart"
                ? "hover:border-amber-400/90 hover:shadow-[0_12px_30px_rgba(245,158,11,0.18)]"
                : door.id === "hand"
                ? "hover:border-amber-300/90 hover:shadow-[0_12px_30px_rgba(251,191,36,0.18)]"
                : "hover:border-emerald-400/90 hover:shadow-[0_12px_30px_rgba(16,185,129,0.18)]";

            return (
              <button
                key={door.id}
                type="button"
                onClick={() => openDoorModal(door)}
                className={`evo-panel evo-btn-tactile group relative w-full text-left rounded-2xl border ${
                  isUnlocked
                    ? "border-emerald-400/75 shadow-[0_0_24px_rgba(16,185,129,0.16)]"
                    : "border-[#c89b3c]/45"
                } ${accentHover} p-4 min-h-[112px] flex items-center gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400`}
              >
                <div className="shrink-0 transition-transform duration-150 group-hover:scale-105">
                  <EngineEmblem id={door.id} unlocked={isUnlocked} size={56} />
                </div>

                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wide text-amber-300/95 truncate">
                      {door.subLabel}
                      {door.id === EVO_CRUSH_GATE_CONFIG.primaryEngine && (
                        <span className="text-emerald-300 font-semibold">
                          {" "}
                          · Evo Crush
                        </span>
                      )}
                    </span>
                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
                        <Unlock className="w-3.5 h-3.5" />
                        Open
                      </span>
                    ) : (
                      <Lock
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-300 shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <p className="font-display text-base sm:text-lg font-extrabold text-white leading-tight truncate">
                    Door {door.roman} — {door.title}
                  </p>

                  <p className="text-xs text-slate-300 leading-snug truncate">
                    {door.domain}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* INTERACTIVE DOOR MODAL & KEY VERIFICATION */}
      {activeDoor && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center bg-[#060916]/85 backdrop-blur-sm p-4"
          onClick={closeDoorModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="engine-gate-modal-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#131B33] border-2 border-[#c89b3c]/70 p-5 sm:p-6 shadow-2xl animate-pop-in flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <EngineEmblem
                  id={activeDoor.id}
                  unlocked={justUnlocked}
                  size={54}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold tracking-wide text-amber-300">
                    The Three Doors · {activeDoor.domain}
                  </p>
                  <h2
                    id="engine-gate-modal-title"
                    className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight"
                  >
                    {activeDoor.modalHeader}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDoorModal}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Close and return to lab"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Atmospheric Riddle */}
            <p className="text-sm text-slate-200 leading-relaxed bg-[#0B1021]/85 border border-slate-800 rounded-xl p-4">
              {activeDoor.riddle}
            </p>

            {/* Unlocked Confirmation OR Key Phrase Entry Form */}
            {justUnlocked ? (
              <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/60 p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{activeDoor.modalHeader} Unlocked!</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  The brass mechanism clicks open. Your progress for{" "}
                  <strong>{activeDoor.title}</strong> is saved on this device.
                  Step through the gate to continue the Unbroken Press hunt.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={
                      verifiedDestinations[activeDoor.id] ||
                      EVO_CRUSH_GATE_CONFIG.destinationBaseUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-extrabold transition-colors whitespace-nowrap"
                  >
                    Enter Gate Destination
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setJustUnlocked(false);
                      setPhraseInput("");
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Re-enter Phrase
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  void handleVerifyKey(e);
                }}
                className="flex flex-col gap-3"
              >
                <div>
                  <label htmlFor="engine-key-phrase-input" className="sr-only">
                    Enter Key Phrase
                  </label>
                  <input
                    ref={inputRef}
                    id="engine-key-phrase-input"
                    type="text"
                    value={phraseInput}
                    onChange={(e) => {
                      setPhraseInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Enter Key Phrase..."
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="w-full min-h-[48px] rounded-xl bg-[#0B1021] border border-slate-700 focus:border-amber-400 focus:outline-none px-4 py-2.5 text-sm sm:text-base text-white placeholder:text-slate-500 font-medium"
                  />
                </div>

                {errorMessage && (
                  <p
                    className="text-xs font-semibold text-rose-300 bg-rose-950/45 border border-rose-500/50 rounded-lg px-3 py-2"
                    role="alert"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    aria-expanded={showHint}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-amber-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-300" />
                    {showHint ? "Hide Clue" : "Reveal Clue"}
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Unlock className="w-4 h-4" />
                    Unlock Gate
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-xl bg-amber-950/35 border border-amber-500/40 px-3.5 py-2.5 text-xs text-amber-100 leading-relaxed">
                    <strong className="text-amber-300">Clue:</strong>{" "}
                    {activeDoor.hint}
                  </div>
                )}
              </form>
            )}

            {/* Footer Close / Back to Lab Button */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-end">
              <button
                type="button"
                onClick={closeDoorModal}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Close / Back to Lab
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

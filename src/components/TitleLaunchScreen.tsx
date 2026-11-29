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
  if (id === "heart") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="heartCoreGrad" cx="42%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="48%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b91c1c" />
          </radialGradient>
        </defs>
        {/* Outer Brass Ring */}
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="#1a1625"
          stroke={unlocked ? "#34d399" : "#d4a24c"}
          strokeWidth="2.4"
        />
        <circle
          cx="32"
          cy="32"
          r="24.5"
          stroke="#b45309"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.7"
        />
        {/* Mechanical Heart Chamber */}
        <path
          d="M32 49.5C21 41.2 14.5 34.4 14.5 26.2C14.5 20.6 18.8 16.5 24.1 16.5C27.5 16.5 30.3 18.3 32 21.1C33.7 18.3 36.5 16.5 39.9 16.5C45.2 16.5 49.5 20.6 49.5 26.2C49.5 34.4 43 41.2 32 49.5Z"
          fill="url(#heartCoreGrad)"
          stroke="#fef3c7"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Clockwork Gear Filigree Inside Heart */}
        <circle
          cx="32"
          cy="30"
          r="6.2"
          fill="#450a0a"
          stroke="#fde68a"
          strokeWidth="1.7"
        />
        <circle cx="32" cy="30" r="2.2" fill="#fbbf24" />
        <path
          d="M32 21.5V23.8M32 36.2V38.5M23.5 30H25.8M38.2 30H40.5M26 24L27.6 25.6M36.4 34.4L38 36M38 24L36.4 25.6M27.6 34.4L26 36"
          stroke="#fef3c7"
          strokeWidth="1.6"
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
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gauntletBrass" x1="16" y1="12" x2="48" y2="52">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="52%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="#151f2e"
          stroke={unlocked ? "#34d399" : "#d4a24c"}
          strokeWidth="2.4"
        />
        <circle
          cx="32"
          cy="32"
          r="24.5"
          stroke="#d97706"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        {/* Forged Anvil Base */}
        <path
          d="M17 44.5H47L44.5 49H19.5L17 44.5Z"
          fill="#475569"
          stroke="#cbd5e1"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Articulated Gauntlet Hand */}
        <path
          d="M22.5 34.5V22.5C22.5 21.1 23.6 20 25 20C26.4 20 27.5 21.1 27.5 22.5V28M27.5 28V18.5C27.5 17.1 28.6 16 30 16C31.4 16 32.5 17.1 32.5 18.5V28M32.5 28V19.5C32.5 18.1 33.6 17 35 17C36.4 17 37.5 18.1 37.5 19.5V29M37.5 29V23.5C37.5 22.1 38.6 21 40 21C41.4 21 42.5 22.1 42.5 23.5V35.5C42.5 39.8 39 43 34.6 43H28.4C24.5 43 21.6 40.3 20.5 36.6L18.4 31.2C17.8 29.8 18.6 28.2 20.1 27.9C21.3 27.7 22.5 28.6 22.5 29.9"
          fill="url(#gauntletBrass)"
          stroke="#fef3c7"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Brass Rivets & Cuff Plate */}
        <line
          x1="24"
          y1="35.5"
          x2="40"
          y2="35.5"
          stroke="#451a03"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="27" cy="39" r="1.4" fill="#fef3c7" />
        <circle cx="32" cy="39" r="1.4" fill="#34d399" />
        <circle cx="37" cy="39" r="1.4" fill="#fef3c7" />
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
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="brainHelixGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#065f46" />
        </radialGradient>
      </defs>
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="#0d1f22"
        stroke={unlocked ? "#34d399" : "#d4a24c"}
        strokeWidth="2.4"
      />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke="#10b981"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.65"
      />
      {/* Left & Right Brain Hemispheres */}
      <path
        d="M31 18C24.5 18 19.5 22.2 19.5 28C17.2 29.3 16 31.8 16.5 34.7C17 37.9 19.5 40 22.4 40.3C23.7 43.3 26.8 45.2 31 45.2V18Z"
        fill="url(#brainHelixGrad)"
        stroke="#d1fae5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M33 18C39.5 18 44.5 22.2 44.5 28C46.8 29.3 48 31.8 47.5 34.7C47 37.9 44.5 40 41.6 40.3C40.3 43.3 37.2 45.2 33 45.2V18Z"
        fill="url(#brainHelixGrad)"
        stroke="#d1fae5"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Glowing Central DNA Helix / Neural Circuit */}
      <path
        d="M27.5 21C36.5 25.5 27.5 35.5 36.5 41.5"
        stroke="#fde047"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M36.5 21C27.5 25.5 36.5 35.5 27.5 41.5"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="27" r="1.6" fill="#fde047" />
      <circle cx="40" cy="27" r="1.6" fill="#fde047" />
      <circle cx="24" cy="36" r="1.6" fill="#a7f3d0" />
      <circle cx="40" cy="36" r="1.6" fill="#a7f3d0" />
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
      <div className="w-full rounded-2xl bg-gradient-to-b from-[#15203D] via-[#111932] to-[#0E152B] border border-[#c89b3c]/40 px-5 py-5 sm:px-8 sm:py-6 text-center shadow-[0_18px_50px_rgba(0,0,0,0.45)] flex flex-col items-center gap-3.5">
        {/* Showcase Trio of Evo Crush Tiles */}
        <div
          className="flex items-center justify-center gap-3 sm:gap-4"
          aria-hidden="true"
        >
          <CandyIcon vocabId={0} size={46} />
          <CandyIcon vocabId={2} size={52} />
          <CandyIcon vocabId={6} size={46} />
          <CandyIcon vocabId={9} size={46} />
        </div>

        {/* Title & Clean Unboxed Subtitle */}
        <div className="max-w-2xl">
          <h1
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]"
            style={{ textWrap: "balance" }}
          >
            Mr. Green&apos;s Evo Crush
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-amber-200/90">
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
                <span className="font-mono tabular-nums text-emerald-300">
                  {masteredCount}/10 Mastered
                </span>
              </>
            )}
            {bestScore > 0 && (
              <>
                <span className="mx-2 opacity-50" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums text-amber-300">
                  Best {bestScore.toLocaleString()}
                </span>
              </>
            )}
          </p>
        </div>

        {/* PRIMARY ZERO-FRICTION CLASSROOM CTA ("PLAY NOW") */}
        <div className="w-full flex flex-col items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              ensureAudio();
              sfxSelect();
              onPlayNow();
            }}
            className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-10 sm:px-14 py-3.5 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:via-amber-300 hover:to-amber-400 active:scale-[0.98] text-slate-950 font-display text-lg sm:text-xl font-extrabold tracking-wide shadow-[0_8px_28px_rgba(245,158,11,0.38)] border border-amber-100/80 transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <Play className="w-5 h-5 fill-slate-950 text-slate-950" />
            PLAY NOW
          </button>

          {/* Quiet Classroom Quick-Jump Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-semibold text-slate-300">
            <button
              type="button"
              onClick={() => onNavigateTab("LAB")}
              className="hover:text-amber-300 transition-colors cursor-pointer py-1 whitespace-nowrap"
            >
              3D Cutscenes &amp; Video Lab
            </button>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("LEADERBOARD")}
              className="hover:text-amber-300 transition-colors cursor-pointer py-1 whitespace-nowrap"
            >
              Top 50 Leaderboard
            </button>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("GUIDE")}
              className="hover:text-amber-300 transition-colors cursor-pointer py-1 whitespace-nowrap"
            >
              Field Guide &amp; Flashcards
            </button>
          </div>
        </div>
      </div>

      {/* THE THREE DOORS — EVOLUTION ENGINE GATE */}
      <div className="w-full flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h2 className="font-display text-sm sm:text-base font-extrabold tracking-wider text-amber-300">
            THE THREE DOORS — EVOLUTION ENGINE GATE
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            <span>Unbroken Press Cross-Site Puzzle Hunt</span>
            <span className="mx-1.5 opacity-50" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-emerald-300">
              {unlockedCount}/3 Unlocked
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {DOOR_ENGINES.map((door) => {
            const isUnlocked = Boolean(unlockedDoors[door.id]);
            const accentHover =
              door.id === "heart"
                ? "hover:border-amber-400/90"
                : door.id === "hand"
                ? "hover:border-amber-300/90"
                : "hover:border-emerald-400/90";

            return (
              <button
                key={door.id}
                type="button"
                onClick={() => openDoorModal(door)}
                className={`group relative w-full text-left rounded-2xl bg-[#131B33] hover:bg-[#182342] border ${
                  isUnlocked
                    ? "border-emerald-400/75"
                    : "border-[#c89b3c]/45"
                } ${accentHover} p-4 min-h-[108px] flex items-center gap-3.5 transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400`}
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

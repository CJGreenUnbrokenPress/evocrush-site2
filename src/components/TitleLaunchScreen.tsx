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
import {
  SANCTUM_ENGINE_CLASS,
  SANCTUM_ENGINE_PALETTE,
  SanctumEngineIcon,
  SanctumEngineMedallion,
  SanctumHudShardStrip,
} from "./SanctumEnginePrimitives";

interface TitleLaunchScreenProps {
  bestScore: number;
  masteredCount: number;
  onPlayNow: () => void;
  onNavigateTab: (tab: "LAB" | "LEADERBOARD" | "GUIDE" | "TICKET") => void;
}

type UnlockedDoorsMap = Partial<Record<DoorEngineId, boolean>>;

function loadUnlockedDoors(): UnlockedDoorsMap {
  const doors: UnlockedDoorsMap = {};
  try {
    const raw = localStorage.getItem(EVO_CRUSH_GATE_CONFIG.storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        doors.heart = Boolean(parsed.heart);
        doors.hand = Boolean(parsed.hand);
        doors.brain = Boolean(parsed.brain);
      }
    }
    const rawBypass = localStorage.getItem("unbroken_midway_master_bypasses_v1");
    if (rawBypass) {
      const bp = JSON.parse(rawBypass);
      if (bp && typeof bp === "object") {
        if (bp.heart) doors.heart = true;
        if (bp.hands || bp.hand) doors.hand = true;
        if (bp.brain) doors.brain = true;
      }
    }
    if (localStorage.getItem("unbroken_master_key_heart") === "true") {
      doors.heart = true;
    }
    if (
      localStorage.getItem("unbroken_master_key_hands") === "true" ||
      localStorage.getItem("unbroken_master_key_hand") === "true"
    ) {
      doors.hand = true;
    }
    if (localStorage.getItem("unbroken_master_key_brain") === "true") {
      doors.brain = true;
    }
  } catch {
    // Ignore storage read errors in restricted school iframes
  }
  return doors;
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
 * Canonical Three-Engine Sanctum medallion emblem for the Three Doors gate.
 */
const EngineEmblem: React.FC<{
  id: DoorEngineId;
  unlocked: boolean;
  size?: number;
}> = ({ id, unlocked, size = 54 }) => (
  <SanctumEngineMedallion
    id={id}
    lit={true}
    unlocked={unlocked}
    size={size}
    className={unlocked ? "animate-emblem-glow" : ""}
  />
);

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

  // Sync live if a 1-in-10,000 Carnival Midway Master Key bypass is unlocked during this session
  useEffect(() => {
    const onBypassUnlocked = () => {
      setUnlockedDoors(loadUnlockedDoors());
    };
    window.addEventListener("unbroken:masterBypassUnlocked", onBypassUnlocked);
    return () => {
      window.removeEventListener(
        "unbroken:masterBypassUnlocked",
        onBypassUnlocked
      );
    };
  }, []);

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
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium">
            <span>Unbroken Press Cross-Site Puzzle Hunt</span>
            <SanctumHudShardStrip
              heartUnlocked={Boolean(unlockedDoors.heart)}
              handUnlocked={Boolean(unlockedDoors.hand)}
              brainUnlocked={Boolean(unlockedDoors.brain)}
              iconSize={15}
            />
            <span className="font-mono tabular-nums text-emerald-300 font-bold">
              {unlockedCount}/3 Unlocked
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {DOOR_ENGINES.map((door) => {
            const isUnlocked = Boolean(unlockedDoors[door.id]);
            const palette = SANCTUM_ENGINE_PALETTE[door.id];

            return (
              <button
                key={door.id}
                type="button"
                onClick={() => openDoorModal(door)}
                className={`sanctum-engine-door ${SANCTUM_ENGINE_CLASS[door.id]} group w-full text-center gap-3 focus-visible:outline-2 focus-visible:outline-amber-400`}
                style={
                  isUnlocked
                    ? {
                        borderColor: "#34D399",
                      }
                    : undefined
                }
              >
                <div className="relative z-10 flex items-center justify-center pt-1">
                  <SanctumEngineIcon
                    id={door.id}
                    lit={true}
                    unlocked={isUnlocked}
                  />
                </div>

                <div className="relative z-10 w-full flex flex-col items-center gap-0.5">
                  <span
                    className="text-[11px] font-bold tracking-wider uppercase"
                    style={{ color: palette.glow }}
                  >
                    {door.subLabel}
                    {door.id === EVO_CRUSH_GATE_CONFIG.primaryEngine && (
                      <span className="text-emerald-300 font-semibold">
                        {" "}
                        · Evo Crush
                      </span>
                    )}
                  </span>

                  <p className="font-display text-base sm:text-lg font-extrabold text-white leading-tight">
                    Door {door.roman} — {door.title}
                  </p>

                  <p className="text-xs text-slate-300 leading-snug">
                    {door.domain}
                  </p>
                </div>

                <div className="relative z-10 w-full pt-2.5 border-t border-slate-800/80 flex items-center justify-center gap-1.5 text-xs font-bold">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <Unlock className="w-3.5 h-3.5" />
                      Sanctum Gate Open
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: palette.glow }}
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      Inspect Doorway →
                    </span>
                  )}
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
            className="w-full max-w-lg rounded-2xl border-2 p-5 sm:p-6 shadow-2xl animate-pop-in flex flex-col gap-4"
            style={{
              background:
                "linear-gradient(180deg, var(--sanctum-stone-mid, #161925) 0%, var(--sanctum-obsidian-bg, #0B0D13) 100%)",
              borderColor: justUnlocked
                ? "#34D399"
                : SANCTUM_ENGINE_PALETTE[activeDoor.id].core,
              boxShadow: `0 24px 60px rgba(0,0,0,0.75), 0 0 36px ${SANCTUM_ENGINE_PALETTE[activeDoor.id].core}38`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <EngineEmblem
                  id={activeDoor.id}
                  unlocked={justUnlocked}
                  size={56}
                />
                <div className="min-w-0">
                  <p
                    className="text-xs font-bold tracking-wide"
                    style={{
                      color: SANCTUM_ENGINE_PALETTE[activeDoor.id].glow,
                    }}
                  >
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

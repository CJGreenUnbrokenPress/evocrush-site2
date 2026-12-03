/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  Play,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { DoorEngineId } from "../../config/evoCrushGateConfig";
import {
  loadStarlightQuestState,
  QUEST_COPY,
  QuestLang,
  saveStarlightQuestState,
  StarlightQuestState,
  UNBROKEN_SANCTUM_URL,
  verifyKeystoneShard,
} from "../../config/starlightQuestConfig";
import { MIDNIGHT_PASTURE_COPY } from "../../config/midnightPastureConfig";
import { midnightPastureAudio } from "../../utils/midnightPastureAudio";
import { starlightAudio } from "../../utils/starlightAudio";
import { CandyIcon } from "../CandyIcon";
import { DucksInARowGame } from "./DucksInARowGame";
import {
  DriveInEngineIcon,
  UnbrokenAnvilTokenSvg,
  WinterAcornsJarSvg,
} from "./EngineDoorIcons";
import {
  SANCTUM_ENGINE_CLASS,
  SANCTUM_ENGINE_PALETTE,
  SanctumEngineIcon,
  SanctumHudShardStrip,
  SanctumShardBadge,
} from "../SanctumEnginePrimitives";
import { BrainChamberOverlay } from "./BrainChamberOverlay";
import { HandChamberOverlay } from "./HandChamberOverlay";
import { HeartChamberOverlay } from "./HeartChamberOverlay";
import { DriveInMarqueeIcon, RetroCrtTvIcon } from "./RetroBroadcastPrimitives";
import { StarlightDriveInCanvas } from "./StarlightDriveInCanvas";

export type StarlightOverlayView = "CURTAIN" | "DRIVE_IN";

interface StarlightQuestOverlayProps {
  initialView: StarlightOverlayView;
  hasActiveSession: boolean;
  bestScore: number;
  masteredCount: number;
  onPlayEvoCrush: () => void;
  onDismissToCurrentView: () => void;
}

const DOOR_ORDER: readonly DoorEngineId[] = ["heart", "hand", "brain"];

export const StarlightQuestOverlay: React.FC<StarlightQuestOverlayProps> = ({
  initialView,
  hasActiveSession,
  bestScore,
  masteredCount,
  onPlayEvoCrush,
  onDismissToCurrentView,
}) => {
  const [view, setView] = useState<StarlightOverlayView>(initialView);
  const [questState, setQuestState] = useState<StarlightQuestState>(() =>
    loadStarlightQuestState()
  );
  // Start muted by default for zero-surprise classroom audio; unmuting plays Clair de Lune + desert wind + 60Hz hum
  const [audioMuted, setAudioMuted] = useState<boolean>(true);
  const [activeRelic, setActiveRelic] = useState<"acorns" | "anvil" | null>(
    null
  );
  const [heartChamberOpen, setHeartChamberOpen] = useState<boolean>(false);
  const [handChamberOpen, setHandChamberOpen] = useState<boolean>(false);
  const [brainChamberOpen, setBrainChamberOpen] = useState<boolean>(false);
  const [chamberInitialStage, setChamberInitialStage] = useState<
    "LAYER1" | "PASTURE"
  >("LAYER1");
  const [activeAirlock, setActiveAirlock] = useState<DoorEngineId | null>(null);
  const [shardInput, setShardInput] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [airlockError, setAirlockError] = useState<string | null>(null);
  const [airlockVerifiedNow, setAirlockVerifiedNow] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const lang = questState.lang;
  const copy = QUEST_COPY[lang];
  const curtainCopy = QUEST_COPY.en.curtain;
  const curtainDoorsCopy = QUEST_COPY.en.doors;

  // Sync view if caller opens directly to DRIVE_IN vs CURTAIN
  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  // Persist state to unbroken_ec_quest_v1 (and sync unlocked doors)
  useEffect(() => {
    saveStarlightQuestState(questState);
  }, [questState]);

  // Live-sync if a 1-in-10,000 Carnival Midway Master Key bypass unlocks an Engine Door
  useEffect(() => {
    const onBypassUnlocked = () => {
      setQuestState(loadStarlightQuestState());
    };
    window.addEventListener("unbroken:masterBypassUnlocked", onBypassUnlocked);
    return () => {
      window.removeEventListener(
        "unbroken:masterBypassUnlocked",
        onBypassUnlocked
      );
    };
  }, []);

  // Cleanly manage Drive-In Web Audio lifecycle so Evo Crush audio/speech and Chamber II audio never clash
  useEffect(() => {
    if (
      view === "DRIVE_IN" &&
      !heartChamberOpen &&
      !handChamberOpen &&
      !brainChamberOpen &&
      !audioMuted
    ) {
      starlightAudio.startAmbience();
    } else {
      starlightAudio.stopAmbience();
    }
    return () => {
      starlightAudio.stopAmbience();
    };
  }, [audioMuted, brainChamberOpen, handChamberOpen, heartChamberOpen, view]);

  // Escape-key handling for modals & overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (heartChamberOpen) {
        e.preventDefault();
        setHeartChamberOpen(false);
        return;
      }
      if (handChamberOpen) {
        e.preventDefault();
        setHandChamberOpen(false);
        return;
      }
      if (brainChamberOpen) {
        e.preventDefault();
        setBrainChamberOpen(false);
        return;
      }
      if (activeAirlock) {
        e.preventDefault();
        setActiveAirlock(null);
        setShardInput("");
        setShowHint(false);
        setAirlockError(null);
        return;
      }
      if (activeRelic) {
        e.preventDefault();
        setActiveRelic(null);
        return;
      }
      if (hasActiveSession) {
        e.preventDefault();
        starlightAudio.stopAmbience();
        onDismissToCurrentView();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeAirlock,
    activeRelic,
    brainChamberOpen,
    handChamberOpen,
    hasActiveSession,
    heartChamberOpen,
    onDismissToCurrentView,
  ]);

  const setLang = (nextLang: QuestLang) => {
    setQuestState((prev) => ({ ...prev, lang: nextLang }));
  };

  const toggleCalmLights = () => {
    setQuestState((prev) => ({ ...prev, calmLights: !prev.calmLights }));
  };

  const toggleDriveInAudio = () => {
    setAudioMuted((prev) => !prev);
  };

  const handleDucksSolved = useCallback(() => {
    setQuestState((prev) =>
      prev.ducksSolved ? prev : { ...prev, ducksSolved: true }
    );
  }, []);

  const openRelic = (relic: "acorns" | "anvil") => {
    starlightAudio.playDuckQuackChime(audioMuted, relic === "acorns" ? 1 : 3);
    setActiveRelic(relic);
    setQuestState((prev) => ({
      ...prev,
      easterEggsFound: {
        ...prev.easterEggsFound,
        [relic]: true,
      },
    }));
  };

  const openAirlock = (doorId: DoorEngineId) => {
    if (!questState.ducksSolved && !questState.unlockedDoors[doorId]) {
      return;
    }
    setChamberInitialStage("LAYER1");
    if (doorId === "heart") {
      starlightAudio.stopAmbience();
      setHeartChamberOpen(true);
      return;
    }
    if (doorId === "hand") {
      starlightAudio.stopAmbience();
      setHandChamberOpen(true);
      return;
    }
    if (doorId === "brain") {
      starlightAudio.stopAmbience();
      setBrainChamberOpen(true);
      return;
    }
    starlightAudio.playSplash(audioMuted);
    setActiveAirlock(doorId);
    setShardInput("");
    setShowHint(false);
    setAirlockError(null);
    setAirlockVerifiedNow(Boolean(questState.unlockedDoors[doorId]));
    window.setTimeout(() => {
      if (!questState.unlockedDoors[doorId]) {
        inputRef.current?.focus();
      }
    }, 60);
  };

  const handleHeartCheckersSolved = useCallback(() => {
    setQuestState((prev) =>
      prev.heartCheckersSolved ? prev : { ...prev, heartCheckersSolved: true }
    );
  }, []);

  const handleHeartShardMinted = useCallback((shard: string) => {
    setQuestState((prev) => ({
      ...prev,
      heartCheckersSolved: true,
      heartShard: shard,
      unlockedDoors: {
        ...prev.unlockedDoors,
        heart: true,
      },
    }));
  }, []);

  const handleHandSlideSolved = useCallback(() => {
    setQuestState((prev) =>
      prev.handSlideSolved ? prev : { ...prev, handSlideSolved: true }
    );
  }, []);

  const handleHandShardMinted = useCallback((shard: string) => {
    setQuestState((prev) => ({
      ...prev,
      handSlideSolved: true,
      handShard: shard,
      unlockedDoors: {
        ...prev.unlockedDoors,
        hand: true,
      },
    }));
  }, []);

  const handleBrainTowerSolved = useCallback(() => {
    setQuestState((prev) =>
      prev.brainTowerSolved ? prev : { ...prev, brainTowerSolved: true }
    );
  }, []);

  const handleBrainShardMinted = useCallback((shard: string) => {
    setQuestState((prev) => ({
      ...prev,
      brainTowerSolved: true,
      brainShard: shard,
      unlockedDoors: {
        ...prev.unlockedDoors,
        brain: true,
      },
    }));
  }, []);

  const closeAirlock = () => {
    setActiveAirlock(null);
    setShardInput("");
    setShowHint(false);
    setAirlockError(null);
    setAirlockVerifiedNow(false);
  };

  const handleVerifyShard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAirlock || isChecking) return;

    if (!shardInput.trim()) {
      setAirlockError(copy.airlock.emptyError);
      inputRef.current?.focus();
      return;
    }

    setIsChecking(true);
    try {
      const ok = await verifyKeystoneShard(activeAirlock, shardInput);
      if (ok) {
        setQuestState((prev) => ({
          ...prev,
          unlockedDoors: {
            ...prev.unlockedDoors,
            [activeAirlock]: true,
          },
        }));
        setAirlockError(null);
        setAirlockVerifiedNow(true);
        starlightAudio.playBoothPowerUp(audioMuted);
      } else {
        setAirlockError(copy.airlock.mismatchError);
        inputRef.current?.focus();
      }
    } catch {
      setAirlockError(copy.airlock.cryptoError);
    } finally {
      setIsChecking(false);
    }
  };

  const openPastureReplay = (doorId: DoorEngineId) => {
    starlightAudio.stopAmbience();
    setChamberInitialStage("PASTURE");
    if (doorId === "heart") {
      setHeartChamberOpen(true);
    } else if (doorId === "hand") {
      setHandChamberOpen(true);
    } else if (doorId === "brain") {
      setBrainChamberOpen(true);
    }
  };

  const handleLaunchGame = () => {
    starlightAudio.stopAmbience();
    midnightPastureAudio.stop();
    onPlayEvoCrush();
  };

  // Reusable EN | ES Segmented Pill Switch
  const LangSwitch = (
    <div
      className="inline-flex items-center p-1 rounded-full bg-[#090F22] border border-slate-700/90 shrink-0"
      role="group"
      aria-label="Language Switch"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          lang === "en"
            ? "bg-amber-400 text-slate-950"
            : "text-slate-300 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("es")}
        aria-pressed={lang === "es"}
        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          lang === "es"
            ? "bg-amber-400 text-slate-950"
            : "text-slate-300 hover:text-white"
        }`}
      >
        ES
      </button>
    </div>
  );

  const activeDoorCopy = activeAirlock ? copy.doors[activeAirlock] : null;

  return (
    <div
      data-starlight-quest-root="true"
      className="fixed inset-0 z-[95] overflow-y-auto bg-[#060916]/96 backdrop-blur-md text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label={
        view === "CURTAIN" ? curtainCopy.title : copy.vestibule.title
      }
    >
      {/* Subtle WCAG-safe (< 0.4 Hz) gentle pulse keyframes for illuminated Exit Doors */}
      <style>{`
        @keyframes sq-gentle-glow {
          0%, 100% { opacity: 0.92; }
          50% { opacity: 1; }
        }
        .sq-door-breathe {
          animation: sq-gentle-glow 3.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sq-door-breathe {
            animation: none;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* PART A: ENGLISH-ONLY THRESHOLD CURTAIN (ROOT ENTRY)               */}
      {/* ================================================================= */}
      {view === "CURTAIN" && (
        <div className="min-h-screen w-full flex flex-col items-center justify-between px-4 py-5 sm:px-6 sm:py-7 evo-lab-atmosphere">
          {/* Top Utility Strip */}
          <div className="w-full max-w-4xl flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-amber-200/90 truncate">
              {curtainCopy.eyebrow}
            </span>
            {hasActiveSession && (
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    starlightAudio.stopAmbience();
                    onDismissToCurrentView();
                  }}
                  className="evo-btn-tactile inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  {curtainCopy.returnToGame}
                </button>
              </div>
            )}
          </div>

          {/* Center Layout: 75% Visual Weight Primary PLAY NOW + Compact Secondary Quest Portal */}
          <div className="w-full max-w-4xl my-auto py-5 flex flex-col gap-5">
            {/* PRIMARY ACTION (~75% VISUAL WEIGHT): ZERO-FRICTION CLASSROOM LAUNCH */}
            <div className="w-full evo-panel rounded-3xl border-2 border-amber-400/55 px-6 py-7 sm:px-10 sm:py-9 text-center shadow-[0_28px_75px_rgba(0,0,0,0.65),0_0_55px_rgba(245,158,11,0.14)] flex flex-col items-center gap-4">
              <div
                className="flex items-center justify-center gap-3 sm:gap-5 animate-float-gentle"
                aria-hidden="true"
              >
                <CandyIcon vocabId={0} size={50} />
                <CandyIcon vocabId={2} size={58} />
                <CandyIcon vocabId={6} size={50} />
                <CandyIcon vocabId={9} size={50} />
              </div>

              <div className="max-w-2xl">
                <h1
                  className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.05] drop-shadow-sm"
                  style={{ textWrap: "balance" }}
                >
                  {curtainCopy.title}
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-slate-200/90 leading-relaxed">
                  {curtainCopy.subtitle}
                </p>
                {(masteredCount > 0 || bestScore > 0) && (
                  <p className="mt-2 text-xs font-mono font-bold tabular-nums text-amber-200/95">
                    {masteredCount > 0 && (
                      <span className="text-emerald-300">
                        {curtainCopy.statsMastered(masteredCount)}
                      </span>
                    )}
                    {masteredCount > 0 && bestScore > 0 && (
                      <span className="mx-2 text-slate-500" aria-hidden="true">
                        ·
                      </span>
                    )}
                    {bestScore > 0 && (
                      <span className="text-amber-300">
                        {curtainCopy.statsBest(bestScore)}
                      </span>
                    )}
                  </p>
                )}
              </div>

              {/* GIANT GLOWING 3D-BEVELED PLAY NOW BUTTON */}
              <div className="w-full max-w-2xl pt-1.5 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={handleLaunchGame}
                  className="evo-btn-amber evo-cta-sheen w-full min-h-[70px] sm:min-h-[78px] px-6 sm:px-10 py-4 rounded-2xl text-slate-950 font-display text-lg sm:text-2xl font-black tracking-wide cursor-pointer flex items-center justify-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-slate-950 text-slate-950 shrink-0" />
                  <span>{curtainCopy.playPrimary}</span>
                </button>
                <p className="text-xs text-slate-300/90 max-w-xl leading-snug">
                  {curtainCopy.playSub}
                </p>
              </div>
            </div>

            {/* SECONDARY QUEST PORTAL (~25% WEIGHT): STARLIGHT LAB DRIVE-IN */}
            <div className="w-full evo-panel rounded-2xl border border-indigo-400/40 px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <h2 className="font-display text-sm sm:text-base font-extrabold tracking-wide text-amber-200 leading-snug inline-flex items-center gap-2">
                  <DriveInMarqueeIcon size={24} className="shrink-0" />
                  <span>{curtainCopy.portalTitle}</span>
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                  {curtainCopy.portalDesc}
                </p>

                {/* Three Engine Status Sockets: Canonical Sanctum Badges */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {DOOR_ORDER.map((id) => {
                    const hasChamberShard =
                      (id === "heart" && Boolean(questState.heartShard)) ||
                      (id === "hand" && Boolean(questState.handShard)) ||
                      (id === "brain" && Boolean(questState.brainShard));
                    const isLit = Boolean(questState.unlockedDoors[id] || hasChamberShard);
                    const label = curtainDoorsCopy[id].accentLabel;
                    return (
                      <SanctumShardBadge
                        key={id}
                        id={id}
                        label={label}
                        statusText={
                          isLit
                            ? curtainCopy.socketOpen
                            : curtainCopy.socketSealed
                        }
                        unlocked={isLit}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
                <button
                  type="button"
                  onClick={() => setView("DRIVE_IN")}
                  className="evo-btn-tactile inline-flex items-center justify-center gap-2 flex-1 lg:flex-initial min-h-[46px] px-5 py-2.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-300/65 text-indigo-100 text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap shadow-[0_0_20px_rgba(99,102,241,0.18)]"
                >
                  <DriveInMarqueeIcon size={20} className="shrink-0" />
                  <span>{curtainCopy.portalCta}</span>
                </button>
                <a
                  href={UNBROKEN_SANCTUM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="evo-btn-tactile inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold whitespace-nowrap"
                >
                  {curtainCopy.sanctumLink}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 text-center">
            © 2026 CJ Green and Unbroken Press LLC. All rights reserved.
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* HEART CHAMBER II ("THE PROJECTIONIST'S GREEN-ROOM & LOOM")        */}
      {/* ================================================================= */}
      {view === "DRIVE_IN" && heartChamberOpen && (
        <HeartChamberOverlay
          lang={lang}
          calmLights={questState.calmLights}
          audioMuted={audioMuted}
          checkersSolved={questState.heartCheckersSolved}
          existingHeartShard={questState.heartShard}
          initialStage={
            chamberInitialStage === "PASTURE" ? "PASTURE" : "CHAMBER"
          }
          onChangeLang={setLang}
          onToggleCalmLights={toggleCalmLights}
          onToggleAudioMuted={toggleDriveInAudio}
          onCheckersSolved={handleHeartCheckersSolved}
          onShardMinted={handleHeartShardMinted}
          onBackToDriveIn={() => {
            midnightPastureAudio.stop();
            setChamberInitialStage("LAYER1");
            setHeartChamberOpen(false);
          }}
          onPlayEvoCrush={handleLaunchGame}
        />
      )}

      {/* ================================================================= */}
      {/* HAND CHAMBER II ("THE CONCESSION WORKSHOP & CRAFT SCALE")         */}
      {/* ================================================================= */}
      {view === "DRIVE_IN" && handChamberOpen && (
        <HandChamberOverlay
          lang={lang}
          calmLights={questState.calmLights}
          audioMuted={audioMuted}
          slideSolved={questState.handSlideSolved}
          existingHandShard={questState.handShard}
          initialStage={
            chamberInitialStage === "PASTURE" ? "PASTURE" : "CHAMBER"
          }
          onChangeLang={setLang}
          onToggleCalmLights={toggleCalmLights}
          onToggleAudioMuted={toggleDriveInAudio}
          onSlideSolved={handleHandSlideSolved}
          onShardMinted={handleHandShardMinted}
          onBackToDriveIn={() => {
            midnightPastureAudio.stop();
            setChamberInitialStage("LAYER1");
            setHandChamberOpen(false);
          }}
          onPlayEvoCrush={handleLaunchGame}
        />
      )}

      {/* ================================================================= */}
      {/* BRAIN CHAMBER II ("THE ROOFTOP RADIO BOOTH & SELECTION SPLICER")  */}
      {/* ================================================================= */}
      {view === "DRIVE_IN" && brainChamberOpen && (
        <BrainChamberOverlay
          lang={lang}
          calmLights={questState.calmLights}
          audioMuted={audioMuted}
          towerSolved={questState.brainTowerSolved}
          existingBrainShard={questState.brainShard}
          initialStage={
            chamberInitialStage === "PASTURE" ? "PASTURE" : "BOOTH"
          }
          onChangeLang={setLang}
          onToggleCalmLights={toggleCalmLights}
          onToggleAudioMuted={toggleDriveInAudio}
          onTowerSolved={handleBrainTowerSolved}
          onShardMinted={handleBrainShardMinted}
          onBackToDriveIn={() => {
            midnightPastureAudio.stop();
            setChamberInitialStage("LAYER1");
            setBrainChamberOpen(false);
          }}
          onPlayEvoCrush={handleLaunchGame}
        />
      )}

      {/* ================================================================= */}
      {/* PART B: THE STARLIGHT DRIVE-IN VESTIBULE & THREE ENGINE DOORS     */}
      {/* ================================================================= */}
      {view === "DRIVE_IN" &&
        !heartChamberOpen &&
        !handChamberOpen &&
        !brainChamberOpen && (
        <div className="min-h-screen w-full flex flex-col bg-[#080C1C]">
          {/* Top Sticky Controls Bar */}
          <div className="sticky top-0 z-20 border-b border-slate-800/90 bg-[#0B1024]/95 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setView("CURTAIN")}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {copy.vestibule.backToCurtain}
                </button>
                <div className="min-w-0 hidden sm:flex items-center gap-2.5">
                  <DriveInMarqueeIcon size={28} className="shrink-0" />
                  <div className="min-w-0">
                    <h2 className="font-display text-sm sm:text-base font-extrabold text-amber-200 truncate">
                      {copy.vestibule.title}
                    </h2>
                    <p className="text-[11px] text-slate-400 truncate">
                      {copy.vestibule.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SanctumHudShardStrip
                  heartUnlocked={Boolean(
                    questState.unlockedDoors.heart || questState.heartShard
                  )}
                  handUnlocked={Boolean(
                    questState.unlockedDoors.hand || questState.handShard
                  )}
                  brainUnlocked={Boolean(
                    questState.unlockedDoors.brain || questState.brainShard
                  )}
                  iconSize={16}
                />

                {LangSwitch}

                <button
                  type="button"
                  onClick={toggleCalmLights}
                  aria-pressed={questState.calmLights}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    questState.calmLights
                      ? "bg-indigo-500/30 border-indigo-300/70 text-indigo-100"
                      : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200"
                  }`}
                >
                  {questState.calmLights
                    ? copy.vestibule.calmLightsOn
                    : copy.vestibule.calmLightsOff}
                </button>

                <button
                  type="button"
                  onClick={toggleDriveInAudio}
                  aria-pressed={!audioMuted}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    !audioMuted
                      ? "bg-amber-400 text-slate-950 border-amber-200 font-bold"
                      : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200"
                  }`}
                >
                  {audioMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      {copy.vestibule.audioMuted}
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-slate-950" />
                      {copy.vestibule.audioPlaying}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleLaunchGame}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                  {copy.vestibule.backToEvoCrush}
                </button>
              </div>
            </div>
          </div>

          {/* Main Vestibule Content */}
          <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col gap-6">
            {/* 1. Nocturnal Desert Drive-In Screen & 1902 Silent Cinema */}
            <section className="flex flex-col gap-2">
              <StarlightDriveInCanvas
                calmLights={questState.calmLights}
                boothPowered={questState.ducksSolved}
                lang={lang}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <RetroCrtTvIcon size={18} accent="amber" className="shrink-0" />
                  <span>{copy.vestibule.cinemaCaption}</span>
                </span>
                <span
                  className={`font-semibold ${
                    questState.ducksSolved
                      ? "text-emerald-300"
                      : "text-amber-300/90"
                  }`}
                >
                  {questState.ducksSolved
                    ? copy.vestibule.boothPowered
                    : copy.vestibule.boothStandby}
                </span>
              </div>
            </section>

            {/* 2. Concession Counter: Ducks-in-a-Row Barrier Game + Unbroken Press Easter Eggs */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 8 cols: Ducks-in-a-Row Tactile Water-Trough Mini-Game */}
              <div className="lg:col-span-8">
                <DucksInARowGame
                  lang={lang}
                  calmLights={questState.calmLights}
                  muted={audioMuted}
                  alreadySolved={questState.ducksSolved}
                  onSolved={handleDucksSolved}
                />
              </div>

              {/* Right 4 cols: Concession Counter Relics (Hey Clanker Winter Acorns + Cold-Iron Anvil Token) */}
              <div className="lg:col-span-4 rounded-2xl bg-[#111932] border border-slate-700/80 p-4 sm:p-5 flex flex-col gap-3.5">
                <div>
                  <h3 className="font-display text-base font-extrabold text-amber-200">
                    {copy.vestibule.counterTitle}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {copy.vestibule.counterNote}
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                  {/* Easter Egg #1: Hey Clanker Winter Acorns */}
                  <button
                    type="button"
                    onClick={() => openRelic("acorns")}
                    className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer flex items-center gap-3 min-h-[76px] ${
                      activeRelic === "acorns"
                        ? "bg-amber-950/45 border-amber-400/80"
                        : "bg-[#0B1021]/90 hover:bg-[#162040] border-slate-700/90"
                    }`}
                  >
                    <div className="shrink-0">
                      <WinterAcornsJarSvg size={48} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-amber-100 leading-snug">
                        {copy.vestibule.acornsLabel}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        Hey Clanker · Enough Is Enough
                      </p>
                    </div>
                  </button>

                  {/* Easter Egg #2: Cold-Iron Unbroken Mark Anvil Token */}
                  <button
                    type="button"
                    onClick={() => openRelic("anvil")}
                    className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer flex items-center gap-3 min-h-[76px] ${
                      activeRelic === "anvil"
                        ? "bg-amber-950/45 border-amber-400/80"
                        : "bg-[#0B1021]/90 hover:bg-[#162040] border-slate-700/90"
                    }`}
                  >
                    <div className="shrink-0">
                      <UnbrokenAnvilTokenSvg size={48} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                        {copy.vestibule.anvilLabel}
                      </p>
                      <p className="text-[11px] text-amber-300/90 truncate">
                        {copy.vestibule.anvilStamp}
                      </p>
                    </div>
                  </button>
                </div>

                {/* Inline Relic Story Inspection Card */}
                {activeRelic && (
                  <div className="rounded-xl bg-[#0B1021] border border-amber-400/50 p-3.5 flex flex-col gap-2 animate-pop-in">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-extrabold text-amber-300">
                        {activeRelic === "acorns"
                          ? copy.vestibule.acornsTitle
                          : copy.vestibule.anvilTitle}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveRelic(null)}
                        className="text-slate-400 hover:text-white cursor-pointer p-0.5"
                        aria-label={copy.vestibule.closeNote}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {activeRelic === "acorns"
                        ? copy.vestibule.acornsStory
                        : copy.vestibule.anvilStory}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* 3. Three Illuminated Drive-In Exit Doors (Heart, Hand, Brain) */}
            <section className="flex flex-col gap-3.5 pb-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-white">
                    {copy.vestibule.doorsHeading}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed max-w-2xl">
                    {questState.ducksSolved
                      ? copy.vestibule.doorsSubReady
                      : copy.vestibule.doorsSubLocked}
                  </p>
                </div>

                <a
                  href={UNBROKEN_SANCTUM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap"
                >
                  {copy.vestibule.sanctumFooterLink}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {DOOR_ORDER.map((doorId) => {
                  const doorCopy = copy.doors[doorId];
                  const isVerified = Boolean(questState.unlockedDoors[doorId]);
                  const hasChamberShard =
                    (doorId === "heart" && Boolean(questState.heartShard)) ||
                    (doorId === "hand" && Boolean(questState.handShard)) ||
                    (doorId === "brain" && Boolean(questState.brainShard));
                  const isDoorUnlocked = isVerified || hasChamberShard;
                  const isBayLit = questState.ducksSolved || isDoorUnlocked;
                  const palette = SANCTUM_ENGINE_PALETTE[doorId];

                  return (
                    <div key={doorId} className="flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={!isBayLit}
                        onClick={() => openAirlock(doorId)}
                        className={`sanctum-engine-door ${SANCTUM_ENGINE_CLASS[doorId]} group w-full flex-1 text-center gap-3.5 ${
                          isBayLit
                            ? "cursor-pointer"
                            : "opacity-55 cursor-not-allowed grayscale-[45%]"
                        }`}
                        style={{
                          ...(questState.calmLights || !isBayLit
                            ? { animation: "none" }
                            : {}),
                          ...(isDoorUnlocked
                            ? { borderColor: "#34D399" }
                            : {}),
                        }}
                      >
                        {/* Official Canonical 72x72 Engine Medallion SVG */}
                        <div className="relative z-10 flex items-center justify-center pt-1">
                          <SanctumEngineIcon
                            id={doorId}
                            lit={isBayLit}
                            unlocked={isDoorUnlocked}
                          />
                        </div>

                        <div className="relative z-10 w-full text-center flex flex-col gap-0.5">
                          <p
                            className="text-[11px] font-bold tracking-wider uppercase"
                            style={{
                              color: isBayLit ? palette.glow : "#64748B",
                            }}
                          >
                            {doorCopy.badgeText}
                          </p>
                          <p className="font-display text-lg font-extrabold text-white leading-tight">
                            {doorCopy.name}
                          </p>
                          <p className="text-xs text-slate-300 truncate">
                            {doorCopy.subtitle}
                          </p>
                        </div>

                        <div className="relative z-10 w-full pt-2.5 border-t border-slate-800/80 flex items-center justify-center gap-2 text-xs font-bold">
                          {doorId === "heart" && questState.heartShard ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300">
                              <Unlock className="w-3.5 h-3.5" />
                              {lang === "es"
                                ? "COMPLETADA · Entrar a Cámara II"
                                : "CLEARED · Enter Heart Chamber II"}
                            </span>
                          ) : doorId === "hand" && questState.handShard ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300">
                              <Unlock className="w-3.5 h-3.5" />
                              {lang === "es"
                                ? "COMPLETADA · Entrar a Cámara II"
                                : "CLEARED · Enter Hand Chamber II"}
                            </span>
                          ) : doorId === "brain" && questState.brainShard ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300">
                              <Unlock className="w-3.5 h-3.5" />
                              {lang === "es"
                                ? "COMPLETADA · Entrar a Cámara II"
                                : "CLEARED · Enter Brain Chamber II"}
                            </span>
                          ) : isVerified ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300">
                              <Unlock className="w-3.5 h-3.5" />
                              {copy.vestibule.doorOpenAction}
                            </span>
                          ) : isBayLit ? (
                            <span
                              className="inline-flex items-center gap-1.5"
                              style={{ color: palette.glow }}
                            >
                              <Lock className="w-3.5 h-3.5" />
                              {doorId === "heart"
                                ? lang === "es"
                                  ? "Entrar a Cámara del Corazón II"
                                  : "Enter Heart Chamber II"
                                : doorId === "hand"
                                ? lang === "es"
                                  ? "Entrar a Cámara de la Mano II"
                                  : "Enter Hand Chamber II"
                                : doorId === "brain"
                                ? lang === "es"
                                  ? "Entrar a Cámara del Cerebro II"
                                  : "Enter Brain Chamber II"
                                : copy.vestibule.doorLockedAction}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-slate-400">
                              <Lock className="w-3.5 h-3.5" />
                              {copy.vestibule.doorAwaitingDucks}
                            </span>
                          )}
                        </div>
                      </button>

                      {/* Optional Replay Ranch Layer button on cleared doors (preserves saved HRT2/HND2/BRN2 shard) */}
                      {hasChamberShard && (
                        <button
                          type="button"
                          onClick={() => openPastureReplay(doorId)}
                          className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-950/65 hover:bg-amber-900/80 border border-amber-400/55 text-amber-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {MIDNIGHT_PASTURE_COPY[lang].replayRanchBtn} →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* BILINGUAL ENGINE AIRLOCK PANEL MODAL (SHA-256 VERIFICATION)       */}
      {/* ================================================================= */}
      {activeAirlock && activeDoorCopy && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center bg-[#040712]/88 backdrop-blur-sm p-4"
          onClick={closeAirlock}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sq-airlock-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl border-2 p-5 sm:p-6 shadow-2xl animate-pop-in flex flex-col gap-4"
            style={{
              background:
                "linear-gradient(180deg, var(--sanctum-stone-mid, #161925) 0%, var(--sanctum-obsidian-bg, #0B0D13) 100%)",
              borderColor: airlockVerifiedNow
                ? "#34D399"
                : SANCTUM_ENGINE_PALETTE[activeAirlock].core,
              boxShadow: `0 24px 60px rgba(0,0,0,0.78), 0 0 38px ${SANCTUM_ENGINE_PALETTE[activeAirlock].core}38`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <DriveInEngineIcon
                  id={activeAirlock}
                  lit={true}
                  verified={airlockVerifiedNow}
                  size={56}
                />
                <div className="min-w-0">
                  <p
                    className="text-xs font-bold tracking-wide"
                    style={{
                      color: SANCTUM_ENGINE_PALETTE[activeAirlock].glow,
                    }}
                  >
                    {copy.airlock.kicker}
                  </p>
                  <h2
                    id="sq-airlock-title"
                    className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight"
                  >
                    {activeDoorCopy.airlockTitle}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {LangSwitch}
                <button
                  type="button"
                  onClick={closeAirlock}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                  aria-label={copy.airlock.closeBtn}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Engine Lore */}
            <p className="text-sm text-slate-200 leading-relaxed bg-[#090E20] border border-slate-800 rounded-xl p-4">
              {activeDoorCopy.lore}
            </p>

            {/* Verified Confirmation OR SHA-256 Keystone Shard Input */}
            {airlockVerifiedNow ? (
              <div className="rounded-xl bg-emerald-950/55 border border-emerald-400/65 p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{copy.airlock.unlockedHeading}</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {copy.airlock.unlockedBody}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={UNBROKEN_SANCTUM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-extrabold transition-colors whitespace-nowrap"
                  >
                    {copy.airlock.sanctumCta}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setAirlockVerifiedNow(false);
                      setShardInput("");
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {copy.airlock.reenterBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  void handleVerifyShard(e);
                }}
                className="flex flex-col gap-3"
              >
                <div>
                  <label
                    htmlFor="sq-keystone-shard-input"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    {copy.airlock.inputLabel}
                  </label>
                  <input
                    ref={inputRef}
                    id="sq-keystone-shard-input"
                    type="text"
                    value={shardInput}
                    onChange={(e) => {
                      setShardInput(e.target.value);
                      if (airlockError) setAirlockError(null);
                    }}
                    placeholder={activeDoorCopy.placeholder}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="w-full min-h-[48px] rounded-xl bg-[#090E20] border border-slate-700 focus:border-amber-400 focus:outline-none px-4 py-2.5 text-sm sm:text-base text-white placeholder:text-slate-500 font-medium"
                  />
                </div>

                {airlockError && (
                  <p
                    className="text-xs font-semibold text-rose-300 bg-rose-950/50 border border-rose-500/50 rounded-lg px-3 py-2"
                    role="alert"
                  >
                    {airlockError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    aria-expanded={showHint}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-300" />
                    {showHint
                      ? copy.airlock.hideHint
                      : copy.airlock.revealHint}
                  </button>

                  <button
                    type="submit"
                    disabled={isChecking}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Unlock className="w-4 h-4" />
                    {isChecking
                      ? copy.airlock.verifyingBtn
                      : copy.airlock.verifyBtn}
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-xl bg-amber-950/40 border border-amber-500/45 px-3.5 py-2.5 text-xs text-amber-100 leading-relaxed">
                    <strong className="text-amber-300">
                      {copy.airlock.hintPrefix}
                    </strong>{" "}
                    {activeDoorCopy.hint}
                  </div>
                )}
              </form>
            )}

            {/* Footer with Safe Sanctum Bridge Link & Close Button */}
            <div className="pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <a
                href={UNBROKEN_SANCTUM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap"
              >
                {copy.airlock.sanctumCta}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={closeAirlock}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {copy.airlock.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

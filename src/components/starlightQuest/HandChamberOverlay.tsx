/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Lock,
  Play,
  RotateCcw,
  Scale,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  HAND_CHAMBER_COPY,
  mintHandShardII,
  PouchId,
  ScaleZone,
} from "../../config/handChamberConfig";
import { LIVING_ARCH_URL } from "../../config/heartChamberConfig";
import {
  QuestLang,
  UNBROKEN_SANCTUM_URL,
} from "../../config/starlightQuestConfig";
import { handChamberAudio } from "../../utils/handChamberAudio";
import { BrassSlidePuzzle } from "./BrassSlidePuzzle";
import { DriveInEngineIcon } from "./EngineDoorIcons";
import {
  SanctumDecoyIcon,
  SanctumEngineIcon,
} from "../SanctumEnginePrimitives";
import {
  CargoCraneCrtCanvas,
  ChefHatDuckSvg,
  ClankerChalkboardSvg,
  ClerestoryEdisonCanvas,
  GildedStrongboxSvg,
  HighwayScalesDetourCanvas,
} from "./HandChamberMedia";
import { MidnightPastureLayer } from "./MidnightPastureLayer";
import { RetroCrtTvIcon } from "./RetroBroadcastPrimitives";
import { MIDNIGHT_PASTURE_COPY } from "../../config/midnightPastureConfig";
import { midnightPastureAudio } from "../../utils/midnightPastureAudio";

type HandStage =
  | "CHAMBER"
  | "DETOUR_OFFICE"
  | "DETOUR_ANNEX"
  | "PASTURE"
  | "RELIQUARY";

interface HandChamberOverlayProps {
  lang: QuestLang;
  calmLights: boolean;
  audioMuted: boolean;
  slideSolved: boolean;
  existingHandShard: string | null;
  initialStage?: "CHAMBER" | "PASTURE";
  onChangeLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onToggleAudioMuted: () => void;
  onSlideSolved: () => void;
  onShardMinted: (shard: string) => void;
  onBackToDriveIn: () => void;
  onPlayEvoCrush: () => void;
}

const INITIAL_PLACEMENTS: Record<PouchId, ScaleZone> = {
  corn: "TRAY",
  barley: "TRAY",
  tepary: "TRAY",
  squash: "TRAY",
  gold: "TRAY",
  chaff: "TRAY",
};

export const HandChamberOverlay: React.FC<HandChamberOverlayProps> = ({
  lang,
  calmLights,
  audioMuted,
  slideSolved,
  existingHandShard,
  initialStage = "CHAMBER",
  onChangeLang,
  onToggleCalmLights,
  onToggleAudioMuted,
  onSlideSolved,
  onShardMinted,
  onBackToDriveIn,
  onPlayEvoCrush,
}) => {
  const copy = HAND_CHAMBER_COPY[lang];
  const pastureCopy = MIDNIGHT_PASTURE_COPY[lang];

  const [stage, setStage] = useState<HandStage>(initialStage);
  const [activeProp, setActiveProp] = useState<"strongbox" | "chalkboard" | null>(
    null
  );
  const [placements, setPlacements] = useState<Record<PouchId, ScaleZone>>({
    ...INITIAL_PLACEMENTS,
  });
  const [draggedPouch, setDraggedPouch] = useState<PouchId | null>(null);
  const [returnedFromDetour, setReturnedFromDetour] = useState<boolean>(false);
  const [mintedShard, setMintedShard] = useState<string | null>(
    existingHandShard
  );
  const [isMinting, setIsMinting] = useState<boolean>(false);
  const [copiedShard, setCopiedShard] = useState<boolean>(false);
  const [annexVisitCount, setAnnexVisitCount] = useState<number>(0);

  useEffect(() => {
    if (existingHandShard) {
      setMintedShard(existingHandShard);
    }
  }, [existingHandShard]);

  useEffect(() => {
    setStage(initialStage);
  }, [initialStage]);

  // Procedural Web Audio lifecycle: Workshop vs Highway Scales Detour (yields cleanly during Layer 2 Pasture)
  useEffect(() => {
    if (audioMuted || stage === "PASTURE") {
      handChamberAudio.stop();
      return;
    }
    if (stage === "DETOUR_OFFICE" || stage === "DETOUR_ANNEX") {
      handChamberAudio.start("DETOUR");
    } else {
      handChamberAudio.start("WORKSHOP");
    }
    return () => {
      handChamberAudio.stop();
    };
  }, [audioMuted, stage]);

  useEffect(() => {
    return () => {
      handChamberAudio.stop();
      midnightPastureAudio.stop();
    };
  }, []);

  // Compute Two-Pan Balance Beam physics & living adaptive equilibrium
  const leftPouches = copy.scale.pouches.filter(
    (p) => placements[p.id] === "LEFT"
  );
  const rightPouches = copy.scale.pouches.filter(
    (p) => placements[p.id] === "RIGHT"
  );
  const trayPouches = copy.scale.pouches.filter(
    (p) => placements[p.id] === "TRAY"
  );

  const leftWeight = leftPouches.reduce((sum, p) => sum + p.weight, 0);
  const rightWeight = rightPouches.reduce((sum, p) => sum + p.weight, 0);
  const weightDelta = rightWeight - leftWeight;
  const beamAngleDeg = Math.max(-16, Math.min(16, weightDelta * 3.5));

  const hasDeadWeightOnScale = [...leftPouches, ...rightPouches].some(
    (p) => !p.isLivingAdaptive
  );

  const isLivingEquilibrium =
    slideSolved &&
    leftWeight === 4 &&
    rightWeight === 4 &&
    !hasDeadWeightOnScale &&
    placements.gold === "TRAY" &&
    placements.chaff === "TRAY";

  const movePouch = (id: PouchId, targetZone: ScaleZone) => {
    if (!slideSolved) return;
    setPlacements((prev) => {
      const next = { ...prev, [id]: targetZone };
      const nextLeft = copy.scale.pouches
        .filter((p) => next[p.id] === "LEFT")
        .reduce((s, p) => s + p.weight, 0);
      const nextRight = copy.scale.pouches
        .filter((p) => next[p.id] === "RIGHT")
        .reduce((s, p) => s + p.weight, 0);
      const nextDead = copy.scale.pouches.some(
        (p) => !p.isLivingAdaptive && next[p.id] !== "TRAY"
      );
      handChamberAudio.playWeightPlace(
        audioMuted,
        nextLeft === 4 && nextRight === 4 && !nextDead
      );
      return next;
    });
  };

  const handleClearScale = () => {
    setPlacements({ ...INITIAL_PLACEMENTS });
    handChamberAudio.playBrassSlide(audioMuted);
  };

  const handleEnterWorkshopDoor = async (
    doorType: "AMBER" | "BULLION" | "STATIC"
  ) => {
    if (!slideSolved || isMinting) return;

    if (doorType === "AMBER" && isLivingEquilibrium) {
      handChamberAudio.playBrassSlide(audioMuted);
      handChamberAudio.stop();
      setStage("PASTURE");
      return;
    }

    // Unbalanced pan, dead bullion, or false exit door -> route seamlessly into Highway Scales Back-Office
    handChamberAudio.playBrassSlide(audioMuted);
    setStage("DETOUR_OFFICE");
  };

  const handleCompletePasture = async () => {
    if (isMinting) return;
    setIsMinting(true);
    try {
      const finalShard = mintedShard || (await mintHandShardII());
      setMintedShard(finalShard);
      onShardMinted(finalShard);
      midnightPastureAudio.stop();
      handChamberAudio.playForgeTriumph(audioMuted);
      setStage("RELIQUARY");
    } finally {
      setIsMinting(false);
    }
  };

  const handleReturnFromDetour = () => {
    handChamberAudio.playBrassSlide(audioMuted);
    setReturnedFromDetour(true);
    setStage("CHAMBER");
  };

  const handleEnterColdSlate = () => {
    handChamberAudio.playBrassSlide(audioMuted);
    setAnnexVisitCount((c) => c + 1);
    setStage("DETOUR_ANNEX");
  };

  const handleCopyShard = async () => {
    if (!mintedShard) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(mintedShard);
      } else {
        const ta = document.createElement("textarea");
        ta.value = mintedShard;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    } catch {
      // Ignore restricted clipboard iframe errors
    }
  };

  const LangSwitch = (
    <div
      className="inline-flex items-center p-1 rounded-full bg-[#090F22] border border-slate-700/90 shrink-0"
      role="group"
      aria-label="Language Switch"
    >
      <button
        type="button"
        onClick={() => onChangeLang("en")}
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
        onClick={() => onChangeLang("es")}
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

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0D0B09] text-slate-100">
      {/* WCAG 2.3.1 Safe 0.45 Hz Forged-Amber Smooth Breathe */}
      <style>{`
        @keyframes hnd-amber-07hz {
          0%, 100% { box-shadow: 0 0 18px rgba(245, 158, 11, 0.2); border-color: rgba(245, 158, 11, 0.58); }
          50% { box-shadow: 0 0 32px rgba(251, 191, 36, 0.45); border-color: rgba(253, 224, 71, 0.92); }
        }
        .hnd-amber-breathe {
          animation: hnd-amber-07hz 2.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hnd-amber-breathe {
            animation: none;
          }
        }
      `}</style>

      {/* Sticky Top Controls Bar */}
      <div className="sticky top-0 z-20 border-b border-amber-900/50 bg-[#15110C]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                handChamberAudio.stop();
                midnightPastureAudio.stop();
                onBackToDriveIn();
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {copy.header.backToDriveIn}
            </button>

            <div className="min-w-0 hidden sm:flex items-center gap-2.5">
              <SanctumEngineIcon id="hand" size={26} lit={true} unlocked={Boolean(mintedShard)} />
              <div className="min-w-0">
                <h2 className="font-display text-sm sm:text-base font-extrabold text-amber-200 truncate">
                  {copy.header.chamberTitle}
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  {copy.header.chamberSubtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {LangSwitch}

            {mintedShard && stage !== "PASTURE" && (
              <button
                type="button"
                onClick={() => setStage("PASTURE")}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-950/75 hover:bg-amber-900/80 border border-amber-400/65 text-amber-200 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {pastureCopy.replayRanchBtn}
              </button>
            )}

            {mintedShard && stage !== "RELIQUARY" && (
              <button
                type="button"
                onClick={() => setStage("RELIQUARY")}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#451A03]/85 hover:bg-[#451A03] border border-[#FBBF24]/80 text-[#FEF3C7] text-xs font-bold cursor-pointer whitespace-nowrap shadow-[0_0_16px_rgba(217,119,6,0.35)]"
              >
                <SanctumEngineIcon id="hand" size={16} lit={true} unlocked={true} />
                {copy.header.viewReliquary}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleCalmLights}
              aria-pressed={calmLights}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                calmLights
                  ? "bg-indigo-500/30 border-indigo-300/70 text-indigo-100"
                  : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200"
              }`}
            >
              {calmLights ? copy.header.calmLightsOn : copy.header.calmLightsOff}
            </button>

            <button
              type="button"
              onClick={onToggleAudioMuted}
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
                  {copy.header.audioMuted}
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-slate-950" />
                  {copy.header.audioPlaying}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                handChamberAudio.stop();
                midnightPastureAudio.stop();
                onPlayEvoCrush();
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
              {copy.header.playEvoCrush}
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* PART A: THE CONCESSION WORKSHOP & SELECTIVE CRAFT SCALE           */}
      {/* ================================================================= */}
      {stage === "CHAMBER" && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col gap-6">
          {/* 1. Sensory Setpieces: Edison Clerestory + 1928 Cargo-Crane B&W CRT */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6 flex flex-col gap-2">
              <ClerestoryEdisonCanvas calmLights={calmLights} lang={lang} />
              <p className="text-[11px] text-amber-200/80 px-1">
                {copy.media.clerestoryCaption}
              </p>
            </div>

            <div className="md:col-span-6 flex flex-col gap-2">
              <CargoCraneCrtCanvas calmLights={calmLights} lang={lang} />
              <p className="text-[11px] text-slate-300 px-1 flex items-center gap-1.5">
                <RetroCrtTvIcon size={18} accent="amber" className="shrink-0" />
                <span>
                  <strong className="text-amber-200">
                    {copy.media.crtTitle}:
                  </strong>{" "}
                  {copy.media.crtCaption}
                </span>
              </p>
            </div>
          </section>

          {/* 2. Beat 1 (4x4 Brass Slide Box) + Unbroken Press Workshop Relics */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">
              <BrassSlidePuzzle
                lang={lang}
                muted={audioMuted}
                alreadySolved={slideSolved}
                onSolved={onSlideSolved}
              />
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#18130E] border border-amber-900/55 p-4 sm:p-5 flex flex-col gap-3.5">
              <h3 className="font-display text-base font-extrabold text-amber-200">
                {copy.media.propsHeading}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {/* Easter Egg #1: The Gilded Ledger Brass Strongbox */}
                <button
                  type="button"
                  onClick={() => {
                    handChamberAudio.playBrassSlide(audioMuted);
                    setActiveProp("strongbox");
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer flex items-center gap-3 min-h-[76px] ${
                    activeProp === "strongbox"
                      ? "bg-amber-950/50 border-amber-400/80"
                      : "bg-[#100C08] hover:bg-[#1f1710] border-amber-900/50"
                  }`}
                >
                  <div className="shrink-0">
                    <GildedStrongboxSvg size={48} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-amber-100 leading-snug">
                      {copy.media.strongboxLabel}
                    </p>
                    <p className="text-[11px] text-amber-300/80 truncate">
                      {copy.media.strongboxEngraving}
                    </p>
                  </div>
                </button>

                {/* Easter Egg #2: Hey Clanker Squirrel Winter Math Chalkboard */}
                <button
                  type="button"
                  onClick={() => {
                    handChamberAudio.playBrassSlide(audioMuted);
                    setActiveProp("chalkboard");
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer flex items-center gap-3 min-h-[76px] ${
                    activeProp === "chalkboard"
                      ? "bg-amber-950/50 border-amber-400/80"
                      : "bg-[#100C08] hover:bg-[#1f1710] border-amber-900/50"
                  }`}
                >
                  <div className="shrink-0">
                    <ClankerChalkboardSvg size={48} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                      {copy.media.chalkboardLabel}
                    </p>
                    <p className="text-[11px] text-emerald-300/90 truncate">
                      Squirrel Winter Math
                    </p>
                  </div>
                </button>
              </div>

              {activeProp && (
                <div className="rounded-xl bg-[#0C0906] border border-amber-400/55 p-3.5 flex flex-col gap-2 animate-pop-in">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold text-amber-300 leading-snug">
                      {activeProp === "strongbox"
                        ? copy.media.strongboxTitle
                        : copy.media.chalkboardTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveProp(null)}
                      className="text-slate-400 hover:text-white cursor-pointer p-0.5 shrink-0"
                      aria-label={copy.media.closeProp}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {activeProp === "chalkboard" && (
                    <p className="text-xs font-mono font-bold text-emerald-200 bg-emerald-950/45 border border-emerald-500/35 rounded-lg p-2.5 leading-relaxed">
                      &ldquo;{copy.media.chalkboardQuote}&rdquo;
                    </p>
                  )}
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {activeProp === "strongbox"
                      ? copy.media.strongboxBody
                      : copy.media.chalkboardBody}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 3. Beat 2: The Selective Breeding & Winter Granary Scale + 3 Exit Doors */}
          <section
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col gap-5 transition-opacity ${
              slideSolved
                ? "bg-[#18130E] border-amber-500/45 opacity-100"
                : "bg-[#120E0B]/80 border-slate-800 opacity-70"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-wide text-amber-300">
                  {copy.scale.beatLabel}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  {copy.scale.title}
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  {slideSolved ? copy.scale.subtitle : copy.scale.lockedNotice}
                </p>
              </div>

              {slideSolved ? (
                <button
                  type="button"
                  onClick={handleClearScale}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {copy.scale.resetScaleBtn}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Lock className="w-4 h-4" />
                  Beat 1
                </span>
              )}
            </div>

            {/* Helpful Ledger Whisper Upon Returning from Highway Scales Back-Office */}
            {returnedFromDetour && slideSolved && (
              <div className="rounded-xl bg-amber-950/50 border border-amber-400/60 px-4 py-3 text-xs sm:text-sm text-amber-100 leading-relaxed animate-pop-in">
                <strong className="text-amber-300">
                  {copy.scale.ledgerWhisperTitle}:
                </strong>{" "}
                <em>{copy.scale.ledgerWhisperBody}</em>
              </div>
            )}

            {/* Gleaming Two-Pan Brass Balance Beam Visualization */}
            <div className="rounded-xl bg-[#100C08] border border-amber-900/55 p-4 flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs font-mono tabular-nums">
                <span className="text-amber-200 font-bold">
                  {copy.scale.leftPanTitle}: {leftWeight}
                </span>
                <span
                  className={`font-extrabold ${
                    isLivingEquilibrium
                      ? "text-emerald-300"
                      : hasDeadWeightOnScale
                      ? "text-rose-300"
                      : "text-amber-300"
                  }`}
                >
                  <Scale className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
                  {isLivingEquilibrium
                    ? copy.scale.equilibriumReady
                    : copy.scale.equilibriumUnbalanced(weightDelta)}
                </span>
                <span className="text-amber-200 font-bold">
                  {copy.scale.rightPanTitle}: {rightWeight}
                </span>
              </div>

              {/* Animated SVG Brass Balance Beam */}
              <svg
                viewBox="0 0 420 124"
                className="w-full max-w-[440px] h-auto"
                aria-hidden="true"
              >
                {/* Brass Base Pedestal & Fulcrum */}
                <path
                  d="M170 116H250L238 102H182L170 116Z"
                  fill="#78350f"
                  stroke="#fde68a"
                  strokeWidth="1.6"
                />
                <rect
                  x="205"
                  y="32"
                  width="10"
                  height="72"
                  rx="3"
                  fill="#b45309"
                  stroke="#fde68a"
                  strokeWidth="1.4"
                />
                {/* Equilibrium Reference Tick at 0.0 */}
                <line
                  x1="210"
                  y1="10"
                  x2="210"
                  y2="24"
                  stroke={isLivingEquilibrium ? "#34d399" : "#94a3b8"}
                  strokeWidth="2.2"
                />

                {/* Tilting Balance Beam Group */}
                <g
                  style={{
                    transformOrigin: "210px 36px",
                    transform: `rotate(${beamAngleDeg}deg)`,
                    transition: "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  {/* Golden Pointer Needle */}
                  <polygon
                    points="210,14 205,34 215,34"
                    fill={isLivingEquilibrium ? "#34d399" : "#fbbf24"}
                  />
                  {/* Horizontal Brass Crossbar */}
                  <rect
                    x="60"
                    y="32"
                    width="300"
                    height="8"
                    rx="4"
                    fill="#d97706"
                    stroke="#fef3c7"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="210"
                    cy="36"
                    r="7"
                    fill="#fbbf24"
                    stroke="#451a03"
                    strokeWidth="2"
                  />

                  {/* Left Hanging Pan */}
                  <line x1="76" y1="40" x2="54" y2="84" stroke="#fcd34d" strokeWidth="1.4" />
                  <line x1="76" y1="40" x2="98" y2="84" stroke="#fcd34d" strokeWidth="1.4" />
                  <path
                    d="M44 84H108C104 98 48 98 44 84Z"
                    fill={leftWeight === 4 && !hasDeadWeightOnScale ? "#059669" : "#92400e"}
                    stroke="#fde68a"
                    strokeWidth="1.6"
                  />
                  <text
                    x="76"
                    y="79"
                    textAnchor="middle"
                    fill="#fef3c7"
                    fontSize="13"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {leftWeight}
                  </text>

                  {/* Right Hanging Pan */}
                  <line x1="344" y1="40" x2="322" y2="84" stroke="#fcd34d" strokeWidth="1.4" />
                  <line x1="344" y1="40" x2="366" y2="84" stroke="#fcd34d" strokeWidth="1.4" />
                  <path
                    d="M312 84H376C372 98 316 98 312 84Z"
                    fill={rightWeight === 4 && !hasDeadWeightOnScale ? "#059669" : "#92400e"}
                    stroke="#fde68a"
                    strokeWidth="1.6"
                  />
                  <text
                    x="344"
                    y="79"
                    textAnchor="middle"
                    fill="#fef3c7"
                    fontSize="13"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {rightWeight}
                  </text>
                </g>
              </svg>

              {hasDeadWeightOnScale && (
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 bg-rose-950/50 border border-rose-500/50 rounded-lg px-3 py-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{copy.scale.deadWeightWarning}</span>
                </div>
              )}
            </div>

            {/* Interactive Drop Zones: Left Pan, Right Pan, and Reject Tray */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {(
                [
                  {
                    zone: "LEFT" as const,
                    title: copy.scale.leftPanTitle,
                    weight: leftWeight,
                    items: leftPouches,
                    accent: "border-amber-500/60 bg-amber-950/20",
                  },
                  {
                    zone: "RIGHT" as const,
                    title: copy.scale.rightPanTitle,
                    weight: rightWeight,
                    items: rightPouches,
                    accent: "border-emerald-500/55 bg-emerald-950/20",
                  },
                  {
                    zone: "TRAY" as const,
                    title: copy.scale.trayTitle,
                    weight: trayPouches.reduce((s, p) => s + p.weight, 0),
                    items: trayPouches,
                    accent: "border-slate-700 bg-[#100C08]",
                  },
                ]
              ).map((col) => (
                <div
                  key={col.zone}
                  onDragOver={(e) => {
                    if (slideSolved) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedPouch && slideSolved) {
                      movePouch(draggedPouch, col.zone);
                      setDraggedPouch(null);
                    }
                  }}
                  className={`rounded-xl border-2 p-3.5 flex flex-col gap-2.5 min-h-[180px] ${col.accent}`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                    <span className="text-xs font-extrabold text-amber-100 leading-tight">
                      {col.title}
                    </span>
                    <span className="text-xs font-mono tabular-nums font-bold text-amber-300 shrink-0">
                      [{col.weight}]
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {col.items.map((pouch) => (
                      <div
                        key={pouch.id}
                        draggable={slideSolved}
                        onDragStart={() => setDraggedPouch(pouch.id)}
                        onDragEnd={() => setDraggedPouch(null)}
                        className={`rounded-lg p-2.5 border text-left flex flex-col gap-1.5 ${
                          pouch.isLivingAdaptive
                            ? "bg-[#1a1510] border-amber-500/45"
                            : "bg-[#191216] border-rose-500/40"
                        } ${slideSolved ? "cursor-grab active:cursor-grabbing" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-white leading-snug">
                            {pouch.name}
                          </span>
                          <span className="font-mono text-xs font-extrabold text-amber-300 shrink-0">
                            {pouch.weight}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] font-semibold ${
                            pouch.isLivingAdaptive
                              ? "text-emerald-300/90"
                              : "text-rose-300/90"
                          }`}
                        >
                          {pouch.tag}
                        </p>
                        <p className="text-[11px] text-slate-400 leading-snug">
                          {pouch.note}
                        </p>

                        {/* One-Tap Placement Controls (Touch / iPad / Chromebook Friendly) */}
                        <div className="grid grid-cols-3 gap-1 pt-1">
                          {(
                            [
                              { z: "LEFT" as const, lbl: copy.scale.moveLeft },
                              { z: "RIGHT" as const, lbl: copy.scale.moveRight },
                              { z: "TRAY" as const, lbl: copy.scale.moveTray },
                            ]
                          ).map((btn) => (
                            <button
                              key={btn.z}
                              type="button"
                              disabled={!slideSolved || placements[pouch.id] === btn.z}
                              onClick={() => movePouch(pouch.id, btn.z)}
                              className={`min-h-[32px] px-1.5 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap truncate ${
                                placements[pouch.id] === btn.z
                                  ? "bg-amber-400 text-slate-950 cursor-default"
                                  : slideSolved
                                  ? "bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                                  : "bg-slate-900 text-slate-600 cursor-not-allowed"
                              }`}
                            >
                              {btn.lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 3 Workshop Exit Doors */}
            <div className="flex flex-col gap-3">
              <div>
                <h4 className="font-display text-base sm:text-lg font-extrabold text-white">
                  {copy.scale.exitDoorsHeading}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  {copy.scale.exitDoorsSub}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* Flanking False Door 1: Gilded Bullion Vault Door (Decoy Route A — Rift) */}
                <button
                  type="button"
                  disabled={!slideSolved || isMinting}
                  onClick={() => {
                    void handleEnterWorkshopDoor("BULLION");
                  }}
                  className={`sanctum-decoy-door sanctum-decoy-rift w-full text-center gap-2.5 ${
                    !slideSolved
                      ? "opacity-45 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  <SanctumDecoyIcon variant="rift" />
                  <div className="relative z-10 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300/90">
                      {lang === "es" ? "Bóveda de Lujo" : "Luxury Vault"}
                    </p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white leading-tight mt-0.5">
                      {copy.scale.doorBullionName}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      {copy.scale.doorBullionDesc}
                    </p>
                  </div>
                  <span className="relative z-10 text-xs font-bold text-violet-200 mt-1">
                    {copy.scale.enterDoorBtn} →
                  </span>
                </button>

                {/* Central True Door: Forged-Amber Anvil-Hand Door (Main Engine II — HANDS) */}
                <button
                  type="button"
                  disabled={!slideSolved || isMinting}
                  onClick={() => {
                    void handleEnterWorkshopDoor("AMBER");
                  }}
                  className={`sanctum-engine-door engine-hands w-full text-center gap-3 ${
                    !slideSolved
                      ? "opacity-55 cursor-not-allowed grayscale-[45%]"
                      : "cursor-pointer"
                  }`}
                  style={
                    !slideSolved || calmLights || !isLivingEquilibrium
                      ? { animation: "none" }
                      : undefined
                  }
                >
                  <div className="relative z-10 flex items-center justify-center">
                    <SanctumEngineIcon
                      id="hand"
                      lit={isLivingEquilibrium}
                      unlocked={Boolean(mintedShard)}
                    />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isLivingEquilibrium
                          ? "text-emerald-300"
                          : "text-amber-300/85"
                      }`}
                    >
                      {isLivingEquilibrium
                        ? copy.scale.amberReadyBadge
                        : copy.scale.amberDormantBadge}
                    </p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white leading-tight mt-0.5">
                      {copy.scale.doorAmberName}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      {copy.scale.doorAmberDesc}
                    </p>
                  </div>
                  <span className="relative z-10 text-xs font-extrabold text-amber-200 mt-1">
                    {copy.scale.enterDoorBtn} →
                  </span>
                </button>

                {/* Flanking False Door 2: Cold Static Freight Door (Decoy Route B — Shaft) */}
                <button
                  type="button"
                  disabled={!slideSolved || isMinting}
                  onClick={() => {
                    void handleEnterWorkshopDoor("STATIC");
                  }}
                  className={`sanctum-decoy-door sanctum-decoy-shaft w-full text-center gap-2.5 ${
                    !slideSolved
                      ? "opacity-45 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  <SanctumDecoyIcon variant="shaft" />
                  <div className="relative z-10 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {lang === "es" ? "Salida Estática" : "Static Exit"}
                    </p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white leading-tight mt-0.5">
                      {copy.scale.doorStaticName}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      {copy.scale.doorStaticDesc}
                    </p>
                  </div>
                  <span className="relative z-10 text-xs font-bold text-slate-300 mt-1">
                    {copy.scale.enterDoorBtn} →
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* PART B: TWO-DOOR LABYRINTH RECOVERY ROOM                          */}
      {/* ("THE HIGHWAY SCALES BACK-OFFICE" & "POPCORN KETTLE ANNEX")       */}
      {/* ================================================================= */}
      {(stage === "DETOUR_OFFICE" || stage === "DETOUR_ANNEX") && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-5 animate-pop-in">
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-bold tracking-wide text-sky-300">
              {stage === "DETOUR_OFFICE"
                ? copy.detour.officeKicker
                : copy.detour.annexKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {stage === "DETOUR_OFFICE"
                ? copy.detour.officeTitle
                : copy.detour.annexTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {stage === "DETOUR_OFFICE"
                ? copy.detour.officeSubtitle
                : copy.detour.annexSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <HighwayScalesDetourCanvas
              variant={stage === "DETOUR_OFFICE" ? "OFFICE" : "ANNEX"}
              calmLights={calmLights}
              lang={lang}
            />
            {stage === "DETOUR_OFFICE" && (
              <p className="text-[11px] text-slate-300 px-1 flex items-center gap-1.5">
                <RetroCrtTvIcon size={18} accent="amber" className="shrink-0" />
                <span>{copy.detour.officeMonitorCaption}</span>
              </p>
            )}
          </div>

          {/* Chef-Hat Rubber Duck Cameo inside Popcorn Kettle Annex */}
          {stage === "DETOUR_ANNEX" && (
            <div className="rounded-2xl bg-[#1c1510] border border-amber-400/50 p-4 sm:p-5 flex items-center gap-4">
              <div className="shrink-0">
                <ChefHatDuckSvg size={60} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-amber-300">
                  {copy.detour.chefDuckName}
                  {annexVisitCount > 1 ? ` · #${annexVisitCount}` : ""}
                </p>
                <p className="text-sm text-slate-100 leading-relaxed mt-1">
                  {copy.detour.chefDuckLine}
                </p>
              </div>
            </div>
          )}

          {/* TWO-DOOR RECOVERY RULE (EXACTLY TWO ONWARD DOORS) */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-amber-200/95">
              {copy.detour.chooseRule}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
              {/* Door 1: Warm Harmonic Forged-Amber Door (Main Engine II — HANDS) */}
              <button
                type="button"
                onClick={handleReturnFromDetour}
                className="sanctum-engine-door engine-hands w-full text-center gap-3 cursor-pointer"
                style={calmLights ? { animation: "none" } : undefined}
              >
                <div className="relative z-10 flex items-center justify-center">
                  <SanctumEngineIcon id="hand" lit={true} unlocked={false} />
                </div>
                <div className="relative z-10">
                  <p className="font-display text-lg font-extrabold text-white leading-tight">
                    {copy.detour.warmDoorTitle}
                  </p>
                  <p className="text-xs text-amber-200/90 mt-1 leading-snug">
                    {copy.detour.warmDoorSub}
                  </p>
                </div>
                <span className="relative z-10 text-xs font-extrabold text-amber-300 mt-1">
                  {copy.detour.warmDoorCta} →
                </span>
              </button>

              {/* Door 2: Cold Discordant Detour Door (Route A Rift in Office / Route B Shaft in Annex) */}
              <button
                type="button"
                onClick={handleEnterColdSlate}
                className={`sanctum-decoy-door ${
                  stage === "DETOUR_OFFICE"
                    ? "sanctum-decoy-rift"
                    : "sanctum-decoy-shaft"
                } w-full text-center gap-3 cursor-pointer`}
              >
                <SanctumDecoyIcon
                  variant={stage === "DETOUR_OFFICE" ? "rift" : "shaft"}
                />
                <div className="relative z-10">
                  <p className="font-display text-lg font-extrabold text-slate-100 leading-tight">
                    {copy.detour.coldDoorTitle}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">
                    {copy.detour.coldDoorSub}
                  </p>
                </div>
                <span className="relative z-10 text-xs font-bold text-slate-300 mt-1">
                  {copy.detour.coldDoorCta} →
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PART B2: LAYER 2 — THE MIDNIGHT PASTURE CALL-AND-HERD             */}
      {/* ================================================================= */}
      {stage === "PASTURE" && (
        <MidnightPastureLayer
          activeEngine="hand"
          lang={lang}
          calmLights={calmLights}
          audioMuted={audioMuted}
          onCompletePasture={handleCompletePasture}
          onBackToChamber={() => setStage("CHAMBER")}
        />
      )}

      {/* ================================================================= */}
      {/* PART C: CEDAR TACK-ROOM SHARD RELIQUARY & BRIDGE PAYOFF           */}
      {/* ================================================================= */}
      {stage === "RELIQUARY" && (
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 flex flex-col gap-5 animate-pop-in">
          <div
            className="rounded-3xl border-2 p-6 sm:p-8 flex flex-col items-center text-center gap-4"
            style={{
              background:
                "linear-gradient(180deg, var(--engine-hands-deep, #451A03) 0%, var(--sanctum-stone-mid, #161925) 45%, var(--sanctum-obsidian-bg, #0B0D13) 100%)",
              borderColor: "var(--engine-hands-glow, #FBBF24)",
              boxShadow:
                "0 24px 60px rgba(0,0,0,0.72), 0 0 44px rgba(217,119,6,0.28)",
            }}
          >
            <DriveInEngineIcon
              id="hand"
              lit={true}
              verified={true}
              size={76}
            />

            <div>
              <p className="text-xs font-bold tracking-wider text-emerald-300">
                {lang === "es"
                  ? "Relicario del Cuarto de Monturas"
                  : "Cedar Tack-Room Reliquary"}{" "}
                · {copy.reliquary.kicker} · {copy.reliquary.clearedTag}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                {copy.reliquary.title}
              </h2>
              <p className="text-sm text-slate-200/90 mt-2 max-w-xl leading-relaxed">
                {copy.reliquary.subtitle}
              </p>
            </div>

            {/* Minted SHA-256 Hand Shard II Readout + Copy Button */}
            <div
              className="w-full max-w-md rounded-2xl border p-4 flex flex-col items-center gap-3"
              style={{
                backgroundColor: "var(--sanctum-obsidian-bg, #0B0D13)",
                borderColor: "rgba(251, 191, 36, 0.55)",
              }}
            >
              <span className="text-[11px] font-semibold text-[#FEF3C7]">
                {copy.reliquary.shardLabel}
              </span>
              <code className="font-mono tabular-nums text-xl sm:text-2xl font-extrabold tracking-wider text-[#FBBF24] select-all">
                {mintedShard || "HND2-0000-00000000"}
              </code>
              <button
                type="button"
                onClick={() => {
                  void handleCopyShard();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedShard ? (
                  <>
                    <Check className="w-4 h-4" />
                    {copy.reliquary.copiedBtn}
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    {copy.reliquary.copyBtn}
                  </>
                )}
              </button>
            </div>

            {/* Cross-Domain Bridge Clue #2 */}
            <div className="w-full rounded-2xl bg-amber-950/35 border border-amber-400/55 p-4 sm:p-5 text-left flex flex-col gap-1.5">
              <p className="text-xs font-extrabold tracking-wide text-amber-300">
                {copy.reliquary.bridgeHeading}
              </p>
              <p className="text-xs sm:text-sm font-bold text-amber-100 leading-relaxed">
                {copy.reliquary.bridgeMessageLead}
              </p>
              <p className="text-sm text-white leading-relaxed">
                {copy.reliquary.bridgeMessageBody}
              </p>
            </div>

            {/* One-Click Safe Links to living-arch.com & unbrokenpress.com/#sanctum */}
            <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-1">
              <a
                href={LIVING_ARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap"
              >
                {copy.reliquary.visitLivingArch}
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={UNBROKEN_SANCTUM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap"
              >
                {copy.reliquary.visitSanctum}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="w-full pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStage("PASTURE")}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-amber-950/75 hover:bg-amber-900/80 border border-amber-400/65 text-amber-200 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {pastureCopy.replayRanchBtn}
              </button>
              <button
                type="button"
                onClick={() => setStage("CHAMBER")}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {copy.reliquary.returnToChamber}
              </button>
              <button
                type="button"
                onClick={() => {
                  handChamberAudio.stop();
                  midnightPastureAudio.stop();
                  onBackToDriveIn();
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {copy.reliquary.returnToDriveIn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

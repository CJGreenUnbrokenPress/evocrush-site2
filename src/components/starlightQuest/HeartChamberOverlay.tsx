/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Disc,
  ExternalLink,
  Film,
  Lock,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  HEART_CHAMBER_COPY,
  LIVING_ARCH_URL,
  mintHeartShardII,
  SpecimenReelId,
} from "../../config/heartChamberConfig";
import {
  QuestLang,
  UNBROKEN_SANCTUM_URL,
} from "../../config/starlightQuestConfig";
import { heartChamberAudio } from "../../utils/heartChamberAudio";
import { DriveInEngineIcon } from "./EngineDoorIcons";
import {
  SanctumDecoyIcon,
  SanctumEngineIcon,
} from "../SanctumEnginePrimitives";
import {
  ClankerCanisterSvg,
  DetourAlleyCanvas,
  Duck3DGlassesSvg,
  EchoLabBatSvg,
  ProjectionPortholeCanvas,
  RubberHoseMonitorCanvas,
} from "./HeartChamberMedia";
import { MidnightPastureLayer } from "./MidnightPastureLayer";
import { ParlorCheckersGame } from "./ParlorCheckersGame";
import { RetroCrtTvIcon } from "./RetroBroadcastPrimitives";
import { MIDNIGHT_PASTURE_COPY } from "../../config/midnightPastureConfig";
import { midnightPastureAudio } from "../../utils/midnightPastureAudio";

type ChamberStage =
  | "CHAMBER"
  | "DETOUR_ALLEY"
  | "DETOUR_LOT"
  | "PASTURE"
  | "RELIQUARY";

interface HeartChamberOverlayProps {
  lang: QuestLang;
  calmLights: boolean;
  audioMuted: boolean;
  checkersSolved: boolean;
  existingHeartShard: string | null;
  initialStage?: "CHAMBER" | "PASTURE";
  onChangeLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onToggleAudioMuted: () => void;
  onCheckersSolved: () => void;
  onShardMinted: (shard: string) => void;
  onBackToDriveIn: () => void;
  onPlayEvoCrush: () => void;
}

export const HeartChamberOverlay: React.FC<HeartChamberOverlayProps> = ({
  lang,
  calmLights,
  audioMuted,
  checkersSolved,
  existingHeartShard,
  initialStage = "CHAMBER",
  onChangeLang,
  onToggleCalmLights,
  onToggleAudioMuted,
  onCheckersSolved,
  onShardMinted,
  onBackToDriveIn,
  onPlayEvoCrush,
}) => {
  const copy = HEART_CHAMBER_COPY[lang];
  const pastureCopy = MIDNIGHT_PASTURE_COPY[lang];

  const [stage, setStage] = useState<ChamberStage>(initialStage);
  const [activeCurio, setActiveCurio] = useState<"canister" | "duck" | null>(
    null
  );
  const [loadedReel, setLoadedReel] = useState<SpecimenReelId | null>(null);
  const [crimsonVal, setCrimsonVal] = useState<number>(1);
  const [amberVal, setAmberVal] = useState<number>(1);
  const [returnedFromDetour, setReturnedFromDetour] = useState<boolean>(false);
  const [mintedShard, setMintedShard] = useState<string | null>(
    existingHeartShard
  );
  const [isMinting, setIsMinting] = useState<boolean>(false);
  const [copiedShard, setCopiedShard] = useState<boolean>(false);
  const [lotVisitCount, setLotVisitCount] = useState<number>(0);

  // Sync shard prop if updated externally
  useEffect(() => {
    if (existingHeartShard) {
      setMintedShard(existingHeartShard);
    }
  }, [existingHeartShard]);

  useEffect(() => {
    setStage(initialStage);
  }, [initialStage]);

  // Procedural Web Audio lifecycle: Chamber vs Detour Labyrinth (yields cleanly during Layer 2 Pasture)
  useEffect(() => {
    if (audioMuted || stage === "PASTURE") {
      heartChamberAudio.stop();
      return;
    }
    if (stage === "DETOUR_ALLEY" || stage === "DETOUR_LOT") {
      heartChamberAudio.start("DETOUR");
    } else {
      heartChamberAudio.start("CHAMBER");
    }
    return () => {
      heartChamberAudio.stop();
    };
  }, [audioMuted, stage]);

  // Clean shutdown on unmount (Chromebook audio safety)
  useEffect(() => {
    return () => {
      heartChamberAudio.stop();
      midnightPastureAudio.stop();
    };
  }, []);

  const isHarmonicAligned =
    checkersSolved &&
    loadedReel === "yucca" &&
    crimsonVal === 3 &&
    amberVal === 2;

  const handleEnterExitDoor = async (
    doorType: "HARMONIC" | "AMBER" | "STATIC"
  ) => {
    if (!checkersSolved || isMinting) return;

    if (doorType === "HARMONIC" && isHarmonicAligned) {
      heartChamberAudio.playDialClick(audioMuted);
      heartChamberAudio.stop();
      setStage("PASTURE");
      return;
    }

    // Wrong specimen, wrong ratio, or false exit door -> route seamlessly into Ticket Alley (no error alerts!)
    heartChamberAudio.playDialClick(audioMuted);
    setStage("DETOUR_ALLEY");
  };

  const handleCompletePasture = async () => {
    if (isMinting) return;
    setIsMinting(true);
    try {
      const finalShard = mintedShard || (await mintHeartShardII());
      setMintedShard(finalShard);
      onShardMinted(finalShard);
      midnightPastureAudio.stop();
      heartChamberAudio.playShardMintChord(audioMuted);
      setStage("RELIQUARY");
    } finally {
      setIsMinting(false);
    }
  };

  const handleReturnFromDetour = () => {
    heartChamberAudio.playDialClick(audioMuted);
    setReturnedFromDetour(true);
    setStage("CHAMBER");
  };

  const handleEnterColdStaticDoor = () => {
    heartChamberAudio.playDialClick(audioMuted);
    setLotVisitCount((c) => c + 1);
    setStage("DETOUR_LOT");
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
      // Fallback ignored in locked-down clipboard iframes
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
    <div className="min-h-screen w-full flex flex-col bg-[#0A0712] text-slate-100">
      {/* WCAG 2.3.1 Safe 0.45 Hz Crimson Booth Neon Smooth Breathe */}
      <style>{`
        @keyframes hc-crimson-neon-07hz {
          0%, 100% { box-shadow: 0 0 18px rgba(225, 29, 72, 0.22); border-color: rgba(244, 63, 94, 0.55); }
          50% { box-shadow: 0 0 32px rgba(244, 63, 94, 0.45); border-color: rgba(251, 113, 133, 0.92); }
        }
        .hc-crimson-breathe {
          animation: hc-crimson-neon-07hz 2.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hc-crimson-breathe {
            animation: none;
          }
        }
      `}</style>

      {/* Sticky Top Control Bar */}
      <div className="sticky top-0 z-20 border-b border-rose-900/50 bg-[#120A1B]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                heartChamberAudio.stop();
                midnightPastureAudio.stop();
                onBackToDriveIn();
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {copy.header.backToDriveIn}
            </button>

            <div className="min-w-0 hidden sm:flex items-center gap-2.5">
              <SanctumEngineIcon id="heart" size={26} lit={true} unlocked={Boolean(mintedShard)} />
              <div className="min-w-0">
                <h2 className="font-display text-sm sm:text-base font-extrabold text-rose-200 truncate">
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
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#4C0519]/85 hover:bg-[#4C0519] border border-[#FB7185]/80 text-[#FFE4E6] text-xs font-bold cursor-pointer whitespace-nowrap shadow-[0_0_16px_rgba(225,29,72,0.35)]"
              >
                <SanctumEngineIcon id="heart" size={16} lit={true} unlocked={true} />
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
                  ? "bg-rose-500 text-white border-rose-300 font-bold"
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
                  <Volume2 className="w-3.5 h-3.5 text-white" />
                  {copy.header.audioPlaying}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                heartChamberAudio.stop();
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
      {/* PART A: THE PROJECTIONIST'S GREEN-ROOM & SYMBIOSIS LOOM           */}
      {/* ================================================================= */}
      {stage === "CHAMBER" && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col gap-6">
          {/* 1. Sensory Setpieces: Desert Porthole + 1928 Rubber-Hose Platter Monitor */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 flex flex-col gap-2">
              <ProjectionPortholeCanvas calmLights={calmLights} lang={lang} />
              <p className="text-[11px] text-rose-200/80 px-1">
                {copy.media.portholeCaption}
              </p>
            </div>

            <div className="md:col-span-7 flex flex-col gap-2">
              <RubberHoseMonitorCanvas calmLights={calmLights} lang={lang} />
              <p className="text-[11px] text-slate-300 px-1 flex items-center gap-1.5">
                <RetroCrtTvIcon size={18} accent="rose" className="shrink-0" />
                <span>
                  <strong className="text-amber-200">
                    {copy.media.platterTitle}:
                  </strong>{" "}
                  {copy.media.platterCaption}
                </span>
              </p>
            </div>
          </section>

          {/* 2. Beat 1 (6x6 Parlor Checkers) + Unbroken Press Splicing Bench Easter Eggs */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">
              <ParlorCheckersGame
                lang={lang}
                muted={audioMuted}
                alreadySolved={checkersSolved}
                onSolved={onCheckersSolved}
              />
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#140E1F] border border-slate-700/80 p-4 sm:p-5 flex flex-col gap-3.5">
              <h3 className="font-display text-base font-extrabold text-amber-200">
                {copy.media.benchHeading}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {/* Easter Egg #1: Hey Clanker Book 3 Film Canister */}
                <button
                  type="button"
                  onClick={() => {
                    heartChamberAudio.playDialClick(audioMuted);
                    setActiveCurio("canister");
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer flex items-center gap-3 min-h-[76px] ${
                    activeCurio === "canister"
                      ? "bg-rose-950/45 border-amber-400/80"
                      : "bg-[#0C0816] hover:bg-[#1b122b] border-slate-700/80"
                  }`}
                >
                  <div className="shrink-0">
                    <ClankerCanisterSvg size={48} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-amber-100 leading-snug">
                      {copy.media.canisterLabel}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      Winter Acorn Tin · 35mm Reel
                    </p>
                  </div>
                </button>

                {/* Easter Egg #2: Lab Rubber Duck wearing tiny red-and-blue 3D glasses */}
                <button
                  type="button"
                  onClick={() => {
                    heartChamberAudio.playDialClick(audioMuted);
                    setActiveCurio("duck");
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer flex items-center gap-3 min-h-[76px] ${
                    activeCurio === "duck"
                      ? "bg-rose-950/45 border-amber-400/80"
                      : "bg-[#0C0816] hover:bg-[#1b122b] border-slate-700/80"
                  }`}
                >
                  <div className="shrink-0">
                    <Duck3DGlassesSvg size={48} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                      {copy.media.duckLabel}
                    </p>
                    <p className="text-[11px] text-cyan-300/90 truncate">
                      Red &amp; Blue 3D Lenses
                    </p>
                  </div>
                </button>
              </div>

              {activeCurio && (
                <div className="rounded-xl bg-[#090612] border border-amber-400/50 p-3.5 flex flex-col gap-2 animate-pop-in">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold text-amber-300 leading-snug">
                      {activeCurio === "canister"
                        ? copy.media.canisterTitle
                        : copy.media.duckTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveCurio(null)}
                      className="text-slate-400 hover:text-white cursor-pointer p-0.5 shrink-0"
                      aria-label={copy.media.closeCurio}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {activeCurio === "canister"
                      ? copy.media.canisterBody
                      : copy.media.duckBody}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 3. Beat 2: The Co-Evolution Symbiosis Loom & 3 Booth Exit Doors */}
          <section
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col gap-5 transition-opacity ${
              checkersSolved
                ? "bg-[#140E1F] border-rose-500/45 opacity-100"
                : "bg-[#0F0B18]/80 border-slate-800 opacity-70"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-wide text-amber-300">
                  {copy.loom.beatLabel}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  {copy.loom.title}
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  {checkersSolved ? copy.loom.subtitle : copy.loom.lockedNotice}
                </p>
              </div>

              {!checkersSolved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Lock className="w-4 h-4" />
                  Beat 1
                </span>
              )}
            </div>

            {/* Subtle Projectionist Hint Note Shown Upon Returning From Ticket Alley */}
            {returnedFromDetour && checkersSolved && (
              <div className="rounded-xl bg-rose-950/50 border border-rose-400/55 px-4 py-3 text-xs sm:text-sm text-rose-100 leading-relaxed animate-pop-in">
                <strong className="text-amber-300">
                  {copy.loom.projectionistNoteTitle}:
                </strong>{" "}
                <em>{copy.loom.projectionistHintNote}</em>
              </div>
            )}

            {/* 4 Sonoran Desert Specimen Reels */}
            <div className="flex flex-col gap-2.5">
              <h4 className="text-xs font-bold tracking-wide text-slate-300 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-300" />
                {copy.loom.reelsHeading}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {copy.loom.reels.map((reel) => {
                  const isLoaded = loadedReel === reel.id;
                  return (
                    <button
                      key={reel.id}
                      type="button"
                      disabled={!checkersSolved}
                      onClick={() => {
                        heartChamberAudio.playDialClick(audioMuted);
                        setLoadedReel(reel.id);
                      }}
                      className={`text-left rounded-xl p-4 border-2 transition-all flex flex-col gap-1.5 min-h-[116px] ${
                        !checkersSolved
                          ? "bg-[#0B0814] border-slate-800 cursor-not-allowed"
                          : isLoaded
                          ? "bg-rose-950/45 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.18)] cursor-pointer"
                          : "bg-[#0C0816] hover:bg-[#1a1129] border-slate-700/80 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-amber-300">
                          REEL 0{reel.reelNumber} · {reel.interactionType}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            isLoaded ? "text-emerald-300" : "text-slate-400"
                          }`}
                        >
                          {isLoaded
                            ? copy.loom.loadedLabel
                            : copy.loom.loadReelBtn}
                        </span>
                      </div>

                      <p className="font-display text-base font-extrabold text-white leading-tight">
                        {reel.title}
                      </p>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {reel.summary}
                      </p>

                      <p className="text-[11px] italic text-amber-200/90 pt-1">
                        {reel.inscription}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dual Crimson : Amber Pulse Ratio Dial (1:1 through 5:5) */}
            <div className="rounded-xl bg-[#0C0816] border border-slate-800 p-4 sm:p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <Disc className="w-4 h-4 text-rose-400" />
                  {copy.loom.ratioHeading}
                </h4>
                <span className="text-xs sm:text-sm font-mono tabular-nums font-extrabold text-amber-300">
                  {copy.loom.ratioSummary(crimsonVal, amberVal)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Crimson Dial 1..5 */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-rose-300">
                    {copy.loom.crimsonLabel} ({crimsonVal})
                  </span>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={`c-${n}`}
                        type="button"
                        disabled={!checkersSolved}
                        onClick={() => {
                          heartChamberAudio.playDialClick(audioMuted);
                          setCrimsonVal(n);
                        }}
                        aria-pressed={crimsonVal === n}
                        className={`min-h-[44px] rounded-lg font-mono text-sm font-extrabold border transition-colors ${
                          !checkersSolved
                            ? "bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed"
                            : crimsonVal === n
                            ? "bg-rose-600 border-rose-300 text-white shadow-[0_0_14px_rgba(244,63,94,0.45)] cursor-pointer"
                            : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300 cursor-pointer"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amber Dial 1..5 */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-amber-300">
                    {copy.loom.amberLabel} ({amberVal})
                  </span>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={`a-${n}`}
                        type="button"
                        disabled={!checkersSolved}
                        onClick={() => {
                          heartChamberAudio.playDialClick(audioMuted);
                          setAmberVal(n);
                        }}
                        aria-pressed={amberVal === n}
                        className={`min-h-[44px] rounded-lg font-mono text-sm font-extrabold border transition-colors ${
                          !checkersSolved
                            ? "bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed"
                            : amberVal === n
                            ? "bg-amber-400 border-amber-100 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.45)] cursor-pointer"
                            : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300 cursor-pointer"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Booth Exit Doors */}
            <div className="flex flex-col gap-3">
              <div>
                <h4 className="font-display text-base sm:text-lg font-extrabold text-white">
                  {copy.loom.exitDoorsHeading}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  {copy.loom.exitDoorsSub}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* Door 1: True Harmonic Crimson Booth Door (Main Engine I — HEART) */}
                <button
                  type="button"
                  disabled={!checkersSolved || isMinting}
                  onClick={() => {
                    void handleEnterExitDoor("HARMONIC");
                  }}
                  className={`sanctum-engine-door engine-heart w-full text-center gap-3 ${
                    !checkersSolved
                      ? "opacity-55 cursor-not-allowed grayscale-[45%]"
                      : "cursor-pointer"
                  }`}
                  style={
                    !checkersSolved || calmLights || !isHarmonicAligned
                      ? { animation: "none" }
                      : undefined
                  }
                >
                  <div className="relative z-10 flex items-center justify-center">
                    <SanctumEngineIcon
                      id="heart"
                      lit={isHarmonicAligned}
                      unlocked={Boolean(mintedShard)}
                    />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isHarmonicAligned
                          ? "text-emerald-300"
                          : "text-rose-300/85"
                      }`}
                    >
                      {isHarmonicAligned
                        ? copy.loom.harmonicReadyBadge
                        : copy.loom.harmonicDormantBadge}
                    </p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white leading-tight mt-0.5">
                      {copy.loom.doorHarmonicName}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      {copy.loom.doorHarmonicDesc}
                    </p>
                  </div>
                  <span className="relative z-10 text-xs font-extrabold text-rose-200 mt-1">
                    {copy.loom.enterDoorBtn} →
                  </span>
                </button>

                {/* Door 2: False Amber Reel-Shutter Door (Decoy Route A — Rift) */}
                <button
                  type="button"
                  disabled={!checkersSolved || isMinting}
                  onClick={() => {
                    void handleEnterExitDoor("AMBER");
                  }}
                  className={`sanctum-decoy-door sanctum-decoy-rift w-full text-center gap-2.5 ${
                    !checkersSolved
                      ? "opacity-45 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  <SanctumDecoyIcon variant="rift" />
                  <div className="relative z-10 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300/90">
                      {lang === "es" ? "Compuerta Lateral" : "Side Shutter"}
                    </p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white leading-tight mt-0.5">
                      {copy.loom.doorAmberName}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      {copy.loom.doorAmberDesc}
                    </p>
                  </div>
                  <span className="relative z-10 text-xs font-bold text-violet-200 mt-1">
                    {copy.loom.enterDoorBtn} →
                  </span>
                </button>

                {/* Door 3: False Cold Static Service Door (Decoy Route B — Shaft) */}
                <button
                  type="button"
                  disabled={!checkersSolved || isMinting}
                  onClick={() => {
                    void handleEnterExitDoor("STATIC");
                  }}
                  className={`sanctum-decoy-door sanctum-decoy-shaft w-full text-center gap-2.5 ${
                    !checkersSolved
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
                      {copy.loom.doorStaticName}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      {copy.loom.doorStaticDesc}
                    </p>
                  </div>
                  <span className="relative z-10 text-xs font-bold text-slate-300 mt-1">
                    {copy.loom.enterDoorBtn} →
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* PART B: TWO-DOOR LABYRINTH RECOVERY ROOM                          */}
      {/* ("THE DRIVE-IN TICKET ALLEY" & "ABANDONED SPEAKER-POST LOT")      */}
      {/* ================================================================= */}
      {(stage === "DETOUR_ALLEY" || stage === "DETOUR_LOT") && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-5 animate-pop-in">
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-bold tracking-wide text-sky-300">
              {stage === "DETOUR_ALLEY"
                ? copy.detour.alleyKicker
                : copy.detour.lotKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {stage === "DETOUR_ALLEY"
                ? copy.detour.alleyTitle
                : copy.detour.lotTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {stage === "DETOUR_ALLEY"
                ? copy.detour.alleySubtitle
                : copy.detour.lotSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <DetourAlleyCanvas
              variant={stage === "DETOUR_ALLEY" ? "ALLEY" : "LOT"}
              calmLights={calmLights}
              lang={lang}
            />
            {stage === "DETOUR_ALLEY" && (
              <p className="text-[11px] text-slate-300 px-1 flex items-center gap-1.5">
                <RetroCrtTvIcon size={18} accent="rose" className="shrink-0" />
                <span>{copy.detour.alleyMonitorCaption}</span>
              </p>
            )}
          </div>

          {/* Echo the Lab-Coat Bat Cameo inside the Abandoned Speaker-Post Lot */}
          {stage === "DETOUR_LOT" && (
            <div className="rounded-2xl bg-[#111B33] border border-sky-400/45 p-4 sm:p-5 flex items-center gap-4">
              <div className="shrink-0">
                <EchoLabBatSvg size={60} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-sky-300">
                  {copy.detour.echoBatName}
                  {lotVisitCount > 1 ? ` · #${lotVisitCount}` : ""}
                </p>
                <p className="text-sm text-slate-100 leading-relaxed mt-1">
                  {copy.detour.echoBatLine}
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
              {/* Door 1: Warm Harmonic Crimson Door (Main Engine I — HEART) -> Returns to Symbiosis Loom */}
              <button
                type="button"
                onClick={handleReturnFromDetour}
                className="sanctum-engine-door engine-heart w-full text-center gap-3 cursor-pointer"
                style={calmLights ? { animation: "none" } : undefined}
              >
                <div className="relative z-10 flex items-center justify-center">
                  <SanctumEngineIcon id="heart" lit={true} unlocked={false} />
                </div>
                <div className="relative z-10">
                  <p className="font-display text-lg font-extrabold text-white leading-tight">
                    {copy.detour.warmDoorTitle}
                  </p>
                  <p className="text-xs text-rose-200/90 mt-1 leading-snug">
                    {copy.detour.warmDoorSub}
                  </p>
                </div>
                <span className="relative z-10 text-xs font-extrabold text-amber-300 mt-1">
                  {copy.detour.warmDoorCta} →
                </span>
              </button>

              {/* Door 2: Cold Static Detour Door (Route A Rift in Alley / Route B Shaft in Lot) */}
              <button
                type="button"
                onClick={handleEnterColdStaticDoor}
                className={`sanctum-decoy-door ${
                  stage === "DETOUR_ALLEY"
                    ? "sanctum-decoy-rift"
                    : "sanctum-decoy-shaft"
                } w-full text-center gap-3 cursor-pointer`}
              >
                <SanctumDecoyIcon
                  variant={stage === "DETOUR_ALLEY" ? "rift" : "shaft"}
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
          activeEngine="heart"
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
                "linear-gradient(180deg, var(--engine-heart-deep, #4C0519) 0%, var(--sanctum-stone-mid, #161925) 45%, var(--sanctum-obsidian-bg, #0B0D13) 100%)",
              borderColor: "var(--engine-heart-glow, #FB7185)",
              boxShadow:
                "0 24px 60px rgba(0,0,0,0.72), 0 0 44px rgba(225,29,72,0.28)",
            }}
          >
            <DriveInEngineIcon
              id="heart"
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

            {/* Minted SHA-256 Heart Shard II Readout + Copy Button */}
            <div
              className="w-full max-w-md rounded-2xl border p-4 flex flex-col items-center gap-3"
              style={{
                backgroundColor: "var(--sanctum-obsidian-bg, #0B0D13)",
                borderColor: "rgba(251, 113, 133, 0.55)",
              }}
            >
              <span className="text-[11px] font-semibold text-[#FFE4E6]">
                {copy.reliquary.shardLabel}
              </span>
              <code className="font-mono tabular-nums text-xl sm:text-2xl font-extrabold tracking-wider text-[#FB7185] select-all">
                {mintedShard || "HRT2-0000-00000000"}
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
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap"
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
                  heartChamberAudio.stop();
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

/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Lock,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  BRAIN_CHAMBER_COPY,
  CatalogCountOption,
  ComboThresholdOption,
  MechanismOption,
  mintBrainShardII,
} from "../../config/brainChamberConfig";
import {
  QuestLang,
  UNBROKEN_SANCTUM_URL,
} from "../../config/starlightQuestConfig";
import { brainChamberAudio } from "../../utils/brainChamberAudio";
import {
  ClankerWhiteboardSvg,
  OscilloscopeCrtCanvas,
  RadioHeadphoneDuckSvg,
  RooftopRadioWindowCanvas,
  TransmitterBlindsDetourCanvas,
} from "./BrainChamberMedia";
import { BrassLabRingTower } from "./BrassLabRingTower";
import { MidnightPastureLayer } from "./MidnightPastureLayer";
import { RetroCrtTvIcon } from "./RetroBroadcastPrimitives";
import { MIDNIGHT_PASTURE_COPY } from "../../config/midnightPastureConfig";
import { midnightPastureAudio } from "../../utils/midnightPastureAudio";
import {
  SanctumDecoyIcon,
  SanctumEngineIcon,
  SanctumEngineMedallion,
} from "../SanctumEnginePrimitives";

interface BrainChamberOverlayProps {
  lang: QuestLang;
  calmLights: boolean;
  audioMuted: boolean;
  towerSolved: boolean;
  existingBrainShard: string | null;
  initialStage?: "BOOTH" | "PASTURE";
  onChangeLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onToggleAudioMuted: () => void;
  onTowerSolved: () => void;
  onShardMinted: (shard: string) => void;
  onBackToDriveIn: () => void;
  onPlayEvoCrush: () => void;
}

type BrainStage =
  | "BOOTH"
  | "DETOUR_SHACK"
  | "DETOUR_FENCE"
  | "PASTURE"
  | "RELIQUARY";

const CATALOG_OPTIONS: readonly CatalogCountOption[] = [6, 8, 10, 14];
const COMBO_OPTIONS: readonly ComboThresholdOption[] = [3, 4, 5];
const LIVING_ARCH_URL = "https://living-arch.com";

export const BrainChamberOverlay: React.FC<BrainChamberOverlayProps> = ({
  lang,
  calmLights,
  audioMuted,
  towerSolved,
  existingBrainShard,
  initialStage = "BOOTH",
  onChangeLang,
  onToggleCalmLights,
  onToggleAudioMuted,
  onTowerSolved,
  onShardMinted,
  onBackToDriveIn,
  onPlayEvoCrush,
}) => {
  const copy = BRAIN_CHAMBER_COPY[lang];
  const pastureCopy = MIDNIGHT_PASTURE_COPY[lang];

  const [stage, setStage] = useState<BrainStage>(initialStage);
  const [activeProp, setActiveProp] = useState<"whiteboard" | "duck" | null>(
    null
  );
  const [mechanism, setMechanism] = useState<MechanismOption | null>(null);
  const [catalogCount, setCatalogCount] = useState<CatalogCountOption | null>(
    null
  );
  const [comboThreshold, setComboThreshold] =
    useState<ComboThresholdOption | null>(null);
  const [showWhisper, setShowWhisper] = useState<boolean>(false);
  const [mintedShard, setMintedShard] = useState<string | null>(
    existingBrainShard
  );
  const [isMinting, setIsMinting] = useState<boolean>(false);
  const [copiedShard, setCopiedShard] = useState<boolean>(false);

  const isDetour = stage === "DETOUR_SHACK" || stage === "DETOUR_FENCE";

  // Sync shard prop if updated externally
  useEffect(() => {
    if (existingBrainShard) {
      setMintedShard(existingBrainShard);
    }
  }, [existingBrainShard]);

  useEffect(() => {
    setStage(initialStage);
  }, [initialStage]);

  // Manage Brain Chamber II procedural Web Audio (yields cleanly during Layer 2 Pasture)
  useEffect(() => {
    if (audioMuted || stage === "PASTURE") {
      brainChamberAudio.stop();
      return;
    }
    brainChamberAudio.start(isDetour ? "DETOUR" : "BOOTH");
    return () => {
      brainChamberAudio.stop();
    };
  }, [audioMuted, isDetour, stage]);

  // Clean shutdown on unmount (Chromebook audio safety)
  useEffect(() => {
    return () => {
      brainChamberAudio.stop();
      midnightPastureAudio.stop();
    };
  }, []);

  // Exact Selection Matrix alignment check
  const isMatrixAttuned =
    towerSolved &&
    mechanism === "natural" &&
    catalogCount === 10 &&
    comboThreshold === 4;

  // Progress score (0..3) for live analog tuning meter
  const matchedControls =
    (mechanism === "natural" ? 1 : 0) +
    (catalogCount === 10 ? 1 : 0) +
    (comboThreshold === 4 ? 1 : 0);

  const handleSelectMechanism = (next: MechanismOption) => {
    if (!towerSolved) return;
    setMechanism(next);
    const willLock =
      next === "natural" && catalogCount === 10 && comboThreshold === 4;
    brainChamberAudio.playDialClick(audioMuted, willLock);
  };

  const handleSelectCatalog = (next: CatalogCountOption) => {
    if (!towerSolved) return;
    setCatalogCount(next);
    const willLock =
      mechanism === "natural" && next === 10 && comboThreshold === 4;
    brainChamberAudio.playDialClick(audioMuted, willLock);
  };

  const handleSelectCombo = (next: ComboThresholdOption) => {
    if (!towerSolved) return;
    setComboThreshold(next);
    const willLock =
      mechanism === "natural" && catalogCount === 10 && next === 4;
    brainChamberAudio.playDialClick(audioMuted, willLock);
  };

  const handleResetMatrix = () => {
    setMechanism(null);
    setCatalogCount(null);
    setComboThreshold(null);
    brainChamberAudio.playDialClick(audioMuted, false);
  };

  const handleChooseExitDoor = async (
    door: "cobalt" | "carrier" | "static"
  ) => {
    if (!towerSolved || isMinting) return;

    // True exit only when stepping through central Electric-Cobalt Synapse-Crown Door while attuned -> Layer 2 Midnight Pasture
    if (door === "cobalt" && isMatrixAttuned) {
      brainChamberAudio.playDialClick(audioMuted, true);
      brainChamberAudio.stop();
      setStage("PASTURE");
      return;
    }

    // Any miscalibrated setting or flanking false door routes smoothly into the Transmitter Relay Shack
    brainChamberAudio.playDetourStatic(audioMuted);
    setStage("DETOUR_SHACK");
  };

  const handleCompletePasture = async () => {
    if (isMinting) return;
    setIsMinting(true);
    try {
      const finalShard = mintedShard || (await mintBrainShardII());
      setMintedShard(finalShard);
      onShardMinted(finalShard);
      midnightPastureAudio.stop();
      brainChamberAudio.playShardChime(audioMuted);
      setStage("RELIQUARY");
    } finally {
      setIsMinting(false);
    }
  };

  const handleWarmDetourReturn = () => {
    brainChamberAudio.playDialClick(audioMuted, true);
    setShowWhisper(true);
    setStage("BOOTH");
  };

  const handleColdDetourLoop = () => {
    brainChamberAudio.playDetourStatic(audioMuted);
    setStage((prev) =>
      prev === "DETOUR_SHACK" ? "DETOUR_FENCE" : "DETOUR_SHACK"
    );
  };

  const handleCopyShard = async () => {
    if (!mintedShard) return;
    try {
      await navigator.clipboard.writeText(mintedShard);
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    } catch {
      // Fallback for restricted classroom iframes
      const el = document.createElement("textarea");
      el.value = mintedShard;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        setCopiedShard(true);
        window.setTimeout(() => setCopiedShard(false), 2200);
      } catch {
        // Ignore clipboard denial
      }
      document.body.removeChild(el);
    }
  };

  const handleExitToDriveIn = () => {
    brainChamberAudio.stop();
    midnightPastureAudio.stop();
    onBackToDriveIn();
  };

  const handleExitToEvoCrush = () => {
    brainChamberAudio.stop();
    midnightPastureAudio.stop();
    onPlayEvoCrush();
  };

  const LangSwitch = (
    <div
      className="inline-flex items-center p-1 rounded-full bg-[#060C1C] border border-cyan-700/70 shrink-0"
      role="group"
      aria-label="Language Switch"
    >
      <button
        type="button"
        onClick={() => onChangeLang("en")}
        aria-pressed={lang === "en"}
        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          lang === "en"
            ? "bg-cyan-400 text-slate-950"
            : "text-slate-300 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChangeLang("es")}
        aria-pressed={lang === "es"}
        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          lang === "es"
            ? "bg-cyan-400 text-slate-950"
            : "text-slate-300 hover:text-white"
        }`}
      >
        ES
      </button>
    </div>
  );

  // Needle position (-40deg to +40deg; locks straight at 0deg when attuned)
  const needleAngleDeg = isMatrixAttuned
    ? 0
    : matchedControls === 0
    ? -34
    : matchedControls === 1
    ? -18
    : 16;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#060B1A] text-slate-100">
      {/* Top Sticky Controls Bar */}
      <div className="sticky top-0 z-20 border-b border-cyan-900/60 bg-[#081024]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleExitToDriveIn}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {copy.header.backToDriveIn}
            </button>
            <div className="min-w-0 hidden sm:flex items-center gap-2.5">
              <SanctumEngineIcon id="brain" size={26} lit={true} unlocked={Boolean(mintedShard)} />
              <div className="min-w-0">
                <h2 className="font-display text-sm sm:text-base font-extrabold text-cyan-300 truncate">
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
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#082F49]/90 hover:bg-[#082F49] border border-[#22D3EE]/80 text-[#CFFAFE] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shadow-[0_0_16px_rgba(2,132,199,0.38)]"
              >
                <SanctumEngineIcon id="brain" size={16} lit={true} unlocked={true} />
                {copy.header.viewReliquary}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleCalmLights}
              aria-pressed={calmLights}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                calmLights
                  ? "bg-cyan-500/25 border-cyan-300/70 text-cyan-100"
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
                  ? "bg-cyan-400 text-slate-950 border-cyan-200 font-bold"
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
              onClick={handleExitToEvoCrush}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
              {copy.header.playEvoCrush}
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* PART A: THE ROOFTOP RADIO BOOTH & NATURAL SELECTION SPLICER       */}
      {/* ================================================================= */}
      {stage === "BOOTH" && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col gap-6">
          {/* 1. Sensory Canopy: Panoramic Rooftop Window + Rack CRT + Brand Easter Eggs */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left 8 cols: Panoramic Rooftop Window */}
            <div className="lg:col-span-8 flex flex-col gap-2">
              <RooftopRadioWindowCanvas
                calmLights={calmLights}
                splicerAttuned={isMatrixAttuned}
                lang={lang}
              />
              <p className="text-xs text-cyan-200/80 px-1">
                {copy.media.rooftopCaption}
              </p>
            </div>

            {/* Right 4 cols: Rack-Mounted B&W CRT Oscilloscope TV + Bench Curios */}
            <div className="lg:col-span-4 rounded-2xl bg-[#0D162C] border border-cyan-500/30 p-4 flex flex-col gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <RetroCrtTvIcon size={18} accent="emerald" className="shrink-0" />
                  <span>{copy.media.crtTitle}</span>
                </p>
                <div className="mt-2">
                  <OscilloscopeCrtCanvas
                    calmLights={calmLights}
                    splicerAttuned={isMatrixAttuned}
                    lang={lang}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
                  {copy.media.crtCaption}
                </p>
              </div>

              {/* Easter Eggs: Hey Clanker Whiteboard + Radio-Headphone Lab Duck */}
              <div className="pt-2 border-t border-slate-800 flex flex-col gap-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {copy.media.propsHeading}
                </p>

                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      brainChamberAudio.playDialClick(audioMuted, false);
                      setActiveProp((p) =>
                        p === "whiteboard" ? null : "whiteboard"
                      );
                    }}
                    className={`w-full text-left rounded-xl p-2.5 border transition-colors cursor-pointer flex items-center gap-2.5 ${
                      activeProp === "whiteboard"
                        ? "bg-cyan-950/60 border-cyan-400/80"
                        : "bg-[#081022] hover:bg-[#12203E] border-slate-700/80"
                    }`}
                  >
                    <div className="shrink-0">
                      <ClankerWhiteboardSvg size={42} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-cyan-100 leading-tight">
                        {copy.media.whiteboardLabel}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        Hey Clanker · Evo Lab
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      brainChamberAudio.playRingLift(audioMuted, 1);
                      setActiveProp((p) => (p === "duck" ? null : "duck"));
                    }}
                    className={`w-full text-left rounded-xl p-2.5 border transition-colors cursor-pointer flex items-center gap-2.5 ${
                      activeProp === "duck"
                        ? "bg-amber-950/50 border-amber-400/80"
                        : "bg-[#081022] hover:bg-[#12203E] border-slate-700/80"
                    }`}
                  >
                    <div className="shrink-0">
                      <RadioHeadphoneDuckSvg size={42} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-amber-100 leading-tight">
                        {copy.media.duckLabel}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        AM 104.0 kHz · Duck
                      </p>
                    </div>
                  </button>
                </div>

                {activeProp && (
                  <div className="rounded-xl bg-[#070D1D] border border-cyan-400/50 p-3 flex flex-col gap-1.5 animate-pop-in">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-extrabold text-cyan-300">
                        {activeProp === "whiteboard"
                          ? copy.media.whiteboardTitle
                          : copy.media.duckTitle}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveProp(null)}
                        aria-label={copy.media.closeProp}
                        className="text-slate-400 hover:text-white cursor-pointer p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-amber-200 leading-snug">
                      {activeProp === "whiteboard"
                        ? copy.media.whiteboardQuote
                        : copy.media.duckQuote}
                    </p>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {activeProp === "whiteboard"
                        ? copy.media.whiteboardBody
                        : copy.media.duckBody}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. Beat 1 — Tactile Barrier Mini-Game: Brass Lab-Ring Tower */}
          <section>
            <BrassLabRingTower
              lang={lang}
              calmLights={calmLights}
              muted={audioMuted}
              alreadySolved={towerSolved}
              onSolved={onTowerSolved}
            />
          </section>

          {/* 3. Beat 2 — Sweet-Spot Core Puzzle: The Basalt Pocket-Mouse Selection Matrix */}
          <section className="rounded-2xl bg-[#0D162C] border border-cyan-500/35 p-4 sm:p-6 flex flex-col gap-5 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {copy.matrix.beatLabel}
                </p>
                <h3 className="font-display text-lg sm:text-2xl font-extrabold text-white mt-0.5">
                  {copy.matrix.title}
                </h3>
              </div>

              {towerSolved && (
                <button
                  type="button"
                  onClick={handleResetMatrix}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {copy.matrix.resetDialBtn}
                </button>
              )}
            </div>

            {/* Field-Guide Whisper Banner (shown after returning through Warm Cobalt Detour Door) */}
            {showWhisper && (
              <div className="rounded-xl bg-cyan-950/60 border border-cyan-400/70 px-4 py-3 flex items-start gap-3 animate-pop-in">
                <Radio className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold text-cyan-200">
                    {copy.matrix.whisperTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-100 mt-0.5 italic leading-relaxed">
                    "{copy.matrix.whisperBody}"
                  </p>
                </div>
              </div>
            )}

            {/* Locked Notice before Beat 1 is Cleared */}
            {!towerSolved && (
              <div className="rounded-xl bg-slate-900/90 border border-slate-700 px-4 py-3.5 flex items-center gap-3 text-xs sm:text-sm text-amber-200 font-semibold">
                <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{copy.matrix.lockedNotice}</span>
              </div>
            )}

            {/* Field Scenario Card + Live Cyan Frequency Needle Meter */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 rounded-xl bg-[#070E20] border border-slate-700/80 p-4 flex flex-col justify-center gap-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {copy.matrix.scenarioTitle}
                </p>
                <p className="text-sm text-slate-100 leading-relaxed">
                  {copy.matrix.scenarioBody}
                </p>
              </div>

              {/* Brass & Cyan Analog Frequency Needle Meter */}
              <div
                className={`lg:col-span-4 rounded-xl border p-4 flex flex-col items-center justify-center gap-2 transition-colors ${
                  isMatrixAttuned
                    ? "bg-cyan-950/50 border-cyan-400/80 shadow-[0_0_24px_rgba(34,211,238,0.2)]"
                    : "bg-[#070E20] border-slate-700/80"
                }`}
              >
                <svg
                  viewBox="0 0 180 86"
                  className="w-full max-w-[200px] h-auto"
                  aria-hidden="true"
                >
                  <path
                    d="M 18 76 A 72 72 0 0 1 162 76"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 74 12 A 72 72 0 0 1 106 12"
                    fill="none"
                    stroke={isMatrixAttuned ? "#22D3EE" : "#0EA5E9"}
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  {/* Needle */}
                  <g
                    transform={`translate(90 76) rotate(${needleAngleDeg})`}
                    style={{ transition: "transform 300ms ease-out" }}
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="-62"
                      stroke={isMatrixAttuned ? "#67E8F9" : "#FBBF24"}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </g>
                  <circle
                    cx="90"
                    cy="76"
                    r="7"
                    fill="#D97706"
                    stroke="#FDE68A"
                    strokeWidth="2"
                  />
                </svg>
                <p
                  className={`text-[11px] font-mono font-extrabold text-center leading-tight ${
                    isMatrixAttuned ? "text-cyan-200" : "text-amber-300/90"
                  }`}
                >
                  {isMatrixAttuned
                    ? copy.matrix.tunerLocked
                    : copy.matrix.tunerDrifting}
                </p>
              </div>
            </div>

            {/* 3 Splicer Control Panels */}
            <div
              className={`grid grid-cols-1 lg:grid-cols-12 gap-4 transition-opacity ${
                towerSolved ? "opacity-100" : "opacity-50 pointer-events-none"
              }`}
            >
              {/* Control 1: Evolutionary Mechanism Selector */}
              <div className="lg:col-span-6 rounded-xl bg-[#081022] border border-slate-700/80 p-4 flex flex-col gap-3">
                <div>
                  <p className="text-xs font-extrabold text-cyan-200">
                    {copy.matrix.control1Label}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {copy.matrix.control1Hint}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {copy.matrix.mechanisms.map((opt) => {
                    const selected = mechanism === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!towerSolved}
                        onClick={() => handleSelectMechanism(opt.id)}
                        aria-pressed={selected}
                        className={`text-left rounded-xl p-3 border-2 transition-all cursor-pointer ${
                          selected
                            ? "bg-cyan-500/20 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.22)]"
                            : "bg-[#0D1730] hover:bg-[#132245] border-slate-700 text-slate-200"
                        }`}
                      >
                        <p className="text-xs sm:text-sm font-extrabold leading-snug">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          {opt.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Control 2: Evo Crush Lab Catalog Constant */}
              <div className="lg:col-span-3 rounded-xl bg-[#081022] border border-slate-700/80 p-4 flex flex-col gap-3">
                <div>
                  <p className="text-xs font-extrabold text-cyan-200">
                    {copy.matrix.control2Label}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {copy.matrix.control2Hint}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mt-auto">
                  {CATALOG_OPTIONS.map((num) => {
                    const selected = catalogCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={!towerSolved}
                        onClick={() => handleSelectCatalog(num)}
                        aria-pressed={selected}
                        className={`min-h-[58px] rounded-xl border-2 px-2 py-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                          selected
                            ? "bg-cyan-500/25 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.22)]"
                            : "bg-[#0D1730] hover:bg-[#132245] border-slate-700 text-slate-200"
                        }`}
                      >
                        <span className="font-mono text-lg font-extrabold leading-none">
                          {num}
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1">
                          {copy.matrix.catalogUnit}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Control 3: Row Blaster Combo Threshold */}
              <div className="lg:col-span-3 rounded-xl bg-[#081022] border border-slate-700/80 p-4 flex flex-col gap-3">
                <div>
                  <p className="text-xs font-extrabold text-cyan-200">
                    {copy.matrix.control3Label}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {copy.matrix.control3Hint}
                  </p>
                </div>

                <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 mt-auto">
                  {COMBO_OPTIONS.map((num) => {
                    const selected = comboThreshold === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={!towerSolved}
                        onClick={() => handleSelectCombo(num)}
                        aria-pressed={selected}
                        className={`min-h-[46px] rounded-xl border-2 px-3 py-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          selected
                            ? "bg-cyan-500/25 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.22)]"
                            : "bg-[#0D1730] hover:bg-[#132245] border-slate-700 text-slate-200"
                        }`}
                      >
                        <span className="font-mono text-base font-extrabold">
                          {num}
                        </span>
                        <span className="text-[11px] text-slate-300 font-semibold">
                          {copy.matrix.comboUnit}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Three Radio-Booth Exit Doors */}
            <div className="pt-4 border-t border-slate-800 flex flex-col gap-3.5">
              <div>
                <h4 className="font-display text-base sm:text-lg font-extrabold text-white">
                  {copy.matrix.exitDoorsHeading}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  {copy.matrix.exitDoorsSub}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* Flanking False Door Left: Amber Carrier-Wave Vault (Decoy Route A — Rift) */}
                <button
                  type="button"
                  disabled={!towerSolved || isMinting}
                  onClick={() => {
                    void handleChooseExitDoor("carrier");
                  }}
                  className={`sanctum-decoy-door sanctum-decoy-rift w-full text-center gap-2.5 ${
                    towerSolved
                      ? "cursor-pointer"
                      : "opacity-45 cursor-not-allowed"
                  }`}
                >
                  <SanctumDecoyIcon variant="rift" />
                  <div className="relative z-10 min-w-0">
                    <p className="font-display text-sm sm:text-base font-extrabold text-violet-200 leading-snug">
                      {copy.matrix.doorCarrierName}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                      {copy.matrix.doorCarrierDesc}
                    </p>
                  </div>
                  <span className="relative z-10 mt-1 pt-2 border-t border-slate-800/80 w-full text-xs font-bold text-violet-200">
                    {copy.matrix.enterDoorBtn} →
                  </span>
                </button>

                {/* Central True Exit: Electric-Cobalt Synapse-Crown Door (Main Engine III — BRAIN) */}
                <button
                  type="button"
                  disabled={!towerSolved || isMinting}
                  onClick={() => {
                    void handleChooseExitDoor("cobalt");
                  }}
                  className={`sanctum-engine-door engine-brain w-full text-center gap-3 ${
                    !towerSolved
                      ? "opacity-55 cursor-not-allowed grayscale-[45%]"
                      : "cursor-pointer"
                  }`}
                  style={
                    !towerSolved || calmLights || !isMatrixAttuned
                      ? { animation: "none" }
                      : undefined
                  }
                >
                  <div className="relative z-10 flex items-center justify-center">
                    <SanctumEngineIcon
                      id="brain"
                      lit={isMatrixAttuned}
                      unlocked={Boolean(mintedShard)}
                    />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <p
                      className={`text-[10px] font-mono font-extrabold uppercase tracking-wider ${
                        isMatrixAttuned ? "text-emerald-300" : "text-cyan-300"
                      }`}
                    >
                      {isMatrixAttuned
                        ? copy.matrix.cobaltReadyBadge
                        : copy.matrix.cobaltDormantBadge}
                    </p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white leading-snug mt-0.5">
                      {copy.matrix.doorCobaltName}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                      {copy.matrix.doorCobaltDesc}
                    </p>
                  </div>
                  <span
                    className={`relative z-10 mt-1 pt-2 border-t border-cyan-900/70 w-full text-xs font-extrabold ${
                      isMatrixAttuned ? "text-cyan-200" : "text-cyan-300/90"
                    }`}
                  >
                    {copy.matrix.enterDoorBtn} →
                  </span>
                </button>

                {/* Flanking False Door Right: Static Interference Bulkhead (Decoy Route B — Shaft) */}
                <button
                  type="button"
                  disabled={!towerSolved || isMinting}
                  onClick={() => {
                    void handleChooseExitDoor("static");
                  }}
                  className={`sanctum-decoy-door sanctum-decoy-shaft w-full text-center gap-2.5 ${
                    towerSolved
                      ? "cursor-pointer"
                      : "opacity-45 cursor-not-allowed"
                  }`}
                >
                  <SanctumDecoyIcon variant="shaft" />
                  <div className="relative z-10 min-w-0">
                    <p className="font-display text-sm sm:text-base font-extrabold text-slate-200 leading-snug">
                      {copy.matrix.doorStaticName}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                      {copy.matrix.doorStaticDesc}
                    </p>
                  </div>
                  <span className="relative z-10 mt-1 pt-2 border-t border-slate-800/80 w-full text-xs font-bold text-slate-300">
                    {copy.matrix.enterDoorBtn} →
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* PART B: TWO-DOOR TRANSMITTER-BLINDS DETOUR LABYRINTH              */}
      {/* ================================================================= */}
      {isDetour && (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
          <div className="rounded-2xl bg-[#0B1224] border border-slate-700/80 p-5 sm:p-6 flex flex-col gap-4 shadow-2xl">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                {stage === "DETOUR_SHACK"
                  ? copy.detour.shackKicker
                  : copy.detour.fenceKicker}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
                {stage === "DETOUR_SHACK"
                  ? copy.detour.shackTitle
                  : copy.detour.fenceTitle}
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed max-w-3xl">
                {stage === "DETOUR_SHACK"
                  ? copy.detour.shackSubtitle
                  : copy.detour.fenceSubtitle}
              </p>
            </div>

            <TransmitterBlindsDetourCanvas
              calmLights={calmLights}
              scene={stage === "DETOUR_SHACK" ? "SHACK" : "FENCE"}
              lang={lang}
            />

            {stage === "DETOUR_SHACK" ? (
              <p className="text-xs text-slate-300 px-1 flex items-center gap-1.5">
                <RetroCrtTvIcon size={18} accent="emerald" className="shrink-0" />
                <span>{copy.detour.shackMonitorCaption}</span>
              </p>
            ) : (
              <div className="rounded-xl bg-[#081020] border border-cyan-500/40 p-4 flex items-start gap-3">
                <RadioHeadphoneDuckSvg size={44} />
                <div>
                  <p className="text-xs font-extrabold text-cyan-300">
                    {copy.detour.fenceNoteTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                    {copy.detour.fenceNoteBody}
                  </p>
                </div>
              </div>
            )}

            {/* EXACTLY TWO ONWARD DOORS (Universal Color + Iconology Grammar) */}
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-3">
              <p className="text-xs font-semibold text-slate-300">
                {copy.detour.chooseRule}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                {/* Door 1: Warm Harmonic Electric-Cobalt Door (Main Engine III — BRAIN) */}
                <button
                  type="button"
                  onClick={handleWarmDetourReturn}
                  className="sanctum-engine-door engine-brain w-full text-center gap-3 cursor-pointer"
                  style={calmLights ? { animation: "none" } : undefined}
                >
                  <div className="relative z-10 flex items-center justify-center">
                    <SanctumEngineIcon id="brain" lit={true} unlocked={false} />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <p className="font-display text-base sm:text-lg font-extrabold text-cyan-100 leading-snug">
                      {copy.detour.warmDoorTitle}
                    </p>
                    <p className="text-xs text-slate-200/90 mt-1 leading-relaxed">
                      {copy.detour.warmDoorSub}
                    </p>
                  </div>
                  <span className="relative z-10 mt-1 pt-2.5 border-t border-cyan-800/70 w-full text-xs font-extrabold text-cyan-300">
                    {copy.detour.warmDoorCta} →
                  </span>
                </button>

                {/* Door 2: Cold Discordant Detour Door (Route A Rift in Shack / Route B Shaft at Fence) */}
                <button
                  type="button"
                  onClick={handleColdDetourLoop}
                  className={`sanctum-decoy-door ${
                    stage === "DETOUR_SHACK"
                      ? "sanctum-decoy-rift"
                      : "sanctum-decoy-shaft"
                  } w-full text-center gap-3 cursor-pointer`}
                >
                  <SanctumDecoyIcon
                    variant={stage === "DETOUR_SHACK" ? "rift" : "shaft"}
                  />
                  <div className="relative z-10 min-w-0">
                    <p className="font-display text-base sm:text-lg font-extrabold text-slate-200 leading-snug">
                      {copy.detour.coldDoorTitle}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {copy.detour.coldDoorSub}
                    </p>
                  </div>
                  <span className="relative z-10 mt-1 pt-2.5 border-t border-slate-800/80 w-full text-xs font-bold text-slate-400">
                    {copy.detour.coldDoorCta} →
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PART B2: LAYER 2 — THE MIDNIGHT PASTURE CALL-AND-HERD             */}
      {/* ================================================================= */}
      {stage === "PASTURE" && (
        <MidnightPastureLayer
          activeEngine="brain"
          lang={lang}
          calmLights={calmLights}
          audioMuted={audioMuted}
          onCompletePasture={handleCompletePasture}
          onBackToChamber={() => setStage("BOOTH")}
        />
      )}

      {/* ================================================================= */}
      {/* PART C: CEDAR TACK-ROOM SHARD RELIQUARY & BRIDGE CLUE #2          */}
      {/* ================================================================= */}
      {stage === "RELIQUARY" && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-5">
          <div
            className="rounded-3xl border-2 p-6 sm:p-8 flex flex-col gap-6"
            style={{
              background:
                "linear-gradient(180deg, var(--engine-brain-deep, #082F49) 0%, var(--sanctum-stone-mid, #161925) 45%, var(--sanctum-obsidian-bg, #0B0D13) 100%)",
              borderColor: "var(--engine-brain-glow, #22D3EE)",
              boxShadow:
                "0 24px 60px rgba(0,0,0,0.72), 0 0 48px rgba(2,132,199,0.32)",
            }}
          >
            {/* Header */}
            <div className="flex flex-wrap items-center gap-4">
              <SanctumEngineMedallion
                id="brain"
                lit={true}
                unlocked={true}
                size={76}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                  {lang === "es"
                    ? "Relicario del Cuarto de Monturas"
                    : "Cedar Tack-Room Reliquary"}{" "}
                  · {copy.reliquary.kicker}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                  {copy.reliquary.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                  {copy.reliquary.subtitle}
                </p>
              </div>
            </div>

            {/* Verified SHA-256 Brain Shard II Token Box */}
            <div
              className="rounded-2xl border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              style={{
                backgroundColor: "var(--sanctum-obsidian-bg, #0B0D13)",
                borderColor: "rgba(34, 211, 238, 0.58)",
              }}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#CFFAFE]">
                  {copy.reliquary.shardLabel}
                </p>
                <p className="font-mono text-2xl sm:text-3xl font-extrabold tracking-wider text-[#22D3EE] mt-1 select-all">
                  {mintedShard || "BRN2-0000-00000000"}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 mt-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {copy.reliquary.clearedTag}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  void handleCopyShard();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedShard ? (
                  <>
                    <Check className="w-4 h-4" />
                    {copy.reliquary.copiedBtn}
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="w-4 h-4" />
                    {copy.reliquary.copyBtn}
                  </>
                )}
              </button>
            </div>

            {/* Cross-Domain Bridge Clue #2 */}
            <div className="rounded-2xl bg-indigo-950/55 border border-indigo-400/55 p-5 flex flex-col gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {copy.reliquary.bridgeHeading}
              </p>
              <p className="text-sm font-extrabold text-cyan-100 leading-snug">
                {copy.reliquary.bridgeMessageLead}
              </p>
              <p className="text-sm text-slate-100 leading-relaxed font-semibold">
                {copy.reliquary.bridgeMessageBody}
              </p>
            </div>

            {/* Action & Portal Links */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={LIVING_ARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold transition-colors whitespace-nowrap"
              >
                {copy.reliquary.visitLivingArch}
                <ExternalLink className="w-4 h-4" />
              </a>

              <a
                href={UNBROKEN_SANCTUM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/70 text-cyan-100 text-sm font-bold transition-colors whitespace-nowrap"
              >
                {copy.reliquary.visitSanctum}
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => setStage("PASTURE")}
                className="inline-flex items-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-950/75 hover:bg-amber-900/80 border border-amber-400/65 text-amber-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {pastureCopy.replayRanchBtn}
              </button>

              <button
                type="button"
                onClick={() => setStage("BOOTH")}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.reliquary.returnToChamber}
              </button>

              <button
                type="button"
                onClick={handleExitToDriveIn}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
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

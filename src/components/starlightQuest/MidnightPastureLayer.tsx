/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Flame, RotateCcw } from "lucide-react";
import { DoorEngineId } from "../../config/evoCrushGateConfig";
import {
  LivestockKind,
  MIDNIGHT_PASTURE_COPY,
  PastureFigureKind,
} from "../../config/midnightPastureConfig";
import { QuestLang } from "../../config/starlightQuestConfig";
import { midnightPastureAudio } from "../../utils/midnightPastureAudio";
import {
  SANCTUM_ENGINE_CLASS,
  SanctumDecoyIcon,
  SanctumEngineIcon,
} from "../SanctumEnginePrimitives";

interface MidnightPastureLayerProps {
  activeEngine: DoorEngineId;
  lang: QuestLang;
  calmLights: boolean;
  audioMuted: boolean;
  onCompletePasture: () => Promise<void>;
  onBackToChamber: () => void;
}

type RanchSubStage = "PASTURE" | "DETOUR_ALLEY" | "DETOUR_SHED";
type DetourReason = "scarecrow" | "mismatch";

interface PastureActor {
  id: string;
  kind: PastureFigureKind;
  x: number; // Logical canvas coords 0..920
  y: number; // Logical canvas coords 155..385
  vx: number;
  vy: number;
  facing: 1 | -1;
  phase: number;
  herded: boolean;
  trottingToX?: number;
  trottingToY?: number;
  trottingStartMs?: number;
  trottingFromX?: number;
  trottingFromY?: number;
}

const CANVAS_W = 920;
const CANVAS_H = 400;
const STALL_ORDER: readonly LivestockKind[] = ["cow", "hen", "sheep", "pig"];
const MAX_MISTAKES = 3;
const TOTAL_LIVESTOCK = 6;

function createInitialActors(): PastureActor[] {
  // 6 true livestock (2 Cows, 2 Sheep, 1 Hen, 1 Pig) + 2 playful decoys (Hey Clanker Tin Scarecrow + Lab-Coat Rubber Duck)
  return [
    { id: "cow-1", kind: "cow", x: 145, y: 245, vx: 15, vy: 5, facing: 1, phase: 0.4, herded: false },
    { id: "sheep-1", kind: "sheep", x: 315, y: 315, vx: -14, vy: 6, facing: -1, phase: 1.8, herded: false },
    { id: "hen-1", kind: "hen", x: 485, y: 220, vx: 20, vy: -7, facing: 1, phase: 2.6, herded: false },
    { id: "scarecrow-1", kind: "scarecrow", x: 640, y: 270, vx: 7, vy: 3, facing: -1, phase: 3.4, herded: false },
    { id: "cow-2", kind: "cow", x: 785, y: 325, vx: -13, vy: -6, facing: -1, phase: 4.5, herded: false },
    { id: "pig-1", kind: "pig", x: 235, y: 350, vx: 17, vy: -5, facing: 1, phase: 5.1, herded: false },
    { id: "sheep-2", kind: "sheep", x: 560, y: 345, vx: -16, vy: -5, facing: -1, phase: 0.9, herded: false },
    { id: "duck-1", kind: "duck", x: 760, y: 210, vx: -18, vy: 7, facing: -1, phase: 2.1, herded: false },
  ];
}

// Clean vector stall icons so every stall is instantly legible even when muted
const StallIconSvg: React.FC<{ kind: LivestockKind; size?: number }> = ({
  kind,
  size = 34,
}) => {
  if (kind === "cow") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M12 16C9 12 9 9 13 10C15 11 16 14 17 16" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M36 16C39 12 39 9 35 10C33 11 32 14 31 16" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="24" cy="25" rx="12" ry="11" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
        <path d="M16 18C18 16 22 17 21 21C20 23 15 23 15 20Z" fill="#334155" />
        <ellipse cx="24" cy="31" rx="9" ry="6" fill="#FDA4AF" stroke="#9F1239" strokeWidth="1.6" />
        <circle cx="20.5" cy="31" r="1.4" fill="#881337" />
        <circle cx="27.5" cy="31" r="1.4" fill="#881337" />
        <circle cx="19" cy="23" r="1.8" fill="#0F172A" />
        <circle cx="29" cy="23" r="1.8" fill="#0F172A" />
      </svg>
    );
  }
  if (kind === "hen") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M20 12C21 9 24 9 25 12C27 9 30 11 29 14" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
        <ellipse cx="24" cy="28" rx="12" ry="10" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
        <circle cx="24" cy="18" r="7" fill="#FFFBEB" stroke="#92400E" strokeWidth="2" />
        <polygon points="30,17 36,19.5 30,22" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
        <circle cx="26" cy="17" r="1.6" fill="#0F172A" />
        <path d="M16 28C19 25 25 26 27 30C23 32 18 32 16 28Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === "sheep") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="16" cy="25" r="7" fill="#F1F5F9" />
        <circle cx="32" cy="25" r="7" fill="#F1F5F9" />
        <circle cx="24" cy="18" r="8" fill="#FFFFFF" />
        <circle cx="24" cy="28" r="9" fill="#F8FAFC" />
        <ellipse cx="24" cy="26" rx="7" ry="8" fill="#334155" stroke="#0F172A" strokeWidth="1.6" />
        <ellipse cx="14" cy="23" rx="3.5" ry="2" fill="#334155" />
        <ellipse cx="34" cy="23" rx="3.5" ry="2" fill="#334155" />
        <circle cx="21.5" cy="24.5" r="1.5" fill="#F8FAFC" />
        <circle cx="26.5" cy="24.5" r="1.5" fill="#F8FAFC" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <polygon points="14,18 11,10 20,14" fill="#F9A8D4" stroke="#9D174D" strokeWidth="1.6" />
      <polygon points="34,18 37,10 28,14" fill="#F9A8D4" stroke="#9D174D" strokeWidth="1.6" />
      <circle cx="24" cy="26" r="12" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
      <ellipse cx="24" cy="29.5" rx="6.5" ry="4.5" fill="#F472B6" stroke="#831843" strokeWidth="1.5" />
      <circle cx="21.8" cy="29.5" r="1.3" fill="#831843" />
      <circle cx="26.2" cy="29.5" r="1.3" fill="#831843" />
      <circle cx="19" cy="23" r="1.7" fill="#0F172A" />
      <circle cx="29" cy="23" r="1.7" fill="#0F172A" />
    </svg>
  );
};

/**
 * Retina-sharp WCAG-safe Two-Door Ranch-Alley Detour Canvas
 * Swept by slow 0.55 Hz desert cruiser headlights through cedar slats.
 */
const RanchAlleyDetourCanvas: React.FC<{
  calmLights: boolean;
  engineTrimHex: string;
  variant: "ALLEY" | "SHED";
}> = ({ calmLights, engineTrimHex, variant }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 720;
    const H = 170;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    let rafId = 0;
    let mounted = true;
    const startMs = performance.now();

    const draw = (nowMs: number) => {
      if (!mounted) return;
      const t = (nowMs - startMs) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep night alley backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, variant === "ALLEY" ? "#090D1A" : "#0B1018");
      bg.addColorStop(1, "#15121B");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Slow 0.55 Hz cruiser headlight sweep (WCAG 2.3.1 safe, static when calmLights is on)
      const sweepPhase = calmLights
        ? 0.5
        : (Math.sin(t * Math.PI * 2 * 0.55) + 1) * 0.5;
      const beamX = 110 + sweepPhase * (W - 220);

      const cone = ctx.createRadialGradient(
        beamX,
        H * 0.45,
        14,
        beamX,
        H * 0.45,
        245
      );
      cone.addColorStop(
        0,
        variant === "ALLEY"
          ? "rgba(254, 243, 199, 0.34)"
          : "rgba(148, 163, 184, 0.22)"
      );
      cone.addColorStop(0.55, "rgba(251, 191, 36, 0.11)");
      cone.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, W, H);

      // Horizontal cedar ranch slats casting shadow bands
      for (let y = 18; y < H; y += 26) {
        ctx.fillStyle = "#181311";
        ctx.fillRect(0, y, W, 15);
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fillRect(0, y, W, 1.5);
      }

      // Vertical fence posts
      [84, 260, 460, 636].forEach((px) => {
        ctx.fillStyle = "#110D0C";
        ctx.fillRect(px, 0, 16, H);
      });

      // Warm Engine Lantern glow pooling near left warm-door side
      const lantern = ctx.createRadialGradient(90, H * 0.5, 8, 90, H * 0.5, 130);
      lantern.addColorStop(0, `${engineTrimHex}55`);
      lantern.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lantern;
      ctx.fillRect(0, 0, 260, H);

      if (!calmLights) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      mounted = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, engineTrimHex, variant]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[140px] sm:h-[168px] rounded-xl border border-slate-700/80 block"
      aria-hidden="true"
    />
  );
};

export const MidnightPastureLayer: React.FC<MidnightPastureLayerProps> = ({
  activeEngine,
  lang,
  calmLights,
  audioMuted,
  onCompletePasture,
  onBackToChamber,
}) => {
  const copy = MIDNIGHT_PASTURE_COPY[lang];
  const flavor = copy.engineFlavor[activeEngine];

  const [subStage, setSubStage] = useState<RanchSubStage>("PASTURE");
  const [detourReason, setDetourReason] = useState<DetourReason>("mismatch");
  const [stallCounts, setStallCounts] = useState<Record<LivestockKind, number>>({
    cow: 0,
    hen: 0,
    sheep: 0,
    pig: 0,
  });
  const [mistakes, setMistakes] = useState<number>(0);
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);
  const [draggingActorId, setDraggingActorId] = useState<string | null>(null);
  const [hoveredStall, setHoveredStall] = useState<LivestockKind | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<"info" | "success" | "warn">("info");
  const [isCompleting, setIsCompleting] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stallRefs = useRef<Record<LivestockKind, HTMLButtonElement | null>>({
    cow: null,
    hen: null,
    sheep: null,
    pig: null,
  });

  // Mutable animation refs for zero-GC 60fps Chromebook performance
  const actorsRef = useRef<PastureActor[]>(createInitialActors());
  const lanternRef = useRef<{ x: number; y: number; active: boolean }>({
    x: CANVAS_W * 0.5,
    y: CANVAS_H * 0.65,
    active: false,
  });
  const lastLitIdRef = useRef<string | null>(null);
  const voiceCooldownRef = useRef<Record<string, number>>({});
  const selectedIdRef = useRef<string | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  const langRef = useRef<QuestLang>(lang);
  const audioMutedRef = useRef<boolean>(audioMuted);
  const completionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedActorId;
  }, [selectedActorId]);

  useEffect(() => {
    draggingIdRef.current = draggingActorId;
  }, [draggingActorId]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    audioMutedRef.current = audioMuted;
  }, [audioMuted]);

  const totalHerded =
    stallCounts.cow + stallCounts.hen + stallCounts.sheep + stallCounts.pig;

  // Manage Layer 2 Web Audio cleanly (unmounts oscillators on transition or unmount)
  useEffect(() => {
    if (audioMuted) {
      midnightPastureAudio.stop();
      return;
    }
    if (subStage === "PASTURE") {
      midnightPastureAudio.start("PASTURE");
    } else {
      midnightPastureAudio.start("DETOUR");
    }
    return () => {
      midnightPastureAudio.stop();
    };
  }, [audioMuted, subStage]);

  useEffect(() => {
    return () => {
      midnightPastureAudio.stop();
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  const getBubbleTextForKind = useCallback(
    (kind: PastureFigureKind, activeLang: QuestLang): string => {
      const c = MIDNIGHT_PASTURE_COPY[activeLang];
      if (kind === "scarecrow") return c.scarecrowBubble;
      if (kind === "duck") return c.duckBubble;
      return c.stalls[kind].callText;
    },
    []
  );

  const resetPasture = useCallback(
    (keepDetourHint = false) => {
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
        completionTimerRef.current = null;
      }
      midnightPastureAudio.playGateClick(audioMutedRef.current);
      actorsRef.current = createInitialActors();
      setStallCounts({ cow: 0, hen: 0, sheep: 0, pig: 0 });
      setMistakes(0);
      setSelectedActorId(null);
      setDraggingActorId(null);
      setHoveredStall(null);
      setIsCompleting(false);
      setSubStage("PASTURE");
      if (!keepDetourHint) {
        setStatusMessage(null);
        setStatusTone("info");
      }
    },
    []
  );

  const triggerAnimalVoiceWithCooldown = useCallback(
    (actor: PastureActor, force = false) => {
      const now = performance.now();
      const prev = voiceCooldownRef.current[actor.id] || 0;
      if (force || now - prev > 1300) {
        voiceCooldownRef.current[actor.id] = now;
        midnightPastureAudio.playAnimalVoice(actor.kind, audioMutedRef.current);
      }
    },
    []
  );

  const assignActorToStall = useCallback(
    (actorId: string, stallId: LivestockKind) => {
      if (isCompleting || subStage !== "PASTURE") return;
      const actor = actorsRef.current.find((a) => a.id === actorId);
      if (!actor || actor.herded) return;

      const c = MIDNIGHT_PASTURE_COPY[langRef.current];
      const stallSpec = c.stalls[stallId];

      // 1. Tin Scarecrow placed into ANY livestock stall -> Instant Two-Door Ranch-Alley Detour!
      if (actor.kind === "scarecrow") {
        midnightPastureAudio.playAnimalVoice("scarecrow", audioMutedRef.current);
        setSelectedActorId(null);
        setDraggingActorId(null);
        setDetourReason("scarecrow");
        setStatusMessage(c.scarecrowWarning);
        setStatusTone("warn");
        setSubStage("DETOUR_ALLEY");
        return;
      }

      // 2. Lab-Coat Rubber Duck Easter egg -> friendly quack cameo, never penalizes
      if (actor.kind === "duck") {
        midnightPastureAudio.playAnimalVoice("duck", audioMutedRef.current);
        setSelectedActorId(null);
        setDraggingActorId(null);
        setStatusMessage(c.duckCameoToast);
        setStatusTone("info");
        return;
      }

      // 3. Matching livestock stall check
      if (actor.kind === stallId) {
        if (stallCounts[stallId] >= stallSpec.capacity) {
          midnightPastureAudio.playMismatchNudge(audioMutedRef.current);
          setStatusMessage(c.stallFullToast(stallSpec.title));
          setStatusTone("info");
          return;
        }

        // Start trot animation toward the matching stall along the top fence
        const stallIdx = STALL_ORDER.indexOf(stallId);
        const targetX = (stallIdx + 0.5) * (CANVAS_W / 4);
        actor.herded = true;
        actor.trottingFromX = actor.x;
        actor.trottingFromY = actor.y;
        actor.trottingToX = targetX;
        actor.trottingToY = 122;
        actor.trottingStartMs = performance.now();

        const nextTotal = totalHerded + 1;
        setStallCounts((prev) => ({ ...prev, [stallId]: prev[stallId] + 1 }));
        setSelectedActorId(null);
        setDraggingActorId(null);
        midnightPastureAudio.playHerdSuccess(audioMutedRef.current, nextTotal);
        setStatusMessage(
          c.herdSuccessToast(stallSpec.animalName, stallSpec.title, nextTotal)
        );
        setStatusTone("success");

        // Win condition: all 6 true livestock safely herded while Tin Scarecrow stays on watch!
        if (nextTotal >= TOTAL_LIVESTOCK) {
          setIsCompleting(true);
          midnightPastureAudio.playTackRoomUnlock(audioMutedRef.current);
          completionTimerRef.current = window.setTimeout(() => {
            midnightPastureAudio.stop();
            void onCompletePasture();
          }, 950);
        }
        return;
      }

      // 4. Mismatched livestock stall -> nudge + increment missteps (3 triggers Ranch-Alley Detour)
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setSelectedActorId(null);
      setDraggingActorId(null);
      midnightPastureAudio.playMismatchNudge(audioMutedRef.current);

      const heardCall = c.stalls[actor.kind].callText;
      setStatusMessage(
        c.mismatchToast(heardCall, stallSpec.title, nextMistakes, MAX_MISTAKES)
      );
      setStatusTone("warn");

      if (nextMistakes >= MAX_MISTAKES) {
        setDetourReason("mismatch");
        setSubStage("DETOUR_ALLEY");
      }
    },
    [isCompleting, mistakes, onCompletePasture, stallCounts, subStage, totalHerded]
  );

  // Main Retina-Sharp Moonlit Pasture Canvas loop (cleanly cancelled on unmount or detour)
  useEffect(() => {
    if (subStage !== "PASTURE") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;

    // Pre-seed twinkling starfield (deterministic so zero flicker)
    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 197 + 41) % (CANVAS_W - 24)) + 12,
      y: ((i * 83 + 17) % 102) + 8,
      r: (i % 3 === 0 ? 1.7 : 1.1),
      phase: i * 0.73,
      freq: 0.22 + (i % 4) * 0.08, // strictly < 0.55 Hz WCAG safe
    }));

    // Pre-seed gentle ground mist ribbons
    const mistBands = [
      { y: 200, speed: 9, amp: 12, alpha: 0.12 },
      { y: 275, speed: -7, amp: 16, alpha: 0.14 },
      { y: 345, speed: 11, amp: 14, alpha: 0.16 },
    ];

    let rafId = 0;
    let mounted = true;
    let lastMs = performance.now();
    const startMs = lastMs;

    const drawSilhouette = (
      actor: PastureActor,
      litAmount: number,
      isSelected: boolean,
      t: number
    ) => {
      const bob = calmLights ? 0 : Math.sin(t * 2.4 + actor.phase) * 2.2;
      ctx.save();
      ctx.translate(actor.x, actor.y + bob);

      // Soft ground shadow
      ctx.fillStyle = "rgba(4, 7, 15, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, 22, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Selected Engine-colored halo ring
      if (isSelected) {
        ctx.strokeStyle = flavor.lanternTrimHex;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 4, 34, 27, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Flip horizontally by facing direction (except Scarecrow which faces forward)
      const dir = actor.kind === "scarecrow" ? 1 : actor.facing;
      ctx.scale(dir, 1);

      const darkFill = "#121A2B";
      const darkStroke = "rgba(148, 163, 184, 0.35)";

      if (actor.kind === "cow") {
        // Rounded cow body + head + horns
        ctx.fillStyle = litAmount > 0.35 ? "#F8FAFC" : darkFill;
        ctx.strokeStyle = litAmount > 0.35 ? "#334155" : darkStroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-2, 4, 23, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Legs
        ctx.fillStyle = litAmount > 0.35 ? "#E2E8F0" : darkFill;
        ctx.fillRect(-16, 13, 5, 11);
        ctx.fillRect(-5, 14, 5, 10);
        ctx.fillRect(7, 14, 5, 10);
        ctx.fillRect(15, 13, 5, 11);
        // Spots when illuminated
        if (litAmount > 0.35) {
          ctx.fillStyle = "#334155";
          ctx.beginPath();
          ctx.ellipse(-8, 1, 7, 5, 0.2, 0, Math.PI * 2);
          ctx.ellipse(7, 6, 5, 4, -0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        // Head + horns + snout
        ctx.fillStyle = litAmount > 0.35 ? "#F8FAFC" : darkFill;
        ctx.beginPath();
        ctx.ellipse(22, -3, 10, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = litAmount > 0.35 ? "#FDE68A" : darkStroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(19, -11);
        ctx.quadraticCurveTo(16, -18, 21, -16);
        ctx.moveTo(25, -11);
        ctx.quadraticCurveTo(28, -18, 24, -16);
        ctx.stroke();
        if (litAmount > 0.35) {
          ctx.fillStyle = "#FDA4AF";
          ctx.beginPath();
          ctx.ellipse(28, 0, 5.5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0F172A";
          ctx.beginPath();
          ctx.arc(24, -5, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (actor.kind === "sheep") {
        // Fluffy wool cloud body
        ctx.fillStyle = litAmount > 0.35 ? "#F8FAFC" : darkFill;
        ctx.strokeStyle = litAmount > 0.35 ? "#CBD5E1" : darkStroke;
        ctx.lineWidth = 1.8;
        [
          [-12, 3, 11],
          [-2, -4, 12],
          [8, 2, 11],
          [0, 8, 11],
        ].forEach(([cx, cy, r]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        });
        // Dark face & legs
        ctx.fillStyle = litAmount > 0.35 ? "#334155" : "#0B1120";
        ctx.fillRect(-11, 14, 4, 9);
        ctx.fillRect(6, 14, 4, 9);
        ctx.beginPath();
        ctx.ellipse(17, 1, 7.5, 6.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
        if (litAmount > 0.35) {
          ctx.fillStyle = "#F8FAFC";
          ctx.beginPath();
          ctx.arc(19.5, -0.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (actor.kind === "hen") {
        // Rounded cozy hen
        ctx.fillStyle = litAmount > 0.35 ? "#FEF3C7" : darkFill;
        ctx.strokeStyle = litAmount > 0.35 ? "#B45309" : darkStroke;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(-2, 6, 15, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tail feathers
        ctx.beginPath();
        ctx.moveTo(-14, 3);
        ctx.lineTo(-22, -7);
        ctx.lineTo(-10, -2);
        ctx.closePath();
        ctx.fill();
        // Head + red comb + beak
        ctx.beginPath();
        ctx.arc(12, -4, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (litAmount > 0.35) {
          ctx.fillStyle = "#EF4444";
          ctx.beginPath();
          ctx.arc(10, -12, 3.2, 0, Math.PI * 2);
          ctx.arc(14, -11.5, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#F59E0B";
          ctx.beginPath();
          ctx.moveTo(19, -5);
          ctx.lineTo(25, -3);
          ctx.lineTo(19, -1);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#0F172A";
          ctx.beginPath();
          ctx.arc(14.5, -5.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = litAmount > 0.35 ? "#F59E0B" : darkStroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 16);
        ctx.lineTo(-4, 22);
        ctx.moveTo(4, 16);
        ctx.lineTo(4, 22);
        ctx.stroke();
      } else if (actor.kind === "pig") {
        // Plump pig silhouette + curly tail + flat snout
        ctx.fillStyle = litAmount > 0.35 ? "#FBCFE8" : darkFill;
        ctx.strokeStyle = litAmount > 0.35 ? "#9D174D" : darkStroke;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(0, 5, 19, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-12, 14, 4.5, 9);
        ctx.fillRect(8, 14, 4.5, 9);
        // Ears
        ctx.beginPath();
        ctx.moveTo(11, -5);
        ctx.lineTo(14, -14);
        ctx.lineTo(19, -5);
        ctx.closePath();
        ctx.fill();
        // Snout
        ctx.fillStyle = litAmount > 0.35 ? "#F472B6" : darkFill;
        ctx.beginPath();
        ctx.ellipse(21, 5, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (litAmount > 0.35) {
          ctx.fillStyle = "#0F172A";
          ctx.beginPath();
          ctx.arc(15, 0, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // Curly tail
        ctx.strokeStyle = litAmount > 0.35 ? "#F472B6" : darkStroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-21, 3, 3.5, 0, Math.PI * 1.65);
        ctx.stroke();
      } else if (actor.kind === "scarecrow") {
        // Hey Clanker Riveted Tin Scarecrow decoy
        ctx.strokeStyle = litAmount > 0.35 ? "#94A3B8" : darkStroke;
        ctx.lineWidth = 4;
        // Post & crossbar arms
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(0, 23);
        ctx.moveTo(-22, -2);
        ctx.lineTo(22, -2);
        ctx.stroke();
        // Riveted tin torso
        ctx.fillStyle = litAmount > 0.35 ? "#64748B" : darkFill;
        ctx.strokeStyle = litAmount > 0.35 ? "#CBD5E1" : darkStroke;
        ctx.lineWidth = 1.8;
        ctx.fillRect(-11, -6, 22, 20);
        ctx.strokeRect(-11, -6, 22, 20);
        // Tin bucket head + pointed tin hat
        ctx.fillStyle = litAmount > 0.35 ? "#94A3B8" : darkFill;
        ctx.fillRect(-8, -21, 16, 14);
        ctx.strokeRect(-8, -21, 16, 14);
        ctx.beginPath();
        ctx.moveTo(-13, -21);
        ctx.lineTo(0, -34);
        ctx.lineTo(13, -21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (litAmount > 0.35) {
          // Glowing amber tin eyes + rivets
          ctx.fillStyle = "#FBBF24";
          ctx.beginPath();
          ctx.arc(-3.5, -14, 1.8, 0, Math.PI * 2);
          ctx.arc(3.5, -14, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#E2E8F0";
          ctx.fillRect(-8, -3, 2, 2);
          ctx.fillRect(6, -3, 2, 2);
          ctx.fillRect(-8, 8, 2, 2);
          ctx.fillRect(6, 8, 2, 2);
        }
      } else {
        // Lab-Coat Rubber Duck Easter Egg
        ctx.fillStyle = litAmount > 0.35 ? "#FACC15" : darkFill;
        ctx.strokeStyle = litAmount > 0.35 ? "#CA8A04" : darkStroke;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 8, 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny white lab coat over body
        if (litAmount > 0.35) {
          ctx.fillStyle = "#F8FAFC";
          ctx.beginPath();
          ctx.ellipse(-2, 9, 10, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Head + orange bill + lab goggles
        ctx.fillStyle = litAmount > 0.35 ? "#FDE047" : darkFill;
        ctx.beginPath();
        ctx.arc(9, -3, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (litAmount > 0.35) {
          ctx.fillStyle = "#F97316";
          ctx.beginPath();
          ctx.ellipse(17, -2, 4.5, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#38BDF8";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(10.5, -4, 2.8, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const drawComicBubble = (
      x: number,
      y: number,
      text: string,
      accentHex: string
    ) => {
      ctx.save();
      ctx.font = "800 12px 'Plus Jakarta Sans', system-ui, sans-serif";
      const metrics = ctx.measureText(text);
      const padX = 12;
      const bw = Math.min(280, Math.max(76, metrics.width + padX * 2));
      const bh = 28;
      const bx = Math.max(10, Math.min(CANVAS_W - bw - 10, x - bw / 2));
      const by = Math.max(12, y - 58);

      // Vintage cream comic bubble with crisp dark border
      ctx.fillStyle = "#FFFBEB";
      ctx.strokeStyle = "#1E1B18";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      // Engine-tinted inner accent underline
      ctx.fillStyle = accentHex;
      ctx.fillRect(bx + 8, by + bh - 4, bw - 16, 2.2);

      // Pointer triangle
      const tipX = Math.max(bx + 14, Math.min(bx + bw - 14, x));
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.moveTo(tipX - 6, by + bh - 1);
      ctx.lineTo(tipX + 6, by + bh - 1);
      ctx.lineTo(tipX, by + bh + 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tipX - 6, by + bh);
      ctx.lineTo(tipX, by + bh + 8);
      ctx.lineTo(tipX + 6, by + bh);
      ctx.stroke();

      ctx.fillStyle = "#18181B";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, bx + bw / 2, by + bh / 2 - 1);
      ctx.restore();
    };

    const renderFrame = (nowMs: number) => {
      if (!mounted) return;
      const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
      lastMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Moonlit Sonoran Night Sky
      const sky = ctx.createLinearGradient(0, 0, 0, 145);
      sky.addColorStop(0, "#050916");
      sky.addColorStop(0.65, "#0E1730");
      sky.addColorStop(1, "#18243E");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, 148);

      // Twinkling stars (< 0.55 Hz, static when calmLights is on)
      stars.forEach((s) => {
        const twinkle = calmLights
          ? 0.72
          : 0.45 + 0.55 * ((Math.sin(t * Math.PI * 2 * s.freq + s.phase) + 1) * 0.5);
        ctx.fillStyle = `rgba(254, 249, 195, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Occasional slow shooting star (< 0.25 Hz cycle, disabled under calmLights)
      if (!calmLights) {
        const cycle = t % 6.5;
        if (cycle < 1.15) {
          const p = cycle / 1.15;
          const sx = 120 + p * 260;
          const sy = 22 + p * 54;
          const alpha = Math.sin(p * Math.PI) * 0.75;
          const grad = ctx.createLinearGradient(sx, sy, sx - 52, sy - 11);
          grad.addColorStop(0, `rgba(254, 249, 195, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, "rgba(254, 249, 195, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 52, sy - 11);
          ctx.stroke();
        }
      }

      // Crescent Moon
      ctx.save();
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(CANVAS_W - 86, 46, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#081024";
      ctx.beginPath();
      ctx.arc(CANVAS_W - 76, 41, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant Sonoran desert mesas & saguaro silhouettes
      ctx.fillStyle = "#0A1122";
      ctx.beginPath();
      ctx.moveTo(0, 146);
      ctx.lineTo(0, 118);
      ctx.lineTo(130, 112);
      ctx.lineTo(185, 96);
      ctx.lineTo(295, 96);
      ctx.lineTo(340, 118);
      ctx.lineTo(540, 116);
      ctx.lineTo(620, 92);
      ctx.lineTo(745, 92);
      ctx.lineTo(800, 114);
      ctx.lineTo(CANVAS_W, 110);
      ctx.lineTo(CANVAS_W, 146);
      ctx.closePath();
      ctx.fill();

      // 2. Moonlit Pasture Ground
      const meadow = ctx.createLinearGradient(0, 140, 0, CANVAS_H);
      meadow.addColorStop(0, "#0E1D24");
      meadow.addColorStop(0.5, "#0B161E");
      meadow.addColorStop(1, "#070E15");
      ctx.fillStyle = meadow;
      ctx.fillRect(0, 140, CANVAS_W, CANVAS_H - 140);

      // Rustic Cedar Split-Rail Pasture Fence along top edge
      ctx.fillStyle = "#4A2C1D";
      ctx.fillRect(0, 134, CANVAS_W, 6);
      ctx.fillRect(0, 148, CANVAS_W, 6);
      for (let fx = 28; fx < CANVAS_W; fx += 92) {
        ctx.fillStyle = "#3B2216";
        ctx.fillRect(fx, 124, 10, 36);
        ctx.fillStyle = "rgba(254, 243, 199, 0.14)";
        ctx.fillRect(fx, 124, 10, 2);
      }

      // 3. Update & Draw Actors (8 Figures)
      const actors = actorsRef.current;
      const lantern = lanternRef.current;
      let litActorNow: PastureActor | null = null;
      let bestDist = 86;

      for (const actor of actors) {
        if (actor.herded) {
          // Smooth trot home animation
          if (
            actor.trottingStartMs !== undefined &&
            actor.trottingFromX !== undefined &&
            actor.trottingFromY !== undefined &&
            actor.trottingToX !== undefined &&
            actor.trottingToY !== undefined
          ) {
            const prog = Math.min(1, (nowMs - actor.trottingStartMs) / 480);
            const ease = 1 - Math.pow(1 - prog, 3);
            actor.x = actor.trottingFromX + (actor.trottingToX - actor.trottingFromX) * ease;
            actor.y = actor.trottingFromY + (actor.trottingToY - actor.trottingFromY) * ease;
            if (prog < 1) {
              ctx.save();
              ctx.globalAlpha = 1 - prog * 0.7;
              drawSilhouette(actor, 1, false, t);
              ctx.restore();
            }
          }
          continue;
        }

        const isBeingDragged = draggingIdRef.current === actor.id;
        if (!isBeingDragged && !calmLights) {
          // Gentle unhurried pasture wandering
          actor.x += actor.vx * dt;
          actor.y += actor.vy * dt;

          if (actor.x < 56) {
            actor.x = 56;
            actor.vx = Math.abs(actor.vx);
            actor.facing = 1;
          } else if (actor.x > CANVAS_W - 56) {
            actor.x = CANVAS_W - 56;
            actor.vx = -Math.abs(actor.vx);
            actor.facing = -1;
          }
          if (actor.y < 188) {
            actor.y = 188;
            actor.vy = Math.abs(actor.vy);
          } else if (actor.y > CANVAS_H - 42) {
            actor.y = CANVAS_H - 42;
            actor.vy = -Math.abs(actor.vy);
          }
        }

        const dist = lantern.active
          ? Math.hypot(actor.x - lantern.x, actor.y - lantern.y)
          : 999;
        const isSelected = selectedIdRef.current === actor.id;
        const lit = isSelected || isBeingDragged ? 1 : Math.max(0, 1 - dist / 95);

        if (dist < bestDist) {
          bestDist = dist;
          litActorNow = actor;
        }

        drawSilhouette(actor, lit, isSelected || isBeingDragged, t);
      }

      // Soft Drifting Ground Mist Ribbons
      mistBands.forEach((band, idx) => {
        const shift = calmLights ? 0 : (t * band.speed) % 240;
        const grad = ctx.createLinearGradient(0, band.y - 18, 0, band.y + 22);
        grad.addColorStop(0, "rgba(186, 230, 253, 0)");
        grad.addColorStop(0.5, `rgba(186, 230, 253, ${band.alpha})`);
        grad.addColorStop(1, "rgba(186, 230, 253, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, band.y + 22);
        for (let x = 0; x <= CANVAS_W + 60; x += 60) {
          const waveY =
            band.y + Math.sin((x + shift) * 0.015 + idx) * band.amp;
          ctx.lineTo(x, waveY);
        }
        ctx.lineTo(CANVAS_W, band.y + 26);
        ctx.closePath();
        ctx.fill();
      });

      // 4. Warm Brass Barn Lantern Halo (tinted with active Engine trim!)
      if (lantern.active) {
        const halo = ctx.createRadialGradient(
          lantern.x,
          lantern.y,
          10,
          lantern.x,
          lantern.y,
          96
        );
        halo.addColorStop(0, "rgba(254, 243, 199, 0.32)");
        halo.addColorStop(0.55, "rgba(251, 191, 36, 0.14)");
        halo.addColorStop(0.85, flavor.lanternGlowRgba);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lantern.x, lantern.y, 96, 0, Math.PI * 2);
        ctx.fill();

        // Crisp Brass + Engine-Trimmed Lantern Ring
        ctx.strokeStyle = flavor.lanternTrimHex;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(lantern.x, lantern.y, 68, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 5. Trigger barnyard voice when lantern sweeps onto a new silhouette
      if (litActorNow && litActorNow.id !== lastLitIdRef.current) {
        lastLitIdRef.current = litActorNow.id;
        triggerAnimalVoiceWithCooldown(litActorNow, false);
      } else if (!litActorNow) {
        lastLitIdRef.current = null;
      }

      // 6. Vintage Comic Speech Bubble for lit OR selected silhouette (mute-friendly!)
      const bubbleTarget =
        actors.find(
          (a) =>
            !a.herded &&
            (a.id === draggingIdRef.current || a.id === selectedIdRef.current)
        ) || litActorNow;

      if (bubbleTarget) {
        const bubbleText = getBubbleTextForKind(bubbleTarget.kind, langRef.current);
        drawComicBubble(
          bubbleTarget.x,
          bubbleTarget.y,
          bubbleText,
          flavor.lanternTrimHex
        );
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      mounted = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [
    calmLights,
    flavor.lanternGlowRgba,
    flavor.lanternTrimHex,
    getBubbleTextForKind,
    subStage,
    triggerAnimalVoiceWithCooldown,
  ]);

  // Helper: map client pointer coordinates to logical canvas coordinates
  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const findActorNear = (x: number, y: number): PastureActor | null => {
    let best: PastureActor | null = null;
    let bestDist = 48;
    for (const actor of actorsRef.current) {
      if (actor.herded) continue;
      const d = Math.hypot(actor.x - x, actor.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = actor;
      }
    }
    return best;
  };

  const detectStallAtClientPoint = (
    clientX: number,
    clientY: number
  ): LivestockKind | null => {
    for (const stallId of STALL_ORDER) {
      const el = stallRefs.current[stallId];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        clientX >= r.left - 8 &&
        clientX <= r.right + 8 &&
        clientY >= r.top - 8 &&
        clientY <= r.bottom + 14
      ) {
        return stallId;
      }
    }
    return null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;
    lanternRef.current = { x: pt.x, y: pt.y, active: true };

    if (draggingIdRef.current) {
      const dragged = actorsRef.current.find(
        (a) => a.id === draggingIdRef.current && !a.herded
      );
      if (dragged) {
        dragged.x = Math.max(40, Math.min(CANVAS_W - 40, pt.x));
        dragged.y = Math.max(110, Math.min(CANVAS_H - 36, pt.y));
      }
      setHoveredStall(detectStallAtClientPoint(e.clientX, e.clientY));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isCompleting) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;
    lanternRef.current = { x: pt.x, y: pt.y, active: true };

    const hit = findActorNear(pt.x, pt.y);
    if (!hit) {
      setSelectedActorId(null);
      return;
    }

    triggerAnimalVoiceWithCooldown(hit, true);

    if (hit.kind === "duck") {
      setSelectedActorId(hit.id);
      setStatusMessage(copy.duckCameoToast);
      setStatusTone("info");
      return;
    }

    setSelectedActorId(hit.id);
    setDraggingActorId(hit.id);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture error on older touch browsers
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingIdRef.current) return;
    const draggedId = draggingIdRef.current;
    setDraggingActorId(null);
    setHoveredStall(null);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    // Check if dropped onto a Barn Stall button OR dragged up onto the top fence bay
    const directStall = detectStallAtClientPoint(e.clientX, e.clientY);
    if (directStall) {
      assignActorToStall(draggedId, directStall);
      return;
    }

    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (pt && pt.y < 148) {
      const col = Math.min(3, Math.max(0, Math.floor((pt.x / CANVAS_W) * 4)));
      assignActorToStall(draggedId, STALL_ORDER[col]);
      return;
    }

    // Otherwise clamp back smoothly into pasture bounds (stays selected for click-stall herding!)
    const actor = actorsRef.current.find((a) => a.id === draggedId);
    if (actor && !actor.herded) {
      actor.y = Math.max(195, Math.min(CANVAS_H - 42, actor.y));
    }
  };

  const selectedActor = selectedActorId
    ? actorsRef.current.find((a) => a.id === selectedActorId && !a.herded) ||
      null
    : null;

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col gap-5">
      {/* Top Engine-Flavored Field-Guide Plaque & Controls */}
      <section
        className="rounded-2xl border p-4 sm:p-5 flex flex-col gap-3"
        style={{
          background: `linear-gradient(180deg, ${flavor.surfaceTint} 0%, #0A0F1E 100%)`,
          borderColor: flavor.borderHex,
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span style={{ color: flavor.lanternTrimHex }}>
                {copy.layerKicker}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="text-amber-200">{flavor.plaqueBadge}</span>
            </div>
            <h2
              className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5 leading-tight"
              style={{ textWrap: "balance" }}
            >
              {copy.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed max-w-3xl">
              {flavor.plaqueNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#070B16] border border-slate-700/80 text-xs font-mono tabular-nums">
              <span className="font-extrabold text-emerald-300">
                {copy.herdedProgress(totalHerded, TOTAL_LIVESTOCK)}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                |
              </span>
              <span
                className={`font-bold ${
                  mistakes > 0 ? "text-amber-300" : "text-slate-400"
                }`}
              >
                {copy.mistakeCounter(mistakes, MAX_MISTAKES)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => resetPasture(false)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {copy.resetBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                midnightPastureAudio.stop();
                onBackToChamber();
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {copy.backToLayer1Btn}
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACTIVE PASTURE PLAY VIEW                                          */}
      {/* ================================================================= */}
      {subStage === "PASTURE" && (
        <section className="rounded-2xl bg-[#0B101E] border border-slate-700/80 p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {copy.instructions}
          </p>

          {/* FOUR COZY WOODEN BARN STALLS ALONG THE TOP FENCE */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {STALL_ORDER.map((stallId) => {
              const spec = copy.stalls[stallId];
              const count = stallCounts[stallId];
              const isFull = count >= spec.capacity;
              const isDropHighlight = hoveredStall === stallId;
              const isSelectableTarget = Boolean(selectedActor) && !isFull;

              return (
                <button
                  key={stallId}
                  ref={(el) => {
                    stallRefs.current[stallId] = el;
                  }}
                  type="button"
                  onClick={() => {
                    if (selectedActor) {
                      assignActorToStall(selectedActor.id, stallId);
                    } else {
                      midnightPastureAudio.playAnimalVoice(stallId, audioMuted);
                    }
                  }}
                  className={`relative rounded-xl border-2 p-3 text-left transition-all cursor-pointer flex flex-col gap-1.5 min-h-[104px] ${
                    isDropHighlight
                      ? "scale-[1.03] shadow-[0_0_24px_rgba(251,191,36,0.45)]"
                      : isSelectableTarget
                      ? "hover:-translate-y-0.5 shadow-[0_0_16px_rgba(251,191,36,0.18)]"
                      : "hover:brightness-110"
                  }`}
                  style={{
                    background: `linear-gradient(180deg, ${spec.roofTint} 0%, ${spec.woodTint} 26%, #171210 100%)`,
                    borderColor: isDropHighlight
                      ? "#FDE047"
                      : isFull
                      ? "#34D399"
                      : isSelectableTarget
                      ? flavor.lanternTrimHex
                      : "rgba(148, 163, 184, 0.35)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StallIconSvg kind={stallId} size={34} />
                    <span
                      className={`font-mono text-xs font-extrabold tabular-nums ${
                        isFull ? "text-emerald-300" : "text-amber-200"
                      }`}
                    >
                      {count}/{spec.capacity}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight truncate">
                      {spec.title}
                    </p>
                    <p className="text-[11px] font-bold text-amber-200/95 mt-0.5 truncate">
                      {spec.animalName} · {spec.callText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Moonlit Desert Ranch Pasture Canvas */}
          <div className="relative w-full">
            <canvas
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerLeave={() => {
                if (!draggingIdRef.current) {
                  lanternRef.current.active = false;
                }
              }}
              className="w-full h-[300px] sm:h-[360px] md:h-[400px] rounded-xl border-2 block touch-none select-none cursor-crosshair"
              style={{ borderColor: flavor.borderHex }}
              aria-label={copy.title}
            />

            {/* Win Overlay Banner */}
            {isCompleting && (
              <div className="absolute inset-0 rounded-xl bg-[#070B16]/80 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 animate-pop-in">
                <CheckCircle2 className="w-12 h-12 text-emerald-300 mb-2" />
                <p className="font-display text-lg sm:text-2xl font-extrabold text-white">
                  {copy.winBannerTitle}
                </p>
                <p className="text-xs sm:text-sm text-amber-200 mt-1 max-w-md">
                  {copy.winBannerSub}
                </p>
              </div>
            )}
          </div>

          {/* Live Lantern Prompt / Feedback Strip */}
          <div
            className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2.5 ${
              statusTone === "success"
                ? "bg-emerald-950/45 border-emerald-400/50 text-emerald-100"
                : statusTone === "warn"
                ? "bg-amber-950/50 border-amber-400/60 text-amber-100"
                : "bg-[#080C18] border-slate-700/80 text-slate-200"
            }`}
            role="status"
            aria-live="polite"
          >
            <Flame
              className="w-4 h-4 shrink-0"
              style={{ color: flavor.lanternTrimHex }}
            />
            <span>
              {statusMessage ||
                (selectedActor
                  ? copy.selectedPrompt(
                      getBubbleTextForKind(selectedActor.kind, lang)
                    )
                  : copy.idlePrompt)}
            </span>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* TWO-DOOR RANCH-ALLEY DETOUR RECOVERY                              */}
      {/* ================================================================= */}
      {(subStage === "DETOUR_ALLEY" || subStage === "DETOUR_SHED") && (
        <section className="rounded-2xl bg-[#0B101E] border border-slate-700/80 p-5 sm:p-6 flex flex-col gap-5 animate-pop-in shadow-2xl">
          <div>
            <p className="text-xs font-bold tracking-wide text-amber-300">
              {copy.detour.kicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              {subStage === "DETOUR_ALLEY"
                ? copy.detour.title
                : copy.detour.coldShedTitle}
            </h3>
            <p className="text-sm text-slate-300 mt-1.5 leading-relaxed max-w-3xl">
              {subStage === "DETOUR_ALLEY"
                ? detourReason === "scarecrow"
                  ? copy.detour.subtitleScarecrow
                  : copy.detour.subtitleMismatch
                : copy.detour.coldShedBody}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <RanchAlleyDetourCanvas
              calmLights={calmLights}
              engineTrimHex={flavor.lanternTrimHex}
              variant={subStage === "DETOUR_ALLEY" ? "ALLEY" : "SHED"}
            />
            <p className="text-[11px] text-slate-400 px-1">
              {copy.detour.headlightCaption}
            </p>
          </div>

          {/* Bilingual Barn Lantern Hint */}
          <div
            className="rounded-xl border px-4 py-3.5 text-xs sm:text-sm text-slate-100 leading-relaxed"
            style={{
              backgroundColor: flavor.surfaceTint,
              borderColor: flavor.borderHex,
            }}
          >
            <strong style={{ color: flavor.lanternTrimHex }}>
              {copy.detour.lanternHintTitle}:
            </strong>{" "}
            {copy.detour.lanternHintBody}
          </div>

          {/* EXACTLY TWO ONWARD DOORS: Warm Engine Barn Door vs. Cold Slate Door */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-amber-200/95">
              {copy.detour.chooseRule}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
              {/* Door 1: Warm Engine-Colored Barn Door */}
              <button
                type="button"
                onClick={() => resetPasture(false)}
                className={`sanctum-engine-door ${SANCTUM_ENGINE_CLASS[activeEngine]} w-full text-center gap-3 cursor-pointer`}
                style={calmLights ? { animation: "none" } : undefined}
              >
                <div className="relative z-10 flex items-center justify-center">
                  <SanctumEngineIcon
                    id={activeEngine}
                    lit={true}
                    unlocked={false}
                  />
                </div>
                <div className="relative z-10">
                  <p className="font-display text-lg font-extrabold text-white leading-tight">
                    {flavor.warmDoorTitle}
                  </p>
                  <p className="text-xs text-slate-200/90 mt-1 leading-snug">
                    {flavor.warmDoorSub}
                  </p>
                </div>
                <span
                  className="relative z-10 text-xs font-extrabold mt-1"
                  style={{ color: flavor.lanternTrimHex }}
                >
                  {copy.detour.warmDoorCta} →
                </span>
              </button>

              {/* Door 2: Cold Slate Door */}
              <button
                type="button"
                onClick={() => {
                  midnightPastureAudio.playGateClick(audioMuted);
                  setSubStage((prev) =>
                    prev === "DETOUR_ALLEY" ? "DETOUR_SHED" : "DETOUR_ALLEY"
                  );
                }}
                className="sanctum-decoy-door sanctum-decoy-shaft w-full text-center gap-3 cursor-pointer"
              >
                <SanctumDecoyIcon variant="shaft" />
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
        </section>
      )}
    </div>
  );
};

/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import {
  QUEST_COPY,
  QuestLang,
} from "../../config/starlightQuestConfig";
import { starlightAudio } from "../../utils/starlightAudio";

interface DucksInARowGameProps {
  lang: QuestLang;
  calmLights: boolean;
  muted: boolean;
  alreadySolved: boolean;
  onSolved: () => void;
}

type LaneId = 0 | 1 | 2; // 0 = Top Current (→), 1 = Center Channel (1-2-3-4-5), 2 = Bottom Current (←)

interface LabDuck {
  id: number; // 1..5 (evolutionary trait stripe count)
  lane: LaneId;
  slotIndex: number | null; // 0..4 when in Center Channel
  x: number; // normalized 0.1..0.9
  targetX: number;
  y: number; // normalized 0..1
  bobPhase: number;
  stripeColor: string;
}

interface WaterRipple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

const SLOT_X = [0.16, 0.33, 0.5, 0.67, 0.84];
const LANE_Y: Record<LaneId, number> = {
  0: 0.21,
  1: 0.52,
  2: 0.82,
};

const DUCK_STRIPE_COLORS: Record<number, string> = {
  1: "#14b8a6", // DNA Teal
  2: "#f59e0b", // Fossil Amber
  3: "#10b981", // Leaf Emerald
  4: "#a855f7", // Trait Violet
  5: "#f43f5e", // Crown Crimson
};

function createInitialDucks(): LabDuck[] {
  // Scrambled across all three currents so every paddle & tap feels immediately meaningful
  return [
    {
      id: 3,
      lane: 0,
      slotIndex: null,
      x: 0.24,
      targetX: 0.24,
      y: LANE_Y[0],
      bobPhase: 0.4,
      stripeColor: DUCK_STRIPE_COLORS[3],
    },
    {
      id: 1,
      lane: 2,
      slotIndex: null,
      x: 0.72,
      targetX: 0.72,
      y: LANE_Y[2],
      bobPhase: 1.5,
      stripeColor: DUCK_STRIPE_COLORS[1],
    },
    {
      id: 5,
      lane: 1,
      slotIndex: 1,
      x: SLOT_X[1],
      targetX: SLOT_X[1],
      y: LANE_Y[1],
      bobPhase: 2.3,
      stripeColor: DUCK_STRIPE_COLORS[5],
    },
    {
      id: 2,
      lane: 0,
      slotIndex: null,
      x: 0.66,
      targetX: 0.66,
      y: LANE_Y[0],
      bobPhase: 3.6,
      stripeColor: DUCK_STRIPE_COLORS[2],
    },
    {
      id: 4,
      lane: 2,
      slotIndex: null,
      x: 0.34,
      targetX: 0.34,
      y: LANE_Y[2],
      bobPhase: 4.8,
      stripeColor: DUCK_STRIPE_COLORS[4],
    },
  ];
}

function countAlignedDucks(ducks: LabDuck[]): number {
  return ducks.filter(
    (d) => d.lane === 1 && d.slotIndex !== null && d.slotIndex === d.id - 1
  ).length;
}

export const DucksInARowGame: React.FC<DucksInARowGameProps> = ({
  lang,
  calmLights,
  muted,
  alreadySolved,
  onSolved,
}) => {
  const t = QUEST_COPY[lang].ducks;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ducksRef = useRef<LabDuck[]>(
    alreadySolved
      ? [1, 2, 3, 4, 5].map((id, idx) => ({
          id,
          lane: 1,
          slotIndex: idx,
          x: SLOT_X[idx],
          targetX: SLOT_X[idx],
          y: LANE_Y[1],
          bobPhase: idx * 0.9,
          stripeColor: DUCK_STRIPE_COLORS[id],
        }))
      : createInitialDucks()
  );
  const ripplesRef = useRef<WaterRipple[]>([]);
  const selectedCenterDuckIdRef = useRef<number | null>(null);

  const [alignedCount, setAlignedCount] = useState<number>(() =>
    countAlignedDucks(ducksRef.current)
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(45);
  const [solvedNow, setSolvedNow] = useState<boolean>(alreadySolved);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [selectedDuckId, setSelectedDuckId] = useState<number | null>(null);

  const checkSolved = useCallback(
    (ducks: LabDuck[]) => {
      const aligned = countAlignedDucks(ducks);
      setAlignedCount(aligned);
      if (aligned === 5) {
        setSolvedNow(true);
        setTimedOut(false);
        selectedCenterDuckIdRef.current = null;
        setSelectedDuckId(null);
        starlightAudio.playBoothPowerUp(muted);
        onSolved();
      }
    },
    [muted, onSolved]
  );

  const addRipple = useCallback((nx: number, ny: number) => {
    ripplesRef.current.push({ x: nx, y: ny, r: 4, alpha: 0.78 });
  }, []);

  const resetGame = useCallback(() => {
    ducksRef.current = createInitialDucks();
    ripplesRef.current = [];
    selectedCenterDuckIdRef.current = null;
    setSelectedDuckId(null);
    setAlignedCount(countAlignedDucks(ducksRef.current));
    setSecondsLeft(45);
    setSolvedNow(false);
    setTimedOut(false);
    starlightAudio.playSplash(muted);
  }, [muted]);

  // Relaxed 45-second carnival timer
  useEffect(() => {
    if (solvedNow || timedOut) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimedOut(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [solvedNow, timedOut]);

  const moveDuckToBestOpenCenterSlot = useCallback(
    (duck: LabDuck) => {
      const ducks = ducksRef.current;
      const occupied = new Set(
        ducks
          .filter((d) => d.lane === 1 && d.slotIndex !== null)
          .map((d) => d.slotIndex as number)
      );
      const preferred = duck.id - 1;
      let chosenSlot: number | null = null;
      if (!occupied.has(preferred)) {
        chosenSlot = preferred;
      } else {
        // Pick nearest open slot to current x
        let bestDist = Infinity;
        for (let s = 0; s < 5; s++) {
          if (!occupied.has(s)) {
            const dist = Math.abs(SLOT_X[s] - duck.x);
            if (dist < bestDist) {
              bestDist = dist;
              chosenSlot = s;
            }
          }
        }
      }
      if (chosenSlot !== null) {
        duck.lane = 1;
        duck.slotIndex = chosenSlot;
        duck.targetX = SLOT_X[chosenSlot];
        addRipple(SLOT_X[chosenSlot], LANE_Y[1]);
        if (chosenSlot === duck.id - 1) {
          starlightAudio.playDuckQuackChime(muted, chosenSlot);
        } else {
          starlightAudio.playSplash(muted);
        }
        checkSolved(ducks);
      }
    },
    [addRipple, checkSolved, muted]
  );

  // Gentle Current Paddle 1: Top Lane -> Center Channel
  const handleTopPaddle = useCallback(() => {
    if (solvedNow || timedOut) return;
    const topDucks = ducksRef.current.filter((d) => d.lane === 0);
    if (topDucks.length === 0) {
      starlightAudio.playSplash(muted);
      addRipple(0.5, LANE_Y[0]);
      return;
    }
    // Sweep the duck closest to center into an open center slot
    topDucks.sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
    moveDuckToBestOpenCenterSlot(topDucks[0]);
  }, [addRipple, moveDuckToBestOpenCenterSlot, muted, solvedNow, timedOut]);

  // Gentle Current Paddle 3: Bottom Lane -> Center Channel
  const handleBottomPaddle = useCallback(() => {
    if (solvedNow || timedOut) return;
    const bottomDucks = ducksRef.current.filter((d) => d.lane === 2);
    if (bottomDucks.length === 0) {
      starlightAudio.playSplash(muted);
      addRipple(0.5, LANE_Y[2]);
      return;
    }
    bottomDucks.sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
    moveDuckToBestOpenCenterSlot(bottomDucks[0]);
  }, [addRipple, moveDuckToBestOpenCenterSlot, muted, solvedNow, timedOut]);

  // Gentle Current Paddle 2: Center Order Wave (nudges one misaligned center duck into its matching slot, swapping gracefully)
  const handleCenterWavePaddle = useCallback(() => {
    if (solvedNow || timedOut) return;
    const ducks = ducksRef.current;
    const centerDucks = ducks.filter((d) => d.lane === 1 && d.slotIndex !== null);
    const misaligned = centerDucks.find((d) => d.slotIndex !== d.id - 1);

    if (!misaligned) {
      // If all center ducks are aligned, pull any outer duck in!
      const outer = ducks.find((d) => d.lane !== 1);
      if (outer) {
        moveDuckToBestOpenCenterSlot(outer);
      } else {
        starlightAudio.playSplash(muted);
      }
      return;
    }

    const desiredSlot = misaligned.id - 1;
    const occupant = ducks.find(
      (d) => d.lane === 1 && d.slotIndex === desiredSlot
    );
    const oldSlot = misaligned.slotIndex as number;

    misaligned.slotIndex = desiredSlot;
    misaligned.targetX = SLOT_X[desiredSlot];
    if (occupant && occupant.id !== misaligned.id) {
      occupant.slotIndex = oldSlot;
      occupant.targetX = SLOT_X[oldSlot];
    }

    addRipple(SLOT_X[desiredSlot], LANE_Y[1]);
    starlightAudio.playDuckQuackChime(muted, desiredSlot);
    checkSolved(ducks);
  }, [
    addRipple,
    checkSolved,
    moveDuckToBestOpenCenterSlot,
    muted,
    solvedNow,
    timedOut,
  ]);

  // Direct Canvas Tap/Click Handler (iPad & Desktop touch friendly)
  const handleCanvasPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (solvedNow || timedOut) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    const ducks = ducksRef.current;
    let closestDuck: LabDuck | null = null;
    let closestDist = 0.14; // generous touch hit radius

    ducks.forEach((duck) => {
      const dist = Math.hypot(duck.x - nx, duck.y - ny);
      if (dist < closestDist) {
        closestDist = dist;
        closestDuck = duck;
      }
    });

    if (!closestDuck) {
      // Tapping an empty center slot when a center duck is selected moves it there
      if (selectedCenterDuckIdRef.current !== null && Math.abs(ny - LANE_Y[1]) < 0.18) {
        const selected = ducks.find(
          (d) => d.id === selectedCenterDuckIdRef.current && d.lane === 1
        );
        if (selected) {
          let nearestSlot = 0;
          let minSlotDist = Infinity;
          SLOT_X.forEach((sx, idx) => {
            const d = Math.abs(sx - nx);
            if (d < minSlotDist) {
              minSlotDist = d;
              nearestSlot = idx;
            }
          });
          const occupant = ducks.find(
            (d) => d.lane === 1 && d.slotIndex === nearestSlot
          );
          const prevSlot = selected.slotIndex;
          selected.slotIndex = nearestSlot;
          selected.targetX = SLOT_X[nearestSlot];
          if (occupant && occupant.id !== selected.id && prevSlot !== null) {
            occupant.slotIndex = prevSlot;
            occupant.targetX = SLOT_X[prevSlot];
          }
          selectedCenterDuckIdRef.current = null;
          setSelectedDuckId(null);
          addRipple(SLOT_X[nearestSlot], LANE_Y[1]);
          starlightAudio.playDuckQuackChime(muted, nearestSlot);
          checkSolved(ducks);
          return;
        }
      }
      addRipple(nx, ny);
      starlightAudio.playSplash(muted);
      return;
    }

    const hitDuck: LabDuck = closestDuck;
    if (hitDuck.lane !== 1) {
      // Splash outer duck into Center Channel
      selectedCenterDuckIdRef.current = null;
      setSelectedDuckId(null);
      moveDuckToBestOpenCenterSlot(hitDuck);
      return;
    }

    // Center duck clicked: select or swap with previously selected center duck
    if (selectedCenterDuckIdRef.current === null) {
      selectedCenterDuckIdRef.current = hitDuck.id;
      setSelectedDuckId(hitDuck.id);
      addRipple(hitDuck.x, hitDuck.y);
      starlightAudio.playSplash(muted);
    } else if (selectedCenterDuckIdRef.current === hitDuck.id) {
      selectedCenterDuckIdRef.current = null;
      setSelectedDuckId(null);
    } else {
      const other = ducks.find((d) => d.id === selectedCenterDuckIdRef.current);
      if (other && other.lane === 1 && other.slotIndex !== null && hitDuck.slotIndex !== null) {
        const tmp = other.slotIndex;
        other.slotIndex = hitDuck.slotIndex;
        other.targetX = SLOT_X[other.slotIndex];
        hitDuck.slotIndex = tmp;
        hitDuck.targetX = SLOT_X[hitDuck.slotIndex];
        addRipple(hitDuck.targetX, LANE_Y[1]);
        addRipple(other.targetX, LANE_Y[1]);
        starlightAudio.playDuckQuackChime(muted, hitDuck.slotIndex);
        checkSolved(ducks);
      }
      selectedCenterDuckIdRef.current = null;
      setSelectedDuckId(null);
    }
  };

  // Water Trough & Rubber Ducks Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const drawDuck = (
      d: LabDuck,
      cx: number,
      cy: number,
      scale: number,
      isSelected: boolean,
      isInRightSlot: boolean
    ) => {
      ctx.save();
      ctx.translate(cx, cy);

      // Gentle highlight ring under selected or correctly aligned duck
      if (isSelected || isInRightSlot) {
        ctx.strokeStyle = isSelected ? "#fef08a" : "#34d399";
        ctx.lineWidth = isSelected ? 2.6 : 2;
        ctx.beginPath();
        ctx.ellipse(0, 12 * scale, 26 * scale, 10 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Water contact shadow
      ctx.fillStyle = "rgba(7, 24, 42, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 13 * scale, 21 * scale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      const facingDir = d.lane === 2 ? -1 : 1;
      ctx.save();
      ctx.scale(facingDir, 1);

      // Rubber duck body
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 4 * scale, 19 * scale, 12 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tail tuft
      ctx.beginPath();
      ctx.moveTo(-16 * scale, 0);
      ctx.lineTo(-22 * scale, -7 * scale);
      ctx.lineTo(-11 * scale, -4 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Evolutionary Trait Stripes (1 to 5 crisp painted stripes along flank)
      const stripeCount = d.id;
      ctx.strokeStyle = d.stripeColor;
      ctx.lineWidth = Math.max(2, 2.3 * scale);
      const startX = -((stripeCount - 1) * 4.2) * 0.5 * scale;
      for (let i = 0; i < stripeCount; i++) {
        const sx = startX + i * 4.2 * scale;
        ctx.beginPath();
        ctx.moveTo(sx, -3 * scale);
        ctx.lineTo(sx - 1.5 * scale, 9 * scale);
        ctx.stroke();
      }

      // Duck head
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(11 * scale, -10 * scale, 9.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Orange bill
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.ellipse(21 * scale, -9 * scale, 5.5 * scale, 3 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Friendly eye
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(14 * scale, -12 * scale, 1.9 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(14.6 * scale, -12.6 * scale, 0.7 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // High-contrast circular numeral badge (1..5) so every duck is unmistakable
      ctx.fillStyle = isInRightSlot ? "#059669" : "#0f172a";
      ctx.strokeStyle = isInRightSlot ? "#a7f3d0" : "#fef08a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-6 * scale, -14 * scale, 9 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = `800 ${Math.round(11 * scale)}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(d.id), -6 * scale, -13.5 * scale);

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(300, Math.round(rect.width * dpr));
      const ch = Math.max(190, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      // Carnival galvanized water-trough background
      const troughGrad = ctx.createLinearGradient(0, 0, 0, h);
      troughGrad.addColorStop(0, "#0b2942");
      troughGrad.addColorStop(0.5, "#0e3b5c");
      troughGrad.addColorStop(1, "#092338");
      ctx.fillStyle = troughGrad;
      ctx.fillRect(0, 0, w, h);

      // Center calm channel highlight band
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.fillRect(0, h * 0.35, w, h * 0.32);

      // Subtle lane dividers
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.35);
      ctx.lineTo(w, h * 0.35);
      ctx.moveTo(0, h * 0.67);
      ctx.lineTo(w, h * 0.67);
      ctx.stroke();
      ctx.setLineDash([]);

      // Gentle animated current ripples in Top (→) and Bottom (←) lanes
      const waveShift = calmLights ? 0 : (elapsed * 32) % 48;
      ctx.strokeStyle = "rgba(186, 230, 253, 0.16)";
      ctx.lineWidth = 1.5;
      for (let x = -48; x < w + 48; x += 48) {
        // Top lane flows right
        ctx.beginPath();
        ctx.moveTo(x + waveShift, h * 0.21);
        ctx.quadraticCurveTo(x + waveShift + 12, h * 0.18, x + waveShift + 24, h * 0.21);
        ctx.stroke();

        // Bottom lane flows left
        ctx.beginPath();
        ctx.moveTo(x - waveShift + 48, h * 0.82);
        ctx.quadraticCurveTo(
          x - waveShift + 36,
          h * 0.85,
          x - waveShift + 24,
          h * 0.82
        );
        ctx.stroke();
      }

      // Lane micro-labels
      ctx.fillStyle = "rgba(186, 230, 253, 0.62)";
      ctx.font = `600 10px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(t.laneTop, 10, 15);
      ctx.fillText(t.laneCenter, 10, h * 0.35 + 14);
      ctx.fillText(t.laneBottom, 10, h * 0.67 + 14);

      // Target numbered buoys (1, 2, 3, 4, 5) in the Center Channel
      const ducks = ducksRef.current;
      SLOT_X.forEach((sx, idx) => {
        const px = sx * w;
        const py = LANE_Y[1] * h;
        const matched = ducks.some((d) => d.lane === 1 && d.slotIndex === idx && d.id === idx + 1);
        ctx.strokeStyle = matched
          ? "rgba(52, 211, 153, 0.85)"
          : "rgba(251, 191, 36, 0.45)";
        ctx.fillStyle = matched
          ? "rgba(16, 185, 129, 0.16)"
          : "rgba(15, 23, 42, 0.35)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(px, py + 8, 25, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = matched ? "#6ee7b7" : "rgba(253, 230, 138, 0.72)";
        ctx.font = `700 11px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), px, py + 24);
      });

      // Update & render expanding water splash ripples
      ripplesRef.current = ripplesRef.current.filter((rp) => {
        rp.r += dt * 44;
        rp.alpha -= dt * 1.15;
        if (rp.alpha <= 0) return false;
        ctx.strokeStyle = `rgba(186, 230, 253, ${rp.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(rp.x * w, rp.y * h + 6, rp.r, rp.r * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      });

      // Update & draw the 5 bobbing Lab Rubber Ducks
      const duckScale = Math.min(1.06, Math.max(0.76, w / 520));
      ducks.forEach((d) => {
        const targetY = LANE_Y[d.lane];
        d.y += (targetY - d.y) * Math.min(1, dt * 8);

        if (d.lane === 0 && !solvedNow && !timedOut) {
          d.x += dt * (calmLights ? 0.045 : 0.075);
          if (d.x > 0.92) d.x = 0.08;
          d.targetX = d.x;
        } else if (d.lane === 2 && !solvedNow && !timedOut) {
          d.x -= dt * (calmLights ? 0.045 : 0.075);
          if (d.x < 0.08) d.x = 0.92;
          d.targetX = d.x;
        } else {
          d.x += (d.targetX - d.x) * Math.min(1, dt * 9);
        }

        const bob = calmLights ? 0 : Math.sin(elapsed * 2.4 + d.bobPhase) * 2.5;
        const isAligned = d.lane === 1 && d.slotIndex === d.id - 1;
        drawDuck(
          d,
          d.x * w,
          d.y * h + bob,
          duckScale,
          selectedCenterDuckIdRef.current === d.id,
          isAligned
        );
      });

      ctx.restore();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, solvedNow, t.laneBottom, t.laneCenter, t.laneTop, timedOut]);

  return (
    <div className="rounded-2xl bg-[#10182E] border border-amber-500/35 p-4 sm:p-5 flex flex-col gap-3.5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-amber-200 leading-tight">
            {t.title}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <span
            className={
              alignedCount === 5
                ? "text-emerald-300 font-bold"
                : "text-amber-300 font-bold"
            }
          >
            {t.alignedCount(alignedCount)}
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span
            className={
              secondsLeft <= 10 && !solvedNow
                ? "text-rose-300 font-bold"
                : "text-slate-300 font-semibold"
            }
          >
            {t.timeLeft(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {solvedNow ? t.replayBtn : t.resetBtn}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">{t.instructions}</p>

      {/* Interactive Water-Trough Canvas */}
      <div className="relative rounded-xl overflow-hidden border-2 border-slate-700/90 shadow-inner">
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          className="w-full h-[210px] sm:h-[235px] block cursor-pointer touch-none"
          aria-label={t.title}
        />

        {solvedNow && (
          <div className="bg-emerald-950/90 border-t border-emerald-400/60 px-4 py-3 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-emerald-200">
                {t.solvedBanner}
              </p>
              <p className="text-[11px] text-emerald-100/85">{t.solvedSub}</p>
            </div>
          </div>
        )}

        {timedOut && !solvedNow && (
          <div className="bg-amber-950/95 border-t border-amber-400/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs font-semibold text-amber-100">
              {t.timeoutMsg}
            </p>
            <button
              type="button"
              onClick={resetGame}
              className="min-h-[40px] px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {t.tryAgainBtn}
            </button>
          </div>
        )}
      </div>

      {/* Gentle Current Paddle Buttons (>= 44px touch targets) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={handleTopPaddle}
          disabled={solvedNow || timedOut}
          className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-sky-950/75 hover:bg-sky-900/80 disabled:opacity-45 border border-sky-400/45 text-sky-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.topPaddle}
        </button>
        <button
          type="button"
          onClick={handleCenterWavePaddle}
          disabled={solvedNow || timedOut}
          className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-45 border border-amber-400/60 text-amber-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.centerPaddle}
        </button>
        <button
          type="button"
          onClick={handleBottomPaddle}
          disabled={solvedNow || timedOut}
          className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-teal-950/75 hover:bg-teal-900/80 disabled:opacity-45 border border-teal-400/45 text-teal-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.bottomPaddle}
        </button>
      </div>

      <p className="text-[11px] text-slate-400 leading-relaxed">
        {selectedDuckId !== null
          ? lang === "es"
            ? `Patito #${selectedDuckId} seleccionado — toca otro patito del canal central o una casilla para moverlo.`
            : `Duck #${selectedDuckId} selected — tap another center duck or numbered buoy to swap places.`
          : t.tapHint}
      </p>
    </div>
  );
};

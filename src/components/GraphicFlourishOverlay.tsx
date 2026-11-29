/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";
import { FlourishEvent } from "../types/game";

interface GraphicFlourishOverlayProps {
  flourish: FlourishEvent | null;
  onComplete: () => void;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
}

export const GraphicFlourishOverlay: React.FC<GraphicFlourishOverlayProps> = ({
  flourish,
  onComplete,
}) => {
  const fwCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);

  // Auto-complete after 2.0 seconds
  useEffect(() => {
    if (!flourish) return;
    doneRef.current = false;
    const timer = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete();
      }
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [flourish, onComplete]);

  // Fireworks 60fps canvas animation when type === "FIREWORKS"
  useEffect(() => {
    if (!flourish || flourish.type !== "FIREWORKS") return;
    const canvas = fwCanvasRef.current;
    if (!canvas) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = [
      "#FBBF24",
      "#F472B6",
      "#22D3EE",
      "#34D399",
      "#A78BFA",
      "#FB7185",
      "#FEF08A",
    ];
    const sparks: FireworkSpark[] = [];

    const spawnBurst = (bx: number, by: number) => {
      const baseColor = palette[Math.floor(Math.random() * palette.length)];
      const altColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 44; i++) {
        const angle = (Math.PI * 2 * i) / 44 + (Math.random() - 0.5) * 0.15;
        const speed = 2.2 + Math.random() * 6.5;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? baseColor : altColor,
          alpha: 1,
          size: 2.5 + Math.random() * 3.5,
        });
      }
    };

    // Stagger 6 vivid bursts over the 2-second celebration
    spawnBurst(w * 0.28, h * 0.32);
    spawnBurst(w * 0.72, h * 0.3);
    const t1 = window.setTimeout(() => spawnBurst(w * 0.5, h * 0.24), 320);
    const t2 = window.setTimeout(() => spawnBurst(w * 0.22, h * 0.55), 650);
    const t3 = window.setTimeout(() => spawnBurst(w * 0.78, h * 0.52), 950);
    const t4 = window.setTimeout(() => spawnBurst(w * 0.5, h * 0.42), 1250);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.09; // gravity
        sp.vx *= 0.985;
        sp.alpha -= 0.017;
        if (sp.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      cancelAnimationFrame(rafId);
    };
  }, [flourish]);

  if (!flourish) return null;

  const titleByType = {
    POLICE_FLASH: "CODE-4 SIREN COMBO!",
    FIREWORKS: "EVOLUTION FIREWORKS!",
    SHRINK_EXPAND: "QUANTUM WARP BOUNCE!",
    BROKEN_GLASS: "SCREEN-SHATTERING MATCH!",
  }[flourish.type];

  return (
    <div
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden flex items-center justify-center"
      aria-live="assertive"
    >
      <style>{`
        @keyframes police-red-strobe {
          0%, 49% { opacity: 0.52; }
          50%, 100% { opacity: 0.04; }
        }
        @keyframes police-blue-strobe {
          0%, 49% { opacity: 0.04; }
          50%, 100% { opacity: 0.52; }
        }
        @keyframes glass-impact-flash {
          0% { opacity: 0.85; }
          18% { opacity: 0.12; }
          100% { opacity: 0; }
        }
        @keyframes glass-crack-appear {
          0% { opacity: 0; transform: scale(0.92); }
          8% { opacity: 1; transform: scale(1.01); }
          88% { opacity: 0.96; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.02); }
        }
        @keyframes banner-slam {
          0% { opacity: 0; transform: scale(0.55) translateY(18px); }
          16% { opacity: 1; transform: scale(1.06) translateY(0); }
          26% { transform: scale(1); }
          86% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.94); }
        }
      `}</style>

      {/* 1. POLICE CAR LIGHTBAR FLASHES */}
      {flourish.type === "POLICE_FLASH" && (
        <>
          <div
            className="absolute inset-y-0 left-0 w-1/2"
            style={{
              background:
                "radial-gradient(circle at 15% 50%, rgba(239, 68, 68, 0.85), rgba(239, 68, 68, 0.18) 55%, transparent 80%)",
              animation: "police-red-strobe 260ms steps(2, end) infinite",
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-1/2"
            style={{
              background:
                "radial-gradient(circle at 85% 50%, rgba(59, 130, 246, 0.85), rgba(59, 130, 246, 0.18) 55%, transparent 80%)",
              animation: "police-blue-strobe 260ms steps(2, end) infinite",
            }}
          />
          <div className="absolute top-0 inset-x-0 h-3 flex">
            <div
              className="w-1/2 h-full bg-red-500"
              style={{
                animation: "police-red-strobe 260ms steps(2, end) infinite",
              }}
            />
            <div
              className="w-1/2 h-full bg-blue-500"
              style={{
                animation: "police-blue-strobe 260ms steps(2, end) infinite",
              }}
            />
          </div>
        </>
      )}

      {/* 2. FIREWORKS CANVAS */}
      {flourish.type === "FIREWORKS" && (
        <canvas
          ref={fwCanvasRef}
          className="absolute inset-0 w-full h-full bg-slate-950/35"
        />
      )}

      {/* 3. BROKEN GLASS FULL-SCREEN SHATTER (2 SECONDS) */}
      {flourish.type === "BROKEN_GLASS" && (
        <>
          <div
            className="absolute inset-0 bg-white"
            style={{ animation: "glass-impact-flash 450ms ease-out forwards" }}
          />
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
            style={{
              animation: "glass-crack-appear 2000ms ease-out forwards",
              filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.85))",
            }}
          >
            {/* Translucent fractured glass shard planes */}
            <polygon
              points="500,480 310,220 540,140"
              fill="rgba(226, 232, 240, 0.11)"
            />
            <polygon
              points="500,480 740,260 860,460"
              fill="rgba(186, 230, 253, 0.12)"
            />
            <polygon
              points="500,480 710,760 460,860"
              fill="rgba(226, 232, 240, 0.1)"
            />
            <polygon
              points="500,480 210,690 140,430"
              fill="rgba(186, 230, 253, 0.11)"
            />

            {/* Primary radial fracture lines from impact point (500, 480) */}
            <g
              stroke="rgba(248, 250, 252, 0.92)"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <path
                d="M500,480 L430,340 L310,220 L180,60 L90,0"
                strokeWidth="3.2"
              />
              <path
                d="M500,480 L525,310 L540,140 L610,0"
                strokeWidth="2.8"
              />
              <path
                d="M500,480 L640,370 L740,260 L910,110 L1000,40"
                strokeWidth="3.4"
              />
              <path
                d="M500,480 L690,470 L860,460 L1000,490"
                strokeWidth="2.8"
              />
              <path
                d="M500,480 L660,590 L830,720 L1000,890"
                strokeWidth="3.2"
              />
              <path
                d="M500,480 L590,640 L710,760 L790,1000"
                strokeWidth="2.6"
              />
              <path
                d="M500,480 L480,680 L460,860 L410,1000"
                strokeWidth="3.2"
              />
              <path
                d="M500,480 L360,600 L210,690 L60,870 L0,950"
                strokeWidth="3.4"
              />
              <path
                d="M500,480 L330,460 L140,430 L0,390"
                strokeWidth="2.9"
              />
              <path
                d="M500,480 L350,380 L190,270 L0,180"
                strokeWidth="2.5"
              />
            </g>

            {/* Concentric spiderweb cross-cracks */}
            <g
              stroke="rgba(203, 213, 225, 0.78)"
              strokeWidth="1.8"
              fill="none"
            >
              <polygon points="430,340 525,310 640,370 690,470 660,590 590,640 480,680 360,600 330,460 350,380" />
              <polygon points="310,220 540,140 740,260 860,460 830,720 710,760 460,860 210,690 140,430 190,270" />
              <path d="M465,435 L520,425 L555,475 L525,525 L470,530 L445,480 Z" />
            </g>

            {/* Impact center star glint */}
            <circle
              cx="500"
              cy="480"
              r="14"
              fill="rgba(255,255,255,0.85)"
            />
          </svg>
        </>
      )}

      {/* Center Multiplier Callout Banner */}
      <div
        className="relative z-10 rounded-2xl bg-[#0B1021]/92 border-2 border-amber-400 px-7 py-5 text-center shadow-2xl"
        style={{ animation: "banner-slam 2000ms cubic-bezier(0.16, 1, 0.3, 1) forwards" }}
      >
        <p className="text-xs font-bold tracking-widest text-cyan-300">
          {flourish.matchSize} IN A ROW · {titleByType}
        </p>
        <p className="text-3xl sm:text-5xl font-extrabold font-display text-amber-300 mt-1 font-mono tabular-nums">
          {flourish.multiplier}× MULTIPLIER!
        </p>
        <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium">
          {flourish.vocabWord} Challenge Boosted!
        </p>
      </div>
    </div>
  );
};

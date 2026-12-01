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
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  twinkle: boolean;
}

interface BurstFlash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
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

  // Upgraded 60fps Pyrotechnic Fireworks canvas when type === "FIREWORKS"
  useEffect(() => {
    if (!flourish || flourish.type !== "FIREWORKS") return;
    const canvas = fwCanvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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
    const flashes: BurstFlash[] = [];

    const spawnBurst = (bx: number, by: number) => {
      const baseColor = palette[Math.floor(Math.random() * palette.length)];
      const altColor = palette[Math.floor(Math.random() * palette.length)];

      flashes.push({
        x: bx,
        y: by,
        radius: 10,
        maxRadius: 115,
        color: baseColor,
        alpha: 0.9,
      });

      // Outer luminous ring with comet streak trails
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.14;
        const speed = 3.2 + Math.random() * 5.6;
        sparks.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? baseColor : altColor,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.008,
          size: 2.2 + Math.random() * 2.8,
          twinkle: i % 3 === 0,
        });
      }

      // Inner golden crackle pearls
      for (let j = 0; j < 18; j++) {
        const angle = (Math.PI * 2 * j) / 18;
        const speed = 1.4 + Math.random() * 2.4;
        sparks.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: "#FEF9C3",
          alpha: 1,
          decay: 0.02 + Math.random() * 0.01,
          size: 2.0,
          twinkle: true,
        });
      }
    };

    // Stagger 6 vivid multi-ring bursts over the 2-second celebration
    spawnBurst(w * 0.28, h * 0.32);
    spawnBurst(w * 0.72, h * 0.3);
    const t1 = window.setTimeout(() => spawnBurst(w * 0.5, h * 0.23), 300);
    const t2 = window.setTimeout(() => spawnBurst(w * 0.22, h * 0.54), 620);
    const t3 = window.setTimeout(() => spawnBurst(w * 0.78, h * 0.51), 920);
    const t4 = window.setTimeout(() => spawnBurst(w * 0.5, h * 0.42), 1220);

    let rafId = 0;
    let tick = 0;
    const render = () => {
      tick++;
      // Soft motion-blur trail clear
      ctx.fillStyle = "rgba(7, 11, 24, 0.22)";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Expanding radial burst flash halos
      for (let f = flashes.length - 1; f >= 0; f--) {
        const fl = flashes[f];
        fl.radius += (fl.maxRadius - fl.radius) * 0.18;
        fl.alpha -= 0.055;
        if (fl.alpha <= 0.02) {
          flashes.splice(f, 1);
          continue;
        }
        const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.radius);
        g.addColorStop(0, "rgba(255, 255, 255, 0.8)");
        g.addColorStop(0.4, fl.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = Math.max(0, fl.alpha);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Comet-tail sparks with glitter twinkle
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.prevX = sp.x;
        sp.prevY = sp.y;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.095;
        sp.vx *= 0.982;
        sp.vy *= 0.988;
        sp.alpha -= sp.decay;
        if (sp.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const shimmer = sp.twinkle && (tick + i) % 4 === 0 ? 0.45 : 1;
        ctx.globalAlpha = Math.max(0, sp.alpha * shimmer);

        // Luminous tail streak
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = Math.max(1.2, sp.size * 0.72);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sp.prevX, sp.prevY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        // Bright head pearl
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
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
          8% { opacity: 1; transform: scale(1.015); }
          88% { opacity: 0.96; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.02); }
        }
        @keyframes quantum-warp-ripple {
          0% { opacity: 0.9; transform: scale(0.25); }
          70% { opacity: 0.45; }
          100% { opacity: 0; transform: scale(2.15); }
        }
        @keyframes banner-slam {
          0% { opacity: 0; transform: scale(0.55) translateY(18px); }
          16% { opacity: 1; transform: scale(1.07) translateY(0); }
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

      {/* 2. PYROTECHNIC FIREWORKS CANVAS */}
      {flourish.type === "FIREWORKS" && (
        <canvas
          ref={fwCanvasRef}
          className="absolute inset-0 w-full h-full bg-slate-950/35"
        />
      )}

      {/* 3. QUANTUM WARP CONCENTRIC ENERGY RINGS */}
      {flourish.type === "SHRINK_EXPAND" && (
        <div className="absolute inset-0 flex items-center justify-center">
          {[0, 240, 480].map((delayMs, idx) => (
            <div
              key={idx}
              className="absolute w-72 h-72 rounded-full border-4"
              style={{
                borderColor:
                  idx === 0
                    ? "rgba(34, 211, 238, 0.85)"
                    : idx === 1
                    ? "rgba(251, 191, 36, 0.78)"
                    : "rgba(52, 211, 153, 0.75)",
                boxShadow:
                  idx === 0
                    ? "0 0 38px rgba(34, 211, 238, 0.55)"
                    : "0 0 32px rgba(251, 191, 36, 0.45)",
                animation: `quantum-warp-ripple 1250ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* 4. BROKEN GLASS FULL-SCREEN SHATTER WITH PRISMATIC GLINTS */}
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
            {/* Prismatic translucent fractured glass shard planes */}
            <polygon
              points="500,480 310,220 540,140"
              fill="rgba(226, 232, 240, 0.13)"
            />
            <polygon
              points="500,480 740,260 860,460"
              fill="rgba(125, 211, 252, 0.16)"
            />
            <polygon
              points="500,480 710,760 460,860"
              fill="rgba(253, 224, 71, 0.09)"
            />
            <polygon
              points="500,480 210,690 140,430"
              fill="rgba(186, 230, 253, 0.13)"
            />

            {/* Primary radial fracture lines from impact point (500, 480) */}
            <g
              stroke="rgba(248, 250, 252, 0.94)"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <path d="M500,480 L430,340 L310,220 L180,60 L90,0" strokeWidth="3.2" />
              <path d="M500,480 L525,310 L540,140 L610,0" strokeWidth="2.8" />
              <path d="M500,480 L640,370 L740,260 L910,110 L1000,40" strokeWidth="3.4" />
              <path d="M500,480 L690,470 L860,460 L1000,490" strokeWidth="2.8" />
              <path d="M500,480 L660,590 L830,720 L1000,890" strokeWidth="3.2" />
              <path d="M500,480 L590,640 L710,760 L790,1000" strokeWidth="2.6" />
              <path d="M500,480 L480,680 L460,860 L410,1000" strokeWidth="3.2" />
              <path d="M500,480 L360,600 L210,690 L60,870 L0,950" strokeWidth="3.4" />
              <path d="M500,480 L330,460 L140,430 L0,390" strokeWidth="2.9" />
              <path d="M500,480 L350,380 L190,270 L0,180" strokeWidth="2.5" />
            </g>

            {/* Concentric spiderweb cross-cracks */}
            <g stroke="rgba(203, 213, 225, 0.8)" strokeWidth="1.8" fill="none">
              <polygon points="430,340 525,310 640,370 690,470 660,590 590,640 480,680 360,600 330,460 350,380" />
              <polygon points="310,220 540,140 740,260 860,460 830,720 710,760 460,860 210,690 140,430 190,270" />
              <path d="M465,435 L520,425 L555,475 L525,525 L470,530 L445,480 Z" />
            </g>

            {/* Impact center star glint & prismatic sparkles */}
            <path
              d="M500,446 L508,472 L534,480 L508,488 L500,514 L492,488 L466,480 L492,472 Z"
              fill="rgba(255,255,255,0.92)"
            />
            <circle cx="640" cy="370" r="5" fill="#bae6fd" opacity="0.9" />
            <circle cx="360" cy="600" r="5" fill="#fef08a" opacity="0.88" />
          </svg>
        </>
      )}

      {/* Center Multiplier Callout Banner */}
      <div
        className="relative z-10 rounded-2xl bg-[#0B1021]/92 border-2 border-amber-400 px-7 py-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.72),0_0_40px_rgba(251,191,36,0.28)]"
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

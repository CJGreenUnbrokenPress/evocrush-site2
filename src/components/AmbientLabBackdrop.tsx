/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: string;
  coreColor: string;
  phase: number;
  speed: number;
  kind: "bokeh" | "spark";
  rot: number;
  vRot: number;
}

/**
 * Lightweight, pointer-events-none bioluminescent ambient dust, starlight glints,
 * and subtle molecular proximity filaments that give Evo Crush layered depth.
 */
export const AmbientLabBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const palette = [
      { glow: "rgba(56, 189, 248, 0.36)", core: "#bae6fd" }, // Electric cyan
      { glow: "rgba(52, 211, 153, 0.32)", core: "#a7f3d0" }, // Bioluminescent emerald
      { glow: "rgba(251, 191, 36, 0.30)", core: "#fef08a" }, // Warm amber
      { glow: "rgba(167, 139, 250, 0.26)", core: "#ddd6fe" }, // Violet DNA
    ];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(38, Math.max(20, Math.floor(width / 42)));
    const motes: AmbientMote[] = Array.from({ length: count }, (_, i) => {
      const swatch = palette[i % palette.length];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.14 - Math.random() * 0.26,
        r: 1.6 + (i % 4) * 1.2,
        hue: swatch.glow,
        coreColor: swatch.core,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.65,
        kind: i % 4 === 0 ? "spark" : "bokeh",
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.014,
      };
    });

    const startTs = performance.now();

    const render = (now: number) => {
      const t = (now - startTs) / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!prefersReduced) {
          m.x += m.vx + Math.sin(t * 0.42 + m.phase) * 0.16;
          m.y += m.vy;
          m.rot += m.vRot;
          if (m.y < -22) {
            m.y = height + 22;
            m.x = Math.random() * width;
          }
          if (m.x < -22) m.x = width + 22;
          if (m.x > width + 22) m.x = -22;
        }
      }

      // Ultra-subtle molecular proximity filaments between nearby drifting motes
      const maxDist = 135;
      ctx.save();
      ctx.lineWidth = 0.85;
      for (let i = 0; i < motes.length; i++) {
        const a = motes[i];
        for (let j = i + 1; j < motes.length; j++) {
          const b = motes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDist * maxDist) {
            const alpha = (1 - Math.sqrt(dSq) / maxDist) * 0.085;
            ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Render layered bokeh halos + crisp 4-point starlight glints
      for (const m of motes) {
        const glowAlpha = prefersReduced
          ? 0.55
          : 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));

        ctx.save();
        ctx.globalAlpha = glowAlpha;
        const grad = ctx.createRadialGradient(
          m.x,
          m.y,
          0.2,
          m.x,
          m.y,
          m.r * 3.6
        );
        grad.addColorStop(0, m.hue);
        grad.addColorStop(1, "rgba(7, 11, 24, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.6, 0, Math.PI * 2);
        ctx.fill();

        if (m.kind === "spark") {
          const sr = m.r * 1.45;
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rot);
          ctx.fillStyle = m.coreColor;
          ctx.globalAlpha = glowAlpha * 0.78;
          ctx.beginPath();
          ctx.moveTo(0, -sr);
          ctx.quadraticCurveTo(sr * 0.2, -sr * 0.2, sr, 0);
          ctx.quadraticCurveTo(sr * 0.2, sr * 0.2, 0, sr);
          ctx.quadraticCurveTo(-sr * 0.2, sr * 0.2, -sr, 0);
          ctx.quadraticCurveTo(-sr * 0.2, -sr * 0.2, 0, -sr);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-85"
    />
  );
};

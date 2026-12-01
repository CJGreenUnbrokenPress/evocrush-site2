/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: string;
  phase: number;
  speed: number;
}

/**
 * Lightweight, pointer-events-none bioluminescent ambient dust & bokeh canvas
 * that gives the Evo Crush Science Lab layered depth without competing with gameplay.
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
      "rgba(56, 189, 248, 0.34)", // Electric cyan
      "rgba(52, 211, 153, 0.30)", // Bioluminescent emerald
      "rgba(251, 191, 36, 0.28)", // Warm amber
      "rgba(167, 139, 250, 0.24)", // Violet DNA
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

    const count = Math.min(34, Math.max(18, Math.floor(width / 46)));
    const motes: AmbientMote[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.26,
      r: 1.5 + (i % 4) * 1.15,
      hue: palette[i % palette.length],
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.55,
    }));

    const startTs = performance.now();

    const render = (now: number) => {
      const t = (now - startTs) / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!prefersReduced) {
          m.x += m.vx + Math.sin(t * 0.45 + m.phase) * 0.14;
          m.y += m.vy;
          if (m.y < -18) {
            m.y = height + 18;
            m.x = Math.random() * width;
          }
          if (m.x < -18) m.x = width + 18;
          if (m.x > width + 18) m.x = -18;
        }

        const glowAlpha = prefersReduced
          ? 0.55
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));

        ctx.save();
        ctx.globalAlpha = glowAlpha;
        const grad = ctx.createRadialGradient(m.x, m.y, 0.2, m.x, m.y, m.r * 3.4);
        grad.addColorStop(0, m.hue);
        grad.addColorStop(1, "rgba(7, 11, 24, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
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

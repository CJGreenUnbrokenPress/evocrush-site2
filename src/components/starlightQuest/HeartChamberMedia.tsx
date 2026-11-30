/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";
import { QuestLang } from "../../config/starlightQuestConfig";

/**
 * Circular brass-rimmed projection porthole showing the Arizona desert night sky,
 * periodic shooting stars, and a smooth 0.7 Hz crimson booth neon rim glow
 * (WCAG 2.3.1 strictly < 3 Hz, honors Calm Lights & prefers-reduced-motion).
 */
export const ProjectionPortholeCanvas: React.FC<{
  calmLights: boolean;
  lang: QuestLang;
}> = ({ calmLights, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const starsRef = useRef(
    Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random(),
      y: Math.random() * 0.78,
      r: 0.7 + (idx % 3) * 0.45,
      phase: Math.random() * Math.PI * 2,
    }))
  );
  const meteorRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    cooldown: number;
  }>({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    cooldown: 1.5,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!calmLights) elapsed += dt;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(180, Math.round(rect.width * dpr));
      const ch = Math.max(180, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.42;

      // Booth wall background with smooth 0.7 Hz crimson neon breathe
      // 0.7 Hz => angular frequency = 2 * PI * 0.7 ≈ 4.398 rad/s
      const pulse = calmLights
        ? 0.55
        : 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * 0.7));

      ctx.fillStyle = "#120914";
      ctx.fillRect(0, 0, w, h);

      const neonAura = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.85,
        cx,
        cy,
        Math.max(w, h) * 0.62
      );
      neonAura.addColorStop(0, `rgba(225, 29, 72, ${(0.42 * pulse).toFixed(3)})`);
      neonAura.addColorStop(0.55, `rgba(159, 18, 57, ${(0.22 * pulse).toFixed(3)})`);
      neonAura.addColorStop(1, "rgba(18, 9, 20, 0)");
      ctx.fillStyle = neonAura;
      ctx.fillRect(0, 0, w, h);

      // Circular porthole clip
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const sky = ctx.createLinearGradient(0, cy - radius, 0, cy + radius);
      sky.addColorStop(0, "#050919");
      sky.addColorStop(0.65, "#151836");
      sky.addColorStop(1, "#3d1d2d");
      ctx.fillStyle = sky;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Stars
      starsRef.current.forEach((s) => {
        const a = calmLights
          ? 0.82
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 1.1 + s.phase));
        ctx.fillStyle = `rgba(254, 243, 199, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(
          cx - radius + s.x * radius * 2,
          cy - radius + s.y * radius * 2,
          s.r,
          0,
          Math.PI * 2
        );
        ctx.fill();
      });

      // Periodic shooting star behind porthole glass
      const m = meteorRef.current;
      if (!calmLights) {
        if (!m.active) {
          m.cooldown -= dt;
          if (m.cooldown <= 0) {
            m.active = true;
            m.x = cx - radius * 0.75;
            m.y = cy - radius * (0.2 + Math.random() * 0.45);
            m.vx = radius * 1.6;
            m.vy = radius * 0.62;
            m.life = 0;
            m.maxLife = 0.85;
            m.cooldown = 3.4 + Math.random() * 3.0;
          }
        } else {
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          const t = m.life / m.maxLife;
          if (t >= 1) {
            m.active = false;
          } else {
            const alpha = Math.sin(t * Math.PI) * 0.9;
            const tailX = m.x - m.vx * 0.16;
            const tailY = m.y - m.vy * 0.16;
            const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 251, 235, ${alpha.toFixed(2)})`);
            grad.addColorStop(1, "rgba(255, 251, 235, 0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
          }
        }
      }

      // Distant desert mesa & drive-in rooftop silhouette inside porthole
      ctx.fillStyle = "#090713";
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy + radius * 0.52);
      ctx.lineTo(cx - radius * 0.32, cy + radius * 0.36);
      ctx.lineTo(cx + radius * 0.12, cy + radius * 0.36);
      ctx.lineTo(cx + radius * 0.36, cy + radius * 0.54);
      ctx.lineTo(cx + radius, cy + radius * 0.44);
      ctx.lineTo(cx + radius, cy + radius);
      ctx.lineTo(cx - radius, cy + radius);
      ctx.closePath();
      ctx.fill();

      // Subtle glass reflection arc
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.84, Math.PI * 1.12, Math.PI * 1.48);
      ctx.stroke();

      ctx.restore();

      // Riveted Brass & Crimson Neon Porthole Frame
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(251, 113, 133, ${(0.55 + 0.4 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 7.5, 0, Math.PI * 2);
      ctx.stroke();

      // 8 brass rivets around porthole collar
      ctx.fillStyle = "#fde68a";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(a) * (radius + 2),
          cy + Math.sin(a) * (radius + 2),
          1.8,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.restore();
      if (!calmLights) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[185px] sm:h-[205px] block rounded-xl border border-rose-500/40"
      aria-label={
        lang === "es"
          ? "Mirilla circular de la cabina mostrando el cielo nocturno del desierto y neón carmesí"
          : "Circular booth porthole showing the desert night sky, shooting stars, and crimson neon"
      }
    />
  );
};

/**
 * Spinning B&W Film Platter Monitor on the splicing bench:
 * 100% procedural 1928–1930 public-domain rubber-hose cartoon riverboat loop
 * (paddlewheel, puffing stacks, steering pilot silhouette, dancing musical notes,
 * gentle projector gate weave & sepia-gray grain — zero trademarked names/iframes).
 */
export const RubberHoseMonitorCanvas: React.FC<{
  calmLights: boolean;
  lang: QuestLang;
}> = ({ calmLights, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let t = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!calmLights) t += dt;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(240, Math.round(rect.width * dpr));
      const ch = Math.max(150, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      // Subtle projector gate weave (gentle <0.8 Hz drift, static in Calm Lights)
      const weaveX = calmLights ? 0 : Math.sin(t * 2.1) * 1.1;
      const weaveY = calmLights ? 0 : Math.cos(t * 1.7) * 0.9;

      // Sepia-gray silver-film base
      ctx.fillStyle = "#191815";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(weaveX, weaveY);

      // Film gate frame
      const gx = 10;
      const gy = 10;
      const gw = w - 20;
      const gh = h - 20;
      ctx.beginPath();
      ctx.roundRect(gx, gy, gw, gh, 8);
      ctx.clip();

      const bg = ctx.createLinearGradient(0, gy, 0, gy + gh);
      bg.addColorStop(0, "#d7d2c4");
      bg.addColorStop(0.68, "#beb8a7");
      bg.addColorStop(1, "#6f6a5f");
      ctx.fillStyle = bg;
      ctx.fillRect(gx, gy, gw, gh);

      // Rolling ink riverbanks
      ctx.fillStyle = "#918b7c";
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh * 0.65);
      for (let x = 0; x <= gw; x += 24) {
        const hill = Math.sin((x + (calmLights ? 0 : t * 28)) * 0.032) * 8;
        ctx.lineTo(gx + x, gy + gh * 0.62 + hill);
      }
      ctx.lineTo(gx + gw, gy + gh);
      ctx.lineTo(gx, gy + gh);
      ctx.closePath();
      ctx.fill();

      // Bouncy rubber-hose boat motion (1.6 Hz cheerful bob, well under 3 Hz)
      const bounce = calmLights ? 0 : Math.sin(t * 4.2) * 3.5;
      const boatCx = gx + gw * 0.48;
      const boatCy = gy + gh * 0.68 + bounce;
      const scale = Math.min(1.05, Math.min(gw / 300, gh / 165));

      // Twin bouncy smokestacks puffing steam rings
      const drawStack = (sx: number, phaseOffset: number) => {
        const stretch = calmLights ? 1 : 1 + Math.sin(t * 4.2 + phaseOffset) * 0.1;
        ctx.fillStyle = "#1d1b18";
        ctx.fillRect(
          boatCx + sx * scale,
          boatCy - 52 * scale * stretch,
          12 * scale,
          28 * scale * stretch
        );
        ctx.fillRect(
          boatCx + (sx - 2) * scale,
          boatCy - 55 * scale * stretch,
          16 * scale,
          5 * scale
        );

        // Steam puff rings floating up-left
        for (let p = 0; p < 3; p++) {
          const cycle = ((calmLights ? 0.35 : t * 0.9) + p * 0.33 + phaseOffset) % 1;
          const px = boatCx + (sx + 4) * scale - cycle * 44 * scale;
          const py = boatCy - 58 * scale - cycle * 32 * scale;
          const pr = (4 + cycle * 9) * scale;
          ctx.strokeStyle = `rgba(38, 35, 30, ${((1 - cycle) * 0.65).toFixed(2)})`;
          ctx.fillStyle = `rgba(245, 242, 232, ${((1 - cycle) * 0.72).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      };
      drawStack(-24, 0);
      drawStack(-6, 1.4);

      // Pilot wheelhouse + cheerful rubber-hose captain silhouette turning the wheel
      ctx.fillStyle = "#ede8da";
      ctx.strokeStyle = "#1d1b18";
      ctx.lineWidth = 2;
      ctx.fillRect(boatCx - 34 * scale, boatCy - 28 * scale, 64 * scale, 24 * scale);
      ctx.strokeRect(boatCx - 34 * scale, boatCy - 28 * scale, 64 * scale, 24 * scale);

      // Wheelhouse cabin window
      ctx.fillStyle = "#f5f2e8";
      ctx.fillRect(boatCx + 4 * scale, boatCy - 25 * scale, 22 * scale, 16 * scale);
      ctx.strokeRect(boatCx + 4 * scale, boatCy - 25 * scale, 22 * scale, 16 * scale);

      // Rubber-hose cartoon captain silhouette inside window
      const capHeadY = boatCy - 18 * scale + (calmLights ? 0 : Math.abs(Math.sin(t * 4.2)) * -2);
      ctx.fillStyle = "#1a1815";
      ctx.beginPath();
      ctx.arc(boatCx + 14 * scale, capHeadY, 4.6 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Sailor cap brim
      ctx.fillRect(boatCx + 9 * scale, capHeadY - 6 * scale, 11 * scale, 2.5 * scale);
      // Tiny ship's wheel
      ctx.strokeStyle = "#1a1815";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(boatCx + 22 * scale, boatCy - 14 * scale, 4.5 * scale, 0, Math.PI * 2);
      ctx.stroke();

      // Boat hull
      ctx.fillStyle = "#26231e";
      ctx.beginPath();
      ctx.moveTo(boatCx - 48 * scale, boatCy - 4 * scale);
      ctx.lineTo(boatCx + 52 * scale, boatCy - 4 * scale);
      ctx.lineTo(boatCx + 38 * scale, boatCy + 14 * scale);
      ctx.lineTo(boatCx - 42 * scale, boatCy + 14 * scale);
      ctx.closePath();
      ctx.fill();

      // Spinning stern paddlewheel
      const wheelX = boatCx - 46 * scale;
      const wheelY = boatCy + 4 * scale;
      const wheelR = 16 * scale;
      const wheelAngle = calmLights ? 0.4 : t * 2.8;
      ctx.save();
      ctx.translate(wheelX, wheelY);
      ctx.rotate(wheelAngle);
      ctx.strokeStyle = "#1c1a17";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * wheelR, Math.sin(a) * wheelR);
        ctx.stroke();
      }
      ctx.restore();

      // Dancing musical eighth-notes floating from the whistle
      const drawNote = (nx: number, ny: number, noteScale: number) => {
        ctx.fillStyle = "#181613";
        ctx.strokeStyle = "#181613";
        ctx.lineWidth = 1.8 * noteScale;
        ctx.beginPath();
        ctx.ellipse(nx, ny, 4.2 * noteScale, 3.1 * noteScale, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(nx + 3.5 * noteScale, ny);
        ctx.lineTo(nx + 3.5 * noteScale, ny - 13 * noteScale);
        ctx.lineTo(nx + 10 * noteScale, ny - 10 * noteScale);
        ctx.stroke();
      };
      for (let n = 0; n < 3; n++) {
        const phase = ((calmLights ? 0.25 : t * 0.65) + n * 0.34) % 1;
        const nx = boatCx + 24 * scale + phase * 62 * scale;
        const ny =
          boatCy - 26 * scale - phase * 34 * scale + Math.sin(phase * Math.PI * 4) * 5;
        ctx.globalAlpha = Math.sin(phase * Math.PI);
        drawNote(nx, ny, scale * 0.9);
      }
      ctx.globalAlpha = 1;

      // Bouncy ink river waves in foreground
      ctx.strokeStyle = "#2b2823";
      ctx.fillStyle = "#3f3b34";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh);
      const waveShift = calmLights ? 0 : t * 44;
      for (let x = 0; x <= gw + 16; x += 16) {
        const wy = gy + gh * 0.8 + Math.sin((x + waveShift) * 0.08) * 4;
        ctx.lineTo(gx + x, wy);
      }
      ctx.lineTo(gx + gw, gy + gh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle sepia-gray vintage film scratches & corner vignette
      if (!calmLights) {
        const sx = gx + ((t * 49) % gw);
        ctx.strokeStyle = "rgba(255, 250, 235, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, gy);
        ctx.lineTo(sx, gy + gh);
        ctx.stroke();
      }

      const vig = ctx.createRadialGradient(
        gx + gw * 0.5,
        gy + gh * 0.5,
        gw * 0.25,
        gx + gw * 0.5,
        gy + gh * 0.5,
        gw * 0.65
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(18, 16, 13, 0.65)");
      ctx.fillStyle = vig;
      ctx.fillRect(gx, gy, gw, gh);

      ctx.restore();

      // Spinning platter bezel corner bolts
      ctx.strokeStyle = "#52525b";
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, w - 8, h - 8);

      ctx.restore();
      if (!calmLights) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[185px] sm:h-[205px] block rounded-xl border border-stone-600/80"
      aria-label={
        lang === "es"
          ? "Monitor en blanco y negro reproduciendo una caricatura procedural de barco de vapor de 1928"
          : "Monochrome splicing bench monitor looping a procedural 1928 riverboat cartoon reel"
      }
    />
  );
};

/**
 * Part B Detour Labyrinth Canvas:
 * - "ALLEY": Rain-streaked frosted Venetian blinds swept by smooth alternating
 *   red-and-blue cruiser lights (0.6 Hz sine wave, strictly < 3 Hz WCAG 2.3.1 safe)
 *   + side B&W security CRT showing vintage 1929 dancing-bones cartoon static.
 * - "LOT": Misty Abandoned Speaker-Post Lot silhouettes under desert fog.
 */
export const DetourAlleyCanvas: React.FC<{
  variant: "ALLEY" | "LOT";
  calmLights: boolean;
  lang: QuestLang;
}> = ({ variant, calmLights, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let t = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!calmLights) t += dt;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(280, Math.round(rect.width * dpr));
      const ch = Math.max(170, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      // Smooth 0.6 Hz sine wave for red/blue cruiser sweep (strictly < 3 Hz, zero strobe)
      const wave = calmLights ? 0.3 : Math.sin(t * Math.PI * 2 * 0.6);
      const redWeight = Math.max(0, wave);
      const blueWeight = Math.max(0, -wave);

      ctx.fillStyle = "#080c17";
      ctx.fillRect(0, 0, w, h);

      if (variant === "ALLEY") {
        // Left 62%: Rain-streaked frosted Venetian blinds window
        const winX = 14;
        const winY = 14;
        const winW = w * 0.6;
        const winH = h - 28;

        const sweepGrad = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
        sweepGrad.addColorStop(
          0,
          `rgba(225, 29, 72, ${(0.18 + redWeight * 0.38).toFixed(2)})`
        );
        sweepGrad.addColorStop(0.5, "rgba(30, 41, 59, 0.55)");
        sweepGrad.addColorStop(
          1,
          `rgba(37, 99, 235, ${(0.18 + blueWeight * 0.38).toFixed(2)})`
        );
        ctx.fillStyle = sweepGrad;
        ctx.fillRect(winX, winY, winW, winH);

        // Frosted rain streaks sliding gently down window glass
        ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 18; i++) {
          const rx = winX + ((i * 37) % Math.max(20, winW - 10)) + 5;
          const ry =
            winY + (((calmLights ? 0 : t * 48) + i * 29) % Math.max(20, winH - 20));
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 2, ry + 14);
          ctx.stroke();
        }

        // Horizontal Venetian blind slats
        const slatCount = 11;
        const slatH = winH / slatCount;
        for (let s = 0; s < slatCount; s++) {
          const sy = winY + s * slatH;
          ctx.fillStyle = "rgba(10, 14, 26, 0.72)";
          ctx.fillRect(winX, sy, winW, slatH * 0.54);
          ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
          ctx.fillRect(winX, sy + slatH * 0.54, winW, 1.2);
        }
        // Blind pull cords
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(winX + winW * 0.22, winY);
        ctx.lineTo(winX + winW * 0.22, winY + winH);
        ctx.moveTo(winX + winW * 0.78, winY);
        ctx.lineTo(winX + winW * 0.78, winY + winH);
        ctx.stroke();

        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.strokeRect(winX, winY, winW, winH);

        // Right 32%: Flickering B&W Security CRT showing vintage 1929 dancing bones static
        const crtX = winX + winW + 14;
        const crtY = 18;
        const crtW = Math.max(84, w - crtX - 14);
        const crtH = h - 36;

        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.roundRect(crtX - 4, crtY - 4, crtW + 8, crtH + 8, 8);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(crtX, crtY, crtW, crtH, 6);
        ctx.clip();

        ctx.fillStyle = "#17191c";
        ctx.fillRect(crtX, crtY, crtW, crtH);

        // 1929 rubber-hose dancing skeleton silhouette (playful, friendly, non-scary)
        const skX = crtX + crtW * 0.5;
        const skY = crtY + crtH * 0.54;
        const dance = calmLights ? 0 : Math.sin(t * 4.5);
        const sway = calmLights ? 0 : Math.cos(t * 2.25) * 6;
        const s = Math.min(1, crtH / 145);

        ctx.strokeStyle = "#e2e8f0";
        ctx.fillStyle = "#e2e8f0";
        ctx.lineWidth = 2.4 * s;
        ctx.lineCap = "round";

        // Skull
        ctx.beginPath();
        ctx.arc(skX + sway, skY - 30 * s + Math.abs(dance) * -3, 10 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#17191c";
        ctx.beginPath();
        ctx.arc(skX + sway - 3.5 * s, skY - 31 * s, 2.2 * s, 0, Math.PI * 2);
        ctx.arc(skX + sway + 3.5 * s, skY - 31 * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();

        // Spine & ribs
        ctx.beginPath();
        ctx.moveTo(skX + sway, skY - 20 * s);
        ctx.lineTo(skX + sway * 0.4, skY + 6 * s);
        ctx.stroke();
        for (let r = 0; r < 3; r++) {
          const ry = skY - 13 * s + r * 6 * s;
          ctx.beginPath();
          ctx.moveTo(skX + sway * 0.7 - 9 * s, ry);
          ctx.lineTo(skX + sway * 0.7 + 9 * s, ry);
          ctx.stroke();
        }

        // Swinging rubber-hose arms & legs
        ctx.beginPath();
        ctx.moveTo(skX + sway * 0.8, skY - 14 * s);
        ctx.quadraticCurveTo(
          skX - 18 * s,
          skY - 18 * s + dance * 10 * s,
          skX - 24 * s,
          skY - 4 * s - dance * 10 * s
        );
        ctx.moveTo(skX + sway * 0.8, skY - 14 * s);
        ctx.quadraticCurveTo(
          skX + 18 * s,
          skY - 18 * s - dance * 10 * s,
          skX + 24 * s,
          skY - 4 * s + dance * 10 * s
        );
        ctx.moveTo(skX + sway * 0.4, skY + 6 * s);
        ctx.lineTo(skX - 11 * s, skY + 26 * s + dance * 5 * s);
        ctx.moveTo(skX + sway * 0.4, skY + 6 * s);
        ctx.lineTo(skX + 11 * s, skY + 26 * s - dance * 5 * s);
        ctx.stroke();

        // Subtle horizontal CRT scanlines
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        for (let y = crtY; y < crtY + crtH; y += 4) {
          ctx.fillRect(crtX, y, crtW, 1.4);
        }

        ctx.restore();
      } else {
        // LOT variant: Misty Abandoned Speaker-Post Lot
        const fogGrad = ctx.createLinearGradient(0, 0, 0, h);
        fogGrad.addColorStop(0, "#0b1224");
        fogGrad.addColorStop(0.58, "#1e293b");
        fogGrad.addColorStop(1, "#0f172a");
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 0, w, h);

        // Soft distant cruiser glow in the fog
        const distantGlow = ctx.createRadialGradient(
          w * 0.18,
          h * 0.4,
          6,
          w * 0.18,
          h * 0.4,
          w * 0.38
        );
        distantGlow.addColorStop(
          0,
          `rgba(59, 130, 246, ${(0.14 + blueWeight * 0.18).toFixed(2)})`
        );
        distantGlow.addColorStop(1, "rgba(59, 130, 246, 0)");
        ctx.fillStyle = distantGlow;
        ctx.fillRect(0, 0, w, h);

        // Rusted speaker posts fading into mist
        const posts = [0.14, 0.3, 0.48, 0.68, 0.85];
        posts.forEach((px, idx) => {
          const x = w * px;
          const postH = h * (0.34 + (idx % 2) * 0.08);
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, h * 0.88);
          ctx.lineTo(x + (idx % 2 === 0 ? -3 : 3), h * 0.88 - postH);
          ctx.stroke();

          ctx.fillStyle = "#475569";
          ctx.fillRect(x - 7, h * 0.88 - postH - 9, 14, 11);
        });

        // Drifting desert fog banks
        const drift = calmLights ? 0 : Math.sin(t * 0.5) * 18;
        ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
        for (let f = 0; f < 5; f++) {
          ctx.beginPath();
          ctx.ellipse(
            w * (0.15 + f * 0.2) + drift,
            h * 0.78,
            w * 0.2,
            26,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      ctx.restore();
      if (!calmLights) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, variant]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[180px] sm:h-[210px] block rounded-xl border border-slate-700/80"
      aria-label={
        variant === "ALLEY"
          ? lang === "es"
            ? "Persianas venecianas con lluvia, luces suaves de patrulla y monitor CRT de seguridad"
            : "Rain-streaked frosted Venetian blinds with gentle red-and-blue lights and a vintage B&W security CRT"
          : lang === "es"
          ? "Estacionamiento nebuloso con postes de altavoces abandonados"
          : "Misty abandoned drive-in speaker-post lot at night"
      }
    />
  );
};

/**
 * Clickable Easter Egg: Vintage film canister labeled "HEY CLANKER BOOK 3"
 */
export const ClankerCanisterSvg: React.FC<{ size?: number }> = ({
  size = 48,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="27"
      fill="#27272a"
      stroke="#d4d4d8"
      strokeWidth="2.2"
    />
    <circle
      cx="32"
      cy="32"
      r="21.5"
      fill="#18181b"
      stroke="#f59e0b"
      strokeWidth="1.4"
      strokeDasharray="4 3"
    />
    {/* Vintage Label Band */}
    <rect
      x="12"
      y="23"
      width="40"
      height="18"
      rx="3"
      fill="#fef3c7"
      stroke="#b45309"
      strokeWidth="1.4"
    />
    {/* Tiny Acorn Silhouette on Canister Label */}
    <ellipse cx="21" cy="33" rx="3.4" ry="3.8" fill="#a16207" />
    <path d="M17.5 31.3C18.5 28.8 23.5 28.8 24.5 31.3Z" fill="#713f12" />
    <line x1="28" y1="29" x2="47" y2="29" stroke="#78350f" strokeWidth="1.8" />
    <line x1="28" y1="34" x2="44" y2="34" stroke="#b45309" strokeWidth="1.4" />
  </svg>
);

/**
 * Clickable Easter Egg: Lab Rubber Duck wearing tiny red-and-blue 3D glasses
 */
export const Duck3DGlassesSvg: React.FC<{ size?: number }> = ({
  size = 48,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="27"
      fill="#131b33"
      stroke="#475569"
      strokeWidth="1.8"
    />
    {/* Rubber Duck Body */}
    <ellipse
      cx="30"
      cy="41"
      rx="16"
      ry="10"
      fill="#facc15"
      stroke="#854d0e"
      strokeWidth="1.6"
    />
    {/* Duck Head */}
    <circle
      cx="37"
      cy="25"
      r="10"
      fill="#fde047"
      stroke="#854d0e"
      strokeWidth="1.6"
    />
    {/* Orange Bill */}
    <ellipse
      cx="48"
      cy="27"
      rx="5.5"
      ry="2.8"
      fill="#f97316"
      stroke="#9a3412"
      strokeWidth="1.2"
    />
    {/* Vintage White Cardboard Red-and-Blue 3D Glasses */}
    <rect
      x="28"
      y="20.5"
      width="17.5"
      height="6.5"
      rx="1.5"
      fill="#f8fafc"
      stroke="#334155"
      strokeWidth="1"
    />
    <rect x="29.5" y="21.8" width="6.5" height="4" rx="0.8" fill="#ef4444" />
    <rect x="37.8" y="21.8" width="6.5" height="4" rx="0.8" fill="#06b6d4" />
  </svg>
);

/**
 * Cold Static Slate Door Icon: Fractured Gear-Eye Hybrid
 */
export const FracturedGearEyeSvg: React.FC<{ size?: number }> = ({
  size = 52,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="28"
      fill="#0f172a"
      stroke="#64748b"
      strokeWidth="2.2"
    />
    <circle
      cx="32"
      cy="32"
      r="20"
      stroke="#94a3b8"
      strokeWidth="3"
      strokeDasharray="6 4"
    />
    {/* Cold Eye Shape */}
    <path
      d="M15 32C20 24.5 26 22 32 22C38 22 44 24.5 49 32C44 39.5 38 42 32 42C26 42 20 39.5 15 32Z"
      fill="#1e293b"
      stroke="#cbd5e1"
      strokeWidth="1.6"
    />
    <circle cx="32" cy="32" r="5" fill="#64748b" />
    {/* Jagged Fracture Bolt */}
    <path
      d="M37 14L31 28L36 33L27 50"
      stroke="#93c5fd"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Echo the Lab-Coat Bat Cameo SVG for the Abandoned Speaker-Post Lot
 */
export const EchoLabBatSvg: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="29"
      fill="#111827"
      stroke="#38bdf8"
      strokeWidth="2"
    />
    {/* Spread Bat Wings */}
    <path
      d="M8 31C14 23 20 24 25 30L22 39C18 35 13 35 8 31Z"
      fill="#475569"
      stroke="#94a3b8"
      strokeWidth="1.4"
    />
    <path
      d="M56 31C50 23 44 24 39 30L42 39C46 35 51 35 56 31Z"
      fill="#475569"
      stroke="#94a3b8"
      strokeWidth="1.4"
    />
    {/* Crisp White Science Lab Coat */}
    <path
      d="M24 31H40L43 49H21L24 31Z"
      fill="#f8fafc"
      stroke="#cbd5e1"
      strokeWidth="1.4"
    />
    <path d="M32 31V49" stroke="#94a3b8" strokeWidth="1.2" />
    {/* Tiny Crimson Necktie */}
    <path d="M30.5 32H33.5L33 39L32 41L31 39L30.5 32Z" fill="#e11d48" />
    {/* Cute Bat Head & Pointed Ears */}
    <path d="M25 22L23 13L30 19Z" fill="#334155" />
    <path d="M39 22L41 13L34 19Z" fill="#334155" />
    <circle cx="32" cy="24" r="8" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
    {/* Bright Amber Eyes */}
    <circle cx="29" cy="23.5" r="1.7" fill="#fde047" />
    <circle cx="35" cy="23.5" r="1.7" fill="#fde047" />
  </svg>
);

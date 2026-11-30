/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";
import { QuestLang } from "../../config/starlightQuestConfig";

/**
 * Desert Clerestory Window with Brass-Caged Edison Amber-Gold Filament Bulbs
 * pulsing smoothly at 0.7 Hz (<3 Hz WCAG 2.3.1 safe) + twinkling stars & shooting-star streaks.
 */
export const ClerestoryEdisonCanvas: React.FC<{
  calmLights: boolean;
  lang: QuestLang;
}> = ({ calmLights, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const starsRef = useRef(
    Array.from({ length: 44 }, (_, idx) => ({
      x: Math.random(),
      y: Math.random() * 0.65,
      r: 0.7 + (idx % 3) * 0.45,
      phase: Math.random() * Math.PI * 2,
    }))
  );
  const meteorRef = useRef({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    cooldown: 1.4,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!calmLights) elapsed += dt;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(220, Math.round(rect.width * dpr));
      const ch = Math.max(170, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      // Workshop timber wall backdrop
      ctx.fillStyle = "#14100d";
      ctx.fillRect(0, 0, w, h);

      // Clerestory window cutout
      const wx = 14;
      const wy = 16;
      const ww = w - 28;
      const wh = h * 0.62;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, 6);
      ctx.clip();

      const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
      sky.addColorStop(0, "#050918");
      sky.addColorStop(0.62, "#151a34");
      sky.addColorStop(1, "#3b221e");
      ctx.fillStyle = sky;
      ctx.fillRect(wx, wy, ww, wh);

      // Twinkling stars
      starsRef.current.forEach((s) => {
        const alpha = calmLights
          ? 0.8
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 1.15 + s.phase));
        ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(wx + s.x * ww, wy + s.y * wh, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Periodic smooth shooting-star streaks
      const m = meteorRef.current;
      if (!calmLights) {
        if (!m.active) {
          m.cooldown -= dt;
          if (m.cooldown <= 0) {
            m.active = true;
            m.x = wx + ww * (0.1 + Math.random() * 0.4);
            m.y = wy + wh * (0.12 + Math.random() * 0.25);
            m.vx = ww * 0.52;
            m.vy = wh * 0.28;
            m.life = 0;
            m.maxLife = 0.85;
            m.cooldown = 3.2 + Math.random() * 2.8;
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
            grad.addColorStop(0, `rgba(254, 249, 195, ${alpha.toFixed(2)})`);
            grad.addColorStop(1, "rgba(254, 249, 195, 0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
          }
        }
      }

      // Distant desert ridge silhouette
      ctx.fillStyle = "#100c14";
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh);
      ctx.lineTo(wx, wy + wh * 0.78);
      ctx.lineTo(wx + ww * 0.24, wy + wh * 0.66);
      ctx.lineTo(wx + ww * 0.45, wy + wh * 0.75);
      ctx.lineTo(wx + ww * 0.76, wy + wh * 0.64);
      ctx.lineTo(wx + ww, wy + wh * 0.77);
      ctx.lineTo(wx + ww, wy + wh);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Clerestory timber mullions & sill
      ctx.strokeStyle = "#5c4028";
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww / 3, wy);
      ctx.lineTo(wx + ww / 3, wy + wh);
      ctx.moveTo(wx + (ww * 2) / 3, wy);
      ctx.lineTo(wx + (ww * 2) / 3, wy + wh);
      ctx.stroke();

      // 0.7 Hz smooth breathing Edison amber-gold filament bulbs inside brass cages
      const pulse = calmLights
        ? 0.78
        : 0.56 + 0.36 * (0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * 0.7));

      const bulbPositions = [
        { bx: w * 0.25, by: h * 0.62, cordLen: h * 0.48 },
        { bx: w * 0.5, by: h * 0.52, cordLen: h * 0.38 },
        { bx: w * 0.75, by: h * 0.62, cordLen: h * 0.48 },
      ];

      bulbPositions.forEach(({ bx, by }) => {
        // Braided cord
        ctx.strokeStyle = "#3f2e21";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx, by - 14);
        ctx.stroke();

        // Warm Edison amber radial glow
        const glow = ctx.createRadialGradient(bx, by + 6, 3, bx, by + 6, 54);
        glow.addColorStop(0, `rgba(253, 224, 71, ${(0.58 * pulse).toFixed(2)})`);
        glow.addColorStop(0.45, `rgba(245, 158, 11, ${(0.28 * pulse).toFixed(2)})`);
        glow.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bx, by + 6, 54, 0, Math.PI * 2);
        ctx.fill();

        // Brass socket cap
        ctx.fillStyle = "#b45309";
        ctx.fillRect(bx - 5.5, by - 15, 11, 8);

        // Glass teardrop bulb
        ctx.fillStyle = `rgba(254, 243, 199, ${(0.28 + 0.25 * pulse).toFixed(2)})`;
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(bx, by + 5, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing amber hair-pin filament
        ctx.strokeStyle = `rgba(254, 240, 138, ${(0.7 + 0.3 * pulse).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 3, by - 4);
        ctx.lineTo(bx - 2, by + 11);
        ctx.quadraticCurveTo(bx, by + 14, bx + 2, by + 11);
        ctx.lineTo(bx + 3, by - 4);
        ctx.stroke();

        // Brass wire cage ribs around bulb
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(bx, by + 6, 14, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx - 14, by + 6);
        ctx.lineTo(bx + 14, by + 6);
        ctx.stroke();
      });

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
      className="w-full h-[185px] sm:h-[205px] block rounded-xl border border-amber-500/45"
      aria-label={
        lang === "es"
          ? "Ventana del taller con estrellas fugaces y bombillas Edison en jaulas de latón"
          : "Workshop clerestory window with shooting stars and brass-caged Edison bulbs"
      }
    />
  );
};

/**
 * Dusty Workbench B&W CRT Television looping a 100% procedural 1928 vintage
 * black-and-white riverboat cargo-crane & hand-crank animation with silver-screen
 * scratches and scanlines (zero trademarked names, zero iframes, WCAG 2.3.1 safe).
 */
export const CargoCraneCrtCanvas: React.FC<{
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

      // Dusty CRT plastic/metal casing
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(0, 0, w, h);

      const sx = 12;
      const sy = 10;
      const sw = w - 24;
      const sh = h - 20;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 12);
      ctx.clip();

      // Monochrome silver-screen gradient
      const bg = ctx.createLinearGradient(0, sy, 0, sy + sh);
      bg.addColorStop(0, "#d6d3c9");
      bg.addColorStop(0.7, "#b4b0a4");
      bg.addColorStop(1, "#57534e");
      ctx.fillStyle = bg;
      ctx.fillRect(sx, sy, sw, sh);

      // Gentle riverboat deck bob
      const bob = calmLights ? 0 : Math.sin(t * 2.2) * 2.5;
      const deckY = sy + sh * 0.72 + bob;
      const scale = Math.min(1.05, Math.min(sw / 310, sh / 165));

      // Timber dock & riverboat deck railing
      ctx.fillStyle = "#292524";
      ctx.fillRect(sx, deckY, sw, sh * 0.35);
      ctx.strokeStyle = "#44403c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, deckY - 14 * scale);
      ctx.lineTo(sx + sw, deckY - 14 * scale);
      ctx.stroke();

      // Hand-crank winch pedestal on right side of deck
      const winchX = sx + sw * 0.72;
      const winchY = deckY - 20 * scale;
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(winchX - 10 * scale, winchY, 20 * scale, 22 * scale);

      // Rotating hand-crank wheel
      const crankAngle = calmLights ? 0.6 : t * 2.4;
      ctx.save();
      ctx.translate(winchX, winchY + 4 * scale);
      ctx.rotate(crankAngle);
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.arc(0, 0, 12 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14 * scale, 0);
      ctx.stroke();
      ctx.fillStyle = "#f5f5f4";
      ctx.beginPath();
      ctx.arc(14 * scale, 0, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Riverboat cargo-crane boom & hoist pulley
      const mastX = sx + sw * 0.44;
      const mastTopY = sy + sh * 0.16;
      const boomTipX = sx + sw * 0.24;
      const boomTipY = sy + sh * 0.22;

      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 4.5 * scale;
      ctx.beginPath();
      ctx.moveTo(mastX, deckY);
      ctx.lineTo(mastX, mastTopY);
      ctx.lineTo(boomTipX, boomTipY);
      ctx.stroke();

      // Hoist cable going from winch over mast to hanging seed-crate
      const hoistLift = calmLights
        ? 0.5
        : 0.5 + 0.5 * Math.sin(t * 1.15);
      const crateY = boomTipY + (22 + hoistLift * 40) * scale;
      const crateSway = calmLights ? 0 : Math.sin(t * 1.8) * 5 * scale;

      ctx.strokeStyle = "#292524";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(winchX, winchY + 2 * scale);
      ctx.lineTo(mastX, mastTopY + 6 * scale);
      ctx.lineTo(boomTipX, boomTipY);
      ctx.lineTo(boomTipX + crateSway, crateY);
      ctx.stroke();

      // Pulley hook & banded vintage seed cargo crate
      ctx.fillStyle = "#e7e5e4";
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 2;
      const cwCrate = 30 * scale;
      const chCrate = 24 * scale;
      ctx.fillRect(
        boomTipX + crateSway - cwCrate * 0.5,
        crateY,
        cwCrate,
        chCrate
      );
      ctx.strokeRect(
        boomTipX + crateSway - cwCrate * 0.5,
        crateY,
        cwCrate,
        chCrate
      );
      // Cross braces on crate
      ctx.beginPath();
      ctx.moveTo(boomTipX + crateSway - cwCrate * 0.5, crateY);
      ctx.lineTo(boomTipX + crateSway + cwCrate * 0.5, crateY + chCrate);
      ctx.moveTo(boomTipX + crateSway + cwCrate * 0.5, crateY);
      ctx.lineTo(boomTipX + crateSway - cwCrate * 0.5, crateY + chCrate);
      ctx.stroke();

      // Vintage silver-screen dust scratch
      if (!calmLights) {
        const scratchX = sx + ((t * 53) % sw);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(scratchX, sy);
        ctx.lineTo(scratchX, sy + sh);
        ctx.stroke();
      }

      // CRT Scanlines
      ctx.fillStyle = "rgba(12, 10, 9, 0.22)";
      for (let y = sy; y < sy + sh; y += 3.5) {
        ctx.fillRect(sx, y, sw, 1.3);
      }

      // Vignette
      const vig = ctx.createRadialGradient(
        sx + sw * 0.5,
        sy + sh * 0.5,
        sw * 0.26,
        sx + sw * 0.5,
        sy + sh * 0.5,
        sw * 0.65
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(12, 10, 9, 0.68)");
      ctx.fillStyle = vig;
      ctx.fillRect(sx, sy, sw, sh);

      ctx.restore();

      // CRT Bezel outline
      ctx.strokeStyle = "#57534e";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 12);
      ctx.stroke();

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
          ? "Televisor CRT en blanco y negro mostrando una grúa de carga y manivela de 1928"
          : "Dusty B&W workbench CRT television looping a 1928 cargo-crane and hand-crank animation"
      }
    />
  );
};

/**
 * Part B Detour Canvas for Hand Chamber II:
 * - "OFFICE": Highway Scales Back-Office with frosted Venetian blinds washed by
 *   smooth alternating red-and-blue cruiser lights (0.55 Hz sine sweep, <3 Hz)
 *   + snowy B&W security monitor displaying 1920s balance-pendulum silhouettes.
 * - "ANNEX": Dusty Popcorn Kettle Annex storage shelves & copper kettle steam.
 */
export const HighwayScalesDetourCanvas: React.FC<{
  variant: "OFFICE" | "ANNEX";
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

      // Smooth 0.55 Hz sine wave for alternating cruiser lights (strictly < 3 Hz)
      const sweep = calmLights ? 0.25 : Math.sin(t * Math.PI * 2 * 0.55);
      const redW = Math.max(0, sweep);
      const blueW = Math.max(0, -sweep);

      ctx.fillStyle = "#0a0e18";
      ctx.fillRect(0, 0, w, h);

      if (variant === "OFFICE") {
        // Left 60%: Frosted Venetian blinds washed by red/blue cruiser lights
        const wx = 14;
        const wy = 14;
        const ww = w * 0.59;
        const wh = h - 28;

        const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        grad.addColorStop(
          0,
          `rgba(225, 29, 72, ${(0.16 + redW * 0.36).toFixed(2)})`
        );
        grad.addColorStop(0.5, "rgba(30, 41, 59, 0.55)");
        grad.addColorStop(
          1,
          `rgba(37, 99, 235, ${(0.16 + blueW * 0.36).toFixed(2)})`
        );
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        const slats = 11;
        const slatH = wh / slats;
        for (let s = 0; s < slats; s++) {
          ctx.fillStyle = "rgba(10, 14, 24, 0.72)";
          ctx.fillRect(wx, wy + s * slatH, ww, slatH * 0.54);
          ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
          ctx.fillRect(wx, wy + s * slatH + slatH * 0.54, ww, 1.2);
        }
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww, wh);

        // Right 33%: Snowy B&W security monitor displaying 1920s balance-pendulum silhouettes
        const cx = wx + ww + 14;
        const cy = 18;
        const cwMon = Math.max(86, w - cx - 14);
        const chMon = h - 36;

        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.roundRect(cx - 4, cy - 4, cwMon + 8, chMon + 8, 8);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cx, cy, cwMon, chMon, 6);
        ctx.clip();

        ctx.fillStyle = "#181a1f";
        ctx.fillRect(cx, cy, cwMon, chMon);

        // Swinging 1920s balance-pendulum silhouette
        const pivotX = cx + cwMon * 0.5;
        const pivotY = cy + chMon * 0.2;
        const swingAngle = calmLights ? 0.18 : Math.sin(t * 2.1) * 0.32;
        const rodLen = chMon * 0.52;
        const bobX = pivotX + Math.sin(swingAngle) * rodLen;
        const bobY = pivotY + Math.cos(swingAngle) * rodLen;

        ctx.strokeStyle = "#e2e8f0";
        ctx.fillStyle = "#e2e8f0";
        ctx.lineWidth = 2.4;
        // Scale arch
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, cwMon * 0.28, 0, Math.PI);
        ctx.stroke();
        // Pendulum rod + brass bob
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bobX, bobY, 10, 0, Math.PI * 2);
        ctx.fill();

        // Subtle vintage static grain specks (gentle, non-strobing)
        ctx.fillStyle = "rgba(226, 232, 240, 0.18)";
        for (let i = 0; i < 24; i++) {
          const sx = cx + ((i * 29 + (calmLights ? 0 : Math.floor(t * 14) * 11)) % cwMon);
          const sy = cy + ((i * 19 + (calmLights ? 0 : Math.floor(t * 11) * 7)) % chMon);
          ctx.fillRect(sx, sy, 2, 1.5);
        }

        // CRT scanlines
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        for (let y = cy; y < cy + chMon; y += 4) {
          ctx.fillRect(cx, y, cwMon, 1.3);
        }

        ctx.restore();
      } else {
        // ANNEX variant: Dusty Popcorn Kettle Annex
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#12101a");
        bg.addColorStop(1, "#1e1612");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Hanging copper popcorn kettle silhouette
        const kx = w * 0.5;
        const ky = h * 0.56;
        ctx.strokeStyle = "#78716c";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(kx, 0);
        ctx.lineTo(kx, ky - 22);
        ctx.stroke();

        // Kettle steam wisps
        for (let i = 0; i < 4; i++) {
          const phase = ((calmLights ? 0.35 : t * 0.45) + i * 0.25) % 1;
          ctx.fillStyle = `rgba(254, 243, 199, ${((1 - phase) * 0.16).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(
            kx + Math.sin(phase * 5 + i) * 14,
            ky - 20 - phase * 55,
            8 + phase * 14,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        ctx.fillStyle = "#b45309";
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(kx, ky, 30, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Storage shelves
        ctx.fillStyle = "#292524";
        ctx.fillRect(20, h * 0.78, w - 40, 8);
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
        variant === "OFFICE"
          ? lang === "es"
            ? "Oficina de básculas con persianas venecianas, luces suaves de patrulla y monitor de péndulo"
            : "Highway Scales Back-Office with frosted Venetian blinds, gentle cruiser lights, and a balance-pendulum CRT"
          : lang === "es"
          ? "Anexo de la olla de palomitas con vapor tibio"
          : "Dusty Popcorn Kettle Annex with a hanging copper kettle"
      }
    />
  );
};

/**
 * Easter Egg #1: Brass Merchant's Strongbox from The Gilded Ledger
 */
export const GildedStrongboxSvg: React.FC<{ size?: number }> = ({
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
    <rect
      x="9"
      y="20"
      width="46"
      height="32"
      rx="5"
      fill="#78350f"
      stroke="#fde68a"
      strokeWidth="2"
    />
    <path
      d="M9 28H55"
      stroke="#fbbf24"
      strokeWidth="2.5"
    />
    <path
      d="M23 20V14C23 12.3 24.3 11 26 11H38C39.7 11 41 12.3 41 14V20"
      stroke="#fcd34d"
      strokeWidth="2.4"
    />
    {/* Brass Clasp & Keyhole */}
    <rect
      x="27"
      y="25"
      width="10"
      height="13"
      rx="2"
      fill="#f59e0b"
      stroke="#fef3c7"
      strokeWidth="1.4"
    />
    <circle cx="32" cy="30" r="1.8" fill="#451a03" />
    <path d="M32 31.5V35" stroke="#451a03" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/**
 * Easter Egg #2: Hey Clanker Squirrel Winter Math Chalkboard
 */
export const ClankerChalkboardSvg: React.FC<{ size?: number }> = ({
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
    <rect
      x="8"
      y="13"
      width="48"
      height="38"
      rx="4"
      fill="#14532d"
      stroke="#b45309"
      strokeWidth="3.5"
    />
    {/* Chalk Tally Lines & Equation */}
    <path
      d="M16 24H30M16 32H44M16 40H36"
      stroke="#f8fafc"
      strokeWidth="2"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
    {/* Tiny Chalk Acorn */}
    <ellipse cx="44" cy="24" rx="4" ry="4.5" fill="#fde68a" />
    <path d="M39.5 22C41 19 47 19 48.5 22Z" fill="#d97706" />
  </svg>
);

/**
 * Chef-Hat Rubber Duck Cameo SVG for the Popcorn Kettle Annex
 */
export const ChefHatDuckSvg: React.FC<{ size?: number }> = ({ size = 56 }) => (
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
      fill="#1c1512"
      stroke="#fbbf24"
      strokeWidth="2"
    />
    {/* Tall Pleated White Chef Hat */}
    <path
      d="M24 21C20 20 19 14 23 12C25 8 34 8 37 12C41 13 41 20 36 21V24H24V21Z"
      fill="#f8fafc"
      stroke="#94a3b8"
      strokeWidth="1.4"
    />
    {/* Rubber Duck Body & Head */}
    <ellipse
      cx="31"
      cy="44"
      rx="16"
      ry="9.5"
      fill="#facc15"
      stroke="#854d0e"
      strokeWidth="1.6"
    />
    <circle
      cx="32"
      cy="31"
      r="9"
      fill="#fde047"
      stroke="#854d0e"
      strokeWidth="1.6"
    />
    <ellipse
      cx="43"
      cy="32.5"
      rx="5.5"
      ry="2.8"
      fill="#f97316"
      stroke="#9a3412"
      strokeWidth="1.2"
    />
    <circle cx="35" cy="29.5" r="1.7" fill="#0f172a" />
  </svg>
);

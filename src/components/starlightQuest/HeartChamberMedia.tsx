/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef, useState } from "react";
import { QuestLang } from "../../config/starlightQuestConfig";
import {
  computeVHoldRollProgress,
  drawBakeliteCrtCabinet,
  drawCurvedPhosphorGlassOverlay,
  drawVHoldSmpteRoll,
  prefersReducedMotion,
  RetroCrtTvIcon,
  TRACKING_COPY,
} from "./RetroBroadcastPrimitives";

const PORTHOLE_STARS = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 59 + 13) % 92 + 4) / 100,
  y: ((i * 37 + 9) % 58 + 6) / 100,
  r: 0.7 + (i % 3) * 0.45,
  phase: i * 0.85,
}));

/**
 * Shared richly shaded twilight desert cactus bloom & pollinating moth broadcast renderer
 * in lush multi-stop grayscale/sepia tones with optical depth-of-field vignette.
 * Used on both the Heart Chamber II Preview Monitor and Ticket Alley Security CRT.
 * Zero stick-figures, zero cartoon boats, all motion smooth < 0.5 Hz.
 */
function drawDesertBloomMothBroadcast(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  t: number,
  staticMode: boolean,
  lang: QuestLang,
  compact: boolean
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.clip();

  // 1. Lush multi-stop sepia / silver-gelatin twilight sky backdrop with soft bokeh depth
  const bg = ctx.createRadialGradient(
    sx + sw * 0.36,
    sy + sh * 0.42,
    sh * 0.05,
    sx + sw * 0.5,
    sy + sh * 0.52,
    sw * 0.82
  );
  bg.addColorStop(0, "#5C5248");
  bg.addColorStop(0.38, "#342E28");
  bg.addColorStop(0.74, "#1C1816");
  bg.addColorStop(1, "#0C0A09");
  ctx.fillStyle = bg;
  ctx.fillRect(sx, sy, sw, sh);

  // Soft twilight horizon haze & distant Sonoran ridge silhouette (out-of-focus depth layer)
  ctx.fillStyle = "rgba(214, 200, 182, 0.08)";
  ctx.beginPath();
  ctx.ellipse(sx + sw * 0.35, sy + sh * 0.32, sw * 0.34, sh * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(18, 15, 13, 0.72)";
  ctx.beginPath();
  ctx.moveTo(sx, sy + sh * 0.78);
  ctx.quadraticCurveTo(sx + sw * 0.26, sy + sh * 0.64, sx + sw * 0.54, sy + sh * 0.74);
  ctx.quadraticCurveTo(sx + sw * 0.8, sy + sh * 0.62, sx + sw, sy + sh * 0.75);
  ctx.lineTo(sx + sw, sy + sh);
  ctx.lineTo(sx, sy + sh);
  ctx.closePath();
  ctx.fill();

  // Soft optical depth-of-field bokeh orbs (distant desert moonlit dew / pollen mist)
  const bokehs = [
    { x: 0.18, y: 0.26, r: 0.09, a: 0.11 },
    { x: 0.82, y: 0.22, r: 0.075, a: 0.09 },
    { x: 0.68, y: 0.68, r: 0.11, a: 0.07 },
    { x: 0.14, y: 0.66, r: 0.065, a: 0.08 },
  ];
  for (let i = 0; i < bokehs.length; i++) {
    const bk = bokehs[i];
    const drift = staticMode ? 0 : Math.sin(t * 0.7 + i * 1.4) * 2.5;
    const bx = sx + sw * bk.x + drift;
    const by = sy + sh * bk.y;
    const br = sh * bk.r;
    const bgOrb = ctx.createRadialGradient(bx, by, 1, bx, by, br);
    bgOrb.addColorStop(0, `rgba(244, 234, 218, ${bk.a})`);
    bgOrb.addColorStop(0.75, `rgba(214, 198, 178, ${bk.a * 0.45})`);
    bgOrb.addColorStop(1, "rgba(214, 198, 178, 0)");
    ctx.fillStyle = bgOrb;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Sculpted Foreground Saguaro / Night-Blooming Cactus Crown (Left-Center)
  const cactusX = sx + sw * 0.34;
  const cactusBaseY = sy + sh * 1.05;
  const cactusTopY = sy + sh * 0.56;
  const cactusW = Math.min(sw * 0.24, sh * 0.38);

  // Shaded ribbed saguaro column
  const stemGrad = ctx.createLinearGradient(
    cactusX - cactusW * 0.55,
    cactusTopY,
    cactusX + cactusW * 0.55,
    cactusTopY
  );
  stemGrad.addColorStop(0, "#12100E");
  stemGrad.addColorStop(0.35, "#3E3831");
  stemGrad.addColorStop(0.62, "#5F564B");
  stemGrad.addColorStop(0.88, "#29241F");
  stemGrad.addColorStop(1, "#0E0C0A");
  ctx.fillStyle = stemGrad;
  ctx.beginPath();
  ctx.moveTo(cactusX - cactusW * 0.48, cactusBaseY);
  ctx.quadraticCurveTo(
    cactusX - cactusW * 0.54,
    cactusTopY + 12,
    cactusX - cactusW * 0.32,
    cactusTopY
  );
  ctx.quadraticCurveTo(cactusX, cactusTopY - 8, cactusX + cactusW * 0.32, cactusTopY);
  ctx.quadraticCurveTo(
    cactusX + cactusW * 0.54,
    cactusTopY + 12,
    cactusX + cactusW * 0.48,
    cactusBaseY
  );
  ctx.closePath();
  ctx.fill();

  // Vertical pleated ribs & fine sunlit spine tufts along the cactus crown
  for (let rib = -2; rib <= 2; rib++) {
    const rx = cactusX + rib * (cactusW * 0.16);
    ctx.strokeStyle =
      rib === 0 || rib === 1
        ? "rgba(218, 206, 188, 0.24)"
        : "rgba(12, 10, 9, 0.48)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rx, cactusTopY + 2);
    ctx.quadraticCurveTo(rx + rib * 2.5, (cactusTopY + cactusBaseY) * 0.5, rx + rib * 4, cactusBaseY);
    ctx.stroke();

    // Delicate spine bursts along outer edges
    if (!compact && (rib === -2 || rib === 2)) {
      ctx.strokeStyle = "rgba(232, 222, 204, 0.32)";
      ctx.lineWidth = 0.7;
      for (let sp = 0; sp < 4; sp++) {
        const syPos = cactusTopY + 12 + sp * (sh * 0.1);
        const dir = rib < 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(rx + dir * 2, syPos);
        ctx.lineTo(rx + dir * 8, syPos - 3);
        ctx.moveTo(rx + dir * 2, syPos);
        ctx.lineTo(rx + dir * 7, syPos + 2);
        ctx.stroke();
      }
    }
  }

  // 3. Detailed Luminous Desert Cactus Bloom (sculpted layered petals + radiant stamen cup)
  const bloomX = cactusX + cactusW * 0.06;
  const bloomY = cactusTopY - sh * 0.03;
  const bloomScale = Math.min(sw * 0.0029, sh * 0.0052);
  const breatheBloom = staticMode ? 1 : 1 + 0.028 * Math.sin(t * 1.4);

  ctx.save();
  ctx.translate(bloomX, bloomY);
  ctx.scale(bloomScale * breatheBloom, bloomScale * breatheBloom);

  // Soft floral moonlight halo behind the open bloom
  const bloomGlow = ctx.createRadialGradient(0, -14, 6, 0, -10, 74);
  bloomGlow.addColorStop(0, "rgba(250, 244, 232, 0.34)");
  bloomGlow.addColorStop(0.55, "rgba(214, 200, 180, 0.12)");
  bloomGlow.addColorStop(1, "rgba(214, 200, 180, 0)");
  ctx.fillStyle = bloomGlow;
  ctx.beginPath();
  ctx.arc(0, -12, 74, 0, Math.PI * 2);
  ctx.fill();

  // Back sepal petals (darker sepia shading)
  const backAngles = [-1.22, -0.78, -0.25, 0.25, 0.78, 1.22];
  for (const ang of backAngles) {
    ctx.save();
    ctx.rotate(ang);
    const pg = ctx.createLinearGradient(0, 0, 0, -56);
    pg.addColorStop(0, "#3D342C");
    pg.addColorStop(0.55, "#8E8274");
    pg.addColorStop(1, "#CFC4B4");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-14, -14, -12, -44, 0, -58);
    ctx.bezierCurveTo(12, -44, 14, -14, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(28, 22, 18, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // Front sculpted luminous petals (ivory-silver chiaroscuro with midrib vein)
  const frontAngles = [-0.92, -0.45, 0, 0.45, 0.92];
  for (const ang of frontAngles) {
    ctx.save();
    ctx.rotate(ang);
    const fg = ctx.createLinearGradient(-10, -4, 10, -52);
    fg.addColorStop(0, "#6E6358");
    fg.addColorStop(0.45, "#CFC5B6");
    fg.addColorStop(0.88, "#F5EFE4");
    fg.addColorStop(1, "#FFFFFF");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-16, -12, -13, -40, 0, -52);
    ctx.bezierCurveTo(13, -40, 16, -12, 0, 6);
    ctx.closePath();
    ctx.fill();
    // Delicate translucent petal vein
    ctx.strokeStyle = "rgba(120, 108, 94, 0.35)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -46);
    ctx.stroke();
    ctx.restore();
  }

  // Radiant golden-sepia stamen crown & pollen anthers
  for (let s = -4; s <= 4; s++) {
    const a = s * 0.17;
    const len = 26 + (4 - Math.abs(s)) * 3.2;
    const tipX = Math.sin(a) * len;
    const tipY = -Math.cos(a) * len - 4;
    ctx.strokeStyle = "rgba(236, 224, 198, 0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(tipX * 0.5, tipY * 0.45, tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.ellipse(tipX, tipY, 2.3, 1.4, a, 0, Math.PI * 2);
    ctx.fill();
  }

  // Calyx shadow cup at blossom base
  ctx.fillStyle = "#241E1A";
  ctx.beginPath();
  ctx.ellipse(0, 6, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Pollinating Desert Hawkmoth / Yucca Moth Silhouette (smooth hover < 0.45 Hz)
  const hoverX = staticMode ? 0 : Math.sin(t * 1.15) * (sw * 0.035);
  const hoverY = staticMode ? 0 : Math.cos(t * 1.65) * (sh * 0.045);
  const wingGlide = staticMode ? 0.85 : 0.72 + 0.28 * Math.sin(t * 2.6); // ~0.41 Hz smooth wing glide
  const mothX = sx + sw * 0.66 + hoverX;
  const mothY = sy + sh * 0.38 + hoverY;
  const mothScale = Math.min(sw * 0.0028, sh * 0.0052);

  ctx.save();
  ctx.translate(mothX, mothY);
  ctx.rotate(-0.28 + (staticMode ? 0 : Math.sin(t * 1.1) * 0.06));
  ctx.scale(mothScale, mothScale);

  // Delicate curved proboscis reaching toward the desert cactus bloom
  ctx.strokeStyle = "rgba(240, 232, 218, 0.72)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.quadraticCurveTo(-46, 16, -68, 28);
  ctx.stroke();

  // Far Wing (behind body, darker shaded sepia silhouette)
  ctx.save();
  ctx.scale(1, 0.62 + wingGlide * 0.38);
  const farWing = ctx.createLinearGradient(0, 0, 42, -52);
  farWing.addColorStop(0, "#1C1714");
  farWing.addColorStop(0.65, "#4E453D");
  farWing.addColorStop(1, "#9E9282");
  ctx.fillStyle = farWing;
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.bezierCurveTo(6, -34, 34, -56, 52, -40);
  ctx.bezierCurveTo(46, -18, 28, -4, 4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Near Forewing & Hindwing with translucent sepia silver veins
  ctx.save();
  ctx.scale(1, 0.48 + wingGlide * 0.52);
  const nearWing = ctx.createLinearGradient(-4, 0, 56, -38);
  nearWing.addColorStop(0, "#241E1A");
  nearWing.addColorStop(0.45, "#695E52");
  nearWing.addColorStop(0.85, "#C7BCB0");
  nearWing.addColorStop(1, "#EDE5D8");
  ctx.fillStyle = nearWing;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.bezierCurveTo(10, -30, 44, -46, 60, -24);
  ctx.bezierCurveTo(50, -4, 30, 10, 6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(248, 243, 234, 0.42)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Delicate forewing eye-spot & radial wing venation
  ctx.strokeStyle = "rgba(28, 22, 18, 0.42)";
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(44, -22);
  ctx.moveTo(2, 2);
  ctx.lineTo(40, -10);
  ctx.moveTo(4, 4);
  ctx.lineTo(30, 2);
  ctx.stroke();

  // Hindwing scallop
  ctx.fillStyle = "rgba(86, 77, 68, 0.88)";
  ctx.beginPath();
  ctx.moveTo(2, 4);
  ctx.bezierCurveTo(22, 12, 34, 24, 20, 28);
  ctx.bezierCurveTo(8, 26, -2, 16, -2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Sculpted Thorax, Head, Abdomen & Feathered Antennae
  const bodyGrad = ctx.createLinearGradient(-16, -5, 22, 8);
  bodyGrad.addColorStop(0, "#D6CBB9");
  bodyGrad.addColorStop(0.45, "#595047");
  bodyGrad.addColorStop(1, "#1C1714");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(2, 3, 18, 5.5, 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-13, 0, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Feathered antennae
  ctx.strokeStyle = "#E7DEC8";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.quadraticCurveTo(-28, -14, -36, -11);
  ctx.moveTo(-15, -4);
  ctx.quadraticCurveTo(-22, -18, -30, -18);
  ctx.stroke();

  ctx.restore();

  // 5. Gently Drifting Moonlit Pollen Motes between Bloom & Moth
  for (let p = 0; p < (compact ? 6 : 11); p++) {
    const phase = p * 0.95;
    const driftX = staticMode ? 0 : Math.sin(t * 0.8 + phase) * 8;
    const driftY = staticMode ? 0 : Math.cos(t * 0.65 + phase) * 5;
    const px = sx + sw * (0.28 + ((p * 17) % 52) / 100) + driftX;
    const py = sy + sh * (0.26 + ((p * 23) % 44) / 100) + driftY;
    const alpha = 0.25 + (p % 3) * 0.16;
    ctx.fillStyle = `rgba(250, 240, 215, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, compact ? 1.1 : 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle archival field-reel stamp along bottom (non-compact mode)
  if (!compact) {
    ctx.fillStyle = "rgba(12, 10, 9, 0.72)";
    ctx.fillRect(sx + 8, sy + sh - 20, sw - 16, 14);
    ctx.fillStyle = "rgba(232, 222, 204, 0.86)";
    ctx.font = "600 9px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      lang === "es"
        ? "CARRETE 03 · FLOR DEL DESIERTO Y POLILLA · CREPÚSCULO"
        : "REEL 03 · SONORAN CACTUS BLOOM & MOTH · TWILIGHT",
      sx + sw / 2,
      sy + sh - 13
    );
  }

  // Curved glass reflection, subtle scanlines & depth-of-field edge vignette
  drawCurvedPhosphorGlassOverlay(ctx, sx, sy, sw, sh, "sepia");

  ctx.restore();
}

/**
 * 1. Upstairs Projection Porthole Window looking out over the twilight Sonoran desert sky
 * bathed in WCAG 2.3.1 safe smooth crimson booth neon (< 0.55 Hz).
 */
export const ProjectionPortholeCanvas: React.FC<{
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
    let start = 0;
    const calmMode = calmLights || prefersReducedMotion();

    const draw = (now: number) => {
      if (!start) start = now;
      const t = (now - start) / 1000;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 380;
      const cssH = canvas.clientHeight || 190;
      const tw = Math.round(cssW * dpr);
      const th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = cssW;
      const H = cssH;

      // Dark wood projection booth wall
      ctx.fillStyle = "#120c18";
      ctx.fillRect(0, 0, W, H);

      // Porthole viewport frame
      const padX = 18;
      const padY = 16;
      const vw = W - padX * 2;
      const vh = H - padY * 2;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(padX, padY, vw, vh, 12);
      ctx.clip();

      // Twilight Sonoran Desert Sky
      const sky = ctx.createLinearGradient(0, padY, 0, padY + vh);
      sky.addColorStop(0, "#080b1c");
      sky.addColorStop(0.55, "#1d1533");
      sky.addColorStop(1, "#33162a");
      ctx.fillStyle = sky;
      ctx.fillRect(padX, padY, vw, vh);

      // Gentle stars
      for (const st of PORTHOLE_STARS) {
        const a = calmMode ? 0.65 : 0.48 + 0.35 * Math.sin(t * 1.4 + st.phase);
        ctx.fillStyle = `rgba(255, 248, 232, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(padX + st.x * vw, padY + st.y * vh, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant glowing desert mesas & saguaro ridge
      ctx.fillStyle = "#160d20";
      ctx.beginPath();
      ctx.moveTo(padX, padY + vh * 0.78);
      ctx.lineTo(padX + vw * 0.16, padY + vh * 0.64);
      ctx.lineTo(padX + vw * 0.34, padY + vh * 0.64);
      ctx.lineTo(padX + vw * 0.44, padY + vh * 0.76);
      ctx.lineTo(padX + vw * 0.72, padY + vh * 0.74);
      ctx.lineTo(padX + vw * 0.84, padY + vh * 0.61);
      ctx.lineTo(padX + vw, padY + vh * 0.66);
      ctx.lineTo(padX + vw, padY + vh);
      ctx.lineTo(padX, padY + vh);
      ctx.closePath();
      ctx.fill();

      // Saguaro silhouette on left ridge
      ctx.fillStyle = "#0c0713";
      const sx = padX + vw * 0.22;
      const sy = padY + vh * 0.85;
      ctx.fillRect(sx - 3, sy - 30, 6, 30);
      ctx.fillRect(sx - 10, sy - 20, 7, 4);
      ctx.fillRect(sx - 10, sy - 28, 4, 10);
      ctx.fillRect(sx + 3, sy - 16, 7, 4);
      ctx.fillRect(sx + 6, sy - 25, 4, 11);

      // Subtle diagonal projector light beam crossing downstairs desert air
      const beamG = ctx.createLinearGradient(
        padX,
        padY + vh * 0.2,
        padX + vw,
        padY + vh * 0.82
      );
      beamG.addColorStop(0, "rgba(251, 191, 36, 0.24)");
      beamG.addColorStop(1, "rgba(251, 191, 36, 0.02)");
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(padX, padY + vh * 0.16);
      ctx.lineTo(padX + vw, padY + vh * 0.56);
      ctx.lineTo(padX + vw, padY + vh * 0.88);
      ctx.lineTo(padX, padY + vh * 0.34);
      ctx.closePath();
      ctx.fill();

      // WCAG-safe smooth crimson neon reflection (~0.48 Hz, strictly < 0.6 Hz)
      const crimsonPulse = calmMode
        ? 0.22
        : 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.48));
      const neonWash = ctx.createRadialGradient(
        padX + vw * 0.5,
        padY + vh * 0.15,
        8,
        padX + vw * 0.5,
        padY + vh * 0.5,
        vw * 0.72
      );
      neonWash.addColorStop(0, `rgba(244, 63, 94, ${crimsonPulse.toFixed(3)})`);
      neonWash.addColorStop(
        1,
        `rgba(136, 19, 55, ${(crimsonPulse * 0.2).toFixed(3)})`
      );
      ctx.fillStyle = neonWash;
      ctx.fillRect(padX, padY, vw, vh);

      ctx.restore();

      // Riveted brass porthole bezel
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(padX, padY, vw, vh, 12);
      ctx.stroke();

      ctx.fillStyle = "#fde68a";
      const rivets = [
        [padX + 8, padY + 8],
        [padX + vw - 8, padY + 8],
        [padX + 8, padY + vh - 8],
        [padX + vw - 8, padY + vh - 8],
      ];
      for (const [rx, ry] of rivets) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-rose-500/40 bg-[#120c18] shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
      <canvas
        ref={canvasRef}
        className="w-full h-[175px] sm:h-[195px] block"
        role="img"
        aria-label={
          lang === "es"
            ? "Mirilla de proyección nocturna hacia el desierto de Sonora con brillo carmesí suave"
            : "Projection booth porthole looking out over the nocturnal Sonoran desert bathed in smooth crimson neon"
        }
      />
    </div>
  );
};

/**
 * 2. Heart Chamber II Splicing-Bench Bakelite CRT Preview Monitor:
 * Richly shaded twilight desert cactus bloom & pollinating moth silhouette in lush multi-stop
 * sepia/grayscale tones with depth-of-field vignette + occasional upward-rolling 75% SMPTE
 * NTSC Color Bars & chroma shift (every ~19s or click to Adjust Tracking / Ajustar Señal).
 */
export const RubberHoseMonitorCanvas: React.FC<{
  calmLights: boolean;
  lang: QuestLang;
}> = ({ calmLights, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef<number>(0);
  const manualRollStartRef = useRef<number | null>(null);
  const [trackingPulse, setTrackingPulse] = useState<boolean>(false);

  const trackingCopy = TRACKING_COPY[lang];

  const handleAdjustTracking = () => {
    manualRollStartRef.current = elapsedRef.current;
    setTrackingPulse(true);
    window.setTimeout(() => setTrackingPulse(false), 2850);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let start = 0;
    const calmMode = calmLights || prefersReducedMotion();

    const draw = (now: number) => {
      if (!start) start = now;
      const t = (now - start) / 1000;
      elapsedRef.current = t;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 440;
      const cssH = canvas.clientHeight || 195;
      const tw = Math.round(cssW * dpr);
      const th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = cssW;
      const H = cssH;

      // Splicing bench backdrop
      const desk = ctx.createLinearGradient(0, 0, 0, H);
      desk.addColorStop(0, "#15101B");
      desk.addColorStop(1, "#0B0810");
      ctx.fillStyle = desk;
      ctx.fillRect(0, 0, W, H);

      // Detailed Retro Bakelite CRT Cabinet (with rabbit-ear antennas, rotary VHF/UHF knobs & louvers)
      const cabX = 12;
      const cabY = 20;
      const cabW = W - 24;
      const cabH = H - 28;
      const { sx, sy, sw, sh } = drawBakeliteCrtCabinet(ctx, cabX, cabY, cabW, cabH, {
        ledColor: "#FB7185",
        cabinetTint: "mahogany",
        withAntennas: true,
      });

      // Shaded Twilight Desert Cactus Bloom & Pollinating Moth Broadcast inside curved glass
      drawDesertBloomMothBroadcast(ctx, sx, sy, sw, sh, t, calmMode, lang, false);

      // Periodic (~19s) or click-triggered Upward SMPTE NTSC Color Bar V-HOLD Roll
      const rollProgress = computeVHoldRollProgress(
        t,
        19,
        manualRollStartRef.current,
        calmMode
      );
      if (rollProgress !== null) {
        drawVHoldSmpteRoll(
          ctx,
          sx,
          sy,
          sw,
          sh,
          rollProgress,
          trackingCopy.rollingStatus
        );
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, lang, trackingCopy.rollingStatus]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-amber-500/35 bg-[#120d17] shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
      <canvas
        ref={canvasRef}
        onClick={handleAdjustTracking}
        className="w-full h-[175px] sm:h-[195px] block cursor-pointer"
        role="img"
        aria-label={
          lang === "es"
            ? "Televisor CRT de baquelita mostrando flor de cactus del desierto y polilla polinizadora al crepúsculo en tonos sepia. Toca para ajustar señal V-HOLD."
            : "Vintage Bakelite CRT monitor broadcasting a richly shaded twilight desert cactus bloom and pollinating moth in sepia tones. Click to adjust V-HOLD tracking."
        }
      />

      <button
        type="button"
        onClick={handleAdjustTracking}
        aria-label={trackingCopy.trackingAria}
        className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#120B18]/90 hover:bg-[#23142E] border border-rose-400/50 text-rose-100 text-[10.5px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
      >
        <RetroCrtTvIcon size={15} accent="rose" />
        <span>
          {trackingPulse
            ? trackingCopy.rollingStatus
            : trackingCopy.adjustTracking}
        </span>
      </button>
    </div>
  );
};

/**
 * 3. Two-Door Recovery Labyrinth Backdrop ("The Drive-In Ticket Alley" / "Abandoned Speaker-Post Lot"):
 * Frosted Venetian blinds with smooth WCAG-safe alternating red & blue patrol light waves (< 0.5 Hz)
 * + detailed Bakelite Security CRT broadcasting the twilight desert cactus bloom & pollinating moth
 * with upward SMPTE NTSC V-HOLD roll on click or every ~23s. Zero dancing skeletons or stick figures!
 */
export const DetourAlleyCanvas: React.FC<{
  variant: "ALLEY" | "LOT";
  calmLights: boolean;
  lang: QuestLang;
}> = ({ variant, calmLights, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef<number>(0);
  const manualRollStartRef = useRef<number | null>(null);
  const [trackingPulse, setTrackingPulse] = useState<boolean>(false);

  const trackingCopy = TRACKING_COPY[lang];

  const handleAdjustTracking = () => {
    manualRollStartRef.current = elapsedRef.current;
    setTrackingPulse(true);
    window.setTimeout(() => setTrackingPulse(false), 2850);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let start = 0;
    const calmMode = calmLights || prefersReducedMotion();

    const draw = (now: number) => {
      if (!start) start = now;
      const t = (now - start) / 1000;
      elapsedRef.current = t;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 215;
      const tw = Math.round(cssW * dpr);
      const th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = cssW;
      const H = cssH;

      // Dark alley wall backdrop
      ctx.fillStyle = variant === "ALLEY" ? "#0b0f1d" : "#0a111f";
      ctx.fillRect(0, 0, W, H);

      // Smooth WCAG-safe red & blue alternating cruiser wave (~0.45 Hz, strictly < 0.6 Hz)
      const patrolWave = calmMode
        ? 0.5
        : 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.45);
      const redIntensity = 0.08 + patrolWave * 0.28;
      const blueIntensity = 0.08 + (1 - patrolWave) * 0.28;

      if (variant === "ALLEY") {
        // Left: Frosted Venetian blinds window swept by smooth red & blue patrol light
        const wx = 18;
        const wy = 16;
        const ww = Math.min(W * 0.54, 410);
        const wh = H - 32;

        const winGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        winGrad.addColorStop(0, `rgba(225, 29, 72, ${redIntensity.toFixed(3)})`);
        winGrad.addColorStop(0.5, "rgba(15, 23, 42, 0.92)");
        winGrad.addColorStop(1, `rgba(56, 189, 248, ${blueIntensity.toFixed(3)})`);
        ctx.fillStyle = winGrad;
        ctx.fillRect(wx, wy, ww, wh);

        // Horizontal Venetian blind slats with frosted light leakage
        const slatCount = 13;
        const slatH = wh / slatCount;
        for (let i = 0; i < slatCount; i++) {
          const sy = wy + i * slatH;
          ctx.fillStyle = "rgba(8, 12, 24, 0.78)";
          ctx.fillRect(wx, sy, ww, slatH * 0.64);
          ctx.fillStyle =
            i % 2 === 0
              ? `rgba(244, 63, 94, ${(redIntensity * 0.75).toFixed(3)})`
              : `rgba(56, 189, 248, ${(blueIntensity * 0.75).toFixed(3)})`;
          ctx.fillRect(wx, sy + slatH * 0.64, ww, slatH * 0.16);
        }

        // Subtle drifting diagonal rain streaks on frosted glass
        ctx.strokeStyle = "rgba(226, 232, 240, 0.14)";
        ctx.lineWidth = 1;
        for (let r = 0; r < 14; r++) {
          const rx = wx + ((r * 37 + (calmMode ? 0 : t * 22)) % ww);
          const ry = wy + ((r * 29 + (calmMode ? 0 : t * 48)) % wh);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 11);
          ctx.stroke();
        }

        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww, wh);

        // Right: Detailed Retro Bakelite Security CRT broadcasting twilight cactus bloom & moth
        const tvW = Math.min(W - (wx + ww) - 28, 250);
        const tvH = Math.min(H - 36, 162);
        const tvX = wx + ww + (W - (wx + ww) - tvW) / 2;
        const tvY = (H - tvH) / 2 + 8;

        const { sx, sy, sw, sh } = drawBakeliteCrtCabinet(ctx, tvX, tvY, tvW, tvH, {
          ledColor: "#FB7185",
          cabinetTint: "mahogany",
          withAntennas: true,
        });

        drawDesertBloomMothBroadcast(ctx, sx, sy, sw, sh, t, calmMode, lang, true);

        const rollProgress = computeVHoldRollProgress(
          t,
          23,
          manualRollStartRef.current,
          calmMode
        );
        if (rollProgress !== null) {
          drawVHoldSmpteRoll(
            ctx,
            sx,
            sy,
            sw,
            sh,
            rollProgress,
            trackingCopy.rollingStatus
          );
        }
      } else {
        // Abandoned Speaker-Post Lot in cool nocturnal desert fog
        const skyG = ctx.createLinearGradient(0, 0, 0, H);
        skyG.addColorStop(0, "#070b18");
        skyG.addColorStop(0.65, "#15213d");
        skyG.addColorStop(1, "#0a0f1c");
        ctx.fillStyle = skyG;
        ctx.fillRect(0, 0, W, H);

        // Distant soft red/blue patrol wash across desert mist
        const mistRed = ctx.createRadialGradient(
          W * 0.16,
          H * 0.45,
          10,
          W * 0.16,
          H * 0.45,
          W * 0.34
        );
        mistRed.addColorStop(0, `rgba(225, 29, 72, ${(redIntensity * 0.65).toFixed(3)})`);
        mistRed.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mistRed;
        ctx.fillRect(0, 0, W, H);

        const mistBlue = ctx.createRadialGradient(
          W * 0.84,
          H * 0.45,
          10,
          W * 0.84,
          H * 0.45,
          W * 0.34
        );
        mistBlue.addColorStop(0, `rgba(56, 189, 248, ${(blueIntensity * 0.65).toFixed(3)})`);
        mistBlue.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mistBlue;
        ctx.fillRect(0, 0, W, H);

        // Rows of silhouetted abandoned drive-in speaker posts
        ctx.fillStyle = "#080c17";
        ctx.fillRect(0, H * 0.72, W, H * 0.28);
        for (let p = 0; p < 7; p++) {
          const px = W * (0.12 + p * 0.125);
          const scale = 0.78 + (p % 2) * 0.18;
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 3 * scale;
          ctx.beginPath();
          ctx.moveTo(px, H * 0.86);
          ctx.lineTo(px, H * 0.86 - 58 * scale);
          ctx.stroke();

          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.roundRect(px - 8 * scale, H * 0.86 - 68 * scale, 16 * scale, 12 * scale, 3);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, lang, trackingCopy.rollingStatus, variant]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b0f1d] shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
      <canvas
        ref={canvasRef}
        onClick={variant === "ALLEY" ? handleAdjustTracking : undefined}
        className={`w-full h-[185px] sm:h-[215px] block ${
          variant === "ALLEY" ? "cursor-pointer" : ""
        }`}
        role="img"
        aria-label={
          variant === "ALLEY"
            ? lang === "es"
              ? "Callejón de taquilla con persianas venecianas iluminadas suavemente y monitor CRT de baquelita mostrando flor del desierto y polilla"
              : "Drive-in ticket alley with frosted Venetian blinds under gentle cruiser lights and a Bakelite security CRT showing a desert cactus bloom and moth"
            : lang === "es"
            ? "Estacionamiento nebuloso con postes antiguos de altavoces del autocine"
            : "Misty abandoned drive-in speaker-post lot"
        }
      />

      {variant === "ALLEY" && (
        <button
          type="button"
          onClick={handleAdjustTracking}
          aria-label={trackingCopy.trackingAria}
          className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0F1D]/90 hover:bg-[#19223B] border border-rose-400/45 text-rose-100 text-[10.5px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
        >
          <RetroCrtTvIcon size={15} accent="rose" />
          <span>
            {trackingPulse
              ? trackingCopy.rollingStatus
              : trackingCopy.adjustTracking}
          </span>
        </button>
      )}
    </div>
  );
};

/**
 * Easter Egg #1: Hey Clanker Book 3 35mm Film Canister ("Winter Acorn Tin")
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
    <circle cx="32" cy="32" r="26" fill="#27272a" stroke="#d4d4d8" strokeWidth="2.4" />
    <circle cx="32" cy="32" r="21" fill="#18181b" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 3" />
    <rect x="15" y="21" width="34" height="22" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
    <ellipse cx="24" cy="33" rx="4.5" ry="5" fill="#a16207" />
    <path d="M19.5 31C20.8 27.8 27.2 27.8 28.5 31Z" fill="#713f12" />
    <line x1="31" y1="28" x2="45" y2="28" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
    <line x1="31" y1="33" x2="43" y2="33" stroke="#b45309" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="31" y1="38" x2="40" y2="38" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/**
 * Easter Egg #2: Lab Rubber Duck wearing vintage Red-and-Blue 3D Glasses
 */
export const Duck3DGlassesSvg: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M14 41C14 34 21 31 28 31H43C48 31 53 35 53 41C53 48 46 53 35 53H26C18 53 14 48 14 41Z"
      fill="#facc15"
      stroke="#ca8a04"
      strokeWidth="2"
    />
    <circle cx="39" cy="24" r="11.5" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
    <path d="M49 23.5L58 26.5L49 29.5Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.4" />
    <rect x="29" y="19" width="21" height="9" rx="2" fill="#f8fafc" stroke="#334155" strokeWidth="1.3" />
    <rect x="31" y="21" width="7.5" height="5" rx="1" fill="#ef4444" />
    <rect x="40.5" y="21" width="7.5" height="5" rx="1" fill="#06b6d4" />
    <path d="M23 39C28 37 35 38 40 42" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/**
 * Echo the Lab-Coat Bat Cameo SVG (Abandoned Speaker-Post Lot)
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
    <path
      d="M8 29C14 20 22 21 26 28L23 41C18 37 12 37 8 41C7 36 7 32 8 29Z"
      fill="#334155"
      stroke="#94a3b8"
      strokeWidth="1.4"
    />
    <path
      d="M56 29C50 20 42 21 38 28L41 41C46 37 52 37 56 41C57 36 57 32 56 29Z"
      fill="#334155"
      stroke="#94a3b8"
      strokeWidth="1.4"
    />
    <path
      d="M23 31L27 28H37L41 31L43 52H21L23 31Z"
      fill="#f8fafc"
      stroke="#94a3b8"
      strokeWidth="1.6"
    />
    <path d="M27 28L32 36L37 28" stroke="#e11d48" strokeWidth="2" />
    <circle cx="32" cy="21" r="8.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
    <path d="M25 16L23 8L30 14Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.3" />
    <path d="M39 16L41 8L34 14Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.3" />
    <circle cx="29" cy="20.5" r="1.6" fill="#fef08a" />
    <circle cx="35" cy="20.5" r="1.6" fill="#fef08a" />
    <path d="M29 24.5Q32 26.8 35 24.5" stroke="#f8fafc" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

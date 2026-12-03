/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef, useState } from "react";
import { QuestLang } from "../../config/starlightQuestConfig";
import {
  computeVHoldRollProgress,
  drawCurvedPhosphorGlassOverlay,
  drawVHoldSmpteRoll,
  prefersReducedMotion,
  RetroCrtTvIcon,
  TRACKING_COPY,
} from "./RetroBroadcastPrimitives";

interface StarlightDriveInCanvasProps {
  calmLights: boolean;
  boothPowered: boolean;
  lang: QuestLang;
}

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
  baseAlpha: number;
}

interface CraterSpec {
  rx: number; // relative to moon radius (-1..1)
  ry: number;
  rad: number; // relative to moon radius
  depth: number; // 0..1
  hasRays?: boolean;
}

const DESERT_STARS: StarPoint[] = Array.from({ length: 68 }, (_, i) => ({
  x: ((i * 73 + 17) % 100) / 100,
  y: ((i * 41 + 11) % 62) / 100,
  r: 0.7 + ((i * 19) % 10) / 7,
  phase: i * 0.9,
  baseAlpha: 0.38 + ((i * 29) % 10) / 18,
}));

const LUNAR_CRATERS: CraterSpec[] = [
  { rx: -0.34, ry: -0.26, rad: 0.21, depth: 0.72 },
  { rx: -0.06, ry: -0.42, rad: 0.14, depth: 0.6 },
  { rx: 0.24, ry: -0.28, rad: 0.18, depth: 0.78 },
  { rx: -0.48, ry: 0.14, rad: 0.13, depth: 0.55 },
  { rx: -0.14, ry: 0.08, rad: 0.23, depth: 0.82, hasRays: true },
  { rx: 0.28, ry: 0.18, rad: 0.16, depth: 0.76 },
  { rx: -0.22, ry: 0.46, rad: 0.15, depth: 0.7, hasRays: true },
  { rx: 0.06, ry: 0.52, rad: 0.11, depth: 0.65 },
  { rx: 0.46, ry: -0.02, rad: 0.12, depth: 0.68 },
  { rx: -0.58, ry: -0.12, rad: 0.09, depth: 0.5 },
  { rx: 0.12, ry: -0.06, rad: 0.09, depth: 0.58 },
  { rx: -0.36, ry: 0.34, rad: 0.08, depth: 0.54 },
];

/**
 * Richly shaded 1902 engraved cratered Moon portrait with dramatic chiaroscuro craters,
 * drifting silver-gelatin clouds, and a vintage brass bullet rocket silhouette.
 * Zero cartoon faces or stick-figure motion; all animation strictly < 0.6 Hz.
 */
function drawEngravedLunarBroadcast(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  t: number,
  staticMode: boolean,
  lang: QuestLang
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.clip();

  // 1. Deep 1902 silver-gelatin nocturnal sky gradient
  const skyGrad = ctx.createRadialGradient(
    sx + sw * 0.44,
    sy + sh * 0.48,
    sh * 0.08,
    sx + sw * 0.48,
    sy + sh * 0.5,
    sw * 0.72
  );
  skyGrad.addColorStop(0, "#353B48");
  skyGrad.addColorStop(0.45, "#1E222B");
  skyGrad.addColorStop(1, "#0C0E14");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(sx, sy, sw, sh);

  // Faint engraved celestial starfield dots (copperplate print aesthetic)
  ctx.fillStyle = "rgba(232, 236, 244, 0.48)";
  for (let i = 0; i < 26; i++) {
    const px = sx + (((i * 67 + 19) % 94) + 3) * (sw / 100);
    const py = sy + (((i * 43 + 11) % 86) + 7) * (sh / 100);
    const pr = i % 5 === 0 ? 1.35 : 0.85;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft back cloud bank behind the Moon
  const cloudShiftBack = staticMode ? 0 : (t * 6.5) % (sw + 140);
  for (let c = 0; c < 3; c++) {
    const cx = sx + ((c * sw * 0.45 + cloudShiftBack) % (sw + 140)) - 70;
    const cy = sy + sh * (0.24 + c * 0.25);
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, sw * 0.24);
    cg.addColorStop(0, "rgba(203, 213, 225, 0.14)");
    cg.addColorStop(0.6, "rgba(148, 163, 184, 0.06)");
    cg.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, sw * 0.26, sh * 0.085, -0.05, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Engraved Cratered Moon Portrait with Dramatic Chiaroscuro Terminator
  const moonX = sx + sw * 0.46;
  const moonY = sy + sh * 0.51;
  const moonR = Math.min(sw * 0.24, sh * 0.37);

  // Subtle lunar atmospheric corona halo
  const halo = ctx.createRadialGradient(
    moonX - moonR * 0.18,
    moonY - moonR * 0.16,
    moonR * 0.72,
    moonX,
    moonY,
    moonR * 1.65
  );
  halo.addColorStop(0, "rgba(241, 245, 249, 0.24)");
  halo.addColorStop(0.55, "rgba(203, 213, 225, 0.08)");
  halo.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Clip interior of the lunar sphere for chiaroscuro, maria, craters & copperplate hatchwork
  ctx.save();
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.clip();

  // Multi-stop sculptural chiaroscuro base sphere (bright upper-left sun, deep lower-right terminator)
  const sphereGrad = ctx.createRadialGradient(
    moonX - moonR * 0.38,
    moonY - moonR * 0.34,
    moonR * 0.08,
    moonX + moonR * 0.12,
    moonY + moonR * 0.14,
    moonR * 1.18
  );
  sphereGrad.addColorStop(0, "#F8F6EE");
  sphereGrad.addColorStop(0.32, "#E3DFD2");
  sphereGrad.addColorStop(0.64, "#A7A49A");
  sphereGrad.addColorStop(0.84, "#57585D");
  sphereGrad.addColorStop(1, "#1D1F27");
  ctx.fillStyle = sphereGrad;
  ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

  // Dark lunar basaltic Maria (Mare Imbrium, Mare Serenitatis, Mare Tranquillitatis)
  const maria = [
    { x: -0.28, y: -0.22, rx: 0.36, ry: 0.28, rot: -0.3, a: 0.24 },
    { x: 0.18, y: -0.18, rx: 0.3, ry: 0.24, rot: 0.25, a: 0.28 },
    { x: 0.22, y: 0.22, rx: 0.34, ry: 0.24, rot: -0.4, a: 0.3 },
    { x: -0.35, y: 0.26, rx: 0.25, ry: 0.2, rot: 0.2, a: 0.2 },
  ];
  for (const m of maria) {
    ctx.save();
    ctx.translate(moonX + m.x * moonR, moonY + m.y * moonR);
    ctx.rotate(m.rot);
    const mg = ctx.createRadialGradient(0, 0, 2, 0, 0, m.rx * moonR);
    mg.addColorStop(0, `rgba(42, 46, 56, ${m.a})`);
    mg.addColorStop(0.75, `rgba(60, 64, 74, ${m.a * 0.65})`);
    mg.addColorStop(1, "rgba(60, 64, 74, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(0, 0, m.rx * moonR, m.ry * moonR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sculpted Chiaroscuro Craters (bright sunlit far rim, deep shadowed inner wall, ejecta rays)
  for (const c of LUNAR_CRATERS) {
    const cx = moonX + c.rx * moonR;
    const cy = moonY + c.ry * moonR;
    const cr = c.rad * moonR;

    // Subtle engraved ejecta rays on major craters (Tycho / Copernicus)
    if (c.hasRays) {
      ctx.strokeStyle = "rgba(248, 246, 238, 0.22)";
      ctx.lineWidth = 0.85;
      for (let ray = 0; ray < 7; ray++) {
        const ang = (ray / 7) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * cr * 1.05, cy + Math.sin(ang) * cr * 1.05);
        ctx.lineTo(cx + Math.cos(ang) * cr * 2.5, cy + Math.sin(ang) * cr * 2.5);
        ctx.stroke();
      }
    }

    // Outer raised sunlit rim (bottom-right rim catches upper-left sunlight; outer top-left edge catches bright highlight)
    ctx.fillStyle = `rgba(252, 250, 242, ${0.32 * c.depth})`;
    ctx.beginPath();
    ctx.ellipse(cx + cr * 0.1, cy + cr * 0.1, cr * 1.08, cr * 0.96, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Inner recessed crater bowl with directional chiaroscuro gradient
    const bowlGrad = ctx.createLinearGradient(
      cx - cr,
      cy - cr,
      cx + cr,
      cy + cr
    );
    bowlGrad.addColorStop(0, `rgba(26, 28, 36, ${0.72 * c.depth})`);
    bowlGrad.addColorStop(0.52, `rgba(88, 90, 96, ${0.42 * c.depth})`);
    bowlGrad.addColorStop(1, `rgba(240, 238, 228, ${0.38 * c.depth})`);
    ctx.fillStyle = bowlGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cr, cr * 0.88, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Crisp dark shadow crescent inside top-left rim wall
    ctx.strokeStyle = `rgba(18, 20, 28, ${0.58 * c.depth})`;
    ctx.lineWidth = Math.max(1, cr * 0.14);
    ctx.beginPath();
    ctx.arc(cx, cy, cr * 0.82, Math.PI * 0.82, Math.PI * 1.68);
    ctx.stroke();

    // Tiny central peak highlight in largest craters
    if (c.rad >= 0.18) {
      ctx.fillStyle = "rgba(248, 246, 238, 0.45)";
      ctx.beginPath();
      ctx.arc(cx + cr * 0.08, cy + cr * 0.06, Math.max(1.2, cr * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fine 1902 Copperplate Engraving Hatch Lines along the shadow terminator
  ctx.strokeStyle = "rgba(18, 20, 28, 0.24)";
  ctx.lineWidth = 0.7;
  for (let i = -8; i <= 14; i++) {
    const hx = moonX + moonR * (0.14 + i * 0.065);
    ctx.beginPath();
    ctx.arc(
      moonX - moonR * 0.45,
      moonY - moonR * 0.2,
      Math.max(4, hx - (moonX - moonR * 0.45)),
      -0.75,
      1.15
    );
    ctx.stroke();
  }

  // Deep terminator crescent shadow for dramatic theatrical contrast
  const termGrad = ctx.createRadialGradient(
    moonX - moonR * 0.52,
    moonY - moonR * 0.32,
    moonR * 0.45,
    moonX + moonR * 0.18,
    moonY + moonR * 0.16,
    moonR * 1.1
  );
  termGrad.addColorStop(0, "rgba(0,0,0,0)");
  termGrad.addColorStop(0.68, "rgba(12, 14, 22, 0.18)");
  termGrad.addColorStop(1, "rgba(8, 10, 18, 0.78)");
  ctx.fillStyle = termGrad;
  ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

  ctx.restore();

  // Fine silver-engraved rim outline around the Moon
  ctx.strokeStyle = "rgba(241, 245, 249, 0.34)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Vintage 1902 Brass Bullet Rocket Silhouette (smooth slow orbital traverse < 0.15 Hz)
  const orbitPhase = staticMode ? 0.42 : (t * 0.075) % 1;
  const rx = sx + sw * (0.12 + orbitPhase * 0.78);
  const arcLift = Math.sin(orbitPhase * Math.PI) * sh * 0.22;
  const ry = sy + sh * 0.64 - arcLift;
  const tangentAngle = -0.34 + orbitPhase * 0.48;

  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(tangentAngle);

  // Subtle silvery-brass exhaust contrail behind rocket
  const plumeGrad = ctx.createLinearGradient(-46, 0, -10, 0);
  plumeGrad.addColorStop(0, "rgba(251, 191, 36, 0)");
  plumeGrad.addColorStop(0.55, "rgba(226, 232, 240, 0.24)");
  plumeGrad.addColorStop(1, "rgba(253, 224, 71, 0.62)");
  ctx.fillStyle = plumeGrad;
  ctx.beginPath();
  ctx.moveTo(-12, -3.2);
  ctx.quadraticCurveTo(-28, -5.5, -48, 0);
  ctx.quadraticCurveTo(-28, 5.5, -12, 3.2);
  ctx.closePath();
  ctx.fill();

  // Tail brass stabilizer fins
  ctx.fillStyle = "#92400E";
  ctx.strokeStyle = "#FDE68A";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.lineTo(-19, -11.5);
  ctx.lineTo(-5, -5.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-12, 4);
  ctx.lineTo(-19, 11.5);
  ctx.lineTo(-5, 5.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Jules-Verne / Méliès riveted brass bullet capsule hull
  const hullGrad = ctx.createLinearGradient(0, -7, 0, 7);
  hullGrad.addColorStop(0, "#FEF3C7");
  hullGrad.addColorStop(0.32, "#D97706");
  hullGrad.addColorStop(0.75, "#78350F");
  hullGrad.addColorStop(1, "#3B1B08");
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.quadraticCurveTo(13, -7.2, -12, -5.8);
  ctx.lineTo(-14, 0);
  ctx.lineTo(-12, 5.8);
  ctx.quadraticCurveTo(13, 7.2, 22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#FDE68A";
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Riveted hull band & glowing brass porthole
  ctx.strokeStyle = "rgba(59, 27, 8, 0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(2, -5.6);
  ctx.lineTo(2, 5.6);
  ctx.moveTo(-6, -5.8);
  ctx.lineTo(-6, 5.8);
  ctx.stroke();

  ctx.fillStyle = "#FEF9C3";
  ctx.beginPath();
  ctx.arc(8.5, -0.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#78350F";
  ctx.lineWidth = 0.7;
  ctx.stroke();

  ctx.restore();

  // 4. Drifting Foreground Silver-Gelatin Clouds gliding smoothly across bottom of Moon
  const cloudShiftFront = staticMode ? 0 : (t * 11) % (sw + 180);
  for (let i = 0; i < 4; i++) {
    const cx =
      sx + sw + 90 - ((i * sw * 0.34 + cloudShiftFront) % (sw + 180));
    const cy = sy + sh * (0.68 + (i % 2) * 0.11);
    const rw = sw * (0.2 + (i % 3) * 0.05);
    const rh = sh * 0.075;
    const fgCloud = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw);
    fgCloud.addColorStop(0, "rgba(226, 232, 240, 0.22)");
    fgCloud.addColorStop(0.55, "rgba(148, 163, 184, 0.1)");
    fgCloud.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = fgCloud;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Archival 1902 Title Plate Subtitle Bar
  ctx.fillStyle = "rgba(8, 11, 18, 0.76)";
  ctx.fillRect(sx + 10, sy + sh - 22, sw - 20, 16);
  ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(sx + 10, sy + sh - 22, sw - 20, 16);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "600 9.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    lang === "es"
      ? "« VIAJE A LA LUNA · GRABADO LUNAR 1902 · PROYECCIÓN STARLIGHT »"
      : "« A TRIP TO THE MOON · 1902 LUNAR ENGRAVING · STARLIGHT PROJECTION »",
    sx + sw / 2,
    sy + sh - 14
  );

  // Subtle curved cinema glass / film-gate vignette & scanlines
  drawCurvedPhosphorGlassOverlay(ctx, sx, sy, sw, sh, "silver");

  ctx.restore();
}

export const StarlightDriveInCanvas: React.FC<StarlightDriveInCanvasProps> = ({
  calmLights,
  boothPowered,
  lang,
}) => {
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
    let startTime = 0;
    const reducedMotion = prefersReducedMotion();
    const calmMode = calmLights || reducedMotion;

    const render = (now: number) => {
      if (!startTime) startTime = now;
      const t = (now - startTime) / 1000;
      elapsedRef.current = t;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 860;
      const cssH = canvas.clientHeight || 300;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = cssW;
      const H = cssH;

      // 1. Nocturnal Arizona Desert Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#050712");
      sky.addColorStop(0.55, "#101633");
      sky.addColorStop(0.84, "#241d3c");
      sky.addColorStop(1, "#120d1f");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 2. Desert Starfield (gentle < 0.35 Hz twinkle)
      for (const s of DESERT_STARS) {
        const twinkle = calmMode
          ? s.baseAlpha
          : s.baseAlpha * (0.72 + 0.28 * Math.sin(t * 1.4 + s.phase));
        ctx.fillStyle = `rgba(254, 249, 231, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Distant Sonoran Mesas & Buttes
      ctx.fillStyle = "#16142c";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.78);
      ctx.lineTo(W * 0.08, H * 0.66);
      ctx.lineTo(W * 0.2, H * 0.66);
      ctx.lineTo(W * 0.26, H * 0.76);
      ctx.lineTo(W * 0.62, H * 0.76);
      ctx.lineTo(W * 0.7, H * 0.63);
      ctx.lineTo(W * 0.84, H * 0.63);
      ctx.lineTo(W * 0.91, H * 0.74);
      ctx.lineTo(W, H * 0.71);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Foreground desert ridge + Saguaro cactus silhouettes
      ctx.fillStyle = "#0b0d1b";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.82);
      ctx.quadraticCurveTo(W * 0.28, H * 0.77, W * 0.52, H * 0.82);
      ctx.quadraticCurveTo(W * 0.78, H * 0.86, W, H * 0.8);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      const drawSaguaro = (cx: number, baseY: number, scale: number) => {
        ctx.fillStyle = "#080a16";
        ctx.beginPath();
        ctx.roundRect(
          cx - 3.5 * scale,
          baseY - 46 * scale,
          7 * scale,
          46 * scale,
          3.5 * scale
        );
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(
          cx - 14 * scale,
          baseY - 32 * scale,
          11 * scale,
          5 * scale,
          2.5 * scale
        );
        ctx.roundRect(
          cx - 14 * scale,
          baseY - 44 * scale,
          5.5 * scale,
          16 * scale,
          2.5 * scale
        );
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(
          cx + 3 * scale,
          baseY - 26 * scale,
          11 * scale,
          5 * scale,
          2.5 * scale
        );
        ctx.roundRect(
          cx + 8.5 * scale,
          baseY - 39 * scale,
          5.5 * scale,
          18 * scale,
          2.5 * scale
        );
        ctx.fill();
      };
      drawSaguaro(W * 0.08, H * 0.84, 0.92);
      drawSaguaro(W * 0.16, H * 0.85, 0.65);
      drawSaguaro(W * 0.89, H * 0.84, 0.95);
      drawSaguaro(W * 0.94, H * 0.85, 0.6);

      // 4. Giant Starlight Drive-In Outdoor Cinema Tower
      const screenW = Math.min(W * 0.58, 470);
      const screenH = Math.min(H * 0.64, 196);
      const screenX = (W - screenW) / 2;
      const screenY = Math.max(18, H * 0.09);

      // Support truss legs
      ctx.strokeStyle = "#26304c";
      ctx.lineWidth = 4;
      const legPositions = [0.12, 0.26, 0.74, 0.88];
      for (const frac of legPositions) {
        const lx = screenX + screenW * frac;
        ctx.beginPath();
        ctx.moveTo(lx, screenY + screenH);
        ctx.lineTo(lx, H * 0.86);
        ctx.stroke();
      }
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(screenX + screenW * 0.12, screenY + screenH + 14);
      ctx.lineTo(screenX + screenW * 0.26, H * 0.84);
      ctx.moveTo(screenX + screenW * 0.26, screenY + screenH + 14);
      ctx.lineTo(screenX + screenW * 0.12, H * 0.84);
      ctx.moveTo(screenX + screenW * 0.74, screenY + screenH + 14);
      ctx.lineTo(screenX + screenW * 0.88, H * 0.84);
      ctx.moveTo(screenX + screenW * 0.88, screenY + screenH + 14);
      ctx.lineTo(screenX + screenW * 0.74, H * 0.84);
      ctx.stroke();

      // Projector beam cone (subtle volumetric cone)
      const beamAlpha = calmMode
        ? 0.08
        : 0.075 + 0.025 * Math.sin(t * 2.2);
      const beam = ctx.createLinearGradient(W * 0.5, H, W * 0.5, screenY);
      beam.addColorStop(0, `rgba(253, 224, 71, ${beamAlpha * 1.45})`);
      beam.addColorStop(1, `rgba(226, 232, 240, ${beamAlpha * 0.55})`);
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 10, H * 0.96);
      ctx.lineTo(screenX + 10, screenY + screenH);
      ctx.lineTo(screenX + screenW - 10, screenY + screenH);
      ctx.lineTo(W * 0.5 + 10, H * 0.96);
      ctx.closePath();
      ctx.fill();

      // Art-Deco Illuminated Marquee Crown above the Screen Tower
      ctx.fillStyle = "#1E1631";
      ctx.strokeStyle = boothPowered ? "#FBBF24" : "#926234";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(screenX + screenW * 0.26, screenY - 6);
      ctx.quadraticCurveTo(
        screenX + screenW * 0.5,
        screenY - 22,
        screenX + screenW * 0.74,
        screenY - 6
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Marquee chase bulbs (smooth < 0.4 Hz gentle glow)
      const bulbCount = 7;
      for (let b = 0; b < bulbCount; b++) {
        const u = (b + 0.5) / bulbCount;
        const bx = screenX + screenW * (0.3 + u * 0.4);
        const by = screenY - 9 - Math.sin(u * Math.PI) * 7.5;
        const glow = calmMode
          ? 0.85
          : 0.65 + 0.35 * Math.sin(t * 1.8 + b * 0.7);
        ctx.fillStyle = boothPowered
          ? `rgba(254, 240, 138, ${glow.toFixed(3)})`
          : `rgba(251, 191, 36, ${(glow * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer cinema bezel housing
      ctx.fillStyle = "#182038";
      ctx.strokeStyle = boothPowered ? "#FBBF24" : "#64748B";
      ctx.lineWidth = boothPowered ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.roundRect(screenX - 8, screenY - 8, screenW + 16, screenH + 16, 10);
      ctx.fill();
      ctx.stroke();

      // 5. Render Richly Shaded 1902 Engraved Cratered Moon Portrait Inside the Screen
      drawEngravedLunarBroadcast(
        ctx,
        screenX,
        screenY,
        screenW,
        screenH,
        t,
        calmMode,
        lang
      );

      // 6. Occasional Upward-Rolling 75% SMPTE NTSC Color Bars & Chroma Shift (every ~21s or on click)
      const rollProgress = computeVHoldRollProgress(
        t,
        21,
        manualRollStartRef.current,
        calmMode
      );
      if (rollProgress !== null) {
        drawVHoldSmpteRoll(
          ctx,
          screenX,
          screenY,
          screenW,
          screenH,
          rollProgress,
          trackingCopy.rollingStatus
        );
      }

      // 7. Three Iconic Desert Speaker Posts & Booth Lamp Glow Along the Foreground Lot
      const postColor = boothPowered ? "#FBBF24" : "#64748B";
      const posts = [0.22, 0.36, 0.64, 0.78];
      for (const pf of posts) {
        const px = W * pf;
        const py = H * 0.84;
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, H * 0.96);
        ctx.stroke();

        ctx.fillStyle = "#1E293B";
        ctx.strokeStyle = postColor;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(px - 7, py - 8, 14, 10, 3);
        ctx.fill();
        ctx.stroke();
      }

      // Warm three-engine ambient reflection across the gravel lot (smooth < 0.5 Hz)
      const breath = calmMode ? 0.22 : 0.16 + 0.08 * Math.sin(t * 2.4);
      const glowStops: [number, string][] = [
        [0.24, `rgba(225, 29, 72, ${boothPowered ? breath * 1.4 : breath * 0.45})`],
        [0.5, `rgba(245, 158, 11, ${boothPowered ? breath * 1.5 : breath * 0.45})`],
        [0.76, `rgba(14, 165, 233, ${boothPowered ? breath * 1.4 : breath * 0.45})`],
      ];
      for (const [fx, col] of glowStops) {
        const rg = ctx.createRadialGradient(
          W * fx,
          H * 0.96,
          4,
          W * fx,
          H * 0.96,
          W * 0.16
        );
        rg.addColorStop(0, col);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(W * fx - W * 0.16, H * 0.76, W * 0.32, H * 0.24);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [boothPowered, calmLights, lang, trackingCopy.rollingStatus]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-amber-400/35 bg-[#060916] shadow-[0_18px_45px_rgba(0,0,0,0.55)] group">
      <canvas
        ref={canvasRef}
        onClick={handleAdjustTracking}
        className="w-full h-[215px] sm:h-[275px] block cursor-pointer"
        role="img"
        aria-label={
          lang === "es"
            ? "Autocine Starlight en el desierto nocturno proyectando el retrato grabado de la Luna de 1902 con cohete de latón. Toca para ajustar señal V-HOLD."
            : "Starlight Drive-In theater in the desert night projecting a shaded 1902 engraved cratered Moon portrait with vintage brass rocket. Click to adjust V-HOLD tracking."
        }
      />

      {/* Clickable Bilingual V-HOLD Adjust Tracking Control */}
      <button
        type="button"
        onClick={handleAdjustTracking}
        aria-label={trackingCopy.trackingAria}
        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090E1D]/88 hover:bg-[#141D38] border border-amber-400/50 text-amber-200 text-[11px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
      >
        <RetroCrtTvIcon size={16} accent="amber" />
        <span>
          {trackingPulse
            ? trackingCopy.rollingStatus
            : trackingCopy.adjustTracking}
        </span>
      </button>
    </div>
  );
};

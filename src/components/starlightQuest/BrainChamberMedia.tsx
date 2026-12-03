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

const ROOFTOP_STARS = Array.from({ length: 46 }, (_, i) => ({
  x: ((i * 73 + 17) % 100) / 100,
  y: ((i * 41 + 9) % 58) / 100,
  r: (i % 3) * 0.45 + 0.65,
  phase: i * 0.85,
}));

/**
 * Shared realistic Night-Vision Wildlife Field-Camera Broadcast renderer:
 * Textured volcanic basalt rock formations, a detailed Sonoran desert pocket mouse,
 * and a silently gliding barn owl silhouette overhead with authentic analog field-camera
 * HUD lines (reticle, CAM-04 BASALT, IR-NV, battery bar, slow REC dot, live timecode).
 * Zero stick-figures or jumping dancers; all motion strictly smooth < 0.5 Hz.
 */
function drawNightVisionWildlifeBroadcast(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  t: number,
  staticMode: boolean,
  splicerAttuned: boolean,
  lang: QuestLang,
  compact: boolean
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.clip();

  // 1. P43 Phosphor Night-Vision IR Illuminator Backdrop
  const nvBg = ctx.createRadialGradient(
    sx + sw * 0.48,
    sy + sh * 0.54,
    sh * 0.08,
    sx + sw * 0.5,
    sy + sh * 0.52,
    sw * 0.78
  );
  nvBg.addColorStop(0, splicerAttuned ? "#1D4D3D" : "#183C31");
  nvBg.addColorStop(0.5, "#0D241E");
  nvBg.addColorStop(1, "#040E0B");
  ctx.fillStyle = nvBg;
  ctx.fillRect(sx, sy, sw, sh);

  // Subtle distant Sonoran mesa horizon under infrared starlight
  ctx.fillStyle = "#081813";
  ctx.beginPath();
  ctx.moveTo(sx, sy + sh * 0.66);
  ctx.lineTo(sx + sw * 0.2, sy + sh * 0.54);
  ctx.lineTo(sx + sw * 0.44, sy + sh * 0.58);
  ctx.lineTo(sx + sw * 0.68, sy + sh * 0.48);
  ctx.lineTo(sx + sw, sy + sh * 0.56);
  ctx.lineTo(sx + sw, sy + sh);
  ctx.lineTo(sx, sy + sh);
  ctx.closePath();
  ctx.fill();

  // Faint IR night sky stars
  ctx.fillStyle = "rgba(167, 243, 208, 0.34)";
  for (let i = 0; i < 14; i++) {
    const px = sx + (((i * 61 + 13) % 92) + 4) * (sw / 100);
    const py = sy + (((i * 29 + 7) % 42) + 6) * (sh / 100);
    ctx.fillRect(px, py, 1.2, 1.2);
  }

  // 2. Silently Gliding Barn Owl Silhouette Overhead (smooth slow glide < 0.2 Hz)
  const owlCycle = staticMode ? 0.38 : (t * 0.095) % 1;
  const owlX = sx + sw * (0.14 + owlCycle * 0.74);
  const owlY =
    sy +
    sh * 0.27 +
    (staticMode ? 0 : Math.sin(owlCycle * Math.PI * 2) * sh * 0.045);
  const wingDip = staticMode ? 0.15 : Math.sin(t * 1.9) * 0.22; // ~0.30 Hz serene wingbeat
  const owlScale = Math.min(sw * 0.0029, sh * 0.0049);

  ctx.save();
  ctx.translate(owlX, owlY);
  ctx.scale(owlScale, owlScale);

  // Faint IR rim glow around barn owl wings
  ctx.fillStyle = "#06140F";
  ctx.strokeStyle = "rgba(110, 231, 183, 0.48)";
  ctx.lineWidth = 1.2;

  // Left broad cambered barn-owl wing with primary feather tips
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.bezierCurveTo(-24, -18 + wingDip * 20, -48, -12 + wingDip * 28, -62, 2 + wingDip * 30);
  ctx.lineTo(-54, 7 + wingDip * 24);
  ctx.lineTo(-47, 10 + wingDip * 20);
  ctx.quadraticCurveTo(-24, 14 + wingDip * 8, -4, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right broad cambered barn-owl wing
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.bezierCurveTo(24, -20 + wingDip * 18, 48, -14 + wingDip * 26, 62, 0 + wingDip * 28);
  ctx.lineTo(54, 6 + wingDip * 22);
  ctx.lineTo(46, 9 + wingDip * 18);
  ctx.quadraticCurveTo(24, 13 + wingDip * 8, 4, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Barn owl torso, spread tail fan, and glowing pale heart-shaped facial disc
  ctx.beginPath();
  ctx.ellipse(0, 4, 9.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tail fan
  ctx.beginPath();
  ctx.moveTo(-5, 9);
  ctx.lineTo(-10, 20);
  ctx.lineTo(10, 20);
  ctx.lineTo(5, 9);
  ctx.closePath();
  ctx.fill();

  // Pale IR-reflective heart facial disc & dark eyes
  ctx.fillStyle = "rgba(187, 247, 208, 0.72)";
  ctx.beginPath();
  ctx.arc(0, -1.5, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#040E0B";
  ctx.beginPath();
  ctx.arc(-1.8, -1.8, 1.1, 0, Math.PI * 2);
  ctx.arc(1.8, -1.8, 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // 3. Textured Volcanic Basalt Rock Outcrop (Foreground & Midground)
  const basaltGrad = ctx.createLinearGradient(sx, sy + sh * 0.56, sx, sy + sh);
  basaltGrad.addColorStop(0, "#1C3A2F");
  basaltGrad.addColorStop(0.32, "#10241D");
  basaltGrad.addColorStop(1, "#040C09");
  ctx.fillStyle = basaltGrad;
  ctx.beginPath();
  ctx.moveTo(sx, sy + sh);
  ctx.lineTo(sx, sy + sh * 0.74);
  ctx.lineTo(sx + sw * 0.14, sy + sh * 0.66);
  ctx.lineTo(sx + sw * 0.3, sy + sh * 0.69);
  ctx.lineTo(sx + sw * 0.46, sy + sh * 0.61);
  ctx.lineTo(sx + sw * 0.64, sy + sh * 0.62);
  ctx.lineTo(sx + sw * 0.78, sy + sh * 0.71);
  ctx.lineTo(sx + sw * 0.91, sy + sh * 0.66);
  ctx.lineTo(sx + sw, sy + sh * 0.73);
  ctx.lineTo(sx + sw, sy + sh);
  ctx.closePath();
  ctx.fill();

  // Angular Volcanic Basalt Facets, Mineral Cracks & IR Rim Highlights
  const facets: [number, number, number, number, number, number, string][] = [
    [0.06, 0.88, 0.14, 0.66, 0.28, 0.84, "rgba(110, 231, 183, 0.12)"],
    [0.32, 0.94, 0.46, 0.61, 0.58, 0.88, "rgba(52, 211, 153, 0.14)"],
    [0.58, 0.88, 0.64, 0.62, 0.78, 0.86, "rgba(6, 20, 15, 0.58)"],
    [0.74, 0.96, 0.91, 0.66, 0.98, 0.9, "rgba(110, 231, 183, 0.1)"],
  ];
  for (const [x1, y1, x2, y2, x3, y3, fill] of facets) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(sx + sw * x1, sy + sh * y1);
    ctx.lineTo(sx + sw * x2, sy + sh * y2);
    ctx.lineTo(sx + sw * x3, sy + sh * y3);
    ctx.closePath();
    ctx.fill();
  }

  // Sharp basalt ridge specular rim highlight & porous lava grain speckles
  ctx.strokeStyle = "rgba(167, 243, 208, 0.34)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.14, sy + sh * 0.66);
  ctx.lineTo(sx + sw * 0.3, sy + sh * 0.69);
  ctx.lineTo(sx + sw * 0.46, sy + sh * 0.61);
  ctx.lineTo(sx + sw * 0.64, sy + sh * 0.62);
  ctx.stroke();

  ctx.fillStyle = "rgba(5, 16, 12, 0.55)";
  for (let g = 0; g < 28; g++) {
    const gx = sx + (((g * 47 + 9) % 94) + 3) * (sw / 100);
    const gy = sy + sh * (0.69 + ((g * 19) % 28) / 100);
    ctx.fillRect(gx, gy, 2.2, 1.5);
  }

  // 4. Detailed Dark-Coated Sonoran Desert Pocket Mouse Perched on the Basalt Ledge
  const mouseX = sx + sw * 0.52;
  const mouseY = sy + sh * 0.62;
  const mouseScale = Math.min(sw * 0.0031, sh * 0.0054);
  const breathe = staticMode ? 1 : 1 + 0.025 * Math.sin(t * 2.1); // ~0.33 Hz calm breathing
  const earTwitch = staticMode ? 0 : Math.sin(t * 1.4) * 0.08;

  ctx.save();
  ctx.translate(mouseX, mouseY);
  ctx.scale(mouseScale, mouseScale);

  // Soft cast shadow beneath pocket mouse on volcanic rock
  ctx.fillStyle = "rgba(2, 10, 7, 0.72)";
  ctx.beginPath();
  ctx.ellipse(-2, 4, 24, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long gracefully arched tufted tail trailing left across the dark basalt
  ctx.strokeStyle = "#183D30";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.bezierCurveTo(-36, -6, -48, 8, -66, 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(167, 243, 208, 0.38)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-17, -3);
  ctx.bezierCurveTo(-36, -7, -48, 7, -66, 1);
  ctx.stroke();
  // Tiny tufted tail tip
  ctx.fillStyle = "#2E6A54";
  ctx.beginPath();
  ctx.ellipse(-67, 1.8, 3.8, 1.8, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Rounded dark-melanic fur body (camouflaged against dark volcanic basalt, catching faint IR rim)
  const furGrad = ctx.createRadialGradient(-2, -16, 2, -2, -8, 22);
  furGrad.addColorStop(0, "#3D7E66");
  furGrad.addColorStop(0.45, "#17382C");
  furGrad.addColorStop(1, "#071611");
  ctx.fillStyle = furGrad;
  ctx.beginPath();
  ctx.ellipse(-4, -9 * breathe, 18, 11.5 * breathe, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(167, 243, 208, 0.32)";
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Hind haunch & tiny tucked paws
  ctx.fillStyle = "#102A20";
  ctx.beginPath();
  ctx.ellipse(-11, -3, 7.5, 5.5, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(167, 243, 208, 0.45)";
  ctx.beginPath();
  ctx.ellipse(9, 1.5, 3.6, 1.6, 0, 0, Math.PI * 2);
  ctx.ellipse(-10, 2.2, 4.4, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted head & snout facing right
  ctx.fillStyle = furGrad;
  ctx.beginPath();
  ctx.ellipse(14, -12, 10.5, 7.2, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(167, 243, 208, 0.34)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Rounded delicate mouse ears (with gentle subtle tilt)
  ctx.save();
  ctx.translate(9, -18);
  ctx.rotate(earTwitch);
  ctx.fillStyle = "#1D4738";
  ctx.strokeStyle = "rgba(167, 243, 208, 0.48)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, -2, 4.8, 5.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#081712";
  ctx.beginPath();
  ctx.ellipse(0.6, -1.6, 2.5, 3, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gleaming nocturnal IR eye reflection & delicate whiskers
  ctx.fillStyle = "#040C09";
  ctx.beginPath();
  ctx.arc(17.5, -13.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#D1FAE5";
  ctx.beginPath();
  ctx.arc(18.2, -13.9, 0.85, 0, Math.PI * 2);
  ctx.fill();

  // Nose tip & whiskers
  ctx.fillStyle = "#A7F3D0";
  ctx.beginPath();
  ctx.arc(24.5, -10.8, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(167, 243, 208, 0.55)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(23, -10.5);
  ctx.lineTo(32, -13);
  ctx.moveTo(23, -10);
  ctx.lineTo(33, -9.5);
  ctx.moveTo(22.5, -9.2);
  ctx.lineTo(31, -6.5);
  ctx.stroke();

  ctx.restore();

  // 5. Authentic Analog Wildlife Field-Camera HUD Overlay (Crop brackets, crosshairs, REC, timecode)
  const m = compact ? 7 : 10;
  const brk = compact ? 8 : 12;
  ctx.strokeStyle = "rgba(110, 231, 183, 0.58)";
  ctx.lineWidth = 1.2;

  // 4 Viewfinder corner L-brackets
  ctx.beginPath();
  // Top-left
  ctx.moveTo(sx + m, sy + m + brk);
  ctx.lineTo(sx + m, sy + m);
  ctx.lineTo(sx + m + brk, sy + m);
  // Top-right
  ctx.moveTo(sx + sw - m - brk, sy + m);
  ctx.lineTo(sx + sw - m, sy + m);
  ctx.lineTo(sx + sw - m, sy + m + brk);
  // Bottom-left
  ctx.moveTo(sx + m, sy + sh - m - brk);
  ctx.lineTo(sx + m, sy + sh - m);
  ctx.lineTo(sx + m + brk, sy + sh - m);
  // Bottom-right
  ctx.moveTo(sx + sw - m - brk, sy + sh - m);
  ctx.lineTo(sx + sw - m, sy + sh - m);
  ctx.lineTo(sx + sw - m, sy + sh - m - brk);
  ctx.stroke();

  // Subtle center optical reticle crosshairs
  const rcx = sx + sw * 0.5;
  const rcy = sy + sh * 0.5;
  ctx.strokeStyle = "rgba(110, 231, 183, 0.24)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(rcx - 10, rcy);
  ctx.lineTo(rcx - 4, rcy);
  ctx.moveTo(rcx + 4, rcy);
  ctx.lineTo(rcx + 10, rcy);
  ctx.moveTo(rcx, rcy - 10);
  ctx.lineTo(rcx, rcy - 4);
  ctx.moveTo(rcx, rcy + 4);
  ctx.lineTo(rcx, rcy + 10);
  ctx.stroke();

  // Top-left: Smooth slow-breathing REC indicator (< 0.45 Hz) + Camera ID
  const recAlpha = staticMode ? 0.9 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4));
  ctx.fillStyle = `rgba(248, 113, 113, ${recAlpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(sx + m + 7, sy + m + 7, 2.6, 0, Math.PI * 2);
  ctx.fill();

  const hudFontSize = compact ? 7.5 : 8.5;
  ctx.font = `700 ${hudFontSize}px monospace`;
  ctx.fillStyle = "rgba(167, 243, 208, 0.92)";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(
    compact
      ? "REC · IR-NV04"
      : lang === "es"
      ? "REC · CAM-04 BASALTO IR"
      : "REC · CAM-04 BASALT IR",
    sx + m + 13,
    sy + m + 7.5
  );

  // Top-right: Battery level & IR signal indicator
  ctx.textAlign = "right";
  ctx.fillText(
    splicerAttuned ? "104.0kHz LOCK" : "IR-850nm",
    sx + sw - m - 4,
    sy + m + 7.5
  );

  // Bottom-left: Archival wildlife field-cam live timecode
  const totalSec = Math.floor(t);
  const mm = String(14 + Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(167, 243, 208, 0.85)";
  ctx.fillText(`02:${mm}:${ss} · 18°C`, sx + m + 4, sy + sh - m - 6);

  if (!compact) {
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(110, 231, 183, 0.8)";
    ctx.fillText(
      lang === "es" ? "CAMPO SONORA" : "SONORAN FIELD",
      sx + sw - m - 4,
      sy + sh - m - 6
    );
  }

  drawCurvedPhosphorGlassOverlay(ctx, sx, sy, sw, sh, "nightvision");
  ctx.restore();
}

/**
 * 1. Panoramic Rooftop Radio Booth Window (DPR-scaled):
 * Sonoran desert sky, distant Drive-In cinema tower glow, glowing cobalt vacuum tubes
 * breathing strictly smoothly (< 0.55 Hz, WCAG 2.3.1 compliant).
 */
export const RooftopRadioWindowCanvas: React.FC<{
  calmLights: boolean;
  splicerAttuned: boolean;
  lang: QuestLang;
}> = ({ calmLights, splicerAttuned, lang }) => {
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
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 220;
      const tw = Math.round(cssW * dpr);
      const th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = cssW;
      const H = cssH;

      // Smooth 0.50 Hz cobalt vacuum-tube breath (strictly < 0.6 Hz)
      const pulse = calmMode
        ? 0.72
        : 0.56 + 0.44 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.5));

      // Night desert sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#050A1B");
      sky.addColorStop(0.55, "#0B1633");
      sky.addColorStop(1, "#132245");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Twinkling Sonoran stars
      for (const s of ROOFTOP_STARS) {
        const a = calmMode
          ? 0.72
          : 0.45 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crescent desert moon
      ctx.fillStyle = "#E0F2FE";
      ctx.beginPath();
      ctx.arc(W * 0.84, H * 0.22, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#081129";
      ctx.beginPath();
      ctx.arc(W * 0.84 + 5, H * 0.22 - 3, 12.5, 0, Math.PI * 2);
      ctx.fill();

      // Distant volcanic basalt mesas
      ctx.fillStyle = "#0C152B";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.72);
      ctx.lineTo(W * 0.14, H * 0.56);
      ctx.lineTo(W * 0.28, H * 0.56);
      ctx.lineTo(W * 0.36, H * 0.68);
      ctx.lineTo(W * 0.58, H * 0.68);
      ctx.lineTo(W * 0.68, H * 0.52);
      ctx.lineTo(W * 0.82, H * 0.52);
      ctx.lineTo(W * 0.9, H * 0.66);
      ctx.lineTo(W, H * 0.64);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Distant Starlight Drive-In cinema screen glow on the desert floor
      const screenGlow = ctx.createRadialGradient(
        W * 0.48,
        H * 0.65,
        4,
        W * 0.48,
        H * 0.65,
        74
      );
      screenGlow.addColorStop(0, "rgba(253, 224, 71, 0.32)");
      screenGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = screenGlow;
      ctx.fillRect(W * 0.34, H * 0.42, W * 0.28, H * 0.42);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(W * 0.48 - 18, H * 0.63 - 10, 36, 16);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.strokeRect(W * 0.48 - 18, H * 0.63 - 10, 36, 16);

      // Rooftop Broadcast Mast silhouette on right + slow beacon (< 0.5 Hz)
      const mastX = W * 0.77;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mastX - 10, H * 0.78);
      ctx.lineTo(mastX, H * 0.2);
      ctx.lineTo(mastX + 10, H * 0.78);
      ctx.stroke();

      const beaconAlpha = calmMode
        ? 0.82
        : 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.45));
      ctx.fillStyle = `rgba(34, 211, 238, ${beaconAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mastX, H * 0.2, 4, 0, Math.PI * 2);
      ctx.fill();

      // Smooth concentric radio rings radiating gently when attuned
      const waveCount = splicerAttuned ? 3 : 2;
      for (let i = 0; i < waveCount; i++) {
        const phase = calmMode ? (i + 1) / 3 : ((t * 0.28 + i / waveCount) % 1);
        const rad = 10 + phase * 58;
        ctx.strokeStyle = `rgba(34, 211, 238, ${((1 - phase) * 0.38).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(mastX, H * 0.2, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Window Mullions & Brass Console Sill
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(W * 0.33, 0);
      ctx.lineTo(W * 0.33, H * 0.78);
      ctx.moveTo(W * 0.66, 0);
      ctx.lineTo(W * 0.66, H * 0.78);
      ctx.stroke();

      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, H * 0.77, W, H * 0.23);
      ctx.fillStyle = "#B45309";
      ctx.fillRect(0, H * 0.77, W, 3);

      // 5 Breathing Electric Cobalt-Cyan Vacuum Tubes along the console sill
      const tubePositions = [0.14, 0.28, 0.5, 0.72, 0.86];
      for (let idx = 0; idx < tubePositions.length; idx++) {
        const tx = W * tubePositions[idx];
        const ty = H * 0.77;
        const tubeGlow = ctx.createRadialGradient(
          tx,
          ty - 20,
          2,
          tx,
          ty - 20,
          40
        );
        const intensity = splicerAttuned ? pulse * 0.72 : pulse * 0.48;
        tubeGlow.addColorStop(0, `rgba(34, 211, 238, ${intensity.toFixed(3)})`);
        tubeGlow.addColorStop(0.6, `rgba(14, 165, 233, ${(intensity * 0.35).toFixed(3)})`);
        tubeGlow.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = tubeGlow;
        ctx.beginPath();
        ctx.arc(tx, ty - 20, 40, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#78350F";
        ctx.fillRect(tx - 10, ty - 6, 20, 8);
        ctx.fillStyle = "#D97706";
        ctx.fillRect(tx - 10, ty - 6, 20, 2);

        ctx.fillStyle = "rgba(186, 230, 253, 0.16)";
        ctx.strokeStyle = "rgba(125, 211, 252, 0.62)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(tx - 8, ty - 34, 16, 28, [8, 8, 2, 2]);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = `rgba(103, 232, 249, ${(0.55 + pulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 3, ty - 10);
        ctx.lineTo(tx, ty - 26);
        ctx.lineTo(tx + 3, ty - 10);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
      ctx.font = "700 11px monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        lang === "es"
          ? "AZOTEA STARLIGHT · TUBOS COBALTO 0.50 Hz"
          : "STARLIGHT ROOFTOP · COBALT TUBES 0.50 Hz",
        14,
        H - 12
      );
      ctx.textAlign = "right";
      ctx.fillStyle = splicerAttuned ? "#34D399" : "#38BDF8";
      ctx.fillText(
        splicerAttuned
          ? lang === "es"
            ? "104.0 kHz · PORTADORA BLOQUEADA"
            : "104.0 kHz · CARRIER LOCKED"
          : lang === "es"
          ? "104.0 kHz · CALIBRANDO"
          : "104.0 kHz · TUNING",
        W - 14,
        H - 12
      );

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, lang, splicerAttuned]);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-cyan-500/35 bg-[#050A1B] shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
      <canvas
        ref={canvasRef}
        className="w-full h-[185px] sm:h-[220px] block"
        role="img"
        aria-label={
          lang === "es"
            ? "Ventana panorámica de la cabina de radio en la azotea con tubos de vacío cobalto y cielo del desierto"
            : "Panoramic rooftop radio booth window with glowing cobalt vacuum tubes overlooking the desert night"
        }
      />
    </div>
  );
};

/**
 * 2. Brain Chamber II Rack-Mounted Bakelite CRT Field Monitor (DPR-scaled):
 * Realistic night-vision wildlife field-camera broadcast showing textured volcanic basalt rock,
 * a detailed desert pocket mouse, and a gliding barn owl silhouette with authentic analog camera
 * HUD lines + clickable/periodic upward-rolling 75% SMPTE NTSC Color Bars & chroma shift.
 * ZERO stick-figure jumping dancers!
 */
export const OscilloscopeCrtCanvas: React.FC<{
  calmLights: boolean;
  splicerAttuned: boolean;
  lang: QuestLang;
}> = ({ calmLights, splicerAttuned, lang }) => {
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
      const cssW = canvas.clientWidth || 340;
      const cssH = canvas.clientHeight || 205;
      const tw = Math.round(cssW * dpr);
      const th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = cssW;
      const H = cssH;

      // Dark rack chassis background
      ctx.fillStyle = "#080D1B";
      ctx.fillRect(0, 0, W, H);

      // Detailed Retro Charcoal Bakelite CRT Field Monitor Cabinet
      const { sx, sy, sw, sh } = drawBakeliteCrtCabinet(
        ctx,
        8,
        18,
        W - 16,
        H - 24,
        {
          ledColor: splicerAttuned ? "#34D399" : "#22D3EE",
          cabinetTint: "charcoal",
          withAntennas: true,
        }
      );

      // Realistic Night-Vision Wildlife Field-Camera Broadcast (Basalt, Pocket Mouse, Barn Owl, Analog HUD)
      drawNightVisionWildlifeBroadcast(
        ctx,
        sx,
        sy,
        sw,
        sh,
        t,
        calmMode,
        splicerAttuned,
        lang,
        false
      );

      // Periodic (~24s) or click-triggered Upward 75% SMPTE NTSC Color Bars V-HOLD Roll
      const rollProgress = computeVHoldRollProgress(
        t,
        24,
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
  }, [calmLights, lang, splicerAttuned, trackingCopy.rollingStatus]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-cyan-500/40 bg-[#080D1B] shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
      <canvas
        ref={canvasRef}
        onClick={handleAdjustTracking}
        className="w-full h-[185px] sm:h-[205px] block cursor-pointer"
        role="img"
        aria-label={
          lang === "es"
            ? "Monitor CRT de cámara nocturna de vida silvestre mostrando roca basáltica volcánica, un ratón de bolsillo del desierto y un búho planeando con interfaz analógica. Toca para ajustar señal."
            : "Bakelite CRT night-vision wildlife field-camera monitor showing volcanic basalt rock, a desert pocket mouse, and a gliding barn owl silhouette with analog HUD. Click to adjust V-HOLD tracking."
        }
      />

      <button
        type="button"
        onClick={handleAdjustTracking}
        aria-label={trackingCopy.trackingAria}
        className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#05110E]/92 hover:bg-[#0B231D] border border-emerald-400/50 text-emerald-200 text-[10px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
      >
        <RetroCrtTvIcon size={14} accent="emerald" />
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
 * 3. Two-Door Transmitter-Blinds Detour Scene (DPR-scaled):
 * Smooth WCAG-safe alternating red & blue cruiser lights (< 0.5 Hz) through frosted Venetian blinds
 * + detailed Bakelite security CRT showing the night-vision wildlife field camera (basalt rock,
 * desert pocket mouse, barn owl) with clickable/periodic upward SMPTE NTSC V-HOLD roll.
 */
export const TransmitterBlindsDetourCanvas: React.FC<{
  calmLights: boolean;
  scene: "SHACK" | "FENCE";
  lang: QuestLang;
}> = ({ calmLights, scene, lang }) => {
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

      // Smooth alternating red & blue patrol light cycle (~0.45 Hz, strictly < 0.6 Hz)
      const sweep = calmMode
        ? 0.5
        : 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.45);
      const redAlpha = (0.1 + 0.28 * sweep).toFixed(3);
      const blueAlpha = (0.1 + 0.28 * (1 - sweep)).toFixed(3);

      ctx.fillStyle = "#080D1B";
      ctx.fillRect(0, 0, W, H);

      if (scene === "SHACK") {
        // Left: Frosted Venetian blinds window
        const wx = 18;
        const wy = 16;
        const ww = Math.min(W * 0.54, 410);
        const wh = H - 32;

        const winGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        winGrad.addColorStop(0, `rgba(239, 68, 68, ${redAlpha})`);
        winGrad.addColorStop(0.5, "rgba(15, 23, 42, 0.92)");
        winGrad.addColorStop(1, `rgba(56, 189, 248, ${blueAlpha})`);
        ctx.fillStyle = winGrad;
        ctx.fillRect(wx, wy, ww, wh);

        const slats = 13;
        const slatH = wh / slats;
        for (let i = 0; i < slats; i++) {
          const sy = wy + i * slatH;
          ctx.fillStyle = "rgba(8, 12, 24, 0.78)";
          ctx.fillRect(wx, sy, ww, slatH * 0.64);
          ctx.fillStyle =
            i % 2 === 0
              ? `rgba(248, 113, 113, ${(Number(redAlpha) * 0.78).toFixed(3)})`
              : `rgba(56, 189, 248, ${(Number(blueAlpha) * 0.78).toFixed(3)})`;
          ctx.fillRect(wx, sy + slatH * 0.64, ww, slatH * 0.16);
        }

        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww, wh);

        // Right: Detailed Bakelite Security CRT broadcasting Night-Vision Wildlife Field Cam
        const tvW = Math.min(W - (wx + ww) - 28, 250);
        const tvH = Math.min(H - 36, 162);
        const tvX = wx + ww + (W - (wx + ww) - tvW) / 2;
        const tvY = (H - tvH) / 2 + 8;

        const { sx, sy, sw, sh } = drawBakeliteCrtCabinet(ctx, tvX, tvY, tvW, tvH, {
          ledColor: "#22D3EE",
          cabinetTint: "charcoal",
          withAntennas: true,
        });

        drawNightVisionWildlifeBroadcast(
          ctx,
          sx,
          sy,
          sw,
          sh,
          t,
          calmMode,
          false,
          lang,
          true
        );

        const rollProgress = computeVHoldRollProgress(
          t,
          20,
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
        // Generator Fence Scene in cool misty desert twilight
        const mist = ctx.createLinearGradient(0, 0, W, H);
        mist.addColorStop(0, `rgba(239, 68, 68, ${(Number(redAlpha) * 0.55).toFixed(3)})`);
        mist.addColorStop(0.5, "#0B152A");
        mist.addColorStop(1, `rgba(56, 189, 248, ${(Number(blueAlpha) * 0.6).toFixed(3)})`);
        ctx.fillStyle = mist;
        ctx.fillRect(0, 0, W, H);

        // Chain-link perimeter diamond mesh
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        for (let x = -H; x < W + H; x += 26) {
          ctx.beginPath();
          ctx.moveTo(x, 20);
          ctx.lineTo(x + H, H);
          ctx.moveTo(x + H, 20);
          ctx.lineTo(x, H);
          ctx.stroke();
        }

        // Fence posts & transformer tower silhouette
        ctx.fillStyle = "#1E293B";
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(i * (W / 5) - 3, 16, 6, H - 16);
        }

        ctx.fillStyle = "#0F172A";
        ctx.fillRect(W * 0.65, H * 0.36, 92, H * 0.64);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.65, H * 0.36, 92, H * 0.64);

        ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
        ctx.font = "700 11px monospace";
        ctx.textAlign = "left";
        ctx.fillText(
          lang === "es"
            ? "CERCA DEL GENERADOR · PERÍMETRO DEL MÁSTIL"
            : "GENERATOR FENCE · PERIMETER MAST",
          18,
          H - 14
        );
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights, lang, scene, trackingCopy.rollingStatus]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-700/80 bg-[#080D1B] shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
      <canvas
        ref={canvasRef}
        onClick={scene === "SHACK" ? handleAdjustTracking : undefined}
        className={`w-full h-[185px] sm:h-[215px] block ${
          scene === "SHACK" ? "cursor-pointer" : ""
        }`}
        role="img"
        aria-label={
          scene === "SHACK"
            ? lang === "es"
              ? "Caseta del relé con persianas venecianas iluminadas suavemente y monitor CRT nocturno de vida silvestre mostrando roca basáltica, ratón de bolsillo y búho"
              : "Transmitter relay shack with frosted Venetian blinds under gentle cruiser lights and a Bakelite security CRT showing a night-vision basalt pocket mouse and barn owl camera"
            : lang === "es"
            ? "Cerca del generador con bruma nocturna del desierto"
            : "Generator fence silhouette in cool nocturnal desert mist"
        }
      />

      {scene === "SHACK" && (
        <button
          type="button"
          onClick={handleAdjustTracking}
          aria-label={trackingCopy.trackingAria}
          className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#05110E]/92 hover:bg-[#0B231D] border border-emerald-400/50 text-emerald-200 text-[10.5px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
        >
          <RetroCrtTvIcon size={15} accent="emerald" />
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
 * Easter Egg #1: Hey Clanker Science Bench Whiteboard SVG
 */
export const ClankerWhiteboardSvg: React.FC<{ size?: number }> = ({
  size = 46,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="6" y="10" width="52" height="38" rx="4" fill="#F8FAFC" stroke="#0EA5E9" strokeWidth="3" />
    <path d="M12 20H40M12 28H48M12 36H34" stroke="#0369A1" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="48" cy="36" r="4.5" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.5" />
    <rect x="16" y="48" width="32" height="4" rx="2" fill="#64748B" />
    <rect x="20" y="45" width="9" height="3" rx="1" fill="#0284C7" />
    <rect x="33" y="45" width="9" height="3" rx="1" fill="#F59E0B" />
  </svg>
);

/**
 * Easter Egg #2: Lab Rubber Duck wearing Vintage AM Radio Headphones SVG
 */
export const RadioHeadphoneDuckSvg: React.FC<{ size?: number }> = ({
  size = 46,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M15 44C15 36 22 33 32 33C42 33 49 36 49 44C49 50 43 54 32 54C21 54 15 50 15 44Z"
      fill="#FACC15"
      stroke="#CA8A04"
      strokeWidth="2"
    />
    <circle cx="34" cy="24" r="11" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
    <path d="M44 24L53 27L44 30Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.5" />
    <circle cx="38" cy="22" r="2" fill="#0F172A" />
    <path d="M22 23C22 13 27 9 34 9C41 9 46 13 46 23" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="18" y="19" width="6" height="11" rx="3" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.2" />
    <rect x="44" y="19" width="6" height="11" rx="3" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.2" />
    <path d="M22 42C26 39 34 39 38 43" stroke="#EAB308" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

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

const CLERESTORY_STARS = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 61 + 11) % 90 + 5) / 100,
  y: ((i * 29 + 7) % 52 + 8) / 100,
  r: 0.7 + (i % 3) * 0.45,
  phase: i * 0.9,
}));

/**
 * Shared richly shaded vintage grain-mill waterwheel, brass balance scales, and
 * lantern-lit harbor dock broadcast renderer in archival warm sepia/amber monochrome.
 * Zero stick-figures or crude box cranes; all motion strictly < 0.5 Hz.
 */
function drawMillHarborScalesBroadcast(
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

  // 1. Warm archival sepia twilight sky & harbor mist backdrop
  const skyGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
  skyGrad.addColorStop(0, "#1A1510");
  skyGrad.addColorStop(0.42, "#352A1E");
  skyGrad.addColorStop(0.66, "#4D3D2B");
  skyGrad.addColorStop(0.7, "#1F1912");
  skyGrad.addColorStop(1, "#0E0B08");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(sx, sy, sw, sh);

  const horizonY = sy + sh * 0.65;

  // Soft low moon / evening fog glow behind the harbor roofline
  const mistGlow = ctx.createRadialGradient(
    sx + sw * 0.66,
    horizonY - sh * 0.14,
    4,
    sx + sw * 0.66,
    horizonY - sh * 0.1,
    sw * 0.42
  );
  mistGlow.addColorStop(0, "rgba(253, 230, 178, 0.28)");
  mistGlow.addColorStop(0.5, "rgba(217, 176, 114, 0.1)");
  mistGlow.addColorStop(1, "rgba(26, 21, 16, 0)");
  ctx.fillStyle = mistGlow;
  ctx.fillRect(sx, sy, sw, sh * 0.72);

  // 2. Vintage Stone & Timber Grain-Mill House (Left side)
  const millRight = sx + sw * 0.34;
  const millTop = sy + sh * 0.22;
  const millGrad = ctx.createLinearGradient(sx, millTop, millRight, horizonY);
  millGrad.addColorStop(0, "#19130D");
  millGrad.addColorStop(0.65, "#2C2218");
  millGrad.addColorStop(1, "#433424");
  ctx.fillStyle = millGrad;
  ctx.beginPath();
  ctx.moveTo(sx, horizonY + 8);
  ctx.lineTo(sx, millTop + sh * 0.08);
  ctx.lineTo(sx + sw * 0.16, millTop - sh * 0.05);
  ctx.lineTo(millRight, millTop + sh * 0.12);
  ctx.lineTo(millRight, horizonY + 8);
  ctx.closePath();
  ctx.fill();

  // Warm lit mullioned millhouse window
  const winX = sx + sw * 0.08;
  const winY = millTop + sh * 0.16;
  const winW = sw * 0.08;
  const winH = sh * 0.14;
  ctx.fillStyle = "rgba(253, 224, 138, 0.62)";
  ctx.fillRect(winX, winY, winW, winH);
  ctx.strokeStyle = "#261C13";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(winX, winY, winW, winH);
  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.5, winY);
  ctx.lineTo(winX + winW * 0.5, winY + winH);
  ctx.moveTo(winX, winY + winH * 0.5);
  ctx.lineTo(winX + winW, winY + winH * 0.5);
  ctx.stroke();

  // 3. Finely Shaded Turning Overshot Wooden Grain-Mill Waterwheel (smooth < 0.2 Hz)
  const wheelCx = millRight - sw * 0.02;
  const wheelCy = horizonY - sh * 0.04;
  const wheelR = Math.min(sw * 0.15, sh * 0.24);
  const wheelAngle = staticMode ? 0.35 : t * 0.55; // ~0.09 revolutions/sec

  // Stone millrace flume pouring glistening water onto top paddles
  ctx.fillStyle = "#3A2D1F";
  ctx.fillRect(sx, wheelCy - wheelR - 4, wheelCx - sx + 4, 5);
  ctx.strokeStyle = "rgba(244, 232, 206, 0.48)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(wheelCx + 2, wheelCy - wheelR - 1);
  ctx.quadraticCurveTo(wheelCx + wheelR * 0.65, wheelCy - wheelR * 0.55, wheelCx + wheelR * 0.92, wheelCy + wheelR * 0.35);
  ctx.stroke();

  ctx.save();
  ctx.translate(wheelCx, wheelCy);
  ctx.rotate(wheelAngle);

  // Outer timber shroud & rim shadows
  ctx.strokeStyle = "#140F0A";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#A38258";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#6B5236";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // 12 Shaded wooden bucket paddles & spokes
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    if (i % 2 === 0) {
      ctx.strokeStyle = "#7D6140";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ca * wheelR, sa * wheelR);
      ctx.stroke();
    }
    ctx.strokeStyle = "#D6B78A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ca * (wheelR * 0.72), sa * (wheelR * 0.72));
    ctx.lineTo(ca * (wheelR * 1.1), sa * (wheelR * 1.1));
    ctx.stroke();
  }

  // Iron hub & brass axle pin
  ctx.fillStyle = "#292017";
  ctx.strokeStyle = "#E7CBA0";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Lantern-Lit Timber Harbor Dock & Moored Skiff (Right Midground)
  const dockLeft = sx + sw * 0.45;
  const dockY = horizonY + 2;
  ctx.fillStyle = "#18120C";
  ctx.fillRect(dockLeft, dockY, sx + sw - dockLeft, 5);
  // Timber dock pilings descending into water
  for (let p = 0; p < 5; p++) {
    const px = dockLeft + p * (sw * 0.12) + 8;
    ctx.fillStyle = "#140F0A";
    ctx.fillRect(px, dockY - 6, 4.5, sh * 0.24);
    ctx.fillStyle = "rgba(214, 182, 134, 0.26)";
    ctx.fillRect(px, dockY - 6, 1.2, sh * 0.24);
  }

  // Hanging Brass Harbor Lantern on Timber Post
  const postX = sx + sw * 0.82;
  const postTopY = sy + sh * 0.24;
  ctx.strokeStyle = "#1A130D";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(postX, dockY + 2);
  ctx.lineTo(postX, postTopY);
  ctx.lineTo(postX - 16, postTopY + 3);
  ctx.stroke();

  const lanternX = postX - 15;
  const lanternY = postTopY + 12;
  const lanternBreath = staticMode ? 0.88 : 0.78 + 0.14 * Math.sin(t * 1.8); // ~0.29 Hz warm breath
  const lGlow = ctx.createRadialGradient(
    lanternX,
    lanternY,
    2,
    lanternX,
    lanternY,
    sw * 0.18
  );
  lGlow.addColorStop(0, `rgba(255, 244, 200, ${(0.88 * lanternBreath).toFixed(3)})`);
  lGlow.addColorStop(0.32, `rgba(245, 185, 84, ${(0.34 * lanternBreath).toFixed(3)})`);
  lGlow.addColorStop(1, "rgba(245, 185, 84, 0)");
  ctx.fillStyle = lGlow;
  ctx.beginPath();
  ctx.arc(lanternX, lanternY, sw * 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Brass lantern housing
  ctx.fillStyle = "#FEF3C7";
  ctx.strokeStyle = "#451A03";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(lanternX - 3.5, lanternY - 5, 7, 10, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#78350F";
  ctx.fillRect(lanternX - 5, lanternY - 6.5, 10, 2.2);
  ctx.fillRect(lanternX - 4.5, lanternY + 4.5, 9, 2);

  // Shimmering Harbor Water Reflections & Millrace Ripples
  const waterGrad = ctx.createLinearGradient(sx, horizonY + 5, sx, sy + sh);
  waterGrad.addColorStop(0, "#19140E");
  waterGrad.addColorStop(1, "#090705");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(sx, horizonY + 5, sw, sy + sh - (horizonY + 5));

  for (let r = 0; r < 8; r++) {
    const ry = horizonY + 9 + r * ((sy + sh - horizonY - 14) / 8);
    const waveOffset = staticMode ? 0 : Math.sin(t * 1.5 + r * 0.9) * 3;
    const rw = Math.max(8, (sw * 0.14) - r * 2.2);
    ctx.fillStyle = `rgba(251, 214, 134, ${(0.32 - r * 0.032).toFixed(3)})`;
    ctx.fillRect(lanternX - rw * 0.5 + waveOffset, ry, rw, 1.6);

    // Millrace whitewater shimmer under wheel
    const foamW = Math.max(10, sw * 0.12 - r * 1.4);
    ctx.fillStyle = `rgba(232, 222, 200, ${(0.24 - r * 0.024).toFixed(3)})`;
    ctx.fillRect(wheelCx - foamW * 0.4 - waveOffset, ry, foamW, 1.4);
  }

  // 5. Shaded Brass Balance Scales Silhouette in Foreground Center-Right
  const scaleX = sx + sw * 0.58;
  const scaleBaseY = sy + sh * (compact ? 0.92 : 0.87);
  const scaleH = sh * (compact ? 0.46 : 0.5);
  const beamW = Math.min(sw * 0.28, sh * 0.46);
  const tilt = staticMode ? 0 : Math.sin(t * 1.35) * 0.075; // smooth ~0.21 Hz equilibrium rock

  ctx.save();
  ctx.translate(scaleX, scaleBaseY);

  // Sculpted brass pedestal base & fluted column
  const brassGrad = ctx.createLinearGradient(-16, -scaleH, 16, 0);
  brassGrad.addColorStop(0, "#FDE68A");
  brassGrad.addColorStop(0.45, "#B47425");
  brassGrad.addColorStop(1, "#3B220B");
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.moveTo(-beamW * 0.34, 0);
  ctx.lineTo(beamW * 0.34, 0);
  ctx.lineTo(beamW * 0.2, -7);
  ctx.lineTo(-beamW * 0.2, -7);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-3, -scaleH, 6, scaleH - 6);

  // Fulcrum crown & tilting balance beam
  ctx.translate(0, -scaleH);
  ctx.rotate(tilt);

  ctx.strokeStyle = "#FDE68A";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-beamW * 0.5, 0);
  ctx.lineTo(beamW * 0.5, 0);
  ctx.stroke();

  // Center pointer needle
  ctx.fillStyle = "#FEF3C7";
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(-3, 2);
  ctx.lineTo(3, 2);
  ctx.closePath();
  ctx.fill();

  // Left & Right hanging chains + shaded brass weighing pans (counter-rotated vertical)
  const drawPan = (px: number) => {
    ctx.save();
    ctx.translate(px, 0);
    ctx.rotate(-tilt);
    const chainLen = scaleH * 0.46;
    const panW = beamW * 0.32;
    ctx.strokeStyle = "rgba(253, 230, 138, 0.78)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-panW * 0.48, chainLen);
    ctx.moveTo(0, 0);
    ctx.lineTo(panW * 0.48, chainLen);
    ctx.stroke();

    ctx.fillStyle = "#B47425";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-panW * 0.55, chainLen);
    ctx.quadraticCurveTo(0, chainLen + 9, panW * 0.55, chainLen);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawPan(-beamW * 0.5);
  drawPan(beamW * 0.5);

  ctx.restore();

  // Subtle archival broadcast strip along bottom (non-compact mode)
  if (!compact) {
    ctx.fillStyle = "rgba(12, 9, 6, 0.74)";
    ctx.fillRect(sx + 8, sy + sh - 20, sw - 16, 14);
    ctx.fillStyle = "rgba(253, 230, 178, 0.88)";
    ctx.font = "600 9px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      lang === "es"
        ? "MOLINO DE GRANO · BALANZA DE LATÓN · MUELLE CON FAROL"
        : "GRAIN-MILL WATERWHEEL · BRASS BALANCE SCALES · HARBOR DOCK",
      sx + sw / 2,
      sy + sh - 13
    );
  }

  drawCurvedPhosphorGlassOverlay(ctx, sx, sy, sw, sh, "amber");
  ctx.restore();
}

/**
 * 1. Brass-Caged Edison Filaments & Sonoran Clerestory Window Canvas
 * Smooth WCAG-safe filament breath (< 0.55 Hz).
 */
export const ClerestoryEdisonCanvas: React.FC<{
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
      const cssW = canvas.clientWidth || 420;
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

      // Dark timber & weathered iron workshop wall
      ctx.fillStyle = "#120e0b";
      ctx.fillRect(0, 0, W, H);

      // Horizontal Clerestory Window Frame
      const wx = 18;
      const wy = 16;
      const ww = W - 36;
      const wh = H * 0.52;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, 8);
      ctx.clip();

      const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
      sky.addColorStop(0, "#070b1a");
      sky.addColorStop(0.7, "#161d36");
      sky.addColorStop(1, "#2a1f28");
      ctx.fillStyle = sky;
      ctx.fillRect(wx, wy, ww, wh);

      for (const s of CLERESTORY_STARS) {
        const a = calmMode ? 0.65 : 0.46 + 0.38 * Math.sin(t * 1.4 + s.phase);
        ctx.fillStyle = `rgba(254, 243, 199, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(wx + s.x * ww, wy + s.y * wh, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#0e101c";
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh);
      ctx.lineTo(wx, wy + wh * 0.72);
      ctx.lineTo(wx + ww * 0.22, wy + wh * 0.58);
      ctx.lineTo(wx + ww * 0.44, wy + wh * 0.74);
      ctx.lineTo(wx + ww * 0.75, wy + wh * 0.6);
      ctx.lineTo(wx + ww, wy + wh * 0.7);
      ctx.lineTo(wx + ww, wy + wh);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#443426";
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i++) {
        const mx = wx + (ww * i) / 4;
        ctx.beginPath();
        ctx.moveTo(mx, wy);
        ctx.lineTo(mx, wy + wh);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = "#85582d";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, 8);
      ctx.stroke();

      // Three Hanging Brass-Caged Edison Filament Bulbs (smooth ~0.48 Hz, strictly < 0.6 Hz)
      const pulse = calmMode
        ? 0.78
        : 0.58 + 0.36 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.48));
      const bulbXs = [W * 0.24, W * 0.5, W * 0.76];

      for (let idx = 0; idx < bulbXs.length; idx++) {
        const bx = bulbXs[idx];
        const cordEnd = H * (idx === 1 ? 0.58 : 0.52);

        ctx.strokeStyle = "#524234";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx, cordEnd);
        ctx.stroke();

        const halo = ctx.createRadialGradient(
          bx,
          cordEnd + 22,
          4,
          bx,
          cordEnd + 22,
          76
        );
        halo.addColorStop(0, `rgba(251, 191, 36, ${(pulse * 0.55).toFixed(3)})`);
        halo.addColorStop(0.5, `rgba(217, 119, 6, ${(pulse * 0.2).toFixed(3)})`);
        halo.addColorStop(1, "rgba(217, 119, 6, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(bx, cordEnd + 22, 76, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#b45309";
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx - 7, cordEnd, 14, 10, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = `rgba(254, 240, 138, ${(0.35 + pulse * 0.5).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(bx, cordEnd + 24, 11, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 251, 235, ${(0.75 + pulse * 0.25).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 3, cordEnd + 11);
        ctx.lineTo(bx - 2, cordEnd + 28);
        ctx.lineTo(bx + 2, cordEnd + 28);
        ctx.lineTo(bx + 3, cordEnd + 11);
        ctx.stroke();

        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(bx, cordEnd + 24, 15, 19, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx - 15, cordEnd + 24);
        ctx.lineTo(bx + 15, cordEnd + 24);
        ctx.moveTo(bx, cordEnd + 8);
        ctx.lineTo(bx, cordEnd + 43);
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmLights]);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-amber-500/40 bg-[#120e0b] shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
      <canvas
        ref={canvasRef}
        className="w-full h-[175px] sm:h-[195px] block"
        role="img"
        aria-label={
          lang === "es"
            ? "Bombillas Edison en jaulas de latón con pulso suave bajo una ventana nocturna del desierto"
            : "Brass-caged Edison filament lamps glowing smoothly beneath a starry Sonoran clerestory window"
        }
      />
    </div>
  );
};

/**
 * 2. Hand Chamber II Workbench Bakelite CRT Television:
 * Finely shaded vintage grain-mill waterwheel, brass balance scales, and lantern-lit harbor dock
 * inside a sculpted Bakelite CRT cabinet + upward-rolling 75% SMPTE NTSC Color Bars & chroma shift
 * (every ~22s or click to Adjust Tracking / Ajustar Señal).
 */
export const CargoCraneCrtCanvas: React.FC<{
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
      const cssW = canvas.clientWidth || 420;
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

      // Dark workshop bench backdrop
      const desk = ctx.createLinearGradient(0, 0, 0, H);
      desk.addColorStop(0, "#1A140F");
      desk.addColorStop(1, "#0D0A07");
      ctx.fillStyle = desk;
      ctx.fillRect(0, 0, W, H);

      // Detailed Retro Bakelite CRT Television Cabinet
      const { sx, sy, sw, sh } = drawBakeliteCrtCabinet(
        ctx,
        12,
        20,
        W - 24,
        H - 28,
        {
          ledColor: "#FBBF24",
          cabinetTint: "bronze",
          withAntennas: true,
        }
      );

      // Shaded Vintage Grain-Mill Waterwheel, Brass Balance Scales & Lantern Harbor Dock
      drawMillHarborScalesBroadcast(ctx, sx, sy, sw, sh, t, calmMode, lang, false);

      // Periodic (~22s) or click-triggered Upward SMPTE NTSC V-HOLD Roll
      const rollProgress = computeVHoldRollProgress(
        t,
        22,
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
    <div className="relative w-full overflow-hidden rounded-2xl border border-amber-500/35 bg-[#17120e] shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
      <canvas
        ref={canvasRef}
        onClick={handleAdjustTracking}
        className="w-full h-[175px] sm:h-[195px] block cursor-pointer"
        role="img"
        aria-label={
          lang === "es"
            ? "Televisor CRT de baquelita transmitiendo molino de agua de grano, balanza de latón y muelle portuario iluminado con farol. Toca para ajustar señal."
            : "Vintage Bakelite CRT monitor broadcasting a shaded grain-mill waterwheel, brass balance scales, and lantern-lit harbor dock. Click to adjust V-HOLD tracking."
        }
      />

      <button
        type="button"
        onClick={handleAdjustTracking}
        aria-label={trackingCopy.trackingAria}
        className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16100B]/90 hover:bg-[#291D13] border border-amber-400/50 text-amber-200 text-[10.5px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
      >
        <RetroCrtTvIcon size={15} accent="amber" />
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
 * 3. Two-Door Labyrinth Recovery Scene ("Highway Scales Back-Office" & "Popcorn Kettle Annex"):
 * Frosted Venetian blinds with smooth WCAG-safe alternating red & blue patrol light waves (< 0.5 Hz)
 * + detailed Bakelite security CRT broadcasting the vintage grain-mill waterwheel, brass balance
 * scales, and lantern-lit harbor dock with clickable/periodic upward SMPTE NTSC V-HOLD roll.
 */
export const HighwayScalesDetourCanvas: React.FC<{
  variant: "OFFICE" | "ANNEX";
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

      ctx.fillStyle = variant === "OFFICE" ? "#0d101b" : "#15120e";
      ctx.fillRect(0, 0, W, H);

      // Smooth WCAG-safe alternating red & blue cruiser light wave (~0.44 Hz, strictly < 0.6 Hz)
      const wave = calmMode ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.44);
      const redGlow = 0.08 + wave * 0.28;
      const blueGlow = 0.08 + (1 - wave) * 0.28;

      if (variant === "OFFICE") {
        // Left: Frosted Venetian blinds window swept by alternating red/blue cruiser lights
        const wx = 18;
        const wy = 16;
        const ww = Math.min(W * 0.54, 410);
        const wh = H - 32;

        const winGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        winGrad.addColorStop(0, `rgba(225, 29, 72, ${redGlow.toFixed(3)})`);
        winGrad.addColorStop(0.5, "rgba(15, 23, 42, 0.92)");
        winGrad.addColorStop(1, `rgba(56, 189, 248, ${blueGlow.toFixed(3)})`);
        ctx.fillStyle = winGrad;
        ctx.fillRect(wx, wy, ww, wh);

        const slats = 13;
        const slatH = wh / slats;
        for (let i = 0; i < slats; i++) {
          const sy = wy + i * slatH;
          ctx.fillStyle = "rgba(8, 12, 22, 0.78)";
          ctx.fillRect(wx, sy, ww, slatH * 0.64);
          ctx.fillStyle =
            i % 2 === 0
              ? `rgba(244, 63, 94, ${(redGlow * 0.75).toFixed(3)})`
              : `rgba(56, 189, 248, ${(blueGlow * 0.75).toFixed(3)})`;
          ctx.fillRect(wx, sy + slatH * 0.64, ww, slatH * 0.16);
        }

        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww, wh);

        // Right: Detailed Retro Bakelite Security CRT broadcasting grain-mill, brass scales & harbor dock
        const tvW = Math.min(W - (wx + ww) - 28, 250);
        const tvH = Math.min(H - 36, 162);
        const tvX = wx + ww + (W - (wx + ww) - tvW) / 2;
        const tvY = (H - tvH) / 2 + 8;

        const { sx, sy, sw, sh } = drawBakeliteCrtCabinet(ctx, tvX, tvY, tvW, tvH, {
          ledColor: "#FBBF24",
          cabinetTint: "bronze",
          withAntennas: true,
        });

        drawMillHarborScalesBroadcast(ctx, sx, sy, sw, sh, t, calmMode, lang, true);

        const rollProgress = computeVHoldRollProgress(
          t,
          25,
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
        // Popcorn Kettle Annex warm copper glow & distant desert patrol mist
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "#120e0a");
        bg.addColorStop(0.6, "#1f1710");
        bg.addColorStop(1, "#0d0a08");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Copper popcorn kettle silhouette in center
        const kx = W * 0.5;
        const ky = H * 0.64;
        const warmGlow = ctx.createRadialGradient(kx, ky, 6, kx, ky, 120);
        warmGlow.addColorStop(0, "rgba(245, 158, 11, 0.25)");
        warmGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = warmGlow;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(kx - 28, 0);
        ctx.lineTo(kx - 28, ky - 26);
        ctx.moveTo(kx + 28, 0);
        ctx.lineTo(kx + 28, ky - 26);
        ctx.stroke();

        ctx.fillStyle = "#b45309";
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(kx - 42, ky - 24);
        ctx.lineTo(kx + 42, ky - 24);
        ctx.lineTo(kx + 30, ky + 18);
        ctx.lineTo(kx - 30, ky + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gentle steam curls rising smoothly (< 0.4 Hz)
        ctx.strokeStyle = "rgba(254, 243, 199, 0.24)";
        ctx.lineWidth = 2;
        for (let s = -1; s <= 1; s++) {
          const sx = kx + s * 18;
          const sway = calmMode ? 0 : Math.sin(t * 1.4 + s) * 6;
          ctx.beginPath();
          ctx.moveTo(sx, ky - 30);
          ctx.quadraticCurveTo(sx + sway, ky - 56, sx - sway * 0.5, ky - 82);
          ctx.stroke();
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
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0d101b] shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
      <canvas
        ref={canvasRef}
        onClick={variant === "OFFICE" ? handleAdjustTracking : undefined}
        className={`w-full h-[185px] sm:h-[215px] block ${
          variant === "OFFICE" ? "cursor-pointer" : ""
        }`}
        role="img"
        aria-label={
          variant === "OFFICE"
            ? lang === "es"
              ? "Oficina de básculas con persianas iluminadas suavemente y televisor CRT de baquelita mostrando molino de agua, balanza de latón y muelle con farol"
              : "Highway scales back-office with smooth cruiser lights through frosted Venetian blinds and a Bakelite security CRT showing a grain-mill waterwheel, brass scales, and lantern harbor dock"
            : lang === "es"
            ? "Anexo con caldera de cobre de palomitas y vapor suave"
            : "Popcorn kettle annex with warm copper kettle and gentle rising steam"
        }
      />

      {variant === "OFFICE" && (
        <button
          type="button"
          onClick={handleAdjustTracking}
          aria-label={trackingCopy.trackingAria}
          className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D101B]/90 hover:bg-[#1E2438] border border-amber-400/45 text-amber-200 text-[10.5px] font-bold shadow-md backdrop-blur-sm transition-colors cursor-pointer"
        >
          <RetroCrtTvIcon size={15} accent="amber" />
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
 * Easter Egg #1: The Gilded Ledger Brass Merchant's Strongbox SVG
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
    <rect x="8" y="20" width="48" height="32" rx="5" fill="#78350f" stroke="#fbbf24" strokeWidth="2.2" />
    <path d="M10 24C10 15 17 11 32 11C47 11 54 15 54 24H10Z" fill="#92400e" stroke="#fde68a" strokeWidth="2" />
    <line x1="20" y1="13" x2="20" y2="51" stroke="#f59e0b" strokeWidth="3" />
    <line x1="44" y1="13" x2="44" y2="51" stroke="#f59e0b" strokeWidth="3" />
    <rect x="26" y="25" width="12" height="14" rx="2" fill="#fbbf24" stroke="#451a03" strokeWidth="1.5" />
    <circle cx="32" cy="31" r="2.2" fill="#451a03" />
    <rect x="31" y="32" width="2" height="4.5" fill="#451a03" />
  </svg>
);

/**
 * Easter Egg #2: Hey Clanker Squirrel Winter Math Chalkboard SVG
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
    <rect x="7" y="12" width="50" height="38" rx="4" fill="#14532d" stroke="#b45309" strokeWidth="3.2" />
    <line x1="15" y1="22" x2="44" y2="22" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
    <line x1="15" y1="30" x2="49" y2="30" stroke="#bbf7d0" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="15" y1="38" x2="36" y2="38" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
    <rect x="39" y="45" width="12" height="3" rx="1" fill="#f8fafc" />
  </svg>
);

/**
 * Chef-Hat Rubber Duck Cameo SVG (Popcorn Kettle Annex)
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
    <path
      d="M27 16C24 12 27 6 33 7C36 4 42 5 44 9C49 9 51 14 47 18V22H29V18L27 16Z"
      fill="#f8fafc"
      stroke="#94a3b8"
      strokeWidth="1.6"
    />
    <rect x="29" y="19" width="18" height="4" rx="1" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
    <path
      d="M14 44C14 37 21 34 28 34H43C48 34 53 38 53 44C53 51 46 56 35 56H26C18 56 14 51 14 44Z"
      fill="#facc15"
      stroke="#ca8a04"
      strokeWidth="2"
    />
    <circle cx="38" cy="29" r="10.5" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
    <path d="M47 28L56 31L47 34Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.4" />
    <circle cx="40.5" cy="27" r="1.8" fill="#0f172a" />
    <path d="M23 43C28 41 35 42 40 46" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

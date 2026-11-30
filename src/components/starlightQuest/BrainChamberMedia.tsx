/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";
import { QuestLang } from "../../config/starlightQuestConfig";

/* ========================================================================= */
/* 1. ROOFTOP RADIO BOOTH WINDOW & 0.65 Hz COBALT VACUUM-TUBE CANVAS        */
/* ========================================================================= */

interface RooftopWindowProps {
  calmLights: boolean;
  splicerAttuned: boolean;
  lang: QuestLang;
}

interface DesertStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export const RooftopRadioWindowCanvas: React.FC<RooftopWindowProps> = ({
  calmLights,
  splicerAttuned,
  lang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 720;
    const H = 228;
    const stars: DesertStar[] = Array.from({ length: 62 }, (_, i) => ({
      x: ((i * 97 + 23) % (W - 24)) + 12,
      y: ((i * 53 + 17) % 128) + 10,
      r: (i % 3 === 0 ? 1.7 : 1.05),
      phase: i * 0.71,
      speed: 0.55 + (i % 5) * 0.16,
    }));

    let meteor: ShootingStar | null = null;
    let nextMeteorAt = 2.6;
    let rafId = 0;
    const startTs = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = calmLights ? 0 : (now - startTs) / 1000;

      // 0.65 Hz smooth cobalt-cyan breathing wave (strictly < 3 Hz WCAG safe)
      const tubeBreath = calmLights
        ? 0.72
        : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * 0.65));

      ctx.clearRect(0, 0, W, H);

      // Panoramic Sonoran night sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#040818");
      sky.addColorStop(0.55, "#0B1734");
      sky.addColorStop(1, "#13213E");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Electric cobalt-cyan vacuum-tube halo from console below
      const tubeGlow = ctx.createRadialGradient(
        W * 0.5,
        H * 0.96,
        18,
        W * 0.5,
        H * 0.9,
        W * 0.58
      );
      tubeGlow.addColorStop(
        0,
        splicerAttuned
          ? `rgba(34, 211, 238, ${0.38 * tubeBreath})`
          : `rgba(56, 189, 248, ${0.28 * tubeBreath})`
      );
      tubeGlow.addColorStop(
        0.55,
        `rgba(37, 99, 235, ${0.14 * tubeBreath})`
      );
      tubeGlow.addColorStop(1, "rgba(4, 8, 24, 0)");
      ctx.fillStyle = tubeGlow;
      ctx.fillRect(0, 0, W, H);

      // Twinkling desert stars
      for (const s of stars) {
        const tw = calmLights
          ? 0.85
          : 0.48 + 0.52 * Math.sin(elapsed * s.speed + s.phase);
        ctx.fillStyle = `rgba(224, 242, 254, ${0.32 + 0.62 * tw})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodic shooting star
      if (!calmLights) {
        if (!meteor && elapsed >= nextMeteorAt) {
          meteor = {
            x: 110 + Math.random() * 440,
            y: 18 + Math.random() * 48,
            vx: 220 + Math.random() * 110,
            vy: 60 + Math.random() * 45,
            life: 0,
            maxLife: 0.72,
          };
          nextMeteorAt = elapsed + 5.0 + Math.random() * 4.5;
        }
        if (meteor) {
          meteor.life += 1 / 60;
          const p = meteor.life / meteor.maxLife;
          const mx = meteor.x + meteor.vx * meteor.life;
          const my = meteor.y + meteor.vy * meteor.life;
          const alpha = Math.max(0, Math.sin(p * Math.PI));
          const grad = ctx.createLinearGradient(
            mx,
            my,
            mx - meteor.vx * 0.22,
            my - meteor.vy * 0.22
          );
          grad.addColorStop(0, `rgba(165, 243, 252, ${alpha})`);
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx - meteor.vx * 0.22, my - meteor.vy * 0.22);
          ctx.stroke();
          if (meteor.life >= meteor.maxLife) {
            meteor = null;
          }
        }
      }

      // Distant volcanic basalt mesas & drive-in screen silhouette below the rooftop
      ctx.fillStyle = "#081022";
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 152);
      ctx.lineTo(86, 134);
      ctx.lineTo(150, 146);
      ctx.lineTo(245, 136);
      ctx.lineTo(315, 150);
      ctx.lineTo(430, 140);
      ctx.lineTo(540, 128);
      ctx.lineTo(635, 144);
      ctx.lineTo(W, 138);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Drive-In outdoor screen silhouette on left-center horizon
      ctx.fillStyle = "#0D1A34";
      ctx.fillRect(108, 114, 92, 46);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(108, 114, 92, 46);
      // Faint moonlight cinema screen glow
      ctx.fillStyle = `rgba(186, 230, 253, ${0.14 + 0.08 * tubeBreath})`;
      ctx.fillRect(114, 120, 80, 34);

      // Silhouetted saguaro cactus on right ridge
      ctx.strokeStyle = "#050915";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(604, 166);
      ctx.lineTo(604, 118);
      ctx.moveTo(604, 142);
      ctx.lineTo(593, 142);
      ctx.lineTo(593, 127);
      ctx.moveTo(604, 136);
      ctx.lineTo(615, 136);
      ctx.lineTo(615, 123);
      ctx.stroke();

      // Rooftop radio mast lattice silhouette on right
      ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(652, 162);
      ctx.lineTo(668, 42);
      ctx.lineTo(684, 162);
      ctx.moveTo(656, 130);
      ctx.lineTo(680, 130);
      ctx.moveTo(660, 96);
      ctx.lineTo(676, 96);
      ctx.moveTo(664, 68);
      ctx.lineTo(672, 68);
      ctx.stroke();

      // Gentle 0.65 Hz cobalt beacon atop radio mast (no strobe)
      ctx.fillStyle = `rgba(34, 211, 238, ${0.42 + 0.52 * tubeBreath})`;
      ctx.beginPath();
      ctx.arc(668, 40, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Console ledge + 5 glowing vacuum tubes + brass frequency dials
      ctx.fillStyle = "#0C1326";
      ctx.fillRect(0, 164, W, H - 164);
      ctx.fillStyle = "#B45309";
      ctx.fillRect(0, 162, W, 3);

      // 5 Glass Vacuum Tubes glowing in electric cobalt-cyan (0.65 Hz)
      const tubeXs = [86, 146, 206, 514, 574];
      for (const tx of tubeXs) {
        // Glass dome
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(tx - 11, 174, 22, 34, [10, 10, 3, 3]);
        ctx.fill();
        ctx.stroke();

        // Inner cobalt filament glow
        const fGrad = ctx.createRadialGradient(tx, 191, 1, tx, 191, 14);
        fGrad.addColorStop(0, `rgba(165, 243, 252, ${0.65 + 0.35 * tubeBreath})`);
        fGrad.addColorStop(0.55, `rgba(14, 165, 233, ${0.45 * tubeBreath})`);
        fGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(tx, 191, 14, 0, Math.PI * 2);
        ctx.fill();

        // Brass socket collar
        ctx.fillStyle = "#D97706";
        ctx.fillRect(tx - 13, 206, 26, 6);
      }

      // Center Brass AM Frequency Dial Window
      ctx.fillStyle = "#081427";
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(262, 174, 196, 40, 8);
      ctx.fill();
      ctx.stroke();

      // Tick marks along frequency scale
      ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 16; i++) {
        const x = 276 + i * 10.5;
        const tall = i % 4 === 0;
        ctx.beginPath();
        ctx.moveTo(x, 182);
        ctx.lineTo(x, tall ? 196 : 190);
        ctx.stroke();
      }

      // Frequency needle (locks cleanly at center when attuned)
      const needleX = splicerAttuned
        ? 360
        : 360 + Math.sin(elapsed * 0.8) * 34;
      ctx.strokeStyle = splicerAttuned ? "#22D3EE" : "#FBBF24";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(needleX, 177);
      ctx.lineTo(needleX, 209);
      ctx.stroke();

      ctx.fillStyle = splicerAttuned ? "#67E8F9" : "#FDE68A";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        splicerAttuned
          ? lang === "es"
            ? "104.0 kHz · BLOQUEADA"
            : "104.0 kHz · LOCKED"
          : lang === "es"
          ? "BUSCANDO PORTADORA..."
          : "SCANNING CARRIER...",
        360,
        208
      );

      // Rooftop window iron mullions
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(240, 0);
      ctx.lineTo(240, 162);
      ctx.moveTo(480, 0);
      ctx.lineTo(480, 162);
      ctx.stroke();

      if (!calmLights) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [calmLights, lang, splicerAttuned]);

  return (
    <canvas
      ref={canvasRef}
      width={720}
      height={228}
      className="w-full h-auto rounded-2xl border border-cyan-500/35 bg-[#040818] block shadow-[0_0_30px_rgba(6,182,212,0.16)]"
      aria-label={
        lang === "es"
          ? "Ventana panorámica de la cabina de radio en la azotea con tubos de vacío cobalto y cielo estrellado"
          : "Panoramic rooftop radio booth window with cobalt vacuum tubes and desert night sky"
      }
    />
  );
};

/* ========================================================================= */
/* 2. RACK-MOUNTED B&W CRT OSCILLOSCOPE TV (1930 CARTOON VIGNETTE)           */
/* ========================================================================= */

interface OscilloscopeCrtProps {
  calmLights: boolean;
  splicerAttuned: boolean;
  lang: QuestLang;
}

export const OscilloscopeCrtCanvas: React.FC<OscilloscopeCrtProps> = ({
  calmLights,
  splicerAttuned,
  lang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 320;
    const H = 200;
    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = calmLights ? 1.1 : (now - startTs) / 1000;
      ctx.clearRect(0, 0, W, H);

      // Monochrome CRT phosphor glass backdrop
      const bg = ctx.createRadialGradient(W / 2, H / 2, 16, W / 2, H / 2, 175);
      bg.addColorStop(0, "#242A32");
      bg.addColorStop(0.7, "#11151B");
      bg.addColorStop(1, "#06080B");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle oscilloscope graticule grid
      ctx.strokeStyle = "rgba(226, 232, 240, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 32; gx < W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 14);
        ctx.lineTo(gx, H - 14);
        ctx.stroke();
      }
      for (let gy = 25; gy < H; gy += 25) {
        ctx.beginPath();
        ctx.moveTo(14, gy);
        ctx.lineTo(W - 14, gy);
        ctx.stroke();
      }

      // 1930 rubber-hose cartoon ground line
      ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, 162);
      ctx.lineTo(W - 22, 162);
      ctx.stroke();

      // Left side: Bouncy 1930 Cartoon Radio Tower (rubber-hose sway)
      const sway = Math.sin(t * 2.4) * 5;
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      // Left leg
      ctx.moveTo(64, 162);
      ctx.quadraticCurveTo(72 + sway * 0.4, 112, 82 + sway, 56);
      // Right leg
      ctx.moveTo(100, 162);
      ctx.quadraticCurveTo(92 + sway * 0.4, 112, 82 + sway, 56);
      // Cross braces
      ctx.moveTo(71, 134);
      ctx.lineTo(93, 134);
      ctx.moveTo(75, 106);
      ctx.lineTo(89 + sway * 0.4, 106);
      ctx.moveTo(78 + sway * 0.6, 80);
      ctx.lineTo(86 + sway * 0.6, 80);
      ctx.stroke();

      // Tower finial bulb
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.arc(82 + sway, 52, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Expanding monochrome cartoon broadcast rings
      for (let r = 0; r < 3; r++) {
        const phase = ((t * 0.75 + r * 0.33) % 1);
        const radius = 10 + phase * 38;
        ctx.strokeStyle = `rgba(241, 245, 249, ${(1 - phase) * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(82 + sway, 52, radius, -Math.PI * 0.35, Math.PI * 0.35);
        ctx.stroke();
      }

      // Center-Right: Dancing Sine-Wave Silhouette Character
      const freq = splicerAttuned ? 0.065 : 0.048;
      const amp = splicerAttuned ? 22 : 16;
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let x = 122; x <= 292; x += 3) {
        const y = 106 + Math.sin((x - 122) * freq - t * 4.2) * amp;
        if (x === 122) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Cheerful 1930 cartoon musical-note / sine-wave silhouette dancer riding the wave
      const dancerX = 212 + Math.sin(t * 1.4) * 18;
      const dancerWaveY = 106 + Math.sin((dancerX - 122) * freq - t * 4.2) * amp;
      const bounce = Math.abs(Math.sin(t * 4.2)) * 8;
      const dx = dancerX;
      const dy = dancerWaveY - 22 - bounce;

      // Head silhouette (classic pie-cut eye vibe without trademarked ears)
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.arc(dx, dy - 14, 9, 0, Math.PI * 2);
      ctx.fill();
      // Antenna curl on head
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 23);
      ctx.quadraticCurveTo(dx + 8, dy - 33, dx + 13, dy - 27);
      ctx.stroke();
      // Pie-cut dark eyes
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(dx - 3, dy - 15, 1.8, 0, Math.PI * 2);
      ctx.arc(dx + 3, dy - 15, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Rubber-hose torso, waving arms & tapping feet
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 5);
      ctx.quadraticCurveTo(dx + Math.sin(t * 4.2) * 4, dy + 6, dx, dy + 14);
      // Arms
      ctx.moveTo(dx, dy + 1);
      ctx.quadraticCurveTo(dx - 13, dy - 6 + Math.sin(t * 4.2) * 5, dx - 17, dy - 12);
      ctx.moveTo(dx, dy + 1);
      ctx.quadraticCurveTo(dx + 13, dy - 6 - Math.sin(t * 4.2) * 5, dx + 17, dy - 12);
      // Legs
      ctx.moveTo(dx, dy + 14);
      ctx.lineTo(dx - 8, dy + 24);
      ctx.moveTo(dx, dy + 14);
      ctx.lineTo(dx + 8, dy + 22 + Math.cos(t * 4.2) * 3);
      ctx.stroke();

      // Vintage CRT scanlines
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      for (let sy = 0; sy < H; sy += 4) {
        ctx.fillRect(0, sy, W, 1.4);
      }

      // Corner label
      ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
      ctx.font = "bold 9px monospace";
      ctx.fillText(
        splicerAttuned ? "SYNC · 1930 OSC" : "CH-03 · 1930 OSC",
        14,
        22
      );

      if (!calmLights) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [calmLights, splicerAttuned]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={200}
      className="w-full h-auto rounded-xl border-2 border-slate-600 bg-[#0A0D12] block shadow-inner"
      aria-label={
        lang === "es"
          ? "Osciloscopio CRT blanco y negro con torre de radio de 1930 y onda senoidal"
          : "Monochrome CRT oscilloscope television with 1930 cartoon radio tower and dancing sine wave"
      }
    />
  );
};

/* ========================================================================= */
/* 3. DETOUR CANVAS: TRANSMITTER RELAY SHACK & GENERATOR FENCE               */
/* ========================================================================= */

interface TransmitterDetourCanvasProps {
  calmLights: boolean;
  scene: "SHACK" | "FENCE";
  lang: QuestLang;
}

const RADIO_CALL_LETTERS = ["K-EVO", "1040 AM", "CQ-AZ", "4X-LAB"];

export const TransmitterBlindsDetourCanvas: React.FC<
  TransmitterDetourCanvasProps
> = ({ calmLights, scene, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 720;
    const H = 220;
    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const elapsed = calmLights ? 0 : (now - startTs) / 1000;
      ctx.clearRect(0, 0, W, H);

      // Smooth 0.55 Hz alternating red-and-blue highway cruiser sine wave (< 3 Hz WCAG safe)
      const wave = calmLights
        ? 0
        : Math.sin(elapsed * Math.PI * 2 * 0.55);
      const redAmt = calmLights ? 0.22 : 0.14 + Math.max(0, wave) * 0.42;
      const blueAmt = calmLights ? 0.26 : 0.14 + Math.max(0, -wave) * 0.46;

      if (scene === "SHACK") {
        // Dim transmitter relay shack wall
        ctx.fillStyle = "#090E1B";
        ctx.fillRect(0, 0, W, H);

        // Frosted Venetian blinds window on left 60%
        const wx = 26;
        const wy = 20;
        const ww = 410;
        const wh = 176;

        // Backlit cruiser wash behind blinds
        const redGlow = ctx.createRadialGradient(
          wx + ww * 0.28,
          wy + wh * 0.45,
          10,
          wx + ww * 0.28,
          wy + wh * 0.45,
          210
        );
        redGlow.addColorStop(0, `rgba(239, 68, 68, ${redAmt})`);
        redGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = redGlow;
        ctx.fillRect(wx, wy, ww, wh);

        const blueGlow = ctx.createRadialGradient(
          wx + ww * 0.72,
          wy + wh * 0.45,
          10,
          wx + ww * 0.72,
          wy + wh * 0.45,
          210
        );
        blueGlow.addColorStop(0, `rgba(59, 130, 246, ${blueAmt})`);
        blueGlow.addColorStop(1, "rgba(59, 130, 246, 0)");
        ctx.fillStyle = blueGlow;
        ctx.fillRect(wx, wy, ww, wh);

        // Venetian blind slats
        for (let sy = wy + 6; sy < wy + wh - 4; sy += 13) {
          ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
          ctx.fillRect(wx, sy, ww, 8);
          ctx.fillStyle = `rgba(226, 232, 240, ${0.12 + 0.08 * Math.abs(wave)})`;
          ctx.fillRect(wx, sy, ww, 1.5);
        }
        // Vertical blind pull cords
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wx + 66, wy);
        ctx.lineTo(wx + 66, wy + wh);
        ctx.moveTo(wx + ww - 66, wy);
        ctx.lineTo(wx + ww - 66, wy + wh);
        ctx.stroke();

        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 4;
        ctx.strokeRect(wx, wy, ww, wh);

        // Right side: Static-heavy B&W CRT flashing vintage radio call-letters
        const cx = 468;
        const cy = 28;
        const cw = 224;
        const ch = 158;
        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        ctx.roundRect(cx - 10, cy - 10, cw + 20, ch + 26, 12);
        ctx.fill();

        ctx.fillStyle = "#0C1016";
        ctx.fillRect(cx, cy, cw, ch);

        // Soft phosphor grain
        ctx.fillStyle = "rgba(226, 232, 240, 0.12)";
        const seed = calmLights ? 7 : Math.floor(elapsed * 8);
        for (let i = 0; i < 65; i++) {
          const sx = cx + ((i * 37 + seed * 19) % cw);
          const sy = cy + ((i * 53 + seed * 11) % ch);
          ctx.fillRect(sx, sy, 3, 2);
        }

        // Vintage radio call letters (gentle smooth cycle, zero rapid strobe)
        const callIdx = calmLights
          ? 0
          : Math.floor(elapsed / 2.2) % RADIO_CALL_LETTERS.length;
        const callAlpha = calmLights
          ? 0.9
          : 0.62 + 0.34 * Math.sin(elapsed * 1.4);

        ctx.fillStyle = `rgba(226, 232, 240, ${callAlpha})`;
        ctx.font = "bold 28px monospace";
        ctx.textAlign = "center";
        ctx.fillText(RADIO_CALL_LETTERS[callIdx], cx + cw / 2, cy + 78);

        ctx.fillStyle = "rgba(148, 163, 184, 0.78)";
        ctx.font = "bold 11px monospace";
        ctx.fillText(
          lang === "es" ? "RELÉ TRANSMISOR · B/N" : "RELAY MONITOR · B/W",
          cx + cw / 2,
          cy + 114
        );

        // Scanlines on CRT
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        for (let sl = cy; sl < cy + ch; sl += 4) {
          ctx.fillRect(cx, sl, cw, 1.5);
        }
      } else {
        // FENCE SCENE: Misty Generator Fence crossroad
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#050915");
        sky.addColorStop(0.65, "#0F1A30");
        sky.addColorStop(1, "#182438");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Subtle cruiser haze on far horizon
        const haze = ctx.createRadialGradient(W * 0.5, 130, 20, W * 0.5, 130, 320);
        haze.addColorStop(0, `rgba(59, 130, 246, ${blueAmt * 0.55})`);
        haze.addColorStop(0.6, `rgba(239, 68, 68, ${redAmt * 0.35})`);
        haze.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, W, H);

        // Generator transformer housing silhouette
        ctx.fillStyle = "#0B1324";
        ctx.fillRect(265, 86, 190, 96);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.strokeRect(265, 86, 190, 96);

        // Ceramic insulator stacks glowing softly in cobalt
        const insXs = [302, 360, 418];
        for (const ix of insXs) {
          ctx.fillStyle = "#475569";
          ctx.fillRect(ix - 5, 58, 10, 28);
          ctx.fillStyle = `rgba(56, 189, 248, ${0.42 + 0.35 * Math.abs(wave)})`;
          ctx.beginPath();
          ctx.arc(ix, 55, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Chain-link perimeter fence silhouette
        ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
        ctx.lineWidth = 1;
        for (let fx = 0; fx < W; fx += 24) {
          ctx.beginPath();
          ctx.moveTo(fx, 118);
          ctx.lineTo(fx + 24, H);
          ctx.moveTo(fx + 24, 118);
          ctx.lineTo(fx, H);
          ctx.stroke();
        }
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 118);
        ctx.lineTo(W, 118);
        ctx.stroke();

        // Drifting desert ground mist
        const mistShift = calmLights ? 0 : Math.sin(elapsed * 0.4) * 28;
        const mist = ctx.createLinearGradient(0, 148, 0, H);
        mist.addColorStop(0, "rgba(148, 163, 184, 0)");
        mist.addColorStop(1, "rgba(148, 163, 184, 0.22)");
        ctx.fillStyle = mist;
        ctx.fillRect(mistShift - 30, 148, W + 60, H - 148);
      }

      if (!calmLights) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [calmLights, lang, scene]);

  return (
    <canvas
      ref={canvasRef}
      width={720}
      height={220}
      className="w-full h-auto rounded-2xl border border-slate-700/80 bg-[#070B16] block"
      aria-label={
        scene === "SHACK"
          ? lang === "es"
            ? "Caseta del relé transmisor con persianas venecianas y CRT de siglas de radio"
            : "Transmitter relay shack with frosted Venetian blinds and vintage call-letter CRT"
          : lang === "es"
          ? "Cerca del generador con bruma nocturna del desierto"
          : "Misty generator fence perimeter under desert night sky"
      }
    />
  );
};

/* ========================================================================= */
/* 4. CUSTOM SVGs: WHITEBOARD SLATE, RADIO-HEADPHONE DUCK & DOOR CRESTS      */
/* ========================================================================= */

export const ClankerWhiteboardSvg: React.FC<{ size?: number }> = ({
  size = 48,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="6"
      y="10"
      width="52"
      height="38"
      rx="5"
      fill="#F1F5F9"
      stroke="#38BDF8"
      strokeWidth="3"
    />
    <rect x="10" y="48" width="44" height="5" rx="2" fill="#475569" />
    <path
      d="M14 21H42M14 29H48M14 37H35"
      stroke="#0284C7"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <circle cx="48" cy="36" r="4.5" fill="#0EA5E9" opacity="0.3" />
    <path
      d="M46 36L48 38L51 34"
      stroke="#0369A1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const RadioHeadphoneDuckSvg: React.FC<{ size?: number }> = ({
  size = 50,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    {/* Vintage radio headphone band */}
    <path
      d="M18 25C18 12 46 12 46 25"
      stroke="#38BDF8"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {/* Duck body */}
    <path
      d="M14 43C14 36 20 34 26 34H39C46 34 51 38 51 44C51 50 44 54 32 54C20 54 14 50 14 43Z"
      fill="#FACC15"
      stroke="#CA8A04"
      strokeWidth="2"
    />
    {/* Duck head */}
    <circle
      cx="32"
      cy="26"
      r="11"
      fill="#FDE047"
      stroke="#CA8A04"
      strokeWidth="2"
    />
    {/* Beak */}
    <path
      d="M42 25L51 27.5L42 30.5Z"
      fill="#F97316"
      stroke="#C2410C"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Eye */}
    <circle cx="36" cy="24" r="2" fill="#0F172A" />
    {/* Vintage Bakelite Headphone Earcups */}
    <rect
      x="15"
      y="20"
      width="7"
      height="12"
      rx="3.5"
      fill="#1E293B"
      stroke="#38BDF8"
      strokeWidth="1.6"
    />
    <rect
      x="40"
      y="20"
      width="6"
      height="11"
      rx="3"
      fill="#1E293B"
      stroke="#38BDF8"
      strokeWidth="1.6"
    />
    {/* Wing */}
    <path
      d="M23 41C27 39 34 40 37 44C32 47 25 46 23 41Z"
      fill="#EAB308"
    />
  </svg>
);

export const SynapseCrownCrestSvg: React.FC<{ size?: number }> = ({
  size = 44,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="27"
      fill="#082F49"
      stroke="#38BDF8"
      strokeWidth="2.5"
    />
    {/* Synapse Crown arcs */}
    <path
      d="M16 26L23 16L32 23L41 16L48 26"
      stroke="#67E8F9"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Compass-Eye center */}
    <path
      d="M14 38C20 31 44 31 50 38C44 45 20 45 14 38Z"
      fill="#0369A1"
      stroke="#7DD3FC"
      strokeWidth="2.2"
    />
    <circle cx="32" cy="38" r="5" fill="#22D3EE" />
    <circle cx="32" cy="38" r="2" fill="#082F49" />
    {/* Synapse nodes */}
    <circle cx="23" cy="16" r="2.6" fill="#A5F3FC" />
    <circle cx="32" cy="23" r="2.6" fill="#A5F3FC" />
    <circle cx="41" cy="16" r="2.6" fill="#A5F3FC" />
  </svg>
);

export const FracturedHybridCrestSvg: React.FC<{ size?: number }> = ({
  size = 44,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="27"
      fill="#1E293B"
      stroke="#64748B"
      strokeWidth="2.5"
    />
    <path
      d="M22 14L35 28L26 36L40 50"
      stroke="#94A3B8"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18 32H25M39 32H46"
      stroke="#64748B"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

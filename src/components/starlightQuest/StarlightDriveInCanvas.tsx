/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";
import { QuestLang } from "../../config/starlightQuestConfig";

interface StarlightDriveInCanvasProps {
  calmLights: boolean;
  boothPowered: boolean;
  lang: QuestLang;
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number; // Strictly < 0.45 Hz for WCAG 2.3.1 safety
  tint: string;
}

interface MeteorStreak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

function createStarfield(count: number): StarDot[] {
  const tints = ["#f8fafc", "#fef3c7", "#dbeafe", "#fde68a", "#e2e8f0"];
  const stars: StarDot[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random(),
      y: Math.random() * 0.68,
      r: 0.65 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.25 + Math.random() * 0.6, // radians/sec => < 0.15 Hz full cycle
      tint: tints[i % tints.length],
    });
  }
  return stars;
}

/**
 * Procedural 1902 Georges Méliès "A Trip to the Moon" inspired B&W silent-cinema loop.
 * 100% HTML5 canvas — zero external iframes, zero high-frequency strobes (WCAG 2.3.1 safe).
 */
function drawMeliesSilentFilm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  timeSec: number,
  calmLights: boolean,
  lang: QuestLang
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 6);
  ctx.clip();

  // Cycle length: 14 seconds (approach -> rocket lands in moon eye -> comic reaction -> vintage iris/title -> repeat)
  const cycle = 14;
  const phase = calmLights ? 6.2 : timeSec % cycle;

  // Ultra-gentle <0.5 Hz warm silver-gelatin projector tone (strictly non-strobing)
  const lampBreath = calmLights ? 1 : 0.965 + Math.sin(timeSec * 2.2) * 0.035;

  // Vintage silver-nitrate night sky backdrop
  const skyGrad = ctx.createRadialGradient(
    sx + sw * 0.56,
    sy + sh * 0.46,
    sw * 0.05,
    sx + sw * 0.5,
    sy + sh * 0.5,
    sw * 0.72
  );
  const hi = Math.round(52 * lampBreath);
  const lo = Math.round(16 * lampBreath);
  skyGrad.addColorStop(0, `rgb(${hi}, ${hi}, ${hi - 2})`);
  skyGrad.addColorStop(1, `rgb(${lo}, ${lo}, ${lo - 1})`);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(sx, sy, sw, sh);

  // Theatrical painted 1902 paper stars
  ctx.fillStyle = "rgba(235, 233, 224, 0.72)";
  const filmStars = [
    [0.14, 0.2],
    [0.25, 0.14],
    [0.34, 0.28],
    [0.78, 0.18],
    [0.86, 0.34],
    [0.18, 0.72],
    [0.82, 0.76],
    [0.31, 0.8],
  ];
  filmStars.forEach(([fx, fy], idx) => {
    const px = sx + sw * fx;
    const py = sy + sh * fy;
    const s = 2.6 + (idx % 3) * 1.1;
    ctx.beginPath();
    ctx.moveTo(px, py - s);
    ctx.lineTo(px + s * 0.35, py - s * 0.35);
    ctx.lineTo(px + s, py);
    ctx.lineTo(px + s * 0.35, py + s * 0.35);
    ctx.lineTo(px, py + s);
    ctx.lineTo(px - s * 0.35, py + s * 0.35);
    ctx.lineTo(px - s, py);
    ctx.lineTo(px - s * 0.35, py - s * 0.35);
    ctx.closePath();
    ctx.fill();
  });

  // Theatrical billowing painted cloud banks at bottom
  ctx.fillStyle = "rgba(205, 203, 194, 0.18)";
  const cloudDrift = calmLights ? 0 : Math.sin(timeSec * 0.35) * 8;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(
      sx + sw * (0.1 + i * 0.18) + cloudDrift,
      sy + sh * 0.94,
      sh * (0.16 + (i % 2) * 0.05),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Intertitle phase (11.6s -> 14.0s)
  if (phase >= 11.6) {
    ctx.fillStyle = "#141416";
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = "rgba(232, 230, 220, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 14, sy + 12, sw - 28, sh - 24);
    ctx.strokeRect(sx + 18, sy + 16, sw - 36, sh - 32);

    ctx.fillStyle = "#ebe8dc";
    ctx.textAlign = "center";
    ctx.font = `700 ${Math.max(12, Math.round(sh * 0.11))}px Georgia, serif`;
    ctx.fillText(
      lang === "es" ? "VIAJE A LA LUNA · 1902" : "A TRIP TO THE MOON · 1902",
      sx + sw * 0.5,
      sy + sh * 0.48
    );
    ctx.font = `italic ${Math.max(10, Math.round(sh * 0.072))}px Georgia, serif`;
    ctx.fillStyle = "rgba(220, 217, 206, 0.82)";
    ctx.fillText(
      lang === "es"
        ? "Homenaje Silente de Dominio Público"
        : "Public-Domain Silent Cinema Tribute",
      sx + sw * 0.5,
      sy + sh * 0.64
    );
  } else {
    // Moon position & scale (approaches gently as rocket closes in)
    const approachT = Math.min(1, phase / 5.4);
    const impactOccurred = phase >= 5.6;
    const moonR = sh * (0.27 + approachT * 0.07);
    const moonCx = sx + sw * 0.58;
    const moonCy = sy + sh * 0.48;

    // Soft lunar halo
    const halo = ctx.createRadialGradient(
      moonCx,
      moonCy,
      moonR * 0.7,
      moonCx,
      moonCy,
      moonR * 1.48
    );
    halo.addColorStop(0, "rgba(236, 233, 220, 0.25)");
    halo.addColorStop(1, "rgba(236, 233, 220, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonCx, moonCy, moonR * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Moon disc with plaster-relief lighting
    const moonGrad = ctx.createRadialGradient(
      moonCx - moonR * 0.28,
      moonCy - moonR * 0.25,
      moonR * 0.1,
      moonCx,
      moonCy,
      moonR
    );
    moonGrad.addColorStop(0, "#f2f0e6");
    moonGrad.addColorStop(0.68, "#c7c4b8");
    moonGrad.addColorStop(1, "#6f6d66");
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(moonCx, moonCy, moonR, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted lunar craters
    ctx.fillStyle = "rgba(70, 68, 63, 0.28)";
    const craters = [
      [-0.48, -0.34, 0.16],
      [0.44, -0.42, 0.14],
      [-0.52, 0.36, 0.18],
      [0.48, 0.4, 0.15],
      [0.05, -0.62, 0.12],
    ];
    craters.forEach(([cxOff, cyOff, rScale]) => {
      ctx.beginPath();
      ctx.arc(
        moonCx + moonR * cxOff,
        moonCy + moonR * cyOff,
        moonR * rScale,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // Iconic Man-in-the-Moon facial features
    ctx.strokeStyle = "#2d2c28";
    ctx.fillStyle = "#2d2c28";
    ctx.lineWidth = Math.max(1.4, moonR * 0.045);

    // Left eye (viewer's left)
    const leftEyeX = moonCx - moonR * 0.28;
    const rightEyeX = moonCx + moonR * 0.24;
    const eyeY = moonCy - moonR * 0.12;

    ctx.beginPath();
    ctx.ellipse(leftEyeX, eyeY, moonR * 0.11, moonR * 0.075, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#ebe8dc";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(leftEyeX + moonR * 0.02, eyeY, moonR * 0.045, 0, Math.PI * 2);
    ctx.fillStyle = "#23221f";
    ctx.fill();

    // Right eye (target of the 1902 capsule!)
    if (!impactOccurred) {
      ctx.beginPath();
      ctx.ellipse(
        rightEyeX,
        eyeY,
        moonR * 0.11,
        moonR * 0.075,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "#ebe8dc";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rightEyeX - moonR * 0.02, eyeY, moonR * 0.045, 0, Math.PI * 2);
      ctx.fillStyle = "#23221f";
      ctx.fill();
    } else {
      // Squinting comic grimace around the landed capsule
      ctx.beginPath();
      ctx.arc(rightEyeX, eyeY, moonR * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(42, 41, 38, 0.55)";
      ctx.fill();
    }

    // Expressive eyebrows
    ctx.beginPath();
    ctx.moveTo(leftEyeX - moonR * 0.13, eyeY - moonR * 0.15);
    ctx.quadraticCurveTo(
      leftEyeX,
      eyeY - moonR * (impactOccurred ? 0.24 : 0.2),
      leftEyeX + moonR * 0.12,
      eyeY - moonR * 0.12
    );
    ctx.stroke();

    // Sculpted nose & mouth (curious before impact, surprised grimace after)
    ctx.beginPath();
    ctx.moveTo(moonCx - moonR * 0.02, eyeY + moonR * 0.02);
    ctx.lineTo(moonCx - moonR * 0.07, moonCy + moonR * 0.16);
    ctx.lineTo(moonCx + moonR * 0.05, moonCy + moonR * 0.18);
    ctx.stroke();

    ctx.beginPath();
    if (impactOccurred) {
      ctx.arc(moonCx, moonCy + moonR * 0.44, moonR * 0.16, Math.PI * 1.12, Math.PI * 1.88);
    } else {
      ctx.arc(moonCx, moonCy + moonR * 0.28, moonR * 0.17, Math.PI * 0.15, Math.PI * 0.85);
    }
    ctx.stroke();

    // Classic 1902 brass-bullet rocket capsule flying from bottom-left to Moon's right eye
    const rocketProgress = Math.min(1, phase / 5.6);
    const startX = sx + sw * 0.08;
    const startY = sy + sh * 0.82;
    const targetX = rightEyeX;
    const targetY = eyeY;

    const rx = startX + (targetX - startX) * rocketProgress;
    const ry =
      startY +
      (targetY - startY) * rocketProgress -
      Math.sin(rocketProgress * Math.PI) * sh * 0.12;
    const angle = Math.atan2(targetY - startY, targetX - startX) + (1 - rocketProgress) * -0.18;

    // Puffing smoke trail behind rocket
    if (rocketProgress < 1) {
      for (let p = 1; p <= 5; p++) {
        const tp = Math.max(0, rocketProgress - p * 0.055);
        const px = startX + (targetX - startX) * tp;
        const py =
          startY + (targetY - startY) * tp - Math.sin(tp * Math.PI) * sh * 0.12;
        ctx.fillStyle = `rgba(235, 232, 220, ${(0.34 - p * 0.05).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, sh * (0.016 + p * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Impact lunar dust puff
    if (impactOccurred) {
      const puffT = Math.min(1, (phase - 5.6) / 1.4);
      const puffAlpha = Math.max(0, 0.55 * (1 - puffT * 0.65));
      ctx.fillStyle = `rgba(240, 238, 228, ${puffAlpha.toFixed(2)})`;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.arc(
          targetX + Math.cos(a) * moonR * (0.1 + puffT * 0.16),
          targetY + Math.sin(a) * moonR * (0.1 + puffT * 0.16),
          moonR * (0.09 + puffT * 0.05),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    // Draw the bullet capsule
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(angle);
    const len = sh * 0.16;
    const rad = sh * 0.044;
    ctx.fillStyle = "#e6e3d8";
    ctx.strokeStyle = "#262522";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-len * 0.65, -rad);
    ctx.lineTo(len * 0.15, -rad);
    ctx.quadraticCurveTo(len * 0.72, 0, len * 0.15, rad);
    ctx.lineTo(-len * 0.65, rad);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Riveted hull band & porthole
    ctx.beginPath();
    ctx.moveTo(-len * 0.18, -rad);
    ctx.lineTo(-len * 0.18, rad);
    ctx.stroke();
    ctx.fillStyle = "#3a3934";
    ctx.beginPath();
    ctx.arc(len * 0.06, 0, rad * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Iris-out transition right before intertitle (10.6s -> 11.6s)
    if (phase > 10.6) {
      const irisProgress = (phase - 10.6) / 1.0;
      const irisRadius = Math.max(0, (1 - irisProgress) * sw * 0.68);
      ctx.save();
      ctx.fillStyle = "#101012";
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.arc(moonCx, moonCy, irisRadius, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
      ctx.restore();
    }
  }

  // Subtle vintage vertical film scratches & dust (gentle, low opacity, non-strobing)
  if (!calmLights) {
    const scratchX = sx + ((timeSec * 37) % sw);
    ctx.strokeStyle = "rgba(245, 243, 232, 0.11)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(scratchX, sy);
    ctx.lineTo(scratchX + 2, sy + sh);
    ctx.stroke();
  }

  // Cinema gate vignette
  const vig = ctx.createRadialGradient(
    sx + sw * 0.5,
    sy + sh * 0.5,
    sw * 0.25,
    sx + sw * 0.5,
    sy + sh * 0.5,
    sw * 0.66
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(8,8,10,0.68)");
  ctx.fillStyle = vig;
  ctx.fillRect(sx, sy, sw, sh);

  ctx.restore();
}

export const StarlightDriveInCanvas: React.FC<StarlightDriveInCanvasProps> = ({
  calmLights,
  boothPowered,
  lang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const starsRef = useRef<StarDot[]>(createStarfield(88));
  const meteorsRef = useRef<MeteorStreak[]>([]);
  const nextMeteorRef = useRef<number>(1.8);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsedSec = 0;

    const renderFrame = (nowTs: number) => {
      const dt = Math.min(0.05, (nowTs - lastTs) / 1000);
      lastTs = nowTs;
      if (!calmLights) {
        elapsedSec += dt;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(320, Math.round(rect.width * dpr));
      const targetH = Math.max(180, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      // 1. Deep Arizona Desert Twilight Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#050816");
      sky.addColorStop(0.46, "#101633");
      sky.addColorStop(0.74, "#271b38");
      sky.addColorStop(0.92, "#4a2730");
      sky.addColorStop(1, "#1a1119");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Warm distant Tucson/Sonoran horizon glow
      const horizonGlow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.85,
        w * 0.05,
        w * 0.5,
        h * 0.85,
        w * 0.62
      );
      horizonGlow.addColorStop(
        0,
        boothPowered ? "rgba(245, 158, 11, 0.22)" : "rgba(217, 119, 6, 0.14)"
      );
      horizonGlow.addColorStop(1, "rgba(217, 119, 6, 0)");
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Twinkling Starfield (strictly < 0.25 Hz gentle shimmer, static in Calm Lights)
      starsRef.current.forEach((star) => {
        const twinkle = calmLights
          ? 0.78
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsedSec * star.speed + star.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = star.tint;
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // 3. Periodic Smooth Shooting-Star Meteor Streaks Behind the Drive-In Frame
      if (!calmLights) {
        nextMeteorRef.current -= dt;
        if (nextMeteorRef.current <= 0) {
          nextMeteorRef.current = 3.2 + Math.random() * 3.8;
          meteorsRef.current.push({
            x: w * (0.12 + Math.random() * 0.65),
            y: h * (0.06 + Math.random() * 0.24),
            vx: w * (0.28 + Math.random() * 0.16),
            vy: h * (0.12 + Math.random() * 0.09),
            life: 0,
            maxLife: 1.05 + Math.random() * 0.45,
            length: 48 + Math.random() * 44,
          });
        }

        meteorsRef.current = meteorsRef.current.filter((m) => {
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.life >= m.maxLife) return false;
          const t = m.life / m.maxLife;
          const alpha = Math.sin(t * Math.PI) * 0.85;
          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tailX = m.x - (m.vx / mag) * m.length;
          const tailY = m.y - (m.vy / mag) * m.length;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, `rgba(254, 243, 199, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, "rgba(254, 243, 199, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
      }

      // 4. Layered Arizona Red-Rock Mesas & Desert Floor
      ctx.fillStyle = "#161022";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.lineTo(w * 0.11, h * 0.64);
      ctx.lineTo(w * 0.22, h * 0.64);
      ctx.lineTo(w * 0.27, h * 0.73);
      ctx.lineTo(w * 0.68, h * 0.74);
      ctx.lineTo(w * 0.76, h * 0.62);
      ctx.lineTo(w * 0.9, h * 0.62);
      ctx.lineTo(w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Saguaro Cactus Silhouettes (left & right desert edges)
      const drawSaguaro = (cx: number, baseY: number, scale: number) => {
        ctx.fillStyle = "#0b0914";
        ctx.strokeStyle = "#0b0914";
        ctx.lineCap = "round";
        ctx.lineWidth = 7 * scale;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.lineTo(cx, baseY - 46 * scale);
        ctx.stroke();

        ctx.lineWidth = 5 * scale;
        ctx.beginPath();
        ctx.moveTo(cx, baseY - 22 * scale);
        ctx.lineTo(cx - 11 * scale, baseY - 22 * scale);
        ctx.lineTo(cx - 11 * scale, baseY - 35 * scale);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx, baseY - 28 * scale);
        ctx.lineTo(cx + 11 * scale, baseY - 28 * scale);
        ctx.lineTo(cx + 11 * scale, baseY - 41 * scale);
        ctx.stroke();
      };
      drawSaguaro(w * 0.08, h * 0.87, Math.min(1.1, h / 280));
      drawSaguaro(w * 0.91, h * 0.88, Math.min(1.0, h / 300));
      drawSaguaro(w * 0.16, h * 0.83, Math.min(0.65, h / 420));

      // 5. Outdoor Drive-In Screen Tower (timber & steel support truss)
      const screenW = Math.min(w * 0.58, h * 1.15);
      const screenH = screenW * 0.58;
      const screenX = (w - screenW) * 0.5;
      const screenY = Math.max(16, h * 0.11);

      // Steel support legs
      ctx.strokeStyle = "#262235";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(screenX + screenW * 0.16, screenY + screenH);
      ctx.lineTo(screenX + screenW * 0.12, h * 0.86);
      ctx.moveTo(screenX + screenW * 0.84, screenY + screenH);
      ctx.lineTo(screenX + screenW * 0.88, h * 0.86);
      ctx.moveTo(screenX + screenW * 0.5, screenY + screenH);
      ctx.lineTo(screenX + screenW * 0.5, h * 0.86);
      ctx.stroke();

      // Cross-bracing
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#332e47";
      ctx.beginPath();
      ctx.moveTo(screenX + screenW * 0.14, screenY + screenH + 8);
      ctx.lineTo(screenX + screenW * 0.5, h * 0.82);
      ctx.moveTo(screenX + screenW * 0.86, screenY + screenH + 8);
      ctx.lineTo(screenX + screenW * 0.5, h * 0.82);
      ctx.stroke();

      // Weathered Outer Screen Frame
      ctx.fillStyle = "#1c1929";
      ctx.strokeStyle = boothPowered ? "#f59e0b" : "#524b6b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(screenX - 10, screenY - 12, screenW + 20, screenH + 22, 10);
      ctx.fill();
      ctx.stroke();

      // Warm marquee crown bulbs along top of screen frame (< 0.4 Hz gentle breath)
      const bulbCount = 11;
      const bulbGlow = calmLights
        ? boothPowered
          ? 0.92
          : 0.5
        : (boothPowered ? 0.78 : 0.42) + 0.18 * Math.sin(elapsedSec * 1.4);
      for (let i = 0; i < bulbCount; i++) {
        const bx = screenX + (screenW / (bulbCount - 1)) * i;
        const by = screenY - 6;
        ctx.fillStyle = boothPowered
          ? `rgba(253, 224, 71, ${bulbGlow.toFixed(2)})`
          : `rgba(251, 191, 36, ${(bulbGlow * 0.7).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(bx, by, boothPowered ? 2.8 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Public-Domain B&W Silent Cinema Inside the Screen
      drawMeliesSilentFilm(
        ctx,
        screenX,
        screenY,
        screenW,
        screenH,
        elapsedSec,
        calmLights,
        lang
      );

      // 7. Subtle Volumetric Projection Beam from Lower Booth toward Screen
      const beamAlpha = boothPowered ? 0.11 : 0.055;
      const beamGrad = ctx.createLinearGradient(
        w * 0.5,
        h,
        w * 0.5,
        screenY + screenH * 0.5
      );
      beamGrad.addColorStop(0, `rgba(254, 243, 199, ${(beamAlpha * 1.4).toFixed(3)})`);
      beamGrad.addColorStop(1, "rgba(254, 243, 199, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h);
      ctx.lineTo(w * 0.52, h);
      ctx.lineTo(screenX + screenW, screenY + screenH);
      ctx.lineTo(screenX, screenY + screenH);
      ctx.closePath();
      ctx.fill();

      // 8. Drive-In Desert Lot Ground & Parked Vintage Car Silhouettes
      ctx.fillStyle = "#090812";
      ctx.fillRect(0, h * 0.84, w, h * 0.16);

      const drawParkedCar = (cx: number, cy: number, cw: number) => {
        ctx.fillStyle = "#11101d";
        // Body
        ctx.beginPath();
        ctx.roundRect(cx - cw * 0.5, cy - cw * 0.2, cw, cw * 0.24, 6);
        ctx.fill();
        // Cabin roof
        ctx.beginPath();
        ctx.roundRect(cx - cw * 0.32, cy - cw * 0.36, cw * 0.64, cw * 0.2, 7);
        ctx.fill();
        // Warm red taillights
        ctx.fillStyle = "rgba(244, 63, 94, 0.82)";
        ctx.beginPath();
        ctx.arc(cx - cw * 0.38, cy - cw * 0.08, 2.6, 0, Math.PI * 2);
        ctx.arc(cx + cw * 0.38, cy - cw * 0.08, 2.6, 0, Math.PI * 2);
        ctx.fill();
        // Vintage window speaker post beside car
        ctx.strokeStyle = "#3f3a52";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + cw * 0.62, cy + cw * 0.04);
        ctx.lineTo(cx + cw * 0.62, cy - cw * 0.28);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.fillRect(cx + cw * 0.58, cy - cw * 0.32, 6, 7);
      };

      const carScale = Math.min(84, w * 0.11);
      drawParkedCar(w * 0.26, h * 0.93, carScale);
      drawParkedCar(w * 0.5, h * 0.95, carScale * 1.08);
      drawParkedCar(w * 0.74, h * 0.93, carScale);

      ctx.restore();

      if (!calmLights) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [boothPowered, calmLights, lang]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[220px] sm:h-[290px] md:h-[330px] block rounded-xl border border-slate-700/80"
      aria-label={
        lang === "es"
          ? "Escena nocturna del Autocine Starlight proyectando Viaje a la Luna de 1902 bajo un cielo estrellado de Arizona"
          : "Nocturnal Arizona desert Starlight Drive-In screening a procedural 1902 Trip to the Moon tribute under twinkling stars"
      }
    />
  );
};

/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React from "react";
import { QuestLang } from "../../config/starlightQuestConfig";

export const TRACKING_COPY: Record<
  QuestLang,
  {
    adjustTracking: string;
    rollingStatus: string;
    clickHint: string;
    trackingAria: string;
  }
> = {
  en: {
    adjustTracking: "Adjust Tracking",
    rollingStatus: "V-HOLD · SMPTE COLOR BARS",
    clickHint: "Click screen to adjust V-HOLD tracking",
    trackingAria: "Adjust analog CRT vertical-hold tracking",
  },
  es: {
    adjustTracking: "Ajustar Señal",
    rollingStatus: "V-HOLD · BARRAS SMPTE",
    clickHint: "Toca la pantalla para ajustar señal V-HOLD",
    trackingAria: "Ajustar señal analógica V-HOLD del monitor CRT",
  },
};

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Finely detailed Retro Bakelite CRT Television Icon:
 * Curved phosphor glass, chrome rabbit-ear V antennas, knurled rotary tuner dials,
 * speaker grille louvers, and a tiny 75% SMPTE color-bar glint in the screen corner.
 */
export const RetroCrtTvIcon: React.FC<{
  size?: number;
  className?: string;
  accent?: "amber" | "rose" | "cyan" | "emerald";
}> = ({ size = 24, className = "", accent = "amber" }) => {
  const glowHex =
    accent === "rose"
      ? "#FB7185"
      : accent === "cyan"
      ? "#22D3EE"
      : accent === "emerald"
      ? "#34D399"
      : "#FBBF24";
  const screenDark =
    accent === "cyan"
      ? "#07202B"
      : accent === "rose"
      ? "#1F111A"
      : accent === "emerald"
      ? "#09211A"
      : "#1A1510";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Chrome Rabbit-Ear Dipole Antennas */}
      <path
        d="M27 18L15 5.5M35 18L48 6.5"
        stroke="#CBD5E1"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="14.5" cy="5" r="2.2" fill="#F8FAFC" stroke="#64748B" strokeWidth="0.8" />
      <circle cx="48.5" cy="6" r="2.2" fill="#F8FAFC" stroke="#64748B" strokeWidth="0.8" />
      {/* Antenna Bakelite Base Collar */}
      <path
        d="M23 19C23 16.5 26 15 31 15C36 15 39 16.5 39 19H23Z"
        fill="#3F2A1D"
        stroke="#A16207"
        strokeWidth="1.2"
      />

      {/* Tapered Brass Cabinet Feet */}
      <path d="M14 54L11 59.5H16.5L18.5 54H14Z" fill="#B45309" />
      <path d="M50 54L53 59.5H47.5L45.5 54H50Z" fill="#B45309" />

      {/* Outer Sculpted Bakelite Cabinet */}
      <rect
        x="5"
        y="18.5"
        width="54"
        height="36.5"
        rx="7.5"
        fill="#2B1C14"
        stroke="#C28840"
        strokeWidth="2"
      />
      {/* Top Bakelite Specular Bevel */}
      <path
        d="M11 21H53"
        stroke="#FDE68A"
        strokeOpacity="0.32"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Recessed Curved Phosphor Screen Well */}
      <rect
        x="9.5"
        y="23"
        width="34"
        height="27.5"
        rx="6"
        fill="#0A0B0F"
        stroke="#785134"
        strokeWidth="1.4"
      />
      {/* Curved Glass CRT Screen Face */}
      <rect
        x="11.5"
        y="25"
        width="30"
        height="23.5"
        rx="5"
        fill={screenDark}
      />
      {/* Subtle Phosphor Center Luminance */}
      <ellipse
        cx="26"
        cy="36.5"
        rx="12.5"
        ry="9"
        fill={glowHex}
        fillOpacity="0.18"
      />
      {/* Tiny 75% SMPTE Color-Bar Glint Strip (Upper Right of Glass) */}
      <g opacity="0.9">
        <rect x="27.5" y="27" width="1.8" height="4.2" fill="#B4B4B4" />
        <rect x="29.3" y="27" width="1.8" height="4.2" fill="#B4B410" />
        <rect x="31.1" y="27" width="1.8" height="4.2" fill="#10B4B4" />
        <rect x="32.9" y="27" width="1.8" height="4.2" fill="#10B410" />
        <rect x="34.7" y="27" width="1.8" height="4.2" fill="#B410B4" />
        <rect x="36.5" y="27" width="1.8" height="4.2" fill="#B41010" />
        <rect x="38.3" y="27" width="1.6" height="4.2" fill="#1010B4" />
      </g>
      {/* Fine CRT Scanlines */}
      <path
        d="M13 33.5H40M13 37.5H40M13 41.5H40M13 45.5H40"
        stroke="#FFFFFF"
        strokeOpacity="0.09"
        strokeWidth="0.9"
      />
      {/* Curved Glass Specular Reflection Arc */}
      <path
        d="M14.5 28.5C16.5 26.8 20 26.5 23.5 26.7"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14 31.2V36.5"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Right Control Escutcheon Plate */}
      <rect
        x="45.5"
        y="23.5"
        width="10"
        height="26.5"
        rx="2.5"
        fill="#1E140F"
        stroke="#855834"
        strokeWidth="1"
      />
      {/* Upper Knurled VHF Rotary Tuner Dial */}
      <circle cx="50.5" cy="28.5" r="3.2" fill="#D97706" stroke="#FEF3C7" strokeWidth="1" />
      <line x1="50.5" y1="28.5" x2="52.4" y2="26.8" stroke="#1E140F" strokeWidth="1.2" strokeLinecap="round" />
      {/* Lower Knurled UHF Rotary Tuner Dial */}
      <circle cx="50.5" cy="36.5" r="3.2" fill="#B45309" stroke="#FDE68A" strokeWidth="1" />
      <line x1="50.5" y1="36.5" x2="48.5" y2="35.1" stroke="#1E140F" strokeWidth="1.2" strokeLinecap="round" />
      {/* Speaker Grille Louvers */}
      <line x1="47.2" y1="42.5" x2="53.8" y2="42.5" stroke="#9A6B45" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="47.2" y1="45" x2="53.8" y2="45" stroke="#9A6B45" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="47.2" y1="47.5" x2="53.8" y2="47.5" stroke="#9A6B45" strokeWidth="1.1" strokeLinecap="round" />
      {/* Warm Power Jewel LED */}
      <circle cx="48" cy="21" r="1.2" fill={glowHex} />
    </svg>
  );
};

/**
 * Finely detailed Retro Starlight Drive-In Cinema Marquee Icon:
 * Arched illuminated bulb crown, curved silver cinema screen with cratered moon
 * silhouette + SMPTE color-bar glint, and riveted steel support lattice.
 */
export const DriveInMarqueeIcon: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Steel Lattice Support Tower Legs */}
    <path
      d="M15 44L12 58M22 44L20 58M49 44L52 58M42 44L44 58"
      stroke="#64748B"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M13.5 52H20.8M43.2 52H50.5M20.5 47H43.5"
      stroke="#475569"
      strokeWidth="1.6"
    />
    {/* Horizon Ground Line */}
    <line x1="6" y1="58" x2="58" y2="58" stroke="#94A3B8" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" />

    {/* Art-Deco Illuminated Marquee Crown */}
    <path
      d="M16 14C20 8.5 25.5 6.5 32 6.5C38.5 6.5 44 8.5 48 14H16Z"
      fill="#7C2D12"
      stroke="#FBBF24"
      strokeWidth="1.6"
    />
    {/* Warm Marquee Bulbs */}
    <circle cx="21" cy="11.5" r="1.2" fill="#FEF08A" />
    <circle cx="26.5" cy="9.8" r="1.2" fill="#FEF08A" />
    <circle cx="32" cy="9.2" r="1.4" fill="#FFFBEB" />
    <circle cx="37.5" cy="9.8" r="1.2" fill="#FEF08A" />
    <circle cx="43" cy="11.5" r="1.2" fill="#FEF08A" />

    {/* Cinema Screen Tower Housing */}
    <rect
      x="7"
      y="14"
      width="50"
      height="31"
      rx="4.5"
      fill="#1E293B"
      stroke="#D97706"
      strokeWidth="2"
    />
    {/* Recessed Silver Screen */}
    <rect
      x="10.5"
      y="17.5"
      width="43"
      height="24"
      rx="2.5"
      fill="#0B1324"
      stroke="#94A3B8"
      strokeWidth="1"
    />
    {/* Shaded Engraved Cratered Moon Disc on Screen */}
    <circle cx="26.5" cy="29.5" r="8.2" fill="#CBD5E1" />
    <path
      d="M27.5 21.3A8.2 8.2 0 0 1 27.5 37.7A5.8 8.2 0 0 0 27.5 21.3Z"
      fill="#64748B"
    />
    <circle cx="24" cy="27.2" r="1.8" fill="#94A3B8" />
    <circle cx="29" cy="31.8" r="1.4" fill="#475569" />
    <circle cx="25.2" cy="33" r="1.1" fill="#94A3B8" />
    {/* Vintage Brass Rocket Silhouette */}
    <path
      d="M36 25.5L42.5 23.5L39.5 28.5L36 25.5Z"
      fill="#F59E0B"
    />
    {/* Tiny SMPTE Color-Bar Glint on Lower Right Corner */}
    <g opacity="0.88">
      <rect x="41.5" y="36.2" width="1.6" height="3.6" fill="#B4B4B4" />
      <rect x="43.1" y="36.2" width="1.6" height="3.6" fill="#B4B410" />
      <rect x="44.7" y="36.2" width="1.6" height="3.6" fill="#10B4B4" />
      <rect x="46.3" y="36.2" width="1.6" height="3.6" fill="#10B410" />
      <rect x="47.9" y="36.2" width="1.6" height="3.6" fill="#B410B4" />
      <rect x="49.5" y="36.2" width="1.6" height="3.6" fill="#B41010" />
      <rect x="51.1" y="36.2" width="1.4" height="3.6" fill="#1010B4" />
    </g>
  </svg>
);

const SMPTE_TOP_BARS = [
  "#B4B4B4",
  "#B4B410",
  "#10B4B4",
  "#10B410",
  "#B410B4",
  "#B41010",
  "#1010B4",
] as const;

const SMPTE_MID_BARS = [
  "#1010B4",
  "#131313",
  "#B410B4",
  "#131313",
  "#10B4B4",
  "#131313",
  "#B4B4B4",
] as const;

/**
 * Draws authentic 75% SMPTE NTSC Color Bars (top 67% 7-bar spectrum,
 * middle 8% reverse castellation strip, bottom 25% -I / White / +Q / PLUGE strip).
 */
export function drawSmpteColorBars(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const topH = h * 0.67;
  const midH = h * 0.08;
  const botY = y + topH + midH;
  const botH = h - topH - midH;
  const barW = w / 7;

  // Top 67%: 75% amplitude NTSC Color Bars
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = SMPTE_TOP_BARS[i];
    ctx.fillRect(x + i * barW, y, barW + 0.6, topH + 0.6);
  }

  // Middle 8%: Reverse Castellation Strip
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = SMPTE_MID_BARS[i];
    ctx.fillRect(x + i * barW, y + topH, barW + 0.6, midH + 0.6);
  }

  // Bottom 25%: -I, 100% White, +Q, Black, PLUGE (-4%, 0%, +4%), Black
  const qW = (w * 5) / 28; // first 4 blocks span 5/7 of width
  ctx.fillStyle = "#00214C"; // -I
  ctx.fillRect(x, botY, qW + 0.5, botH);
  ctx.fillStyle = "#EBEBEB"; // 100% White
  ctx.fillRect(x + qW, botY, qW + 0.5, botH);
  ctx.fillStyle = "#32006A"; // +Q
  ctx.fillRect(x + qW * 2, botY, qW + 0.5, botH);
  ctx.fillStyle = "#131313"; // Black
  ctx.fillRect(x + qW * 3, botY, qW + 0.5, botH);

  // PLUGE bars (sub-black, black, super-black) inside 6th column
  const plugeX = x + barW * 5;
  const pSub = barW / 3;
  ctx.fillStyle = "#090909";
  ctx.fillRect(plugeX, botY, pSub + 0.4, botH);
  ctx.fillStyle = "#131313";
  ctx.fillRect(plugeX + pSub, botY, pSub + 0.4, botH);
  ctx.fillStyle = "#1D1D1D";
  ctx.fillRect(plugeX + pSub * 2, botY, pSub + 0.4, botH);

  // Final black reference block (7th column)
  ctx.fillStyle = "#131313";
  ctx.fillRect(x + barW * 6, botY, barW + 0.6, botH);
}

/**
 * Computes the current upward V-HOLD SMPTE roll progress in [0, 1] (or null when locked).
 * - Automatically triggers once every `autoIntervalSec` (18–25s) when `calmMode` is false.
 * - Immediately triggers a smooth 2.8s upward roll when `manualStartSec` is set (user click).
 * - Strictly non-strobing smooth motion (< 0.4 Hz).
 */
export function computeVHoldRollProgress(
  elapsedSec: number,
  autoIntervalSec: number,
  manualStartSec: number | null,
  calmMode: boolean
): number | null {
  const ROLL_DURATION = 2.85;

  if (manualStartSec !== null) {
    const dt = elapsedSec - manualStartSec;
    if (dt >= 0 && dt <= ROLL_DURATION) {
      return dt / ROLL_DURATION;
    }
  }

  if (calmMode) return null;

  // Offset first automatic roll so users enjoy the shaded picture first (e.g., ~14s in)
  const firstOffset = autoIntervalSec * 0.65;
  if (elapsedSec < firstOffset) return null;

  const cyclePos = (elapsedSec - firstOffset) % autoIntervalSec;
  if (cyclePos <= ROLL_DURATION) {
    return cyclePos / ROLL_DURATION;
  }
  return null;
}

/**
 * Draws the nostalgic upward-rolling analog V-HOLD SMPTE test card + vertical-interval
 * black sync bar + gentle RGB chroma bleed over an active CRT screen rect.
 */
export function drawVHoldSmpteRoll(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rollProgress: number,
  label?: string
): void {
  if (rollProgress <= 0 || rollProgress >= 1) return;

  // Smooth cubic ease-in-out vertical scroll so the bars glide upward and re-lock gently
  const ease =
    rollProgress < 0.5
      ? 4 * rollProgress * rollProgress * rollProgress
      : 1 - Math.pow(-2 * rollProgress + 2, 3) / 2;

  // Fade envelope smoothly eases in and out at the edges (zero abrupt flash)
  const alphaEnv =
    rollProgress < 0.12
      ? rollProgress / 0.12
      : rollProgress > 0.86
      ? (1 - rollProgress) / 0.14
      : 1;

  const syncBarH = Math.max(8, h * 0.085);
  const cardH = h * 0.96;
  const totalTravel = h + cardH + syncBarH * 2;
  // Starts just below the bottom edge (y + h) and rolls smoothly UPWARD past the top edge
  const cardTop = y + h + syncBarH - ease * totalTravel;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Subtle horizontal chroma phase shift (smooth, non-strobing)
  const chromaDrift = Math.sin(rollProgress * Math.PI * 2) * Math.min(3.5, w * 0.012);

  // 1. Subtle RGB chroma bleed ghost behind the rolling SMPTE frame
  ctx.globalAlpha = 0.24 * alphaEnv;
  ctx.fillStyle = "#EF4444";
  ctx.fillRect(x + chromaDrift * 1.4, cardTop - 2, w, cardH + 4);
  ctx.fillStyle = "#22D3EE";
  ctx.fillRect(x - chromaDrift * 1.4, cardTop + 2, w, cardH - 4);

  // 2. Main 75% SMPTE NTSC Color Bar Frame rolling upward
  ctx.globalAlpha = 0.92 * alphaEnv;
  drawSmpteColorBars(ctx, x, cardTop, w, cardH);

  // Gentle analog chroma bleed lines along top & bottom of the SMPTE frame
  ctx.globalAlpha = 0.45 * alphaEnv;
  ctx.fillStyle = "rgba(239, 68, 68, 0.55)";
  ctx.fillRect(x, cardTop - 2.5, w, 2.5);
  ctx.fillStyle = "rgba(34, 211, 238, 0.55)";
  ctx.fillRect(x, cardTop + cardH, w, 2.5);

  // 3. Thick Black Vertical-Blanking Interval (V-BLANK) Sync Bars above & below
  ctx.globalAlpha = 0.96 * alphaEnv;
  const drawSyncBar = (barY: number) => {
    ctx.fillStyle = "#050608";
    ctx.fillRect(x, barY, w, syncBarH);
    // Authentic horizontal sync pulse notches inside V-BLANK
    ctx.fillStyle = "rgba(226, 232, 240, 0.22)";
    const notchCount = 6;
    const nw = w / (notchCount * 2);
    for (let i = 0; i < notchCount; i++) {
      ctx.fillRect(
        x + i * (w / notchCount) + nw * 0.35,
        barY + syncBarH * 0.38,
        nw * 0.65,
        Math.max(1.5, syncBarH * 0.22)
      );
    }
  };
  drawSyncBar(cardTop - syncBarH);
  drawSyncBar(cardTop + cardH);

  // 4. Crisp analog OSD tracking badge while V-HOLD rolls
  if (label) {
    const pillW = Math.min(w - 16, Math.max(122, w * 0.56));
    const pillH = Math.max(16, Math.min(22, h * 0.11));
    const px = x + (w - pillW) / 2;
    const py = y + h * 0.08;
    ctx.globalAlpha = 0.88 * alphaEnv;
    ctx.fillStyle = "rgba(6, 10, 18, 0.86)";
    ctx.fillRect(px, py, pillW, pillH);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.7)";
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, pillW, pillH);
    ctx.fillStyle = "#FEF08A";
    ctx.font = `700 ${Math.max(8, Math.round(pillH * 0.52))}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + pillW / 2, py + pillH / 2 + 0.5);
  }

  ctx.restore();
}

/**
 * Draws a subtle curved phosphor glass reflection, fine scanlines, and optical vignette
 * inside any CRT screen rectangle.
 */
export function drawCurvedPhosphorGlassOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tint: "sepia" | "amber" | "nightvision" | "silver" = "sepia"
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Delicate CRT phosphor scanlines
  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  const step = Math.max(2.5, Math.min(4, h / 65));
  for (let sy = y; sy < y + h; sy += step) {
    ctx.fillRect(x, sy, w, 1);
  }

  // Curved glass depth-of-field edge vignette
  const vig = ctx.createRadialGradient(
    x + w * 0.5,
    y + h * 0.48,
    Math.min(w, h) * 0.24,
    x + w * 0.5,
    y + h * 0.5,
    Math.max(w, h) * 0.72
  );
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(
    0.72,
    tint === "nightvision"
      ? "rgba(2, 16, 10, 0.24)"
      : tint === "silver"
      ? "rgba(4, 7, 16, 0.25)"
      : "rgba(12, 8, 5, 0.28)"
  );
  vig.addColorStop(1, "rgba(2, 4, 8, 0.74)");
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);

  // Subtle curved top-left glass specular glare
  const glare = ctx.createLinearGradient(x, y, x + w * 0.45, y + h * 0.42);
  glare.addColorStop(0, "rgba(255, 255, 255, 0.11)");
  glare.addColorStop(0.45, "rgba(255, 255, 255, 0.025)");
  glare.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glare;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.22, y + h * 0.14, w * 0.34, h * 0.18, -0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a finely detailed retro Bakelite CRT television housing inside a scene canvas
 * (curved bezel, chrome rabbit-ear V-antennas, rotary VHF/UHF tuner dials, speaker louvers,
 * and power LED) and returns the inner glass screen rectangle `{ sx, sy, sw, sh }`.
 */
export function drawBakeliteCrtCabinet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: {
    ledColor?: string;
    cabinetTint?: "mahogany" | "charcoal" | "bronze";
    withAntennas?: boolean;
  }
): { sx: number; sy: number; sw: number; sh: number } {
  const ledColor = opts?.ledColor ?? "#34D399";
  const tint = opts?.cabinetTint ?? "mahogany";
  const withAntennas = opts?.withAntennas !== false;

  ctx.save();

  // 1. Chrome Rabbit-Ear Dipole Antennas atop cabinet
  if (withAntennas) {
    const baseCx = x + w * 0.46;
    const baseY = y;
    const antLen = Math.min(26, h * 0.26);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(baseCx - 4, baseY);
    ctx.lineTo(baseCx - antLen * 0.85, baseY - antLen);
    ctx.moveTo(baseCx + 4, baseY);
    ctx.lineTo(baseCx + antLen * 0.95, baseY - antLen * 0.92);
    ctx.stroke();

    // Silver dipole tips
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.arc(baseCx - antLen * 0.85, baseY - antLen, 2, 0, Math.PI * 2);
    ctx.arc(baseCx + antLen * 0.95, baseY - antLen * 0.92, 2, 0, Math.PI * 2);
    ctx.fill();

    // Antenna base dome
    ctx.fillStyle = "#3A261B";
    ctx.beginPath();
    ctx.ellipse(baseCx, baseY + 1, 10, 3.8, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // 2. Sculpted Bakelite Cabinet Shell with subtle bevel gradient
  const cabGrad = ctx.createLinearGradient(x, y, x, y + h);
  if (tint === "charcoal") {
    cabGrad.addColorStop(0, "#2B3242");
    cabGrad.addColorStop(0.5, "#191E2A");
    cabGrad.addColorStop(1, "#0E121B");
  } else if (tint === "bronze") {
    cabGrad.addColorStop(0, "#3D2B1D");
    cabGrad.addColorStop(0.5, "#261A11");
    cabGrad.addColorStop(1, "#160F09");
  } else {
    cabGrad.addColorStop(0, "#3B241A");
    cabGrad.addColorStop(0.5, "#241610");
    cabGrad.addColorStop(1, "#140C09");
  }

  ctx.fillStyle = cabGrad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();

  ctx.strokeStyle =
    tint === "charcoal" ? "#475569" : tint === "bronze" ? "#926234" : "#8B5A3C";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Top specular rim highlight
  ctx.strokeStyle = "rgba(254, 243, 199, 0.2)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 2);
  ctx.lineTo(x + w - 12, y + 2);
  ctx.stroke();

  // 3. Compute Inner Curved Phosphor Screen Rect + Right Control Column
  const pad = Math.max(8, Math.round(w * 0.045));
  const panelW = Math.max(24, Math.round(w * 0.17));
  const sx = x + pad;
  const sy = y + pad;
  const sw = w - pad * 2.4 - panelW;
  const sh = h - pad * 2;

  // Recessed outer bezel shadow well
  ctx.fillStyle = "#08090C";
  ctx.beginPath();
  ctx.roundRect(sx - 3, sy - 3, sw + 6, sh + 6, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(180, 140, 95, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // 4. Right Control Escutcheon (Rotary VHF/UHF Dials + Speaker Louvers + Power LED)
  const px = sx + sw + pad * 0.55;
  const py = sy;
  const pw = panelW;
  const ph = sh;

  ctx.fillStyle = "rgba(10, 12, 16, 0.68)";
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 4);
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  const dialCx = px + pw * 0.5;
  const dialR = Math.min(7, pw * 0.34);

  // VHF & UHF Knurled Rotary Tuner Dials
  const drawDial = (cy: number, angle: number) => {
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(dialCx, cy, dialR + 1.2, 0, Math.PI * 2);
    ctx.fill();

    const dg = ctx.createRadialGradient(
      dialCx - 1.5,
      cy - 1.5,
      1,
      dialCx,
      cy,
      dialR
    );
    dg.addColorStop(0, "#FDE68A");
    dg.addColorStop(0.55, "#B45309");
    dg.addColorStop(1, "#451A03");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dialCx, cy, dialR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(dialCx, cy);
    ctx.lineTo(
      dialCx + Math.cos(angle) * (dialR - 1),
      cy + Math.sin(angle) * (dialR - 1)
    );
    ctx.stroke();
  };

  drawDial(py + ph * 0.22, -0.75);
  drawDial(py + ph * 0.45, 2.35);

  // Speaker Grille Louvers
  ctx.strokeStyle = "rgba(180, 140, 100, 0.45)";
  ctx.lineWidth = 1.1;
  const louverStart = py + ph * 0.62;
  const louverStep = Math.max(3.5, ph * 0.065);
  for (let i = 0; i < 4; i++) {
    const ly = louverStart + i * louverStep;
    if (ly < py + ph - 9) {
      ctx.beginPath();
      ctx.moveTo(px + 3.5, ly);
      ctx.lineTo(px + pw - 3.5, ly);
      ctx.stroke();
    }
  }

  // Power Jewel LED
  ctx.fillStyle = ledColor;
  ctx.beginPath();
  ctx.arc(dialCx, py + ph - 5.5, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  return { sx, sy, sw, sh };
}

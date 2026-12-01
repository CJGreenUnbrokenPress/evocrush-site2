/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useId } from "react";

export type SanctumEngineId = "heart" | "hand" | "brain";

export const SANCTUM_ENGINE_PALETTE: Record<
  SanctumEngineId,
  {
    core: string;
    glow: string;
    deep: string;
    tint: string;
    spark: string;
    label: string;
    roman: string;
  }
> = {
  heart: {
    core: "#E11D48",
    glow: "#FB7185",
    deep: "#4C0519",
    tint: "#FFE4E6",
    spark: "#FDBA74",
    label: "HEART",
    roman: "I",
  },
  hand: {
    core: "#D97706",
    glow: "#FBBF24",
    deep: "#451A03",
    tint: "#FEF3C7",
    spark: "#FDE68A",
    label: "HANDS",
    roman: "II",
  },
  brain: {
    core: "#0284C7",
    glow: "#22D3EE",
    deep: "#082F49",
    tint: "#CFFAFE",
    spark: "#67E8F9",
    label: "BRAIN",
    roman: "III",
  },
};

export const SANCTUM_ENGINE_CLASS: Record<SanctumEngineId, string> = {
  heart: "engine-heart",
  hand: "engine-hands",
  brain: "engine-brain",
};

/* ========================================================================= */
/* 1. CANONICAL THREE-ENGINE SANCTUM ICONS (EXACT 4-SITE SVG STANDARD)       */
/* ========================================================================= */

interface SanctumEngineIconProps {
  id: SanctumEngineId;
  size?: number;
  lit?: boolean;
  unlocked?: boolean;
  className?: string;
}

export const SanctumEngineIcon: React.FC<SanctumEngineIconProps> = ({
  id,
  size,
  lit = true,
  unlocked = false,
  className = "",
}) => {
  const palette = SANCTUM_ENGINE_PALETTE[id];
  const colorStyle: React.CSSProperties = {
    ...(size !== undefined ? { width: size, height: size } : {}),
    color: lit || unlocked ? palette.glow : "#64748B",
    filter:
      unlocked
        ? `drop-shadow(0 0 6px ${palette.glow})`
        : lit
        ? `drop-shadow(0 0 4px ${palette.core})`
        : undefined,
  };

  if (id === "heart") {
    return (
      <svg
        width={size}
        height={size}
        className={`sanctum-icon sanctum-icon-heart ${className}`.trim()}
        viewBox="0 0 64 64"
        fill="none"
        style={colorStyle}
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.55"
        />
        <circle
          cx="32"
          cy="32"
          r="23.5"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.35"
        />
        <polygon points="32,7 34.5,11.5 32,16 29.5,11.5" fill="currentColor" />
        <path
          d="M32 50C32 50 14 37.5 14 24.5C14 18.5 18.8 14 24.5 14C28.1 14 30.8 16.1 32 18.8C33.2 16.1 35.9 14 39.5 14C45.2 14 50 18.5 50 24.5C50 37.5 32 50 32 50Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 30H25L28 23L32 37L36 26L39 30H46"
          stroke={lit || unlocked ? "#FFE4E6" : "#94A3B8"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === "hand") {
    return (
      <svg
        width={size}
        height={size}
        className={`sanctum-icon sanctum-icon-hands ${className}`.trim()}
        viewBox="0 0 64 64"
        fill="none"
        style={colorStyle}
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="27.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeDasharray="6 4"
          opacity="0.7"
        />
        <circle
          cx="32"
          cy="32"
          r="23"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.35"
        />
        <path
          d="M23 35V22.5C23 21.1 24.1 20 25.5 20C26.9 20 28 21.1 28 22.5V30M28 29V18.5C28 17.1 29.1 16 30.5 16C31.9 16 33 17.1 33 18.5V29M33 29V19.5C33 18.1 34.1 17 35.5 17C36.9 17 38 18.1 38 19.5V30M38 30V23.5C38 22.1 39.1 21 40.5 21C41.9 21 43 22.1 43 23.5V36.5C43 43.4 38.2 48 31.5 48C25.5 48 21 44 19.5 38.5L17.5 31.5C17.1 30.1 18 28.7 19.4 28.4C20.8 28.1 22.1 29 22.6 30.4L23 32"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon
          points="26,37 38,37 36,41 40,44 24,44 28,41"
          fill={lit || unlocked ? "#FEF3C7" : "#94A3B8"}
          opacity="0.92"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      className={`sanctum-icon sanctum-icon-brain ${className}`.trim()}
      viewBox="0 0 64 64"
      fill="none"
      style={colorStyle}
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="3 4"
        opacity="0.6"
      />
      <circle
        cx="32"
        cy="32"
        r="23.5"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.35"
      />
      <circle cx="32" cy="10.5" r="2.2" fill={lit || unlocked ? "#CFFAFE" : "#94A3B8"} />
      <circle cx="21" cy="14" r="1.8" fill="currentColor" />
      <circle cx="43" cy="14" r="1.8" fill="currentColor" />
      <path
        d="M30.5 18C25 18 21 21 20.5 25.5C17.5 26.8 16 30 16.5 33.5C17 37 19.5 39.5 22 40.5C22.5 44.5 26 47 30.5 47V18Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M33.5 18C39 18 43 21 43.5 25.5C46.5 26.8 48 30 47.5 33.5C47 37 44.5 39.5 42 40.5C41.5 44.5 38 47 33.5 47V18Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 32Q32 25.5 40.5 32Q32 38.5 23.5 32Z"
        fill={lit || unlocked ? "#082F49" : "#1E293B"}
        stroke={lit || unlocked ? "#CFFAFE" : "#94A3B8"}
        strokeWidth="1.8"
      />
      <polygon
        points="32,28.8 34.6,32 32,35.2 29.4,32"
        fill={lit || unlocked ? "#67E8F9" : "#94A3B8"}
      />
    </svg>
  );
};

/* ========================================================================= */
/* 1B. CANONICAL NETWORKED DECOY / DETOUR ROUTE ICONS (ROUTE A & ROUTE B)    */
/* ========================================================================= */

export type SanctumDecoyVariant = "rift" | "shaft";

interface SanctumDecoyIconProps {
  variant: SanctumDecoyVariant;
  size?: number;
  className?: string;
}

export const SanctumDecoyIcon: React.FC<SanctumDecoyIconProps> = ({
  variant,
  size,
  className = "",
}) => {
  const sizeStyle: React.CSSProperties | undefined =
    size !== undefined ? { width: size, height: size } : undefined;

  if (variant === "rift") {
    return (
      <svg
        width={size}
        height={size}
        style={sizeStyle}
        className={`sanctum-decoy-icon ${className}`.trim()}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <polygon
          points="32,5 59,32 32,59 5,32"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="32,11 53,32 32,53 11,32"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.55"
        />
        <path
          d="M32 46V33M32 33L22 24M32 33L42 24"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="22,29 22,24 27,24"
          stroke="#DDD6FE"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="37,24 42,24 42,29"
          stroke="#DDD6FE"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="16" r="1.6" fill="currentColor" />
        <circle cx="32" cy="48" r="1.6" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      style={sizeStyle}
      className={`sanctum-decoy-icon ${className}`.trim()}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="21,7 43,7 57,21 57,43 43,57 21,57 7,43 7,21"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="23,12 41,12 52,23 52,41 41,52 23,52 12,41 12,23"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.45"
      />
      <path
        d="M24 18V46M32 16V48M40 18V46M19 26H45M19 38H45"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <rect
        x="28.5"
        y="28.5"
        width="7"
        height="7"
        rx="1"
        fill="#0B0D13"
        stroke="#ECFCCB"
        strokeWidth="1.8"
      />
    </svg>
  );
};

/* ========================================================================= */
/* 2. OBSIDIAN SANCTUM MEDALLION (CANONICAL ICON SET IN CARVED STONE FRAME)  */
/* ========================================================================= */

interface SanctumEngineMedallionProps {
  id: SanctumEngineId;
  lit?: boolean;
  unlocked?: boolean;
  size?: number;
  className?: string;
}

export const SanctumEngineMedallion: React.FC<SanctumEngineMedallionProps> = ({
  id,
  lit = true,
  unlocked = false,
  size = 56,
  className = "",
}) => {
  const palette = SANCTUM_ENGINE_PALETTE[id];
  const isActive = lit || unlocked;
  const iconSize = Math.round(size * 0.78);

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 ${className}`.trim()}
      style={{
        width: size,
        height: size,
        background: isActive
          ? `radial-gradient(circle at 38% 30%, ${palette.deep} 0%, var(--sanctum-obsidian-bg, #0B0D13) 82%)`
          : "radial-gradient(circle at 38% 30%, #161925 0%, #0B0D13 85%)",
        border: `2px solid ${
          unlocked
            ? "#34D399"
            : isActive
            ? palette.core
            : "var(--sanctum-stone-bevel, #2A3042)"
        }`,
        boxShadow: unlocked
          ? `inset 0 1px 0 rgba(255,255,255,0.22), 0 0 18px rgba(52, 211, 153, 0.35), 0 0 10px ${palette.core}55`
          : isActive
          ? `inset 0 1px 0 rgba(255,255,255,0.16), 0 0 18px ${palette.core}44`
          : "inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
      aria-hidden="true"
    >
      {/* Subtle 4-point iron rivets around obsidian bezel */}
      <span
        className="pointer-events-none absolute top-[2px] left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full"
        style={{
          backgroundColor: isActive ? palette.glow : "#475569",
          opacity: 0.75,
        }}
      />
      <span
        className="pointer-events-none absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full"
        style={{
          backgroundColor: isActive ? palette.glow : "#475569",
          opacity: 0.75,
        }}
      />
      <SanctumEngineIcon
        id={id}
        size={iconSize}
        lit={lit}
        unlocked={unlocked}
      />
    </div>
  );
};

/* ========================================================================= */
/* 3. CANONICAL ARCHED OBSIDIAN SANCTUM DOORWAY SVG (3 REFERENCE PLATES)     */
/* ========================================================================= */

interface SanctumEngineDoorwayProps {
  id: SanctumEngineId;
  lit?: boolean;
  unlocked?: boolean;
  calmLights?: boolean;
  width?: number;
  className?: string;
}

export const SanctumEngineDoorway: React.FC<SanctumEngineDoorwayProps> = ({
  id,
  lit = true,
  unlocked = false,
  calmLights = false,
  width = 128,
  className = "",
}) => {
  const rawUid = useId().replace(/:/g, "");
  const uid = `sd_${id}_${rawUid}`;
  const palette = SANCTUM_ENGINE_PALETTE[id];
  const isActive = lit || unlocked;
  const strokePrimary = isActive ? palette.glow : "#64748B";
  const strokeCore = isActive ? palette.core : "#334155";
  const height = Math.round(width * 1.28);

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`.trim()}
      style={{ width, height }}
      aria-hidden="true"
    >
      {isActive && (
        <span
          className={`pointer-events-none absolute -inset-2 rounded-full blur-xl ${
            calmLights ? "opacity-60" : "sanctum-aura-breathe"
          }`}
          style={{
            background: `radial-gradient(circle at 50% 52%, ${palette.glow}66 0%, ${palette.core}38 44%, transparent 72%)`,
          }}
        />
      )}
      <svg
        width={width}
        height={height}
        viewBox="0 0 220 282"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 block"
      >
      <defs>
        <linearGradient id={`${uid}_stone`} x1="18" y1="10" x2="202" y2="275" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A3042" />
          <stop offset="48%" stopColor="#161925" />
          <stop offset="100%" stopColor="#0B0D13" />
        </linearGradient>

        <linearGradient id={`${uid}_leaf`} x1="110" y1="64" x2="110" y2="262" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1A1F30" />
          <stop offset="55%" stopColor="#10131E" />
          <stop offset="100%" stopColor="#080A10" />
        </linearGradient>

        <radialGradient id={`${uid}_aura`} cx="50%" cy="56%" r="48%">
          <stop offset="0%" stopColor={palette.glow} stopOpacity={isActive ? "0.7" : "0.08"} />
          <stop offset="45%" stopColor={palette.core} stopOpacity={isActive ? "0.34" : "0.04"} />
          <stop offset="100%" stopColor={palette.deep} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${uid}_medallion`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor={isActive ? palette.deep : "#161925"} />
          <stop offset="100%" stopColor="#080A10" />
        </radialGradient>

        <filter id={`${uid}_glow`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer Arch Stone Silhouette */}
      <path
        d="M24 128 C24 62 60 22 110 22 C160 22 196 62 196 128 L196 270 L24 270 Z"
        fill={`url(#${uid}_stone)`}
        stroke="#05070B"
        strokeWidth="3.5"
      />

      {/* Arch Outer Rim Lighting Highlight matching Engine Core */}
      <path
        d="M27 124 C27 64 62 25 110 25 C158 25 193 64 193 124"
        stroke={isActive ? palette.core : "#334155"}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity={isActive ? 0.85 : 0.45}
      />

      {/* Segmented Voussoir Arch Cuts */}
      <g stroke="#080A10" strokeWidth="2.2" opacity="0.88">
        <line x1="42" y1="68" x2="62" y2="82" />
        <line x1="65" y1="42" x2="78" y2="62" />
        <line x1="178" y1="68" x2="158" y2="82" />
        <line x1="155" y1="42" x2="142" y2="62" />
      </g>

      {/* Subtle Carved Arch Runes (Crimson for Heart, Forge Trim for Hands, Cyan for Brain) */}
      <g
        stroke={strokePrimary}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={isActive ? 0.82 : 0.25}
      >
        {id === "hand" ? (
          <>
            <path d="M40 94 C44 74 56 58 72 48" strokeDasharray="7 5" />
            <path d="M180 94 C176 74 164 58 148 48" strokeDasharray="7 5" />
          </>
        ) : (
          <>
            {/* Left arch glyphs */}
            <path d="M38 106 L42 98 L46 106 M40 103 H44" />
            <path d="M48 86 L55 79 M50 81 L55 86" />
            <path d="M62 66 L67 59 L70 67" />
            {/* Right arch glyphs */}
            <path d="M150 67 L153 59 L158 66" />
            <path d="M165 86 L170 81 M165 79 L172 86" />
            <path d="M174 106 L178 98 L182 106 M176 103 H180" />
          </>
        )}
      </g>

      {/* Inner Double-Leaf Iron Doorway Frame */}
      <path
        d="M52 132 C52 84 76 58 110 58 C144 58 168 84 168 132 L168 262 L52 262 Z"
        fill={`url(#${uid}_leaf)`}
        stroke="#2A3042"
        strokeWidth="2.5"
      />

      {/* Ambient Engine Core Aura behind central veins */}
      <path
        d="M54 132 C54 86 78 60 110 60 C142 60 166 86 166 132 L166 260 L54 260 Z"
        fill={`url(#${uid}_aura)`}
      />

      {/* Double-Door Center Seam + Riveted Iron Trim */}
      <line x1="110" y1="60" x2="110" y2="260" stroke="#05070B" strokeWidth="3.5" />
      <line x1="106" y1="62" x2="106" y2="258" stroke="#2A3042" strokeWidth="1.2" opacity="0.7" />
      <line x1="114" y1="62" x2="114" y2="258" stroke="#2A3042" strokeWidth="1.2" opacity="0.7" />
      {/* Horizontal Cross-Brace */}
      <rect x="53" y="156" width="114" height="8" fill="#1A1F30" stroke="#080A10" strokeWidth="1.5" />
      {/* Bottom Iron Threshold Plate */}
      <rect x="52" y="252" width="116" height="10" fill="#161925" stroke="#080A10" strokeWidth="1.6" />

      {/* Four Gothic Recessed Door Panel Outlines */}
      <path
        d="M61 149 L61 130 C61 98 78 78 99 73 L99 149 Z"
        stroke="#2A3042"
        strokeWidth="1.6"
        fill="none"
      />
      <path
        d="M159 149 L159 130 C159 98 142 78 121 73 L121 149 Z"
        stroke="#2A3042"
        strokeWidth="1.6"
        fill="none"
      />
      <path
        d="M61 171 L99 171 L99 246 L61 246 Z"
        stroke="#2A3042"
        strokeWidth="1.6"
        fill="none"
      />
      <path
        d="M121 171 L159 171 L159 246 L121 246 Z"
        stroke="#2A3042"
        strokeWidth="1.6"
        fill="none"
      />

      {/* Radiating Glowing Veins / Forge Roots / Neural Dendrites across all 4 panels */}
      <g
        className={isActive && !calmLights ? "sanctum-vein-glow" : ""}
        stroke={strokePrimary}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={isActive ? `url(#${uid}_glow)` : undefined}
        opacity={isActive ? 0.92 : 0.2}
      >
        {/* Upper-left branches */}
        <path d="M96 132 C88 118 82 104 80 86" strokeWidth="2.4" />
        <path d="M88 117 C78 112 72 106 67 98" strokeWidth="1.7" />
        <path d="M84 102 C88 94 92 88 94 82" strokeWidth="1.4" />
        <path d="M84 138 C74 134 68 129 63 122" strokeWidth="1.5" />

        {/* Upper-right branches */}
        <path d="M124 132 C132 118 138 104 140 86" strokeWidth="2.4" />
        <path d="M132 117 C142 112 148 106 153 98" strokeWidth="1.7" />
        <path d="M136 102 C132 94 128 88 126 82" strokeWidth="1.4" />
        <path d="M136 138 C146 134 152 129 157 122" strokeWidth="1.5" />

        {/* Lower-left branches */}
        <path d="M94 188 C86 202 81 218 80 238" strokeWidth="2.3" />
        <path d="M85 206 C76 211 70 218 65 227" strokeWidth="1.6" />
        <path d="M82 184 C73 188 67 194 63 201" strokeWidth="1.5" />

        {/* Lower-right branches */}
        <path d="M126 188 C134 202 139 218 140 238" strokeWidth="2.3" />
        <path d="M135 206 C144 211 150 218 155 227" strokeWidth="1.6" />
        <path d="M138 184 C147 188 153 194 157 201" strokeWidth="1.5" />
      </g>

      {/* Ambient Floating Ember / Forge / Synapse Sparks */}
      {isActive && (
        <g fill={palette.spark} opacity="0.9">
          <circle cx="72" cy="112" r="1.8" />
          <circle cx="147" cy="109" r="1.7" />
          <circle cx="151" cy="212" r="2.1" />
          <circle cx="69" cy="216" r="1.7" />
          <circle cx="141" cy="236" r="1.5" />
          <circle cx="88" cy="229" r="1.4" />
        </g>
      )}

      {/* Iron Rivets down door leaves */}
      <g fill="#475569" stroke="#080A10" strokeWidth="0.9">
        {[76, 94, 112, 198, 218, 238].map((ry) => (
          <React.Fragment key={ry}>
            <circle cx="105" cy={ry} r="1.8" />
            <circle cx="115" cy={ry} r="1.8" />
          </React.Fragment>
        ))}
        {[70, 90, 130, 150].map((rx) => (
          <circle key={rx} cx={rx} cy="257" r="1.8" />
        ))}
      </g>

      {/* Left & Right Carved Obsidian Pillars with Capitals & Heavy Plinths */}
      <g>
        {/* Left Pillar Capital */}
        <rect x="13" y="122" width="44" height="12" rx="2" fill="#2A3042" stroke="#05070B" strokeWidth="2.4" />
        <rect x="17" y="134" width="36" height="8" fill="#161925" stroke="#05070B" strokeWidth="2" />
        {/* Left Pillar Shaft */}
        <rect x="19" y="142" width="32" height="94" fill={`url(#${uid}_stone)`} stroke="#05070B" strokeWidth="2.4" />
        {/* Left Pillar Glowing Rune Strip */}
        <g stroke={strokePrimary} strokeWidth="1.4" opacity={isActive ? 0.72 : 0.2} strokeLinecap="round">
          <path d="M31 160 L35 154 L39 160" />
          <path d="M32 178 H38 M35 174 V184" />
          <path d="M31 198 L39 205 M39 198 L31 205" />
        </g>
        {/* Left Pillar Plinth Base */}
        <rect x="15" y="236" width="40" height="11" rx="2" fill="#2A3042" stroke="#05070B" strokeWidth="2.2" />
        <rect x="12" y="247" width="44" height="24" rx="2.5" fill="#161925" stroke="#05070B" strokeWidth="2.6" />

        {/* Right Pillar Capital */}
        <rect x="163" y="122" width="44" height="12" rx="2" fill="#2A3042" stroke="#05070B" strokeWidth="2.4" />
        <rect x="167" y="134" width="36" height="8" fill="#161925" stroke="#05070B" strokeWidth="2" />
        {/* Right Pillar Shaft */}
        <rect x="169" y="142" width="32" height="94" fill={`url(#${uid}_stone)`} stroke="#05070B" strokeWidth="2.4" />
        {/* Right Pillar Glowing Rune Strip */}
        <g stroke={strokePrimary} strokeWidth="1.4" opacity={isActive ? 0.72 : 0.2} strokeLinecap="round">
          <path d="M181 160 L185 154 L189 160" />
          <path d="M182 178 H188 M185 174 V184" />
          <path d="M181 198 L189 205 M189 198 L181 205" />
        </g>
        {/* Right Pillar Plinth Base */}
        <rect x="165" y="236" width="40" height="11" rx="2" fill="#2A3042" stroke="#05070B" strokeWidth="2.2" />
        <rect x="164" y="247" width="44" height="24" rx="2.5" fill="#161925" stroke="#05070B" strokeWidth="2.6" />
      </g>

      {/* Top Keystone Plaque with Miniature Glowing Engine Crest */}
      <g>
        <polygon
          points="82,11 138,11 129,56 91,56"
          fill="#2A3042"
          stroke="#05070B"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <polygon
          points="88,16 132,16 125,51 95,51"
          fill={isActive ? palette.deep : "#0B0D13"}
          stroke={strokeCore}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Miniature Keystone Emblem (scaled canonical icon) */}
        <g transform="translate(95 19) scale(0.47)">
          <g style={{ color: strokePrimary }}>
            {id === "heart" && (
              <>
                <polygon points="32,7 34.5,11.5 32,16 29.5,11.5" fill="currentColor" />
                <path
                  d="M32 50C32 50 14 37.5 14 24.5C14 18.5 18.8 14 24.5 14C28.1 14 30.8 16.1 32 18.8C33.2 16.1 35.9 14 39.5 14C45.2 14 50 18.5 50 24.5C50 37.5 32 50 32 50Z"
                  fill="currentColor"
                  fillOpacity="0.3"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M18 30H25L28 23L32 37L36 26L39 30H46"
                  stroke={isActive ? "#FFE4E6" : "#94A3B8"}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}
            {id === "hand" && (
              <>
                <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="2.8" strokeDasharray="6 4" opacity="0.8" />
                <path
                  d="M23 35V22.5C23 21.1 24.1 20 25.5 20C26.9 20 28 21.1 28 22.5V30M28 29V18.5C28 17.1 29.1 16 30.5 16C31.9 16 33 17.1 33 18.5V29M33 29V19.5C33 18.1 34.1 17 35.5 17C36.9 17 38 18.1 38 19.5V30M38 30V23.5C38 22.1 39.1 21 40.5 21C41.9 21 43 22.1 43 23.5V36.5C43 43.4 38.2 48 31.5 48C25.5 48 21 44 19.5 38.5L17.5 31.5C17.1 30.1 18 28.7 19.4 28.4C20.8 28.1 22.1 29 22.6 30.4L23 32"
                  fill="currentColor"
                  fillOpacity="0.28"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polygon points="26,37 38,37 36,41 40,44 24,44 28,41" fill={isActive ? "#FEF3C7" : "#94A3B8"} />
              </>
            )}
            {id === "brain" && (
              <>
                <circle cx="32" cy="10.5" r="2.6" fill={isActive ? "#CFFAFE" : "#94A3B8"} />
                <circle cx="21" cy="14" r="2.2" fill="currentColor" />
                <circle cx="43" cy="14" r="2.2" fill="currentColor" />
                <path
                  d="M30.5 18C25 18 21 21 20.5 25.5C17.5 26.8 16 30 16.5 33.5C17 37 19.5 39.5 22 40.5C22.5 44.5 26 47 30.5 47V18Z"
                  fill="currentColor"
                  fillOpacity="0.28"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M33.5 18C39 18 43 21 43.5 25.5C46.5 26.8 48 30 47.5 33.5C47 37 44.5 39.5 42 40.5C41.5 44.5 38 47 33.5 47V18Z"
                  fill="currentColor"
                  fillOpacity="0.28"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M23.5 32Q32 25.5 40.5 32Q32 38.5 23.5 32Z"
                  fill="#082F49"
                  stroke={isActive ? "#CFFAFE" : "#94A3B8"}
                  strokeWidth="2.2"
                />
                <polygon points="32,28.8 34.6,32 32,35.2 29.4,32" fill={isActive ? "#67E8F9" : "#94A3B8"} />
              </>
            )}
          </g>
        </g>
      </g>

      {/* Central Circular Obsidian-Stone Medallion with Canonical Engine Icon */}
      <g>
        {/* Outer stone ring */}
        <circle
          cx="110"
          cy="160"
          r="39"
          fill="#2A3042"
          stroke="#05070B"
          strokeWidth="3"
        />
        {/* Inner glowing bevel ring */}
        <circle
          cx="110"
          cy="160"
          r="33.5"
          fill={`url(#${uid}_medallion)`}
          stroke={unlocked ? "#34D399" : strokeCore}
          strokeWidth="2.6"
        />

        {/* Canonical 64x64 Engine Icon centered inside medallion */}
        <g
          transform="translate(80 130) scale(0.9375)"
          filter={isActive ? `url(#${uid}_glow)` : undefined}
          style={{ color: strokePrimary }}
        >
          {id === "heart" && (
            <>
              <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.55" />
              <circle cx="32" cy="32" r="23.5" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
              <polygon points="32,7 34.5,11.5 32,16 29.5,11.5" fill="currentColor" />
              <path
                d="M32 50C32 50 14 37.5 14 24.5C14 18.5 18.8 14 24.5 14C28.1 14 30.8 16.1 32 18.8C33.2 16.1 35.9 14 39.5 14C45.2 14 50 18.5 50 24.5C50 37.5 32 50 32 50Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M18 30H25L28 23L32 37L36 26L39 30H46"
                stroke={isActive ? "#FFE4E6" : "#94A3B8"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {id === "hand" && (
            <>
              <circle cx="32" cy="32" r="27.5" stroke="currentColor" strokeWidth="2.4" strokeDasharray="6 4" opacity="0.7" />
              <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
              <path
                d="M23 35V22.5C23 21.1 24.1 20 25.5 20C26.9 20 28 21.1 28 22.5V30M28 29V18.5C28 17.1 29.1 16 30.5 16C31.9 16 33 17.1 33 18.5V29M33 29V19.5C33 18.1 34.1 17 35.5 17C36.9 17 38 18.1 38 19.5V30M38 30V23.5C38 22.1 39.1 21 40.5 21C41.9 21 43 22.1 43 23.5V36.5C43 43.4 38.2 48 31.5 48C25.5 48 21 44 19.5 38.5L17.5 31.5C17.1 30.1 18 28.7 19.4 28.4C20.8 28.1 22.1 29 22.6 30.4L23 32"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon
                points="26,37 38,37 36,41 40,44 24,44 28,41"
                fill={isActive ? "#FEF3C7" : "#94A3B8"}
                opacity="0.92"
              />
            </>
          )}

          {id === "brain" && (
            <>
              <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />
              <circle cx="32" cy="32" r="23.5" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
              <circle cx="32" cy="10.5" r="2.2" fill={isActive ? "#CFFAFE" : "#94A3B8"} />
              <circle cx="21" cy="14" r="1.8" fill="currentColor" />
              <circle cx="43" cy="14" r="1.8" fill="currentColor" />
              <path
                d="M30.5 18C25 18 21 21 20.5 25.5C17.5 26.8 16 30 16.5 33.5C17 37 19.5 39.5 22 40.5C22.5 44.5 26 47 30.5 47V18Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M33.5 18C39 18 43 21 43.5 25.5C46.5 26.8 48 30 47.5 33.5C47 37 44.5 39.5 42 40.5C41.5 44.5 38 47 33.5 47V18Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M23.5 32Q32 25.5 40.5 32Q32 38.5 23.5 32Z"
                fill={isActive ? "#082F49" : "#1E293B"}
                stroke={isActive ? "#CFFAFE" : "#94A3B8"}
                strokeWidth="1.8"
              />
              <polygon
                points="32,28.8 34.6,32 32,35.2 29.4,32"
                fill={isActive ? "#67E8F9" : "#94A3B8"}
              />
            </>
          )}
        </g>
      </g>
      </svg>
    </div>
  );
};

/* ========================================================================= */
/* 4. STANDARDIZED HUD SHARD / ENGINE SOCKET INDICATOR BADGE                 */
/* ========================================================================= */

interface SanctumShardBadgeProps {
  id: SanctumEngineId;
  label: string;
  statusText: string;
  unlocked: boolean;
  className?: string;
}

export const SanctumShardBadge: React.FC<SanctumShardBadgeProps> = ({
  id,
  label,
  statusText,
  unlocked,
  className = "",
}) => {
  const palette = SANCTUM_ENGINE_PALETTE[id];

  return (
    <span
      className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-colors ${className}`.trim()}
      style={{
        backgroundColor: unlocked
          ? `${palette.deep}CC`
          : "var(--sanctum-obsidian-bg, #0B0D13)",
        borderColor: unlocked
          ? palette.glow
          : "var(--sanctum-stone-bevel, #2A3042)",
        boxShadow: unlocked ? `0 0 14px ${palette.core}44` : undefined,
      }}
    >
      <SanctumEngineIcon
        id={id}
        size={18}
        lit={unlocked}
        unlocked={unlocked}
      />
      <span
        className="text-xs font-bold tracking-wide"
        style={{ color: unlocked ? palette.tint : "#CBD5E1" }}
      >
        {label}
      </span>
      <span
        className="text-[11px] font-mono font-semibold"
        style={{ color: unlocked ? "#6EE7B7" : "#94A3B8" }}
      >
        {statusText}
      </span>
    </span>
  );
};

/* ========================================================================= */
/* 5. COMPACT THREE-ENGINE SANCTUM HUD SHARD STRIP (HEART / HANDS / BRAIN)   */
/* ========================================================================= */

interface SanctumHudShardStripProps {
  heartUnlocked: boolean;
  handUnlocked: boolean;
  brainUnlocked: boolean;
  iconSize?: number;
  className?: string;
}

export const SanctumHudShardStrip: React.FC<SanctumHudShardStripProps> = ({
  heartUnlocked,
  handUnlocked,
  brainUnlocked,
  iconSize = 16,
  className = "",
}) => {
  const entries: Array<{ id: SanctumEngineId; unlocked: boolean }> = [
    { id: "heart", unlocked: heartUnlocked },
    { id: "hand", unlocked: handUnlocked },
    { id: "brain", unlocked: brainUnlocked },
  ];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border ${className}`.trim()}
      style={{
        backgroundColor: "var(--sanctum-obsidian-bg, #0B0D13)",
        borderColor: "var(--sanctum-stone-bevel, #2A3042)",
      }}
      aria-label={`Sanctum Engines: Heart ${heartUnlocked ? "unlocked" : "sealed"}, Hands ${handUnlocked ? "unlocked" : "sealed"}, Brain ${brainUnlocked ? "unlocked" : "sealed"}`}
    >
      {entries.map(({ id, unlocked }) => {
        const palette = SANCTUM_ENGINE_PALETTE[id];
        return (
          <span
            key={id}
            title={`Engine ${palette.roman}: ${palette.label} (${unlocked ? "Unlocked" : "Sealed"})`}
            className="inline-flex items-center justify-center rounded-full p-0.5 transition-all"
            style={{
              backgroundColor: unlocked ? `${palette.deep}E6` : "#161925",
              border: `1px solid ${unlocked ? palette.glow : "#2A3042"}`,
              boxShadow: unlocked ? `0 0 8px ${palette.core}66` : undefined,
            }}
          >
            <SanctumEngineIcon
              id={id}
              size={iconSize}
              lit={unlocked}
              unlocked={unlocked}
            />
          </span>
        );
      })}
    </span>
  );
};


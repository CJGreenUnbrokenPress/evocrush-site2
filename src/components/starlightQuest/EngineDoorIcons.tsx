/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React from "react";
import { DoorEngineId } from "../../config/evoCrushGateConfig";
import { SanctumEngineMedallion } from "../SanctumEnginePrimitives";

/**
 * Canonical Three-Engine Sanctum medallion icons for the Drive-In Exit Doors & Chambers:
 * - Engine I: HEART (Crimson Pulse & Ember)
 * - Engine II: HANDS (Forged Amber-Brass & Gold)
 * - Engine III: BRAIN (Electric Cobalt-Teal & Cyan)
 */
export const DriveInEngineIcon: React.FC<{
  id: DoorEngineId;
  lit: boolean;
  verified: boolean;
  size?: number;
}> = ({ id, lit, verified, size = 58 }) => (
  <SanctumEngineMedallion
    id={id}
    lit={lit}
    unlocked={verified}
    size={size}
  />
);

/**
 * Clickable Easter Egg #1: Hey Clanker "Winter Acorns — Enough Is Enough" Glass Jar
 */
export const WinterAcornsJarSvg: React.FC<{ size?: number }> = ({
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
    {/* Tin Jar Lid */}
    <rect
      x="20"
      y="9"
      width="24"
      height="6"
      rx="2"
      fill="#b45309"
      stroke="#fde68a"
      strokeWidth="1.5"
    />
    <rect x="22" y="15" width="20" height="3.5" fill="#78350f" />
    {/* Glass Jar Body */}
    <rect
      x="14"
      y="18.5"
      width="36"
      height="37"
      rx="8"
      fill="#1e293b"
      fillOpacity="0.88"
      stroke="#94a3b8"
      strokeWidth="1.8"
    />
    {/* Acorns inside the jar */}
    <ellipse cx="24" cy="44" rx="5.5" ry="6" fill="#a16207" />
    <path d="M18.5 41.5C20 37.5 28 37.5 29.5 41.5Z" fill="#713f12" />
    <ellipse cx="38" cy="45" rx="5.5" ry="6" fill="#b45309" />
    <path d="M32.5 42.5C34 38.5 42 38.5 43.5 42.5Z" fill="#78350f" />
    <ellipse cx="31" cy="35" rx="5.2" ry="5.5" fill="#ca8a04" />
    <path d="M25.8 32.8C27.2 29 34.8 29 36.2 32.8Z" fill="#713f12" />
    {/* Vintage Paper Label */}
    <rect
      x="18"
      y="24"
      width="28"
      height="13"
      rx="2"
      fill="#fef3c7"
      stroke="#b45309"
      strokeWidth="1.2"
    />
    <line x1="22" y1="28.5" x2="42" y2="28.5" stroke="#78350f" strokeWidth="1.5" />
    <line x1="24" y1="32.5" x2="40" y2="32.5" stroke="#b45309" strokeWidth="1.2" />
    {/* Glass Highlight */}
    <path
      d="M18 22V48"
      stroke="#ffffff"
      strokeOpacity="0.28"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Clickable Easter Egg #2: Cold-Iron Unbroken Mark Anvil Token
 */
export const UnbrokenAnvilTokenSvg: React.FC<{ size?: number }> = ({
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
      fill="#1e293b"
      stroke="#94a3b8"
      strokeWidth="2.4"
    />
    <circle
      cx="32"
      cy="32"
      r="22"
      fill="#0f172a"
      stroke="#d97706"
      strokeWidth="1.2"
      strokeDasharray="2.5 2.5"
    />
    {/* Forged Anvil Silhouette */}
    <path
      d="M16 27H47C47 32 42 34.5 38 35V40H43V44H21V40H26V35C22 34.5 18 32 16 27Z"
      fill="#64748b"
      stroke="#e2e8f0"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Forge Spark Above Anvil */}
    <path
      d="M32 15L33.8 20.2L39 22L33.8 23.8L32 29L30.2 23.8L25 22L30.2 20.2L32 15Z"
      fill="#fbbf24"
    />
  </svg>
);

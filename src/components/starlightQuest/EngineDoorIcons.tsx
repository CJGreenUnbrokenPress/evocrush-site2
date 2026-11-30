/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React from "react";
import { DoorEngineId } from "../../config/evoCrushGateConfig";

/**
 * Custom illustrated SVG icons for the Three Drive-In Exit Doors:
 * - Heart Door: Pulse-Heart & Ember (Crimson pulse trim)
 * - Hand Door: Anvil-Hand & Gear (Forged Amber-Iron trim)
 * - Brain Door: Synapse-Crown & Compass-Eye (Electric Cobalt-Teal trim)
 */
export const DriveInEngineIcon: React.FC<{
  id: DoorEngineId;
  lit: boolean;
  verified: boolean;
  size?: number;
}> = ({ id, lit, verified, size = 58 }) => {
  if (id === "heart") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sqHeartEmber" cx="45%" cy="38%" r="65%">
            <stop offset="0%" stopColor={lit ? "#fecdd3" : "#94a3b8"} />
            <stop offset="45%" stopColor={lit ? "#f43f5e" : "#475569"} />
            <stop offset="100%" stopColor={lit ? "#881337" : "#1e293b"} />
          </radialGradient>
        </defs>
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="#190d16"
          stroke={verified ? "#34d399" : lit ? "#fb7185" : "#475569"}
          strokeWidth="2.4"
        />
        <circle
          cx="32"
          cy="32"
          r="24.5"
          stroke={lit ? "#e11d48" : "#334155"}
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        {/* Pulse-Heart Silhouette */}
        <path
          d="M32 49.5C21 41.4 14.5 34.4 14.5 26C14.5 20.5 18.8 16.5 24 16.5C27.4 16.5 30.3 18.4 32 21.1C33.7 18.4 36.6 16.5 40 16.5C45.2 16.5 49.5 20.5 49.5 26C49.5 34.4 43 41.4 32 49.5Z"
          fill="url(#sqHeartEmber)"
          stroke={lit ? "#ffe4e6" : "#64748b"}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Heartbeat Pulse Waveform */}
        <path
          d="M19.5 30H25.2L27.8 24.5L31.4 35.8L34.6 27.6L36.8 30H44.5"
          stroke={lit ? "#fff1f2" : "#cbd5e1"}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Rising Ember Sparks */}
        <circle cx="32" cy="12.5" r="1.8" fill={lit ? "#fda4af" : "#64748b"} />
        <circle cx="24" cy="14" r="1.2" fill={lit ? "#fbbf24" : "#475569"} />
        <circle cx="40" cy="14" r="1.2" fill={lit ? "#fbbf24" : "#475569"} />
      </svg>
    );
  }

  if (id === "hand") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sqHandForge" x1="16" y1="14" x2="48" y2="52">
            <stop offset="0%" stopColor={lit ? "#fef08a" : "#94a3b8"} />
            <stop offset="50%" stopColor={lit ? "#f59e0b" : "#475569"} />
            <stop offset="100%" stopColor={lit ? "#78350f" : "#1e293b"} />
          </linearGradient>
        </defs>
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="#1b140d"
          stroke={verified ? "#34d399" : lit ? "#fbbf24" : "#475569"}
          strokeWidth="2.4"
        />
        {/* Background Precision Gear */}
        <circle
          cx="43"
          cy="22"
          r="7.5"
          fill="none"
          stroke={lit ? "#d97706" : "#475569"}
          strokeWidth="2.4"
          strokeDasharray="3 2.5"
        />
        <circle cx="43" cy="22" r="2.6" fill={lit ? "#fde68a" : "#64748b"} />
        {/* Cold-Iron Anvil Base */}
        <path
          d="M15 44.5H49L45.5 50H18.5L15 44.5Z"
          fill="#334155"
          stroke={lit ? "#fde68a" : "#64748b"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Forged Anvil-Hand Gauntlet */}
        <path
          d="M22 34.5V22C22 20.6 23.1 19.5 24.5 19.5C25.9 19.5 27 20.6 27 22V27.5M27 27.5V18C27 16.6 28.1 15.5 29.5 15.5C30.9 15.5 32 16.6 32 18V27.5M32 27.5V19C32 17.6 33.1 16.5 34.5 16.5C35.9 16.5 37 17.6 37 19V28.5M37 28.5V23.5C37 22.1 38.1 21 39.5 21C40.9 21 42 22.1 42 23.5V35.2C42 39.5 38.6 42.8 34.2 42.8H28C24.2 42.8 21.3 40.1 20.2 36.5L18.1 31.2C17.5 29.8 18.3 28.2 19.8 27.9C21 27.7 22 28.6 22 29.9"
          fill="url(#sqHandForge)"
          stroke={lit ? "#fef3c7" : "#94a3b8"}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="23.5"
          y1="35.8"
          x2="39.5"
          y2="35.8"
          stroke="#451a03"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sqBrainCobalt" cx="48%" cy="38%" r="64%">
          <stop offset="0%" stopColor={lit ? "#99f6e4" : "#94a3b8"} />
          <stop offset="48%" stopColor={lit ? "#0ea5e9" : "#475569"} />
          <stop offset="100%" stopColor={lit ? "#0f172a" : "#1e293b"} />
        </radialGradient>
      </defs>
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="#0a1929"
        stroke={verified ? "#34d399" : lit ? "#2dd4bf" : "#475569"}
        strokeWidth="2.4"
      />
      {/* Synapse Crown Arc */}
      <path
        d="M17 24L23 16L32 20L41 16L47 24"
        stroke={lit ? "#38bdf8" : "#64748b"}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="16" r="2.2" fill={lit ? "#5eead4" : "#64748b"} />
      <circle cx="32" cy="20" r="2.2" fill={lit ? "#fef08a" : "#64748b"} />
      <circle cx="41" cy="16" r="2.2" fill={lit ? "#5eead4" : "#64748b"} />
      {/* Compass-Eye Lens */}
      <path
        d="M13.5 34.5C18.2 26.5 24.8 23.5 32 23.5C39.2 23.5 45.8 26.5 50.5 34.5C45.8 42.5 39.2 45.5 32 45.5C24.8 45.5 18.2 42.5 13.5 34.5Z"
        fill="url(#sqBrainCobalt)"
        stroke={lit ? "#ccfbf1" : "#64748b"}
        strokeWidth="1.8"
      />
      {/* Compass Cardinal Star Inside Eye */}
      <circle
        cx="32"
        cy="34.5"
        r="6.2"
        fill="#082f49"
        stroke={lit ? "#5eead4" : "#94a3b8"}
        strokeWidth="1.6"
      />
      <path
        d="M32 25.5V43.5M23 34.5H41"
        stroke={lit ? "#e0f2fe" : "#94a3b8"}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="34.5" r="2.3" fill={lit ? "#fde047" : "#cbd5e1"} />
    </svg>
  );
};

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

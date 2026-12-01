/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useId } from "react";

interface LabCrystalStarProps {
  filled: boolean;
  mastered?: boolean;
  size?: number;
  index?: number;
}

/**
 * Faceted golden / bioluminescent-emerald SVG Lab-Crystal Star.
 * Replaces plain Unicode stars with crisp multi-facet gemstone geometry.
 */
export const LabCrystalStar: React.FC<LabCrystalStarProps> = ({
  filled,
  mastered = false,
  size = 16,
  index = 0,
}) => {
  const uid = useId().replace(/:/g, "");
  const gradMain = `lcs_m_${uid}`;
  const gradFacet = `lcs_f_${uid}`;

  const topStop = mastered ? "#ECFDF5" : "#FEF9C3";
  const midStop = mastered ? "#34D399" : "#FBBF24";
  const deepStop = mastered ? "#047857" : "#B45309";
  const strokeCol = !filled
    ? "#475569"
    : mastered
    ? "#A7F3D0"
    : "#FDE68A";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${
        filled
          ? mastered
            ? "evo-crystal-shimmer"
            : "evo-crystal-pop"
          : ""
      }`}
      style={{
        animationDelay: filled ? `${index * 95}ms` : undefined,
        filter: !filled
          ? undefined
          : mastered
          ? "drop-shadow(0 0 5px rgba(52, 211, 153, 0.72))"
          : "drop-shadow(0 0 4px rgba(251, 191, 36, 0.58))",
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradMain} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={topStop} />
          <stop offset="48%" stopColor={midStop} />
          <stop offset="100%" stopColor={deepStop} />
        </linearGradient>
        <linearGradient id={gradFacet} x1="12" y1="2" x2="12" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor={midStop} stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Outer 5-point faceted lab-crystal star */}
      <polygon
        points="12,1.8 15.1,8.1 22,9.1 17,14 18.2,20.9 12,17.6 5.8,20.9 7,14 2,9.1 8.9,8.1"
        fill={filled ? `url(#${gradMain})` : "#0F172A"}
        stroke={strokeCol}
        strokeWidth={filled ? "1.3" : "1.2"}
        strokeLinejoin="round"
      />

      {/* Inner crystalline cut facets */}
      {filled ? (
        <>
          <polygon
            points="12,1.8 13.7,9.6 12,12.2 10.3,9.6"
            fill={`url(#${gradFacet})`}
          />
          <polygon
            points="22,9.1 14.3,11.6 12,12.2 15.1,8.1"
            fill="#FFFFFF"
            opacity="0.32"
          />
          <polygon
            points="12,12.2 17,14 18.2,20.9 12,17.6"
            fill={deepStop}
            opacity="0.34"
          />
          <polygon
            points="12,12.2 7,14 5.8,20.9 12,17.6"
            fill={deepStop}
            opacity="0.22"
          />
          {/* Top specular diamond glint */}
          <circle cx="12" cy="9.4" r="1.25" fill="#FFFFFF" opacity="0.92" />
        </>
      ) : (
        <polygon
          points="12,6.2 13.8,10 17.8,10.6 14.9,13.4 15.6,17.4 12,15.5 8.4,17.4 9.1,13.4 6.2,10.6 10.2,10"
          fill="#1E293B"
          opacity="0.7"
        />
      )}
    </svg>
  );
};

interface LabCrystalStarsProps {
  filled: number;
  mastered?: boolean;
  size?: "sm" | "md" | "lg";
  showMasteredLabel?: boolean;
  showCountSuffix?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 14,
  md: 17,
  lg: 32,
};

export const LabCrystalStars: React.FC<LabCrystalStarsProps> = ({
  filled,
  mastered = false,
  size = "sm",
  showMasteredLabel = false,
  showCountSuffix = false,
  className = "",
}) => {
  const clamped = mastered ? 3 : Math.max(0, Math.min(3, filled));
  const px = SIZE_MAP[size];

  return (
    <span
      className={`inline-flex items-center gap-1 ${className}`.trim()}
      aria-label={
        mastered
          ? "3 of 3 stars — Mastered"
          : `${clamped} of 3 mastery stars`
      }
    >
      <span className="inline-flex items-center gap-0.5">
        {[0, 1, 2].map((idx) => (
          <LabCrystalStar
            key={idx}
            index={idx}
            filled={idx < clamped}
            mastered={mastered}
            size={px}
          />
        ))}
      </span>
      {showMasteredLabel && mastered && (
        <span className="text-[11px] font-extrabold tracking-tight text-emerald-300 ml-0.5">
          Mastered
        </span>
      )}
      {showCountSuffix && !mastered && (
        <span className="text-[11px] font-mono tabular-nums text-amber-200/85 ml-0.5">
          ({clamped}/3)
        </span>
      )}
    </span>
  );
};

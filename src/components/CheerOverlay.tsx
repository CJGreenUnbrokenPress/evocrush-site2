/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect } from "react";

export interface CheerEvent {
  id: number;
  phrase: string;
  subtext: string;
  streak: number;
  points: number;
}

interface CheerOverlayProps {
  cheer: CheerEvent | null;
  onComplete: () => void;
}

interface ConfettiSpec {
  left: string;
  delay: string;
  color: string;
  rot: string;
  driftX: string;
  kind: "ribbon" | "square" | "star";
}

const CONFETTI_PIECES: ConfettiSpec[] = [
  { left: "4%", delay: "0ms", color: "#fbbf24", rot: "-24deg", driftX: "-22px", kind: "star" },
  { left: "9%", delay: "40ms", color: "#34d399", rot: "18deg", driftX: "-14px", kind: "ribbon" },
  { left: "15%", delay: "80ms", color: "#38bdf8", rot: "-14deg", driftX: "-10px", kind: "square" },
  { left: "21%", delay: "20ms", color: "#f472b6", rot: "32deg", driftX: "-18px", kind: "ribbon" },
  { left: "27%", delay: "95ms", color: "#a78bfa", rot: "-28deg", driftX: "-8px", kind: "star" },
  { left: "33%", delay: "50ms", color: "#fde047", rot: "22deg", driftX: "-12px", kind: "square" },
  { left: "39%", delay: "10ms", color: "#34d399", rot: "-18deg", driftX: "-6px", kind: "ribbon" },
  { left: "45%", delay: "65ms", color: "#38bdf8", rot: "26deg", driftX: "4px", kind: "star" },
  { left: "51%", delay: "25ms", color: "#fbbf24", rot: "-32deg", driftX: "-4px", kind: "ribbon" },
  { left: "57%", delay: "85ms", color: "#f472b6", rot: "16deg", driftX: "10px", kind: "square" },
  { left: "63%", delay: "35ms", color: "#a78bfa", rot: "-22deg", driftX: "8px", kind: "star" },
  { left: "69%", delay: "70ms", color: "#34d399", rot: "28deg", driftX: "14px", kind: "ribbon" },
  { left: "75%", delay: "15ms", color: "#fde047", rot: "-16deg", driftX: "12px", kind: "square" },
  { left: "81%", delay: "55ms", color: "#38bdf8", rot: "24deg", driftX: "18px", kind: "star" },
  { left: "87%", delay: "30ms", color: "#f472b6", rot: "-26deg", driftX: "20px", kind: "ribbon" },
  { left: "93%", delay: "75ms", color: "#fbbf24", rot: "20deg", driftX: "24px", kind: "star" },
  { left: "18%", delay: "110ms", color: "#6ee7b7", rot: "40deg", driftX: "-26px", kind: "square" },
  { left: "48%", delay: "105ms", color: "#fef08a", rot: "-38deg", driftX: "6px", kind: "star" },
  { left: "78%", delay: "100ms", color: "#7dd3fc", rot: "34deg", driftX: "22px", kind: "ribbon" },
  { left: "60%", delay: "120ms", color: "#fde047", rot: "-12deg", driftX: "16px", kind: "square" },
];

export const CheerOverlay: React.FC<CheerOverlayProps> = ({
  cheer,
  onComplete,
}) => {
  useEffect(() => {
    if (!cheer) return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1750);
    return () => window.clearTimeout(timer);
  }, [cheer, onComplete]);

  if (!cheer) return null;

  return (
    <div
      className="fixed inset-x-0 top-20 z-[110] pointer-events-none flex flex-col items-center px-4"
      role="status"
      aria-live="polite"
    >
      <style>{`
        @keyframes cheer-banner-pop {
          0% { opacity: 0; transform: translateY(-20px) scale(0.8); }
          16% { opacity: 1; transform: translateY(2px) scale(1.06); }
          28% { opacity: 1; transform: translateY(0px) scale(1); }
          82% { opacity: 1; transform: translateY(0px) scale(1); }
          100% { opacity: 0; transform: translateY(-12px) scale(0.95); }
        }
        @keyframes cheer-confetti-drop {
          0% { opacity: 0; transform: translate3d(0, -18px, 0) rotate(0deg) scale(0.7); }
          14% { opacity: 1; }
          100% { opacity: 0; transform: translate3d(var(--drift-x, 0px), 155px, 0) rotate(320deg) scale(1.08); }
        }
        @keyframes cheer-burst-halo {
          0% { opacity: 0; transform: scale(0.5) rotate(0deg); }
          25% { opacity: 0.7; transform: scale(1.08) rotate(22deg); }
          100% { opacity: 0; transform: scale(1.35) rotate(55deg); }
        }
      `}</style>

      <div className="relative w-full max-w-md flex justify-center">
        {/* Radial Starburst SVG Halo behind Banner */}
        <svg
          viewBox="0 0 220 220"
          className="absolute -top-14 w-48 h-48 pointer-events-none"
          style={{
            animation: "cheer-burst-halo 1400ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
          }}
          aria-hidden="true"
        >
          <g stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
            <line x1="110" y1="12" x2="110" y2="34" />
            <line x1="110" y1="186" x2="110" y2="208" />
            <line x1="12" y1="110" x2="34" y2="110" />
            <line x1="186" y1="110" x2="208" y2="110" />
            <line x1="40" y1="40" x2="56" y2="56" />
            <line x1="164" y1="164" x2="180" y2="180" />
            <line x1="180" y1="40" x2="164" y2="56" />
            <line x1="56" y1="164" x2="40" y2="180" />
          </g>
        </svg>

        {CONFETTI_PIECES.map((piece, idx) =>
          piece.kind === "star" ? (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              className="absolute top-0 w-3.5 h-3.5"
              style={
                {
                  left: piece.left,
                  "--drift-x": piece.driftX,
                  animation: `cheer-confetti-drop 1560ms cubic-bezier(0.16, 1, 0.3, 1) ${piece.delay} forwards`,
                } as React.CSSProperties
              }
              aria-hidden="true"
            >
              <path
                d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z"
                fill={piece.color}
              />
            </svg>
          ) : (
            <span
              key={idx}
              className={`absolute top-0 ${
                piece.kind === "square"
                  ? "w-2.5 h-2.5 rounded-xs"
                  : "w-2 h-4 rounded-full"
              }`}
              style={
                {
                  left: piece.left,
                  backgroundColor: piece.color,
                  "--drift-x": piece.driftX,
                  transform: `rotate(${piece.rot})`,
                  animation: `cheer-confetti-drop 1520ms cubic-bezier(0.16, 1, 0.3, 1) ${piece.delay} forwards`,
                } as React.CSSProperties
              }
            />
          )
        )}

        <div
          className="relative rounded-2xl bg-gradient-to-b from-[#13254A] to-[#0B152C] border-2 border-emerald-400/85 px-6 py-3.5 text-center shadow-[0_16px_44px_rgba(16,185,129,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]"
          style={{
            animation: "cheer-banner-pop 1750ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
          }}
        >
          <p className="font-display text-xl sm:text-2xl font-black tracking-tight text-amber-300 drop-shadow-sm">
            {cheer.phrase}
          </p>
          <p className="text-xs sm:text-sm font-bold text-emerald-200 mt-0.5 font-mono tabular-nums">
            {cheer.subtext} · +{cheer.points.toLocaleString()} pts
          </p>
        </div>
      </div>
    </div>
  );
};

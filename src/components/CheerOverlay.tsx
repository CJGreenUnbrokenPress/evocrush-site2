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

const CONFETTI_PIECES = [
  { left: "12%", delay: "0ms", color: "#fbbf24", rot: "-24deg" },
  { left: "22%", delay: "40ms", color: "#34d399", rot: "18deg" },
  { left: "34%", delay: "80ms", color: "#38bdf8", rot: "-14deg" },
  { left: "46%", delay: "20ms", color: "#f472b6", rot: "32deg" },
  { left: "58%", delay: "60ms", color: "#a78bfa", rot: "-28deg" },
  { left: "69%", delay: "30ms", color: "#fbbf24", rot: "22deg" },
  { left: "79%", delay: "90ms", color: "#34d399", rot: "-18deg" },
  { left: "88%", delay: "50ms", color: "#38bdf8", rot: "26deg" },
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
          0% { opacity: 0; transform: translateY(-16px) scale(0.86); }
          18% { opacity: 1; transform: translateY(0px) scale(1.04); }
          30% { opacity: 1; transform: translateY(0px) scale(1); }
          82% { opacity: 1; transform: translateY(0px) scale(1); }
          100% { opacity: 0; transform: translateY(-12px) scale(0.96); }
        }
        @keyframes cheer-confetti-drop {
          0% { opacity: 0; transform: translateY(-12px) rotate(0deg) scale(0.8); }
          15% { opacity: 1; }
          100% { opacity: 0; transform: translateY(115px) rotate(210deg) scale(1); }
        }
      `}</style>

      <div className="relative w-full max-w-md flex justify-center">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className="absolute top-0 w-2.5 h-2.5 rounded-xs"
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              transform: `rotate(${piece.rot})`,
              animation: `cheer-confetti-drop 1450ms cubic-bezier(0.16, 1, 0.3, 1) ${piece.delay} forwards`,
            }}
          />
        ))}

        <div
          className="rounded-2xl bg-[#0F1A36] border-2 border-emerald-400/80 px-6 py-3 text-center shadow-[0_12px_36px_rgba(16,185,129,0.32)]"
          style={{
            animation: "cheer-banner-pop 1750ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
          }}
        >
          <p className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-amber-300">
            {cheer.phrase}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-emerald-200 mt-0.5 font-mono tabular-nums">
            {cheer.subtext} · +{cheer.points.toLocaleString()} pts
          </p>
        </div>
      </div>
    </div>
  );
};

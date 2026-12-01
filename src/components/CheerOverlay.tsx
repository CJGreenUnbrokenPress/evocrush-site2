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
  { left: "6%", delay: "0ms", color: "#fbbf24", rot: "-24deg" },
  { left: "14%", delay: "35ms", color: "#34d399", rot: "18deg" },
  { left: "21%", delay: "75ms", color: "#38bdf8", rot: "-14deg" },
  { left: "29%", delay: "15ms", color: "#f472b6", rot: "32deg" },
  { left: "36%", delay: "95ms", color: "#a78bfa", rot: "-28deg" },
  { left: "44%", delay: "45ms", color: "#fde047", rot: "22deg" },
  { left: "51%", delay: "10ms", color: "#34d399", rot: "-18deg" },
  { left: "59%", delay: "60ms", color: "#38bdf8", rot: "26deg" },
  { left: "66%", delay: "25ms", color: "#fbbf24", rot: "-32deg" },
  { left: "73%", delay: "85ms", color: "#f472b6", rot: "16deg" },
  { left: "80%", delay: "40ms", color: "#a78bfa", rot: "-22deg" },
  { left: "87%", delay: "70ms", color: "#34d399", rot: "28deg" },
  { left: "93%", delay: "20ms", color: "#fde047", rot: "-16deg" },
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
          0% { opacity: 0; transform: translateY(-18px) scale(0.84); }
          18% { opacity: 1; transform: translateY(0px) scale(1.05); }
          30% { opacity: 1; transform: translateY(0px) scale(1); }
          82% { opacity: 1; transform: translateY(0px) scale(1); }
          100% { opacity: 0; transform: translateY(-12px) scale(0.96); }
        }
        @keyframes cheer-confetti-drop {
          0% { opacity: 0; transform: translateY(-14px) rotate(0deg) scale(0.75); }
          15% { opacity: 1; }
          100% { opacity: 0; transform: translateY(135px) rotate(260deg) scale(1.05); }
        }
      `}</style>

      <div className="relative w-full max-w-md flex justify-center">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className={`absolute top-0 ${idx % 2 === 0 ? "w-2.5 h-2.5 rounded-xs" : "w-2 h-3.5 rounded-full"}`}
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              transform: `rotate(${piece.rot})`,
              animation: `cheer-confetti-drop 1480ms cubic-bezier(0.16, 1, 0.3, 1) ${piece.delay} forwards`,
            }}
          />
        ))}

        <div
          className="rounded-2xl bg-gradient-to-b from-[#13254A] to-[#0B152C] border-2 border-emerald-400/85 px-6 py-3.5 text-center shadow-[0_16px_44px_rgba(16,185,129,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]"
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

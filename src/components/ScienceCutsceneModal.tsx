/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef } from "react";
import { Film, X } from "lucide-react";
import { VOCAB_ITEMS } from "../data/vocabData";
import { CandyIcon } from "./CandyIcon";
import {
  ScienceCutscene3D,
  ScienceCutscene3DHandle,
} from "./ScienceCutscene3D";

interface ScienceCutsceneModalProps {
  vocabId: number | null;
  onClose: () => void;
  onSendFrameToVideoLab: (dataUrl: string, vocabId: number) => void;
}

export const ScienceCutsceneModal: React.FC<ScienceCutsceneModalProps> = ({
  vocabId,
  onClose,
  onSendFrameToVideoLab,
}) => {
  const stageRef = useRef<ScienceCutscene3DHandle | null>(null);

  useEffect(() => {
    if (vocabId === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [vocabId, onClose]);

  if (vocabId === null) return null;

  const vocab = VOCAB_ITEMS[vocabId] || VOCAB_ITEMS[0];

  const handleSendToLab = () => {
    const frame = stageRef.current?.captureFrame();
    if (frame) {
      onSendFrameToVideoLab(frame, vocab.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[105] flex items-center justify-center bg-[#060916]/90 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="science-cutscene-modal-title"
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-[#111932] border border-slate-700/90 p-4 sm:p-5 shadow-2xl flex flex-col gap-4 max-h-[94vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CandyIcon vocabId={vocab.id} size={46} />
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wider uppercase text-cyan-300">
                3D Scientific Visual Cue
              </p>
              <h2
                id="science-cutscene-modal-title"
                className="text-xl sm:text-2xl font-extrabold text-white tracking-tight truncate"
              >
                {vocab.word}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
            aria-label="Close 3D cutscene"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live 3D Cutscene Viewport */}
        <ScienceCutscene3D
          ref={stageRef}
          vocabId={vocab.id}
          heightClass="h-[320px] sm:h-[420px]"
          autoPlay
          loop
          cycleSeconds={5.8}
          onCaptureFrame={(dataUrl, id) => onSendFrameToVideoLab(dataUrl, id)}
        />

        {/* Science Summary + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs sm:text-sm text-amber-200/95 leading-relaxed max-w-xl">
            <strong className="text-amber-300">Memory Hook:</strong>{" "}
            {vocab.memoryHook}
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSendToLab}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-200 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" />
              Animate in Video Lab
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              Continue Playing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

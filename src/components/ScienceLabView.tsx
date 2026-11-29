/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Download,
  Film,
  Loader2,
  Monitor,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { SCIENCE_CUTSCENE_SPECS } from "../data/scienceCutscenePrompts";
import { VOCAB_ITEMS } from "../data/vocabData";
import { CandyIcon } from "./CandyIcon";
import {
  ScienceCutscene3D,
  ScienceCutscene3DHandle,
} from "./ScienceCutscene3D";

export interface SeededVideoFrame {
  dataUrl: string;
  vocabId: number;
  timestamp: number;
}

interface ScienceLabViewProps {
  initialVocabId?: number;
  seededFrame?: SeededVideoFrame | null;
  onShowToast: (msg: string) => void;
}

interface GeneratedVideoResult {
  videoUrl: string;
  mimeType: string;
  aspectRatio: "16:9" | "9:16";
  duration: string;
  vocabWord: string;
  promptUsed: string;
}

export const ScienceLabView: React.FC<ScienceLabViewProps> = ({
  initialVocabId = 0,
  seededFrame,
  onShowToast,
}) => {
  const stageRef = useRef<ScienceCutscene3DHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoStudioRef = useRef<HTMLDivElement | null>(null);

  const [selectedVocabId, setSelectedVocabId] =
    useState<number>(initialVocabId);
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [sourceMimeType, setSourceMimeType] = useState<string>("image/png");
  const [sourceLabel, setSourceLabel] = useState<string>("");

  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [duration, setDuration] = useState<"5s" | "6s" | "8s" | "10s">("6s");
  const [promptText, setPromptText] = useState<string>(
    SCIENCE_CUTSCENE_SPECS[initialVocabId]?.defaultVideoPrompt ||
      SCIENCE_CUTSCENE_SPECS[0].defaultVideoPrompt
  );

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] =
    useState<GeneratedVideoResult | null>(null);

  // Sync if user jumps here from a 3D Cutscene modal with a captured frame
  useEffect(() => {
    if (!seededFrame) return;
    setSelectedVocabId(seededFrame.vocabId);
    setSourceImageUrl(seededFrame.dataUrl);
    setSourceMimeType("image/png");
    const v = VOCAB_ITEMS[seededFrame.vocabId] || VOCAB_ITEMS[0];
    setSourceLabel(`Captured 3D Cutscene — ${v.word}`);
    const spec =
      SCIENCE_CUTSCENE_SPECS[seededFrame.vocabId] || SCIENCE_CUTSCENE_SPECS[0];
    setPromptText(spec.defaultVideoPrompt);
    setErrorMsg(null);
    window.setTimeout(() => {
      videoStudioRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);
  }, [seededFrame]);

  // Revoke previous blob URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (generatedVideo?.videoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(generatedVideo.videoUrl);
      }
    };
  }, [generatedVideo]);

  const activeVocab = VOCAB_ITEMS[selectedVocabId] || VOCAB_ITEMS[0];
  const activeSpec =
    SCIENCE_CUTSCENE_SPECS[selectedVocabId] || SCIENCE_CUTSCENE_SPECS[0];

  const handleSelectTerm = (id: number) => {
    setSelectedVocabId(id);
    const spec = SCIENCE_CUTSCENE_SPECS[id] || SCIENCE_CUTSCENE_SPECS[0];
    setPromptText(spec.defaultVideoPrompt);
  };

  const handleCaptureFromStage = (dataUrl?: string, vocabIdOverride?: number) => {
    const id = vocabIdOverride ?? selectedVocabId;
    const frame = dataUrl || stageRef.current?.captureFrame();
    if (!frame) {
      onShowToast("Could not capture a 3D frame right now. Try again.");
      return;
    }
    const v = VOCAB_ITEMS[id] || VOCAB_ITEMS[0];
    setSourceImageUrl(frame);
    setSourceMimeType("image/png");
    setSourceLabel(`Captured 3D Cutscene — ${v.word}`);
    setErrorMsg(null);
    onShowToast(`Captured 3D frame for ${v.word}! Ready to animate below.`);
    videoStudioRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const processUploadedFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select a PNG, JPEG, or WebP image file.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setErrorMsg("Image is larger than 12 MB. Please pick a smaller image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result) return;
      setSourceImageUrl(result);
      setSourceMimeType(file.type || "image/png");
      setSourceLabel(file.name);
      setErrorMsg(null);
      onShowToast(`Loaded "${file.name}" into the Science Video Studio.`);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleGenerateVideo = async () => {
    if (isGenerating) return;
    let imageData = sourceImageUrl;
    let mime = sourceMimeType;

    // Convenience: if student didn't upload a photo yet, grab a live frame from the active 3D cutscene
    if (!imageData) {
      const captured = stageRef.current?.captureFrame();
      if (!captured) {
        setErrorMsg("Please upload a photo or capture a 3D scene frame first.");
        return;
      }
      imageData = captured;
      mime = "image/png";
      setSourceImageUrl(captured);
      setSourceMimeType("image/png");
      setSourceLabel(`Captured 3D Cutscene — ${activeVocab.word}`);
    }

    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/animate-science-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imageData,
          mimeType: mime,
          vocabId: activeVocab.id,
          vocabWord: activeVocab.word,
          aspectRatio,
          duration,
          prompt: promptText,
        }),
      });

      const payload = (await response.json()) as {
        videoBase64?: string;
        mimeType?: string;
        aspectRatio?: "16:9" | "9:16";
        duration?: string;
        vocabWord?: string;
        promptUsed?: string;
        error?: string;
      };

      if (!response.ok || !payload.videoBase64) {
        throw new Error(
          payload.error ||
            `Video generation failed with status ${response.status}.`
        );
      }

      // Convert base64 MP4 into an object URL for smooth HTML5 playback & download
      const binaryStr = atob(payload.videoBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const videoMime = payload.mimeType || "video/mp4";
      const blob = new Blob([bytes], { type: videoMime });
      const blobUrl = URL.createObjectURL(blob);

      setGeneratedVideo({
        videoUrl: blobUrl,
        mimeType: videoMime,
        aspectRatio: payload.aspectRatio || aspectRatio,
        duration: payload.duration || duration,
        vocabWord: payload.vocabWord || activeVocab.word,
        promptUsed: payload.promptUsed || promptText,
      });

      onShowToast(
        `${activeVocab.word} transformation video is ready to watch!`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unexpected error generating scientific transformation video.";
      setErrorMsg(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="w-full max-w-7xl mx-auto py-3 flex flex-col gap-7">
      {/* Section 1: Interactive 3D Scientific Cutscenes for All 10 Terms */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-cyan-300">
              Interactive 3D Visual Cues · All 10 Terms
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              3D Science Cutscenes &amp; Transformation Video Lab
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Explore a realistic 3D transformation cutscene for every Evolution
              &amp; Genetics term, then upload any photo (or capture a 3D frame)
              to animate it into a scientifically accurate video.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCaptureFromStage()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            Capture 3D Frame for Video
          </button>
        </div>

        {/* 10-Term Selector Grid */}
        <div
          className="grid grid-cols-2 sm:grid-cols-5 gap-2"
          role="tablist"
          aria-label="Select 3D Vocabulary Cutscene"
        >
          {VOCAB_ITEMS.map((item) => {
            const active = item.id === selectedVocabId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTerm(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-amber-400/15 border-amber-400 text-white shadow-[0_0_16px_rgba(251,191,36,0.2)]"
                    : "bg-[#131B33] border-slate-800 hover:border-slate-600 text-slate-300 hover:text-white"
                }`}
              >
                <CandyIcon vocabId={item.id} size={28} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">{item.word}</p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Scene {item.id + 1}/10
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Full-Width Three.js 3D Stage */}
        <ScienceCutscene3D
          ref={stageRef}
          vocabId={selectedVocabId}
          heightClass="h-[380px] sm:h-[490px]"
          autoPlay
          loop
          cycleSeconds={6.5}
          onCaptureFrame={(dataUrl, id) => handleCaptureFromStage(dataUrl, id)}
        />

        {/* Compact Scientific Alignment Bar */}
        <div className="rounded-2xl bg-[#131B33] border border-slate-800 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
          <div>
            <p className="font-bold text-amber-300 mb-1">
              {activeVocab.word} — Definition
            </p>
            <p className="text-slate-200">{activeVocab.definition}</p>
          </div>
          <div>
            <p className="font-bold text-emerald-300 mb-1">
              Real-World Biology Example
            </p>
            <p className="text-slate-200">{activeVocab.example}</p>
          </div>
          <div>
            <p className="font-bold text-cyan-300 mb-1">
              3D Transformation Cue
            </p>
            <p className="text-slate-200">{activeSpec.stageSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Section 2: Animate Images into Scientific Transformation Videos */}
      <div
        ref={videoStudioRef}
        className="rounded-2xl bg-[#131B33] border border-slate-800 p-5 sm:p-6 flex flex-col gap-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-amber-300">
              AI Science Animator
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
              Animate Any Image into a Scientific Transformation
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Upload a classroom photo or use a captured 3D cutscene frame, pick
              widescreen (16:9) or portrait (9:16), and watch it transform in
              alignment with <strong>{activeVocab.word}</strong>.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Image Upload + Prompt + Aspect Ratio Controls */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Image Dropzone / Preview */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-200">
                  1. Starting Image (Photo or 3D Frame)
                </label>
                <button
                  type="button"
                  onClick={() => handleCaptureFromStage()}
                  className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  Snap active 3D scene →
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileInputChange}
                className="hidden"
              />

              {sourceImageUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-[#0B1021]">
                  <img
                    src={sourceImageUrl}
                    alt={sourceLabel || "Selected starting image"}
                    className="w-full h-52 object-contain bg-[#080C1A]"
                  />
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#0E152B] border-t border-slate-800">
                    <span className="text-xs text-slate-200 truncate">
                      {sourceLabel || "Ready to animate"}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSourceImageUrl(null);
                          setSourceLabel("");
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-300 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className="rounded-xl border-2 border-dashed border-slate-700 hover:border-cyan-400/70 bg-[#0B1021]/80 p-7 text-center transition-colors cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="w-7 h-7 text-cyan-300" />
                  <p className="text-sm font-semibold text-white">
                    Drop a photo here or click to upload
                  </p>
                  <p className="text-xs text-slate-400 max-w-sm">
                    PNG, JPG, or WebP up to 12 MB — or click{" "}
                    <span className="text-cyan-300 font-semibold">
                      &ldquo;Snap active 3D scene&rdquo;
                    </span>{" "}
                    above to animate any 3D cutscene directly.
                  </p>
                </div>
              )}
            </div>

            {/* Aspect Ratio & Duration Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-200 mb-1.5">
                  2. Aspect Ratio
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAspectRatio("16:9")}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      aspectRatio === "16:9"
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-[#0B1021] text-slate-300 border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    16:9 Landscape
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectRatio("9:16")}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      aspectRatio === "9:16"
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-[#0B1021] text-slate-300 border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    9:16 Portrait
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-200 mb-1.5">
                  3. Clip Length
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["5s", "6s", "8s", "10s"] as const).map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setDuration(len)}
                      className={`py-2 rounded-xl border text-xs font-mono font-bold transition-colors cursor-pointer ${
                        duration === len
                          ? "bg-cyan-400 text-slate-950 border-cyan-300"
                          : "bg-[#0B1021] text-slate-300 border-slate-700 hover:border-slate-500"
                      }`}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scientific Transformation Prompt */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="science-video-prompt"
                  className="text-xs font-bold text-slate-200"
                >
                  4. Scientific Transformation Prompt ({activeVocab.word})
                </label>
                <button
                  type="button"
                  onClick={() => setPromptText(activeSpec.defaultVideoPrompt)}
                  className="text-[11px] font-semibold text-slate-400 hover:text-amber-300 cursor-pointer"
                >
                  Reset to science default
                </button>
              </div>
              <textarea
                id="science-video-prompt"
                rows={4}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full rounded-xl bg-[#0B1021] border border-slate-700 focus:border-amber-400 focus:outline-none p-3 text-xs sm:text-sm text-slate-100 leading-relaxed resize-y"
                placeholder="Describe the biological transformation..."
              />
            </div>

            {errorMsg && (
              <div
                className="rounded-xl bg-rose-950/60 border border-rose-500/60 p-3 flex items-start gap-2.5 text-xs text-rose-200"
                role="alert"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerateVideo()}
              className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-sm font-extrabold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating {activeVocab.word} Video ({aspectRatio})...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Animate {activeVocab.word} Transformation ({aspectRatio})
                </>
              )}
            </button>
          </div>

          {/* Right Column: Video Output Theater */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-200">
                Generated Scientific Video Preview
              </p>
              {generatedVideo && (
                <a
                  href={generatedVideo.videoUrl}
                  download={`evo-crush-${generatedVideo.vocabWord
                    .toLowerCase()
                    .replace(/\s+/g, "-")}-${generatedVideo.aspectRatio.replace(
                    ":",
                    "x"
                  )}.mp4`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download MP4
                </a>
              )}
            </div>

            <div className="rounded-2xl bg-[#0B1021] border border-slate-800 min-h-[340px] flex flex-col items-center justify-center p-4">
              {isGenerating ? (
                <div className="flex flex-col items-center text-center gap-3 max-w-sm py-8">
                  <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
                  <p className="text-sm font-bold text-white">
                    Animating &ldquo;{activeVocab.word}&rdquo; Transformation
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Synthesizing a {duration} {aspectRatio} 720p scientific
                    video aligned with {activeVocab.word}. This typically takes
                    25 to 60 seconds.
                  </p>
                </div>
              ) : generatedVideo ? (
                <div className="w-full flex flex-col items-center gap-3">
                  <div
                    className={`w-full overflow-hidden rounded-xl border border-slate-700 bg-black ${
                      generatedVideo.aspectRatio === "9:16"
                        ? "max-w-[260px] aspect-[9/16]"
                        : "aspect-video"
                    }`}
                  >
                    <video
                      key={generatedVideo.videoUrl}
                      src={generatedVideo.videoUrl}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-xs text-slate-400 text-center">
                    {generatedVideo.vocabWord} · {generatedVideo.aspectRatio} ·{" "}
                    {generatedVideo.duration}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center gap-2.5 max-w-sm py-8">
                  <Film className="w-10 h-10 text-slate-600" />
                  <p className="text-sm font-bold text-slate-200">
                    Your Science Transformation Video Appears Here
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Upload any photo or snap a frame from the 3D scene above,
                    choose 16:9 or 9:16, and click{" "}
                    <strong className="text-amber-300">
                      Animate Transformation
                    </strong>{" "}
                    to generate a real biological animation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { SCIENCE_CUTSCENE_SPECS } from "../data/scienceCutscenePrompts";
import { VOCAB_ITEMS } from "../data/vocabData";
import {
  buildScienceScene,
  CameraPreset,
  ScienceSceneInstance,
} from "../three/buildScienceScene";

export interface ScienceCutscene3DHandle {
  captureFrame: () => string | null;
}

interface ScienceCutscene3DProps {
  vocabId: number;
  heightClass?: string;
  autoPlay?: boolean;
  loop?: boolean;
  cycleSeconds?: number;
  compact?: boolean;
  onCaptureFrame?: (dataUrl: string, vocabId: number) => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const rendererStr = String(
      ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER)
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );
  } catch {
    return true;
  }
}

export const ScienceCutscene3D = forwardRef<
  ScienceCutscene3DHandle,
  ScienceCutscene3DProps
>(function ScienceCutscene3D(
  {
    vocabId,
    heightClass = "h-[380px] sm:h-[460px]",
    autoPlay = true,
    loop = true,
    cycleSeconds = 6.5,
    compact = false,
    onCaptureFrame,
  },
  ref
) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const activeInstanceRef = useRef<ScienceSceneInstance | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [progress, setProgress] = useState<number>(0);
  const [dockExpanded, setDockExpanded] = useState<boolean>(!compact);
  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [cameraPresets, setCameraPresets] = useState<CameraPreset[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);

  const isPlayingRef = useRef<boolean>(autoPlay);
  const progressRef = useRef<number>(0);
  const loopRef = useRef<boolean>(loop);
  const cycleSecondsRef = useRef<number>(cycleSeconds);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookAtRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    loopRef.current = loop;
    cycleSecondsRef.current = cycleSeconds;
  }, [loop, cycleSeconds]);

  // Reset timeline when switching terms
  useEffect(() => {
    progressRef.current = 0;
    setProgress(0);
    setPresetIdx(0);
    setIsPlaying(autoPlay);
    isPlayingRef.current = autoPlay;
  }, [vocabId, autoPlay]);

  const applyCameraPreset = useCallback(
    (idx: number, immediate = false) => {
      const presets = activeInstanceRef.current?.cameraPresets;
      const cam = cameraRef.current;
      const ctrls = controlsRef.current;
      if (!presets || !presets[idx] || !cam || !ctrls) return;
      setPresetIdx(idx);
      const p = presets[idx];
      if (immediate) {
        cam.position.set(p.position[0], p.position[1], p.position[2]);
        ctrls.target.set(p.target[0], p.target[1], p.target[2]);
        ctrls.update();
        targetCamPosRef.current = null;
        targetLookAtRef.current = null;
      } else {
        targetCamPosRef.current = new THREE.Vector3(
          p.position[0],
          p.position[1],
          p.position[2]
        );
        targetLookAtRef.current = new THREE.Vector3(
          p.target[0],
          p.target[1],
          p.target[2]
        );
      }
    },
    []
  );

  useImperativeHandle(
    ref,
    () => ({
      captureFrame: () => {
        const renderer = rendererRef.current;
        const scene = sceneRef.current;
        const camera = cameraRef.current;
        if (!renderer || !scene || !camera) return null;
        try {
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL("image/png");
        } catch {
          return null;
        }
      },
    }),
    []
  );

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    setWebglError(null);
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      setWebglError("WebGL 3D context could not be initialized on this browser.");
      return;
    }

    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const initW = Math.max(1, mount.clientWidth);
    const initH = Math.max(1, mount.clientHeight);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Physical studio IBL reflections via RoomEnvironment + PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controlsRef.current = controls;

    // Cancel camera lerp if user starts orbiting manually
    const onControlStart = () => {
      targetCamPosRef.current = null;
      targetLookAtRef.current = null;
    };
    controls.addEventListener("start", onControlStart);

    // 3-Point Warm/Cool Scientific Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    keyLight.position.set(5.5, 8.2, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.95);
    rimLight.position.set(-5.0, 4.2, -4.8);
    scene.add(rimLight);

    // Build selected scientific transformation 3D scene
    const maxAniso = isSoftwareGl
      ? 1
      : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const instance = buildScienceScene(vocabId, maxAniso, !isSoftwareGl);
    activeInstanceRef.current = instance;
    scene.add(instance.root);
    scene.background = new THREE.Color(instance.horizonColor);
    scene.fog = new THREE.FogExp2(instance.horizonColor, 0.048);

    setCameraPresets(instance.cameraPresets);
    if (instance.cameraPresets[0]) {
      const p0 = instance.cameraPresets[0];
      camera.position.set(p0.position[0], p0.position[1], p0.position[2]);
      controls.target.set(p0.target[0], p0.target[1], p0.target[2]);
      controls.update();
    }

    // Handle WebGL context loss/restoration
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setWebglError("3D graphics context paused. Restoring viewport...");
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglError(null);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener(
      "webglcontextrestored",
      onContextRestored
    );

    // ResizeObserver for crisp container tracking
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(mount);

    // Frame pacing helper (fenceSync + breathing pause on software GL)
    const gl = renderer.getContext() as WebGL2RenderingContext;
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let uiSyncAccum = 0;

    const afterDraw = (next: () => void) => {
      if (disposed) return;
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        if (
          sync &&
          gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED
        ) {
          timerId = window.setTimeout(poll, 16);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(next, 80);
        }
      };
      poll();
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!contextLost && !document.hidden) {
        elapsed += dt;

        if (isPlayingRef.current) {
          const step = dt / Math.max(2, cycleSecondsRef.current);
          let nextP = progressRef.current + step;
          if (nextP >= 1) {
            if (loopRef.current) {
              nextP = nextP % 1;
            } else {
              nextP = 1;
              isPlayingRef.current = false;
              setIsPlaying(false);
            }
          }
          progressRef.current = nextP;
          uiSyncAccum += dt;
          if (uiSyncAccum >= 0.08) {
            uiSyncAccum = 0;
            setProgress(nextP);
          }
        }

        // Smooth camera preset lerp
        if (targetCamPosRef.current && targetLookAtRef.current) {
          const alpha = 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(targetCamPosRef.current, alpha);
          controls.target.lerp(targetLookAtRef.current, alpha);
          if (
            camera.position.distanceTo(targetCamPosRef.current) < 0.02 &&
            controls.target.distanceTo(targetLookAtRef.current) < 0.02
          ) {
            targetCamPosRef.current = null;
            targetLookAtRef.current = null;
          }
        }

        controls.update();
        instance.update(progressRef.current, elapsed, dt);
        renderer.render(scene, camera);
      }

      afterDraw(tick);
    };

    // Initial synchronous frame render
    instance.update(0, 0, 0.016);
    renderer.render(scene, camera);
    afterDraw(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost
      );
      renderer.domElement.removeEventListener(
        "webglcontextrestored",
        onContextRestored
      );
      instance.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      activeInstanceRef.current = null;
    };
  }, [vocabId]);

  const spec =
    SCIENCE_CUTSCENE_SPECS[vocabId] || SCIENCE_CUTSCENE_SPECS[0];
  const vocab = VOCAB_ITEMS[vocabId] || VOCAB_ITEMS[0];
  const activePhaseIdx = progress < 0.34 ? 0 : progress < 0.7 ? 1 : 2;
  const activePhaseLabel = spec.phaseLabels[activePhaseIdx];

  const handleCaptureClick = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera || !onCaptureFrame) return;
    try {
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL("image/png");
      onCaptureFrame(dataUrl, vocabId);
    } catch {
      // Ignore capture errors
    }
  };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-700/90 bg-[#0B1021] select-none`}
    >
      {/* Isolated empty WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label={`Interactive 3D scientific cutscene for ${vocab.word}`}
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B1021]/95 p-6 text-center">
          <p className="text-sm font-medium text-amber-200 max-w-md">
            {webglError}
          </p>
        </div>
      )}

      {/* Top-Left Minimal Viewport Title (Solid rgba, no backdrop-filter over WebGL) */}
      <div
        className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none"
      >
        <div
          className="rounded-xl px-3.5 py-2 border border-slate-700/80 max-w-[75%]"
          style={{ backgroundColor: "rgba(11, 16, 33, 0.86)" }}
        >
          <p className="text-[11px] font-bold tracking-wider uppercase text-amber-300">
            {vocab.word} · Phase {activePhaseIdx + 1}/3: {activePhaseLabel}
          </p>
          <p className="text-sm font-bold text-white leading-tight mt-0.5 truncate">
            {spec.sceneTitle}
          </p>
        </div>

        {/* Camera Angle Quick Switcher (Top Right) */}
        {!compact && cameraPresets.length > 0 && (
          <div
            className="hidden sm:flex items-center gap-1 rounded-xl p-1 border border-slate-700/80 pointer-events-auto"
            style={{ backgroundColor: "rgba(11, 16, 33, 0.86)" }}
          >
            {cameraPresets.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyCameraPreset(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  presetIdx === idx
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Floating Bottom Dock (Solid rgba, zero backdrop-blur) */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-col items-center pointer-events-none">
        <div
          className="w-full max-w-2xl rounded-xl border border-slate-700/85 px-3 py-2 pointer-events-auto"
          style={{ backgroundColor: "rgba(11, 16, 33, 0.9)" }}
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (progressRef.current >= 0.99 && !isPlaying) {
                  progressRef.current = 0;
                  setProgress(0);
                }
                setIsPlaying((prev) => !prev);
              }}
              className="p-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer shrink-0"
              aria-label={isPlaying ? "Pause 3D cutscene" : "Play 3D cutscene"}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                progressRef.current = 0;
                setProgress(0);
                setIsPlaying(true);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
              aria-label="Replay transformation from beginning"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Timeline Scrubber */}
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  progressRef.current = val;
                  setProgress(val);
                  setIsPlaying(false);
                }}
                aria-label="Transformation timeline scrubber"
                className="w-full accent-amber-400 cursor-pointer h-1.5"
              />
              <span className="text-[11px] font-mono tabular-nums text-slate-300 w-9 text-right shrink-0">
                {Math.round(progress * 100)}%
              </span>
            </div>

            {onCaptureFrame && (
              <button
                type="button"
                onClick={handleCaptureClick}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Use Frame in Video Lab</span>
                <span className="sm:hidden">Capture</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
              aria-label={dockExpanded ? "Collapse science cue" : "Expand science cue"}
            >
              {dockExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {dockExpanded && (
            <div className="mt-2 pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs text-slate-200 leading-relaxed">
                {spec.scienceCue}
              </p>
              <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                Drag to orbit · Scroll to zoom
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

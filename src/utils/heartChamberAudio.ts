/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

/**
 * Self-contained procedural Web Audio synthesizer for Heart Chamber II
 * ("The Projectionist's Green-Room & Symbiosis Loom") and its Detour Labyrinth.
 *
 * Chamber mode:
 * - Warm reed-organ synthesis of Beethoven's public-domain Pathétique Adagio (1798, Ab major)
 * - Gentle 24fps film-reel projector chatter
 * - Soft 55 Hz heartbeat pulse (~0.74 Hz lub-dub)
 *
 * Detour Labyrinth mode:
 * - Soft stereo whispers + slow low bass thump + faint rain hiss
 */

type ChamberAudioMode = "OFF" | "CHAMBER" | "DETOUR";

interface OrganChord {
  freqs: number[];
  beats: number;
}

// Public-domain opening cantabile melody of Beethoven's Sonata No. 8 "Pathétique" 2nd Mvt (Ab major, 1798)
const PATHETIQUE_ADAGIO: OrganChord[] = [
  { freqs: [103.83, 207.65, 261.63, 311.13], beats: 2.5 }, // Ab2 Ab3 C4 Eb4 (melody C4)
  { freqs: [116.54, 207.65, 233.08, 311.13], beats: 1.5 }, // Bb2 Ab3 Bb3 Eb4 (melody Bb3/Eb4)
  { freqs: [123.47, 233.08, 293.66, 392.0], beats: 2.0 }, // Eb/G tension -> G4
  { freqs: [103.83, 207.65, 261.63, 349.23], beats: 2.0 }, // F4 sigh
  { freqs: [103.83, 207.65, 261.63, 311.13], beats: 2.5 }, // Eb4 warm resolution
  { freqs: [130.81, 207.65, 261.63, 415.3], beats: 2.0 }, // Ab4 lift
  { freqs: [116.54, 233.08, 293.66, 392.0], beats: 2.0 }, // G4 yearning
  { freqs: [155.56, 233.08, 311.13, 466.16], beats: 2.5 }, // Bb4 cadence
  { freqs: [103.83, 207.65, 261.63, 311.13], beats: 3.0 }, // Ab major rest
];

class HeartChamberAudioEngine {
  private ctx: AudioContext | null = null;
  private mode: ChamberAudioMode = "OFF";
  private masterGain: GainNode | null = null;
  private activeNodes: Array<{ stop?: () => void; disconnect: () => void }> = [];
  private timers: number[] = [];
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public stop(): void {
    this.mode = "OFF";
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];
    this.activeNodes.forEach((node) => {
      try {
        node.stop?.();
      } catch {
        // Ignore already stopped
      }
      try {
        node.disconnect();
      } catch {
        // Ignore already disconnected
      }
    });
    this.activeNodes = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
  }

  public start(nextMode: "CHAMBER" | "DETOUR"): void {
    if (this.mode === nextMode) return;
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.mode = nextMode;
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.28, now + 0.8);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (nextMode === "CHAMBER") {
      this.startProjectorChatter(ctx, master);
      this.scheduleHeartbeat(ctx, master);
      this.stepIndex = 0;
      this.scheduleAdagioChord(ctx, master);
    } else {
      this.startDetourStereoWhispers(ctx, master);
      this.scheduleDetourBassThump(ctx, master);
    }
  }

  // Gentle 24fps mechanical film-reel projector chatter
  private startProjectorChatter(ctx: AudioContext, dest: GainNode): void {
    const sampleRate = ctx.sampleRate;
    const bufLen = sampleRate * 2;
    const buf = ctx.createBuffer(1, bufLen, sampleRate);
    const data = buf.getChannelData(0);
    const samplesPerFrame = Math.floor(sampleRate / 24);

    for (let i = 0; i < bufLen; i++) {
      const posInFrame = i % samplesPerFrame;
      // Short damped mechanical gate click every 1/24s + soft tape hiss
      const click =
        posInFrame < 26
          ? (Math.random() * 2 - 1) * Math.exp(-posInFrame / 7) * 0.42
          : (Math.random() * 2 - 1) * 0.014;
      data[i] = click;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1450, ctx.currentTime);
    filter.Q.setValueAtTime(1.4, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, ctx.currentTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
    this.activeNodes.push(src, filter, gain);
  }

  // Soft 55 Hz heartbeat lub-dub pulse (~0.74 Hz)
  private scheduleHeartbeat(ctx: AudioContext, dest: GainNode): void {
    if (this.mode !== "CHAMBER") return;
    const now = ctx.currentTime;

    const triggerBeat = (offsetSec: number, peakGain: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(55, now + offsetSec);
      osc.frequency.exponentialRampToValueAtTime(44, now + offsetSec + 0.19);

      gain.gain.setValueAtTime(0.0001, now + offsetSec);
      gain.gain.linearRampToValueAtTime(peakGain, now + offsetSec + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offsetSec + 0.24);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + offsetSec);
      osc.stop(now + offsetSec + 0.26);
    };

    triggerBeat(0, 0.24); // Lub
    triggerBeat(0.28, 0.16); // Dub

    const id = window.setTimeout(() => {
      this.scheduleHeartbeat(ctx, dest);
    }, 1360);
    this.timers.push(id);
  }

  // Warm reed-organ voicing of Beethoven's Pathétique Adagio
  private scheduleAdagioChord(ctx: AudioContext, dest: GainNode): void {
    if (this.mode !== "CHAMBER") return;
    const chord = PATHETIQUE_ADAGIO[this.stepIndex % PATHETIQUE_ADAGIO.length];
    this.stepIndex += 1;

    const now = ctx.currentTime;
    const dur = chord.beats * 0.88;

    const organFilter = ctx.createBiquadFilter();
    organFilter.type = "lowpass";
    organFilter.frequency.setValueAtTime(920, now);
    organFilter.Q.setValueAtTime(0.9, now);
    organFilter.connect(dest);

    chord.freqs.forEach((freq) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const env = ctx.createGain();

      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = "sawtooth";
      osc2.frequency.setValueAtTime(freq * 1.002, now);
      const reedMix = ctx.createGain();
      reedMix.gain.setValueAtTime(0.22, now);

      const level = 0.16 / Math.sqrt(chord.freqs.length);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(level, now + 0.28);
      env.gain.setValueAtTime(level * 0.9, now + dur * 0.72);
      env.gain.exponentialRampToValueAtTime(0.0006, now + dur + 0.45);

      osc1.connect(env);
      osc2.connect(reedMix);
      reedMix.connect(env);
      env.connect(organFilter);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.5);
      osc2.stop(now + dur + 0.5);
    });

    const id = window.setTimeout(() => {
      this.scheduleAdagioChord(ctx, dest);
    }, Math.round(dur * 1000));
    this.timers.push(id);
  }

  // Detour Labyrinth: Stereo whispers & rain streak hush
  private startDetourStereoWhispers(ctx: AudioContext, dest: GainNode): void {
    const sampleRate = ctx.sampleRate;
    const buf = ctx.createBuffer(2, sampleRate * 4, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * 0.5;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1250, ctx.currentTime);
    bp.Q.setValueAtTime(2.6, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.22, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(520, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(bp.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, ctx.currentTime);

    src.connect(bp);
    bp.connect(gain);

    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      const panLfo = ctx.createOscillator();
      panLfo.frequency.setValueAtTime(0.17, ctx.currentTime);
      const panDepth = ctx.createGain();
      panDepth.gain.setValueAtTime(0.75, ctx.currentTime);
      panLfo.connect(panDepth);
      panDepth.connect(panner.pan);
      gain.connect(panner);
      panner.connect(dest);
      panLfo.start();
      this.activeNodes.push(panner, panLfo, panDepth);
    } else {
      gain.connect(dest);
    }

    src.start();
    lfo.start();
    this.activeNodes.push(src, bp, lfo, lfoGain, gain);
  }

  // Detour Labyrinth: Slow low bass thump
  private scheduleDetourBassThump(ctx: AudioContext, dest: GainNode): void {
    if (this.mode !== "DETOUR") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(64, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.32);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.38);

    const id = window.setTimeout(() => {
      this.scheduleDetourBassThump(ctx, dest);
    }, 1680);
    this.timers.push(id);
  }

  // Tactile SFX
  public playWoodJump(muted: boolean, comboIdx: number): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [330, 415.3, 523.25];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freqs[comboIdx % freqs.length], now);
    osc.frequency.exponentialRampToValueAtTime(
      freqs[comboIdx % freqs.length] * 1.18,
      now + 0.09
    );
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playDialClick(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.045);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playShardMintChord(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [207.65, 261.63, 311.13, 415.3, 523.25, 622.25];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.05);
    });
  }
}

export const heartChamberAudio = new HeartChamberAudioEngine();

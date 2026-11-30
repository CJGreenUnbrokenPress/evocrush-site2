/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

/**
 * Self-contained procedural Web Audio synthesizer for Hand Chamber II
 * ("The Concession Workshop & Selective Craft Scale") & Highway Scales Detour.
 *
 * Workshop mode:
 * - Johann Sebastian Bach's public-domain Prelude in C Major, BWV 846 (1722)
 *   arpeggiated on a warm plucked harpsichord/marimba hybrid voice
 * - Layered over steady 52 Hz wooden grain-mill thumps
 *
 * Detour mode:
 * - Subtle desert wind whispers (stereo-panned bandpassed breeze) + soft pendulum tick
 */

type HandAudioMode = "OFF" | "WORKSHOP" | "DETOUR";

// Classic Bach Prelude in C Major (BWV 846, 1722, Public Domain) opening harmonic arpeggio cells
const BACH_BWV846_CELLS: number[][] = [
  // Measure 1: C major (C4 E4 G4 C5 E5)
  [261.63, 329.63, 392.0, 523.25, 659.25, 392.0, 523.25, 659.25],
  // Measure 2: Dm7/C (C4 D4 A4 D5 F5)
  [261.63, 293.66, 440.0, 587.33, 698.46, 440.0, 587.33, 698.46],
  // Measure 3: G7/B (B3 D4 G4 D5 F5)
  [246.94, 293.66, 392.0, 587.33, 698.46, 392.0, 587.33, 698.46],
  // Measure 4: C major (C4 E4 G4 C5 E5)
  [261.63, 329.63, 392.0, 523.25, 659.25, 392.0, 523.25, 659.25],
  // Measure 5: Am/C (C4 E4 A4 E5 A5)
  [261.63, 329.63, 440.0, 659.25, 880.0, 440.0, 659.25, 880.0],
  // Measure 6: D7/C (C4 D4 F#4 A4 D5)
  [261.63, 293.66, 369.99, 440.0, 587.33, 369.99, 440.0, 587.33],
  // Measure 7: G/B (B3 D4 G4 D5 G5)
  [246.94, 293.66, 392.0, 587.33, 783.99, 392.0, 587.33, 783.99],
  // Measure 8: Cmaj7/B (B3 C4 E4 G4 C5)
  [246.94, 261.63, 329.63, 392.0, 523.25, 329.63, 392.0, 523.25],
];

class HandChamberAudioEngine {
  private ctx: AudioContext | null = null;
  private mode: HandAudioMode = "OFF";
  private masterGain: GainNode | null = null;
  private activeNodes: Array<{ stop?: () => void; disconnect: () => void }> = [];
  private timers: number[] = [];
  private cellIdx = 0;
  private noteIdx = 0;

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
        // Already stopped
      }
      try {
        node.disconnect();
      } catch {
        // Already disconnected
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

  public start(nextMode: "WORKSHOP" | "DETOUR"): void {
    if (this.mode === nextMode) return;
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.mode = nextMode;
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.28, now + 0.7);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (nextMode === "WORKSHOP") {
      this.cellIdx = 0;
      this.noteIdx = 0;
      this.scheduleBachNote(ctx, master);
      this.scheduleGrainMillThump(ctx, master);
    } else {
      this.startDesertWindWhispers(ctx, master);
      this.schedulePendulumTick(ctx, master);
    }
  }

  // Warm plucked harpsichord/marimba synthesis of Bach's Prelude in C Major (BWV 846)
  private scheduleBachNote(ctx: AudioContext, dest: GainNode): void {
    if (this.mode !== "WORKSHOP") return;
    const cell = BACH_BWV846_CELLS[this.cellIdx % BACH_BWV846_CELLS.length];
    const freq = cell[this.noteIdx % cell.length];

    const now = ctx.currentTime;

    // Marimba woody fundamental + gentle harpsichord pluck overtone
    const marimba = ctx.createOscillator();
    marimba.type = "sine";
    marimba.frequency.setValueAtTime(freq, now);

    const pluck = ctx.createOscillator();
    pluck.type = "triangle";
    pluck.frequency.setValueAtTime(freq * 2, now);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + 0.36);

    const env = ctx.createGain();
    const accent = this.noteIdx === 0 ? 0.2 : 0.14;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(accent, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 0.62);

    const pluckGain = ctx.createGain();
    pluckGain.gain.setValueAtTime(0.28, now);
    pluckGain.gain.exponentialRampToValueAtTime(0.02, now + 0.14);

    marimba.connect(filter);
    pluck.connect(pluckGain);
    pluckGain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    marimba.start(now);
    pluck.start(now);
    marimba.stop(now + 0.65);
    pluck.stop(now + 0.65);

    this.noteIdx += 1;
    if (this.noteIdx >= cell.length) {
      this.noteIdx = 0;
      this.cellIdx += 1;
    }

    const id = window.setTimeout(() => {
      this.scheduleBachNote(ctx, dest);
    }, 240);
    this.timers.push(id);
  }

  // Steady 52 Hz wooden grain-mill thump
  private scheduleGrainMillThump(ctx: AudioContext, dest: GainNode): void {
    if (this.mode !== "WORKSHOP") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.26);

    const id = window.setTimeout(() => {
      this.scheduleGrainMillThump(ctx, dest);
    }, 960);
    this.timers.push(id);
  }

  // Detour Labyrinth: Subtle desert wind whispers
  private startDesertWindWhispers(ctx: AudioContext, dest: GainNode): void {
    const buf = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        prev = (prev + 0.03 * white) / 1.03;
        data[i] = prev * 2.4;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, ctx.currentTime);
    filter.Q.setValueAtTime(1.5, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(180, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
    lfo.start();
    this.activeNodes.push(src, filter, lfo, lfoGain, gain);
  }

  private schedulePendulumTick(ctx: AudioContext, dest: GainNode): void {
    if (this.mode !== "DETOUR") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.05);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.07);

    const id = window.setTimeout(() => {
      this.schedulePendulumTick(ctx, dest);
    }, 1150);
    this.timers.push(id);
  }

  // Tactile SFX
  public playBrassSlide(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playWeightPlace(muted: boolean, balanced: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = balanced ? "triangle" : "sine";
    osc.frequency.setValueAtTime(balanced ? 523.25 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(balanced ? 659.25 : 155, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playForgeTriumph(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((f, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }
}

export const handChamberAudio = new HandChamberAudioEngine();

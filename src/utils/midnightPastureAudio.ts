/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

import { PastureFigureKind } from "../config/midnightPastureConfig";

type PastureAmbienceMode = "PASTURE" | "DETOUR";

/**
 * Procedural zero-asset Web Audio engine for Layer 2:
 * "The Midnight Pasture Call-and-Herd" & Ranch-Alley Detour.
 * Guarantees full oscillator & timer cleanup on room transitions for Chromebook safety.
 */
class MidnightPastureAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: AudioScheduledSourceNode[] = [];
  private cricketTimer: number | null = null;
  private currentMode: PastureAmbienceMode | null = null;
  private isRunning = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(mode: PastureAmbienceMode): void {
    if (this.isRunning && this.currentMode === mode) return;
    this.stop();

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isRunning = true;
    this.currentMode = mode;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 0.75);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (mode === "PASTURE") {
      this.startNightBreeze(ctx, master);
      this.scheduleCricketChirp(ctx, master);
    } else {
      this.startDetourAlleyHum(ctx, master);
    }
  }

  public stop(): void {
    this.isRunning = false;
    this.currentMode = null;

    if (this.cricketTimer !== null) {
      window.clearTimeout(this.cricketTimer);
      this.cricketTimer = null;
    }

    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeSources = [];

    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnected nodes
      }
    }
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

  private startNightBreeze(ctx: AudioContext, dest: AudioNode): void {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = 0.14;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start();

    this.activeSources.push(noise);
    this.activeNodes.push(filter, gain);
  }

  private scheduleCricketChirp(ctx: AudioContext, dest: AudioNode): void {
    if (!this.isRunning || this.currentMode !== "PASTURE") return;

    const now = ctx.currentTime;
    const chirpCount = 3;
    for (let i = 0; i < chirpCount; i++) {
      const start = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(4150 + (i % 2) * 80, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.022, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.06);
    }

    const delayMs = 2400 + Math.floor(Math.random() * 2200);
    this.cricketTimer = window.setTimeout(() => {
      if (this.ctx && this.masterGain && this.isRunning) {
        this.scheduleCricketChirp(this.ctx, this.masterGain);
      }
    }, delayMs);
  }

  private startDetourAlleyHum(ctx: AudioContext, dest: AudioNode): void {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 62;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 140;

    const gain = ctx.createGain();
    gain.gain.value = 0.18;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start();

    this.activeSources.push(osc);
    this.activeNodes.push(filter, gain);
  }

  /**
   * Procedural barnyard voice synthesis ("Moo!", "Cluck!", "Baa!", "Oink!", "Clang!", "Quack!")
   */
  public playAnimalVoice(kind: PastureFigureKind, muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === "cow") {
      // Warm resonant "MOO!" formant sweep
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      sub.type = "triangle";
      osc.frequency.setValueAtTime(132, now);
      osc.frequency.linearRampToValueAtTime(168, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(118, now + 0.62);

      sub.frequency.setValueAtTime(66, now);
      sub.frequency.linearRampToValueAtTime(84, now + 0.2);
      sub.frequency.exponentialRampToValueAtTime(59, now + 0.62);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(360, now);
      filter.frequency.linearRampToValueAtTime(520, now + 0.22);
      filter.frequency.linearRampToValueAtTime(280, now + 0.62);
      filter.Q.value = 3.2;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
      gain.gain.setValueAtTime(0.14, now + 0.42);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.66);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.68);
      sub.stop(now + 0.68);
      return;
    }

    if (kind === "hen") {
      // Three crisp playful "CLUCK-CLUCK-CLUCK!" bursts
      [0, 0.12, 0.24].forEach((offset, idx) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const base = idx === 1 ? 590 : 500;
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.42, t + 0.035);
        osc.frequency.exponentialRampToValueAtTime(base * 0.72, t + 0.085);

        filter.type = "bandpass";
        filter.frequency.value = 1100;
        filter.Q.value = 2.1;

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.095);
      });
      return;
    }

    if (kind === "sheep") {
      // Gentle vibrato "BAA!" bleat
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(295, now + 0.45);

      lfo.type = "sine";
      lfo.frequency.value = 14;
      lfoGain.gain.value = 18;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = "bandpass";
      filter.frequency.value = 820;
      filter.Q.value = 2.4;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
      gain.gain.setValueAtTime(0.12, now + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.5);
      osc.stop(now + 0.5);
      return;
    }

    if (kind === "pig") {
      // Double playful nasal "OINK-OINK!"
      [0, 0.17].forEach((offset, idx) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(idx === 0 ? 175 : 200, t);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 295 : 325, t + 0.075);
        osc.frequency.exponentialRampToValueAtTime(160, t + 0.13);

        filter.type = "bandpass";
        filter.frequency.value = 540;
        filter.Q.value = 3.6;

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.145);
      });
      return;
    }

    if (kind === "scarecrow") {
      // Metallic tin-bucket "CLANG!"
      [620, 948, 1425].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "square" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.34);

        gain.gain.setValueAtTime(idx === 0 ? 0.11 : 0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.38);
      });
      return;
    }

    // Playful rubber-duck "QUACK-QUACK!"
    [0, 0.14].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(430, t + 0.1);

      filter.type = "bandpass";
      filter.frequency.value = 1280;
      filter.Q.value = 3.0;

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playHerdSuccess(muted: boolean, herdedCount: number): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [392, 440, 494, 523, 587, 659];
    const root = scale[Math.min(scale.length - 1, Math.max(0, herdedCount - 1))];

    [root, root * 1.25].forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  public playMismatchNudge(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [260, 195].forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  public playTackRoomUnlock(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.57);
    });
  }

  public playGateClick(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

export const midnightPastureAudio = new MidnightPastureAudioEngine();

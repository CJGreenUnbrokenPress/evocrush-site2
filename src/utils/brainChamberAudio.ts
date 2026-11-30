/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

/**
 * Procedural Web Audio Engine for Brain Chamber II ("The Rooftop Radio Booth").
 *
 * - Booth Mode: Claude Debussy's public-domain Arabesque No. 1 (1888)
 *   synthesized through a warm, lightly crackling vintage AM radio speaker
 *   bandpass filter over soft desert wind and a steady 52 Hz transformer hum.
 * - Detour Mode: Stereo desert wind whispers + gentle AM carrier hiss.
 * - Tactile SFX for brass lab-ring tower moves, splicer dials, unlock chimes,
 *   and detour transitions.
 */

type BrainAudioMode = "BOOTH" | "DETOUR";

// Opening flowing E-major triad arpeggios inspired by Debussy's Arabesque No. 1 (1888, Public Domain)
const ARABESQUE_NO1_PHRASE: readonly { freq: number; beat: number; dur: number }[] = [
  // Measure 1 — dreamy E major / C#m7 / A major ascending wave
  { freq: 164.81, beat: 0.0, dur: 1.4 }, // E3
  { freq: 246.94, beat: 0.35, dur: 1.1 }, // B3
  { freq: 329.63, beat: 0.7, dur: 1.0 }, // E4
  { freq: 415.30, beat: 1.05, dur: 0.9 }, // G#4
  { freq: 493.88, beat: 1.4, dur: 0.9 }, // B4
  { freq: 659.25, beat: 1.75, dur: 1.1 }, // E5
  { freq: 554.37, beat: 2.15, dur: 0.9 }, // C#5
  { freq: 493.88, beat: 2.55, dur: 0.9 }, // B4
  { freq: 415.30, beat: 2.95, dur: 1.1 }, // G#4

  // Measure 2 — descending liquid triplet veil
  { freq: 220.00, beat: 3.45, dur: 1.4 }, // A3
  { freq: 277.18, beat: 3.8, dur: 1.0 }, // C#4
  { freq: 329.63, beat: 4.15, dur: 1.0 }, // E4
  { freq: 440.00, beat: 4.5, dur: 0.9 }, // A4
  { freq: 554.37, beat: 4.85, dur: 1.1 }, // C#5
  { freq: 493.88, beat: 5.25, dur: 0.9 }, // B4
  { freq: 440.00, beat: 5.65, dur: 0.9 }, // A4
  { freq: 369.99, beat: 6.05, dur: 1.1 }, // F#4

  // Measure 3 — F#m7 to B9 luminous suspension
  { freq: 185.00, beat: 6.6, dur: 1.3 }, // F#3
  { freq: 277.18, beat: 6.95, dur: 1.0 }, // C#4
  { freq: 369.99, beat: 7.3, dur: 1.0 }, // F#4
  { freq: 440.00, beat: 7.65, dur: 0.9 }, // A4
  { freq: 493.88, beat: 8.0, dur: 1.2 }, // B4
  { freq: 415.30, beat: 8.45, dur: 0.9 }, // G#4
  { freq: 369.99, beat: 8.85, dur: 0.9 }, // F#4
  { freq: 329.63, beat: 9.25, dur: 1.3 }, // E4

  // Measure 4 — gentle cadence back to E major
  { freq: 246.94, beat: 9.85, dur: 1.2 }, // B3
  { freq: 311.13, beat: 10.2, dur: 1.0 }, // D#4
  { freq: 369.99, beat: 10.55, dur: 1.0 }, // F#4
  { freq: 493.88, beat: 10.9, dur: 1.2 }, // B4
  { freq: 415.30, beat: 11.4, dur: 1.4 }, // G#4
  { freq: 329.63, beat: 11.95, dur: 1.6 }, // E4
];

const PHRASE_DURATION_SEC = 13.6;

class BrainChamberAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private mode: BrainAudioMode = "BOOTH";
  private masterGain: GainNode | null = null;
  private radioBus: BiquadFilterNode | null = null;
  private loopTimer: number | null = null;
  private crackleTimer: number | null = null;
  private humOsc: OscillatorNode | null = null;
  private windNodes: AudioNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public start(mode: BrainAudioMode): void {
    if (this.isPlaying && this.mode === mode) return;
    if (this.isPlaying) {
      this.stop();
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.mode = mode;
    this.isPlaying = true;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.9);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Vintage AM radio speaker filter (warm 1050 Hz bandpass)
    const radioBand = ctx.createBiquadFilter();
    radioBand.type = "bandpass";
    radioBand.frequency.value = 1080;
    radioBand.Q.value = 0.85;
    radioBand.connect(master);
    this.radioBus = radioBand;

    // 1. Soft desert wind bed (stereo whispered bands in Detour mode)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    if (mode === "BOOTH") {
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.value = 340;
      windFilter.Q.value = 1.6;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.055;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSource.start();
      this.windNodes.push(windSource, windFilter, windGain);

      // 2. Steady 52 Hz transformer hum
      const hum = ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.value = 52;
      const humGain = ctx.createGain();
      humGain.gain.value = 0.06;
      hum.connect(humGain);
      humGain.connect(master);
      hum.start();
      this.humOsc = hum;
      this.windNodes.push(humGain);

      // 3. Light AM radio crackle ticks
      this.crackleTimer = window.setInterval(() => {
        if (!this.isPlaying || !this.ctx || !this.radioBus) return;
        this.triggerRadioCrackle(this.ctx, this.radioBus);
      }, 420);

      // 4. Debussy Arabesque No. 1 phrase loop
      this.scheduleArabesquePhrase();
      this.loopTimer = window.setInterval(() => {
        if (this.isPlaying && this.mode === "BOOTH") {
          this.scheduleArabesquePhrase();
        }
      }, PHRASE_DURATION_SEC * 1000);
    } else {
      // DETOUR MODE: Stereo desert whispers + soft AM relay hiss
      const pans = [-0.65, 0.65];
      const freqs = [460, 720];
      pans.forEach((panVal, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;

        const filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = freqs[idx];
        filt.Q.value = 2.6;

        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = 0.19 + idx * 0.09;
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 140;
        lfo.connect(lfoDepth);
        lfoDepth.connect(filt.frequency);

        const g = ctx.createGain();
        g.gain.value = 0.055;

        src.connect(filt);
        filt.connect(g);

        if (typeof ctx.createStereoPanner === "function") {
          const panner = ctx.createStereoPanner();
          panner.pan.value = panVal;
          g.connect(panner);
          panner.connect(master);
          this.windNodes.push(panner);
        } else {
          g.connect(master);
        }

        src.start();
        lfo.start();
        this.windNodes.push(src, filt, lfo, lfoDepth, g);
      });

      // Quiet 52 Hz distant mast hum
      const hum = ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.value = 52;
      const humGain = ctx.createGain();
      humGain.gain.value = 0.035;
      hum.connect(humGain);
      humGain.connect(master);
      hum.start();
      this.humOsc = hum;
      this.windNodes.push(humGain);

      // Gentle radio static crackles
      this.crackleTimer = window.setInterval(() => {
        if (!this.isPlaying || !this.ctx || !this.radioBus) return;
        this.triggerRadioCrackle(this.ctx, this.radioBus);
      }, 650);
    }
  }

  private triggerRadioCrackle(ctx: AudioContext, dest: AudioNode): void {
    if (Math.random() > 0.55) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1400 + Math.random() * 1900, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.014, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  private scheduleArabesquePhrase(): void {
    if (!this.ctx || !this.radioBus) return;
    const ctx = this.ctx;
    const dest = this.radioBus;
    const startAt = ctx.currentTime + 0.08;

    for (const note of ARABESQUE_NO1_PHRASE) {
      const t = startAt + note.beat;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const g = ctx.createGain();

      // Warm vintage felt-piano / celesta blend through AM radio filter
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.freq, t);

      harmonic.type = "sine";
      harmonic.frequency.setValueAtTime(note.freq * 2, t);

      const hGain = ctx.createGain();
      hGain.gain.value = 0.16;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, t + note.dur);

      osc.connect(g);
      harmonic.connect(hGain);
      hGain.connect(g);
      g.connect(dest);

      osc.start(t);
      harmonic.start(t);
      osc.stop(t + note.dur + 0.05);
      harmonic.stop(t + note.dur + 0.05);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.humOsc) {
      try {
        this.humOsc.stop();
        this.humOsc.disconnect();
      } catch {
        // ignore already stopped
      }
      this.humOsc = null;
    }
    for (const node of this.windNodes) {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore cleanup
      }
    }
    this.windNodes = [];
    if (this.radioBus) {
      try {
        this.radioBus.disconnect();
      } catch {
        // ignore
      }
      this.radioBus = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
  }

  public playRingLift(muted: boolean, ringSize: number): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreq = 560 - ringSize * 55;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.09);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playRingDrop(muted: boolean, ringSize: number): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreq = 520 - ringSize * 48;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq * 1.08, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.11);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playRingInvalid(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.14);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playDialClick(muted: boolean, locked = false): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = locked ? "sine" : "triangle";
    osc.frequency.setValueAtTime(locked ? 659.25 : 410, now);
    if (locked) {
      osc.frequency.setValueAtTime(880, now + 0.07);
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(locked ? 0.11 : 0.07, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + (locked ? 0.28 : 0.09));

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (locked ? 0.3 : 0.1));
  }

  public playTowerUnlock(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [329.63, 415.30, 493.88, 659.25];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playDetourStatic(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.28);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 640;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playShardChime(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [329.63, 415.30, 493.88, 659.25, 830.61];
    chord.forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.85);
    });
  }
}

export const brainChamberAudio = new BrainChamberAudioEngine();

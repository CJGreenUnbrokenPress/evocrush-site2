/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

/**
 * Self-contained procedural Web Audio synthesizer for the Starlight Drive-In:
 * - Warm 1920s window-speaker rendition of Claude Debussy's public-domain
 *   "Clair de Lune" (1905) through a vintage bandpass speaker filter + soft crackle
 * - Gentle Sonoran desert night wind (filtered noise with slow <0.15 Hz breeze)
 * - Subtle 60 Hz cinema projector hum
 * - Tactile water-paddle splash, rubber duck chime, relic discovery & booth power-up SFX
 */

interface NoteStep {
  freqs: number[];
  beats: number;
  velocity?: number;
}

// Public-domain opening phrase of Debussy's Clair de Lune (Db major, dreamy 9/8 rubato)
const CLAIR_DE_LUNE_PHRASE: NoteStep[] = [
  { freqs: [369.99, 698.46], beats: 2.0, velocity: 0.42 }, // F#4/Gb4 + F5 gentle arrival
  { freqs: [277.18, 554.37], beats: 2.0, velocity: 0.36 }, // Db4 + Db5
  { freqs: [311.13, 622.25], beats: 1.0, velocity: 0.32 }, // Eb4 + Eb5
  { freqs: [277.18, 554.37], beats: 1.0, velocity: 0.3 }, // Db4 + Db5
  { freqs: [246.94, 493.88], beats: 2.0, velocity: 0.34 }, // Cb4 + Cb5 (B)
  { freqs: [277.18, 554.37], beats: 1.0, velocity: 0.3 }, // Db4 + Db5
  { freqs: [246.94, 493.88], beats: 2.5, velocity: 0.34 }, // B3 + B4
  { freqs: [233.08, 466.16], beats: 2.0, velocity: 0.32 }, // Bb3 + Bb4
  { freqs: [246.94, 493.88], beats: 1.0, velocity: 0.28 }, // B3 + B4
  { freqs: [233.08, 466.16], beats: 2.0, velocity: 0.3 }, // Bb3 + Bb4
  { freqs: [207.65, 415.3], beats: 2.5, velocity: 0.33 }, // Ab3 + Ab4
  { freqs: [185.0, 369.99], beats: 2.0, velocity: 0.34 }, // Gb3 + Gb4
  { freqs: [207.65, 415.3], beats: 1.0, velocity: 0.29 }, // Ab3 + Ab4
  { freqs: [185.0, 369.99], beats: 2.0, velocity: 0.32 }, // Gb3 + Gb4
  { freqs: [174.61, 349.23, 554.37], beats: 3.0, velocity: 0.36 }, // F3 + F4 + Db5 warm cadence
  { freqs: [138.59, 277.18, 415.3, 554.37], beats: 3.5, velocity: 0.38 }, // Db major rest chord
];

class StarlightDriveInAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private speakerBus: BiquadFilterNode | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private windLfo: OscillatorNode | null = null;
  private crackleNode: AudioBufferSourceNode | null = null;
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private seqTimer: number | null = null;
  private stepIdx = 0;
  private running = false;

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

  public startAmbience(): boolean {
    if (this.running) return true;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.32, now + 0.9);
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1920s window-speaker bandpass filter (warm midrange focus)
    const speakerFilter = ctx.createBiquadFilter();
    speakerFilter.type = "bandpass";
    speakerFilter.frequency.setValueAtTime(1150, now);
    speakerFilter.Q.setValueAtTime(0.75, now);
    speakerFilter.connect(master);
    this.speakerBus = speakerFilter;

    // 1. Soft Desert Night Wind (filtered brown noise + slow <0.12 Hz LFO)
    const windBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const windData = windBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < windData.length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      windData[i] = lastOut * 2.2;
    }
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = windBuf;
    windSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "lowpass";
    windFilter.frequency.setValueAtTime(210, now);

    const windLfo = ctx.createOscillator();
    windLfo.frequency.setValueAtTime(0.09, now);
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.setValueAtTime(85, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.16, now);

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windSrc.start(now);
    windLfo.start(now);
    this.windNode = windSrc;
    this.windLfo = windLfo;

    // 2. Vintage 1920s speaker dust crackle (sparse soft pops)
    const crackleBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const crackleData = crackleBuf.getChannelData(0);
    for (let i = 0; i < crackleData.length; i++) {
      crackleData[i] =
        Math.random() < 0.0014 ? (Math.random() * 2 - 1) * 0.45 : (Math.random() * 2 - 1) * 0.008;
    }
    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = crackleBuf;
    crackleSrc.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = "highpass";
    crackleFilter.frequency.setValueAtTime(1600, now);

    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.055, now);

    crackleSrc.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(speakerFilter);
    crackleSrc.start(now);
    this.crackleNode = crackleSrc;

    // 3. Subtle 60 Hz projector hum (60 Hz + gentle 120 Hz overtone)
    const hum1 = ctx.createOscillator();
    hum1.type = "sine";
    hum1.frequency.setValueAtTime(60, now);
    const hum2 = ctx.createOscillator();
    hum2.type = "triangle";
    hum2.frequency.setValueAtTime(120, now);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.018, now);
    hum1.connect(humGain);
    hum2.connect(humGain);
    humGain.connect(master);
    hum1.start(now);
    hum2.start(now);
    this.humOsc1 = hum1;
    this.humOsc2 = hum2;

    this.running = true;
    this.stepIdx = 0;
    this.scheduleNextPhraseNote();
    return true;
  }

  private scheduleNextPhraseNote(): void {
    if (!this.running || !this.ctx || !this.speakerBus) return;
    const step = CLAIR_DE_LUNE_PHRASE[this.stepIdx % CLAIR_DE_LUNE_PHRASE.length];
    this.stepIdx += 1;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const baseDur = step.beats * 0.62;
    const vel = step.velocity ?? 0.32;

    step.freqs.forEach((freq, idx) => {
      if (!this.speakerBus) return;
      const startOffset = idx * 0.045;
      const t0 = now + startOffset;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const env = ctx.createGain();

      // Gentle vintage celesta / felt-piano tone with faint tape pitch drift
      const drift = 1 + (Math.random() - 0.5) * 0.0022;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * drift, t0);

      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2 * drift, t0);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(vel / Math.sqrt(step.freqs.length), t0 + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + baseDur + 1.15);

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.speakerBus);

      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + baseDur + 1.25);
      overtone.stop(t0 + baseDur + 1.25);
    });

    this.seqTimer = window.setTimeout(() => {
      this.scheduleNextPhraseNote();
    }, Math.round(baseDur * 1000));
  }

  public stopAmbience(): void {
    this.running = false;
    if (this.seqTimer !== null) {
      window.clearTimeout(this.seqTimer);
      this.seqTimer = null;
    }

    const stopSafely = (node: { stop: () => void; disconnect: () => void } | null) => {
      if (!node) return;
      try {
        node.stop();
      } catch {
        // Already stopped
      }
      try {
        node.disconnect();
      } catch {
        // Already disconnected
      }
    };

    stopSafely(this.windNode);
    stopSafely(this.windLfo);
    stopSafely(this.crackleNode);
    stopSafely(this.humOsc1);
    stopSafely(this.humOsc2);
    this.windNode = null;
    this.windLfo = null;
    this.crackleNode = null;
    this.humOsc1 = null;
    this.humOsc2 = null;

    if (this.speakerBus) {
      try {
        this.speakerBus.disconnect();
      } catch {
        // Ignore
      }
      this.speakerBus = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
  }

  public playSplash(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playDuckQuackChime(muted: boolean, slotIndex: number): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [392.0, 440.0, 493.88, 587.33, 659.25];
    const freq = notes[slotIndex % notes.length];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playBoothPowerUp(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [277.18, 349.23, 415.3, 554.37, 698.46];
    chord.forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.88);
    });
  }
}

export const starlightAudio = new StarlightDriveInAudioEngine();

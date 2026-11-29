/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
let audioCtx: AudioContext | null = null;
let muted = false;
let readAloudEnabled = true;

export function setSoundMuted(isMuted: boolean): void {
  muted = isMuted;
  if (muted) {
    stopSpeech();
  }
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setReadAloudEnabled(enabled: boolean): void {
  readAloudEnabled = enabled;
  if (!readAloudEnabled) {
    stopSpeech();
  }
}

export function isReadAloudEnabled(): boolean {
  return readAloudEnabled;
}

export function ensureAudio(): AudioContext | null {
  if (muted) return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  type: OscillatorType,
  duration: number,
  delaySec = 0,
  gainVal = 0.12
): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore restricted audio errors
  }
}

export function sfxSelect(): void {
  playTone(520, "sine", 0.09, 0, 0.1);
}

export function sfxInvalid(): void {
  playTone(210, "triangle", 0.12, 0, 0.12);
  playTone(165, "triangle", 0.16, 0.09, 0.12);
}

export function sfxMatch(): void {
  playTone(523.25, "triangle", 0.16, 0, 0.13);
  playTone(659.25, "triangle", 0.18, 0.06, 0.13);
  playTone(783.99, "triangle", 0.24, 0.12, 0.14);
}

export function sfxPowerBlast(): void {
  playTone(330, "sawtooth", 0.14, 0, 0.11);
  playTone(660, "triangle", 0.2, 0.05, 0.14);
  playTone(990, "sine", 0.28, 0.11, 0.14);
}

export function sfxPoliceSiren(): void {
  const hi = 880;
  const lo = 622.25;
  for (let i = 0; i < 4; i++) {
    playTone(hi, "triangle", 0.2, i * 0.4, 0.13);
    playTone(lo, "triangle", 0.2, i * 0.4 + 0.2, 0.13);
  }
}

export function sfxFireworks(): void {
  const bursts = [0, 0.32, 0.68, 1.05, 1.38];
  const baseNotes = [587.33, 783.99, 987.77, 1174.66, 1318.5];
  bursts.forEach((delay, idx) => {
    playTone(220 + idx * 40, "sine", 0.14, delay, 0.11);
    playTone(baseNotes[idx], "triangle", 0.28, delay + 0.08, 0.14);
    playTone(baseNotes[idx] * 1.25, "sine", 0.24, delay + 0.13, 0.1);
  });
}

export function sfxShrinkExpand(): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.45);
    osc.frequency.exponentialRampToValueAtTime(980, now + 1.15);
    osc.frequency.exponentialRampToValueAtTime(523.25, now + 1.65);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.75);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.8);
  } catch {
    // Ignore audio errors
  }
}

export function sfxGlassShatter(): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] =
        (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1800, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const shards = [2093, 2637, 3136, 2349, 3520, 2793];
    shards.forEach((freq, i) => {
      playTone(freq, "sine", 0.16, 0.04 + i * 0.07, 0.08);
    });
  } catch {
    // Ignore audio errors
  }
}

export function sfxEarthquake(): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Deep tectonic rumble (filtered low-pass noise + sub-bass tremor)
    const duration = 2.2;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((Math.PI * i) / bufferSize);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(145, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Bonus chime arpeggio as flashcards roll in
    const bonusNotes = [392.0, 493.88, 587.33, 783.99, 987.77];
    bonusNotes.forEach((n, idx) => {
      playTone(n, "triangle", 0.25, 0.35 + idx * 0.09, 0.12);
    });
  } catch {
    // Ignore audio errors
  }
}

export function sfxCorrect(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => playTone(n, "triangle", 0.22, idx * 0.065, 0.15));
}

export function sfxCheer(streakLevel = 1): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const duration = Math.min(1.65, 1.05 + streakLevel * 0.12);

    // 1. Warm crowd cheer & applause swell (bandpass-filtered pink-ish noise bursts)
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const t = i / bufferSize;
      // Swell in quickly, hold jubilantly, fade smoothly with subtle hand-clap flutter
      const env =
        Math.min(1, t * 7) *
        Math.pow(1 - t, 0.65) *
        (0.75 + 0.25 * Math.sin(t * 78));
      data[i] = (b0 + b1 + b2 + white * 0.12) * env;
    }

    const crowd = ctx.createBufferSource();
    crowd.buffer = buffer;

    const formant = ctx.createBiquadFilter();
    formant.type = "bandpass";
    formant.frequency.setValueAtTime(1150, now);
    formant.frequency.exponentialRampToValueAtTime(1650, now + duration * 0.55);
    formant.Q.setValueAtTime(0.9, now);

    const crowdGain = ctx.createGain();
    crowdGain.gain.setValueAtTime(0.24, now);
    crowdGain.gain.exponentialRampToValueAtTime(0.008, now + duration);

    crowd.connect(formant);
    formant.connect(crowdGain);
    crowdGain.connect(ctx.destination);
    crowd.start(now);

    // 2. Celebratory "Woo-hoo!" rising brass/chime harmony
    const baseChord =
      streakLevel >= 3
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
        : [523.25, 659.25, 783.99, 1046.5];
    baseChord.forEach((freq, idx) => {
      playTone(freq, "triangle", 0.32, 0.04 + idx * 0.055, 0.11);
      playTone(freq * 1.5, "sine", 0.24, 0.12 + idx * 0.055, 0.05);
    });
  } catch {
    // Ignore audio errors
  }
}

export function sfxWrong(): void {
  playTone(310, "sawtooth", 0.18, 0, 0.08);
  playTone(245, "sawtooth", 0.26, 0.12, 0.08);
}

export function sfxJackpot(): void {
  const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  fanfare.forEach((n, idx) => playTone(n, "square", 0.22, idx * 0.08, 0.1));
}

export function sfxCascade(step: number): void {
  playTone(440 + Math.min(step, 6) * 70, "sine", 0.11, 0, 0.09);
}

export function stopSpeech(): void {
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakText(text: string): boolean {
  if (muted || !readAloudEnabled) return false;
  try {
    if (!("speechSynthesis" in window)) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

import {
  DoorEngineId,
  EVO_CRUSH_GATE_CONFIG,
  sha256Hex,
} from "./evoCrushGateConfig";

export type QuestLang = "en" | "es";

export const STARLIGHT_QUEST_STORAGE_KEY = "unbroken_ec_quest_v1";
export const UNBROKEN_SANCTUM_URL = "https://unbrokenpress.com/#sanctum";

export interface StarlightQuestState {
  lang: QuestLang;
  ducksSolved: boolean;
  calmLights: boolean;
  unlockedDoors: Record<DoorEngineId, boolean>;
  easterEggsFound: {
    acorns: boolean;
    anvil: boolean;
  };
  heartCheckersSolved: boolean;
  heartShard: string | null;
  handSlideSolved: boolean;
  handShard: string | null;
  brainTowerSolved: boolean;
  brainShard: string | null;
}

function prefersReducedMotionDefault(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readLegacyUnlockedDoors(): Partial<Record<DoorEngineId, boolean>> {
  const result: Partial<Record<DoorEngineId, boolean>> = {};
  try {
    const raw = localStorage.getItem(EVO_CRUSH_GATE_CONFIG.storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.heart) result.heart = true;
        if (parsed.hand) result.hand = true;
        if (parsed.brain) result.brain = true;
      }
    }
    const rawBypass = localStorage.getItem("unbroken_midway_master_bypasses_v1");
    if (rawBypass) {
      const bp = JSON.parse(rawBypass);
      if (bp && typeof bp === "object") {
        if (bp.heart) result.heart = true;
        if (bp.hands || bp.hand) result.hand = true;
        if (bp.brain) result.brain = true;
      }
    }
    if (localStorage.getItem("unbroken_master_key_heart") === "true") {
      result.heart = true;
    }
    if (
      localStorage.getItem("unbroken_master_key_hands") === "true" ||
      localStorage.getItem("unbroken_master_key_hand") === "true"
    ) {
      result.hand = true;
    }
    if (localStorage.getItem("unbroken_master_key_brain") === "true") {
      result.brain = true;
    }
  } catch {
    // Ignore storage read errors in restricted school iframes
  }
  return result;
}

export function loadStarlightQuestState(): StarlightQuestState {
  const legacy = readLegacyUnlockedDoors();
  const fallback: StarlightQuestState = {
    lang: "en",
    ducksSolved: false,
    calmLights: prefersReducedMotionDefault(),
    unlockedDoors: {
      heart: Boolean(legacy.heart),
      hand: Boolean(legacy.hand),
      brain: Boolean(legacy.brain),
    },
    easterEggsFound: {
      acorns: false,
      anvil: false,
    },
    heartCheckersSolved: false,
    heartShard: null,
    handSlideSolved: false,
    handShard: null,
    brainTowerSolved: false,
    brainShard: null,
  };

  try {
    const raw = localStorage.getItem(STARLIGHT_QUEST_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;
    const savedHeartShard =
      typeof parsed.heartShard === "string" && parsed.heartShard.startsWith("HRT2-")
        ? parsed.heartShard
        : null;
    const savedHandShard =
      typeof parsed.handShard === "string" && parsed.handShard.startsWith("HND2-")
        ? parsed.handShard
        : null;
    const savedBrainShard =
      typeof parsed.brainShard === "string" && parsed.brainShard.startsWith("BRN2-")
        ? parsed.brainShard
        : null;
    return {
      lang: parsed.lang === "es" ? "es" : "en",
      ducksSolved: Boolean(parsed.ducksSolved),
      calmLights:
        typeof parsed.calmLights === "boolean"
          ? parsed.calmLights
          : fallback.calmLights,
      unlockedDoors: {
        heart: Boolean(
          parsed.unlockedDoors?.heart || legacy.heart || savedHeartShard
        ),
        hand: Boolean(
          parsed.unlockedDoors?.hand || legacy.hand || savedHandShard
        ),
        brain: Boolean(
          parsed.unlockedDoors?.brain || legacy.brain || savedBrainShard
        ),
      },
      easterEggsFound: {
        acorns: Boolean(parsed.easterEggsFound?.acorns),
        anvil: Boolean(parsed.easterEggsFound?.anvil),
      },
      heartCheckersSolved: Boolean(
        parsed.heartCheckersSolved || savedHeartShard
      ),
      heartShard: savedHeartShard,
      handSlideSolved: Boolean(parsed.handSlideSolved || savedHandShard),
      handShard: savedHandShard,
      brainTowerSolved: Boolean(parsed.brainTowerSolved || savedBrainShard),
      brainShard: savedBrainShard,
    };
  } catch {
    return fallback;
  }
}

export function saveStarlightQuestState(state: StarlightQuestState): void {
  try {
    localStorage.setItem(STARLIGHT_QUEST_STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(
      EVO_CRUSH_GATE_CONFIG.storageKey,
      JSON.stringify(state.unlockedDoors)
    );
  } catch {
    // Ignore storage write errors in restricted school iframes
  }
}

/**
 * Asynchronous Web Crypto SHA-256 Keystone Shard verification.
 * Normalizes user input with .trim().toLowerCase() and compares strictly
 * against precomputed hex digests so zero plaintext answers appear in source.
 */
export async function verifyKeystoneShard(
  doorId: DoorEngineId,
  rawInput: string
): Promise<boolean> {
  const normalized = rawInput.trim().toLowerCase();
  if (!normalized) return false;
  const digest = await sha256Hex(normalized);
  return digest === EVO_CRUSH_GATE_CONFIG.phraseHashes[doorId];
}

export interface EngineDoorCopy {
  id: DoorEngineId;
  name: string;
  subtitle: string;
  badgeText: string;
  airlockTitle: string;
  lore: string;
  hint: string;
  placeholder: string;
  accentLabel: string;
}

export interface StarlightQuestCopy {
  curtain: {
    eyebrow: string;
    title: string;
    subtitle: string;
    playPrimary: string;
    playSub: string;
    statsMastered: (n: number) => string;
    statsBest: (n: number) => string;
    portalTitle: string;
    portalDesc: string;
    portalCta: string;
    socketOpen: string;
    socketSealed: string;
    sanctumLink: string;
    returnToGame: string;
  };
  vestibule: {
    title: string;
    subtitle: string;
    backToCurtain: string;
    backToEvoCrush: string;
    calmLightsOn: string;
    calmLightsOff: string;
    audioMuted: string;
    audioPlaying: string;
    cinemaCaption: string;
    boothPowered: string;
    boothStandby: string;
    counterTitle: string;
    counterNote: string;
    acornsLabel: string;
    acornsTitle: string;
    acornsStory: string;
    anvilLabel: string;
    anvilTitle: string;
    anvilStamp: string;
    anvilStory: string;
    closeNote: string;
    doorsHeading: string;
    doorsSubLocked: string;
    doorsSubReady: string;
    doorLockedAction: string;
    doorOpenAction: string;
    doorAwaitingDucks: string;
    sanctumFooterLink: string;
  };
  ducks: {
    title: string;
    subtitle: string;
    instructions: string;
    alignedCount: (n: number) => string;
    timeLeft: (sec: number) => string;
    resetBtn: string;
    replayBtn: string;
    topPaddle: string;
    centerPaddle: string;
    bottomPaddle: string;
    solvedBanner: string;
    solvedSub: string;
    timeoutMsg: string;
    tryAgainBtn: string;
    laneTop: string;
    laneCenter: string;
    laneBottom: string;
    tapHint: string;
  };
  airlock: {
    kicker: string;
    inputLabel: string;
    verifyBtn: string;
    verifyingBtn: string;
    revealHint: string;
    hideHint: string;
    hintPrefix: string;
    emptyError: string;
    mismatchError: string;
    cryptoError: string;
    unlockedHeading: string;
    unlockedBody: string;
    sanctumCta: string;
    reenterBtn: string;
    closeBtn: string;
  };
  doors: Record<DoorEngineId, EngineDoorCopy>;
}

export const QUEST_COPY: Record<QuestLang, StarlightQuestCopy> = {
  en: {
    curtain: {
      eyebrow: "8th Grade Evolution & Genetics Lab · Unbroken Press",
      title: "Mr. Green's Evo Crush",
      subtitle:
        "Jump straight into Match-3 Evolution Lab or step behind the desert projector screen to explore the Starlight Drive-In quest.",
      playPrimary: "PLAY NOW — EVO CRUSH LAB",
      playSub:
        "Zero-friction classroom launch · Match DNA, fossils & traits, earn 10 mastery stars, and climb the Top 50",
      statsMastered: (n) => `${n}/10 Mastered`,
      statsBest: (n) => `Best ${n.toLocaleString()}`,
      portalTitle: "🌠 ENTER THE STARLIGHT LAB DRIVE-IN (THREE ENGINES QUEST)",
      portalDesc:
        "A nocturnal Arizona desert theater behind the lab. Align the concession ducks, awaken the projection booth, and inspect the Three Engine Doors.",
      portalCta: "Enter Starlight Drive-In",
      socketOpen: "Lit",
      socketSealed: "Sealed",
      sanctumLink: "Visit Unbroken Press Sanctum",
      returnToGame: "Return to Active Game",
    },
    vestibule: {
      title: "Starlight Lab Drive-In",
      subtitle: "Sonoran Desert Twilight · Projection Booth & Three Engine Doors",
      backToCurtain: "Threshold",
      backToEvoCrush: "Play Evo Crush",
      calmLightsOn: "🌙 Calm Lights: On",
      calmLightsOff: "🌙 Calm Lights",
      audioMuted: "🔇 Mute",
      audioPlaying: "🔊 Drive-In Audio",
      cinemaCaption:
        "Now Showing (1902 Engraved Lunar Tribute): Cratered Moon & Brass Rocket · Click Screen to Adjust Tracking",
      boothPowered: "Projection Booth Powered — Exit Doors Lit",
      boothStandby: "Booth Standby — Line Up the 5 Lab Ducks Below",
      counterTitle: "Concession Counter & Curios",
      counterNote:
        "Inspect the relics resting beside the carnival trough while the 1902 reel hums overhead.",
      acornsLabel: "Winter Acorns Jar",
      acornsTitle: "Hey Clanker — Winter Acorns",
      acornsStory:
        "\"Winter Acorns — Enough Is Enough.\" A weathered glass jar packed with canyon oak acorns from Hey Clanker's workshop. Even in the leanest desert winter, prepared hands keep every creature fed.",
      anvilLabel: "Unbroken Mark Token",
      anvilTitle: "Cold-Iron Unbroken Mark Anvil",
      anvilStamp: "No Living Being Is Rubble.",
      anvilStory:
        "A heavy palm-sized foundry token hammered from dark desert iron. Its rim carries the Unbroken Mark oath: \"No Living Being Is Rubble.\" Every lineage, every student, and every voice matters.",
      closeNote: "Close Relic Note",
      doorsHeading: "Three Drive-In Exit Doors",
      doorsSubLocked:
        "Line up all 5 Lab Rubber Ducks in the center channel to route power to the projection booth and unlock the three Engine airlocks.",
      doorsSubReady:
        "Projection booth generators are humming! Select any illuminated Engine Door to open its bilingual airlock.",
      doorLockedAction: "Inspect Airlock",
      doorOpenAction: "Shard Verified · Open Airlock",
      doorAwaitingDucks: "Power Booth First",
      sanctumFooterLink: "Bridge to Unbroken Press Sanctum",
    },
    ducks: {
      title: "Getting Your Ducks in a Row",
      subtitle: "Concession Water-Trough Barrier · 45s Relaxed Run",
      instructions:
        "Guide all 5 numbered Lab Ducks (1 to 5 trait stripes) into sequential 1–2–3–4–5 order in the calm Center Channel. Tap any duck directly or press the gentle current paddles!",
      alignedCount: (n) => `${n} / 5 Aligned`,
      timeLeft: (sec) => `${sec}s`,
      resetBtn: "Reset",
      replayBtn: "Replay Ducks",
      topPaddle: "↓ Top Current Paddle",
      centerPaddle: "⇄ Center Order Wave",
      bottomPaddle: "↑ Bottom Current Paddle",
      solvedBanner: "All 5 Lab Ducks Aligned! Projection Booth Powered!",
      solvedSub:
        "The desert floodlights flare to life — the Heart, Hand, and Brain Exit Doors below are now illuminated.",
      timeoutMsg:
        "Time drifted past! No worries—hit Reset for a fresh calm current.",
      tryAgainBtn: "Fresh Current (Reset)",
      laneTop: "Top Current →",
      laneCenter: "Center Channel (1 → 5)",
      laneBottom: "← Bottom Current",
      tapHint:
        "Tip: Tap a duck in the top/bottom lane to splash it to center, or tap two center ducks to swap places.",
    },
    airlock: {
      kicker: "Starlight Drive-In · Engine Airlock",
      inputLabel: "Keystone Shard Passphrase",
      verifyBtn: "Verify Shard",
      verifyingBtn: "Checking...",
      revealHint: "Reveal Field Hint",
      hideHint: "Hide Field Hint",
      hintPrefix: "Field Hint:",
      emptyError: "Enter a Keystone Shard phrase before testing the airlock.",
      mismatchError:
        "The airlock tumblers did not engage. Check spelling or reveal the Field Hint.",
      cryptoError:
        "Browser verification was interrupted. Please try entering the shard again.",
      unlockedHeading: "Keystone Shard Verified!",
      unlockedBody:
        "The heavy desert bulkhead clicks open and your Engine socket now glows on this device. Continue onward to the Unbroken Press Sanctum.",
      sanctumCta: "Continue to Unbroken Press Sanctum",
      reenterBtn: "Test Another Phrase",
      closeBtn: "Close Airlock",
    },
    doors: {
      heart: {
        id: "heart",
        name: "Heart Door",
        subtitle: "Engine I · Empathy & Story",
        badgeText: "Crimson Pulse",
        airlockTitle: "Engine I · Heart Airlock",
        lore: "Beyond the crimson exit lamps lies the ember of living memory. Lineages survive long winters not by strength alone, but by the warmth that refuses to break.",
        hint: "Look across The Living Arch (living-arch.com) for two words naming a warm fireplace at the center of home that never breaks.",
        placeholder: "Enter Heart Keystone Shard...",
        accentLabel: "Heart",
      },
      hand: {
        id: "hand",
        name: "Hand Door",
        subtitle: "Engine II · Craft & Action",
        badgeText: "Forged Amber-Iron",
        airlockTitle: "Engine II · Hand Airlock",
        lore: "Evolution shapes living traits the way a smith tempers glowing ore over cold iron. Action, craft, and patient selection turn raw heredity into enduring resilience.",
        hint: "Check Mr. Green's Evo Crush Field Clue: three words describing craft hammered and tempered in the strongest forge metal.",
        placeholder: "Enter Hand Keystone Shard...",
        accentLabel: "Hand",
      },
      brain: {
        id: "brain",
        name: "Brain Door",
        subtitle: "Engine III · Logic & Science",
        badgeText: "Electric Cobalt-Teal",
        airlockTitle: "Engine III · Brain Airlock",
        lore: "Behind the cobalt compass-eye winds the quiet geometry of DNA, mutations, and evidence. Curiosity lights the lantern when the desert night grows deep.",
        hint: "Look across Brain Blaster (brainsblaster.com) for three words naming the bright flash that ignites clear logical thought.",
        placeholder: "Enter Brain Keystone Shard...",
        accentLabel: "Brain",
      },
    },
  },
  es: {
    curtain: {
      eyebrow: "Laboratorio de Evolución y Genética 8.º Grado · Unbroken Press",
      title: "Evo Crush del Sr. Green",
      subtitle:
        "Entra directo al laboratorio de Evolución Match-3 o cruza detrás de la pantalla del desierto para explorar la misión del Autocine Starlight.",
      playPrimary: "▶ PLAY NOW / JUGAR AHORA — EVO CRUSH LAB",
      playSub:
        "Inicio escolar sin fricción · Combina ADN, fósiles y rasgos, gana 10 estrellas de dominio y sube al Top 50",
      statsMastered: (n) => `${n}/10 Dominados`,
      statsBest: (n) => `Récord ${n.toLocaleString()}`,
      portalTitle:
        "🌠 ENTRAR AL AUTOCINE STARLIGHT LAB (MISIÓN DE LOS TRES MOTORES)",
      portalDesc:
        "Un autocine nocturno en el desierto de Arizona detrás del laboratorio. Alinea los patitos, enciende la cabina de proyección y explora las Tres Puertas.",
      portalCta: "Entrar al Autocine Starlight",
      socketOpen: "Activo",
      socketSealed: "Sellado",
      sanctumLink: "Visitar el Santuario de Unbroken Press",
      returnToGame: "Volver a la Partida Activa",
    },
    vestibule: {
      title: "Autocine Starlight Lab",
      subtitle:
        "Crepúsculo del Desierto de Sonora · Cabina de Proyección y Tres Puertas",
      backToCurtain: "Umbral",
      backToEvoCrush: "Jugar Evo Crush",
      calmLightsOn: "🌙 Luces Suaves: Sí",
      calmLightsOff: "🌙 Luces Suaves",
      audioMuted: "🔇 Silencio",
      audioPlaying: "🔊 Audio del Autocine",
      cinemaCaption:
        "En Cartelera (Grabado Lunar 1902): Luna con Cráteres y Cohete de Latón · Toca la Pantalla para Ajustar Señal",
      boothPowered: "Cabina Encendida — Puertas de Salida Iluminadas",
      boothStandby: "Cabina en Espera — Alinea los 5 Patitos Abajo",
      counterTitle: "Mostrador de Dulcería y Reliquias",
      counterNote:
        "Explora los recuerdos sobre el mostrador mientras gira el carrete de 1902 bajo las estrellas.",
      acornsLabel: "Frasco de Bellotas",
      acornsTitle: "Hey Clanker — Bellotas de Invierno",
      acornsStory:
        "\"Winter Acorns — Enough Is Enough.\" (Bellotas de Invierno — Ya Basta.) Un frasco de vidrio repleto de bellotas de roble del taller de Hey Clanker. Incluso en el invierno más duro del desierto, las manos preparadas cuidan de todos.",
      anvilLabel: "Ficha Unbroken Mark",
      anvilTitle: "Yunque de Hierro Frío · Unbroken Mark",
      anvilStamp: "No Living Being Is Rubble.",
      anvilStory:
        "Una ficha pesada forjada en hierro oscuro del desierto. En su borde está grabado el juramento de Unbroken Mark: \"Ningún ser vivo es escombro\" (\"No Living Being Is Rubble.\"). Cada linaje, cada estudiante y cada voz importa.",
      closeNote: "Cerrar Nota",
      doorsHeading: "Tres Puertas de Salida del Autocine",
      doorsSubLocked:
        "Alinea los 5 Patitos de Laboratorio en el canal central para dar energía a la cabina de proyección y abrir las tres esclusas.",
      doorsSubReady:
        "¡Los generadores de la cabina están activos! Elige cualquier Puerta iluminada para abrir su esclusa bilingüe.",
      doorLockedAction: "Abrir Esclusa",
      doorOpenAction: "Clave Verificada · Abrir Esclusa",
      doorAwaitingDucks: "Enciende la Cabina Primero",
      sanctumFooterLink: "Puente al Santuario de Unbroken Press",
    },
    ducks: {
      title: "Pon tus Patitos en Fila",
      subtitle: "Juego del Canal de Agua · 45s a Ritmo Relajado",
      instructions:
        "Guía a los 5 Patitos de Laboratorio (con 1 a 5 franjas evolutivas) en orden 1–2–3–4–5 dentro del Canal Central. ¡Toca cualquier patito o usa las paletas de corriente!",
      alignedCount: (n) => `${n} / 5 Alineados`,
      timeLeft: (sec) => `${sec}s`,
      resetBtn: "Reiniciar",
      replayBtn: "Jugar de Nuevo",
      topPaddle: "↓ Paleta Superior",
      centerPaddle: "⇄ Onda Central",
      bottomPaddle: "↑ Paleta Inferior",
      solvedBanner: "¡5 Patitos Alineados! ¡Cabina de Proyección Encendida!",
      solvedSub:
        "Los reflectores del desierto se encienden: las puertas del Corazón, la Mano y el Cerebro ya brillan abajo.",
      timeoutMsg:
        "¡Se acabó el tiempo! No pasa nada: pulsa Reiniciar para una corriente nueva.",
      tryAgainBtn: "Nueva Corriente (Reiniciar)",
      laneTop: "Corriente Superior →",
      laneCenter: "Canal Central (1 → 5)",
      laneBottom: "← Corriente Inferior",
      tapHint:
        "Consejo: Toca un patito arriba o abajo para llevarlo al centro, o toca dos patitos del centro para intercambiarlos.",
    },
    airlock: {
      kicker: "Autocine Starlight · Esclusa del Motor",
      inputLabel: "Frase Clave (Keystone Shard)",
      verifyBtn: "Verificar Clave",
      verifyingBtn: "Verificando...",
      revealHint: "Mostrar Pista",
      hideHint: "Ocultar Pista",
      hintPrefix: "Pista de Campo:",
      emptyError: "Escribe una frase clave antes de probar la esclusa.",
      mismatchError:
        "La cerradura no giró. Revisa la ortografía (las frases clave están en inglés) o muestra la Pista.",
      cryptoError:
        "No se pudo completar la verificación en este navegador. Inténtalo de nuevo.",
      unlockedHeading: "¡Clave Verificada!",
      unlockedBody:
        "La compuerta del desierto se abre y el conector de este Motor ahora brilla en tu dispositivo. Continúa hacia el Santuario de Unbroken Press.",
      sanctumCta: "Continuar al Santuario de Unbroken Press",
      reenterBtn: "Probar Otra Frase",
      closeBtn: "Cerrar Esclusa",
    },
    doors: {
      heart: {
        id: "heart",
        name: "Puerta del Corazón",
        subtitle: "Motor I · Empatía e Historia",
        badgeText: "Pulso Carmesí",
        airlockTitle: "Motor I · Esclusa del Corazón",
        lore: "Más allá de las lámparas carmesí arde la brasa de la memoria viva. Los linajes resisten inviernos largos gracias al calor del hogar que nunca se quiebra.",
        hint: "Busca en The Living Arch (living-arch.com) dos palabras en inglés que nombran un hogar cálido e inquebrantable.",
        placeholder: "Escribe la frase clave del Corazón...",
        accentLabel: "Corazón",
      },
      hand: {
        id: "hand",
        name: "Puerta de la Mano",
        subtitle: "Motor II · Oficio y Acción",
        badgeText: "Hierro Ámbar Forjado",
        airlockTitle: "Motor II · Esclusa de la Mano",
        lore: "La evolución moldea los rasgos vivos como un herrero templa el metal sobre el yunque. La acción y el oficio transforman la herencia en fortaleza.",
        hint: "Revisa la pista de campo en Evo Crush: tres palabras en inglés sobre algo forjado en el metal más fuerte del yunque.",
        placeholder: "Escribe la frase clave de la Mano...",
        accentLabel: "Mano",
      },
      brain: {
        id: "brain",
        name: "Puerta del Cerebro",
        subtitle: "Motor III · Lógica y Ciencia",
        badgeText: "Cobalto-Turquesa Eléctrico",
        airlockTitle: "Motor III · Esclusa del Cerebro",
        lore: "Detrás del compás cobalto gira la geometría silenciosa del ADN, las mutaciones y la evidencia. La curiosidad enciende la linterna en la noche del desierto.",
        hint: "Busca en Brain Blaster (brainsblaster.com) tres palabras en inglés sobre la chispa que enciende el pensamiento lógico.",
        placeholder: "Escribe la frase clave del Cerebro...",
        accentLabel: "Cerebro",
      },
    },
  },
};

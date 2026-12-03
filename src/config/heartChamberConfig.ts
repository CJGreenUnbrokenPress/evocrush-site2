/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

import { QuestLang } from "./starlightQuestConfig";

export const LIVING_ARCH_URL = "https://living-arch.com";

/**
 * Exact Web Crypto SHA-256 helper for zero-plaintext-secret shard sealing.
 */
export async function unbrokenSha256(str: string): Promise<string> {
  const buf = new TextEncoder().encode(str.trim().toLowerCase());
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Mints a verifiable Heart Shard II token: HRT2-XXXX-XXXXXXXX
 * using a 4-char lowercase alphanumeric payload `p` and an 8-char SHA-256 seal.
 */
export async function mintHeartShardII(): Promise<string> {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(4);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let p = "";
  for (let i = 0; i < 4; i++) {
    p += alphabet[bytes[i] % alphabet.length];
  }
  const seal = (await unbrokenSha256("unbroken-heart-v1:ec:" + p)).slice(0, 8);
  return `HRT2-${p.toUpperCase()}-${seal.toUpperCase()}`;
}

export type SpecimenReelId = "tick" | "scorpion" | "yucca" | "vine";

export interface SpecimenReelInfo {
  id: SpecimenReelId;
  reelNumber: number;
  title: string;
  interactionType: string;
  summary: string;
  inscription: string;
}

export interface HeartChamberCopy {
  header: {
    backToDriveIn: string;
    chamberTitle: string;
    chamberSubtitle: string;
    calmLightsOn: string;
    calmLightsOff: string;
    audioMuted: string;
    audioPlaying: string;
    playEvoCrush: string;
    viewReliquary: string;
  };
  media: {
    portholeCaption: string;
    platterTitle: string;
    platterCaption: string;
    benchHeading: string;
    canisterLabel: string;
    canisterTitle: string;
    canisterBody: string;
    duckLabel: string;
    duckTitle: string;
    duckBody: string;
    closeCurio: string;
  };
  checkers: {
    beatLabel: string;
    title: string;
    prompt: string;
    jumpsRemaining: (n: number) => string;
    resetBtn: string;
    solvedBanner: string;
    solvedSub: string;
    replayBtn: string;
    tip: string;
  };
  loom: {
    beatLabel: string;
    title: string;
    lockedNotice: string;
    subtitle: string;
    reelsHeading: string;
    loadedLabel: string;
    loadReelBtn: string;
    ratioHeading: string;
    crimsonLabel: string;
    amberLabel: string;
    ratioSummary: (c: number, a: number) => string;
    projectionistNoteTitle: string;
    projectionistHintNote: string;
    exitDoorsHeading: string;
    exitDoorsSub: string;
    harmonicReadyBadge: string;
    harmonicDormantBadge: string;
    doorHarmonicName: string;
    doorHarmonicDesc: string;
    doorAmberName: string;
    doorAmberDesc: string;
    doorStaticName: string;
    doorStaticDesc: string;
    enterDoorBtn: string;
    reels: SpecimenReelInfo[];
  };
  detour: {
    alleyKicker: string;
    alleyTitle: string;
    alleySubtitle: string;
    alleyMonitorCaption: string;
    lotKicker: string;
    lotTitle: string;
    lotSubtitle: string;
    echoBatName: string;
    echoBatLine: string;
    chooseRule: string;
    warmDoorTitle: string;
    warmDoorSub: string;
    warmDoorCta: string;
    coldDoorTitle: string;
    coldDoorSub: string;
    coldDoorCta: string;
  };
  reliquary: {
    kicker: string;
    title: string;
    subtitle: string;
    shardLabel: string;
    copyBtn: string;
    copiedBtn: string;
    clearedTag: string;
    bridgeHeading: string;
    bridgeMessageLead: string;
    bridgeMessageBody: string;
    visitLivingArch: string;
    visitSanctum: string;
    returnToChamber: string;
    returnToDriveIn: string;
  };
}

export const HEART_CHAMBER_COPY: Record<QuestLang, HeartChamberCopy> = {
  en: {
    header: {
      backToDriveIn: "Starlight Drive-In",
      chamberTitle: "Heart Chamber II",
      chamberSubtitle: "The Projectionist's Green-Room & Symbiosis Loom",
      calmLightsOn: "🌙 Calm Lights: On",
      calmLightsOff: "🌙 Calm Lights",
      audioMuted: "🔇 Mute",
      audioPlaying: "🔊 Booth Audio",
      playEvoCrush: "Play Evo Crush",
      viewReliquary: "View Heart Shard II",
    },
    media: {
      portholeCaption:
        "Upstairs Projection Porthole · Sonoran Desert Night Sky & Smooth Crimson Booth Neon",
      platterTitle: "Splicing Bench Bakelite CRT Monitor",
      platterCaption:
        "Twilight Desert Cactus Bloom & Pollinating Moth · Sepia Field Broadcast (Click to Adjust Tracking)",
      benchHeading: "Projectionist's Splicing Bench Curios",
      canisterLabel: "Hey Clanker Book 3 Film Canister",
      canisterTitle:
        "HEY CLANKER BOOK 3: One Squirrel's Winter Acorn Tin (Full — Do Not Hoard)",
      canisterBody:
        "Scratched onto the rim of this dented 35mm reel tin is a reminder from the canyon oak grove: shared harvests outlast bitter seasons. Leave enough for every neighbor on the branch.",
      duckLabel: "3D-Glasses Lab Duck",
      duckTitle: "Lab Rubber Duck (Red-and-Blue 3D Glasses)",
      duckBody:
        "A veteran Evo Crush rubber duck perched by the splicer wearing vintage red-and-cyan cardboard 3D glasses. With two lenses working together, flat film snaps into living depth.",
      closeCurio: "Close Note",
    },
    checkers: {
      beatLabel: "Beat 1 · Tactile Barrier",
      title: "6×6 Parlor Checkers: The Double-Jump Clear",
      prompt:
        "Clear the 3 dark blocker pieces in one chain of jumps to free the Crimson King.",
      jumpsRemaining: (n) =>
        n === 0
          ? "Chain Complete!"
          : `${n} blocker${n === 1 ? "" : "s"} left`,
      resetBtn: "Reset Board",
      solvedBanner: "Crimson King Freed! Symbiosis Loom Unlocked.",
      solvedSub:
        "A hidden latch under the checkers table clicks open, routing booth power to the ecological film-splicer below.",
      replayBtn: "Replay Checkers",
      tip: "Tap any glowing gold square to leap the Crimson King diagonally over the next dark blocker.",
    },
    loom: {
      beatLabel: "Beat 2 · Ecological Splicer",
      title: "The Co-Evolution Symbiosis Loom",
      lockedNotice:
        "Complete the 6×6 Parlor Checkers chain above to power up the Symbiosis Loom.",
      subtitle:
        "Load 1 Sonoran Desert Specimen Reel onto the splicer and tune the Crimson : Amber Pulse Ratio Dial before stepping through an exit door.",
      reelsHeading: "Sonoran Desert Specimen Reels",
      loadedLabel: "Loaded on Splicer",
      loadReelBtn: "Load Reel",
      ratioHeading: "Crimson : Amber Pulse Ratio Dial",
      crimsonLabel: "Crimson Petals",
      amberLabel: "Amber Wings",
      ratioSummary: (c, a) => `Active Pulse Ratio: ${c} : ${a}`,
      projectionistNoteTitle: "Projectionist's Margin Note",
      projectionistHintNote:
        "Only true Mutualism—where both partners thrive in 3-to-2 harmony—opens the Heart...",
      exitDoorsHeading: "Three Booth Exit Doors",
      exitDoorsSub:
        "Choose your exit carefully. A mismatched reel, ratio, or false door routes behind the concession wall into Ticket Alley.",
      harmonicReadyBadge: "Resonating · 3:2 Mutualism Lock Engaged",
      harmonicDormantBadge: "Dimmed · Awaiting Harmonic Signal",
      doorHarmonicName: "Harmonic Crimson Booth Door",
      doorHarmonicDesc:
        "Pulse-Heart & Ember seal — hums warmly when true desert mutualism aligns.",
      doorAmberName: "Amber Reel-Shutter Door",
      doorAmberDesc:
        "Heavy brass fire-shutter leading toward the service stairwell.",
      doorStaticName: "Cold Static Service Door",
      doorStaticDesc:
        "Unmarked steel exit buzzing faintly beside the transformer box.",
      enterDoorBtn: "Open Door",
      reels: [
        {
          id: "tick",
          reelNumber: 1,
          title: "Tick & Coyote",
          interactionType: "Parasitism",
          summary:
            "One partner drains nutrients from the host while giving nothing in return.",
          inscription: "Margin stamp: \"Taken by stealth; the host grows weary.\"",
        },
        {
          id: "scorpion",
          reelNumber: 2,
          title: "Scorpion & Cricket",
          interactionType: "Predation",
          summary:
            "One desert hunter ambushes and consumes the other to survive the night.",
          inscription: "Margin stamp: \"Swift strike beneath the creosote shadow.\"",
        },
        {
          id: "yucca",
          reelNumber: 3,
          title: "Yucca Moth & Joshua Tree",
          interactionType: "Mutualism",
          summary:
            "The moth pollinates the blossoms while the Joshua tree cradles her seeds—neither species survives without the other.",
          inscription:
            "Inscribed note: \"Three crimson petals shelter two golden wings.\"",
        },
        {
          id: "vine",
          reelNumber: 4,
          title: "Strangler Vine & Mesquite",
          interactionType: "Competition",
          summary:
            "Tangled runners climb the canopy, choking sunlight from the desert mesquite.",
          inscription: "Margin stamp: \"Two roots grasping the same sparse rain.\"",
        },
      ],
    },
    detour: {
      alleyKicker: "Detour Recovery Room · Behind the Concession Wall",
      alleyTitle: "The Drive-In Ticket Alley",
      alleySubtitle:
        "Rain streaks the frosted Venetian blinds while distant highway patrol lights sweep past in slow red-and-blue arcs. Trust the warm color and emblem of the Heart to find your way back.",
      alleyMonitorCaption:
        "Bakelite Security CRT · Twilight Cactus Bloom & Pollinating Moth Feed (Click to Adjust Tracking)",
      lotKicker: "Outer Loop Crossroad · Desert Mist",
      lotTitle: "Abandoned Speaker-Post Lot",
      lotSubtitle:
        "Rows of rusted drive-in speaker posts fade into cool desert fog. A familiar silhouette flutters down beside the cracked asphalt.",
      echoBatName: "Echo the Lab-Coat Bat",
      echoBatLine:
        "\"Squeak! Cold static loops in circles out here, scientist. Follow the Warm Harmonic Crimson Heart emblem back upstairs to the Symbiosis Loom!\"",
      chooseRule:
        "Choose one of the two onward doors using color and emblem logic:",
      warmDoorTitle: "Warm Harmonic Crimson Door",
      warmDoorSub:
        "Pulse-Heart & Ember Icon — returns cleanly to the Symbiosis Loom.",
      warmDoorCta: "Follow Crimson Heart",
      coldDoorTitle: "Cold Static Slate Door",
      coldDoorSub:
        "Fractured Gear-Eye Hybrid Icon — drifts deeper into the misty outer lot.",
      coldDoorCta: "Step Into Cold Static",
    },
    reliquary: {
      kicker: "Heart Chamber II Cleared · Unbroken Press Quest",
      title: "Heart Shard II Reliquary",
      subtitle:
        "You aligned Sonoran Mutualism at 3:2 crimson-to-amber harmony and forged your verified Heart Shard II.",
      shardLabel: "Verified SHA-256 Heart Shard II",
      copyBtn: "📋 Copy Heart Shard II",
      copiedBtn: "✓ Heart Shard II Copied!",
      clearedTag: "Heart Door Status: CLEARED",
      bridgeHeading: "Cross-Domain Bridge Clue #2",
      bridgeMessageLead:
        "⚒️ MESSAGE TO THE SUB-ARCH (living-arch.com — Portal of the Heart):",
      bridgeMessageBody:
        "When the five ceiling fractures groan, mend the 3rd Central Fracture with Molten Gold — Never Cold Iron.",
      visitLivingArch: "Travel to living-arch.com",
      visitSanctum: "Open unbrokenpress.com/#sanctum",
      returnToChamber: "Revisit Green-Room",
      returnToDriveIn: "Back to Starlight Drive-In",
    },
  },
  es: {
    header: {
      backToDriveIn: "Autocine Starlight",
      chamberTitle: "Cámara del Corazón II",
      chamberSubtitle: "Salón Verde del Proyeccionista y Telar de Simbiosis",
      calmLightsOn: "🌙 Luces Suaves: Sí",
      calmLightsOff: "🌙 Luces Suaves",
      audioMuted: "🔇 Silencio",
      audioPlaying: "🔊 Audio de Cabina",
      playEvoCrush: "Jugar Evo Crush",
      viewReliquary: "Ver Fragmento II",
    },
    media: {
      portholeCaption:
        "Mirilla Superior de Proyección · Cielo Nocturno de Sonora y Neón Carmesí Suave",
      platterTitle: "Monitor CRT de Baquelita",
      platterCaption:
        "Flor de Cactus del Desierto y Polilla Polinizadora al Crepúsculo · Señal Sepia (Toca para Ajustar Señal)",
      benchHeading: "Reliquias en la Mesa de Empalme",
      canisterLabel: "Lata de Cine Hey Clanker Libro 3",
      canisterTitle:
        "HEY CLANKER LIBRO 3: Lata de Bellotas de Invierno de Una Ardilla (Llena — No Acaparar)",
      canisterBody:
        "Grabado en el borde de esta lata de 35mm hay un recordatorio del robledal: las cosechas compartidas sobreviven al invierno más frío. Deja suficiente para cada vecino en la rama.",
      duckLabel: "Patito con Gafas 3D",
      duckTitle: "Patito de Laboratorio (Gafas 3D Rojo y Azul)",
      duckBody:
        "Un patito veterano de Evo Crush posado junto al empalmador con gafas 3D clásicas rojo y cian. Cuando dos lentes trabajan juntos, la imagen plana cobra profundidad viva.",
      closeCurio: "Cerrar Nota",
    },
    checkers: {
      beatLabel: "Fase 1 · Barrera Táctil",
      title: "Damas de Salón 6×6: El Salto Encadenado",
      prompt:
        "Elimina las 3 fichas oscuras bloqueadoras en una sola cadena de saltos para liberar al Rey Carmesí.",
      jumpsRemaining: (n) =>
        n === 0
          ? "¡Cadena Completa!"
          : `Falta${n === 1 ? "" : "n"} ${n} ficha${n === 1 ? "" : "s"}`,
      resetBtn: "Reiniciar Tablero",
      solvedBanner: "¡Rey Carmesí Liberado! Telar de Simbiosis Desbloqueado.",
      solvedSub:
        "Un pestillo oculto bajo la mesa de damas se abre y envía energía al empalmador ecológico de abajo.",
      replayBtn: "Repetir Damas",
      tip: "Toca cualquier casilla dorada iluminada para saltar en diagonal con el Rey Carmesí sobre la siguiente ficha oscura.",
    },
    loom: {
      beatLabel: "Fase 2 · Empalmador Ecológico",
      title: "El Telar de Simbiosis Co-Evolutiva",
      lockedNotice:
        "Completa la cadena de Damas de Salón 6×6 arriba para encender el Telar de Simbiosis.",
      subtitle:
        "Carga 1 Carrete de Espécimen del Desierto de Sonora y ajusta el Dial de Pulso Carmesí : Ámbar antes de abrir una puerta de salida.",
      reelsHeading: "Carretes de Especímenes del Desierto de Sonora",
      loadedLabel: "Cargado en el Empalmador",
      loadReelBtn: "Cargar Carrete",
      ratioHeading: "Dial de Proporción Carmesí : Ámbar",
      crimsonLabel: "Pétalos Carmesí",
      amberLabel: "Alas Ámbar",
      ratioSummary: (c, a) => `Proporción Activa: ${c} : ${a}`,
      projectionistNoteTitle: "Nota al Margen del Proyeccionista",
      projectionistHintNote:
        "Solo el verdadero Mutualismo—donde ambos compañeros prosperan en armonía 3 a 2—abre el Corazón...",
      exitDoorsHeading: "Tres Puertas de Salida de la Cabina",
      exitDoorsSub:
        "Elige con cuidado. Un carrete incorrecto, una proporción errónea o una puerta falsa desvían hacia el Callejón de Taquilla.",
      harmonicReadyBadge: "Resonando · Seguro de Mutualismo 3:2 Activo",
      harmonicDormantBadge: "Tenue · Esperando Señal Armónica",
      doorHarmonicName: "Puerta Carmesí Armónica",
      doorHarmonicDesc:
        "Sello de Corazón-Pulso y Brasa — vibra con calidez cuando el mutualismo del desierto se alinea.",
      doorAmberName: "Puerta de Obturador Ámbar",
      doorAmberDesc:
        "Compuerta pesada de latón rumbo a la escalera de servicio.",
      doorStaticName: "Puerta de Servicio Estática Fría",
      doorStaticDesc:
        "Salida metálica sin rótulo que zumba junto a la caja del transformador.",
      enterDoorBtn: "Abrir Puerta",
      reels: [
        {
          id: "tick",
          reelNumber: 1,
          title: "Garrapata y Coyote",
          interactionType: "Parasitismo",
          summary:
            "Un organismo drena nutrientes del huésped sin ofrecer ningún beneficio a cambio.",
          inscription: "Sello al margen: \"Tomado en sigilo; el huésped se debilita.\"",
        },
        {
          id: "scorpion",
          reelNumber: 2,
          title: "Escorpión y Grillo",
          interactionType: "Depredación",
          summary:
            "Un cazador del desierto embosca y consume al otro para sobrevivir la noche.",
          inscription: "Sello al margen: \"Golpe veloz bajo la sombra del desierto.\"",
        },
        {
          id: "yucca",
          reelNumber: 3,
          title: "Polilla de la Yuca y Árbol de Josué",
          interactionType: "Mutualismo",
          summary:
            "La polilla poliniza las flores mientras el árbol resguarda sus semillas: ninguno sobrevive sin el otro.",
          inscription:
            "Nota grabada: \"Tres pétalos carmesí cobijan dos alas doradas.\"",
        },
        {
          id: "vine",
          reelNumber: 4,
          title: "Enredadera Estranguladora y Mezquite",
          interactionType: "Competencia",
          summary:
            "Los tallos trepadores cubren la copa y bloquean la luz solar del mezquite.",
          inscription: "Sello al margen: \"Dos raíces disputando la misma lluvia escasa.\"",
        },
      ],
    },
    detour: {
      alleyKicker: "Sala de Recuperación · Detrás de la Dulcería",
      alleyTitle: "El Callejón de Taquilla del Autocine",
      alleySubtitle:
        "La lluvia recorre las persianas venecianas mientras las luces rojas y azules de una patrulla lejana barren la ventana en ondas suaves. Confía en el color cálido y el emblema del Corazón para regresar.",
      alleyMonitorCaption:
        "CRT de Seguridad en Baquelita · Flor de Cactus y Polilla Nocturna (Toca para Ajustar Señal)",
      lotKicker: "Cruce del Bucle Exterior · Niebla del Desierto",
      lotTitle: "Estacionamiento de Postes Abandonados",
      lotSubtitle:
        "Hileras de postes oxidados de altavoces se pierden en la neblina nocturna. Una silueta conocida desciende junto al asfalto agrietado.",
      echoBatName: "Echo, el Murciélago de Bata de Laboratorio",
      echoBatLine:
        "\"¡Chirrido! La estática fría solo da vueltas en círculos por aquí. ¡Sigue el emblema cálido del Corazón Carmesí para volver al Telar de Simbiosis!\"",
      chooseRule:
        "Elige una de las dos puertas usando la lógica de color y emblema:",
      warmDoorTitle: "Puerta Carmesí Armónica Cálida",
      warmDoorSub:
        "Ícono de Corazón-Pulso y Brasa — regresa sin problemas al Telar de Simbiosis.",
      warmDoorCta: "Seguir al Corazón Carmesí",
      coldDoorTitle: "Puerta Pizarra de Estática Fría",
      coldDoorSub:
        "Ícono Híbrido de Engranaje-Ojo Fracturado — gira hacia el estacionamiento nebuloso.",
      coldDoorCta: "Entrar en la Estática Fría",
    },
    reliquary: {
      kicker: "Cámara del Corazón II Completada · Misión Unbroken Press",
      title: "Relicario del Fragmento del Corazón II",
      subtitle:
        "Alineaste el Mutualismo de Sonora en armonía carmesí-ámbar 3:2 y forjaste tu Fragmento del Corazón II verificado.",
      shardLabel: "Fragmento del Corazón II Verificado (SHA-256)",
      copyBtn: "📋 Copiar Fragmento II",
      copiedBtn: "✓ ¡Fragmento II Copiado!",
      clearedTag: "Estado de Puerta del Corazón: COMPLETADA",
      bridgeHeading: "Pista Puente Entre Dominios #2",
      bridgeMessageLead:
        "⚒️ MENSAJE PARA EL SUB-ARCO (living-arch.com — Portal del Corazón):",
      bridgeMessageBody:
        "Cuando las cinco fracturas del techo giman, repara la 3.ª Fractura Central con Oro Fundido — Nunca con Hierro Frío.",
      visitLivingArch: "Viajar a living-arch.com",
      visitSanctum: "Abrir unbrokenpress.com/#sanctum",
      returnToChamber: "Volver al Salón Verde",
      returnToDriveIn: "Volver al Autocine Starlight",
    },
  },
};

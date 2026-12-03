/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

import { DoorEngineId } from "./evoCrushGateConfig";
import { QuestLang } from "./starlightQuestConfig";

export type LivestockKind = "cow" | "hen" | "sheep" | "pig";
export type PastureFigureKind = LivestockKind | "scarecrow" | "duck";

export interface StallSpec {
  id: LivestockKind;
  capacity: number;
  woodTint: string;
  roofTint: string;
  accentHex: string;
  title: string;
  animalName: string;
  callText: string;
}

export interface EnginePastureFlavor {
  plaqueBadge: string;
  plaqueTitle: string;
  plaqueNote: string;
  lanternTrimHex: string;
  lanternGlowRgba: string;
  borderHex: string;
  surfaceTint: string;
  warmDoorTitle: string;
  warmDoorSub: string;
}

export interface MidnightPastureCopy {
  layerKicker: string;
  title: string;
  subtitle: string;
  instructions: string;
  herdedProgress: (done: number, total: number) => string;
  mistakeCounter: (mistakes: number, max: number) => string;
  resetBtn: string;
  backToLayer1Btn: string;
  replayRanchBtn: string;
  selectedPrompt: (callText: string) => string;
  idlePrompt: string;
  scarecrowWarning: string;
  duckCameoToast: string;
  mismatchToast: (
    heardCall: string,
    stallTitle: string,
    mistakes: number,
    max: number
  ) => string;
  stallFullToast: (stallTitle: string) => string;
  herdSuccessToast: (animalName: string, stallTitle: string, done: number) => string;
  winBannerTitle: string;
  winBannerSub: string;
  scarecrowBubble: string;
  duckBubble: string;
  stalls: Record<LivestockKind, StallSpec>;
  engineFlavor: Record<DoorEngineId, EnginePastureFlavor>;
  detour: {
    kicker: string;
    title: string;
    subtitleScarecrow: string;
    subtitleMismatch: string;
    lanternHintTitle: string;
    lanternHintBody: string;
    headlightCaption: string;
    chooseRule: string;
    warmDoorCta: string;
    coldDoorTitle: string;
    coldDoorSub: string;
    coldDoorCta: string;
    coldShedTitle: string;
    coldShedBody: string;
  };
}

export const MIDNIGHT_PASTURE_COPY: Record<QuestLang, MidnightPastureCopy> = {
  en: {
    layerKicker: "Layer 2 · Behind the Drive-In Fence",
    title: "The Midnight Pasture Call-and-Herd",
    subtitle: "Who Goes Moo in the Fog? · Moonlit Desert Ranch",
    instructions:
      "Sweep your warm brass Barn Lantern over the misty pasture to light each silhouette and read its comic call. Click or tap a lit animal—then tap its matching wooden stall above (or drag it gently home). Leave the Tin Scarecrow on watch!",
    herdedProgress: (done, total) => `${done}/${total} Herded`,
    mistakeCounter: (m, max) => `Missteps ${m}/${max}`,
    resetBtn: "Reset Pasture",
    backToLayer1Btn: "Back to Layer 1",
    replayRanchBtn: "Replay Ranch Layer",
    selectedPrompt: (callText) =>
      `Lantern locked on "${callText}" — tap its matching wooden stall along the top fence!`,
    idlePrompt:
      "Move your lantern or tap any silhouette in the mist to hear and read its voice.",
    scarecrowWarning:
      "CLANG! That's the Hey Clanker Tin Scarecrow—not livestock! Detouring to Ranch Alley...",
    duckCameoToast:
      "QUACK! The Lab-Coat Rubber Duck is just inspecting ranch genetics—leave it waddling free!",
    mismatchToast: (heardCall, stallTitle, mistakes, max) =>
      `Wrong stall! That animal called "${heardCall}", not ${stallTitle} (${mistakes}/${max} missteps).`,
    stallFullToast: (stallTitle) =>
      `${stallTitle} is already snug and full—try another stall!`,
    herdSuccessToast: (animalName, stallTitle, done) =>
      `${animalName} trotted safely into ${stallTitle}! (${done}/6 Herded)`,
    winBannerTitle: "All 6 Livestock Safe! Opening Cedar Tack-Room Reliquary...",
    winBannerSub:
      "The Tin Scarecrow stands guard under the desert stars while your SHA-256 Shard seals.",
    scarecrowBubble: "CLANG! Zero milk in this bucket!",
    duckBubble: "QUACK! Just checking barn genetics!",
    stalls: {
      cow: {
        id: "cow",
        capacity: 2,
        woodTint: "#4C1D24",
        roofTint: "#991B1B",
        accentHex: "#FB7185",
        title: "Red Dairy Stall",
        animalName: "Cow",
        callText: "MOO!",
      },
      hen: {
        id: "hen",
        capacity: 1,
        woodTint: "#4A3516",
        roofTint: "#B45309",
        accentHex: "#FBBF24",
        title: "Sunny Roost Coop",
        animalName: "Hen",
        callText: "CLUCK-CLUCK!",
      },
      sheep: {
        id: "sheep",
        capacity: 2,
        woodTint: "#2D3648",
        roofTint: "#64748B",
        accentHex: "#E2E8F0",
        title: "Cedar Fleece Pen",
        animalName: "Sheep",
        callText: "BAA!",
      },
      pig: {
        id: "pig",
        capacity: 1,
        woodTint: "#442636",
        roofTint: "#9D174D",
        accentHex: "#F472B6",
        title: "Muddy Creek Pen",
        animalName: "Pig",
        callText: "OINK!",
      },
    },
    engineFlavor: {
      heart: {
        plaqueBadge: "Engine I · Crimson Empathy Herd",
        plaqueTitle: "Empathy Lantern & Night Flock",
        plaqueNote:
          "Listen closely to every creature in the desert fog—care and recognition bring the whole herd home.",
        lanternTrimHex: "#FB7185",
        lanternGlowRgba: "rgba(225, 29, 72, 0.42)",
        borderHex: "rgba(251, 113, 133, 0.55)",
        surfaceTint: "rgba(76, 5, 25, 0.35)",
        warmDoorTitle: "Crimson Empathy Barn Door",
        warmDoorSub:
          "Follow the warm crimson lantern glow straight back to the Midnight Pasture.",
      },
      hand: {
        plaqueBadge: "Engine II · Forged Amber Selective-Husbandry Pen",
        plaqueTitle: "Selective-Husbandry Lantern & Corral",
        plaqueNote:
          "Steward each living lineage into its proper pen—and leave riveted iron decoys standing watch.",
        lanternTrimHex: "#FBBF24",
        lanternGlowRgba: "rgba(217, 119, 6, 0.44)",
        borderHex: "rgba(251, 191, 36, 0.55)",
        surfaceTint: "rgba(69, 26, 3, 0.38)",
        warmDoorTitle: "Forged-Amber Husbandry Barn Door",
        warmDoorSub:
          "Follow the warm amber lantern glow straight back to the Midnight Pasture.",
      },
      brain: {
        plaqueBadge: "Engine III · Cobalt Trait-Adaptation Corral",
        plaqueTitle: "Trait-Adaptation Lantern & Night Survey",
        plaqueNote:
          "Observe acoustic and visual traits in the mist—classify all 6 organisms accurately by habitat.",
        lanternTrimHex: "#22D3EE",
        lanternGlowRgba: "rgba(2, 132, 199, 0.44)",
        borderHex: "rgba(34, 211, 238, 0.55)",
        surfaceTint: "rgba(8, 47, 73, 0.4)",
        warmDoorTitle: "Cobalt Trait-Survey Barn Door",
        warmDoorSub:
          "Follow the cool-bright cobalt lantern glow straight back to the Midnight Pasture.",
      },
    },
    detour: {
      kicker: "Two-Door Ranch-Alley Detour",
      title: "The Slatted Ranch Alley",
      subtitleScarecrow:
        "Clank! You tried to pen the riveted Hey Clanker Tin Scarecrow inside a warm livestock stall. The ranch gate swung you into the slatted alley behind the barn.",
      subtitleMismatch:
        "Three animals wandered into mismatched stalls and spooked the corral gate! Take a breather in the quiet slatted alley before stepping back out.",
      lanternHintTitle: "Barn Lantern Hint",
      lanternHintBody:
        "Match all 6 real farm voices—2 Cows (MOO!), 2 Sheep (BAA!), 1 Hen (CLUCK-CLUCK!), and 1 Pig (OINK!)—and leave the Tin Scarecrow on watch. The Lab-Coat Duck is just a friendly visitor.",
      headlightCaption:
        "Slow 0.55 Hz desert cruiser headlights sweeping past the cedar ranch slats (WCAG-safe).",
      chooseRule:
        "Choose one of the two alley doors below—the warm Engine Barn Door returns you directly to the Midnight Pasture.",
      warmDoorCta: "Return to Midnight Pasture",
      coldDoorTitle: "Cold Slate Feed-Shed Door",
      coldDoorSub:
        "A damp cinderblock side passage smelling of old hay and cold tin.",
      coldDoorCta: "Peek Inside Feed Shed",
      coldShedTitle: "Weathered Feed-Shed Annex",
      coldShedBody:
        "A rubber duck in a tiny white lab coat sits atop an empty oat sack, tapping a clipboard: \"Quack! Remember—six warm-blooded farm animals go in the four stalls; the Tin Scarecrow stays out in the fog!\"",
    },
  },
  es: {
    layerKicker: "Capa 2 · Detrás de la Cerca del Autocine",
    title: "El Potrero de Medianoche: Llama y Arrea",
    subtitle: "¿Quién Hace Muu en la Niebla? · Rancho del Desierto bajo la Luna",
    instructions:
      "Desliza tu Linterna de Latón sobre el potrero con niebla para iluminar cada silueta y leer su globo cómico. Toca un animal iluminado y luego su establo de madera arriba (o arrástralo suavemente). ¡Deja al Espantapájaros de Hojalata vigilando!",
    herdedProgress: (done, total) => `${done}/${total} Arreados`,
    mistakeCounter: (m, max) => `Tropiezos ${m}/${max}`,
    resetBtn: "Reiniciar Potrero",
    backToLayer1Btn: "Volver a Capa 1",
    replayRanchBtn: "Repetir Rancho",
    selectedPrompt: (callText) =>
      `Linterna fija en "${callText}" — ¡toca su establo de madera arriba!`,
    idlePrompt:
      "Mueve tu linterna o toca cualquier silueta en la niebla para oír y leer su voz.",
    scarecrowWarning:
      "¡CLANG! ¡Ese es el Espantapájaros de Hojalata de Hey Clanker, no ganado! Desviando al Callejón del Rancho...",
    duckCameoToast:
      "¡CUAC! El Patito de Laboratorio solo revisa la genética del rancho—¡déjalo caminar libre!",
    mismatchToast: (heardCall, stallTitle, mistakes, max) =>
      `¡Establo equivocado! Ese animal dijo "${heardCall}", no ${stallTitle} (${mistakes}/${max} tropiezos).`,
    stallFullToast: (stallTitle) =>
      `¡${stallTitle} ya está lleno y cómodo—prueba otro establo!`,
    herdSuccessToast: (animalName, stallTitle, done) =>
      `¡${animalName} trotó feliz hacia ${stallTitle}! (${done}/6 Arreados)`,
    winBannerTitle:
      "¡Los 6 Animales a Salvo! Abriendo el Relicario del Cuarto de Monturas...",
    winBannerSub:
      "El Espantapájaros de Hojalata vigila bajo las estrellas mientras se sella tu Clave SHA-256.",
    scarecrowBubble: "¡CLANG! ¡Cero leche en esta cubeta!",
    duckBubble: "¡CUAC! ¡Solo revisando genética del granero!",
    stalls: {
      cow: {
        id: "cow",
        capacity: 2,
        woodTint: "#4C1D24",
        roofTint: "#991B1B",
        accentHex: "#FB7185",
        title: "Establo Lechero Rojo",
        animalName: "Vaca",
        callText: "¡MUU!",
      },
      hen: {
        id: "hen",
        capacity: 1,
        woodTint: "#4A3516",
        roofTint: "#B45309",
        accentHex: "#FBBF24",
        title: "Gallinero del Sol",
        animalName: "Gallina",
        callText: "¡CLO-CLO!",
      },
      sheep: {
        id: "sheep",
        capacity: 2,
        woodTint: "#2D3648",
        roofTint: "#64748B",
        accentHex: "#E2E8F0",
        title: "Corral de Cedro y Lana",
        animalName: "Oveja",
        callText: "¡BEE!",
      },
      pig: {
        id: "pig",
        capacity: 1,
        woodTint: "#442636",
        roofTint: "#9D174D",
        accentHex: "#F472B6",
        title: "Corral del Arroyo Fangoso",
        animalName: "Cerdo",
        callText: "¡OINK!",
      },
    },
    engineFlavor: {
      heart: {
        plaqueBadge: "Motor I · Rebaño de Empatía Carmesí",
        plaqueTitle: "Linterna de Empatía y Rebaño Nocturno",
        plaqueNote:
          "Escucha con atención a cada criatura en la niebla del desierto: el cuidado trae a todo el rebaño a casa.",
        lanternTrimHex: "#FB7185",
        lanternGlowRgba: "rgba(225, 29, 72, 0.42)",
        borderHex: "rgba(251, 113, 133, 0.55)",
        surfaceTint: "rgba(76, 5, 25, 0.35)",
        warmDoorTitle: "Puerta Carmesí del Granero",
        warmDoorSub:
          "Sigue el cálido brillo carmesí de la linterna de vuelta al Potrero de Medianoche.",
      },
      hand: {
        plaqueBadge: "Motor II · Corral Ámbar de Crianza Selectiva",
        plaqueTitle: "Linterna de Crianza Selectiva y Corral",
        plaqueNote:
          "Guía cada linaje vivo a su corral adecuado y deja al espantapájaros de hierro montando guardia.",
        lanternTrimHex: "#FBBF24",
        lanternGlowRgba: "rgba(217, 119, 6, 0.44)",
        borderHex: "rgba(251, 191, 36, 0.55)",
        surfaceTint: "rgba(69, 26, 3, 0.38)",
        warmDoorTitle: "Puerta Ámbar Forjado del Granero",
        warmDoorSub:
          "Sigue el cálido brillo ámbar de la linterna de vuelta al Potrero de Medianoche.",
      },
      brain: {
        plaqueBadge: "Motor III · Corral Cobalto de Adaptación de Rasgos",
        plaqueTitle: "Linterna de Adaptación y Estudio Nocturno",
        plaqueNote:
          "Observa los rasgos acústicos y visuales en la niebla y clasifica los 6 organismos en su hábitat.",
        lanternTrimHex: "#22D3EE",
        lanternGlowRgba: "rgba(2, 132, 199, 0.44)",
        borderHex: "rgba(34, 211, 238, 0.55)",
        surfaceTint: "rgba(8, 47, 73, 0.4)",
        warmDoorTitle: "Puerta Cobalto de Estudio del Granero",
        warmDoorSub:
          "Sigue el brillante resplandor cobalto de la linterna de vuelta al Potrero de Medianoche.",
      },
    },
    detour: {
      kicker: "Desvío de Dos Puertas · Callejón del Rancho",
      title: "El Callejón de Tablas del Rancho",
      subtitleScarecrow:
        "¡Clang! Intentaste encerrar al Espantapájaros de Hojalata de Hey Clanker en un establo de animales. La puerta te desvió al callejón de tablas detrás del granero.",
      subtitleMismatch:
        "¡Tres animales entraron en establos equivocados y soltaron el pestillo del corral! Toma un respiro en el callejón antes de volver al potrero.",
      lanternHintTitle: "Pista de la Linterna",
      lanternHintBody:
        "Empareja las 6 voces reales de la granja: 2 Vacas (¡MUU!), 2 Ovejas (¡BEE!), 1 Gallina (¡CLO-CLO!) y 1 Cerdo (¡OINK!), y deja al Espantapájaros vigilando. El Patito de Laboratorio solo está de visita.",
      headlightCaption:
        "Faros lentos de patrulla a 0.55 Hz cruzando entre las tablas de cedro del rancho (seguro WCAG).",
      chooseRule:
        "Elige una de las dos puertas del callejón: la cálida Puerta del Motor te devuelve al Potrero de Medianoche.",
      warmDoorCta: "Volver al Potrero de Medianoche",
      coldDoorTitle: "Puerta Fría de Pizarra del Cobertizo",
      coldDoorSub:
        "Un pasadizo húmedo de concreto con olor a heno viejo y hojalata fría.",
      coldDoorCta: "Asomarse al Cobertizo",
      coldShedTitle: "Anexo del Cobertizo de Forraje",
      coldShedBody:
        "Un patito de hule con bata blanca se sienta sobre un saco de avena con su libreta: \"¡Cuac! Recuerda: seis animales de granja van en los cuatro establos; ¡el Espantapájaros de Hojalata se queda afuera en la niebla!\"",
    },
  },
};

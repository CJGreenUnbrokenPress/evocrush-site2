/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

import { unbrokenSha256 } from "./heartChamberConfig";
import { QuestLang } from "./starlightQuestConfig";

/**
 * Mints a verifiable Hand Shard II token: HND2-XXXX-XXXXXXXX
 * using a 4-char lowercase alphanumeric payload `p` and an 8-char SHA-256 seal.
 */
export async function mintHandShardII(): Promise<string> {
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
  const seal = (await unbrokenSha256("unbroken-hand-v1:ec:" + p)).slice(0, 8);
  return `HND2-${p.toUpperCase()}-${seal.toUpperCase()}`;
}

export type PouchId =
  | "corn"
  | "barley"
  | "tepary"
  | "squash"
  | "gold"
  | "chaff";

export type ScaleZone = "TRAY" | "LEFT" | "RIGHT";

export interface GranaryPouch {
  id: PouchId;
  weight: number;
  isLivingAdaptive: boolean;
  name: string;
  tag: string;
  note: string;
}

export interface HandChamberCopy {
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
    clerestoryCaption: string;
    crtTitle: string;
    crtCaption: string;
    propsHeading: string;
    strongboxLabel: string;
    strongboxTitle: string;
    strongboxEngraving: string;
    strongboxBody: string;
    chalkboardLabel: string;
    chalkboardTitle: string;
    chalkboardQuote: string;
    chalkboardBody: string;
    closeProp: string;
  };
  slide: {
    beatLabel: string;
    title: string;
    prompt: string;
    movesCount: (n: number) => string;
    alignedCount: (n: number) => string;
    resetBtn: string;
    replayBtn: string;
    solvedBanner: string;
    solvedSub: string;
    tip: string;
  };
  scale: {
    beatLabel: string;
    title: string;
    lockedNotice: string;
    subtitle: string;
    leftPanTitle: string;
    rightPanTitle: string;
    trayTitle: string;
    equilibriumReady: string;
    equilibriumUnbalanced: (delta: number) => string;
    deadWeightWarning: string;
    moveLeft: string;
    moveRight: string;
    moveTray: string;
    resetScaleBtn: string;
    ledgerWhisperTitle: string;
    ledgerWhisperBody: string;
    exitDoorsHeading: string;
    exitDoorsSub: string;
    amberReadyBadge: string;
    amberDormantBadge: string;
    doorAmberName: string;
    doorAmberDesc: string;
    doorBullionName: string;
    doorBullionDesc: string;
    doorStaticName: string;
    doorStaticDesc: string;
    enterDoorBtn: string;
    pouches: GranaryPouch[];
  };
  detour: {
    officeKicker: string;
    officeTitle: string;
    officeSubtitle: string;
    officeMonitorCaption: string;
    annexKicker: string;
    annexTitle: string;
    annexSubtitle: string;
    chefDuckName: string;
    chefDuckLine: string;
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

export const HAND_CHAMBER_COPY: Record<QuestLang, HandChamberCopy> = {
  en: {
    header: {
      backToDriveIn: "Starlight Drive-In",
      chamberTitle: "Hand Chamber II",
      chamberSubtitle: "The Concession Workshop & Selective Craft Scale",
      calmLightsOn: "🌙 Calm Lights: On",
      calmLightsOff: "🌙 Calm Lights",
      audioMuted: "🔇 Mute",
      audioPlaying: "🔊 Workshop Audio",
      playEvoCrush: "Play Evo Crush",
      viewReliquary: "View Hand Shard II",
    },
    media: {
      clerestoryCaption:
        "Brass-Caged Edison Filaments (Smooth Warm Pulse) & Sonoran Clerestory Stars",
      crtTitle: "Workbench Bakelite CRT Television",
      crtCaption:
        "Vintage Grain-Mill Waterwheel, Brass Balance Scales & Lantern Harbor Dock · Click to Adjust Tracking",
      propsHeading: "Workshop Counter Relics",
      strongboxLabel: "The Gilded Ledger Strongbox",
      strongboxTitle: "Brass Merchant's Strongbox · The Gilded Ledger",
      strongboxEngraving: "An Honest Hand Needs No Thumb on the Scale",
      strongboxBody:
        "Stamped in deep serif letters along the brass clasp: \"An Honest Hand Needs No Thumb on the Scale.\" Real craftsmanship balances truth and utility—never dead luxury bullion.",
      chalkboardLabel: "Hey Clanker Winter Chalkboard",
      chalkboardTitle:
        "Hey Clanker, How Many Acorns Does One Squirrel Need?",
      chalkboardQuote:
        "Squirrel Winter Math: Enough for Frost + Enough for Spring = Done. Zero Doomsday Bunkers.",
      chalkboardBody:
        "Chalked neatly above the popcorn kettle: winter survival and spring planting belong in balanced halves—never hoarded beyond what living communities need.",
      closeProp: "Close Relic",
    },
    slide: {
      beatLabel: "Beat 1 · Tactile Barrier",
      title: "4×4 Brass Tool-Tag Slide Box",
      prompt:
        "Slide the brushed-brass tool tags (1 to 15) back into order to unlatch the Equilibrium Scale.",
      movesCount: (n) => `Moves: ${n}`,
      alignedCount: (n) => `${n}/15 in Place`,
      resetBtn: "Reset Tray",
      replayBtn: "Replay Slide Box",
      solvedBanner: "Brass Tool-Tag Box Unlocked! Granary Scale Released.",
      solvedSub:
        "The workshop brass counterweight clicks free, illuminating the Two-Pan Balance Beam below.",
      tip: "Tap any glowing brass tag next to the empty recess to slide it smoothly into place. Guaranteed 10-move solvable scramble.",
    },
    scale: {
      beatLabel: "Beat 2 · Selective Craft Balance",
      title: "The Selective Breeding & Winter Granary Scale",
      lockedNotice:
        "Organize the 4×4 Brass Tool-Tag Slide Box above to release the balance beam lock.",
      subtitle:
        "Drag or tap pouches onto the Left Pan (Winter Crew Ration), Right Pan (Spring Selective-Breeding Seed Stock), or Reject Tray before choosing an exit door.",
      leftPanTitle: "Left Pan · Winter Crew Ration",
      rightPanTitle: "Right Pan · Spring Selective-Breeding Seed Stock",
      trayTitle: "Reject Tray (Off Scale)",
      equilibriumReady: "0.0 Equilibrium · Living 4 : 4 Harmony Attuned!",
      equilibriumUnbalanced: (delta) =>
        delta === 0
          ? "Balanced Weight — Check Living Seed Stock"
          : delta > 0
          ? `Tilted Right (+${delta})`
          : `Tilted Left (${delta})`,
      deadWeightWarning:
        "Warning: Non-sprouting bullion or blighted chaff detected on the scale.",
      moveLeft: "Left Pan",
      moveRight: "Right Pan",
      moveTray: "Reject Tray",
      resetScaleBtn: "Clear Scale",
      ledgerWhisperTitle: "Workshop Ledger Whisper",
      ledgerWhisperBody:
        "Four living measures for winter, four living seeds for spring—leave dead gold in the tray...",
      exitDoorsHeading: "Three Workshop Exit Doors",
      exitDoorsSub:
        "Stepping out with an unbalanced beam, dead bullion, or a false door routes into the Highway Scales Back-Office.",
      amberReadyBadge: "Attuned · 0.0 Living Equilibrium Engaged",
      amberDormantBadge: "Unattuned · Awaiting Balanced Living Stock",
      doorAmberName: "Forged-Amber Anvil-Hand Door",
      doorAmberDesc:
        "Central workshop exit stamped with the Anvil-Hand & Gear crest.",
      doorBullionName: "Gilded Bullion Vault Door",
      doorBullionDesc:
        "Ornate gold-plated door bolted beside the coin weigh-chute.",
      doorStaticName: "Cold Static Freight Door",
      doorStaticDesc:
        "Drafty steel loading exit humming near the highway fence.",
      enterDoorBtn: "Open Door",
      pouches: [
        {
          id: "corn",
          weight: 3,
          isLivingAdaptive: true,
          name: "Drought-Hardened Corn",
          tag: "Weight 3 · Adaptive Trait",
          note: "Selected over generations for deep desert stalks and full ears.",
        },
        {
          id: "barley",
          weight: 1,
          isLivingAdaptive: true,
          name: "Frost-Coat Barley",
          tag: "Weight 1 · Adaptive Trait",
          note: "Hardy winter husks bred to endure freezing desert nights.",
        },
        {
          id: "tepary",
          weight: 2,
          isLivingAdaptive: true,
          name: "Deep-Root Tepary Bean",
          tag: "Weight 2 · Adaptive Trait",
          note: "Sonoran heirloom legume thriving on sparse monsoon rain.",
        },
        {
          id: "squash",
          weight: 2,
          isLivingAdaptive: true,
          name: "Sun-Resilient Squash",
          tag: "Weight 2 · Adaptive Trait",
          note: "Thick-rinded desert squash storing seed vitality until spring.",
        },
        {
          id: "gold",
          weight: 7,
          isLivingAdaptive: false,
          name: "Pharaoh's Hoard Gold Ingot",
          tag: "Weight 7 · Dead Luxury Weight",
          note: "Heavy gleaming bullion — cannot sprout, feed a crew, or adapt.",
        },
        {
          id: "chaff",
          weight: 5,
          isLivingAdaptive: false,
          name: "Blighted Empty Chaff",
          tag: "Weight 5 · Spoiled Stock",
          note: "Hollow, mold-damaged husks unfit for winter ration or planting.",
        },
      ],
    },
    detour: {
      officeKicker: "Detour Recovery Room · Behind the Drive-In Fence",
      officeTitle: "The Highway Scales Back-Office",
      officeSubtitle:
        "Frosted Venetian blinds shimmer beneath slow alternating red-and-blue cruiser sweeps while a Bakelite security CRT broadcasts a shaded grain-mill waterwheel and lantern harbor dock. Follow the warm Forged-Amber crest back to the workshop.",
      officeMonitorCaption:
        "Bakelite Security CRT · Grain-Mill Waterwheel, Brass Balance Scales & Lantern Dock (Click to Adjust Tracking)",
      annexKicker: "Outer Loop Crossroad · Concession Storage",
      annexTitle: "Popcorn Kettle Annex",
      annexSubtitle:
        "The scent of toasted desert kernels lingers around a copper kettle. A tiny duck in a tall pleated chef's hat waves a wooden spoon from the shelf.",
      chefDuckName: "Chef-Hat Rubber Duck",
      chefDuckLine:
        "\"Quack! Cold slate just loops past my popcorn kettle, friend! Take the Warm Harmonic Forged-Amber Anvil-Hand door right back to the Granary Scale!\"",
      chooseRule:
        "Navigate back using consistent color and iconology logic — choose one of the two onward doors:",
      warmDoorTitle: "Warm Harmonic Forged-Amber Door",
      warmDoorSub:
        "Anvil-Hand & Gear Crest — guides you straight back to the Granary Scale.",
      warmDoorCta: "Follow Forged-Amber Crest",
      coldDoorTitle: "Cold Discordant Slate Door",
      coldDoorSub:
        "Fractured Hybrid Crest — loops through the dusty Popcorn Kettle Annex.",
      coldDoorCta: "Enter Cold Slate",
    },
    reliquary: {
      kicker: "Hand Chamber II Cleared · Unbroken Press Quest",
      title: "Hand Shard II Reliquary",
      subtitle:
        "You leveled the Selective Breeding & Winter Granary Scale at 4 : 4 living adaptive harmony with zero dead bullion and forged your verified Hand Shard II.",
      shardLabel: "Verified SHA-256 Hand Shard II",
      copyBtn: "📋 Copy Hand Shard II",
      copiedBtn: "✓ Hand Shard II Copied!",
      clearedTag: "Hand Door Status: CLEARED",
      bridgeHeading: "Cross-Domain Bridge Clue #2",
      bridgeMessageLead:
        "⚒️ SURVEYOR'S SEAL FOR THUNDER'S ANVIL (living-arch.com — Portal of the Hand):",
      bridgeMessageBody:
        "Lock the Three Buttress Counterweights in the 5 – 2 – 5 Keystone Load Ratio (12 Tons Total, Zero Shear).",
      visitLivingArch: "Travel to living-arch.com",
      visitSanctum: "Open unbrokenpress.com/#sanctum",
      returnToChamber: "Revisit Concession Workshop",
      returnToDriveIn: "Back to Starlight Drive-In",
    },
  },
  es: {
    header: {
      backToDriveIn: "Autocine Starlight",
      chamberTitle: "Cámara de la Mano II",
      chamberSubtitle: "El Taller de Dulcería y la Balanza de Oficio Selectivo",
      calmLightsOn: "🌙 Luces Suaves: Sí",
      calmLightsOff: "🌙 Luces Suaves",
      audioMuted: "🔇 Silencio",
      audioPlaying: "🔊 Audio del Taller",
      playEvoCrush: "Jugar Evo Crush",
      viewReliquary: "Ver Fragmento II",
    },
    media: {
      clerestoryCaption:
        "Bombillas Edison en Jaulas de Latón (Pulso Suave) y Ventana Estrellada de Sonora",
      crtTitle: "Televisor CRT de Baquelita de Mesa",
      crtCaption:
        "Molino de Agua de Grano, Balanza de Latón y Muelle Portuario con Farol · Toca para Ajustar Señal",
      propsHeading: "Reliquias del Mostrador",
      strongboxLabel: "Cofre de The Gilded Ledger",
      strongboxTitle: "Cofre de Latón del Mercader · The Gilded Ledger",
      strongboxEngraving: "Una Mano Honesta No Necesita Pulgar en la Balanza",
      strongboxBody:
        "Grabado en el broche de latón: \"An Honest Hand Needs No Thumb on the Scale.\" (Una Mano Honesta No Necesita Pulgar en la Balanza). El oficio verdadero equilibra utilidad y vida, nunca oro muerto.",
      chalkboardLabel: "Pizarra de Invierno Hey Clanker",
      chalkboardTitle:
        "Hey Clanker, ¿Cuántas Bellotas Necesita Una Ardilla?",
      chalkboardQuote:
        "Matemática Invernal de la Ardilla: Suficiente para la Helada + Suficiente para la Primavera = Listo. Cero Búnkeres del Fin del Mundo.",
      chalkboardBody:
        "Escrito con tiza sobre la olla de palomitas: la reserva invernal y la siembra primaveral van en mitades equilibradas, sin acaparamiento estéril.",
      closeProp: "Cerrar Reliquia",
    },
    slide: {
      beatLabel: "Fase 1 · Barrera Táctil",
      title: "Caja Deslizante de Fichas de Latón 4×4",
      prompt:
        "Desliza las fichas de latón cepillado (del 1 al 15) en orden para destrabar la Balanza de Equilibrio.",
      movesCount: (n) => `Movimientos: ${n}`,
      alignedCount: (n) => `${n}/15 en su Lugar`,
      resetBtn: "Reiniciar Bandeja",
      replayBtn: "Repetir Caja",
      solvedBanner: "¡Caja de Latón Desbloqueada! Balanza del Granero Liberada.",
      solvedSub:
        "El contrapeso de latón del taller cede e ilumina la Balanza de Dos Platillos abajo.",
      tip: "Toca cualquier ficha dorada iluminada junto al espacio vacío para deslizarla. Mezcla garantizada resoluble en 10 movimientos.",
    },
    scale: {
      beatLabel: "Fase 2 · Balanza de Crianza Selectiva",
      title: "La Balanza de Selección y Granero de Invierno",
      lockedNotice:
        "Ordena la Caja Deslizante de Latón 4×4 arriba para liberar el seguro de la balanza.",
      subtitle:
        "Arrastra o toca los sacos hacia el Platillo Izquierdo (Ración Invernal), Platillo Derecho (Semilla Selectiva de Primavera) o Bandeja de Rechazo antes de elegir una puerta.",
      leftPanTitle: "Platillo Izquierdo · Ración Invernal del Equipo",
      rightPanTitle: "Platillo Derecho · Semillas Selectivas de Primavera",
      trayTitle: "Bandeja de Rechazo (Fuera de la Balanza)",
      equilibriumReady: "Equilibrio 0.0 · ¡Armonía Viva 4 : 4 Sintonizada!",
      equilibriumUnbalanced: (delta) =>
        delta === 0
          ? "Peso Igualado — Revisa las Semillas Vivas"
          : delta > 0
          ? `Inclinado a la Derecha (+${delta})`
          : `Inclinado a la Izquierda (${delta})`,
      deadWeightWarning:
        "Aviso: Se detectó oro inerte o paja podrida sobre la balanza.",
      moveLeft: "Platillo Izq.",
      moveRight: "Platillo Der.",
      moveTray: "Bandeja",
      resetScaleBtn: "Vaciar Balanza",
      ledgerWhisperTitle: "Susurro del Libro de Taller",
      ledgerWhisperBody:
        "Cuatro medidas vivas para el invierno, cuatro semillas vivas para la primavera—deja el oro muerto en la bandeja...",
      exitDoorsHeading: "Tres Puertas de Salida del Taller",
      exitDoorsSub:
        "Salir con la balanza desequilibrada, oro muerto o por una puerta falsa te desvía a la Oficina de Básculas.",
      amberReadyBadge: "Sintonizada · Equilibrio Vivo 0.0 Activo",
      amberDormantBadge: "Sin Sintonizar · Esperando Grano Vivo Equilibrado",
      doorAmberName: "Puerta Ámbar Forjado Mano-Yunque",
      doorAmberDesc:
        "Salida central del taller marcada con el emblema de Mano-Yunque y Engranaje.",
      doorBullionName: "Puerta de Bóveda Dorada",
      doorBullionDesc:
        "Puerta ornamentada con placas de oro junto al conducto de monedas.",
      doorStaticName: "Puerta de Carga Estática Fría",
      doorStaticDesc:
        "Salida metálica fría que vibra junto a la cerca de la carretera.",
      enterDoorBtn: "Abrir Puerta",
      pouches: [
        {
          id: "corn",
          weight: 3,
          isLivingAdaptive: true,
          name: "Maíz Resistente a la Sequía",
          tag: "Peso 3 · Rasgo Adaptativo",
          note: "Seleccionado durante generaciones para tallos fuertes y mazorcas llenas.",
        },
        {
          id: "barley",
          weight: 1,
          isLivingAdaptive: true,
          name: "Cebada de Escarcha",
          tag: "Peso 1 · Rasgo Adaptativo",
          note: "Grano resistente capaz de soportar noches heladas del desierto.",
        },
        {
          id: "tepary",
          weight: 2,
          isLivingAdaptive: true,
          name: "Frijol Tépari de Raíz Profunda",
          tag: "Peso 2 · Rasgo Adaptativo",
          note: "Legumbre nativa de Sonora que prospera con lluvias escasas.",
        },
        {
          id: "squash",
          weight: 2,
          isLivingAdaptive: true,
          name: "Calabaza Resistente al Sol",
          tag: "Peso 2 · Rasgo Adaptativo",
          note: "Cáscara gruesa que protege semillas fértiles hasta la primavera.",
        },
        {
          id: "gold",
          weight: 7,
          isLivingAdaptive: false,
          name: "Lingote de Oro del Faraón",
          tag: "Peso 7 · Lujo Inerte",
          note: "Metal brillante y pesado: no germina, no alimenta y no se adapta.",
        },
        {
          id: "chaff",
          weight: 5,
          isLivingAdaptive: false,
          name: "Paja Vacía con Plaga",
          tag: "Peso 5 · Grano Arruinado",
          note: "Cáscaras huecas y dañadas, inútiles para comer o sembrar.",
        },
      ],
    },
    detour: {
      officeKicker: "Sala de Recuperación · Detrás de la Cerca del Autocine",
      officeTitle: "La Oficina de Básculas de Carretera",
      officeSubtitle:
        "Las persianas venecianas reflejan barridos lentos de luces rojas y azules mientras un CRT de baquelita muestra un molino de agua, una balanza de latón y un muelle iluminado. Sigue el emblema cálido Ámbar Forjado de regreso al taller.",
      officeMonitorCaption:
        "CRT de Seguridad en Baquelita · Molino de Agua, Balanza de Latón y Muelle con Farol (Toca para Ajustar Señal)",
      annexKicker: "Cruce del Bucle Exterior · Depósito de Dulcería",
      annexTitle: "Anexo de la Olla de Palomitas",
      annexSubtitle:
        "El aroma de maíz tostado flota alrededor de una olla de cobre. Un pequeño patito con gorro de chef saluda con una cuchara de madera.",
      chefDuckName: "Patito de Hule con Gorro de Chef",
      chefDuckLine:
        "\"¡Cuac! La pizarra fría solo da vueltas junto a mi olla de palomitas. ¡Cruza la Puerta Cálida Ámbar Forjado de Mano-Yunque para volver a la Balanza del Granero!\"",
      chooseRule:
        "Regresa usando la lógica de color y emblema — elige una de las dos puertas:",
      warmDoorTitle: "Puerta Armónica Ámbar Forjado Cálida",
      warmDoorSub:
        "Emblema Mano-Yunque y Engranaje — te lleva directo a la Balanza del Granero.",
      warmDoorCta: "Seguir Emblema Ámbar Forjado",
      coldDoorTitle: "Puerta Pizarra Discordante Fría",
      coldDoorSub:
        "Emblema Híbrido Fracturado — vuelve al polvoriento Anexo de Palomitas.",
      coldDoorCta: "Entrar en la Pizarra Fría",
    },
    reliquary: {
      kicker: "Cámara de la Mano II Completada · Misión Unbroken Press",
      title: "Relicario del Fragmento de la Mano II",
      subtitle:
        "Nivelaste la Balanza de Selección y Granero en armonía viva 4 : 4 sin oro muerto y forjaste tu Fragmento de la Mano II verificado.",
      shardLabel: "Fragmento de la Mano II Verificado (SHA-256)",
      copyBtn: "📋 Copiar Fragmento II",
      copiedBtn: "✓ ¡Fragmento II Copiado!",
      clearedTag: "Estado de Puerta de la Mano: COMPLETADA",
      bridgeHeading: "Pista Puente Entre Dominios #2",
      bridgeMessageLead:
        "⚒️ SELLO DEL AGRIMENSOR PARA EL YUNQUE DEL TRUENO (living-arch.com — Portal de la Mano):",
      bridgeMessageBody:
        "Asegura los Tres Contrapesos de Contrafuerte en la Proporción de Carga Clave 5 – 2 – 5 (12 Toneladas Totales, Cero Cizalladura).",
      visitLivingArch: "Viajar a living-arch.com",
      visitSanctum: "Abrir unbrokenpress.com/#sanctum",
      returnToChamber: "Volver al Taller de Dulcería",
      returnToDriveIn: "Volver al Autocine Starlight",
    },
  },
};

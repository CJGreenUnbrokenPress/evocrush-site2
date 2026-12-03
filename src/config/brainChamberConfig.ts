/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

import { unbrokenSha256 } from "./heartChamberConfig";
import { QuestLang } from "./starlightQuestConfig";

/**
 * Mints a verifiable Brain Shard II token: BRN2-XXXX-XXXXXXXX
 * using a 4-char lowercase alphanumeric payload `p` and an 8-char SHA-256 seal.
 */
export async function mintBrainShardII(): Promise<string> {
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
  const seal = (await unbrokenSha256("unbroken-brain-v1:ec:" + p)).slice(0, 8);
  return `BRN2-${p.toUpperCase()}-${seal.toUpperCase()}`;
}

export type MechanismOption =
  | "artificial"
  | "selective"
  | "natural"
  | "engineering";

export type CatalogCountOption = 6 | 8 | 10 | 14;
export type ComboThresholdOption = 3 | 4 | 5;

export interface BrainChamberCopy {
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
    rooftopCaption: string;
    crtTitle: string;
    crtCaption: string;
    propsHeading: string;
    whiteboardLabel: string;
    whiteboardTitle: string;
    whiteboardQuote: string;
    whiteboardBody: string;
    duckLabel: string;
    duckTitle: string;
    duckQuote: string;
    duckBody: string;
    closeProp: string;
  };
  tower: {
    beatLabel: string;
    title: string;
    prompt: string;
    mode3Btn: string;
    mode5Btn: string;
    movesCount: (n: number, optimal: number) => string;
    pegLabels: [string, string, string];
    selectedNote: (ringNum: number) => string;
    tapPrompt: string;
    illegalMove: string;
    resetBtn: string;
    replayBtn: string;
    solvedBanner: string;
    solvedMasterBanner: string;
    solvedSub: string;
    tip: string;
  };
  matrix: {
    beatLabel: string;
    title: string;
    lockedNotice: string;
    scenarioTitle: string;
    scenarioBody: string;
    control1Label: string;
    control1Hint: string;
    mechanisms: {
      id: MechanismOption;
      label: string;
      sub: string;
    }[];
    control2Label: string;
    control2Hint: string;
    catalogUnit: string;
    control3Label: string;
    control3Hint: string;
    comboUnit: string;
    tunerLocked: string;
    tunerDrifting: string;
    tunerNeedleLabel: string;
    resetDialBtn: string;
    whisperTitle: string;
    whisperBody: string;
    exitDoorsHeading: string;
    exitDoorsSub: string;
    cobaltReadyBadge: string;
    cobaltDormantBadge: string;
    doorCobaltName: string;
    doorCobaltDesc: string;
    doorCarrierName: string;
    doorCarrierDesc: string;
    doorStaticName: string;
    doorStaticDesc: string;
    enterDoorBtn: string;
  };
  detour: {
    shackKicker: string;
    shackTitle: string;
    shackSubtitle: string;
    shackMonitorCaption: string;
    fenceKicker: string;
    fenceTitle: string;
    fenceSubtitle: string;
    fenceNoteTitle: string;
    fenceNoteBody: string;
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

export const BRAIN_CHAMBER_COPY: Record<QuestLang, BrainChamberCopy> = {
  en: {
    header: {
      backToDriveIn: "Starlight Drive-In",
      chamberTitle: "Brain Chamber II",
      chamberSubtitle: "The Rooftop Radio Booth & Natural Selection Splicer",
      calmLightsOn: "🌙 Calm Lights: On",
      calmLightsOff: "🌙 Calm Lights",
      audioMuted: "🔇 Mute",
      audioPlaying: "🔊 Radio Audio",
      playEvoCrush: "Play Evo Crush",
      viewReliquary: "View Brain Shard II",
    },
    media: {
      rooftopCaption:
        "Breathing Electric Cobalt-Cyan Vacuum Tubes (0.50 Hz) & Rooftop Sonoran Starfield",
      crtTitle: "Night-Vision Wildlife Field-Camera CRT",
      crtCaption:
        "Volcanic Basalt Outcrop, Desert Pocket Mouse & Gliding Barn Owl · Analog IR Field Cam (Click to Adjust Tracking)",
      propsHeading: "Radio Booth Bench Curios",
      whiteboardLabel: "Hey Clanker Science Bench",
      whiteboardTitle: "Hey Clanker Science Bench · Whiteboard Slate",
      whiteboardQuote:
        "HEY CLANKER SCIENCE BENCH: Evolution has no ego—just variation, heritability, and who survives Tuesday",
      whiteboardBody:
        "Scrawled in cobalt dry-erase marker beside a basalt rock sample: nature never plays favorites—inherited traits that match the habitat simply persist across generations.",
      duckLabel: "Radio-Headphone Lab Duck",
      duckTitle: "Lab Rubber Duck · Vintage AM Radio Headphones",
      duckQuote:
        "\"Quack! Tuning into 104.0 kHz... listen closely to the basalt pocket-mouse logs and count the stars on Mr. Green's board!\"",
      duckBody:
        "A bright yellow lab mascot perched beside the vacuum-tube tuner wearing oversized bakelite radio cans, bobbing gently to Debussy's Arabesque No. 1.",
      closeProp: "Close Note",
    },
    tower: {
      beatLabel: "Beat 1 · Tactile Barrier",
      title: "Brass Lab-Ring Tower",
      prompt:
        "Transfer the concentric glowing cobalt beaker-rings from Peg A to Peg C without ever placing a wider ring atop a narrower one.",
      mode3Btn: "3-Ring Standard (7 Moves)",
      mode5Btn: "5-Ring Master Challenge",
      movesCount: (n, optimal) => `Moves: ${n} · Optimal: ${optimal}`,
      pegLabels: ["Peg A · Source", "Peg B · Relay", "Peg C · Target"],
      selectedNote: (ringNum) =>
        `Ring #${ringNum} lifted — tap a destination peg to place it.`,
      tapPrompt: "Tap a peg to lift its top ring, then tap another peg to drop.",
      illegalMove:
        "A wider cobalt ring cannot rest on top of a narrower ring.",
      resetBtn: "Reset Rings",
      replayBtn: "Replay Tower",
      solvedBanner:
        "Brass Lab-Ring Tower Cleared! Natural Selection Splicer Powered.",
      solvedMasterBanner:
        "5-Ring Master Challenge Cleared! Selection Splicer Supercharged.",
      solvedSub:
        "The brass vacuum-tube relay clicks closed, energizing the Basalt Pocket-Mouse Selection Matrix below.",
      tip: "Tap or click any peg with rings to lift the top ring, then tap an empty peg or one holding a wider ring. Use Reset Rings anytime.",
    },
    matrix: {
      beatLabel: "Beat 2 · Natural Selection Splicer",
      title: "The Basalt Pocket-Mouse Selection Matrix",
      lockedNotice:
        "Stack all cobalt rings onto Peg C in the Brass Lab-Ring Tower above to unlock the Selection Splicer dials.",
      scenarioTitle: "Sonoran Field Scenario · Volcanic Basalt Flow",
      scenarioBody:
        "Dark volcanic basalt cooled across the light desert sand. Over generations—with zero human intervention—dark-coated pocket mice outnumbered pale mice on the dark rock because owls spotted pale coats easily.",
      control1Label: "Control 1 · Evolutionary Mechanism Selector",
      control1Hint:
        "Identify the unguided ecological process operating on the dark volcanic rock.",
      mechanisms: [
        {
          id: "artificial",
          label: "Artificial Selection",
          sub: "Human-directed trait choice",
        },
        {
          id: "selective",
          label: "Selective Breeding",
          sub: "Intentional breeder pairing",
        },
        {
          id: "natural",
          label: "Natural Selection",
          sub: "Differential survival in nature",
        },
        {
          id: "engineering",
          label: "Genetic Engineering",
          sub: "Direct laboratory DNA editing",
        },
      ],
      control2Label: "Control 2 · Evo Crush Lab Catalog Constant",
      control2Hint:
        "Total number of 8th Grade Evolution Vocabulary Terms tracked on the main Evo Crush board.",
      catalogUnit: "Terms",
      control3Label: "Control 3 · Row Blaster Combo Threshold",
      control3Hint:
        "Minimum matched tiles in a row that triggers the 2× Row Blaster Surge.",
      comboUnit: "in a Row (2×)",
      tunerLocked: "CYAN NEEDLE LOCKED · 104.0 kHz Harmonic Carrier Engaged!",
      tunerDrifting: "FREQUENCY DRIFTING · Calibrate all 3 Splicer Controls",
      tunerNeedleLabel: "Carrier Resonance",
      resetDialBtn: "Reset Dials",
      whisperTitle: "Field-Guide Whisper",
      whisperBody:
        "Nature—not humans—selected dark coats on basalt; count 10 lab stars and 4-in-a-row for the 2× surge...",
      exitDoorsHeading: "Three Radio-Booth Exit Doors",
      exitDoorsSub:
        "Any miscalibrated control or stepping through a flanking false door routes smoothly into the Transmitter Relay Shack.",
      cobaltReadyBadge: "Attuned · Cyan Frequency Needle Locked",
      cobaltDormantBadge: "Unattuned · Awaiting Calibrated Matrix",
      doorCobaltName: "Electric-Cobalt Synapse-Crown Door",
      doorCobaltDesc:
        "Central rooftop hatch embossed with the Synapse-Crown & Compass-Eye crest.",
      doorCarrierName: "Amber Carrier-Wave Vault Door",
      doorCarrierDesc:
        "Heavy brass transmitter door buzzing along the east catwalk.",
      doorStaticName: "Static Interference Bulkhead Door",
      doorStaticDesc:
        "Weathered iron antenna exit humming with white-noise static.",
      enterDoorBtn: "Open Door",
    },
    detour: {
      shackKicker: "Detour Recovery Room · Behind the Radio Mast",
      shackTitle: "The Transmitter Relay Shack",
      shackSubtitle:
        "Frosted Venetian blinds shimmer beneath smooth alternating red-and-blue highway cruiser lights while a Bakelite relay CRT streams a night-vision wildlife camera over the volcanic basalt ridge. Follow the warm Electric-Cobalt crest back to the Splicer.",
      shackMonitorCaption:
        "Bakelite Relay CRT · Night-Vision Wildlife Cam (Volcanic Basalt, Pocket Mouse & Barn Owl · Click to Adjust Tracking)",
      fenceKicker: "Outer Loop Crossroad · Perimeter Mast",
      fenceTitle: "Generator Fence",
      fenceSubtitle:
        "Cool desert mist curls around the humming transformer fence beyond the drive-in mast. Overhead insulators buzz softly in the starlight—follow the warm harmonic cobalt icon to return.",
      fenceNoteTitle: "Transmitter Perimeter Log",
      fenceNoteBody:
        "Cold discordant slate doors loop back along the misty Generator Fence. Step through the Warm Harmonic Electric-Cobalt Synapse-Crown Door to return to the Selection Splicer with a field-guide whisper.",
      chooseRule:
        "Navigate back using consistent color and iconology logic — choose one of the two onward doors:",
      warmDoorTitle: "Warm Harmonic Electric-Cobalt Door",
      warmDoorSub:
        "Synapse-Crown & Compass-Eye Crest — guides you straight back to the Selection Splicer.",
      warmDoorCta: "Follow Electric-Cobalt Crest",
      coldDoorTitle: "Cold Discordant Slate Door",
      coldDoorSub:
        "Fractured Hybrid Crest — loops through the misty Generator Fence crossroad.",
      coldDoorCta: "Enter Cold Slate",
    },
    reliquary: {
      kicker: "Brain Chamber II Cleared · Unbroken Press Quest",
      title: "Brain Shard II Reliquary",
      subtitle:
        "You locked the Basalt Pocket-Mouse Selection Matrix onto Natural Selection, 10 Evolution Vocabulary Terms, and a 4-in-a-Row (2×) surge, minting your verified Brain Shard II.",
      shardLabel: "Verified SHA-256 Brain Shard II",
      copyBtn: "📋 Copy Brain Shard II",
      copiedBtn: "✓ Brain Shard II Copied!",
      clearedTag: "Brain Door Status: CLEARED",
      bridgeHeading: "Cross-Domain Bridge Clue #2",
      bridgeMessageLead:
        "🏛️ FINAL COORDINATES FOR THE WORLD-ENGINE ASTROLABE (living-arch.com — Portal of the Brain):",
      bridgeMessageBody:
        "Set Thermodynamic Net Drift to 0, Acorn Sufficiency Horizon to 3 Seasons (Enough), and lock the Crimson–Amber–Cobalt Triad.",
      visitLivingArch: "Travel to living-arch.com",
      visitSanctum: "Open unbrokenpress.com/#sanctum",
      returnToChamber: "Revisit Rooftop Radio Booth",
      returnToDriveIn: "Back to Starlight Drive-In",
    },
  },
  es: {
    header: {
      backToDriveIn: "Autocine Starlight",
      chamberTitle: "Cámara del Cerebro II",
      chamberSubtitle:
        "La Cabina de Radio en la Azotea y el Empalmador de Selección Natural",
      calmLightsOn: "🌙 Luces Suaves: Sí",
      calmLightsOff: "🌙 Luces Suaves",
      audioMuted: "🔇 Silencio",
      audioPlaying: "🔊 Audio de Radio",
      playEvoCrush: "Jugar Evo Crush",
      viewReliquary: "Ver Fragmento II",
    },
    media: {
      rooftopCaption:
        "Tubos de Vacío Cobalto-Cian Eléctricos (Pulso Suave 0.50 Hz) y Cielo Estrellado de Sonora",
      crtTitle: "Monitor CRT Nocturno de Vida Silvestre",
      crtCaption:
        "Roca Basáltica Volcánica, Ratón de Bolsillo del Desierto y Búho Planeando · Cámara IR Analógica (Toca para Ajustar Señal)",
      propsHeading: "Reliquias de la Mesa de Radio",
      whiteboardLabel: "Mesa de Ciencias Hey Clanker",
      whiteboardTitle: "Mesa de Ciencias Hey Clanker · Pizarrón Blanco",
      whiteboardQuote:
        "MESA DE CIENCIAS HEY CLANKER: La evolución no tiene ego—solo variación, heredabilidad y quién sobrevive al martes",
      whiteboardBody:
        "Anotado con marcador cobalto junto a una muestra de roca basáltica: la naturaleza no tiene favoritos; los rasgos heredados que se ajustan al hábitat persisten generación tras generación.",
      duckLabel: "Patito de Laboratorio con Audífonos",
      duckTitle: "Patito de Hule · Audífonos Antiguos de Radio AM",
      duckQuote:
        "\"¡Cuac! Sintonizando 104.0 kHz... lee con calma el registro de los ratones de basalto y cuenta las estrellas del tablero del Sr. Green.\"",
      duckBody:
        "Una mascota de laboratorio posada junto al sintonizador de tubos de vacío con audífonos vintage de baquelita, siguiendo suavemente el Arabesco N.º 1 de Debussy.",
      closeProp: "Cerrar Nota",
    },
    tower: {
      beatLabel: "Fase 1 · Barrera Táctil",
      title: "Torre de Anillos de Latón del Laboratorio",
      prompt:
        "Traslada los anillos concéntricos de cobalto brillante desde la Clavija A hasta la Clavija C sin colocar nunca un anillo ancho sobre uno más estrecho.",
      mode3Btn: "Estándar 3 Anillos (7 Mov.)",
      mode5Btn: "Desafío Maestro 5 Anillos",
      movesCount: (n, optimal) => `Movimientos: ${n} · Óptimo: ${optimal}`,
      pegLabels: ["Clavija A · Origen", "Clavija B · Puente", "Clavija C · Meta"],
      selectedNote: (ringNum) =>
        `Anillo #${ringNum} levantado — toca una clavija de destino para colocarlo.`,
      tapPrompt:
        "Toca una clavija para levantar su anillo superior y luego toca otra para soltarlo.",
      illegalMove:
        "Un anillo de cobalto más grande no puede colocarse sobre uno más pequeño.",
      resetBtn: "Reiniciar Anillos",
      replayBtn: "Repetir Torre",
      solvedBanner:
        "¡Torre de Anillos Completada! Empalmador de Selección Natural Encendido.",
      solvedMasterBanner:
        "¡Desafío Maestro de 5 Anillos Superado! Empalmador Sobrecargado.",
      solvedSub:
        "El relé de tubos de vacío encaja y energiza la Matriz de Selección de Ratones de Basalto abajo.",
      tip: "Toca cualquier clavija con anillos para levantar el superior y luego toca una clavija vacía o con un anillo mayor. Usa Reiniciar Anillos cuando quieras.",
    },
    matrix: {
      beatLabel: "Fase 2 · Empalmador de Selección Natural",
      title: "Matriz de Selección del Ratón de Bolsillo de Basalto",
      lockedNotice:
        "Apila todos los anillos de cobalto en la Clavija C de la Torre de Anillos arriba para desbloquear los diales del Empalmador.",
      scenarioTitle: "Escenario de Campo en Sonora · Flujo de Basalto Volcánico",
      scenarioBody:
        "Basalto volcánico oscuro se enfrió sobre la arena clara del desierto. A lo largo de generaciones—sin intervención humana—los ratones de pelaje oscuro superaron en número a los pálidos sobre la roca oscura porque los búhos detectaban fácilmente a los claros.",
      control1Label: "Control 1 · Selector de Mecanismo Evolutivo",
      control1Hint:
        "Identifica el proceso ecológico no guiado que actuó sobre la roca volcánica oscura.",
      mechanisms: [
        {
          id: "artificial",
          label: "Selección Artificial",
          sub: "Elección dirigida por humanos",
        },
        {
          id: "selective",
          label: "Crianza Selectiva",
          sub: "Cruce intencional de criadores",
        },
        {
          id: "natural",
          label: "Selección Natural",
          sub: "Supervivencia diferencial natural",
        },
        {
          id: "engineering",
          label: "Ingeniería Genética",
          sub: "Edición directa de ADN en laboratorio",
        },
      ],
      control2Label: "Control 2 · Constante del Catálogo de Evo Crush",
      control2Hint:
        "Número total de Términos de Vocabulario de Evolución de 8.º grado registrados en el tablero principal.",
      catalogUnit: "Términos",
      control3Label: "Control 3 · Umbral del Combo Destructor de Fila",
      control3Hint:
        "Mínimo de fichas iguales en línea que activa el impulso 2× Destructor de Fila.",
      comboUnit: "en Línea (2×)",
      tunerLocked: "¡AGUJA CIAN FIJADA · Portadora Armónica 104.0 kHz Activa!",
      tunerDrifting:
        "FRECUENCIA INESTABLE · Calibra los 3 controles del Empalmador",
      tunerNeedleLabel: "Resonancia Portadora",
      resetDialBtn: "Reiniciar Diales",
      whisperTitle: "Susurro de la Guía de Campo",
      whisperBody:
        "La naturaleza—no los humanos—seleccionó pelajes oscuros en el basalto; cuenta 10 estrellas del laboratorio y 4 en línea para el impulso 2×...",
      exitDoorsHeading: "Tres Puertas de Salida de la Cabina",
      exitDoorsSub:
        "Cualquier combinación incorrecta o abrir una puerta lateral falsa te desvía a la Caseta del Relé Transmisor.",
      cobaltReadyBadge: "Sintonizada · Aguja Cian Bloqueada",
      cobaltDormantBadge: "Sin Sintonizar · Esperando Matriz Calibrada",
      doorCobaltName: "Puerta Cobalto Eléctrico Corona-Sinapsis",
      doorCobaltDesc:
        "Compuerta central marcada con el emblema Corona-Sinapsis y Ojo-Brújula.",
      doorCarrierName: "Puerta de Bóveda Portadora Ámbar",
      doorCarrierDesc:
        "Pesada puerta de latón del transmisor vibrando junto a la pasarela este.",
      doorStaticName: "Puerta Mamparo de Estática",
      doorStaticDesc:
        "Salida metálica de antena cubierta de ruido blanco en la azotea.",
      enterDoorBtn: "Abrir Puerta",
    },
    detour: {
      shackKicker: "Sala de Recuperación · Detrás del Mástil de Radio",
      shackTitle: "La Caseta del Relé Transmisor",
      shackSubtitle:
        "Las persianas venecianas reflejan barridos suaves alternados de luces rojas y azules de patrulla mientras un CRT de baquelita transmite una cámara nocturna de vida silvestre sobre la cresta de basalto. Sigue el emblema cálido Cobalto Eléctrico de regreso al Empalmador.",
      shackMonitorCaption:
        "CRT del Relé en Baquelita · Cámara Nocturna de Vida Silvestre (Basalto, Ratón de Bolsillo y Búho · Toca para Ajustar Señal)",
      fenceKicker: "Cruce del Bucle Exterior · Perímetro del Mástil",
      fenceTitle: "Cerca del Generador",
      fenceSubtitle:
        "Una bruma fresca del desierto rodea la cerca del transformador detrás de la antena. Los aisladores zumban bajo las estrellas: sigue el emblema cálido armónico de cobalto para volver.",
      fenceNoteTitle: "Bitácora del Perímetro Transmisor",
      fenceNoteBody:
        "Las puertas frías de pizarra discordante regresan siempre por la Cerca del Generador. Cruza la Puerta Cálida Armónica Cobalto Eléctrico Corona-Sinapsis para volver al Empalmador con una pista.",
      chooseRule:
        "Regresa usando la lógica de color y emblema — elige una de las dos puertas:",
      warmDoorTitle: "Puerta Armónica Cobalto Eléctrico Cálida",
      warmDoorSub:
        "Emblema Corona-Sinapsis y Ojo-Brújula — te guía directo de vuelta al Empalmador.",
      warmDoorCta: "Seguir Emblema Cobalto Eléctrico",
      coldDoorTitle: "Puerta Pizarra Discordante Fría",
      coldDoorSub:
        "Emblema Híbrido Fracturado — da vuelta hacia la brumosa Cerca del Generador.",
      coldDoorCta: "Entrar en la Pizarra Fría",
    },
    reliquary: {
      kicker: "Cámara del Cerebro II Completada · Misión Unbroken Press",
      title: "Relicario del Fragmento del Cerebro II",
      subtitle:
        "Calibraste la Matriz del Ratón de Basalto en Selección Natural, 10 Términos de Evolución y 4 en Línea (2×), acuñando tu Fragmento del Cerebro II verificado.",
      shardLabel: "Fragmento del Cerebro II Verificado (SHA-256)",
      copyBtn: "📋 Copiar Fragmento II",
      copiedBtn: "✓ ¡Fragmento II Copiado!",
      clearedTag: "Estado de Puerta del Cerebro: COMPLETADA",
      bridgeHeading: "Pista Puente Entre Dominios #2",
      bridgeMessageLead:
        "🏛️ COORDENADAS FINALES PARA EL ASTROLABIO DEL MOTOR DEL MUNDO (living-arch.com — Portal del Cerebro):",
      bridgeMessageBody:
        "Fija la Deriva Neta Termodinámica en 0, el Horizonte de Suficiencia de Bellotas en 3 Estaciones (Suficiente) y bloquea la Tríada Carmesí–Ámbar–Cobalto.",
      visitLivingArch: "Viajar a living-arch.com",
      visitSanctum: "Abrir unbrokenpress.com/#sanctum",
      returnToChamber: "Volver a la Cabina de Radio",
      returnToDriveIn: "Volver al Autocine Starlight",
    },
  },
};

/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */

/**
 * Centralized configuration for the Unbroken Press "Three Doors" Evolution Engine Gate.
 * Passphrases are stored strictly as SHA-256 hex digests of normalized lowercase text
 * so no plaintext answers appear in source control.
 */
export const EVO_CRUSH_GATE_CONFIG = {
  storageKey: "unbroken_hunt_doors",
  primaryEngine: "hand" as const,
  destinationBaseUrl: "https://unbrokenpress.com",
  phraseHashes: {
    heart: "bc55aba01bda9d32bd95d4555b12784b6f00a15712eb55bea7a48c525bfc4d17",
    hand: "bc7ce4684367ad550fa30291fadb5da28320e11a9c5c47a3396a0fece9005b84",
    brain: "4ffd51c1032ea283de29b3bef35368153a4579941ddbd26f7e769c3f1e909a72",
  },
} as const;

export type DoorEngineId = keyof typeof EVO_CRUSH_GATE_CONFIG.phraseHashes;

export async function sha256Hex(rawInput: string): Promise<string> {
  const normalized = rawInput.trim().toLowerCase();
  const encoded = new TextEncoder().encode(normalized);
  const digestBuffer = await crypto.subtle.digest("SHA-256", encoded);
  const hashBytes = Array.from(new Uint8Array(digestBuffer));
  return hashBytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verifyEnginePassphrase(
  doorId: DoorEngineId,
  rawInput: string
): Promise<{ valid: boolean; destinationUrl: string | null }> {
  const normalized = rawInput.trim().toLowerCase();
  if (!normalized) {
    return { valid: false, destinationUrl: null };
  }
  const digest = await sha256Hex(normalized);
  const expectedHash = EVO_CRUSH_GATE_CONFIG.phraseHashes[doorId];
  if (digest === expectedHash) {
    return {
      valid: true,
      destinationUrl: `${EVO_CRUSH_GATE_CONFIG.destinationBaseUrl}/#key=${encodeURIComponent(
        normalized
      )}`,
    };
  }
  return { valid: false, destinationUrl: null };
}

export const EVO_CRUSH_FIELD_CLUE = {
  engineLabel: "Engine II • The Hand",
  title: "Evo Crush Field Clue",
  clue: "Pressure shapes living lineages the way a blacksmith tempers heated ore on an anvil. Think of three words describing craft hammered from the strongest forge metal — carry them to Door II on the Title Gate.",
} as const;

export interface DoorEngineMeta {
  id: DoorEngineId;
  roman: "I" | "II" | "III";
  doorLabel: string;
  title: string;
  domain: string;
  subLabel: string;
  modalHeader: string;
  riddle: string;
  hint: string;
}

export const DOOR_ENGINES: readonly DoorEngineMeta[] = [
  {
    id: "heart",
    roman: "I",
    doorLabel: "Door I — THE HEART",
    title: "THE HEART",
    domain: "Empathy & Story",
    subLabel: "Engine I • Heart",
    modalHeader: "Engine I • The Heart",
    riddle:
      "Adaptation endures when a lineage refuses to fracture under pressure. Across generations, empathy binds the living story of the World Engines. Enter the Key Phrase forged for the Heart Engine to unlock this gate.",
    hint: "Search The Living Arch (living-arch.com) for the Heart Engine clue — two words naming a warm fireplace at the center of home that never breaks.",
  },
  {
    id: "hand",
    roman: "II",
    doorLabel: "Door II — THE HAND",
    title: "THE HAND",
    domain: "Craft & Action",
    subLabel: "Engine II • Hand",
    modalHeader: "Engine II • The Hand",
    riddle:
      "Selective craft shapes raw inheritance into living purpose — hammer to anvil, parent trait to purposeful design across the World Engines. Enter the Key Phrase tempered for the Hand Engine to unlock this gate.",
    hint: "Check the Field Clue button inside Mr. Green's Evo Crush gameplay: three words describe traits hammered and tempered on a blacksmith's anvil.",
  },
  {
    id: "brain",
    roman: "III",
    doorLabel: "Door III — THE BRAIN",
    title: "THE BRAIN",
    domain: "Logic & Science",
    subLabel: "Engine III • Brain",
    modalHeader: "Engine III • The Brain",
    riddle:
      "Inside every cell winds a double helix of quiet logic — genes transcribed, mutations tested, patterns solved by curious minds across the World Engines. Enter the Key Phrase calibrated for the Brain Engine to unlock this gate.",
    hint: "Search Brain Blaster (brainsblaster.com) for the Brain Engine clue — three words naming the bright flash that ignites clear logical thought.",
  },
] as const;

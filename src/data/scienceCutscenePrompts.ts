/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
export interface ScienceCutsceneSpec {
  vocabId: number;
  sceneTitle: string;
  stageSubtitle: string;
  phaseLabels: [string, string, string];
  scienceCue: string;
  defaultVideoPrompt: string;
  accentHex: string;
  horizonHex: string;
}

export const SCIENCE_CUTSCENE_SPECS: ScienceCutsceneSpec[] = [
  {
    vocabId: 0,
    sceneTitle: "Fossil Strata & Wing Evolution",
    stageSubtitle: "50 Million Years of Gradual Skeletal Transformation",
    phaseLabels: ["Ancient Theropod", "Transitional Feathers", "Modern Gliding Bird"],
    scienceCue:
      "Watch the forelimbs elongate into feathered wings as geological strata build over millions of years—evolution happens across populations over vast spans of time.",
    defaultVideoPrompt:
      "Cinematic natural history transformation illustrating Evolution: over warm golden museum lighting, the subject transitions smoothly across layered fossil strata as ancient reptilian scales gradually develop aerodynamic feathers and graceful bird wings.",
    accentHex: "#f59e0b",
    horizonHex: "#17141f",
  },
  {
    vocabId: 1,
    sceneTitle: "Inherited Trait Transmission",
    stageSubtitle: "Parent DNA Blueprints Passing Physical Features",
    phaseLabels: ["Parent DNA Blueprint", "Pigment Code Transfer", "Inherited Offspring Trait"],
    scienceCue:
      "Observe luminous pigment instructions traveling from parent biological structures to form the offspring's matching iris color—inherited traits come from parent DNA.",
    defaultVideoPrompt:
      "Photorealistic biology macro animation illustrating an Inherited Trait: delicate luminous genetic threads flow gracefully into the subject's eyes and markings, revealing matching inherited color patterns passed from parents to offspring.",
    accentHex: "#3b82f6",
    horizonHex: "#0f172a",
  },
  {
    vocabId: 2,
    sceneTitle: "Active DNA Gene Transcription",
    stageSubtitle: "One Specific Recipe Card Inside the Double Helix",
    phaseLabels: ["Coiled DNA Helix", "Gene Segment Highlight", "Reading Growth Instructions"],
    scienceCue:
      "See the molecular reader lock onto one glowing DNA gene segment and spool out cell-building instructions—a gene is one specific recipe inside every cell.",
    defaultVideoPrompt:
      "High-detail scientific animation illustrating a Gene: the camera dives smoothly into a glowing cell nucleus where a realistic translucent DNA double helix gently unwinds at one golden highlighted gene segment, emitting bright molecular instructions that guide tissue growth.",
    accentHex: "#a855f7",
    horizonHex: "#151026",
  },
  {
    vocabId: 3,
    sceneTitle: "Spontaneous DNA Typo & Blue Lobster",
    stageSubtitle: "A Random Base-Pair Swap Creates a Brand-New Trait",
    phaseLabels: ["Normal DNA Sequence", "Accidental Base Typo", "Rare Cobalt-Blue Trait"],
    scienceCue:
      "Watch a single base-pair letter swap trigger an electric-cyan pulse that shifts the lobster shell from earthy brown to rare cobalt blue—a mutation is a random DNA typo.",
    defaultVideoPrompt:
      "Cinematic scientific transformation illustrating a Genetic Mutation: a single bright cyan spark jumps across a shimmering DNA strand, sending a gentle iridescent wave over the subject that transforms its natural coloration into a rare, gleaming cobalt-blue mutation.",
    accentHex: "#06b6d4",
    horizonHex: "#0b1929",
  },
  {
    vocabId: 4,
    sceneTitle: "Arctic Survival Adaptation",
    stageSubtitle: "Built-In Insulation & Camouflage in Freezing Winds",
    phaseLabels: ["Harsh Arctic Storm", "Insulated Fur & Blubber", "Thriving in the Snow"],
    scienceCue:
      "Notice the thick white fur layer and warming insulation shield against swirling snow—an adaptation is an inherited body part or behavior that aids survival.",
    defaultVideoPrompt:
      "Nature documentary animation illustrating Biological Adaptation: swirling crisp snow and icy arctic gusts sweep across the scene as dense protective white fur and insulating features smoothly fortify the subject to blend in and thrive comfortably in the snow.",
    accentHex: "#10b981",
    horizonHex: "#0d1f26",
  },
  {
    vocabId: 5,
    sceneTitle: "Galápagos Finch Population Variation",
    stageSubtitle: "Natural Differences Within the Exact Same Species",
    phaseLabels: ["One Shared Species", "Beak & Size Variety", "Ready for Any Food Source"],
    scienceCue:
      "Compare the five birds from the same species—each has slightly different beak depth and feather tones, giving the population natural variation.",
    defaultVideoPrompt:
      "Wildlife documentary showcase illustrating Genetic Variation: warm sunlit islands frame multiple individuals of the exact same species standing together while subtle, realistic differences in beak shapes, coat markings, and size gently come into sharp focus.",
    accentHex: "#f97316",
    horizonHex: "#1d1510",
  },
  {
    vocabId: 6,
    sceneTitle: "Canopy Beetle Natural Selection",
    stageSubtitle: "Camouflaged Traits Survive Predators & Multiply",
    phaseLabels: ["Mixed Red & Green", "Predator Sweeps Canopy", "Green Population Thrives"],
    scienceCue:
      "Watch the hawk shadow target bright red beetles on green leaves while camouflaged green beetles survive and reproduce—nature selects the best-matched traits.",
    defaultVideoPrompt:
      "Ecological time-lapse illustrating Natural Selection: dappled forest sunlight plays across lush green foliage where bright contrasting individuals fade away under a gliding predator shadow while camouflaged green organisms safely thrive and multiply.",
    accentHex: "#84cc16",
    horizonHex: "#0e1d12",
  },
  {
    vocabId: 7,
    sceneTitle: "Wolf-to-Dog Artificial Selection",
    stageSubtitle: "Humans Guiding Traits Across Generations",
    phaseLabels: ["Wild Ancestral Wolf", "Human Trait Selection", "Friendly Companion Dog"],
    scienceCue:
      "See the wild wolf's posture, ears, and muzzle gradually shift under human selection rings—in artificial selection, people choose which traits get passed on.",
    defaultVideoPrompt:
      "Educational museum-style transformation illustrating Artificial Selection: under warm studio lighting, a wild ancestral animal smoothly evolves across generations of human care into a friendly domesticated companion with softer ears, gentler proportions, and varied coat patterns.",
    accentHex: "#ef4444",
    horizonHex: "#1f1215",
  },
  {
    vocabId: 8,
    sceneTitle: "Prize Corn Selective Breeding",
    stageSubtitle: "Matchmaking Two Top Parent Plants for Sweeter Crops",
    phaseLabels: ["Two Prize Parents", "Guided Cross-Pollination", "Super-Sweet Hybrid Crop"],
    scienceCue:
      "Follow golden pollen from two chosen parent stalks combining into a taller, fuller offspring cob—selective breeding pairs two desirable parents on purpose.",
    defaultVideoPrompt:
      "Agricultural science time-lapse illustrating Selective Breeding: warm golden pollen drifts deliberately between two vigorous parent plants in a sunlit greenhouse, sprouting a lush, larger next-generation hybrid plant gleaming with plump golden kernels.",
    accentHex: "#eab308",
    horizonHex: "#1c180e",
  },
  {
    vocabId: 9,
    sceneTitle: "CRISPR Plasmid Genetic Engineering",
    stageSubtitle: "Direct Laboratory DNA Splicing Inside a Living Cell",
    phaseLabels: ["Circular Lab Plasmid", "Molecular Scissor Cut", "New Gene Spliced In"],
    scienceCue:
      "Watch precision laboratory tools open the DNA plasmid ring and lock a glowing new gene directly into place—genetic engineering edits DNA directly in a lab.",
    defaultVideoPrompt:
      "Modern biotechnology macro animation illustrating Genetic Engineering: inside a crisp, bright scientific laboratory, precision microscopic molecular tools gently open a glowing translucent DNA ring and splice in a luminous new emerald-magenta gene segment that radiates across the cell.",
    accentHex: "#ec4899",
    horizonHex: "#1b1022",
  },
];

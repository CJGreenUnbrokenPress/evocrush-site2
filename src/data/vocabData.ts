/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
export interface VocabItem {
  id: number;
  word: string;
  phonics: string;
  syllables: string;
  pos: string;
  definition: string;
  example: string;
  nonExample: string;
  memoryHook: string;
  scenarioQuestion: string;
  colorLight: string;
  colorMain: string;
  colorDark: string;
  iconDesc: string;
}

export interface TrickyPairSet {
  id: string;
  title: string;
  subtitle: string;
  keyTakeaway: string;
  termIds: number[];
  sortingPrompts: {
    prompt: string;
    answerId: number;
    explanation: string;
  }[];
}

export const VOCAB_ITEMS: VocabItem[] = [
  {
    id: 0,
    word: "Evolution",
    phonics: "eh-vuh-LOO-shun",
    syllables: "4",
    pos: "Noun",
    definition:
      "How living things slowly change over a very, very long time to fit into their homes.",
    example:
      "Modern birds slowly changing from ancient dinosaurs over millions of years.",
    nonExample:
      "A caterpillar turning into a butterfly in two weeks (that is metamorphosis, not evolution).",
    memoryHook:
      "Populations evolve over MANY generations—one single animal never evolves during its own lifetime!",
    scenarioQuestion:
      "Fossil layers show that ancient whale ancestors walked on land 50 million years ago before populations gradually developed flippers.",
    colorLight: "#fcd34d",
    colorMain: "#f59e0b",
    colorDark: "#92400e",
    iconDesc: "Dino-to-Bird Amber Gem",
  },
  {
    id: 1,
    word: "Trait",
    phonics: "trayt",
    syllables: "1",
    pos: "Noun",
    definition:
      "A special feature or look that a living thing gets from its parents, like eye color or fur thickness.",
    example:
      "A giraffe having a very long neck or a person having curly hair.",
    nonExample:
      "A dog learning how to sit on command or getting a scar from a scratch.",
    memoryHook:
      "Inherited traits come from parent DNA—not tricks you practice or scars you get later!",
    scenarioQuestion:
      "A baby owl hatches with the exact same speckled feather pattern and yellow eyes as its parents.",
    colorLight: "#93c5fd",
    colorMain: "#2563eb",
    colorDark: "#1e3a8a",
    iconDesc: "Inherited Eye Sapphire",
  },
  {
    id: 2,
    word: "Gene",
    phonics: "jeen",
    syllables: "1",
    pos: "Noun",
    definition:
      "A tiny set of instructions inside every living cell that tells the body how to grow and look.",
    example:
      "The specific bit of DNA that tells a pea plant to grow purple flowers instead of white ones.",
    nonExample:
      "The soil, water, and sunlight that help a plant grow big.",
    memoryHook:
      "Think of a Gene as one single recipe card inside your cell's giant DNA cookbook!",
    scenarioQuestion:
      "Inside a sunflower's cells, one specific section of DNA carries the code for tall stems.",
    colorLight: "#d8b4fe",
    colorMain: "#9333ea",
    colorDark: "#4c1d95",
    iconDesc: "DNA Helix Purple Drop",
  },
  {
    id: 3,
    word: "Mutation",
    phonics: "myoo-TAY-shun",
    syllables: "3",
    pos: "Noun",
    definition:
      'A random change or "typo" in a living thing\'s DNA instructions that can create a brand-new trait.',
    example:
      "A baby lobster being born bright blue instead of brown because of a random DNA change.",
    nonExample:
      "A lizard losing its tail when a bird tries to catch it.",
    memoryHook:
      "Mutation = accidental DNA spelling typo! It can be helpful, harmful, or make no difference at all.",
    scenarioQuestion:
      "While copying DNA before birth, an accidental letter swap causes a kitten to be born with six toes on each paw.",
    colorLight: "#67e8f9",
    colorMain: "#0891b2",
    colorDark: "#164e63",
    iconDesc: "Blue Lobster Spark Star",
  },
  {
    id: 4,
    word: "Adaptation",
    phonics: "ad-ap-TAY-shun",
    syllables: "4",
    pos: "Noun",
    definition:
      "A helpful body part or behavior that makes it easier for a living thing to stay alive in its home.",
    example:
      "A polar bear's thick white fur that keeps it warm and hidden in the snow.",
    nonExample:
      "Wearing a heavy winter jacket when you go outside in the snow.",
    memoryHook:
      "An Adaptation is a built-in survival superpower (body part or behavior) inherited in a habitat.",
    scenarioQuestion:
      "Desert cacti have waxy skin and sharp spines that store water and stop thirsty animals from eating them.",
    colorLight: "#6ee7b7",
    colorMain: "#059669",
    colorDark: "#064e3b",
    iconDesc: "Polar Paw Frost Cushion",
  },
  {
    id: 5,
    word: "Variation",
    phonics: "vair-ee-AY-shun",
    syllables: "4",
    pos: "Noun",
    definition:
      "The natural differences between living things that belong to the same group or species.",
    example:
      "A litter of puppies where some have spotted fur, some have solid fur, and one is bigger than the rest.",
    nonExample:
      "Comparing a goldfish to a golden retriever (they are completely different species).",
    memoryHook:
      "Variation = variety WITHIN the SAME species! Without variation, natural selection has nothing to choose from.",
    scenarioQuestion:
      "In one flock of Galapagos finches of the same species, some individuals have slightly thicker beaks than others.",
    colorLight: "#fdba74",
    colorMain: "#ea580c",
    colorDark: "#7c2d12",
    iconDesc: "Spotted Puppy Heart",
  },
  {
    id: 6,
    word: "Natural Selection",
    phonics: "NACH-er-ul suh-LEK-shun",
    syllables: "6 (2 + 4)",
    pos: "Noun",
    definition:
      "Nature's way of letting living things with the most helpful traits survive and have babies, passing those good traits on.",
    example:
      "Green beetles surviving on green leaves while birds eat the bright red beetles, leading to mostly green beetles over time.",
    nonExample:
      "A farmer choosing only the biggest pumpkins to save seeds from for next year.",
    memoryHook:
      "NATURE does the selecting: Survive -> Reproduce -> Pass on helpful genes!",
    scenarioQuestion:
      "On dark volcanic rock, dark pocket mice hide from owls and have more babies than light-colored mice, shifting the population.",
    colorLight: "#bef264",
    colorMain: "#65a30d",
    colorDark: "#365314",
    iconDesc: "Green Beetle Leaf Gem",
  },
  {
    id: 7,
    word: "Artificial Selection",
    phonics: "ar-tuh-FISH-ul suh-LEK-shun",
    syllables: "8 (4 + 4)",
    pos: "Noun",
    definition:
      "When humans—instead of nature—choose which plants or animals have babies so they get traits people want.",
    example:
      "Humans breeding wolves over thousands of years to create friendly pet dogs like pugs and poodles.",
    nonExample:
      "Wild horses running free and choosing their own mates in the desert.",
    memoryHook:
      "ARTIFICIAL = human-guided over generations! People decide which traits win instead of wild predators or weather.",
    scenarioQuestion:
      "Over hundreds of years, humans bred wild mustard plants into broccoli, kale, and cauliflower to match human tastes.",
    colorLight: "#fca5a5",
    colorMain: "#dc2626",
    colorDark: "#7f1d1d",
    iconDesc: "Pet Dog Tag Ruby",
  },
  {
    id: 8,
    word: "Selective Breeding",
    phonics: "suh-LEK-tiv BREE-ding",
    syllables: "5 (3 + 2)",
    pos: "Noun",
    definition:
      "Picking two parent plants or animals with great traits and mating them so their babies have those same great traits.",
    example:
      "Farmers mating the sweetest corn plants together so the next crop tastes even sweeter.",
    nonExample:
      "Planting a bag of mixed wildflower seeds and letting them grow however they want.",
    memoryHook:
      "Matchmaker method! Humans pick Parent A + Parent B with awesome traits to mate.",
    scenarioQuestion:
      "A rancher pairs her fastest racehorse stallion with her fastest mare hoping their foal inherits top speed.",
    colorLight: "#fef08a",
    colorMain: "#ca8a04",
    colorDark: "#713f12",
    iconDesc: "Sweet Corn Gold Oval",
  },
  {
    id: 9,
    word: "Genetic Engineering",
    phonics: "juh-NET-ik en-juh-NEER-ing",
    syllables: "7 (3 + 4)",
    pos: "Noun",
    definition:
      "Using science tools in a lab to directly change, add, or remove a living thing's DNA instructions.",
    example:
      "Scientists putting a gene into corn so bugs won't eat it.",
    nonExample:
      "Crossing two different types of apples together in an orchard to make a new flavor.",
    memoryHook:
      "High-tech LAB tools! Scientists edit or splice DNA directly inside cells—no mating required.",
    scenarioQuestion:
      "Biotech scientists insert a human insulin gene directly into bacteria DNA inside a laboratory petri dish.",
    colorLight: "#f9a8d4",
    colorMain: "#db2777",
    colorDark: "#831843",
    iconDesc: "Lab Flask DNA Diamond",
  },
];

export const TRICKY_PAIRS: TrickyPairSet[] = [
  {
    id: "nature-vs-human",
    title: "Natural Selection vs. Artificial Selection",
    subtitle: "Ask yourself: WHO is deciding which organisms reproduce?",
    keyTakeaway:
      "In Natural Selection, the environment (predators, climate, food) determines survival. In Artificial Selection, humans choose traits they find useful or cute.",
    termIds: [6, 7],
    sortingPrompts: [
      {
        prompt:
          "Fast cheetahs catch more prey on the savanna and raise more cubs than slower cheetahs.",
        answerId: 6,
        explanation:
          "Nature (hunting success in the wild) determined who survived and reproduced—no humans were involved.",
      },
      {
        prompt:
          "Humans bred wolves over thousands of years into french bulldogs, golden retrievers, and dachshunds.",
        answerId: 7,
        explanation:
          "Humans intentionally chose friendly or specific-looking dogs to reproduce over generations.",
      },
      {
        prompt:
          "Insects that happen to blend in with tree bark avoid being eaten by woodpeckers.",
        answerId: 6,
        explanation:
          "Predators in nature act as the selective pressure favoring camouflaged insects.",
      },
    ],
  },
  {
    id: "breeding-vs-engineering",
    title: "Selective Breeding vs. Genetic Engineering",
    subtitle: "Ask yourself: Did farmers mate two parents, or did scientists edit DNA in a lab?",
    keyTakeaway:
      "Selective Breeding mates two whole parent organisms together on a farm or ranch. Genetic Engineering uses lab biotechnology to directly splice, add, or edit DNA.",
    termIds: [8, 9],
    sortingPrompts: [
      {
        prompt:
          "Scientists insert a glowing jellyfish gene directly into fish DNA inside a laboratory.",
        answerId: 9,
        explanation:
          "A jellyfish and a fish cannot mate! Lab tools were used to directly insert DNA.",
      },
      {
        prompt:
          "An orchard grower pollinates flowers from two extra-crispy apple trees to grow crunchier apples next season.",
        answerId: 8,
        explanation:
          "Two parent plants with desirable traits were mated together without lab DNA editing.",
      },
      {
        prompt:
          "Researchers use CRISPR lab enzymes to delete a disease-susceptible DNA sequence in rice cells.",
        answerId: 9,
        explanation:
          "Using lab tools to directly cut or remove DNA instructions is Genetic Engineering.",
      },
    ],
  },
  {
    id: "gene-trait-mutation",
    title: "Gene vs. Trait vs. Mutation",
    subtitle: "Instruction code vs. physical result vs. random DNA typo",
    keyTakeaway:
      "A Gene is the hidden DNA instruction inside cells; a Trait is the observable feature it builds; a Mutation is a random typo in the DNA code.",
    termIds: [2, 1, 3],
    sortingPrompts: [
      {
        prompt:
          "A random copying mistake in DNA causes a squirrel to be born with snow-white fur.",
        answerId: 3,
        explanation:
          "An accidental, random change ('typo') in DNA instructions is a Mutation.",
      },
      {
        prompt:
          "The segment of DNA inside chromosome 15 that holds the instructions for eye pigment.",
        answerId: 2,
        explanation:
          "The DNA instruction set inside the cell is the Gene.",
      },
      {
        prompt:
          "Having attached earlobes or naturally curly hair passed down from your mom and dad.",
        answerId: 1,
        explanation:
          "The visible, inherited feature you can observe is the Trait.",
      },
    ],
  },
  {
    id: "adaptation-vs-evolution",
    title: "Adaptation vs. Evolution",
    subtitle: "One helpful survival feature vs. long-term change of a whole species",
    keyTakeaway:
      "An Adaptation is a specific inherited body part or behavior that helps survival right now. Evolution is the big-picture change of an entire population over many generations.",
    termIds: [4, 0],
    sortingPrompts: [
      {
        prompt:
          "An owl's silent fringed wing feathers that let it sneak up on mice in the dark.",
        answerId: 4,
        explanation:
          "Silent feathers are a specific helpful body part—that's an Adaptation!",
      },
      {
        prompt:
          "Ancient horse ancestors gradually shifting from tiny forest dwellers to tall, single-hoofed grazers over 50 million years.",
        answerId: 0,
        explanation:
          "Slow change across an entire lineage over millions of years is Evolution.",
      },
      {
        prompt:
          "An arctic fox's thick winter coat that keeps body heat in below-freezing snow.",
        answerId: 4,
        explanation:
          "Thick fur is a helpful inherited feature for surviving in its habitat—an Adaptation.",
      },
    ],
  },
];

export const CHOICE_BASE_POINTS: Record<number, number> = {
  2: 200,
  3: 400,
  4: 700,
  5: 1000,
};

let svgUidCounter = 1;

export function buildCandySVG(
  id: number,
  sizePx: number,
  specialType?: "NONE" | "ROW_BLAST" | "BURST_BOMB"
): string {
  const v = VOCAB_ITEMS[id] || VOCAB_ITEMS[0];
  const uid = `c${id}_${svgUidCounter++}`;
  let outerShape = "";
  let innerArt = "";

  switch (id) {
    case 0: // Evolution
      outerShape = `<polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="url(#${uid}_bg)" stroke="#fde68a" stroke-width="3.5" stroke-linejoin="round"/>`;
      innerArt = `
        <path d="M24,64 C24,46 36,34 50,34 L46,42 L56,42 L48,50 C58,48 70,38 77,26 C76,44 66,58 50,63 L56,70 L32,70 Z" fill="#fffbeb" stroke="#78350f" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="40" cy="42" r="2.6" fill="#78350f"/>
        <path d="M52,54 Q66,46 74,34" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>
      `;
      break;
    case 1: // Trait
      outerShape = `<circle cx="50" cy="50" r="43" fill="url(#${uid}_bg)" stroke="#bfdbfe" stroke-width="3.5"/>`;
      innerArt = `
        <path d="M19,52 Q50,25 81,52 Q50,79 19,52 Z" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="50" cy="52" r="13" fill="#38bdf8" stroke="#1d4ed8" stroke-width="2"/>
        <circle cx="50" cy="52" r="6" fill="#0f172a"/>
        <circle cx="45" cy="47" r="3" fill="#ffffff"/>
        <path d="M32,36 L28,29 M50,32 L50,24 M68,36 L72,29" stroke="#eff6ff" stroke-width="2.8" stroke-linecap="round"/>
      `;
      break;
    case 2: // Gene
      outerShape = `<rect x="10" y="10" width="80" height="80" rx="26" fill="url(#${uid}_bg)" stroke="#e9d5ff" stroke-width="3.5"/>`;
      innerArt = `
        <path d="M34,23 C66,35 34,65 66,77" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M66,23 C34,35 66,65 34,77" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="40" y1="30" x2="60" y2="30" stroke="#f472b6" stroke-width="3" stroke-linecap="round"/>
        <line x1="43" y1="42" x2="57" y2="42" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
        <line x1="43" y1="58" x2="57" y2="58" stroke="#34d399" stroke-width="3" stroke-linecap="round"/>
        <line x1="40" y1="70" x2="60" y2="70" stroke="#f472b6" stroke-width="3" stroke-linecap="round"/>
      `;
      break;
    case 3: // Mutation
      outerShape = `<polygon points="50,6 63,18 82,16 84,35 95,50 84,65 82,84 63,82 50,94 37,82 18,84 16,65 5,50 16,35 18,16 37,18" fill="url(#${uid}_bg)" stroke="#a5f3fc" stroke-width="3" stroke-linejoin="round"/>`;
      innerArt = `
        <path d="M30,68 C24,52 32,33 50,30 C46,42 52,48 61,43 C57,35 64,29 70,35 C76,45 68,66 48,70 Z" fill="#e0f2fe" stroke="#0e7490" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="66,18 56,34 65,34 59,48 76,30 66,30" fill="#fde047" stroke="#854d0e" stroke-width="1.6" stroke-linejoin="round"/>
      `;
      break;
    case 4: // Adaptation
      outerShape = `<rect x="9" y="9" width="82" height="82" rx="22" fill="url(#${uid}_bg)" stroke="#a7f3d0" stroke-width="3.5"/>`;
      innerArt = `
        <ellipse cx="50" cy="60" rx="17" ry="13" fill="#ffffff" stroke="#065f46" stroke-width="2.2"/>
        <ellipse cx="30" cy="42" rx="6.2" ry="8" transform="rotate(-18 30 42)" fill="#ffffff" stroke="#065f46" stroke-width="2"/>
        <ellipse cx="43" cy="34" rx="6.2" ry="8.5" transform="rotate(-6 43 34)" fill="#ffffff" stroke="#065f46" stroke-width="2"/>
        <ellipse cx="57" cy="34" rx="6.2" ry="8.5" transform="rotate(6 57 34)" fill="#ffffff" stroke="#065f46" stroke-width="2"/>
        <ellipse cx="70" cy="42" rx="6.2" ry="8" transform="rotate(18 70 42)" fill="#ffffff" stroke="#065f46" stroke-width="2"/>
      `;
      break;
    case 5: // Variation
      outerShape = `<path d="M50,89 C20,69 8,49 8,32 C8,18 19,9 32,9 C41,9 47,14 50,21 C53,14 59,9 68,9 C81,9 92,18 92,32 C92,49 80,69 50,89 Z" fill="url(#${uid}_bg)" stroke="#fed7aa" stroke-width="3.5" stroke-linejoin="round"/>`;
      innerArt = `
        <path d="M31,38 C22,36 20,52 29,54 Z" fill="#7c2d12"/>
        <path d="M69,38 C78,36 80,52 71,54 Z" fill="#fff7ed" stroke="#7c2d12" stroke-width="1.8"/>
        <circle cx="50" cy="49" r="19" fill="#fff7ed" stroke="#7c2d12" stroke-width="2.2"/>
        <circle cx="41" cy="43" r="5.5" fill="#9a3412"/>
        <circle cx="44" cy="57" r="3.5" fill="#9a3412"/>
        <circle cx="42" cy="45" r="2.3" fill="#ffffff"/>
        <circle cx="58" cy="45" r="2.5" fill="#431407"/>
        <ellipse cx="50" cy="53" rx="4.5" ry="3.2" fill="#431407"/>
      `;
      break;
    case 6: // Natural Selection
      outerShape = `<path d="M50,7 C80,16 92,44 84,72 C76,88 58,94 50,94 C42,94 24,88 16,72 C8,44 20,16 50,7 Z" fill="url(#${uid}_bg)" stroke="#d9f99d" stroke-width="3.5"/>`;
      innerArt = `
        <ellipse cx="50" cy="55" rx="15" ry="19" fill="#ecfccb" stroke="#1a2e05" stroke-width="2.4"/>
        <path d="M36,47 L64,47 M50,47 L50,74" stroke="#365314" stroke-width="2.4"/>
        <path d="M43,36 Q38,26 32,25 M57,36 Q62,26 68,25" fill="none" stroke="#ecfccb" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M35,50 L26,46 M34,58 L25,58 M36,66 L27,70 M65,50 L74,46 M66,58 L75,58 M64,66 L73,70" stroke="#ecfccb" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case 7: // Artificial Selection
      outerShape = `<polygon points="32,8 68,8 92,32 92,68 68,92 32,92 8,68 8,32" fill="url(#${uid}_bg)" stroke="#fecaca" stroke-width="3.5" stroke-linejoin="round"/>`;
      innerArt = `
        <ellipse cx="50" cy="41" rx="23" ry="11" fill="none" stroke="#fef08a" stroke-width="6"/>
        <path d="M50,77 C39,68 35,60 35,54 C35,49 39,46 44,46 C47,46 49,48 50,50 C51,48 53,46 56,46 C61,46 65,49 65,54 C65,60 61,68 50,77 Z" fill="#fde047" stroke="#7f1d1d" stroke-width="2.2"/>
      `;
      break;
    case 8: // Selective Breeding
      outerShape = `<ellipse cx="50" cy="50" rx="40" ry="44" fill="url(#${uid}_bg)" stroke="#fef9c3" stroke-width="3.5"/>`;
      innerArt = `
        <ellipse cx="50" cy="46" rx="13" ry="23" fill="#fde047" stroke="#713f12" stroke-width="2.2"/>
        <path d="M41,34 L59,34 M39,43 L61,43 M40,52 L60,52 M47,26 L47,62 M53,26 L53,62" stroke="#ca8a04" stroke-width="1.8"/>
        <path d="M50,75 C32,72 24,54 30,38 C36,52 43,62 50,75 Z" fill="#4ade80" stroke="#14532d" stroke-width="2" stroke-linejoin="round"/>
        <path d="M50,75 C68,72 76,54 70,38 C64,52 57,62 50,75 Z" fill="#22c55e" stroke="#14532d" stroke-width="2" stroke-linejoin="round"/>
      `;
      break;
    case 9: // Genetic Engineering
    default:
      outerShape = `<polygon points="50,6 94,50 50,94 6,50" fill="url(#${uid}_bg)" stroke="#fbcfe8" stroke-width="3.5" stroke-linejoin="round"/>`;
      innerArt = `
        <path d="M43,25 L57,25 L57,38 L71,66 C73,70 70,74 65,74 L35,74 C30,74 27,70 29,66 L43,38 Z" fill="#ffffff" stroke="#831843" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M35,56 L65,56 L69,66 C70,69 68,71 64,71 L36,71 C32,71 30,69 31,66 Z" fill="#4ade80"/>
        <line x1="40" y1="25" x2="60" y2="25" stroke="#831843" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="46" cy="63" r="2.8" fill="#ffffff"/>
        <circle cx="55" cy="50" r="2.5" fill="#38bdf8"/>
      `;
      break;
  }

  let powerOverlay = "";
  if (specialType === "ROW_BLAST") {
    powerOverlay = `
      <rect x="6" y="45" width="88" height="10" rx="5" fill="rgba(255,255,255,0.65)" stroke="#fbbf24" stroke-width="2"/>
      <polygon points="4,50 14,42 14,58" fill="#fde047"/>
      <polygon points="96,50 86,42 86,58" fill="#fde047"/>
    `;
  } else if (specialType === "BURST_BOMB") {
    powerOverlay = `
      <circle cx="50" cy="50" r="46" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="8 5"/>
      <circle cx="50" cy="50" r="41" fill="none" stroke="#ffffff" stroke-width="2"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 100 100">
    <defs>
      <radialGradient id="${uid}_bg" cx="32%" cy="26%" r="72%">
        <stop offset="0%" stop-color="${v.colorLight}"/>
        <stop offset="52%" stop-color="${v.colorMain}"/>
        <stop offset="100%" stop-color="${v.colorDark}"/>
      </radialGradient>
    </defs>
    ${outerShape}
    <ellipse cx="38" cy="24" rx="18" ry="8" transform="rotate(-22 38 24)" fill="rgba(255,255,255,0.38)"/>
    ${innerArt}
    ${powerOverlay}
  </svg>`;
}

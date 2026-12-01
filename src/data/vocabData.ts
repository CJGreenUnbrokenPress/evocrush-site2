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
  let innerBevel = "";
  let innerArt = "";

  switch (id) {
    case 0: // Evolution — Faceted Baltic Amber Dino-to-Bird Gem
      outerShape = `
        <polygon points="50,5 91,27.5 91,72.5 50,95 9,72.5 9,27.5" fill="url(#${uid}_bg)" stroke="#fde68a" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="50,5 91,27.5 50,36 9,27.5" fill="rgba(255,251,235,0.22)"/>
        <polygon points="9,72.5 50,95 91,72.5 50,74" fill="rgba(120,53,15,0.34)"/>
      `;
      innerBevel = `<polygon points="50,12 84,31 84,69 50,88 16,69 16,31" fill="none" stroke="rgba(255,251,235,0.42)" stroke-width="1.3" stroke-linejoin="round"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <path d="M23,66 C22,47 34,33 50,33 L46,41 L55,41 L48,49 C59,47 71,37 78,24 C77,44 67,59 50,64 L56,72 L30,72 Z" fill="url(#${uid}_ivory)" stroke="#78350f" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M51,54 C61,48 69,39 75,29" fill="none" stroke="#f59e0b" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M46,60 C55,56 63,50 69,43" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" opacity="0.9"/>
          <circle cx="39" cy="42" r="3" fill="#78350f"/>
          <circle cx="38.2" cy="41.2" r="1" fill="#fffbeb"/>
          <path d="M31,56 Q37,51 44,53" fill="none" stroke="#d97706" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 1: // Trait — Sapphire Optical Medallion Eye
      outerShape = `
        <circle cx="50" cy="50" r="44" fill="url(#${uid}_bg)" stroke="#bfdbfe" stroke-width="3.2"/>
        <path d="M16,34 A38,38 0 0,1 84,34 A46,32 0 0,0 16,34 Z" fill="rgba(255,255,255,0.22)"/>
      `;
      innerBevel = `<circle cx="50" cy="50" r="37.5" fill="none" stroke="rgba(219,234,254,0.45)" stroke-width="1.3" stroke-dasharray="4 3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <path d="M17,52 Q50,23 83,52 Q50,81 17,52 Z" fill="url(#${uid}_ivory)" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="50" cy="52" r="14.5" fill="url(#${uid}_iris)" stroke="#1d4ed8" stroke-width="2"/>
          <circle cx="50" cy="52" r="10.8" fill="none" stroke="rgba(224,242,254,0.65)" stroke-width="1.2" stroke-dasharray="2.2 2.2"/>
          <circle cx="50" cy="52" r="6.4" fill="#0f172a"/>
          <circle cx="44.5" cy="46.5" r="3.4" fill="#ffffff"/>
          <circle cx="55" cy="56.5" r="1.6" fill="#bae6fd"/>
          <path d="M29,35 L25,27 M40,31 L38,23 M50,29 L50,21 M60,31 L62,23 M71,35 L75,27" stroke="#eff6ff" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 2: // Gene — Amethyst Crystal Double-Helix
      outerShape = `
        <rect x="8.5" y="8.5" width="83" height="83" rx="25" fill="url(#${uid}_bg)" stroke="#e9d5ff" stroke-width="3.2"/>
        <path d="M22,12 H78 C83,12 88,18 88,26 C64,34 36,34 12,26 C12,18 17,12 22,12 Z" fill="rgba(255,255,255,0.18)"/>
      `;
      innerBevel = `<rect x="15" y="15" width="70" height="70" rx="19" fill="none" stroke="rgba(243,232,255,0.4)" stroke-width="1.3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <line x1="38" y1="29" x2="62" y2="29" stroke="#f472b6" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="42" y1="41" x2="58" y2="41" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="42" y1="59" x2="58" y2="59" stroke="#34d399" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="38" y1="71" x2="62" y2="71" stroke="#fbbf24" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M67,21 C32,34 68,66 33,79" fill="none" stroke="#e2e8f0" stroke-width="5.2" stroke-linecap="round" opacity="0.92"/>
          <path d="M33,21 C68,34 32,66 67,79" fill="none" stroke="#fde047" stroke-width="5.2" stroke-linecap="round"/>
          <path d="M33,21 C68,34 32,66 67,79" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
          <circle cx="50" cy="29" r="2.2" fill="#ffffff"/>
          <circle cx="50" cy="50" r="2.6" fill="#fef08a"/>
          <circle cx="50" cy="71" r="2.2" fill="#ffffff"/>
        </g>
      `;
      break;

    case 3: // Mutation — Aquamarine Spark Star & Bio-Lightning Claw
      outerShape = `
        <polygon points="50,5 62,17 82,15 84,35 95,50 84,65 82,85 62,83 50,95 38,83 18,85 16,65 5,50 16,35 18,15 38,17" fill="url(#${uid}_bg)" stroke="#a5f3fc" stroke-width="2.9" stroke-linejoin="round"/>
        <polygon points="50,11 60,21 76,20 78,36 88,50 50,48 12,50 22,36 24,20 40,21" fill="rgba(236,254,255,0.16)"/>
      `;
      innerBevel = `<circle cx="50" cy="50" r="32" fill="none" stroke="rgba(165,243,252,0.42)" stroke-width="1.2"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <path d="M29,70 C22,52 30,32 50,29 C45,42 52,48 61,43 C57,34 65,28 71,35 C77,46 69,68 47,72 Z" fill="url(#${uid}_aqua)" stroke="#0e7490" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M35,63 C32,51 36,41 44,36" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
          <polygon points="67,15 55,34 65,34 57,51 79,29 68,29" fill="#fde047" stroke="#854d0e" stroke-width="1.7" stroke-linejoin="round"/>
          <polygon points="66,20 59,32 66,32 61,44 74,31 67,31" fill="#ffffff" opacity="0.7"/>
        </g>
      `;
      break;

    case 4: // Adaptation — Frosted Jade Polar Paw Cushion
      outerShape = `
        <rect x="8.5" y="8.5" width="83" height="83" rx="22" fill="url(#${uid}_bg)" stroke="#a7f3d0" stroke-width="3.2"/>
        <polygon points="16,14 84,14 72,30 28,30" fill="rgba(236,253,245,0.2)"/>
      `;
      innerBevel = `<rect x="15" y="15" width="70" height="70" rx="16" fill="none" stroke="rgba(167,243,208,0.45)" stroke-width="1.3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <ellipse cx="50" cy="61" rx="18" ry="13.5" fill="url(#${uid}_ivory)" stroke="#065f46" stroke-width="2.2"/>
          <ellipse cx="50" cy="63" rx="11" ry="7.2" fill="#d1fae5" opacity="0.8"/>
          <ellipse cx="29.5" cy="42.5" rx="6.4" ry="8.4" transform="rotate(-18 29.5 42.5)" fill="url(#${uid}_ivory)" stroke="#065f46" stroke-width="2"/>
          <ellipse cx="42.5" cy="34" rx="6.4" ry="8.8" transform="rotate(-6 42.5 34)" fill="url(#${uid}_ivory)" stroke="#065f46" stroke-width="2"/>
          <ellipse cx="57.5" cy="34" rx="6.4" ry="8.8" transform="rotate(6 57.5 34)" fill="url(#${uid}_ivory)" stroke="#065f46" stroke-width="2"/>
          <ellipse cx="70.5" cy="42.5" rx="6.4" ry="8.4" transform="rotate(18 70.5 42.5)" fill="url(#${uid}_ivory)" stroke="#065f46" stroke-width="2"/>
          <path d="M77,20 L77,26 M74,23 L80,23" stroke="#ecfdf5" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 5: // Variation — Sunset Coral Spotted Puppy Heart
      outerShape = `
        <path d="M50,91 C19,70 7,50 7,32 C7,17 18,8 32,8 C41,8 47,13 50,20 C53,13 59,8 68,8 C82,8 93,17 93,32 C93,50 81,70 50,91 Z" fill="url(#${uid}_bg)" stroke="#fed7aa" stroke-width="3.2" stroke-linejoin="round"/>
      `;
      innerBevel = `<path d="M50,83 C24,65 14,48 14,33 C14,22 22,15 32,15 C40,15 46,19 50,26 C54,19 60,15 68,15 C78,15 86,22 86,33 C86,48 76,65 50,83 Z" fill="none" stroke="rgba(255,247,237,0.4)" stroke-width="1.3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <path d="M31,37 C21,35 19,53 29,56 Z" fill="#7c2d12" stroke="#431407" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M69,37 C79,35 81,53 71,56 Z" fill="#fff7ed" stroke="#7c2d12" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="50" cy="49" r="19.5" fill="url(#${uid}_ivory)" stroke="#7c2d12" stroke-width="2.2"/>
          <circle cx="40.5" cy="43" r="6" fill="#9a3412"/>
          <circle cx="44" cy="58" r="3.6" fill="#c2410c" opacity="0.85"/>
          <circle cx="41.5" cy="44.5" r="2.6" fill="#ffffff"/>
          <circle cx="42.2" cy="44.8" r="1.2" fill="#431407"/>
          <circle cx="58.5" cy="44.5" r="2.7" fill="#431407"/>
          <circle cx="57.7" cy="43.6" r="1" fill="#ffffff"/>
          <ellipse cx="50" cy="53" rx="4.8" ry="3.4" fill="#431407"/>
          <ellipse cx="48.8" cy="52" rx="1.6" ry="0.9" fill="#fed7aa" opacity="0.7"/>
          <path d="M46,59 Q50,62 54,59" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 6: // Natural Selection — Botanical Leaf & Iridescent Scarab
      outerShape = `
        <path d="M50,6 C81,15 93,44 85,73 C77,89 58,95 50,95 C42,95 23,89 15,73 C7,44 19,15 50,6 Z" fill="url(#${uid}_bg)" stroke="#d9f99d" stroke-width="3.2"/>
        <path d="M50,12 C69,19 79,39 76,62" fill="none" stroke="rgba(236,252,203,0.34)" stroke-width="1.4" stroke-linecap="round"/>
      `;
      innerBevel = `<path d="M50,14 C75,21 85,45 78,69 C71,83 56,88 50,88 C44,88 29,83 22,69 C15,45 25,21 50,14 Z" fill="none" stroke="rgba(217,249,157,0.42)" stroke-width="1.2"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <path d="M43,36 Q38,25 31,24 M57,36 Q62,25 69,24" fill="none" stroke="#ecfccb" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M35,50 L25,45 M34,58 L24,58 M36,66 L26,71 M65,50 L75,45 M66,58 L76,58 M64,66 L74,71" stroke="#ecfccb" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="50" cy="55" rx="15.5" ry="20" fill="url(#${uid}_leaf)" stroke="#1a2e05" stroke-width="2.3"/>
          <path d="M36,46 C44,44 56,44 64,46 M50,45 L50,75" stroke="#365314" stroke-width="2.3" fill="none"/>
          <ellipse cx="44" cy="56" rx="3.2" ry="8" transform="rotate(-8 44 56)" fill="rgba(255,255,255,0.45)"/>
          <circle cx="45" cy="40" r="1.6" fill="#1a2e05"/>
          <circle cx="55" cy="40" r="1.6" fill="#1a2e05"/>
        </g>
      `;
      break;

    case 7: // Artificial Selection — Octagonal Cut Ruby & Gold Pet Tag
      outerShape = `
        <polygon points="31,7 69,7 93,31 93,69 69,93 31,93 7,69 7,31" fill="url(#${uid}_bg)" stroke="#fecaca" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="31,7 69,7 79,21 21,21" fill="rgba(255,255,255,0.2)"/>
        <polygon points="21,79 79,79 69,93 31,93" fill="rgba(127,29,29,0.35)"/>
      `;
      innerBevel = `<polygon points="34,14 66,14 86,34 86,66 66,86 34,86 14,66 14,34" fill="none" stroke="rgba(254,226,226,0.42)" stroke-width="1.3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <ellipse cx="50" cy="39" rx="23" ry="10.5" fill="none" stroke="url(#${uid}_gold)" stroke-width="6"/>
          <ellipse cx="50" cy="39" rx="23" ry="10.5" fill="none" stroke="#fffbeb" stroke-width="1.3" opacity="0.7"/>
          <circle cx="50" cy="47.5" r="3" fill="#fef08a" stroke="#7f1d1d" stroke-width="1.4"/>
          <path d="M50,79 C38.5,69.5 34,61 34,54.5 C34,49.2 38.5,46 43.8,46 C46.8,46 49,48 50,50.2 C51,48 53.2,46 56.2,46 C61.5,46 66,49.2 66,54.5 C66,61 61.5,69.5 50,79 Z" fill="url(#${uid}_gold)" stroke="#7f1d1d" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M41,53 C42,50.5 44.5,50 46.5,51.5" fill="none" stroke="#fffbeb" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 8: // Selective Breeding — Citrine Cabochon Sweet Corn
      outerShape = `
        <ellipse cx="50" cy="50" rx="41" ry="45" fill="url(#${uid}_bg)" stroke="#fef9c3" stroke-width="3.2"/>
        <path d="M22,26 A34,36 0 0,1 78,26 A42,24 0 0,0 22,26 Z" fill="rgba(255,255,255,0.22)"/>
      `;
      innerBevel = `<ellipse cx="50" cy="50" rx="34.5" ry="38.5" fill="none" stroke="rgba(254,249,195,0.45)" stroke-width="1.3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <ellipse cx="50" cy="45" rx="13.5" ry="23.5" fill="url(#${uid}_gold)" stroke="#713f12" stroke-width="2.1"/>
          <path d="M40,32 H60 M38,40 H62 M38,48 H62 M40,56 H60 M46,24 V64 M54,24 V64" stroke="#b45309" stroke-width="1.6" opacity="0.8"/>
          <ellipse cx="46" cy="36" rx="2.4" ry="4.5" fill="rgba(255,255,255,0.45)"/>
          <path d="M50,77 C31,73 23,54 29,37 C36,52 43,63 50,77 Z" fill="#4ade80" stroke="#14532d" stroke-width="2" stroke-linejoin="round"/>
          <path d="M50,77 C69,73 77,54 71,37 C64,52 57,63 50,77 Z" fill="#22c55e" stroke="#14532d" stroke-width="2" stroke-linejoin="round"/>
          <path d="M33,47 Q38,60 46,71 M67,47 Q62,60 54,71" fill="none" stroke="#bbf7d0" stroke-width="1.3" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 9: // Genetic Engineering — Precision Rose-Diamond Bio-Lab Flask
    default:
      outerShape = `
        <polygon points="50,5 95,50 50,95 5,50" fill="url(#${uid}_bg)" stroke="#fbcfe8" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="50,5 95,50 50,42 5,50" fill="rgba(255,255,255,0.16)"/>
      `;
      innerBevel = `<polygon points="50,13 87,50 50,87 13,50" fill="none" stroke="rgba(252,231,243,0.45)" stroke-width="1.3"/>`;
      innerArt = `
        <g filter="url(#${uid}_ds)">
          <path d="M43,24 L57,24 L57,38 L72,67 C74,71 71,75 66,75 L34,75 C29,75 26,71 28,67 L43,38 Z" fill="url(#${uid}_ivory)" stroke="#831843" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M35.5,54 C42,51 58,57 64.5,54 L70,66 C71.5,69 69,72 65,72 L35,72 C31,72 28.5,69 30,66 Z" fill="url(#${uid}_bio)"/>
          <path d="M37,54 C43,51.5 57,56.5 63,54" fill="none" stroke="#d1fae5" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="39.5" y1="24" x2="60.5" y2="24" stroke="#831843" stroke-width="3.4" stroke-linecap="round"/>
          <line x1="46" y1="44" x2="51" y2="44" stroke="#9d174d" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
          <line x1="44" y1="49" x2="49" y2="49" stroke="#9d174d" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
          <circle cx="45" cy="64" r="3" fill="#ecfdf5"/>
          <circle cx="56" cy="61" r="2.1" fill="#a7f3d0"/>
          <circle cx="53" cy="49" r="2.6" fill="#38bdf8"/>
        </g>
      `;
      break;
  }

  let powerOverlay = "";
  if (specialType === "ROW_BLAST") {
    powerOverlay = `
      <g>
        <rect x="6" y="43.5" width="88" height="13" rx="6.5" fill="url(#${uid}_beam)" stroke="#fef08a" stroke-width="2"/>
        <line x1="16" y1="50" x2="84" y2="50" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
        <polygon points="2,50 15,40 15,60" fill="#fde047" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon points="98,50 85,40 85,60" fill="#fde047" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/>
      </g>
    `;
  } else if (specialType === "BURST_BOMB") {
    powerOverlay = `
      <g>
        <circle cx="50" cy="50" r="46" fill="none" stroke="#38bdf8" stroke-width="3.6" stroke-dasharray="10 5" opacity="0.95"/>
        <circle cx="50" cy="50" r="41" fill="none" stroke="#fde047" stroke-width="2.2" stroke-dasharray="5 5"/>
        <circle cx="50" cy="4" r="3.4" fill="#fef08a" stroke="#0284c7" stroke-width="1.2"/>
        <circle cx="50" cy="96" r="3.4" fill="#fef08a" stroke="#0284c7" stroke-width="1.2"/>
        <circle cx="4" cy="50" r="3.4" fill="#fef08a" stroke="#0284c7" stroke-width="1.2"/>
        <circle cx="96" cy="50" r="3.4" fill="#fef08a" stroke="#0284c7" stroke-width="1.2"/>
      </g>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 100 100">
    <defs>
      <radialGradient id="${uid}_bg" cx="30%" cy="24%" r="76%">
        <stop offset="0%" stop-color="${v.colorLight}"/>
        <stop offset="48%" stop-color="${v.colorMain}"/>
        <stop offset="100%" stop-color="${v.colorDark}"/>
      </radialGradient>
      <linearGradient id="${uid}_ivory" x1="20%" y1="15%" x2="80%" y2="85%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#e2e8f0"/>
      </linearGradient>
      <radialGradient id="${uid}_iris" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#7dd3fc"/>
        <stop offset="60%" stop-color="#0ea5e9"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </radialGradient>
      <linearGradient id="${uid}_aqua" x1="20%" y1="15%" x2="80%" y2="85%">
        <stop offset="0%" stop-color="#ecfeff"/>
        <stop offset="100%" stop-color="#7dd3fc"/>
      </linearGradient>
      <linearGradient id="${uid}_leaf" x1="25%" y1="15%" x2="75%" y2="85%">
        <stop offset="0%" stop-color="#f7fee7"/>
        <stop offset="55%" stop-color="#bef264"/>
        <stop offset="100%" stop-color="#4d7c0f"/>
      </linearGradient>
      <linearGradient id="${uid}_gold" x1="15%" y1="15%" x2="85%" y2="85%">
        <stop offset="0%" stop-color="#fef9c3"/>
        <stop offset="48%" stop-color="#facc15"/>
        <stop offset="100%" stop-color="#d97706"/>
      </linearGradient>
      <linearGradient id="${uid}_bio" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#6ee7b7"/>
        <stop offset="100%" stop-color="#059669"/>
      </linearGradient>
      <linearGradient id="${uid}_beam" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(251,191,36,0.88)"/>
        <stop offset="50%" stop-color="rgba(255,255,255,0.92)"/>
        <stop offset="100%" stop-color="rgba(251,191,36,0.88)"/>
      </linearGradient>
      <filter id="${uid}_ds" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="1.8" stdDeviation="1.6" flood-color="#020617" flood-opacity="0.45"/>
      </filter>
    </defs>
    ${outerShape}
    ${innerBevel}
    <ellipse cx="36" cy="22" rx="17" ry="6.5" transform="rotate(-22 36 22)" fill="rgba(255,255,255,0.44)"/>
    <circle cx="24" cy="29" r="2.2" fill="rgba(255,255,255,0.58)"/>
    ${innerArt}
    ${powerOverlay}
  </svg>`;
}

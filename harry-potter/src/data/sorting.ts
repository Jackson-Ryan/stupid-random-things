import { PlayableHouse } from '../context/WizardContext';

export interface SortingOption {
  text: string;
  scores: Partial<Record<PlayableHouse, number>>;
}

export interface SortingQuestion {
  prompt: string;
  options: SortingOption[];
}

export const SORTING_QUESTIONS: SortingQuestion[] = [
  {
    prompt: 'You enter a candlelit dungeon and discover four goblets. Which do you reach for?',
    options: [
      { text: 'The foaming golden liquid that sparkles like captured sunbeams', scores: { hufflepuff: 2, gryffindor: 1 } },
      { text: 'The dark purple potion fragrant with chocolate and plums', scores: { slytherin: 2, ravenclaw: 1 } },
      { text: 'The silvery shimmering goblet that seems to whisper forgotten secrets', scores: { ravenclaw: 2, slytherin: 1 } },
      { text: 'The fiery crimson draught that smells of woodsmoke and adventure', scores: { gryffindor: 2, hufflepuff: 1 } },
    ],
  },
  {
    prompt: 'What would you hate most for someone to call you?',
    options: [
      { text: 'Cowardly', scores: { gryffindor: 3 } },
      { text: 'Ignorant', scores: { ravenclaw: 3 } },
      { text: 'Selfish', scores: { hufflepuff: 3 } },
      { text: 'Ordinary', scores: { slytherin: 3 } },
    ],
  },
  {
    prompt: 'A troll escapes into the girls’ bathroom on Halloween. Your first instinct?',
    options: [
      { text: 'Sprint toward the scream with wand drawn — no friend left behind', scores: { gryffindor: 3 } },
      { text: 'Recall the exact charm that can disarm or knock out a mountain troll', scores: { ravenclaw: 3 } },
      { text: 'Alert the prefects and rally classmates to keep everyone shielded', scores: { hufflepuff: 3 } },
      { text: 'Assess the risk cleanly and trap it while securing an advantage', scores: { slytherin: 3 } },
    ],
  },
  {
    prompt: 'Which Hogwarts subject instantly calls to you?',
    options: [
      { text: 'Defence Against the Dark Arts & Flying', scores: { gryffindor: 2, slytherin: 1 } },
      { text: 'Charms, Astronomy & Ancient Runes', scores: { ravenclaw: 3 } },
      { text: 'Herbology & Care of Magical Creatures', scores: { hufflepuff: 3 } },
      { text: 'Potions & Advanced Transfiguration', scores: { slytherin: 2, ravenclaw: 1 } },
    ],
  },
  {
    prompt: 'Before your eyes stands the Mirror of Erised. What stirs in the glass?',
    options: [
      { text: 'Myself celebrated for achieving something impossible', scores: { slytherin: 2, gryffindor: 1 } },
      { text: 'Myself surrounded by everyone I love, safe and laughing', scores: { hufflepuff: 3 } },
      { text: 'Myself uncovering the hidden laws of all magic', scores: { ravenclaw: 3 } },
      { text: 'Myself standing victorious against the greatest darkness', scores: { gryffindor: 3 } },
    ],
  },
  {
    prompt: 'Which Deathly Hallow would you claim?',
    options: [
      { text: 'The Elder Wand — to shape history and win every duel', scores: { slytherin: 2, gryffindor: 1 } },
      { text: 'The Cloak of Invisibility — to protect those I cherish quietly', scores: { hufflepuff: 2, gryffindor: 2 } },
      { text: 'The Resurrection Stone — to converse with the wise who came before', scores: { ravenclaw: 3 } },
      { text: 'None — legend says Death never trades fairly', scores: { ravenclaw: 1, hufflepuff: 2 } },
    ],
  },
  {
    prompt: 'Dawn or Dusk?',
    options: [
      { text: 'Dawn — crisp promise of the unknown road ahead', scores: { gryffindor: 2, ravenclaw: 1 } },
      { text: 'Dusk — silver shadows, quiet libraries, and rising ambition', scores: { slytherin: 2, hufflepuff: 1 } },
    ],
  },
  {
    prompt: 'How do you prefer people remember you after you leave Hogwarts?',
    options: [
      { text: 'Bold stories spoken around the common room fire', scores: { gryffindor: 3 } },
      { text: 'A brilliant mind whose discoveries lasted centuries', scores: { ravenclaw: 3 } },
      { text: 'A fiercely loyal friend anyone could trust with their life', scores: { hufflepuff: 3 } },
      { text: 'A legend whose name still opens doors across the Ministry', scores: { slytherin: 3 } },
    ],
  },
];

export interface HouseDossier {
  id: PlayableHouse;
  name: string;
  founder: string;
  element: string;
  ghost: string;
  commonRoom: string;
  traits: string[];
  description: string;
  colors: string;
}

export const HOUSE_DOSSIERS: Record<PlayableHouse, HouseDossier> = {
  gryffindor: {
    id: 'gryffindor',
    name: 'Gryffindor',
    founder: 'Godric Gryffindor',
    element: 'Fire',
    ghost: 'Nearly Headless Nick',
    commonRoom: 'Gryffindor Tower (behind the Fat Lady portrait)',
    traits: ['Courage', 'Bravery', 'Nerve', 'Chivalry'],
    description: 'You dare where others hesitate. The Sorting Hat felt a fierce, defiant warmth — your heart lights the dark corridors when the stakes climb highest.',
    colors: 'Scarlet & Gold',
  },
  slytherin: {
    id: 'slytherin',
    name: 'Slytherin',
    founder: 'Salazar Slytherin',
    element: 'Water',
    ghost: 'The Bloody Baron',
    commonRoom: 'The Dungeons beneath the Black Lake',
    traits: ['Ambition', 'Cunning', 'Resourcefulness', 'Determination'],
    description: 'Sharp-eyed and unstoppable, you see the board three moves ahead. The Hat barely touched your head before sensing greatness waiting to be forged.',
    colors: 'Emerald & Silver',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    founder: 'Rowena Ravenclaw',
    element: 'Air',
    ghost: 'The Grey Lady',
    commonRoom: 'West Tower (opened only by answering a riddle)',
    traits: ['Wit', 'Wisdom', 'Creativity', 'Curiosity'],
    description: 'You chase ideas past midnight simply because the universe is too fascinating to leave unread. Wit beyond measure truly is your greatest treasure.',
    colors: 'Sapphire & Bronze',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    founder: 'Helga Hufflepuff',
    element: 'Earth',
    ghost: 'The Fat Friar',
    commonRoom: 'Basement beside the Hogwarts Kitchens',
    traits: ['Loyalty', 'Patience', 'Hard Work', 'Fair Play'],
    description: 'Unshaken by boasting, fierce in devotion, and quietly unstoppable — Hufflepuffs stand together when everyone else breaks apart.',
    colors: 'Canary Yellow & Black',
  },
};

export interface PatronusProfile {
  id: string;
  name: string;
  rarity: string;
  meaning: string;
  element: 'earth' | 'sky' | 'water' | 'myth';
  constellation: [number, number][];
}

export const PATRONUS_LIST: PatronusProfile[] = [
  { id: 'stag', name: 'Stag', rarity: 'Iconic', meaning: 'Protector of the pack, steadfast courage, noble spirit.', element: 'earth', constellation: [[30, 82], [44, 62], [58, 56], [68, 42], [72, 26], [84, 18], [66, 20], [58, 30], [52, 58], [40, 80], [26, 60], [18, 72]] },
  { id: 'otter', name: 'Otter', rarity: 'Uncommon', meaning: 'Playful brilliance, quick intuition, fierce loyalty.', element: 'water', constellation: [[18, 58], [32, 48], [48, 44], [64, 48], [76, 38], [84, 46], [70, 58], [52, 62], [36, 60], [20, 68]] },
  { id: 'phoenix', name: 'Phoenix', rarity: 'Ultra Rare', meaning: 'Rebirth from ashes, boundless compassion, immortal hope.', element: 'myth', constellation: [[50, 74], [50, 48], [34, 34], [18, 22], [30, 42], [50, 26], [70, 42], [82, 22], [66, 34], [50, 86]] },
  { id: 'wolf', name: 'Wolf', rarity: 'Rare', meaning: 'Deep devotion to chosen family, fierce nocturnal instinct.', element: 'earth', constellation: [[22, 68], [38, 52], [52, 48], [68, 34], [80, 40], [74, 52], [62, 58], [50, 74], [34, 72], [20, 58]] },
  { id: 'doe', name: 'Doe', rarity: 'Uncommon', meaning: 'Undying love, grace under shadow, quiet strength.', element: 'earth', constellation: [[24, 76], [36, 56], [52, 52], [66, 36], [78, 32], [70, 46], [56, 60], [46, 78], [30, 62]] },
  { id: 'owl', name: 'Snowy Owl', rarity: 'Uncommon', meaning: 'Clear sight through darkness, silent wisdom, messengers of truth.', element: 'sky', constellation: [[50, 24], [62, 34], [66, 52], [56, 74], [44, 74], [34, 52], [38, 34], [22, 46], [78, 46]] },
  { id: 'dragon', name: 'Dragon', rarity: 'Ultra Rare', meaning: 'Unmatched willpower, blazing charisma, ancient guardian.', element: 'myth', constellation: [[16, 48], [32, 34], [48, 42], [62, 26], [78, 36], [84, 56], [68, 66], [48, 62], [30, 70], [22, 58]] },
  { id: 'fox', name: 'Fox', rarity: 'Common', meaning: 'Resourceful wit, swift adaptation, clever problem solver.', element: 'earth', constellation: [[20, 62], [38, 48], [54, 46], [68, 34], [82, 44], [66, 58], [46, 60], [28, 70]] },
  { id: 'hare', name: 'Hare', rarity: 'Uncommon', meaning: 'Daydreamer’s brilliance, agile mind, gentle authenticity.', element: 'earth', constellation: [[32, 74], [46, 56], [58, 50], [64, 24], [72, 22], [70, 42], [62, 62], [44, 76]] },
  { id: 'dolphin', name: 'Dolphin', rarity: 'Rare', meaning: 'Joyful resilience, harmony, radiant empathy.', element: 'water', constellation: [[18, 54], [36, 42], [56, 36], [74, 44], [84, 52], [66, 54], [46, 58], [26, 64]] },
  { id: 'swan', name: 'Swan', rarity: 'Uncommon', meaning: 'Poised beauty, hidden power, serene determination.', element: 'water', constellation: [[22, 66], [42, 62], [62, 52], [70, 32], [60, 22], [54, 34], [46, 50], [28, 58]] },
  { id: 'thestral', name: 'Thestral', rarity: 'Ultra Rare', meaning: 'Empathy forged by loss, fearless clarity, quiet nobility.', element: 'myth', constellation: [[20, 72], [38, 50], [52, 42], [72, 24], [82, 34], [62, 52], [44, 76], [28, 32], [48, 30]] },
];

export const PATRONUS_QUESTIONS: { prompt: string; options: { label: string; element: PatronusProfile['element'] }[] }[] = [
  {
    prompt: 'Close your eyes. Which happiest memory glows brightest?',
    options: [
      { label: 'Running wild beneath open stars with someone you trust', element: 'earth' },
      { label: 'Standing high above the clouds where everything feels quiet', element: 'sky' },
      { label: 'Salt spray, silver moonlight, and calm deep water', element: 'water' },
      { label: 'A moment that felt impossibly miraculous and rare', element: 'myth' },
    ],
  },
  {
    prompt: 'Pick the word that pulses strongest in your wand arm:',
    options: [
      { label: 'Shield', element: 'earth' },
      { label: 'Seek', element: 'sky' },
      { label: 'Flow', element: 'water' },
      { label: 'Rise', element: 'myth' },
    ],
  },
  {
    prompt: 'If magic had a texture, yours would feel like:',
    options: [
      { label: 'Warm pine needles & mossy stone', element: 'earth' },
      { label: 'Crisp winter wind over castle spires', element: 'sky' },
      { label: 'Cool lake ripples under dawn fog', element: 'water' },
      { label: 'Cracking embers floating off gold leaf', element: 'myth' },
    ],
  },
  {
    prompt: 'A Dementor enters the train compartment. What keeps you grounded?',
    options: [
      { label: 'Loyalty to the people beside me', element: 'earth' },
      { label: 'Refusing to stop thinking clearly', element: 'sky' },
      { label: 'Deep inner calm beneath the panic', element: 'water' },
      { label: 'Fierce conviction that hope outlasts shadow', element: 'myth' },
    ],
  },
];

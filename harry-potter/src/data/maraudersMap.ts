export interface MapRoom {
  id: string;
  name: string;
  floor: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'hall' | 'tower' | 'dungeon' | 'grounds' | 'classroom' | 'secret';
  note?: string;
}

export interface SecretPassage {
  id: string;
  name: string;
  description: string;
  points: [number, number][];
}

export interface MapCharacter {
  id: string;
  name: string;
  title: string;
  color: string;
  footprint: 'boot' | 'paw' | 'giant' | 'float' | 'talon';
  speed: number;
  route: [number, number][];
  activities: string[];
  encyclopediaId?: string;
  isSecret?: boolean;
}

export const MAP_WIDTH = 2400;
export const MAP_HEIGHT = 1600;

export const MAP_ROOMS: MapRoom[] = [
  // Grounds (outer ring)
  { id: 'forbidden-forest', name: 'Forbidden Forest', floor: 'Grounds', x: 80, y: 120, w: 360, h: 1240, kind: 'grounds', note: 'Home to Centaurs, Acromantulas & Thestrals' },
  { id: 'quidditch', name: 'Quidditch Pitch', floor: 'Grounds', x: 1920, y: 120, w: 400, h: 460, kind: 'grounds', note: 'Three gilded hoops at either end' },
  { id: 'hagrid-hut', name: "Hagrid's Hut", floor: 'Grounds', x: 470, y: 1090, w: 190, h: 150, kind: 'grounds', note: 'Edge of the Forbidden Forest' },
  { id: 'whomping-willow', name: 'Whomping Willow', floor: 'Grounds', x: 490, y: 690, w: 170, h: 170, kind: 'grounds', note: 'Press the knot to freeze branches' },
  { id: 'black-lake', name: 'The Black Lake', floor: 'Grounds', x: 1720, y: 980, w: 600, h: 500, kind: 'grounds', note: 'Giant Squid & Merpeople dwell below' },

  // Castle core
  { id: 'great-hall', name: 'The Great Hall', floor: 'Ground Floor', x: 960, y: 940, w: 460, h: 260, kind: 'hall', note: 'Enchanted ceiling & four House tables' },
  { id: 'entrance-hall', name: 'Entrance Hall', floor: 'Ground Floor', x: 1080, y: 1200, w: 220, h: 130, kind: 'hall' },
  { id: 'courtyard', name: 'Clock Tower Courtyard', floor: 'Ground Floor', x: 740, y: 1080, w: 210, h: 210, kind: 'hall' },
  { id: 'kitchens', name: 'Hogwarts Kitchens', floor: 'Basement', x: 960, y: 1320, w: 200, h: 120, kind: 'dungeon', note: 'Tickle the pear to enter' },
  { id: 'hufflepuff', name: 'Hufflepuff Common Room', floor: 'Basement', x: 1200, y: 1320, w: 200, h: 120, kind: 'dungeon', note: 'Tap barrels to Hel-ga Huf-fle-puff' },
  { id: 'slytherin', name: 'Slytherin Dungeons', floor: 'Dungeons', x: 1460, y: 1120, w: 240, h: 220, kind: 'dungeon', note: 'Beneath the Black Lake' },
  { id: 'potions', name: 'Potions Classroom', floor: 'Dungeons', x: 1460, y: 880, w: 220, h: 190, kind: 'classroom', note: 'Prof. Snape’s subterranean lab' },

  // Central floors & stairs
  { id: 'grand-staircase', name: 'Grand Staircase Tower', floor: 'Floors 1–7', x: 1060, y: 620, w: 260, h: 260, kind: 'tower', note: '142 moving staircases' },
  { id: 'library', name: 'Library & Restricted Section', floor: 'Floor 2', x: 740, y: 660, w: 270, h: 220, kind: 'classroom', note: 'Madam Pince guards the chains' },
  { id: 'myrtle', name: "Moaning Myrtle's Bathroom", floor: 'Floor 2', x: 740, y: 460, w: 220, h: 150, kind: 'secret', note: 'Entrance to the Chamber of Secrets' },
  { id: 'transfiguration', name: 'Transfiguration', floor: 'Floor 1', x: 1380, y: 620, w: 220, h: 180, kind: 'classroom' },
  { id: 'charms', name: 'Charms Classroom', floor: 'Floor 3', x: 1380, y: 410, w: 210, h: 160, kind: 'classroom' },
  { id: 'dada', name: 'Defence Against the Dark Arts', floor: 'Floor 3', x: 1040, y: 390, w: 270, h: 180, kind: 'classroom' },
  { id: 'hospital', name: 'Hospital Wing', floor: 'Floor 1', x: 740, y: 900, w: 200, h: 150, kind: 'classroom', note: 'Madam Pomfrey’s domain' },

  // Upper towers
  { id: 'gryffindor', name: 'Gryffindor Tower', floor: 'Floor 7', x: 1630, y: 380, w: 230, h: 210, kind: 'tower', note: 'Guarded by the Fat Lady' },
  { id: 'room-of-req', name: 'Room of Requirement', floor: 'Floor 7', x: 1640, y: 640, w: 220, h: 170, kind: 'secret', note: 'Walk past thrice thinking of need' },
  { id: 'headmaster', name: "Headmaster's Office", floor: 'Floor 7', x: 1080, y: 120, w: 220, h: 200, kind: 'tower', note: 'Password: Sherbet Lemon' },
  { id: 'ravenclaw', name: 'Ravenclaw Tower', floor: 'West Tower', x: 740, y: 170, w: 230, h: 210, kind: 'tower', note: 'Answer a riddle to enter' },
  { id: 'astronomy', name: 'Astronomy Tower', floor: 'Highest Tower', x: 1370, y: 140, w: 210, h: 200, kind: 'tower', note: 'Tallest spire of Hogwarts' },
  { id: 'owlery', name: 'The Owlery', floor: 'West Turret', x: 500, y: 360, w: 180, h: 180, kind: 'tower', note: 'Hundreds of school & post owls' },
];

export const MAP_CORRIDORS: [number, number, number, number][] = [
  [1190, 880, 1190, 940],
  [1190, 570, 1190, 620],
  [1190, 320, 1190, 390],
  [1010, 750, 1060, 750],
  [1320, 710, 1380, 710],
  [1320, 780, 1460, 960],
  [1310, 480, 1380, 480],
  [1590, 480, 1630, 480],
  [940, 1060, 960, 1060],
  [970, 275, 1080, 220],
  [1300, 220, 1370, 240],
  [680, 450, 740, 520],
  [1600, 710, 1640, 710],
  [1300, 1265, 1460, 1230],
  [1190, 1200, 1190, 1200],
  [660, 1165, 740, 1165],
  [1860, 450, 1920, 360],
  [660, 775, 740, 775],
];

export const SECRET_PASSAGES: SecretPassage[] = [
  {
    id: 'one-eyed-witch',
    name: 'One-Eyed Witch Statue → Honeydukes',
    description: 'Third-floor corridor hump-backed witch; whisper “Dissendium”.',
    points: [[1090, 540], [920, 610], [640, 980], [430, 1430]],
  },
  {
    id: 'shrieking-shack',
    name: 'Whomping Willow → Shrieking Shack',
    description: 'Press the knot at the root to stop the branches and descend.',
    points: [[575, 775], [380, 740], [190, 680]],
  },
  {
    id: 'room-hogs-head',
    name: "Ariana's Portrait → Hog's Head",
    description: 'Room of Requirement passage revealed in 1998.',
    points: [[1750, 725], [1890, 820], [2180, 840]],
  },
  {
    id: 'chamber-pipes',
    name: 'Chamber of Secrets Serpentine Pipes',
    description: 'Accessible through Moaning Myrtle’s sink using Parseltongue.',
    points: [[850, 535], [880, 820], [1200, 1120], [1600, 1280]],
  },
  {
    id: 'mirror-4th',
    name: 'Mirror on the Fourth Floor',
    description: 'Former shortcut leading straight to Hogsmeade (caved in).',
    points: [[1380, 510], [1560, 290], [1820, 170]],
  },
  {
    id: 'vanishing-cabinet',
    name: 'Vanishing Cabinet Pair',
    description: 'Connects the Room of Requirement directly to Borgin & Burkes.',
    points: [[1720, 740], [1810, 660], [1880, 660]],
  },
  {
    id: 'gregory-smarmy',
    name: 'Gregory the Smarmy Statue',
    description: 'Fred & George’s favorite shortcut behind the smiling bust.',
    points: [[1180, 680], [1480, 680], [1680, 480]],
  },
];

export const MAP_CHARACTERS: MapCharacter[] = [
  {
    id: 'harry',
    name: 'Harry Potter',
    title: 'The Boy Who Lived',
    color: '#9b1b30',
    footprint: 'boot',
    speed: 34,
    route: [[1720, 480], [1480, 490], [1190, 740], [1190, 1060], [840, 1180], [565, 1160], [840, 770], [1190, 480], [1720, 480]],
    activities: ['Sneaking under the Invisibility Cloak', 'Heading toward Hagrid’s for rock cakes', 'Researching in the Library', 'Hurrying to Defence Against the Dark Arts'],
    encyclopediaId: 'char-harry',
  },
  {
    id: 'hermione',
    name: 'Hermione Granger',
    title: 'Brightest Witch of Her Age',
    color: '#b0303f',
    footprint: 'boot',
    speed: 39,
    route: [[860, 760], [1190, 760], [1190, 480], [1480, 490], [1720, 480], [1190, 1060], [860, 760]],
    activities: ['Checking out Hogwarts: A History', 'Practicing Wandless Arithmancy', 'Remind-lecturing Ron & Harry', 'Double-checking Time-Turner schedule'],
    encyclopediaId: 'char-hermione',
  },
  {
    id: 'ron',
    name: 'Ron Weasley',
    title: 'Keeper & Strategist',
    color: '#c94a38',
    footprint: 'boot',
    speed: 31,
    route: [[1190, 1060], [1050, 1380], [1190, 1260], [1190, 1060], [1720, 480], [2080, 350], [1720, 480]],
    activities: ['Raiding the Hogwarts Kitchens', 'Playing Wizard’s Chess', 'Flying Keeper drills on the Pitch', 'Arguing about the Chudley Cannons'],
    encyclopediaId: 'char-ron',
  },
  {
    id: 'dumbledore',
    name: 'Albus Dumbledore',
    title: 'Headmaster of Hogwarts',
    color: '#d4af37',
    footprint: 'boot',
    speed: 21,
    route: [[1190, 220], [1190, 700], [1190, 1060], [1470, 240], [1190, 220]],
    activities: ['Pacing thoughtfully with a Sherbet Lemon', 'Consulting the Pensieve', 'Inspecting the Astronomy Tower stars', 'Admiring Fawkes’s song'],
    encyclopediaId: 'char-dumbledore',
  },
  {
    id: 'snape',
    name: 'Severus Snape',
    title: 'Potions Master',
    color: '#2e9b6f',
    footprint: 'boot',
    speed: 32,
    route: [[1570, 975], [1570, 1220], [1200, 1070], [1190, 740], [1190, 240], [1570, 975]],
    activities: ['Stalking corridors in billowing black', 'Deducting 10 points from Gryffindor', 'Brewing Wolfsbane Potion', 'Patrolling the Dungeons'],
    encyclopediaId: 'char-snape',
  },
  {
    id: 'mcgonagall',
    name: 'Minerva McGonagall',
    title: 'Deputy Headmistress',
    color: '#8f2238',
    footprint: 'boot',
    speed: 29,
    route: [[1480, 710], [1190, 710], [1190, 1040], [1720, 480], [1190, 220], [1480, 710]],
    activities: ['Grading Transfiguration essays', 'Checking Gryffindor Quidditch sign-ups', 'Patrolling after curfew'],
    encyclopediaId: 'char-mcgonagall',
  },
  {
    id: 'filch',
    name: 'Argus Filch',
    title: 'Caretaker',
    color: '#7e6346',
    footprint: 'boot',
    speed: 23,
    route: [[1190, 1260], [840, 1180], [840, 760], [1190, 760], [1480, 710], [1570, 975], [1190, 1260]],
    activities: ['Hunting down out-of-bed students', 'Polishing chains in his office', 'Scowling at muddy footprints'],
  },
  {
    id: 'mrs-norris',
    name: 'Mrs. Norris',
    title: "Filch's Cat",
    color: '#a38968',
    footprint: 'paw',
    speed: 28,
    route: [[1170, 1250], [830, 1170], [830, 750], [1180, 750], [1470, 700], [1560, 965], [1170, 1250]],
    activities: ['Stalking silently behind Filch', 'Sniffing beneath the Invisibility Cloak'],
  },
  {
    id: 'draco',
    name: 'Draco Malfoy',
    title: 'Slytherin Prefect',
    color: '#3ec78e',
    footprint: 'boot',
    speed: 33,
    route: [[1580, 1230], [1570, 975], [1740, 725], [1190, 1060], [2080, 350], [1580, 1230]],
    activities: ['Sneaking into the Room of Requirement', 'Whispering near the Vanishing Cabinet', 'Boasting to Crabbe and Goyle'],
    encyclopediaId: 'char-draco',
  },
  {
    id: 'fred',
    name: 'Fred Weasley',
    title: 'Co-Creator of Chaos',
    color: '#ff7f32',
    footprint: 'boot',
    speed: 44,
    route: [[1720, 480], [1480, 490], [1190, 740], [1050, 1380], [575, 775], [1720, 480]],
    activities: ['Testing Skiving Snackboxes', 'Checking the Marauder’s Map itself', 'Heading to the Kitchens for treacle tart'],
  },
  {
    id: 'george',
    name: 'George Weasley',
    title: 'Master of Mischief',
    color: '#f59e0b',
    footprint: 'boot',
    speed: 43,
    route: [[1735, 495], [1495, 505], [1205, 755], [1065, 1395], [590, 790], [1735, 495]],
    activities: ['Planting Swamp Fireworks', 'Swapping filch’s Dungbombs'],
  },
  {
    id: 'luna',
    name: 'Luna Lovegood',
    title: 'Quibbler Correspondent',
    color: '#60a5fa',
    footprint: 'boot',
    speed: 24,
    route: [[855, 275], [1190, 260], [590, 450], [260, 780], [1190, 1060], [855, 275]],
    activities: ['Searching for Crumple-Horned Snorkacks', 'Reading The Quibbler upside down', 'Feeding the Thestrals in the Forest'],
    encyclopediaId: 'char-luna',
  },
  {
    id: 'neville',
    name: 'Neville Longbottom',
    title: 'Future Herbology Professor',
    color: '#d97706',
    footprint: 'boot',
    speed: 26,
    route: [[1720, 480], [1190, 740], [1190, 1060], [565, 1160], [840, 760], [1720, 480]],
    activities: ['Looking for Trevor the toad', 'Tending Mimbulus Mimbletonia', 'Practicing in the DA'],
    encyclopediaId: 'char-neville',
  },
  {
    id: 'hagrid',
    name: 'Rubeus Hagrid',
    title: 'Keeper of Keys & Grounds',
    color: '#7c5331',
    footprint: 'giant',
    speed: 20,
    route: [[565, 1160], [320, 1020], [575, 775], [1190, 1250], [1190, 1060], [565, 1160]],
    activities: ['Wrangling Blast-Ended Skrewts', 'Hauling giant pumpkins to the Hall', 'Polishing his pink umbrella'],
    encyclopediaId: 'char-hagrid',
  },
  {
    id: 'peeves',
    name: 'Peeves',
    title: 'Resident Poltergeist',
    color: '#c084fc',
    footprint: 'float',
    speed: 52,
    route: [[1190, 740], [850, 535], [1480, 490], [1750, 725], [1570, 975], [840, 1180], [1190, 740]],
    activities: ['Dropping chalk bombs on first-years', 'Singing rude songs about Umbridge', 'Flooding Moaning Myrtle’s corridor'],
  },
  {
    id: 'nick',
    name: 'Nearly Headless Nick',
    title: 'Gryffindor House Ghost',
    color: '#cbd5e1',
    footprint: 'float',
    speed: 22,
    route: [[1720, 480], [1190, 1060], [1190, 740], [1720, 480]],
    activities: ['Drifting smoothly through stone walls', 'Rehearsing his Deathday speech'],
  },
  {
    id: 'dobby',
    name: 'Dobby',
    title: 'A Free Elf!',
    color: '#facc15',
    footprint: 'paw',
    speed: 37,
    route: [[1050, 1380], [1740, 725], [1720, 480], [1050, 1380]],
    activities: ['Knitting mismatched socks for Harry', 'Tidying the Room of Requirement'],
  },
  {
    id: 'sirius',
    name: 'Padfoot (Sirius Black)',
    title: 'Animagus Guardian',
    color: '#64748b',
    footprint: 'paw',
    speed: 36,
    route: [[240, 680], [575, 775], [565, 1160], [260, 1000], [240, 680]],
    activities: ['Trotting silently near the Whomping Willow', 'Watching over Harry from the forest edge'],
    encyclopediaId: 'char-sirius',
  },
  {
    id: 'lupin',
    name: 'Remus Lupin',
    title: 'Moony',
    color: '#8d6e63',
    footprint: 'boot',
    speed: 25,
    route: [[1175, 480], [1190, 740], [840, 770], [575, 775], [1175, 480]],
    activities: ['Preparing the Boggart wardrobe', 'Checking the lunar calendar'],
    encyclopediaId: 'char-lupin',
  },
  {
    id: 'pettigrew',
    name: 'Peter Pettigrew',
    title: 'Hidden in Plain Sight',
    color: '#a89f91',
    footprint: 'paw',
    speed: 27,
    isSecret: true,
    route: [[1720, 490], [1300, 1380], [840, 960], [565, 1170], [1720, 490]],
    activities: ['Scurrying nervously between corridors…'],
  },
  {
    id: 'ginny',
    name: 'Ginny Weasley',
    title: 'Chaser & Hex Specialist',
    color: '#ef4444',
    footprint: 'boot',
    speed: 38,
    route: [[2080, 350], [1720, 480], [1480, 490], [1190, 1060], [1740, 725], [2080, 350]],
    activities: ['Practicing Chaser goals on the Pitch', 'Casting a flawless Reducto'],
  },
  {
    id: 'fawkes',
    name: 'Fawkes',
    title: 'Dumbledore’s Phoenix',
    color: '#fb923c',
    footprint: 'talon',
    speed: 48,
    route: [[1190, 220], [1470, 240], [1900, 320], [590, 450], [1190, 220]],
    activities: ['Soaring above the castle battlements in crimson flame'],
  },
];

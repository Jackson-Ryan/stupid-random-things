export type MovingPhotoScene = 'sirius' | 'firebolt' | 'express' | 'dementors' | 'darkmark' | 'hogwarts';

export interface ProphetArticle {
  id: string;
  headline: string;
  subhead: string;
  date: string;
  edition: string;
  reporter: string;
  scene: MovingPhotoScene;
  photoCaption: string;
  excerpt: string;
  body: string[];
  featured?: boolean;
}

export const PROPHET_ARTICLES: ProphetArticle[] = [
  {
    id: 'sirius-escape',
    headline: 'BLACK ESCAPES AZKABAN',
    subhead: 'Ministry Admits Fortress Breach for First Time in History',
    date: '1 August 1993',
    edition: 'Special Late Edition',
    reporter: 'Barnabas Cuffe',
    scene: 'sirius',
    photoCaption: 'Moving Wanted Poster — Sirius Black screaming defiance from Prisoner #390',
    excerpt: 'Mass-murderer Sirius Black has vanished from the high-security prison fortress of Azkaban, leaving Ministry officials baffled and Dementors dispatched to Hogwarts.',
    body: [
      'Minister for Magic Cornelius Fudge confirmed early this morning that Sirius Black, long believed to be the most dangerous prisoner inside Azkaban, is missing from his cell. No signs of forced entry, magical blasting, or wand activity have been detected.',
      'Officials refuse to speculate on how Black bypassed the Dementors. Aurors advise the wizarding public not to attempt apprehension individually and to report any sighting of a wandering wizard — or unusually large black dog — immediately to the Department of Magical Law Enforcement.',
      'Hogwarts School of Witchcraft and Wizardry has issued a quiet reassurance to parents stating that additional protective measures will greet students arriving on the September 1st Hogwarts Express.',
    ],
    featured: true,
  },
  {
    id: 'triwizard-champion',
    headline: 'HARRY POTTER: FOURTH CHAMPION?',
    subhead: 'Goblet of Fire Belches Unprecedented Fourth Name at Halloween Feast',
    date: '1 November 1994',
    edition: 'Morning Broadsheet',
    reporter: 'Rita Skeeter',
    scene: 'firebolt',
    photoCaption: 'Potter diving sharply on his bespoke Firebolt over the Forbidden Forest',
    excerpt: 'In a shocking twist that stunned Beauxbatons and Durmstrang delegations, fourteen-year-old Harry Potter has emerged as Hogwarts’ second champion.',
    body: [
      'Despite the strict Age Line drawn personally by Headmaster Albus Dumbledore, a fourth slip of scorched parchment soared from the Goblet of Fire last night bearing the name of the Boy Who Lived.',
      'Cedric Diggory of Hufflepuff remains Hogwarts’ official champion, alongside Fleur Delacour (Beauxbatons) and Viktor Krum (Durmstrang). Under binding magical contract, all four competitors must face three perilous tasks.',
      'Our correspondent reports whispers of tearful protests, enchanted quills, and fierce debate inside the Staff Room long past midnight.',
    ],
  },
  {
    id: 'hogwarts-express',
    headline: 'TERM BEGINS AT PLATFORM 9¾',
    subhead: 'Record Crowds Farewell Scarlet Steam Engine at King’s Cross',
    date: '2 September 1991',
    edition: 'Autumn Term Special',
    reporter: 'Betty Braithwaite',
    scene: 'express',
    photoCaption: 'The Hogwarts Express thundering north across the Glenfinnan Viaduct',
    excerpt: 'Billowing crimson steam and delighted owls marked another triumphant departure from London’s hidden platform yesterday morning.',
    body: [
      'Hundreds of trunks, cauldrons, and nervously cheeping barn owls crossed the enchanted barrier between Platforms 9 and 10 right on schedule before the 11:00 a.m. whistle.',
      'First-year rumors swirled across every compartment as students claimed to spot the famous lightning-shaped scar of young Harry Potter sharing a pile of Chocolate Frogs and Bertie Bott’s Every Flavour Beans.',
      'Caretaker Argus Filch has reminded returning pupils that Dungbombs, Screaming Yo-yos, and Fanged Frisbees remain strictly prohibited along the corridors.',
    ],
  },
  {
    id: 'dark-mark',
    headline: 'SCENES OF TERROR AT WORLD CUP',
    subhead: 'Emerald Skull Pierces Campsite Sky After Bulgaria–Ireland Final',
    date: '23 August 1994',
    edition: 'Extraordinary Midnight Issue',
    reporter: 'Rita Skeeter',
    scene: 'darkmark',
    photoCaption: 'The glowing emerald Dark Mark rising above the panicked tents',
    excerpt: 'Jubilation over Ireland’s thrilling 170–160 victory turned to chaos as masked figures marched through the campsite and the Dark Mark blazed overhead.',
    body: [
      'For the first time in thirteen years, the skull-and-serpent Morsmordre emblem lit the night sky above Dartmoor, sending thousands of international witches and wizards running for the Portkey stations.',
      'Department of Magical Law Enforcement head Barty Crouch Jr. — pardon, Barty Crouch Sr. — confirmed multiple Ministry wizards are interrogating suspects found near the treeline. Authorities stress there is no evidence of You-Know-Who’s return.',
    ],
  },
  {
    id: 'dementor-patrol',
    headline: 'AZKABAN GUARDS RING CASTLE',
    subhead: 'Chill Blankets Hogsmeade as Patrols Tighten Before Winter',
    date: '14 November 1993',
    edition: 'Evening Owl Post',
    reporter: 'Barnabas Cuffe',
    scene: 'dementors',
    photoCaption: 'Hooded guards gliding above the mist surrounding the northern ramparts',
    excerpt: 'Shops along Hogsmeade High Street report plummeting temperatures and frosted butterbeer mugs as Dementors maintain their vigil beyond Hogwarts gates.',
    body: [
      'Madame Rosmerta of the Three Broomsticks voiced concern that business has slowed since the hooded sentinels arrived, though Honkydor—Honeydukes confirms record sales of Fizzing Whizzbees and chocolate slabs.',
      'Headmaster Dumbledore has strictly forbidden the guards from entering school grounds following unrest during Saturday’s storm-soaked Quidditch fixture.',
    ],
  },
  {
    id: 'battle-victory',
    headline: 'HE WHO MUST NOT BE NAMED DEFEATED',
    subhead: 'Hogwarts Stands Proud as Dawn Breaks Over the Great Hall',
    date: '3 May 1998',
    edition: 'Historic Victory Edition',
    reporter: 'Xenophilius Lovegood & Staff',
    scene: 'hogwarts',
    photoCaption: 'Golden sunrise returning to Hogwarts turrets after the final battle',
    excerpt: 'Following a night of extraordinary bravery by students, professors, House-Elves, and the Order of the Phoenix, Lord Voldemort has fallen forever.',
    body: [
      'Witnesses inside the shattered Great Hall describe a blinding final flash of golden dawn light as Harry Potter’s Expelliarmus met Voldemort’s own rebounding curse with the Elder Wand.',
      'As grieving families honor the fallen, Kingsley Shacklebolt has been appointed acting Minister for Magic, pledging immediate reform of Azkaban, restoration of Muggle-born rights, and lasting peace.',
      'Hogwarts’ enchanted ceiling, long darkened by storm clouds, shone spotless blue over the castle grounds this morning.',
    ],
  },
];

export type TimelineEra = 'All' | 'Founders & Early' | 'Grindelwald & First War' | 'Hogwarts Years (1991–1998)' | 'Aftermath';

export interface TimelineEvent {
  year: string;
  era: Exclude<TimelineEra, 'All'>;
  title: string;
  description: string;
  highlight?: boolean;
}

export const TIMELINE_EVENTS: TimelineEvent[] = [
  { year: 'c. 990 AD', era: 'Founders & Early', title: 'Founding of Hogwarts', description: 'Godric Gryffindor, Helga Hufflepuff, Rowena Ravenclaw, and Salazar Slytherin establish the castle in the Scottish Highlands.', highlight: true },
  { year: 'c. 1000 AD', era: 'Founders & Early', title: 'Chamber of Secrets Sealed', description: 'Salazar Slytherin departs Hogwarts after clashing with the founders, leaving the Basilisk hidden beneath the school.' },
  { year: '1294', era: 'Founders & Early', title: 'First Triwizard Tournament', description: 'Hogwarts, Beauxbatons, and Durmstrang inaugurate the famed friendly competition.' },
  { year: '1325', era: 'Founders & Early', title: 'Nicolas Flamel Creates the Philosopher’s Stone', description: 'Alchemist Nicolas Flamel brews the Elixir of Life, beginning centuries of peaceful longevity.' },
  { year: '1692', era: 'Founders & Early', title: 'International Statute of Secrecy', description: 'Witches and wizards formally conceal the magical world from Muggles worldwide.' },
  { year: '1707', era: 'Founders & Early', title: 'Ministry of Magic Founded', description: 'Replaces the ancient Wizards’ Council in London.' },
  { year: '1881', era: 'Grindelwald & First War', title: 'Birth of Albus Dumbledore', description: 'Born in Mould-on-the-Wold; later famed for discovering the twelve uses of dragon’s blood.' },
  { year: '1926', era: 'Grindelwald & First War', title: 'Birth of Tom Marvolo Riddle', description: 'Born on New Year’s Eve in Wool’s Orphanage, London — the last living heir of Slytherin.' },
  { year: '1943', era: 'Grindelwald & First War', title: 'Chamber Opened for the First Time', description: 'Myrtle Warren is killed, Hagrid is framed and expelled, and Tom Riddle creates his first Horcrux (the Diary).' },
  { year: '1945', era: 'Grindelwald & First War', title: 'Dumbledore Defeats Grindelwald', description: 'In a legendary three-hour duel, Dumbledore wins the Elder Wand and ends the global wizarding war.', highlight: true },
  { year: '1970', era: 'Grindelwald & First War', title: 'First Wizarding War Begins', description: 'Lord Voldemort and his Death Eaters plunge Britain into fear; the Order of the Phoenix forms in secret.' },
  { year: '1971', era: 'Grindelwald & First War', title: 'The Marauders Enter Hogwarts', description: 'James Potter, Sirius Black, Remus Lupin, and Peter Pettigrew are sorted into Gryffindor and later craft the Marauder’s Map.' },
  { year: '31 Jul 1980', era: 'Grindelwald & First War', title: 'Birth of Harry Potter', description: 'Born to James and Lily Potter in Godric’s Hollow under Sybill Trelawney’s prophecy.' },
  { year: '31 Oct 1981', era: 'Grindelwald & First War', title: 'Fall of Voldemort at Godric’s Hollow', description: 'Lily’s sacrificial love rebounds the Killing Curse, leaving Harry with a lightning scar and toppling the Dark Lord.', highlight: true },
  { year: '1991', era: 'Hogwarts Years (1991–1998)', title: 'Year 1 — The Philosopher’s Stone', description: 'Harry discovers he is a wizard, meets Ron and Hermione, buys his holly-and-phoenix wand, and stops Quirrell/Voldemort beneath the trapdoor.' },
  { year: '1992', era: 'Hogwarts Years (1991–1998)', title: 'Year 2 — The Chamber of Secrets', description: 'Ginny Weasley is possessed by Riddle’s diary. Harry slays the Basilisk with Gryffindor’s sword and destroys the first Horcrux.' },
  { year: '1993', era: 'Hogwarts Years (1991–1998)', title: 'Year 3 — The Prisoner of Azkaban', description: 'Harry receives the Marauder’s Map, masters the stag Patronus, clears Sirius Black’s name, and rescues Buckbeak via Time-Turner.' },
  { year: 'Jun 1994', era: 'Hogwarts Years (1991–1998)', title: 'Year 4 — Goblet of Fire & Return', description: 'The Triwizard Tournament concludes in the Little Hangleton graveyard, Priori Incantatem saves Harry, and Voldemort regains a body.', highlight: true },
  { year: '1995', era: 'Hogwarts Years (1991–1998)', title: 'Year 5 — Dumbledore’s Army', description: 'Students defy Dolores Umbridge inside the Room of Requirement; battle erupts inside the Department of Mysteries.' },
  { year: 'Jun 1996', era: 'Hogwarts Years (1991–1998)', title: 'Sirius Black Falls', description: 'The veil claims Sirius, and Dumbledore duels Voldemort in the Ministry Atrium as the wizarding world finally sees the truth.' },
  { year: '1996–1997', era: 'Hogwarts Years (1991–1998)', title: 'Year 6 — The Half-Blood Prince', description: 'Harry uncovers Voldemort’s past through the Pensieve. Snape fulfills his Unbreakable Vow atop the Astronomy Tower.' },
  { year: '1 Aug 1997', era: 'Hogwarts Years (1991–1998)', title: 'The Ministry Falls', description: 'The trio flees Bill & Fleur’s wedding to begin the perilous hunt for Voldemort’s remaining Horcruxes.' },
  { year: 'Mar 1998', era: 'Hogwarts Years (1991–1998)', title: 'Escape from Malfoy Manor', description: 'Dobby rescues the prisoners at the cost of his life; Harry wins the allegiance of Draco’s hawthorn wand.' },
  { year: '2 May 1998', era: 'Hogwarts Years (1991–1998)', title: 'The Battle of Hogwarts', description: 'Every remaining Horcrux is destroyed — including Nagini by Neville Longbottom — and Harry defeats Lord Voldemort at sunrise.', highlight: true },
  { year: '1998–2000', era: 'Aftermath', title: 'Rebuilding the Wizarding World', description: 'Kingsley Shacklebolt reforms the Ministry. Harry, Ron, and Neville help reshape the Auror Office while Hermione champions magical rights.' },
  { year: '2007', era: 'Aftermath', title: 'New Generation of Potters & Weasleys', description: 'Albus Severus Potter, Rose Granger-Weasley, and Scorpius Malfoy grow up in a peaceful world free of the Dark Mark.' },
  { year: '1 Sep 2017', era: 'Aftermath', title: '“Nineteen Years Later”', description: 'Harry, Ginny, Ron, and Hermione return to Platform 9¾ to wave off their children aboard the scarlet Hogwarts Express. All was well.', highlight: true },
];

// TIDELAMP — scene data: hotspots, dialogue lines, journal entries.
// One job: hold the story's static content. No logic lives here.

export const GAME_TITLE = 'TIDELAMP';
export const GAME_SUBTITLE = 'Keeper of the Last Light';
export const ONE_RULE =
  'ONE RULE: do the lamp jobs in story order — oil, wind, align, light — before dawn.';

// The night ends after this many actions. Every click that does something
// costs one hour of night.
export const NIGHT_HOURS = 12;

// Hotspots in the lamp room. x/y/w/h are canvas pixels on a 1280x720 stage.
// label is the hover text; hint is the short caption under the hotspot.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'The Great Lamp',
    hint: 'cold brass, dry wick',
    x: 560, y: 330, w: 160, h: 135,
    look: 'A brass lamp the size of a cartwheel. Its wick is dry as old rope.',
  },
  {
    id: 'clockwork',
    label: 'Clockwork',
    hint: 'gears asleep',
    x: 770, y: 330, w: 130, h: 140,
    look: 'Brass gears, still as a held breath. A square winding socket waits for a key.',
  },
  {
    id: 'cabinet',
    label: 'Lens Cabinet',
    hint: 'shut tight',
    x: 150, y: 330, w: 120, h: 170,
    look: 'A cabinet of spare lenses. Its door is shut tight against the sea air.',
  },
  {
    id: 'keeper',
    label: 'Old Keeper Bram',
    hint: 'he remembers',
    x: 905, y: 295, w: 140, h: 220,
    look: 'Bram, keeper here forty winters. His beard holds the smell of lamp oil.',
  },
  {
    id: 'oilcan',
    label: 'Oil Can',
    hint: 'take it',
    x: 330, y: 430, w: 90, h: 70,
    look: 'A dented oil can, half full. It sloshes when you lift it.',
  },
  {
    id: 'brasskey',
    label: 'Brass Key',
    hint: 'take it',
    x: 1050, y: 430, w: 80, h: 60,
    look: 'A heavy brass key on a hook by the door, worn smooth by forty winters.',
  },
  {
    id: 'stormglass',
    label: 'Storm Glass',
    hint: 'the weather',
    x: 60, y: 150, w: 90, h: 120,
    look: 'The storm glass is cloudy at the bottom. A gale is coming, but not yet.',
  },
  {
    id: 'journal',
    label: "Keeper's Journal",
    hint: 'read the clues',
    x: 430, y: 440, w: 90, h: 60,
    look: "Bram's journal, open on the workbench. The ink is still dark.",
  },
  {
    id: 'window',
    label: 'Sea Window',
    hint: 'the black water',
    x: 522, y: 132, w: 236, h: 180,
    look: 'Black water, and far out, the red buoy blinking. The Marrow is due before dawn.',
  },
];

// Bram remembers. His line changes with what the player has already done.
export const BRAM_LINES = {
  start:
    'Bram: "You are late, apprentice. The Marrow sails for the rocks at dawn — and our lamp is cold."',
  hasOil:
    'Bram: "Good, you have the oil. A dry wick never held a flame. Oil the lamp first — always first."',
  oiled:
    'Bram: "The wick drinks. Now the clockwork — it only turns once the lamp is oiled. That is the order of things."',
  hasKey:
    'Bram: "That key winds the clockwork. Turn it slow, or the gears will bite your thumb."',
  wound:
    'Bram: "Hear it tick? Now align the lens to the red buoy. The journal says how — I wrote it down."',
  aligned:
    'Bram: "The beam sits on the buoy. Light her, Wren. Light her and wave the Marrow home."',
  lit:
    'Bram: "There she burns! Forty winters, and the light still finds the water. Well kept, apprentice."',
  stormWarned:
    'Bram: "Mind the storm glass, mind the glass. It clouded once before the great gale — I warned you once, I will not warn you twice."',
  dawnNear:
    'Bram: "The night is nearly spent. Do not dawdle — the Marrow will not wait for dawn."',
};

export const JOURNAL_ENTRIES = [
  {
    id: 'order',
    title: 'THE ORDER OF THE LAMP',
    body: 'Oil first, then wind, then align, then light. A clockwork wound before its lamp is oiled will seize and sulk for a week.',
    found: true,
  },
  {
    id: 'buoy',
    title: 'THE RED BUOY',
    body: 'The lens must sit on the red buoy, not the white one. White marks the sandbar. Red marks the deep channel home.',
    found: false,
  },
  {
    id: 'storm',
    title: 'THE STORM GLASS',
    body: 'When the glass clouds at the bottom, a gale is on its way. Keep the lamp lit through it — ships trust a steady light.',
    found: false,
  },
  {
    id: 'marrow',
    title: 'THE MARROW',
    body: 'The tide-ship Marrow carries forty souls and a hold of winter grain. She makes the rocks at dawn, lamp or no lamp.',
    found: false,
  },
];

// What each hotspot says when the player uses the wrong thing on it.
export const WRONG_USE = {
  lamp: 'The lamp needs oil, not that. A dry wick never held a flame.',
  clockwork: 'The clockwork wants its brass key, turned slow.',
  cabinet: 'The cabinet is shut tight. Nothing here needs opening tonight.',
  keeper: 'Bram waves you off. "Talk, do not poke. I am old, not a machine."',
  stormglass: 'The glass only watches the weather. It takes no oil and no key.',
  window: 'The sea takes nothing you offer. It only waits.',
  journal: 'The journal is for reading, not for oiling.',
  oilcan: 'You already hold the oil can.',
  brasskey: 'You already hold the brass key.',
};

export const FAIL_TIPS = {
  lamp: 'FIX: oil the lamp first, then wind the clockwork, then align the lens, then light it.',
  clockwork: 'FIX: the clockwork only turns after the lamp is oiled — oil first, then wind.',
  align: 'FIX: align the lens to the RED buoy. The journal says so — white marks the sandbar.',
  default: 'FIX: follow the order in the journal — oil, wind, align, light.',
};

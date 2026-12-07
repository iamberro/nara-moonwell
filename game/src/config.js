// Nara and the Moonwell — world constants, hotspots, items and dialogue.
// Every number here is a design decision: the scene is one painted courtyard
// (1280x720), the tide gives the player six minutes, and the puzzle is four
// steps long so a first-time player finishes in about two minutes.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612; // where Nara's feet walk
export const TIDE_SECONDS = 360; // the crater lake floods the courtyard in 6:00
export const WALK_SPEED = 260; // px per second
export const ARRIVE_X = 110; // close enough to a hotspot to use it

// Hotspots: the five things a player can click. x/y is the centre of the
// painted object; rx/ry is the click ellipse; walkX is where Nara stops.
export const HOTSPOTS = {
  well: {
    id: 'well', label: 'Old Well', x: 330, y: 470, rx: 95, ry: 95, walkX: 330,
    hint: 'The old well. Its rope still holds — the bucket can draw water here.',
  },
  chest: {
    id: 'chest', label: 'Tide Chest', x: 1010, y: 520, rx: 95, ry: 70, walkX: 1000,
    hint: 'The tide chest. Iron bands, one brass lock. Father kept the wick in it.',
  },
  lantern: {
    id: 'lantern', label: 'Lantern Post', x: 640, y: 330, rx: 75, ry: 120, walkX: 640,
    hint: 'The Moonwell lantern. Its wick is gone — no wick, no light, no tide held back.',
  },
  vine: {
    id: 'vine', label: 'Moonflower Vine', x: 150, y: 380, rx: 85, ry: 125, walkX: 210,
    hint: 'Moonflower vine. Its buds only open for fresh water — and moonlight.',
  },
  nara: {
    id: 'nara', label: 'Nara', x: 640, y: 560, rx: 45, ry: 60, walkX: 640,
    hint: '',
  },
};

// The two inventory objects. The bucket changes state; the key is spent on
// the chest and the wick takes its slot, so the strip never holds more than two.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from your pocket. Fits one lock.' },
  bucket: { id: 'bucket', name: 'Empty Bucket', blurb: 'Wooden, rope-handled. Thirsty work.' },
  bucketFull: { id: 'bucketFull', name: 'Full Bucket', blurb: 'Cold well water, right to the brim.' },
  wick: { id: 'wick', name: 'Lantern Wick', blurb: 'Fresh cotton wick, braided tight.' },
};

// Nara's lines. She remembers what the player did: the hint she gives when
// clicked changes with the puzzle state, newest step first.
export const LINES = {
  intro:
    'The tide is coming in. If the lantern is not burning when the water reaches the stones, the Moonwell goes dark for good.',
  chestLocked:
    'Locked. Father kept the spare wick in the tide chest — the brass key should fit.',
  chestOpened:
    'The key turns! Inside: a coil of fresh wick, still smelling of cotton and rain.',
  wellEmpty:
    'The rope holds. Lower the bucket and the well will give you cold water.',
  wellFilled:
    'Full to the brim. Cold enough to wake a moonflower.',
  vineThirsty:
    'The buds are shut tight. Moonflowers only open for fresh water.',
  vineBloomed:
    'Look — the petals drink the moonlight and throw it back in one bright beam!',
  lanternNeedsWick:
    'An empty lantern is just a glass box. It needs a wick first.',
  wickPlaced:
    'Wick in, trimmed and ready. Now it only needs light — real moonlight.',
  lanternLit:
    'It burns! The Moonwell burns again — the tide can come, the light will hold it.',
  wrongKey: 'The key fits nothing here. It was made for one lock only.',
  wrongBucketEmpty: 'An empty bucket helps no one. The well is over there.',
  wrongBucketFull: 'Water is for the vine, not for that.',
  wrongWick: 'The wick belongs in the lantern, nowhere else.',
  flooded:
    'The water took the stones. The Moonwell is dark tonight — but dawn comes again.',
  hintStart:
    'First: the chest. The wick is inside, and the brass key opens it.',
  hintWick:
    'Wick in hand. Next: water — the well, with the bucket.',
  hintWater:
    'Water drawn. The vine is thirsty, and the lantern still waits for its wick.',
  hintBloom:
    'The vine bloomed and the moonlight has somewhere to go. Light the lantern!',
  hintDone: 'The lantern burns. The Moonwell is safe tonight.',
};

export const SUMMARY_RANKS = [
  { maxSeconds: 120, rank: 'S', note: 'Keeper of the First Light' },
  { maxSeconds: 180, rank: 'A', note: 'Steady hands, quick feet' },
  { maxSeconds: 300, rank: 'B', note: 'The tide was close behind' },
  { maxSeconds: Infinity, rank: 'C', note: 'Lit with moments to spare' },
];

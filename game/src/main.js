// Nara and the Moonwell — boot, game loop and screens.
// Owns the canvas, the fixed-step loop and the five screens (title, play,
// paused, won, lost). The rules live in world.js, Nara in hero.js, the
// drawing in render.js and hud.js — this file only wires them together.

import { World, EVENT_WON, EVENT_LOST, EVENT_USED, hotspotAt } from './world.js';
import { Hero } from './hero.js';
import { Input } from './input.js';
import { render } from './render.js';
import { Hud, slotAt, slotRect } from './hud.js';
import { Sfx } from './audio.js';
import { stageShot } from './shots.js';
import { HOTSPOTS, VIEW } from './config.js';

const STEP = 1 / 60;
const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') ?? 1) || 1;
const SHOT = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new World(SEED);
const hero = new Hero();
const hud = new Hud(world);
const sfx = new Sfx();

let screen = 'title'; // 'title' | 'play' | 'paused' | 'won' | 'lost'
let accumulator = 0;
let lastTime = performance.now();
let elapsed = 0; // real seconds, drives the painting's animation
let shotStaged = false;

const overlays = {
  title: document.getElementById('overlay-title'),
  won: document.getElementById('overlay-won'),
  lost: document.getElementById('overlay-lost'),
  paused: document.getElementById('overlay-paused'),
};

function showOverlay(name) {
  for (const [key, el] of Object.entries(overlays)) {
    el.classList.toggle('hidden', key !== name);
  }
}

function fmtClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function startGame() {
  world.reset();
  hero.reset();
  screen = 'play';
  showOverlay(null);
  sfx.ensure();
}

function endSummary(won) {
  const s = world.summary();
  const head = won
    ? 'The Moonwell burns again.'
    : 'The tide took the courtyard.';
  return { head, ...s };
}

function showEnd(won) {
  screen = won ? 'won' : 'lost';
  const s = endSummary(won);
  const card = document.getElementById(won ? 'overlay-won' : 'overlay-lost');
  card.querySelector('.summary').textContent =
    `${won ? 'Lit' : 'Lost'} in ${fmtClock(s.seconds)} · ${s.clicks} clicks · ` +
    `${s.steps}/4 steps done · tide left ${fmtClock(s.tideLeft)}`;
  if (won) {
    card.querySelector('.rank').textContent = `Rank ${s.rank} — ${s.rankNote}`;
  }
  showOverlay(screen);
  if (won) sfx.win();
  else sfx.lose();
}

function restart() {
  startGame();
}

function togglePause() {
  if (screen === 'play') {
    screen = 'paused';
    showOverlay('paused');
  } else if (screen === 'paused') {
    screen = 'play';
    showOverlay(null);
  }
}

/** Walk to the hotspot, then do the pending action on arrival. */
function walkAndAct(spotId) {
  const spot = HOTSPOTS[spotId];
  if (!spot) return;
  const selected = world.selected;
  hero.walkTo(spot.walkX, () => {
    if (selected) {
      const ev = world.use(selected, spotId);
      if (ev & EVENT_WON) showEnd(true);
      else if (ev & EVENT_LOST) showEnd(false);
      else if (ev & EVENT_USED) {
        if (selected === 'bucket' || selected === 'bucketFull') sfx.water();
        else if (selected === 'key') sfx.pickup();
        else if (selected === 'wick') sfx.pickup();
      }
    } else {
      world.examine(spotId);
      sfx.click();
    }
    input.itemSelected = world.selected !== null;
  });
}

const input = new Input(canvas, {
  naraPos: () => ({ x: hero.x, y: hero.y }),
  slotAt: (x, y) => slotAt(x, y),
  onGround: (x) => {
    if (screen !== 'play') return;
    world.selected = null;
    input.itemSelected = false;
    hero.walkTo(x);
    sfx.ensure();
  },
  onHotspot: (spotId) => {
    if (screen !== 'play') return;
    sfx.ensure();
    walkAndAct(spotId);
  },
  onInventory: (slot) => {
    if (screen !== 'play') return;
    const itemId = world.inventory[slot];
    if (!itemId) return;
    world.selected = world.selected === itemId ? null : itemId;
    input.itemSelected = world.selected !== null;
    sfx.click();
  },
  onKey: (name) => {
    if (name === 'start') {
      if (screen === 'title') startGame();
      else if (screen === 'won' || screen === 'lost') restart();
      return;
    }
    if (name === 'escape') {
      world.selected = null;
      input.itemSelected = false;
      return;
    }
    if (name === 'restart' && screen !== 'title') restart();
    if (name === 'pause' && (screen === 'play' || screen === 'paused')) togglePause();
    if (name === 'mute') {
      sfx.muted = !sfx.muted;
    }
  },
});

document.getElementById('btn-start').addEventListener('click', () => {
  sfx.ensure();
  startGame();
});
document.getElementById('btn-again').addEventListener('click', restart);
document.getElementById('btn-retry').addEventListener('click', restart);
document.getElementById('btn-resume').addEventListener('click', togglePause);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;

  if (!shotStaged && SHOT) {
    shotStaged = true;
    const staged = stageShot(SHOT, world, hero);
    screen = staged.screen;
    if (screen === 'won') showEnd(true);
    else if (screen === 'lost') showEnd(false);
    else showOverlay(null);
  }

  if (screen === 'play') {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const ev = world.step(STEP);
      hero.step(STEP);
      if (ev & EVENT_WON) {
        showEnd(true);
        break;
      }
      if (ev & EVENT_LOST) {
        showEnd(false);
        break;
      }
    }
  }

  // The painting never freezes: water shimmers and fireflies drift even on
  // the title screen, behind the overlay.
  render(ctx, world, hero, elapsed);
  if (screen !== 'title') {
    const hoverId = input.hoverHotspot;
    hud.draw(ctx, hero, elapsed, {
      muted: sfx.muted,
      mouse: input.mouse,
      hoverSpot: hoverId && hoverId !== 'nara' ? HOTSPOTS[hoverId] : null,
    });
  }
}

requestAnimationFrame(frame);

// Handle for the playtest, the screenshot driver and the curious.
window.__moonwell = {
  get screen() {
    return screen;
  },
  world,
  hero,
  start: startGame,
  restart,
  fmtClock,
};

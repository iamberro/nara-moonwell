// Nara and the Moonwell — screenshot scenes behind ?shot=start|play|bloom|end.
// Each scene plays the real rules forward from a fresh world with a fixed
// seed, driven through the same walk-and-use path a player takes, so every
// frame is what a short game really looks like and the same seed always
// gives the same frame. Nothing here edits pixels: the screenshots are the
// game's own renders.

import { HOTSPOTS } from './config.js';

const STEP = 1 / 60;

function stepBoth(world, hero, seconds) {
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i += 1) {
    world.step(STEP);
    hero.step(STEP);
    if (world.won || world.lost) break;
  }
}

function walkTo(world, hero, x) {
  hero.walkTo(x);
  for (let i = 0; i < 20 / STEP; i += 1) {
    world.step(STEP);
    hero.step(STEP);
    if (hero.arrived || world.won || world.lost) break;
  }
}

/** The four puzzle moves, in order, through the world's own actions. */
function doStep(world, hero, item, spotId) {
  const spot = HOTSPOTS[spotId];
  walkTo(world, hero, spot.walkX);
  world.use(item, spotId);
}

/**
 * Set `world` + `hero` to the named scene and return the screen to show.
 * Screens: 'play' | 'won'.
 */
export function stageShot(name, world, hero) {
  world.reset();
  hero.reset();

  if (name === 'play') {
    // Mid-puzzle: chest opened (wick in hand), bucket drawn full, Nara at
    // the well. Inventory still holds exactly two objects: Wick + Full Bucket.
    doStep(world, hero, 'key', 'chest');
    doStep(world, hero, 'bucket', 'well');
    stepBoth(world, hero, 1.5);
    return { screen: 'play' };
  }

  if (name === 'bloom') {
    // The bloom moment: wick placed, vine watered, moonbeam focusing on the
    // lantern, Nara watching from the vine. The beam needs a few seconds to
    // read, so the scene rests before the freeze.
    doStep(world, hero, 'key', 'chest');
    doStep(world, hero, 'bucket', 'well');
    doStep(world, hero, 'wick', 'lantern');
    doStep(world, hero, 'bucketFull', 'vine');
    stepBoth(world, hero, 3);
    return { screen: 'play' };
  }

  if (name === 'end') {
    // The win: all four steps, lantern lit, summary on the card.
    doStep(world, hero, 'key', 'chest');
    doStep(world, hero, 'bucket', 'well');
    doStep(world, hero, 'wick', 'lantern');
    doStep(world, hero, 'bucketFull', 'vine');
    stepBoth(world, hero, 2);
    return { screen: world.won ? 'won' : 'play' };
  }

  // 'start' (and anything unknown): the cover. Nara walks toward the well
  // under the intro line, tide barely started, both starting objects in the
  // strip, hotspots glinting. A real play state, not a title card.
  hero.walkTo(HOTSPOTS.well.walkX);
  stepBoth(world, hero, 6);
  return { screen: 'play' };
}

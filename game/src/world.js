// Nara and the Moonwell — the rules. Pure state and logic, no DOM: the
// canvas only reads this, and the unit tests run it headless.
//
// The puzzle is four steps, each one a use of an inventory object on a
// hotspot. The tide is a slow clock: 360 seconds to flood. Win by lighting
// the lantern; lose by letting the water reach the stones.

import { HOTSPOTS, ITEMS, LINES, TIDE_SECONDS, SUMMARY_RANKS } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_USED = 1 << 0; // an item was used on a hotspot
export const EVENT_HINT = 1 << 1; // a hotspot was examined
export const EVENT_WON = 1 << 2;
export const EVENT_LOST = 1 << 3;

const MAX_LOG = 4;

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.time = 0; // seconds since play began
    this.clicks = 0;
    this.tide = 0; // 0..1, floods at 1
    this.chestOpen = false;
    this.wickTaken = false;
    this.bucketFull = false;
    this.wickPlaced = false;
    this.vineBloomed = false;
    this.lanternLit = false;
    this.won = false;
    this.lost = false;
    this.loseReason = '';
    // The strip never holds more than two objects: the key is spent on the
    // chest and the wick takes its slot; the bucket only changes state.
    this.inventory = [ITEMS.key.id, ITEMS.bucket.id];
    this.selected = null; // selected inventory item id, or null
    this.dialogue = { speaker: 'Nara', text: LINES.intro };
    this.log = [];
    this.addLog('The tide is coming in. Light the Moonwell lantern.', 'info');
    this.bloomAt = -1; // time the vine bloomed (drives the beam animation)
    this.litAt = -1;
  }

  addLog(text, kind = 'info') {
    this.log.unshift({ text, kind, at: this.time });
    if (this.log.length > MAX_LOG) this.log.length = MAX_LOG;
  }

  say(text) {
    this.dialogue = { speaker: 'Nara', text };
  }

  /** Nara's hint when clicked: she remembers what is already done. */
  hintLine() {
    if (this.lanternLit) return LINES.hintDone;
    if (this.vineBloomed) return LINES.hintBloom;
    if (this.wickPlaced) return LINES.hintBloom;
    if (this.bucketFull) return LINES.hintWater;
    if (this.wickTaken) return LINES.hintWick;
    return LINES.hintStart;
  }

  tideSecondsLeft() {
    return Math.max(0, TIDE_SECONDS - this.time);
  }

  /** Advance the clock. Returns an event mask (EVENT_WON / EVENT_LOST). */
  step(dt) {
    if (this.won || this.lost) return EVENT_NONE;
    this.time += dt;
    this.tide = Math.min(1, this.time / TIDE_SECONDS);
    if (this.tide >= 1) {
      this.lost = true;
      this.loseReason = 'flood';
      this.say(LINES.flooded);
      this.addLog('The water reached the stones. The Moonwell went dark.', 'bad');
      return EVENT_LOST;
    }
    return EVENT_NONE;
  }

  /** Examine a hotspot (click with no item selected). */
  examine(hotspotId) {
    if (this.won || this.lost) return EVENT_NONE;
    this.clicks += 1;
    if (hotspotId === 'nara') {
      this.say(this.hintLine());
      return EVENT_HINT;
    }
    const spot = HOTSPOTS[hotspotId];
    if (!spot) return EVENT_NONE;
    if (hotspotId === 'chest' && !this.chestOpen) {
      this.say(LINES.chestLocked);
    } else if (hotspotId === 'lantern' && !this.wickPlaced) {
      this.say(LINES.lanternNeedsWick);
    } else if (hotspotId === 'vine' && !this.vineBloomed) {
      this.say(LINES.vineThirsty);
    } else if (hotspotId === 'well' && !this.bucketFull) {
      this.say(LINES.wellEmpty);
    } else {
      this.say(spot.hint);
    }
    return EVENT_HINT;
  }

  /**
   * Use the selected inventory item on a hotspot. Returns an event mask.
   * Every combination has its own line: wrong pairs are never silent.
   */
  use(itemId, hotspotId) {
    if (this.won || this.lost) return EVENT_NONE;
    this.clicks += 1;
    this.selected = null;
    const has = (id) => this.inventory.includes(id);

    if (itemId === 'key') {
      if (!has('key')) return EVENT_NONE;
      if (hotspotId === 'chest' && !this.chestOpen) {
        this.chestOpen = true;
        this.wickTaken = true;
        // The key stays in the lock; the wick takes its slot.
        this.inventory = this.inventory.map((id) => (id === 'key' ? 'wick' : id));
        this.say(LINES.chestOpened);
        this.addLog('Brass Key opened the tide chest — Lantern Wick taken.', 'good');
        return EVENT_USED;
      }
      this.say(LINES.wrongKey);
      return EVENT_USED;
    }

    if (itemId === 'bucket' || itemId === 'bucketFull') {
      if (itemId === 'bucket' && hotspotId === 'well' && !this.bucketFull) {
        this.bucketFull = true;
        this.inventory = this.inventory.map((id) => (id === 'bucket' ? 'bucketFull' : id));
        this.say(LINES.wellFilled);
        this.addLog('Bucket drawn full from the old well.', 'good');
        return EVENT_USED;
      }
      if (itemId === 'bucketFull' && hotspotId === 'vine' && !this.vineBloomed) {
        this.vineBloomed = true;
        this.bloomAt = this.time;
        this.bucketFull = false;
        this.inventory = this.inventory.map((id) => (id === 'bucketFull' ? 'bucket' : id));
        this.say(LINES.vineBloomed);
        this.addLog('Moonflower vine bloomed — its petals catch the moonlight.', 'good');
        return this.maybeLight();
      }
      if (itemId === 'bucket') {
        this.say(LINES.wrongBucketEmpty);
        return EVENT_USED;
      }
      this.say(LINES.wrongBucketFull);
      return EVENT_USED;
    }

    if (itemId === 'wick') {
      if (!has('wick')) return EVENT_NONE;
      if (hotspotId === 'lantern' && !this.wickPlaced) {
        this.wickPlaced = true;
        this.inventory = this.inventory.filter((id) => id !== 'wick');
        this.say(LINES.wickPlaced);
        this.addLog('Lantern Wick placed in the Moonwell lantern.', 'good');
        return this.maybeLight();
      }
      this.say(LINES.wrongWick);
      return EVENT_USED;
    }

    return EVENT_NONE;
  }

  /**
   * The lantern lights itself the moment it has both a wick and moonlight:
   * the vine's bloom focuses the moonbeam onto it. That is the win.
   */
  maybeLight() {
    if (this.wickPlaced && this.vineBloomed && !this.lanternLit) {
      this.lanternLit = true;
      this.litAt = this.time;
      this.won = true;
      this.say(LINES.lanternLit);
      this.addLog('The Moonwell lantern burns — the tide is held back.', 'good');
      return EVENT_USED | EVENT_WON;
    }
    return EVENT_USED;
  }

  /** The end summary: steps done, time, clicks, tide left, rank. */
  summary() {
    const rank = SUMMARY_RANKS.find((r) => this.time <= r.maxSeconds) ?? SUMMARY_RANKS[3];
    return {
      won: this.won,
      seconds: Math.round(this.time),
      clicks: this.clicks,
      tideLeft: Math.round(this.tideSecondsLeft()),
      rank: rank.rank,
      rankNote: rank.note,
      steps: [
        this.chestOpen ? 'chest' : null,
        this.bucketFull || this.vineBloomed ? 'water' : null,
        this.wickPlaced ? 'wick' : null,
        this.vineBloomed ? 'bloom' : null,
      ].filter(Boolean).length,
    };
  }
}

/** The hotspot whose click ellipse holds (x, y), or null. Nara is dynamic:
 *  pass her current position and she is tested too. */
export function hotspotAt(x, y, naraPos) {
  let best = null;
  let bestD = Infinity;
  for (const spot of Object.values(HOTSPOTS)) {
    if (spot.id === 'nara') continue;
    const dx = (x - spot.x) / spot.rx;
    const dy = (y - spot.y) / spot.ry;
    const d = dx * dx + dy * dy;
    if (d <= 1 && d < bestD) {
      best = spot.id;
      bestD = d;
    }
  }
  if (naraPos) {
    const dx = (x - naraPos.x) / 45;
    const dy = (y - (naraPos.y - 30)) / 60;
    if (dx * dx + dy * dy <= 1) return 'nara';
  }
  return best;
}

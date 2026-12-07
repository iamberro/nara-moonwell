// Unit tests for the Moonwell rules (node:test, no DOM): the four-step
// puzzle, every wrong combination answering with its own line, the tide
// clock, and the win/lose summaries.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, EVENT_WON, EVENT_LOST, EVENT_USED, hotspotAt } from '../game/src/world.js';
import { Hero } from '../game/src/hero.js';

function fresh() {
  return new World(1);
}

test('fresh world: two inventory objects, intro dialogue, tide at zero', () => {
  const w = fresh();
  assert.deepEqual(w.inventory, ['key', 'bucket']);
  assert.equal(w.inventory.length, 2);
  assert.match(w.dialogue.text, /tide is coming/);
  assert.equal(w.tide, 0);
  assert.equal(w.won, false);
  assert.equal(w.lost, false);
});

test('key on the chest: opens it, spends the key, wick takes its slot', () => {
  const w = fresh();
  const ev = w.use('key', 'chest');
  assert.ok(ev & EVENT_USED);
  assert.equal(w.chestOpen, true);
  assert.equal(w.wickTaken, true);
  assert.deepEqual(w.inventory, ['wick', 'bucket']);
  assert.equal(w.inventory.length, 2);
  assert.match(w.dialogue.text, /key turns/);
});

test('key on anything else: a line of its own, nothing changes', () => {
  const w = fresh();
  w.use('key', 'well');
  assert.equal(w.chestOpen, false);
  assert.deepEqual(w.inventory, ['key', 'bucket']);
  assert.match(w.dialogue.text, /fits nothing/);
});

test('bucket on the well fills it; bucket on the vine while empty is refused', () => {
  const w = fresh();
  w.use('bucket', 'vine');
  assert.equal(w.vineBloomed, false);
  assert.match(w.dialogue.text, /empty bucket/);
  w.use('bucket', 'well');
  assert.equal(w.bucketFull, true);
  assert.deepEqual(w.inventory, ['key', 'bucketFull']);
  assert.match(w.dialogue.text, /Full to the brim/);
});

test('full bucket on the lantern is refused with its own line', () => {
  const w = fresh();
  w.use('bucket', 'well');
  w.use('bucketFull', 'lantern');
  assert.equal(w.lanternLit, false);
  assert.match(w.dialogue.text, /not for that/);
});

test('wick on the vine is refused; wick on the lantern places it', () => {
  const w = fresh();
  w.use('key', 'chest');
  w.use('wick', 'vine');
  assert.equal(w.wickPlaced, false);
  assert.match(w.dialogue.text, /belongs in the lantern/);
  w.use('wick', 'lantern');
  assert.equal(w.wickPlaced, true);
  assert.deepEqual(w.inventory, ['bucket']);
  assert.match(w.dialogue.text, /Wick in/);
});

test('the whole loop wins: key, water, wick, bloom — lantern lights itself', () => {
  const w = fresh();
  w.use('key', 'chest');
  w.use('bucket', 'well');
  w.use('wick', 'lantern');
  assert.equal(w.lanternLit, false, 'a wick alone is not light');
  const ev = w.use('bucketFull', 'vine');
  assert.ok(ev & EVENT_WON);
  assert.equal(w.vineBloomed, true);
  assert.equal(w.lanternLit, true);
  assert.equal(w.won, true);
  assert.match(w.dialogue.text, /It burns/);
  const s = w.summary();
  assert.equal(s.steps, 4);
  assert.equal(s.won, true);
  assert.equal(typeof s.rank, 'string');
});

test('bloom before the wick does not light the lantern; placing it after does', () => {
  const w = fresh();
  w.use('key', 'chest');
  w.use('bucket', 'well');
  const ev = w.use('bucketFull', 'vine');
  assert.equal(ev & EVENT_WON, 0);
  assert.equal(w.lanternLit, false);
  const ev2 = w.use('wick', 'lantern');
  assert.ok(ev2 & EVENT_WON);
  assert.equal(w.won, true);
});

test('Nara remembers: her hint follows the newest completed step', () => {
  const w = fresh();
  assert.match(w.hintLine(), /First: the chest/);
  w.use('key', 'chest');
  assert.match(w.hintLine(), /Next: water/);
  w.use('bucket', 'well');
  assert.match(w.hintLine(), /vine is thirsty/);
  w.use('wick', 'lantern');
  w.use('bucketFull', 'vine');
  assert.match(w.hintLine(), /lantern burns/);
});

test('the tide floods at 360 seconds and the game is lost', () => {
  const w = fresh();
  let ev = 0;
  for (let i = 0; i < 360; i += 1) ev = w.step(1);
  assert.ok(ev & EVENT_LOST);
  assert.equal(w.lost, true);
  assert.equal(w.tide, 1);
  assert.match(w.dialogue.text, /water took the stones/);
  // After the flood, nothing else can be used.
  assert.equal(w.use('key', 'chest'), 0);
});

test('the tide does not flood a game already won', () => {
  const w = fresh();
  w.use('key', 'chest');
  w.use('bucket', 'well');
  w.use('wick', 'lantern');
  w.use('bucketFull', 'vine');
  assert.equal(w.won, true);
  for (let i = 0; i < 400; i += 1) w.step(1);
  assert.equal(w.lost, false);
});

test('examine gives a state-aware line for every hotspot', () => {
  const w = fresh();
  w.examine('chest');
  assert.match(w.dialogue.text, /Locked/);
  w.examine('lantern');
  assert.match(w.dialogue.text, /needs a wick/);
  w.examine('vine');
  assert.match(w.dialogue.text, /only open for fresh water/);
  w.examine('well');
  assert.match(w.dialogue.text, /rope holds/);
});

test('hotspot picking: ellipses hit, gaps miss, Nara is clickable', () => {
  assert.equal(hotspotAt(330, 470), 'well');
  assert.equal(hotspotAt(1010, 520), 'chest');
  assert.equal(hotspotAt(640, 330), 'lantern');
  assert.equal(hotspotAt(150, 380), 'vine');
  assert.equal(hotspotAt(640, 150), null);
  assert.equal(hotspotAt(20, 700), null);
  assert.equal(hotspotAt(640, 560, { x: 640, y: 612 }), 'nara');
});

test('hero walks to a target and fires onArrive exactly once', () => {
  const h = new Hero();
  let fired = 0;
  h.walkTo(900, () => {
    fired += 1;
  });
  for (let i = 0; i < 600; i += 1) h.step(1 / 60);
  assert.equal(h.x, 900);
  assert.equal(fired, 1);
  assert.equal(h.arrived, true);
  // A second walk still works after arriving.
  h.walkTo(100);
  for (let i = 0; i < 900; i += 1) h.step(1 / 60);
  assert.equal(h.x, 100);
  assert.equal(fired, 1);
});

test('hero faces where she walks and stops at the clamp', () => {
  const h = new Hero();
  h.walkTo(5000);
  assert.equal(h.targetX, 1220);
  h.walkTo(-500);
  assert.equal(h.targetX, 60);
});

test('summary ranks: fast is S, slow is C', () => {
  const fast = fresh();
  fast.time = 90;
  assert.equal(fast.summary().rank, 'S');
  const slow = fresh();
  slow.time = 340;
  assert.equal(slow.summary().rank, 'C');
});

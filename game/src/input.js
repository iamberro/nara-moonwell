// Nara and the Moonwell — mouse and keyboard. A click is a promise: click
// a hotspot and Nara walks there first, then the action happens. Click an
// inventory slot to pick an object up; click a hotspot with it selected to
// use it. Right-click or Escape puts the object back.

import { hotspotAt } from './world.js';
import { VIEW } from './config.js';

export class Input {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks; // {onGround(x), onHotspot(id), onInventory(id), onKey(name)}
    this.hoverHotspot = null;
    this.hoverSlot = -1;
    this.mouse = { x: 0, y: 0, inside: false };
    this.itemSelected = false;
    canvas.addEventListener('pointermove', (e) => this.onMove(e));
    canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  /** Canvas pixels -> game coordinates (the canvas is 1280x720 internally). */
  toGame(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  onMove(e) {
    const p = this.toGame(e);
    this.mouse = { x: p.x, y: p.y, inside: true };
    this.hoverHotspot = hotspotAt(p.x, p.y, this.hooks.naraPos());
    this.hoverSlot = this.hooks.slotAt(p.x, p.y);
    this.updateCursor();
  }

  onDown(e) {
    if (e.button === 2) {
      this.hooks.onKey('escape');
      return;
    }
    if (e.button !== 0) return;
    const p = this.toGame(e);
    const slot = this.hooks.slotAt(p.x, p.y);
    if (slot >= 0) {
      this.hooks.onInventory(slot);
      return;
    }
    const spot = hotspotAt(p.x, p.y, this.hooks.naraPos());
    if (spot) {
      this.hooks.onHotspot(spot);
      return;
    }
    this.hooks.onGround(p.x);
  }

  onKey(e) {
    const k = e.key.toLowerCase();
    if (k === '1' || k === '2') this.hooks.onInventory(Number(k) - 1);
    else if (k === 'escape') this.hooks.onKey('escape');
    else if (k === 'r') this.hooks.onKey('restart');
    else if (k === 'p') this.hooks.onKey('pause');
    else if (k === 'm') this.hooks.onKey('mute');
    else if (k === ' ') {
      e.preventDefault();
      this.hooks.onKey('start');
    }
  }

  updateCursor() {
    let cursor = 'default';
    if (this.hoverSlot >= 0) cursor = 'pointer';
    else if (this.hoverHotspot) cursor = this.itemSelected ? 'copy' : 'pointer';
    this.canvas.style.cursor = cursor;
  }
}

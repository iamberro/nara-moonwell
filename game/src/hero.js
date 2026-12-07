// Nara and the Moonwell — Nara herself. She walks where the player clicks
// and answers at once when she arrives: click-to-move with a walk cycle,
// facing, and a small idle sway so she reads as alive even standing still.

import { GROUND_Y, WALK_SPEED } from './config.js';

export class Hero {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 640;
    this.y = GROUND_Y;
    this.targetX = null; // where she is walking to, or null
    this.facing = -1; // -1 left, 1 right
    this.moving = false;
    this.walkPhase = 0; // walk-cycle phase, advances while moving
    this.bobPhase = 0; // idle sway phase
    this.onArrive = null; // called once when she reaches targetX
  }

  /** Walk to an x; when she arrives, run `onArrive` (a hotspot action). */
  walkTo(x, onArrive = null) {
    this.targetX = Math.max(60, Math.min(1220, x));
    this.onArrive = onArrive;
  }

  stop() {
    this.targetX = null;
    this.onArrive = null;
    this.moving = false;
  }

  get arrived() {
    return this.targetX === null;
  }

  step(dt) {
    this.bobPhase += dt;
    if (this.targetX === null) {
      this.moving = false;
      return;
    }
    const dx = this.targetX - this.x;
    const dir = Math.sign(dx);
    const dist = Math.abs(dx);
    const move = WALK_SPEED * dt;
    if (dist <= move) {
      this.x = this.targetX;
      this.targetX = null;
      this.moving = false;
      const fn = this.onArrive;
      this.onArrive = null;
      if (fn) fn();
      return;
    }
    this.x += dir * move;
    this.facing = dir;
    this.moving = true;
    this.walkPhase += dt * 9;
  }
}

// Nara and the Moonwell — the painted scene. One canvas, everything drawn
// in code: no image files, no fonts from the network. The palette is a cold
// night (indigo, teal, pale moon) with exactly two warm accents — Nara's red
// scarf and the lantern's amber — so the eye always knows where to look.
//
// The scene is drawn in layers: sky, moon, far volcano, lake, courtyard,
// wall and vine, well, chest, lantern post, Nara, fireflies, tide water,
// then the hotspot glints. Animations run on `t` (real seconds); the world
// state decides what is open, lit or blooming.

import { VIEW, GROUND_Y, HOTSPOTS } from './config.js';
import { makeRng } from './random.js';

const rng = makeRng(7);
const STARS = Array.from({ length: 90 }, () => ({
  x: rng.range(0, VIEW.width), y: rng.range(0, 300),
  r: rng.range(0.6, 1.9), tw: rng.range(0, Math.PI * 2), sp: rng.range(0.4, 1.4),
}));
const FIREFLIES = Array.from({ length: 14 }, () => ({
  x: rng.range(80, 1200), y: rng.range(300, 620),
  r: rng.range(1.2, 2.4), ph: rng.range(0, Math.PI * 2), sp: rng.range(0.2, 0.7),
}));
const SHIMMER = Array.from({ length: 26 }, () => ({
  x: rng.range(0, VIEW.width), len: rng.range(30, 120), ph: rng.range(0, Math.PI * 2),
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function render(ctx, world, hero, t) {
  const W = VIEW.width;
  const H = VIEW.height;

  // --- sky ---
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#14264e');
  sky.addColorStop(1, '#1d4a55');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 470);

  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw));
    ctx.fillStyle = `rgba(214,230,255,${(a * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- moon, big and pale, top right: the scene's second light source ---
  glow(ctx, 1050, 120, 210, 'rgba(235,242,255,A)', 0.5);
  ctx.fillStyle = '#eef3ff';
  ctx.beginPath();
  ctx.arc(1050, 120, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,205,235,0.55)';
  for (const [cx, cy, cr] of [[1030, 100, 12], [1072, 138, 9], [1058, 96, 6], [1022, 140, 7]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- far volcano, a double-peaked silhouette with a glowing crater ---
  ctx.fillStyle = '#0e1a33';
  ctx.beginPath();
  ctx.moveTo(-40, 430);
  ctx.lineTo(150, 150);
  ctx.lineTo(210, 208);
  ctx.lineTo(270, 150);
  ctx.lineTo(430, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,170,90,0.55)';
  ctx.beginPath();
  ctx.moveTo(192, 180);
  ctx.lineTo(210, 208);
  ctx.lineTo(228, 180);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,200,120,0.35)';
  ctx.beginPath();
  ctx.moveTo(202, 192);
  ctx.lineTo(210, 208);
  ctx.lineTo(218, 192);
  ctx.closePath();
  ctx.fill();

  // --- clouds ---
  ctx.fillStyle = 'rgba(148,172,220,0.10)';
  for (const [cx, cy, cw] of [[300, 90, 220], [700, 60, 260], [150, 170, 180]]) {
    ellipse(ctx, cx + Math.sin(t * 0.05 + cx) * 8, cy, cw / 2, 16);
    ctx.fill();
  }

  // --- crater lake, bottom strip ---
  const lake = ctx.createLinearGradient(0, 620, 0, H);
  lake.addColorStop(0, '#123a44');
  lake.addColorStop(1, '#0a2027');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 622, W, H - 622);
  ctx.strokeStyle = 'rgba(160,210,225,0.28)';
  ctx.lineWidth = 1.5;
  for (const s of SHIMMER) {
    const a = 0.12 + 0.16 * Math.abs(Math.sin(t * 0.7 + s.ph));
    ctx.strokeStyle = `rgba(160,210,225,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(s.x, 648 + (s.ph % 1) * 56);
    ctx.lineTo(s.x + s.len, 648 + (s.ph % 1) * 56);
    ctx.stroke();
  }

  // --- courtyard stones ---
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(0, 420, W, 202);
  ctx.fillStyle = '#313743';
  for (let row = 0; row < 4; row += 1) {
    const y = 428 + row * 50;
    ctx.fillRect(0, y, W, 44);
    ctx.fillStyle = row % 2 ? '#2e3440' : '#313743';
  }
  ctx.strokeStyle = 'rgba(10,14,24,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row <= 4; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 426 + row * 50);
    ctx.lineTo(W, 426 + row * 50);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 97) % 1280) + (Math.floor(i / 4) % 2) * 48;
    ctx.beginPath();
    ctx.moveTo(x, 426 + (i % 4) * 50);
    ctx.lineTo(x, 476 + (i % 4) * 50);
    ctx.stroke();
  }
  // moss patches
  ctx.fillStyle = 'rgba(74,120,80,0.35)';
  for (const [mx, my, mr] of [[120, 590, 26], [520, 600, 18], [880, 585, 22], [1150, 605, 20], [760, 595, 14]]) {
    ellipse(ctx, mx, my, mr, mr * 0.45);
    ctx.fill();
  }

  drawWallAndVine(ctx, world, t);
  drawWell(ctx, world, t);
  drawChest(ctx, world, t);
  drawLanternPost(ctx, world, t);
  drawProps(ctx, t);
  drawHero(ctx, hero, t);

  // --- fireflies ---
  for (const f of FIREFLIES) {
    const fx = f.x + Math.sin(t * f.sp + f.ph) * 26;
    const fy = f.y + Math.cos(t * f.sp * 0.8 + f.ph) * 14;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.3 + f.ph));
    glow(ctx, fx, fy, 10, 'rgba(190,255,170,A)', a * 0.8);
    ctx.fillStyle = `rgba(220,255,190,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- moonbeam: the vine's bloom focuses moonlight onto the lantern ---
  if (world.vineBloomed) {
    const beam = ctx.createLinearGradient(220, 300, 640, 300);
    beam.addColorStop(0, 'rgba(210,230,255,0)');
    beam.addColorStop(0.7, 'rgba(210,230,255,0.20)');
    beam.addColorStop(1, 'rgba(210,230,255,0.34)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(180, 330);
    ctx.lineTo(640, 285);
    ctx.lineTo(640, 330);
    ctx.lineTo(180, 400);
    ctx.closePath();
    ctx.fill();
  }

  // --- tide water rising over the courtyard ---
  if (world.tide > 0.02) {
    const waterTop = H - world.tide * 165;
    const wg = ctx.createLinearGradient(0, waterTop, 0, H);
    wg.addColorStop(0, 'rgba(38,110,128,0.55)');
    wg.addColorStop(1, 'rgba(16,52,66,0.85)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterTop, W, H - waterTop);
    ctx.strokeStyle = 'rgba(180,225,240,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = waterTop + Math.sin(x * 0.02 + t * 2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (world.tide > 0.7 && !world.won) {
      ctx.fillStyle = `rgba(255,120,90,${(0.12 + 0.08 * Math.sin(t * 4)).toFixed(3)})`;
      ctx.fillRect(0, waterTop, W, H - waterTop);
    }
  }

  drawHotspotGlints(ctx, world, t);
}

// --- left stone wall and the moonflower vine ---
function drawWallAndVine(ctx, world, t) {
  ctx.fillStyle = '#232a38';
  ctx.fillRect(0, 250, 260, 180);
  ctx.strokeStyle = 'rgba(10,14,24,0.5)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 272 + r * 46);
    ctx.lineTo(260, 272 + r * 46);
    ctx.stroke();
  }
  // the vine: dark curls climbing the wall
  ctx.strokeStyle = '#2f5d33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(60, 430);
  ctx.bezierCurveTo(40, 360, 130, 350, 110, 300);
  ctx.bezierCurveTo(95, 260, 170, 270, 160, 230);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(110, 300);
  ctx.bezierCurveTo(150, 320, 190, 300, 210, 340);
  ctx.stroke();
  ctx.fillStyle = '#3f7a44';
  for (const [lx, ly] of [[70, 380], [120, 330], [150, 280], [190, 320], [90, 300]]) {
    ellipse(ctx, lx, ly, 12, 7);
    ctx.fill();
  }
  // buds: shut tight, or open and glowing once watered
  const buds = [[105, 290], [165, 245], [200, 330], [80, 350], [140, 395]];
  for (const [bx, by] of buds) {
    if (world.vineBloomed) {
      const pulse = 0.7 + 0.3 * Math.sin(t * 2 + bx);
      glow(ctx, bx, by, 26, 'rgba(200,225,255,A)', 0.55 * pulse);
      ctx.fillStyle = '#eaf2ff';
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2 + t * 0.15;
        ellipse(ctx, bx + Math.cos(a) * 9, by + Math.sin(a) * 9, 6, 4);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#5d7a63';
      ellipse(ctx, bx, by, 6, 9);
      ctx.fill();
      ctx.fillStyle = '#48604e';
      ctx.beginPath();
      ctx.arc(bx, by - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- the old well: stone cylinder, wooden roof, rope and crank ---
function drawWell(ctx, world, t) {
  const x = 330;
  const y = 470;
  // roof
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x - 95, y - 95);
  ctx.lineTo(x, y - 150);
  ctx.lineTo(x + 95, y - 95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4028';
  ctx.beginPath();
  ctx.moveTo(x - 95, y - 95);
  ctx.lineTo(x, y - 150);
  ctx.lineTo(x + 78, y - 95);
  ctx.lineTo(x, y - 108);
  ctx.closePath();
  ctx.fill();
  // posts
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x - 82, y - 95, 10, 100);
  ctx.fillRect(x + 72, y - 95, 10, 100);
  // stone body
  ctx.fillStyle = '#6d727e';
  rr(ctx, x - 70, y - 10, 140, 75, 10);
  ctx.fill();
  ctx.fillStyle = '#565b66';
  for (let r = 0; r < 3; r += 1) {
    ctx.fillRect(x - 70, y + 8 + r * 22, 140, 3);
  }
  ctx.fillStyle = '#1a2432';
  ellipse(ctx, x, y - 8, 62, 14);
  ctx.fill();
  // rope + crank
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 95);
  ctx.lineTo(x, y - 30);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 82, y - 70);
  ctx.lineTo(x + 82, y - 70);
  ctx.stroke();
  // the bucket on its rope: down the shaft while drawing, back at the rim after
  const bob = world.bucketFull ? 0 : Math.sin(t * 0.8) * 2;
  ctx.fillStyle = '#7a5230';
  rr(ctx, x - 14, y - 34 + bob, 28, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 34 + bob, 14, Math.PI, 0);
  ctx.stroke();
  if (world.bucketFull) {
    ctx.fillStyle = 'rgba(140,200,220,0.85)';
    ellipse(ctx, x, y - 30 + bob, 11, 4);
    ctx.fill();
  }
}

// --- the tide chest: iron bands, brass lock; opens to a glow ---
function drawChest(ctx, world, t) {
  const x = 1010;
  const y = 520;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, y + 42, 95, 12);
  ctx.fill();
  ctx.fillStyle = '#5a3d22';
  rr(ctx, x - 80, y - 30, 160, 66, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4c2a';
  rr(ctx, x - 80, y - 30, 160, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#2c2f36';
  ctx.fillRect(x - 80, y - 8, 160, 8);
  ctx.fillRect(x - 58, y - 30, 12, 66);
  ctx.fillRect(x + 46, y - 30, 12, 66);
  if (world.chestOpen) {
    // lid swung open, warm glow from inside
    ctx.fillStyle = '#7a5836';
    ctx.beginPath();
    ctx.moveTo(x - 80, y - 30);
    ctx.lineTo(x - 118, y - 78);
    ctx.lineTo(x - 30, y - 78);
    ctx.lineTo(x - 30, y - 30);
    ctx.closePath();
    ctx.fill();
    glow(ctx, x, y - 20, 70, 'rgba(255,200,110,A)', 0.5 + 0.15 * Math.sin(t * 2));
    ctx.fillStyle = '#3a2a1a';
    ellipse(ctx, x, y - 28, 58, 10);
    ctx.fill();
  } else {
    // brass lock
    ctx.fillStyle = '#d8a93c';
    rr(ctx, x - 12, y - 22, 24, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#2c2f36';
    ctx.beginPath();
    ctx.arc(x, y - 10, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 1.5, y - 10, 3, 9);
    const glint = 0.5 + 0.5 * Math.sin(t * 2.2);
    ctx.fillStyle = `rgba(255,240,180,${(0.35 + 0.45 * glint).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x - 5, y - 16, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- small foreground props so the courtyard reads as a lived-in place ---
function drawProps(ctx, t) {
  // coiled rope by the well
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(452, 600, 20 - i * 5, 7 - i * 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // stepping stones mid-courtyard
  ctx.fillStyle = '#3a4150';
  ellipse(ctx, 790, 606, 34, 9);
  ctx.fill();
  ellipse(ctx, 862, 614, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#464e5e';
  ellipse(ctx, 790, 603, 30, 6);
  ctx.fill();
  // grass tufts along the courtyard's foot
  ctx.strokeStyle = '#4d7a4a';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[560, 606], [980, 604], [1200, 596], [700, 610]]) {
    for (let b = -1; b <= 1; b += 1) {
      ctx.beginPath();
      ctx.moveTo(gx + b * 4, gy);
      ctx.quadraticCurveTo(gx + b * 6, gy - 10, gx + b * 9, gy - 13);
      ctx.stroke();
    }
  }
}

// --- the lantern post: tall, warm wood; the lantern hangs unlit, then blazes ---
function drawLanternPost(ctx, world, t) {
  const x = 640;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, 606, 46, 9);
  ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(x - 11, 380, 22, 226);
  ctx.fillRect(x - 11, 300, 22, 40);
  // crossarm
  ctx.fillRect(x - 52, 296, 104, 12);
  // hanging lantern, drawn 1.35x so it reads even unlit
  const lx = x;
  const ly = 330;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.scale(1.35, 1.35);
  ctx.translate(-lx, -ly);
  ctx.strokeStyle = '#2c2f36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 306);
  ctx.lineTo(lx, ly - 22);
  ctx.stroke();
  if (world.lanternLit) {
    const fl = 0.85 + 0.15 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23);
    glow(ctx, lx, ly, 150 * fl, 'rgba(255,180,80,A)', 0.55);
    glow(ctx, lx, ly, 72 * fl, 'rgba(255,220,140,A)', 0.8);
    ctx.strokeStyle = `rgba(255,200,100,${(0.5 * fl).toFixed(3)})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + t * 0.1;
      ctx.beginPath();
      ctx.moveTo(lx + Math.cos(a) * 30, ly + Math.sin(a) * 30);
      ctx.lineTo(lx + Math.cos(a) * (52 + 10 * Math.sin(t * 3 + i)), ly + Math.sin(a) * (52 + 10 * Math.sin(t * 3 + i)));
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#1d222b';
  rr(ctx, lx - 20, ly - 24, 40, 52, 6);
  ctx.fill();
  ctx.fillStyle = world.lanternLit ? '#ffe9a8' : '#2a3442';
  rr(ctx, lx - 14, ly - 16, 28, 36, 4);
  ctx.fill();
  if (world.lanternLit) {
    // flame
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(lx, ly + 14);
    ctx.quadraticCurveTo(lx - 8, ly - 2, lx, ly - 14);
    ctx.quadraticCurveTo(lx + 8, ly - 2, lx, ly + 14);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(lx, ly + 10);
    ctx.quadraticCurveTo(lx - 4, ly + 2, lx, ly - 6);
    ctx.quadraticCurveTo(lx + 4, ly + 2, lx, ly + 10);
    ctx.fill();
  } else if (world.wickPlaced) {
    // the wick waits, pale and dry
    ctx.strokeStyle = '#d8cfc0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 16);
    ctx.lineTo(lx, ly + 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c2f36';
  rr(ctx, lx - 24, ly + 28, 48, 8, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lx - 8, ly - 24);
  ctx.lineTo(lx, ly - 34);
  ctx.lineTo(lx + 8, ly - 24);
  ctx.closePath();
  ctx.fill();
  if (!world.lanternLit) {
    // moonlight catching the unlit glass, so the lantern reads even dark
    ctx.strokeStyle = 'rgba(200,220,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx - 14, ly - 14);
    ctx.lineTo(lx - 6, ly - 14);
    ctx.moveTo(lx - 14, ly - 8);
    ctx.lineTo(lx - 10, ly - 8);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Nara: dark coat, red scarf, hair bun. Reads by silhouette. ---
function drawHero(ctx, hero, t) {
  const x = hero.x;
  const bob = hero.moving ? Math.abs(Math.sin(hero.walkPhase)) * 3 : Math.sin(hero.bobPhase * 1.6) * 1.5;
  const y = hero.y - bob;
  const f = hero.facing;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, hero.y + 4, 26, 6);
  ctx.fill();
  // the figure, drawn 1.25x so she reads against the wide scene
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.25, 1.25);
  ctx.translate(-x, -y);
  const legSwing = hero.moving ? Math.sin(hero.walkPhase) * 9 : 0;
  // legs
  ctx.strokeStyle = '#1c2431';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x - 6 + legSwing, y);
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x + 6 - legSwing, y);
  ctx.stroke();
  // coat
  ctx.fillStyle = '#232c3d';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 58);
  ctx.quadraticCurveTo(x, y - 64, x + 13, y - 58);
  ctx.lineTo(x + 15, y - 24);
  ctx.quadraticCurveTo(x, y - 19, x - 15, y - 24);
  ctx.closePath();
  ctx.fill();
  // belt
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(x - 14, y - 38, 28, 4);
  // head
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x + f * 2, y - 68, 11, 0, Math.PI * 2);
  ctx.fill();
  // hair + bun
  ctx.fillStyle = '#221a14';
  ctx.beginPath();
  ctx.arc(x + f * 2, y - 70, 11, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - f * 7, y - 78, 5, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.arc(x + f * 7, y - 68, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // red scarf: the warm accent, fluttering
  const flutter = Math.sin(t * 3 + hero.walkPhase) * (hero.moving ? 6 : 3);
  ctx.fillStyle = '#c33b2f';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 60);
  ctx.quadraticCurveTo(x - 22 - f * flutter, y - 52, x - 30 - f * flutter * 1.6, y - 44 + flutter * 0.5);
  ctx.quadraticCurveTo(x - 18, y - 46, x - 8, y - 54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a82e24';
  rr(ctx, x - 12, y - 62, 24, 7, 3);
  ctx.fill();
  // arm reaching forward while walking
  ctx.strokeStyle = '#232c3d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + f * 10, y - 52);
  ctx.lineTo(x + f * 20, y - 40 + (hero.moving ? Math.sin(hero.walkPhase) * 4 : 0));
  ctx.stroke();
  ctx.restore();
}

// --- sparkle glints above hotspots the player has not finished with ---
function drawHotspotGlints(ctx, world, t) {
  const done = {
    well: world.bucketFull || world.vineBloomed,
    chest: world.chestOpen,
    lantern: world.lanternLit,
    vine: world.vineBloomed,
  };
  for (const [id, spot] of Object.entries(HOTSPOTS)) {
    if (id === 'nara' || done[id]) continue;
    const gx = spot.x;
    const gy = spot.y - spot.ry - 14;
    const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.8 + gx));
    ctx.fillStyle = `rgba(255,230,150,${a.toFixed(3)})`;
    const s = 5 + 2 * Math.sin(t * 1.8 + gx);
    ctx.beginPath();
    ctx.moveTo(gx, gy - s);
    ctx.lineTo(gx + s * 0.35, gy - s * 0.35);
    ctx.lineTo(gx + s, gy);
    ctx.lineTo(gx + s * 0.35, gy + s * 0.35);
    ctx.lineTo(gx, gy + s);
    ctx.lineTo(gx - s * 0.35, gy + s * 0.35);
    ctx.lineTo(gx - s, gy);
    ctx.lineTo(gx - s * 0.35, gy - s * 0.35);
    ctx.closePath();
    ctx.fill();
  }
}


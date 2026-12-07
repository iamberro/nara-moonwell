// Nara and the Moonwell — the HUD, drawn on the same canvas: the tide
// gauge and clock up top, the field-notes log, Nara's dialogue bar, and the
// inventory strip with its two slots. The strip's slot rectangles are also
// the click targets the input layer reads (see slotAt).

import { VIEW, ITEMS, TIDE_SECONDS } from './config.js';

export const SLOT_SIZE = 64;
export const SLOT_GAP = 12;
// Two slots, bottom-right, above the lake line.
export function slotRect(index) {
  const total = SLOT_SIZE * 2 + SLOT_GAP;
  const x0 = VIEW.width - 24 - total + index * (SLOT_SIZE + SLOT_GAP);
  return { x: x0, y: VIEW.height - SLOT_SIZE - 16, w: SLOT_SIZE, h: SLOT_SIZE };
}

export function slotAt(x, y) {
  for (let i = 0; i < 2; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  if (id === 'key') {
    ctx.strokeStyle = '#d8a93c';
    ctx.beginPath();
    ctx.arc(-6, -4, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.lineTo(16, -4);
    ctx.moveTo(12, -4);
    ctx.lineTo(12, 3);
    ctx.moveTo(16, -4);
    ctx.lineTo(16, 3);
    ctx.stroke();
  } else if (id === 'bucket' || id === 'bucketFull') {
    ctx.strokeStyle = '#c9b183';
    ctx.beginPath();
    ctx.arc(0, -6, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.lineTo(13, -6);
    ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5d4028';
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.lineTo(13, -6);
    ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.stroke();
    if (id === 'bucketFull') {
      ctx.fillStyle = 'rgba(140,200,220,0.9)';
      ctx.beginPath();
      ctx.ellipse(0, -6, 11, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'wick') {
    ctx.strokeStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.quadraticCurveTo(18, -8, 16, -14);
    ctx.stroke();
  }
  ctx.restore();
}

export class Hud {
  constructor(world) {
    this.world = world;
  }

  draw(ctx, hero, t, opts = {}) {
    const w = this.world;
    const muted = opts.muted ?? false;

    // --- top bar: title, tide gauge, clock ---
    ctx.fillStyle = 'rgba(8,12,26,0.55)';
    ctx.fillRect(0, 0, VIEW.width, 44);
    ctx.fillStyle = '#dfe8ff';
    ctx.font = '600 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('NARA AND THE MOONWELL', 18, 23);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(200,214,240,0.75)';
    ctx.fillText('click to walk · click a hotspot to use it', 268, 23);

    // tide gauge
    const gx = VIEW.width - 330;
    const gw = 190;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(gx, 14, gw, 14);
    const tideColor = w.tide > 0.7 ? '#ff7a5c' : w.tide > 0.45 ? '#e8c95c' : '#5cb8c9';
    ctx.fillStyle = tideColor;
    ctx.fillRect(gx, 14, gw * w.tide, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(gx, 14, gw, 14);
    ctx.fillStyle = '#dfe8ff';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('TIDE', gx - 42, 22);
    ctx.textAlign = 'right';
    ctx.fillText(fmtTime(w.tideSecondsLeft()), VIEW.width - 18, 22);
    ctx.textAlign = 'left';

    // --- field-notes log, top-left under the bar ---
    ctx.font = '13px Georgia, serif';
    let ly = 62;
    for (const entry of w.log.slice(0, 3)) {
      const color = entry.kind === 'good' ? '#a8e6a1' : entry.kind === 'bad' ? '#ff9d8a' : '#c7d3ea';
      ctx.fillStyle = 'rgba(8,12,26,0.45)';
      const tw = ctx.measureText(entry.text).width + 16;
      ctx.fillRect(14, ly - 10, tw, 20);
      ctx.fillStyle = color;
      ctx.fillText(entry.text, 22, ly);
      ly += 24;
    }

    // --- dialogue bar, bottom ---
    const barY = VIEW.height - 108;
    ctx.fillStyle = 'rgba(8,12,26,0.72)';
    ctx.fillRect(24, barY, VIEW.width - 48 - 190, 76);
    ctx.strokeStyle = 'rgba(214,230,255,0.25)';
    ctx.strokeRect(24, barY, VIEW.width - 48 - 190, 76);
    ctx.fillStyle = '#e8b64c';
    ctx.font = '600 13px Georgia, serif';
    ctx.fillText(w.dialogue.speaker.toUpperCase(), 40, barY + 18);
    ctx.fillStyle = '#eef2fb';
    ctx.font = '15px Georgia, serif';
    wrapText(ctx, w.dialogue.text, 40, barY + 40, VIEW.width - 48 - 190 - 32, 19);

    // --- inventory strip, bottom-right: exactly two slots ---
    ctx.fillStyle = 'rgba(8,12,26,0.55)';
    ctx.font = '600 11px Georgia, serif';
    ctx.fillText('INVENTORY  [1] [2]', VIEW.width - 24 - 140, VIEW.height - 92);
    for (let i = 0; i < 2; i += 1) {
      const r = slotRect(i);
      const itemId = w.inventory[i];
      const selected = w.selected === itemId;
      ctx.fillStyle = selected ? 'rgba(232,182,76,0.35)' : 'rgba(10,16,32,0.72)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = selected ? '#e8b64c' : 'rgba(214,230,255,0.35)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      if (itemId) {
        drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + r.h / 2 - 6);
        ctx.fillStyle = '#dfe8ff';
        ctx.font = '11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[itemId].name, r.x + r.w / 2, r.y + r.h - 8);
        ctx.textAlign = 'left';
      }
    }

    // --- hover label for the hotspot under the mouse ---
    if (opts.hoverSpot) {
      const spot = opts.hoverSpot;
      const label = spot.label + (w.selected ? ` — use ${ITEMS[w.selected]?.name ?? ''}` : '');
      const tw = ctx.measureText(label).width + 18;
      const lx = Math.max(8, Math.min(VIEW.width - tw - 8, (opts.mouse?.x ?? 0) + 14));
      const ly2 = Math.max(52, (opts.mouse?.y ?? 0) - 30);
      ctx.fillStyle = 'rgba(8,12,26,0.8)';
      ctx.fillRect(lx, ly2, tw, 24);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '600 13px Georgia, serif';
      ctx.fillText(label, lx + 9, ly2 + 12);
    }

    // --- mute / pause hints, bottom-left ---
    ctx.fillStyle = 'rgba(200,214,240,0.6)';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`M sound ${muted ? 'off' : 'on'} · P pause · R restart`, 24, VIEW.height - 122);
  }
}

/** Word-wrap a line into the dialogue bar, up to two lines. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lines[lines.length - 1]) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = test;
    }
    if (lines.length >= 2 && ctx.measureText(lines[1]).width > maxWidth) break;
  }
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
}

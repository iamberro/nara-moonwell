// Nara and the Moonwell — sound. Everything is synthesized with WebAudio:
// soft chimes for picking things up, a watery blip for the well, a warm
// arpeggio for the bloom, a low bell for the flood. No audio files, no
// network. The context is created on the first user gesture (browsers block
// sound before that) and M or the mute button silences it.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
  }

  tone(freq, at, dur, type = 'sine', vol = 0.12) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() {
    this.tone(660, 0, 0.07, 'triangle', 0.05);
  }

  pickup() {
    this.tone(523, 0, 0.12, 'sine', 0.1);
    this.tone(784, 0.07, 0.16, 'sine', 0.1);
  }

  water() {
    this.tone(392, 0, 0.18, 'sine', 0.09);
    this.tone(330, 0.1, 0.22, 'sine', 0.08);
    this.tone(262, 0.2, 0.3, 'sine', 0.07);
  }

  bloom() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.09, 0.35, 'sine', 0.09));
  }

  win() {
    [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.5, 'triangle', 0.1));
    this.tone(131, 0, 1.2, 'sine', 0.08);
  }

  lose() {
    this.tone(196, 0, 0.9, 'sine', 0.1);
    this.tone(147, 0.25, 1.1, 'sine', 0.09);
  }

  wrong() {
    this.tone(220, 0, 0.12, 'square', 0.035);
  }
}

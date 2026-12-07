// audio.js — every sound is synthesized live with WebAudio: rain on the window,
// floorboard creaks, a drawer click, gear turns, and the great lamp lighting up.
export class SoundBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.rainGain = null;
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
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startRain();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  startRain() {
    const ctx = this.ctx;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.05;
    source.connect(filter).connect(this.rainGain).connect(this.master);
    source.start();
  }

  blip(freq, dur, type = 'sine', vol = 0.12, when = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  click() { this.blip(1400, 0.05, 'square', 0.05); }
  step() { this.blip(90 + Math.random() * 30, 0.09, 'triangle', 0.10); }
  drawerClick() { this.blip(660, 0.06, 'square', 0.08); this.blip(990, 0.08, 'square', 0.07, 0.07); }
  pour() { for (let i = 0; i < 5; i++) this.blip(300 + i * 60, 0.12, 'sine', 0.06, i * 0.09); }
  gear() { for (let i = 0; i < 6; i++) this.blip(140 + i * 22, 0.07, 'sawtooth', 0.05, i * 0.08); }
  page() { this.blip(2200, 0.04, 'sine', 0.03); this.blip(1800, 0.05, 'sine', 0.03, 0.05); }

  lampRoar() {
    if (!this.ctx) return;
    this.gear();
    this.blip(55, 1.4, 'sine', 0.22, 0.15);
    this.blip(110, 1.2, 'triangle', 0.12, 0.2);
    this.blip(523, 0.9, 'sine', 0.08, 0.45);
    this.blip(784, 1.1, 'sine', 0.07, 0.55);
  }
}

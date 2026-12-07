// particles.js — atmosphere: dust motes drifting in the lamplight inside, and
// rain streaks sliding down the night window outside.
export class Particles {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.dust = [];
    this.rain = [];
    for (let i = 0; i < 46; i++) {
      this.dust.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + Math.random() * 1.8,
        vx: -4 + Math.random() * 8,
        vy: 2 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 60; i++) {
      this.rain.push({
        x: Math.random() * w,
        y: Math.random() * h,
        len: 10 + Math.random() * 18,
        speed: 260 + Math.random() * 240,
      });
    }
  }

  update(dt) {
    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > this.h) { d.y = -4; d.x = Math.random() * this.w; }
      if (d.x < -4) d.x = this.w + 4;
      if (d.x > this.w + 4) d.x = -4;
    }
    for (const r of this.rain) {
      r.y += r.speed * dt;
      r.x += r.speed * dt * 0.18;
      if (r.y > this.h) { r.y = -20; r.x = Math.random() * this.w; }
    }
  }

  drawDust(ctx, t) {
    ctx.save();
    for (const d of this.dust) {
      const a = 0.10 + 0.08 * Math.sin(t / 900 + d.phase);
      ctx.fillStyle = `rgba(255,214,140,${a})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawRain(ctx, clip) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(clip.x, clip.y, clip.w, clip.h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(170,200,235,0.35)';
    ctx.lineWidth = 1.4;
    for (const r of this.rain) {
      const x = clip.x + (r.x % clip.w);
      const y = clip.y + (r.y % clip.h);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - r.len * 0.18, y + r.len);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// dialogue.js — the dialogue box: a warm parchment panel with a typewriter
// effect, the speaker's name, and a soft prompt to click when the line is done.
export class Dialogue {
  constructor() {
    this.speaker = '';
    this.fullText = '';
    this.shown = 0;
    this.active = false;
    this.onDone = null;
  }

  say(speaker, text, onDone = null) {
    this.speaker = speaker;
    this.fullText = text;
    this.shown = 0;
    this.active = true;
    this.onDone = onDone;
  }

  update(dt) {
    if (!this.active) return;
    if (this.shown < this.fullText.length) {
      this.shown = Math.min(this.fullText.length, this.shown + dt * 46);
    }
  }

  click() {
    if (!this.active) return false;
    if (this.shown < this.fullText.length) {
      this.shown = this.fullText.length;
      return true;
    }
    this.active = false;
    const done = this.onDone;
    this.onDone = null;
    if (done) done();
    return true;
  }

  get doneTyping() {
    return !this.active || this.shown >= this.fullText.length;
  }

  draw(ctx, layout, t) {
    if (!this.active) return;
    const { x, y, w, h } = layout;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'rgba(43,30,17,0.96)');
    grad.addColorStop(1, 'rgba(30,20,11,0.96)');
    ctx.fillStyle = grad;
    roundRectPath(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#a8834f';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x, y, w, h, 14);
    ctx.stroke();
    // speaker tag
    ctx.fillStyle = '#e8b84b';
    roundRectPath(ctx, x + 16, y - 13, 118, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#241708';
    ctx.font = '700 14px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.speaker, x + 16 + 59, y + 1);
    // typed text, wrapped
    ctx.fillStyle = '#f5ead2';
    ctx.font = '17px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'left';
    const text = this.fullText.slice(0, Math.floor(this.shown));
    wrapText(ctx, text, x + 22, y + 26, w - 44, 26);
    if (this.doneTyping) {
      const pulse = 0.6 + 0.4 * Math.sin(t / 280);
      ctx.fillStyle = `rgba(232,184,75,${pulse})`;
      ctx.font = '12px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('点击继续 ▾', x + w - 18, y + h - 14);
    }
    ctx.restore();
  }
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = [...text];
  let line = '';
  let yy = y;
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = ch;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

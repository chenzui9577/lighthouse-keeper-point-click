// input.js — mouse handling: hover detection over hotspots and inventory,
// the walk-to-a-hotspot queue, and the cursor that tells you what answers back.
export function hotspotAt(list, x, y) {
  for (let i = list.length - 1; i >= 0; i--) {
    const hs = list[i];
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

export function itemAt(items, x, y) {
  for (const item of items) {
    const r = item._rect;
    if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return item;
  }
  return null;
}

export const CURSOR_GLYPHS = {
  talk: '💬',
  look: '🔍',
  use: '✋',
  go: '➜',
  item: '✦',
};

export function drawCursorHint(ctx, x, y, kind, label) {
  if (!kind) return;
  ctx.save();
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const text = label ? `${CURSOR_GLYPHS[kind] || '✦'} ${label}` : (CURSOR_GLYPHS[kind] || '✦');
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(20,13,5,0.85)';
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 10, w, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(text, x + 22, y + 23);
  ctx.restore();
}

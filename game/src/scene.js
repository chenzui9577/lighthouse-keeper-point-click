// scene.js — paints both rooms by hand on the canvas: the warm watch room with
// its rainy window, sea chart and wooden stairs, and the lamp room above with
// the great Fresnel lens, its gears, and the beam that ends the night.
import { drawKeeper } from './keeper.js';

export const SCENE = { x: 0, y: 44, w: 1280, h: 512 };
const FLOOR_Y = SCENE.y + SCENE.h - 66;

export function drawWatchRoom(ctx, state, t, particles, labelFor) {
  const { x, y, w, h } = SCENE;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  // plank wall, warm in the lamplight
  const wall = ctx.createLinearGradient(0, y, 0, y + h);
  wall.addColorStop(0, '#4b3420');
  wall.addColorStop(0.7, '#3a2817');
  wall.addColorStop(1, '#2a1c0f');
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let px = x + 40; px < x + w; px += 64) {
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, FLOOR_Y); ctx.stroke();
  }
  drawWindow(ctx, t, particles, state.lampLit);
  drawChart(ctx);
  drawStairs(ctx, x + 500, y + 66);
  drawHangingLamp(ctx, x + 640, y + 64, t);
  drawDeskAndLogbook(ctx, state);
  drawDrawerCabinet(ctx, state, t);
  drawRug(ctx);
  // floor
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, y + h);
  floor.addColorStop(0, '#5d4126');
  floor.addColorStop(1, '#3c2a16');
  ctx.fillStyle = floor;
  ctx.fillRect(x, FLOOR_Y, w, y + h - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let px = x + 10; px < x + w; px += 92) {
    ctx.beginPath(); ctx.moveTo(px, FLOOR_Y); ctx.lineTo(px - 26, y + h); ctx.stroke();
  }
  // the keeper stands by the stairs, where he can watch both the sea and you
  drawKeeper(ctx, 952, FLOOR_Y + 34, 1.02, t, state.lampLit);
  if (labelFor) labelFor('keeper');
  ctx.restore();
}

function drawWindow(ctx, t, particles, lit) {
  const wx = 92, wy = SCENE.y + 42, ww = 300, wh = 252;
  ctx.save();
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
  const sea = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sea.addColorStop(0, '#0d2038');
  sea.addColorStop(0.55, '#12304f');
  sea.addColorStop(1, '#0a1a2c');
  ctx.fillStyle = sea;
  ctx.fillRect(wx, wy, ww, wh);
  // moon and its road on the water
  ctx.fillStyle = '#e8eef5';
  ctx.beginPath(); ctx.arc(wx + 226, wy + 52, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,238,245,0.20)';
  for (let i = 0; i < 7; i++) {
    const yy = wy + 120 + i * 17;
    const ww2 = 26 + 10 * Math.sin(t / 700 + i);
    ctx.fillRect(wx + 226 - ww2 / 2, yy, ww2, 3);
  }
  // waves
  ctx.strokeStyle = 'rgba(140,180,220,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let px = 0; px <= ww; px += 8) {
      const yy = wy + 168 + row * 22 + Math.sin(px / 26 + t / 600 + row) * 3;
      if (px === 0) ctx.moveTo(wx + px, yy); else ctx.lineTo(wx + px, yy);
    }
    ctx.stroke();
  }
  if (lit) drawBeamSweep(ctx, wx, wy, ww, wh, t);
  particles.drawRain(ctx, { x: wx, y: wy, w: ww, h: wh });
  // frame cross
  ctx.strokeStyle = '#5d4126';
  ctx.lineWidth = 9;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  ctx.restore();
}

export function drawBeamSweep(ctx, wx, wy, ww, wh, t) {
  const angle = Math.sin(t / 2400) * 0.5;
  ctx.save();
  ctx.translate(wx + ww * 0.5, wy + wh * 0.42);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 460, 0);
  beam.addColorStop(0, 'rgba(255,226,150,0.55)');
  beam.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(460, -52);
  ctx.lineTo(460, 52);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawChart(ctx) {
  const cx = 1086, cy = SCENE.y + 44, cw = 158, ch = 118;
  ctx.save();
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx, cy, cw, ch);
  ctx.strokeStyle = 'rgba(70,90,120,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy + 84);
  ctx.bezierCurveTo(cx + 50, cy + 40, cx + 84, cy + 100, cx + 118, cy + 52);
  ctx.bezierCurveTo(cx + 132, cy + 34, cx + 142, cy + 44, cx + 148, cy + 30);
  ctx.stroke();
  ctx.fillStyle = '#b3543f';
  ctx.beginPath(); ctx.arc(cx + 118, cy + 52, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4a2a';
  ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('旧航线海图', cx + cw / 2, cy + 16);
  ctx.restore();
}

function drawStairs(ctx, sx, sy) {
  ctx.save();
  // a flight climbing to the right, each tread sitting on a diagonal stringer
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(sx - 6, sy + 348);
  ctx.lineTo(sx + 196, sy + 30);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2a';
  for (let i = 0; i < 7; i++) {
    const stepX = sx + i * 15;
    const stepY = sy + 330 - i * 46;
    ctx.fillRect(stepX, stepY, 118, 14);
    ctx.fillStyle = '#7d5a34';
    ctx.fillRect(stepX, stepY, 118, 5);
    ctx.fillStyle = '#6b4a2a';
  }
  // handrail following the climb, with three balusters
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 2, sy + 268);
  ctx.lineTo(sx + 188, sy - 30);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const bx = sx + 30 + i * 62;
    ctx.beginPath();
    ctx.moveTo(bx, sy + 268 - i * 99);
    ctx.lineTo(bx + 4, sy + 322 - i * 96);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHangingLamp(ctx, lx, ly, t) {
  ctx.save();
  const sway = Math.sin(t / 1800) * 4;
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, SCENE.y); ctx.lineTo(lx + sway, ly + 44); ctx.stroke();
  const glow = ctx.createRadialGradient(lx + sway, ly + 66, 6, lx + sway, ly + 66, 190);
  glow.addColorStop(0, 'rgba(255,196,92,0.5)');
  glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 200, ly - 40, 400, 320);
  ctx.fillStyle = '#2e2113';
  ctx.beginPath(); ctx.arc(lx + sway, ly + 52, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffca66';
  ctx.beginPath(); ctx.ellipse(lx + sway, ly + 66, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDeskAndLogbook(ctx, state) {
  const dx = 108, dy = FLOOR_Y - 58;
  ctx.save();
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(dx, dy, 250, 18);
  ctx.fillRect(dx + 14, dy + 18, 14, 58);
  ctx.fillRect(dx + 222, dy + 18, 14, 58);
  // the logbook lies open, its last page up
  ctx.fillStyle = '#e7dcc0';
  ctx.save();
  ctx.translate(dx + 118, dy - 8);
  ctx.rotate(-0.05);
  ctx.fillRect(-58, -24, 116, 30);
  ctx.strokeStyle = '#9a855e';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-50, -16 + i * 9); ctx.lineTo(48, -16 + i * 9); ctx.stroke();
  }
  ctx.strokeStyle = '#7a2f22';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 6); ctx.stroke();
  ctx.restore();
  // ink pot and quill
  ctx.fillStyle = '#1d2733';
  ctx.beginPath(); ctx.arc(dx + 216, dy - 4, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e9e6df';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(dx + 220, dy - 8); ctx.quadraticCurveTo(dx + 238, dy - 30, dx + 248, dy - 26); ctx.stroke();
  if (state.readLog) {
    ctx.fillStyle = '#e8b84b';
    ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✓ 已读最后一页', dx + 118, dy + 40);
  }
  ctx.restore();
}

function drawDrawerCabinet(ctx, state, t) {
  const cx = 1046, cy = FLOOR_Y - 118;
  ctx.save();
  ctx.fillStyle = '#54391f';
  ctx.fillRect(cx, cy, 176, 132);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx, cy, 176, 132);
  for (let row = 0; row < 2; row++) {
    const dy = cy + 12 + row * 60;
    ctx.fillStyle = row === 0 ? '#634628' : '#5d4126';
    ctx.fillRect(cx + 12, dy, 152, 50);
    ctx.strokeStyle = '#2e1f10';
    ctx.strokeRect(cx + 12, dy, 152, 50);
    ctx.fillStyle = '#c9932b';
    ctx.beginPath(); ctx.arc(cx + 88, dy + 25, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (state.drawerOpen) {
    // bottom drawer slid open, the wick (or its empty place) inside
    ctx.fillStyle = '#77552f';
    ctx.fillRect(cx + 4, cy + 108, 168, 30);
    ctx.fillStyle = '#3a2812';
    ctx.fillRect(cx + 14, cy + 112, 148, 20);
    if (!state.hasWick && !state.wickInstalled) {
      ctx.strokeStyle = '#f3e5c3';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx + 70, cy + 126); ctx.lineTo(cx + 106, cy + 118); ctx.stroke();
      ctx.fillStyle = '#e8b84b';
      ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('灯芯在这儿', cx + 88, cy + 104);
    }
  } else {
    ctx.fillStyle = '#d8c49a';
    ctx.font = '12px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('上锁的抽屉', cx + 88, cy - 8);
  }
  ctx.restore();
}

function drawRug(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(122,52,44,0.85)';
  ctx.beginPath(); ctx.ellipse(420, FLOOR_Y + 46, 190, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(232,184,75,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(420, FLOOR_Y + 46, 160, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawLampRoom(ctx, state, t, particles, labelFor) {
  const { x, y, w, h } = SCENE;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const wall = ctx.createLinearGradient(0, y, 0, y + h);
  wall.addColorStop(0, '#1c2735');
  wall.addColorStop(1, '#10161f');
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  // round window behind the lens, open to the night
  ctx.fillStyle = '#0a1626';
  ctx.beginPath(); ctx.arc(640, y + 178, 128, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#54687e';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(640, y + 178, 128, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8eef5';
  ctx.beginPath(); ctx.arc(584, y + 116, 13, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(230,238,248,0.75)';
    ctx.fillRect(520 + (i * 37) % 240, y + 70 + (i * 53) % 210, 2, 2);
  }
  if (state.lampLit) drawBeamSweep(ctx, 512, y + 50, 256, 256, t);
  drawLens(ctx, state, t);
  drawGears(ctx, state, t);
  drawLever(ctx, state, t);
  drawStairsDown(ctx);
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, y + h);
  floor.addColorStop(0, '#2c3542');
  floor.addColorStop(1, '#171e28');
  ctx.fillStyle = floor;
  ctx.fillRect(x, FLOOR_Y, w, y + h - FLOOR_Y);
  ctx.restore();
}

function drawLens(ctx, state, t) {
  const cx = 640, cy = SCENE.y + 208;
  ctx.save();
  // pedestal and brass frame
  ctx.fillStyle = '#39424f';
  ctx.fillRect(cx - 56, cy + 118, 112, 74);
  ctx.fillStyle = '#222a35';
  ctx.fillRect(cx - 70, cy + 188, 140, 14);
  const litGlow = state.lampLit ? 0.55 + 0.1 * Math.sin(t / 300) : 0;
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 300);
    glow.addColorStop(0, `rgba(255,220,140,${litGlow})`);
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 320, cy - 300, 640, 600);
  }
  // Fresnel rings
  for (let ring = 5; ring >= 1; ring--) {
    const r = ring * 21;
    const shade = state.lampLit ? 200 + ring * 8 : 92 + ring * 12;
    ctx.fillStyle = state.lampLit
      ? `rgb(255,${shade},140)`
      : `rgba(${shade},${shade + 18},${shade + 30},0.9)`;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,36,46,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // the lamp core and its wick
  ctx.fillStyle = state.lampLit ? '#fff3c4' : '#57606c';
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
  if (state.wickInstalled || state.lampLit) {
    ctx.fillStyle = state.lampLit ? '#ffb84d' : '#e9d9ae';
    ctx.beginPath(); ctx.ellipse(cx, cy - 2, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#d8c49a';
    ctx.font = '600 13px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('灯座空着', cx, cy + 138);
  }
  ctx.fillStyle = '#d8c49a';
  ctx.font = '600 15px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.lensOiled ? '大透镜（已上油）' : '大透镜', cx - 252, cy - 108);
  ctx.restore();
}

function drawGears(ctx, state, t) {
  const gears = [
    { x: 452, y: SCENE.y + 356, r: 34, speed: 0.5 },
    { x: 520, y: SCENE.y + 386, r: 24, speed: -0.7 },
    { x: 806, y: SCENE.y + 372, r: 28, speed: 0.6 },
  ];
  ctx.save();
  for (const g of gears) {
    const rot = state.lensOiled ? (t / 1000) * g.speed : 0.12;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(rot);
    ctx.fillStyle = state.lensOiled ? '#a8834f' : '#5d6a78';
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -g.r - 6, 10, 12);
    }
    ctx.beginPath(); ctx.arc(0, 0, g.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#171e28';
    ctx.beginPath(); ctx.arc(0, 0, g.r * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawLever(ctx, state, t) {
  const lx = 948, ly = FLOOR_Y + 30;
  ctx.save();
  ctx.fillStyle = '#39424f';
  ctx.fillRect(lx - 26, ly - 96, 52, 96);
  ctx.strokeStyle = '#171e28';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 26, ly - 96, 52, 96);
  const angle = state.lampLit ? 0.7 : -0.55;
  ctx.strokeStyle = '#c9932b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly - 70);
  ctx.lineTo(lx + Math.sin(angle) * 62, ly - 70 - Math.cos(angle) * 62);
  ctx.stroke();
  ctx.fillStyle = '#b3543f';
  ctx.beginPath();
  ctx.arc(lx + Math.sin(angle) * 62, ly - 70 - Math.cos(angle) * 62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8c49a';
  ctx.font = '600 14px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.lampLit ? '点灯拉杆（已拉下）' : '点灯拉杆', lx, ly + 24);
  ctx.restore();
}

function drawStairsDown(ctx) {
  ctx.save();
  ctx.fillStyle = '#232c38';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(86 + i * 5, FLOOR_Y - 190 + i * 32, 150 - i * 8, 13);
  }
  ctx.fillStyle = '#d8c49a';
  ctx.font = '600 13px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('楼梯 · 回守望室', 160, FLOOR_Y - 210);
  ctx.restore();
}

export { FLOOR_Y };

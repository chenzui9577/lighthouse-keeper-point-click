// main.js — boots The Last Night of the Old Lighthouse: the render loop, the
// walking apprentice, click routing (dialogue, inventory, hotspots, buttons),
// the title and ending screens, pause, and the local best time.
import { createState, formatTime, objectiveFor, saveBest, ROOM_WATCH } from './state.js';
import { GAME_TITLE, GAME_SUBTITLE, INTRO_LINE, endingVerdict } from './story.js';
import { SoundBox } from './audio.js';
import { Dialogue } from './dialogue.js';
import { Particles } from './particles.js';
import { drawWatchRoom, drawLampRoom, SCENE } from './scene.js';
import { drawApprentice } from './keeper.js';
import { hotspotsFor, drawHotspotHints, interact } from './hotspots.js';
import { drawInventory } from './inventory.js';
import { hotspotAt, itemAt, drawCursorHint } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;
const DIALOGUE_BOX = { x: 90, y: 566, w: 1100, h: 102 };
const INVENTORY_BOX = { x: 0, y: 682, w: W, h: 104 };
const FLOOR_WALK_Y = 516;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const state = createState();
const dialogue = new Dialogue();
const particles = new Particles(W, SCENE.h);
const sound = new SoundBox();

let mode = shotName ? 'play' : 'title';
let apprentice = { x: 372, y: FLOOR_WALK_Y, facing: 1, walking: false };
let walkJob = null;
let mouse = { x: -99, y: -99 };
let currentItems = [];
let lastTs = 0;
let stepTimer = 0;
let endShownAt = 0;

const BUTTONS = {
  pause: { x: W - 236, y: 8, w: 68, h: 28, label: '暂停' },
  mute: { x: W - 160, y: 8, w: 68, h: 28, label: '静音' },
  restart: { x: W - 84, y: 8, w: 68, h: 28, label: '重开' },
};
const START_BUTTON = { x: W / 2 - 110, y: 560, w: 220, h: 56 };
const AGAIN_BUTTON = { x: W / 2 - 110, y: 500, w: 220, h: 48 };

window.__lighthouse = { state, dialogue };

if (shotName) {
  state.startedAt = performance.now();
  applyShot(state, dialogue, shotName);
  if (state.lampLit) { state.finished = true; endShownAt = performance.now(); }
} else {
  dialogue.say('旁白', INTRO_LINE);
}

function say(speaker, text) { dialogue.say(speaker, text); }

const fx = {
  click: () => sound.click(),
  step: () => sound.step(),
  drawer: () => sound.drawerClick(),
  pour: () => sound.pour(),
  gear: () => sound.gear(),
  page: () => sound.page(),
  lamp: () => sound.lampRoar(),
};

function resetGame() {
  const best = state.bestMs;
  Object.assign(state, createState());
  state.bestMs = best;
  state.startedAt = performance.now();
  apprentice = { x: 372, y: FLOOR_WALK_Y, facing: 1, walking: false };
  walkJob = null;
  mode = 'play';
  say('旁白', INTRO_LINE);
}

function startGame() {
  sound.ensure();
  state.startedAt = performance.now();
  mode = 'play';
}

function finishIfLit(now) {
  if (state.lampLit && !state.finished) {
    state.finished = true;
    state.finishMs = now - state.startedAt;
    saveBest(state.finishMs);
    state.bestMs = Math.min(state.bestMs || Infinity, state.finishMs);
    endShownAt = now;
    say('老看守 · 伊莱亚斯', '亮了……四十年了，它还是认得我的手。孩子，海会记得今晚的。');
  }
}

canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (ev.clientX - rect.left) * (W / rect.width);
  mouse.y = (ev.clientY - rect.top) * (H / rect.height);
  const hs = hotspotAt(hotspotsFor(state), mouse.x, mouse.y);
  state.hoverHotspot = hs ? hs.id : null;
});

canvas.addEventListener('click', (ev) => {
  sound.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (W / rect.width);
  const y = (ev.clientY - rect.top) * (H / rect.height);
  handleClick(x, y);
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'p' || ev.key === 'P') togglePause();
  if (ev.key === 'm' || ev.key === 'M') toggleMute();
  if ((ev.key === ' ' || ev.key === 'Enter') && mode === 'title') startGame();
});

function togglePause() {
  if (mode !== 'play') return;
  state.paused = !state.paused;
  if (state.paused) state._pauseStart = performance.now();
  else if (state._pauseStart) {
    state.startedAt += performance.now() - state._pauseStart;
    state._pauseStart = 0;
  }
}

function toggleMute() {
  state.muted = !state.muted;
  sound.setMuted(state.muted);
}

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function handleClick(x, y) {
  if (mode === 'title') {
    if (inside(x, y, START_BUTTON)) startGame();
    return;
  }
  if (state.finished && performance.now() - endShownAt > 600) {
    if (inside(x, y, AGAIN_BUTTON)) { resetGame(); return; }
  }
  if (inside(x, y, BUTTONS.pause)) { togglePause(); sound.click(); return; }
  if (inside(x, y, BUTTONS.mute)) { toggleMute(); sound.click(); return; }
  if (inside(x, y, BUTTONS.restart)) { resetGame(); sound.click(); return; }
  if (state.paused) return;
  if (dialogue.active && inside(x, y, DIALOGUE_BOX)) { dialogue.click(); return; }
  if (dialogue.active && !dialogue.doneTyping) { dialogue.click(); return; }
  const item = itemAt(currentItems, x, y);
  if (item) {
    state.selectedItem = state.selectedItem === item.id ? null : item.id;
    sound.click();
    return;
  }
  const hs = hotspotAt(hotspotsFor(state), x, y);
  if (hs) {
    walkJob = { x: hs.walkX, y: hs.walkY, hs };
    apprentice.walking = true;
    sound.click();
  }
}

function update(dt, now) {
  particles.update(dt);
  dialogue.update(dt);
  if (mode !== 'play' || state.paused) return;
  if (!state.finished) state.elapsedMs = now - state.startedAt;
  finishIfLit(now);
  if (walkJob) {
    const dx = walkJob.x - apprentice.x;
    const dy = walkJob.y - apprentice.y;
    const dist = Math.hypot(dx, dy);
    const speed = 300;
    if (dist < 6) {
      const job = walkJob;
      walkJob = null;
      apprentice.walking = false;
      interact(job.hs, state, say, fx);
    } else {
      apprentice.x += (dx / dist) * speed * dt;
      apprentice.y += (dy / dist) * speed * dt;
      apprentice.facing = dx >= 0 ? 1 : -1;
      stepTimer -= dt;
      if (stepTimer <= 0) { sound.step(); stepTimer = 0.34; }
    }
  }
}

function drawTopBar() {
  ctx.save();
  ctx.fillStyle = '#171008';
  ctx.fillRect(0, 0, W, 44);
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(0, 42, W, 2);
  ctx.fillStyle = '#f0e2c4';
  ctx.font = '700 17px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🗼 ${GAME_TITLE}`, 16, 23);
  ctx.fillStyle = '#cbb27f';
  ctx.font = '13px "PingFang SC","Microsoft YaHei",sans-serif';
  const obj = mode === 'title' ? '明早，自动灯塔就要接管这片海了。' : objectiveFor(state);
  ctx.fillText(obj, 300, 23);
  ctx.fillStyle = '#f0e2c4';
  ctx.font = '600 15px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'right';
  const shown = state.finished ? state.finishMs : state.elapsedMs;
  ctx.fillText(`用时 ${formatTime(shown)}${state.bestMs ? ` · 最佳 ${formatTime(state.bestMs)}` : ''}`, W - 252, 23);
  for (const key of Object.keys(BUTTONS)) {
    const b = BUTTONS[key];
    ctx.fillStyle = '#2c2012';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7); ctx.fill();
    ctx.strokeStyle = '#5d4630';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7); ctx.stroke();
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '13px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    let label = b.label;
    if (key === 'pause' && state.paused) label = '继续';
    if (key === 'mute' && state.muted) label = '已静音';
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  ctx.restore();
}

function drawSceneLayer(t) {
  const labelFor = null;
  if (state.room === ROOM_WATCH) drawWatchRoom(ctx, state, t, particles, labelFor);
  else drawLampRoom(ctx, state, t, particles, labelFor);
  drawHotspotHints(ctx, state, t, Boolean(shotName));
  // apprentice stands in both rooms; in the watch room the keeper is painted in.
  drawApprentice(ctx, apprentice.x, apprentice.y + 34, 0.92, apprentice.walking, t, apprentice.facing);
  particles.drawDust(ctx, t);
  if (state.selectedItem) {
    ctx.save();
    ctx.fillStyle = 'rgba(232,184,75,0.92)';
    ctx.font = '600 13px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'left';
    const name = { key: '黄铜钥匙', oil: '油壶', wick: '新灯芯' }[state.selectedItem] || '';
    ctx.fillText(`已选中：${name} — 再点一个热点使用它`, 18, SCENE.y + SCENE.h - 12);
    ctx.restore();
  }
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,3,0.62)';
  ctx.fillRect(0, SCENE.y, W, SCENE.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = '700 54px "Songti SC","STSong","PingFang SC",serif';
  ctx.fillText(GAME_TITLE, W / 2, 250);
  ctx.fillStyle = '#cbb27f';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(GAME_SUBTITLE, W / 2, 292);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '17px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('自动化接管前的最后一夜：上油、换灯芯、点亮大灯塔，送老看守走完最后一班。', W / 2, 348);
  ctx.fillText('点一点场景里的日志、抽屉、透镜和拉杆，按故事的顺序把灯点亮。', W / 2, 380);
  ctx.fillStyle = '#e8b84b';
  ctx.beginPath(); ctx.roundRect(START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 12); ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.font = '700 21px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('开始守夜', W / 2, START_BUTTON.y + 30);
  ctx.restore();
}

function drawEnding(now) {
  if (!state.finished) return;
  const fade = Math.min(1, (now - endShownAt) / 900);
  ctx.save();
  ctx.fillStyle = `rgba(6,8,12,${0.55 * fade})`;
  ctx.fillRect(0, SCENE.y, W, SCENE.h);
  const pw = 660, ph = 250, px = W / 2 - pw / 2, py = 306;
  ctx.fillStyle = 'rgba(30,20,11,0.97)';
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = '#a8834f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = '700 32px "Songti SC","STSong","PingFang SC",serif';
  ctx.fillText('灯，亮了。', W / 2, py + 48);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '15px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('老看守在楼下轻声说：「四十年了，它还是认得我的手。孩子，海会记得今晚的。」', W / 2, py + 88);
  ctx.fillText(endingVerdict(state.finishMs), W / 2, py + 120);
  ctx.font = '600 17px ui-monospace, Menlo, monospace';
  ctx.fillStyle = '#e8b84b';
  ctx.fillText(`用时 ${formatTime(state.finishMs)} · 最佳 ${formatTime(state.bestMs || state.finishMs)}`, W / 2, py + 156);
  ctx.fillStyle = '#e8b84b';
  ctx.beginPath(); ctx.roundRect(AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 12); ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.font = '700 19px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('再守一夜', W / 2, AGAIN_BUTTON.y + 25);
  ctx.restore();
}

function drawPaused() {
  if (!state.paused) return;
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,12,0.55)';
  ctx.fillRect(0, SCENE.y, W, SCENE.h);
  ctx.fillStyle = '#ffd97a';
  ctx.font = '700 36px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('已暂停', W / 2, 320);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '15px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('按 P 或点「继续」回到今晚', W / 2, 356);
  ctx.restore();
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  update(dt, ts);
  ctx.clearRect(0, 0, W, H);
  drawSceneLayer(ts);
  drawTopBar();
  currentItems = drawInventory(ctx, state, INVENTORY_BOX, itemAt(currentItems, mouse.x, mouse.y)?.id || null);
  dialogue.draw(ctx, DIALOGUE_BOX, ts);
  if (mode === 'title') drawTitle();
  drawEnding(ts);
  drawPaused();
  const hs = hotspotAt(hotspotsFor(state), mouse.x, mouse.y);
  if (mode === 'play' && !state.paused && hs) {
    drawCursorHint(ctx, mouse.x, mouse.y, hs.cursor, hs.label);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

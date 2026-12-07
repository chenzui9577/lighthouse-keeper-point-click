// hotspots.js — the clickable places in each room and what happens when the
// apprentice reaches them: the puzzle chain lives here, in story order.
import { ROOM_WATCH, ROOM_LAMP } from './state.js';
import { keeperLine, APPRENTICE_ASIDE } from './story.js';
import { ITEM_KEY, ITEM_OIL, ITEM_WICK } from './inventory.js';

export function hotspotsFor(state) {
  if (state.room === ROOM_WATCH) {
    return [
      { id: 'keeper', label: '老看守', x: 872, y: 236, w: 160, h: 268, walkX: 838, walkY: 504, cursor: 'talk' },
      { id: 'logbook', label: '航海日志', x: 108, y: 392, w: 250, h: 92, walkX: 300, walkY: 516, cursor: 'look' },
      { id: 'drawer', label: '上锁的抽屉', x: 1046, y: 330, w: 176, h: 150, walkX: 1006, walkY: 516, cursor: 'use' },
      { id: 'stairs', label: '楼梯 · 去灯室', x: 496, y: 108, w: 168, h: 330, walkX: 560, walkY: 500, cursor: 'go' },
    ];
  }
  return [
    { id: 'lens', label: '大透镜', x: 500, y: 130, w: 280, h: 300, walkX: 560, walkY: 516, cursor: 'use' },
    { id: 'lever', label: '点灯拉杆', x: 900, y: 330, w: 100, h: 170, walkX: 872, walkY: 516, cursor: 'use' },
    { id: 'stairsDown', label: '楼梯 · 回守望室', x: 80, y: 300, w: 170, h: 200, walkX: 280, walkY: 516, cursor: 'go' },
  ];
}

export function drawHotspotHints(ctx, state, t, showAll) {
  const list = hotspotsFor(state);
  for (const hs of list) {
    const hovered = state.hoverHotspot === hs.id;
    if (!hovered && !showAll) continue;
    ctx.save();
    const pulse = 0.55 + 0.3 * Math.sin(t / 260);
    ctx.strokeStyle = hovered ? '#ffd97a' : `rgba(255,217,122,${pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    roundRectPath(ctx, hs.x, hs.y, hs.w, hs.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(24,16,7,0.88)';
    const labelW = ctx.measureText(hs.label).width + 30;
    ctx.font = '600 14px "PingFang SC","Microsoft YaHei",sans-serif';
    const lw = Math.max(labelW, 76);
    roundRectPath(ctx, hs.x + hs.w / 2 - lw / 2, hs.y - 30, lw, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hs.label, hs.x + hs.w / 2, hs.y - 17);
    ctx.restore();
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// interact runs when the apprentice arrives at a hotspot. It speaks through
// the dialogue box and mutates the puzzle flags; sounds fire from main.
export function interact(hs, state, say, fx) {
  const item = state.selectedItem;
  switch (hs.id) {
    case 'keeper': {
      state.talkedToKeeper += 1;
      say('老看守 · 伊莱亚斯', keeperLine(state));
      break;
    }
    case 'logbook': {
      fx.page();
      if (!state.readLog) {
        state.readLog = true;
        say('航海日志', '最后一页写着交接事项：一、透镜上油；二、换新灯芯（在抽屉里）；三、日落时分点灯。落款是老看守的字：「守了四十年，最后一班，还是要站得像第一班。」');
      } else {
        say('航海日志', '还是那三件事：上油、换灯芯、点灯。墨迹被海风吹得有点花了。');
      }
      break;
    }
    case 'drawer': {
      if (!state.drawerOpen) {
        if (item === ITEM_KEY) {
          state.drawerOpen = true;
          state.selectedItem = null;
          fx.drawer();
          say('学徒', APPRENTICE_ASIDE.drawerOpened);
        } else {
          say('学徒', APPRENTICE_ASIDE.drawerLocked + (item ? '（先点物品栏里的黄铜钥匙，再点抽屉。）' : ''));
        }
      } else if (!state.hasWick && !state.wickInstalled) {
        if (item === ITEM_KEY) { say('学徒', '抽屉已经开着了。'); break; }
        state.hasWick = true;
        fx.click();
        say('学徒', APPRENTICE_ASIDE.wickTaken + '抽屉角落还压着一封信——' + APPRENTICE_ASIDE.letter);
        state.readLetter = true;
      } else {
        say('学徒', APPRENTICE_ASIDE.drawerEmpty);
      }
      break;
    }
    case 'stairs': {
      fx.step();
      state.room = ROOM_LAMP;
      say('学徒', APPRENTICE_ASIDE.stairs);
      break;
    }
    case 'stairsDown': {
      fx.step();
      state.room = ROOM_WATCH;
      say('老看守 · 伊莱亚斯', state.lampLit ? '回来了？灯还亮着，我都看见了。' : '楼下暖和。想清楚再上去，灯室的风可不讲情面。');
      break;
    }
    case 'lens': {
      if (item === ITEM_OIL) {
        if (state.lensOiled) { say('学徒', APPRENTICE_ASIDE.lensAlready); break; }
        state.lensOiled = true;
        state.selectedItem = null;
        fx.pour(); fx.gear();
        say('学徒', APPRENTICE_ASIDE.lensOiled);
      } else if (item === ITEM_WICK) {
        installWick(state, say, fx);
      } else if (!state.lensOiled) {
        say('学徒', APPRENTICE_ASIDE.lensDry + '（先点物品栏里的油壶，再点透镜。）');
      } else if (!state.wickInstalled) {
        say('学徒', '透镜滑溜溜的。现在只差灯座里的灯芯了。');
      } else {
        say('学徒', '透镜和灯芯都就位了。接下来，就看拉杆的了。');
      }
      break;
    }
    case 'lever': {
      if (state.lampLit) { say('学徒', '灯已经亮着了。光束一圈一圈扫过海面，像谁在认真地道别。'); break; }
      if (!state.lensOiled) { fx.gear(); say('学徒', APPRENTICE_ASIDE.lampNeedsOil); break; }
      if (!state.wickInstalled) { fx.gear(); say('学徒', APPRENTICE_ASIDE.lampNeedsWick); break; }
      state.lampLit = true;
      fx.lamp();
      break;
    }
    default:
      break;
  }
}

function installWick(state, say, fx) {
  if (!state.hasWick) { say('学徒', '我手里还没有灯芯。它在楼下抽屉里。'); return; }
  if (state.wickInstalled) { say('学徒', '灯芯已经装好了，稳稳的。'); return; }
  state.hasWick = false;
  state.wickInstalled = true;
  state.selectedItem = null;
  fx.click();
  say('学徒', APPRENTICE_ASIDE.wickInstalled);
}

export { ITEM_KEY, ITEM_OIL, ITEM_WICK };

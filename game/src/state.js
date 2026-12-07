// state.js — holds the whole game state for The Last Night of the Old Lighthouse:
// progress flags for the puzzle chain, the clock, the current room and the best time.
export const ROOM_WATCH = 'watch';
export const ROOM_LAMP = 'lamp';

export function createState() {
  return {
    room: ROOM_WATCH,
    startedAt: 0,
    elapsedMs: 0,
    finished: false,
    finishMs: 0,
    paused: false,
    muted: false,
    talkedToKeeper: 0,
    readLog: false,
    readLetter: false,
    drawerOpen: false,
    hasWick: false,
    wickInstalled: false,
    lensOiled: false,
    lampLit: false,
    selectedItem: null,
    hoverHotspot: null,
    message: '',
    bestMs: loadBest(),
  };
}

export function loadBest() {
  try {
    const raw = localStorage.getItem('lighthouse-best-ms');
    const value = raw ? Number(raw) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveBest(ms) {
  try {
    const prev = loadBest();
    if (!prev || ms < prev) localStorage.setItem('lighthouse-best-ms', String(Math.round(ms)));
  } catch {
    // storage may be unavailable; the game still plays fine without a saved best.
  }
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function objectiveFor(state) {
  if (state.lampLit) return '灯塔已点亮 — 好好看看这片海。';
  if (state.wickInstalled) return '灯芯已装好：去灯室拉下点灯拉杆。';
  if (state.hasWick) return '带着灯芯上楼梯，去灯室把它装进大透镜的灯座。';
  if (state.lensOiled && !state.drawerOpen) return '透镜已上油：回守望室，用黄铜钥匙开抽屉找灯芯。';
  if (state.lensOiled && state.drawerOpen) return '抽屉开着：把里面的灯芯拿出来。';
  if (state.drawerOpen && !state.lensOiled) return '抽屉里有灯芯；但透镜还干涩，先拿油壶上楼给它上油。';
  if (state.readLog) return '日志写着：透镜要上油，灯芯在抽屉里。先选油壶，再点楼梯上灯室。';
  return '和老看守说说话，或翻翻墙边的航海日志，弄清今晚要做什么。';
}

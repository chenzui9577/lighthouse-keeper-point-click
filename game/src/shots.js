// shots.js — deterministic screenshot scenes for ?shot=<name>: each one stages
// the game at a real moment of the story so the maker's screenshots are honest
// renders of play, never composites.
import { ROOM_WATCH, ROOM_LAMP } from './state.js';
import { keeperLine, INTRO_LINE } from './story.js';

export function applyShot(state, dialogue, name) {
  if (!name) return false;
  state.startedAt = performance.now() - 42000;
  if (name === 'cover') {
    state.room = ROOM_WATCH;
    dialogue.say('老看守 · 伊莱亚斯', keeperLine(state));
    return 'cover';
  }
  if (name === 'drawer') {
    state.room = ROOM_WATCH;
    state.readLog = true;
    state.drawerOpen = true;
    state.talkedToKeeper = 1;
    dialogue.say('学徒', '锁芯咔哒一声。抽屉里躺着一根新灯芯，和一封写了很久的信。');
    return 'drawer';
  }
  if (name === 'lamp') {
    state.room = ROOM_LAMP;
    state.readLog = true;
    state.drawerOpen = true;
    state.lensOiled = true;
    state.wickInstalled = true;
    dialogue.say('学徒', '灯芯稳稳坐进灯座，透镜也上过油了——只差拉下那根拉杆。');
    return 'lamp';
  }
  if (name === 'end') {
    state.room = ROOM_LAMP;
    state.readLog = true;
    state.drawerOpen = true;
    state.readLetter = true;
    state.lensOiled = true;
    state.wickInstalled = true;
    state.lampLit = true;
    state.finished = true;
    state.finishMs = 76000;
    dialogue.say('老看守 · 伊莱亚斯', keeperLine(state));
    return 'end';
  }
  state.room = ROOM_WATCH;
  dialogue.say('老看守 · 伊莱亚斯', INTRO_LINE);
  return 'cover';
}

// story.js — all of the writing in the game: the keeper's memory-aware dialogue,
// the logbook pages, the letter in the drawer, and the ending verdicts.
export const GAME_TITLE = '旧灯塔的最后一夜';
export const GAME_SUBTITLE = 'The Last Night of the Old Lighthouse';

export const INTRO_LINE =
  '今晚是老灯塔的最后一夜。明早，自动灯塔就要接管这片海了。';

export function keeperLine(state) {
  if (state.lampLit) return '亮了……四十年了，它还是认得我的手。孩子，海会记得今晚的。';
  if (state.wickInstalled) return '灯芯都装好了，还愣着做什么？拉杆就在透镜右边，拉下去，别怕。';
  if (state.hasWick) return '灯芯拿稳了。装的时候手要轻，它比你想的还要怕疼。';
  if (state.drawerOpen && state.readLetter) return '那封信……是我写给这片海的。你留着吧，我的字，也就剩这几行了。';
  if (state.drawerOpen) return '抽屉开了？里面有根新灯芯，还有一封旧信。信你可以看，我不拦你。';
  if (state.lensOiled) return '透镜转起来了？我听见齿轮唱歌了。接下来是灯芯——在楼下抽屉里，钥匙在你兜里。';
  if (state.readLog) return '日志都写着呢：先上油，再换灯芯，最后点灯。顺序错了，灯会闹脾气的。';
  if (state.talkedToKeeper > 1) return '别光站着。去翻翻航海日志，最后一页是我今早写的，墨还没干透。';
  return '来了啊，孩子。今晚这盏灯，得由你亲手点亮——我的手，抖得连火柴都划不利索了。';
}

export const APPRENTICE_ASIDE = {
  lensDry: '透镜涩得转不动，指尖一摸全是灰。得先给它上油。',
  lensOiled: '齿轮咬合的声音清清爽爽——透镜活过来了。',
  lensAlready: '透镜已经上过油了，滑得能照出人影。',
  drawerLocked: '抽屉锁着。锁孔是黄铜的——我兜里正好有一把黄铜钥匙。',
  drawerOpened: '锁芯咔哒一声。抽屉里躺着一根新灯芯，和一封写了很久的信。',
  drawerEmpty: '抽屉空了，只剩一点木屑和海盐的味道。',
  wickTaken: '灯芯入手很轻。今晚的光，就靠它了。',
  wickInstalled: '灯芯稳稳坐进灯座。老看守在楼下一定听见了。',
  lampNeedsWick: '灯座空着。没有灯芯，拉杆拉得再狠也只是空响。',
  lampNeedsOil: '拉杆沉得像生了根——透镜还没上油，硬拉会伤齿轮。',
  stairs: '楼梯吱呀作响。往上，是灯室；往下，是守望室。',
  wrongItem: '这样不对。老看守说过：做事要按顺序，心急点不亮灯。',
  letter: '信上写着：「海啊，我把四十年都借给了你。今晚过后，灯还亮着，我就不算走。」',
};

export const LOGBOOK_PAGES = [
  '航海日志 · 最后一页',
  '今晨：雾散，风三级。自动灯塔的船明日靠岸。',
  '交接事项：一、透镜上油；二、换新灯芯（在抽屉）；三、日落时分点灯。',
  '——守了四十年，最后一班，还是要站得像第一班。',
];

export function endingVerdict(ms) {
  const seconds = ms / 1000;
  if (seconds < 90) return '利落得像个老水手。老看守说，这片海以后可以放心交给你了。';
  if (seconds < 180) return '稳稳当当。灯亮起来的那一刻，老看守悄悄擦了擦眼睛。';
  return '慢慢来也很好。重要的不是快，是灯最后亮了，人最后没有辜负它。';
}

# 旧灯塔的最后一夜 · The Last Night of the Old Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/chenzui9577/lighthouse-keeper-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/chenzui9577/lighthouse-keeper-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

一款手绘风点击解谜游戏。你是灯塔看守人的学徒——明早，自动灯塔就要接管这片海了。
在自动化接管前的最后一夜，你要亲手点亮大灯塔：翻开航海日志弄清交接事项，
给大透镜上油，用黄铜钥匙打开上锁的抽屉取出新灯芯，装好灯芯，拉下点灯拉杆，
送守了四十年的老看守走完最后一班。老看守记得你做过的每一件事，他的每句话都随进度而变。

*A hand-painted point-and-click adventure. On the last night before the automated
lighthouse takes over, you — the keeper's apprentice — must light the great lamp
yourself: read the logbook, oil the Fresnel lens, unlock the drawer with the brass
key, fit the new wick, and pull the lighting lever, while the old keeper remembers
everything you have done.*

## 玩法

- **探索**：守望室里有老看守、航海日志、上锁的抽屉与通往灯室的楼梯；悬停时热点会亮起，光标会告诉你它能不能点。
- **解谜闭环**：读日志 → 选油壶给透镜上油 → 选黄铜钥匙开抽屉 → 取灯芯与老看守的信 → 上灯室装灯芯 → 拉下拉杆点灯。
- **会记事的 NPC**：老看守的对话随你的进度变化——读过日志、上过油、开过抽屉、读过信，他都记得。
- **氛围**：Canvas 手绘守望室与灯室、窗外雨夜海面、漂浮的灰尘、WebAudio 现场合成的雨声、齿轮声与点灯轰鸣，全程零网络请求。
- **结算**：点灯成功后给出用时评语与最佳成绩（本地保存），可暂停（P）、静音（M）、重开，再守一夜。

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or serve game/ with any static file server
```

## 结构

- `game/` — 游戏本体（`index.html` + `styles.css` + `src/` 下的模块：场景绘画、角色、热点解谜、物品栏、对话、音效、粒子）
- `screenshots/` — 实机截图（封面守望室、开抽屉、灯室待点灯、点灯结局）
- `main.ts` — 参赛打包程序：把 `game/` 与 `screenshots/` 写入输出目录并生成 `dossier.json`
- `vendor/makefun-game.ts` — make.fun 官方 vendored 库（原样保留）

## 许可

MIT

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

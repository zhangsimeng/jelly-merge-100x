# AGENTS.md — jelly-merge-100x

零外部依赖的纯前端 HTML5 物理果冻合成小游戏（桌面键鼠 + 手机触控，EN/中文）。

## 1. 仓库结构与关键文件
- `public/index.html`（3548 行）：单文件完整前端（`<style>`、DOM、`<script>` L762 起）。
- `server.js`（56 行）：Node `node:http` 静态服务，托管 `public/`，提供 `GET /healthz`（`200 ok`）、路径穿越校验（`403`）及 SPA 回退 `index.html`。
- `package.json`：`"start": "node server.js"`，`"engines": { "node": ">=20" }`，无第三方依赖。
- `.gcloudignore`：忽略 `.git/`、`.env*`、缓存、`coverage/`、`*.map`、`*.d.ts`、`*.tsbuildinfo`。
- `.github/CODEOWNERS`：`* @zhangsimeng`（合入 `main` 需 `@zhangsimeng` 审核）。
- `README.md` / `.gitignore`：项目说明与忽略规则。当前**无** `tests/`、构建产物、独立资源目录、`Dockerfile` 或 `cloudbuild.yaml`。

## 2. 本地启动、调试与验证命令
- 启动：`npm start`（等价 `node server.js`，默认 `http://127.0.0.1:8080`，可用 `PORT` 覆盖）。
- 健康检查：`curl -sf http://127.0.0.1:8080/healthz`
- 语法检查：`node --check server.js`
- 构建 / Lint / 单测 / Playwright：仓库**未配置**对应脚本或依赖；改动 UI/手感后需在浏览器手动验证（桌面键鼠 + 手机触控）并留存截图与控制台日志证据。

## 3. Google Cloud 部署配置（仅记录，勿擅自执行）
- 仓库内**暂无** `Dockerfile`、`cloudbuild.yaml`、部署脚本、GCP project ID、service 名或 region，严禁编造。
- 代码内已有 Cloud Run 适配：`server.js` 在存在 `process.env.K_SERVICE` 时监听 `0.0.0.0`（否则 `127.0.0.1`），读取 `process.env.PORT`（默认 `8080`），健康检查路径 `/healthz`；`.gcloudignore` 用于源码部署忽略。
- 发版须确认 Node `>=20` 运行环境，并先向主人核实目标 project / service / region。

## 4. 核心玩法、物理手感与音效架构（`public/index.html`）
- **核心常量（L766–785）**：画布 `W=420`/`H=560`、`DANGER_Y=86`、`FIXED_DT=1/120`、`GRAVITY=1760`、`SPAWN_WEIGHTS=[34,28,20,12,6]`、`FEVER_DURATION=10.0`、`SHAKE_RECHARGE_STEP=1500`、`MAX_SHAKES=2`、`MOUSE/KEY_CHARGE_DELAY=0.15`、`TOUCH_CHARGE_DELAY=0.30`、`CHARGE_FULL_TIME=0.88`、`TOUCH_STILL_RADIUS=7`、`TOUCH_LOW_CHARGE_RESET_DIST=36`、`TOUCH_CANCEL_ABOVE_PX=32`、`DROP_BUFFER_WINDOW=0.16`、`MAX_BOUNCE_CHARGES=8`。
- **数据与双语**：`I18N`（L787，`LANG_KEY='jelly_merge_100x_lang'`）、最高分 `STORAGE_KEY='jelly_merge_100x_best'`、11 级 `TIERS`（L921）、C 大调五声音阶 `PENTATONIC`（L938）。
- **物理与合成**：`physicsStep`（L2188，`ITERS=8`，墙/地弹性 `0.36/0.28`，高弹球 `0.86/0.82` 且 `gMult=0.94`）、`handleMerge`（L2059，`comboTimer=1.7`、Fever 2x、蓄力球 1.5x、万能球任意合成、双 10 级触发 Supernova +2500）、`triggerSlamShockwave`（L1755）、`triggerLuckyPop`（L1898，自动开盒）、`triggerShakeJar`（L1973）。
- **手感与渲染**：`visualUpdate`（L2436，弹簧 `k=440`/`d=9.0`、hitstop、trauma、jarTilt、粒子/光环/飘字/墙闪）、`traceJellyBlob`（L2581，20 点软体轮廓）、`drawJelly`（L2630）、`render`（L2912）、`frame`（L3242）。
- **音效**：`AudioEngine`（L1236，Web Audio 实时合成）：`playDrop`、`playBoing`、`playMerge`、`playFever`、`playShake`、`playGameOver`、`playSlam`、`playBouncyBoing`、`playLuckyPop`、`playWildMerge`、`playChargeReady`。
- **输入自适应**：`setInputMode`（L1186，触控/鼠标/键盘提示切换）；指针事件 `pointerdown/move/up/cancel`（L3285–3402）；键盘 `keydown/keyup`（L3422–3498，`←/→` 或 `A/D`、`Shift` 微调、`Space/↓/Enter` 投放与蓄力、`Esc` 取消、`S` 摇一摇、`L` 语言、`M` 静音、`R` 重开）。

## 5. 协作约束
- 一律在独立 worktree 分支开发；严禁直推 `main`、严禁自行合并 `main`（需 `@zhangsimeng` PR 审核）。
- 任何发版、部署或云端写操作前必须经主人拍板验收，并附验证证据（命令输出、浏览器/触控检查与截图）。
- 保持零依赖、单文件极简架构；改动限定任务范围，不擅自引入构建工具或重构无关代码。
- 文档与回复一律使用**简体中文**或英文，严禁繁体中文。

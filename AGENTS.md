# AGENTS.md — jelly-merge-100x

零外部依赖的纯前端 HTML5 物理果冻合成小游戏（桌面键鼠 + 手机触控，EN/中文，关卡 + 无尽双模式）。

## 1. 仓库结构与关键文件
- `public/index.html`：单文件完整前端（内嵌 `<style>`、DOM 与 `<script>`，单引擎支持 `[data-theme="dark" | "retro"]` 实时热切，默认 `dark`，Canvas 零阴影模糊）。
- `public/fire.js`：原生 WebGL2 火焰（仅 `retro` 主题按需启用，含 `webglcontextlost`/`webglcontextrestored` 恢复与暂停/恢复 API）。
- `public/ShanghaiModeng.woff`：1.7 KB 数字字体（仅 `U+0030-0039`，`font-display: swap`，作用域限定 `[data-theme="retro"]` 数字元素）。
- `server.js`：Node `node:http` 静态服务，托管 `public/`，提供 `GET /healthz`（`200 ok`）、路径穿越校验（`400/403`）、`.woff` MIME（`font/woff`）、按 `mtimeMs` 缓存的 `gzip` 压缩及 SPA 回退 `index.html`。
- `package.json`：`"start": "node server.js"`，`"engines": { "node": ">=20" }`，无第三方依赖。
- `.gcloudignore`：忽略 `.git/`、`.env*`、缓存、`coverage/`、`*.map`、`*.d.ts`、`*.tsbuildinfo`。
- `.github/CODEOWNERS`：`* @zhangsimeng`（合入 `main` 需 `@zhangsimeng` 审核）。
- `README.md` / `.gitignore`：项目说明与忽略规则。当前**无** `tests/`、构建产物、独立资源目录、`Dockerfile` 或 `cloudbuild.yaml`。

## 2. 本地启动、调试与验证命令
- 启动：`npm start`（等价 `node server.js`，默认 `http://127.0.0.1:8080`，可用 `PORT` 覆盖）。
- 健康检查：`curl -sf http://127.0.0.1:8080/healthz`
- 语法检查：`node --check server.js && node --check public/fire.js`；亦可提取 `public/index.html` 内嵌 `<script>` 用 `node --check` 校验。
- 构建 / Lint / 单测 / Playwright：仓库**未配置**对应脚本或依赖；改动 UI/手感后需在浏览器手动验证（桌面键鼠 + 手机触控）并留存截图与控制台日志证据。

## 3. Google Cloud 部署配置（仅记录，勿擅自执行）
- 仓库内**暂无** `Dockerfile`、`cloudbuild.yaml`、部署脚本、GCP project ID、service 名或 region，严禁编造。
- 代码内已有 Cloud Run 适配：`server.js` 在存在 `process.env.K_SERVICE` 时监听 `0.0.0.0`（否则 `127.0.0.1`），读取 `process.env.PORT`（默认 `8080`），健康检查路径 `/healthz`；`.gcloudignore` 用于源码部署忽略。
- 发版须确认 Node `>=20` 运行环境，并先向主人核实目标 project / service / region。

## 4. 核心玩法、存储、手感与音效架构（`public/index.html`，按符号名 grep）
- **双模式与关卡状态机**：默认进入关卡模式第 1 关（顶栏二段滑块切无尽，局中弹确认）；`STAGES_PRESET`（L1–L10 锯齿阶梯）+ `getStageConfig`（L11+ 确定性程序化）；`runState`（`PLAYING` / `SETTLING` 2.2s 宽限 / `CLEAR_WAIT` / `STAGE_CLEAR` 剩余每步 `+80` 分烟花可点击跳过 / `STAGE_FAIL` / `GAME_OVER`）。最后 5 步距目标 `<25%` 隐性提升易合球权重 `+20%`。
- **双层正交主题与进化图鉴包**：`UI Theme`（`setTheme`，`T` 键热切 `dark` ↔ `retro`）与 `EvolutionPack`（`EVOLUTION_PACKS`/`setPack`，顶栏「图鉴」或 `P` 键弹窗热切 `slime_alchemy`/`cosmic_genesis`/`nile_sanctum`）正交解耦，局中热切不丢进度并点亮盘面/当前/下个已有档位。不可变 `TIERS_PHYS` 锁定半径/分值保榜单公平；`rebuildTierSpecCache`/`getTierSpec` 零 GC 缓存；`SILHOUETTE_RENDERERS` 提供 16 种参数化剪影原语（含可选 `orbiter`）并双主题绘制；暗夜收紧 `DARK_AURA_SCALE`（`1.12/1.16/1.20/1.28/1.36`）、阶梯 `paintNextPreview` 并**在暗夜与复古双主题**均绘制左侧离屏 `tierGuide`（键 `${theme}:${packId}:${maxTier}`）；所有弹窗通过 `setOverlayVisible` 锁定背景 `inert`/`aria-hidden`、`Tab`/`Shift+Tab` 焦点闭环并在关闭后回源焦点；`retro` 保留奶油掌机、火焰（2+ 橙、15+ 蓝、20+ 绿、30+ 红）与 `comboStars`。
- **存档迁移与排行榜**：`loadOrMigrateProfile` 自动迁移旧键 `jelly_merge_100x_best` 至 `jelly_merge_100x_profile_v1`（`schemaVersion: 1`，新增自愈字段 `packId`、`unlockedPacks`、`packTrials`、`discoveredTiers` 11-bit 位掩码，越界或非法值重置为 `0`，预设/投放/合成/换包实时点亮）；异步 `ScoreStore` / `LocalLeaderboardProvider` 提供 `submitRun`、`getLeaderboard`、`getProfile`、`syncPending`。
- **核心常量与上限**：`W=420`/`H=560`、`DANGER_Y=86`、`FIXED_DT=1/120`、`GRAVITY=1760`、`SPAWN_WEIGHTS`、`SPAWN_KIND_PROBS`/`LUCKY_REWARD_PROBS`（`wild_low` 内部限 `5`/UI `T1–T6` `≤6`，`wild_high` 内部限 `7`/UI `T1–T8` `≤8`）、`FEVER_DURATION=10.0`、`STAGE_BONUS_PER_MOVE=80`、`MAX_PARTICLES=160`、`MAX_RINGS=24`、`MAX_AFTERIMAGES=16`、`MAX_CORE_FLASHES=12`、`MAX_WALL_FLASHES=12`、`MAX_POPUPS=18`。
- **物理与特效**：`physicsStep`（`ITERS=8`，旋转摩擦与眩晕彩蛋、蓄力楔形撬起/过充、`evaluatePairMerge` 管控万能球上限与双万能互碰弹性弹开轻提示）、`handleMerge`（推力半径 `2.65r+nt*0.08r`、力 `+28%`、角速度 `omega`、1.68/0.48 过冲残影、分级 hitstop + `camDipVel`、双 T10 Supernova 95ms 顿帧+暖金径向闪+0.25s 慢动作）；四层零模糊特效 + `uiCache` 脏检查零闲置 DOM 写入 + `spawnPopup` 动态夹紧边界 + `.special-pill` 避开待投球。
- **音效与摇一摇**：`AudioEngine`（含 `DynamicsCompressorNode` 与并发自动增益）：`playMerge` 读取当前包 `sfxHint` 微调基频/波形/泛音，保留 25ms 清脆起音、连击 12+ 八度交叉升调、T4+ 低频 Punch、T7+ 短噪爆裂、万能合成/超限轻碰音、过关烟花、`syncCharge` 升调、1.5s 立体声 `playShake`。
- **输入自适应与 QA**：`setInputMode`（触控/鼠标/键盘）；`?qa=1` 暴露 `window.__JELLY_QA__`（模式/关卡、盘面注入、双档万能、`setTheme`/`getTheme`/`setPack`/`getPack`/`listPacks`/`validatePacks`/`getDiscovered`/`openCodex`/`setCombo`、`resetUiDomWrites`、合成/Supernova、`ScoreStore`、`prefersReducedMotion` 校验）。

## 5. 协作约束
- 一律在独立 worktree 分支开发；严禁直推 `main`、严禁自行合并 `main`（需 `@zhangsimeng` PR 审核）。
- 任何发版、部署或云端写操作前必须经主人拍板验收，并附验证证据（命令输出、浏览器/触控检查与截图）。
- 保持零依赖、单文件极简架构；改动限定任务范围，不擅自引入构建工具、外部字体或重构无关代码。
- 若修改了目录结构、启动/测试命令、部署配置或协作规则，同次提交顺手更新 `AGENTS.md`。
- 文档与回复一律使用**简体中文**或英文，严禁繁体中文。

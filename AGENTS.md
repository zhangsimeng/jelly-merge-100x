# AGENTS.md — jelly-merge-100x

零外部依赖、零构建的纯前端 HTML5 物理果冻合成小游戏（桌面键鼠 + 手机触控，EN/中文，关卡 + 无尽双模式，多世界整机换肤）。

## 1. 仓库结构与关键文件
- `public/index.html`：语义化 DOM 骨架、共享基础布局/无障碍 CSS、预绘 `data-world` 隔离脚本（严格 `< 1,000` 行）。
- `public/engine.js`：物理、关卡状态机、`ScoreStore`、压缩总线 `AudioEngine`、`SILHOUETTE_RENDERERS`、原子热切 `WorldRegistry`、DPR/`contextlost` 自愈、弹窗焦点锁、`?qa=1` 调试接口。
- `public/worlds/manifest.js`：世界机台目录（`dark`/`retro`/`nile` 可用，`abyss` 禁用预告占位）与 `registerJellyWorld`。
- `public/worlds/dark/`：经典暗夜街机（`world.css` + `world.js`，严格限定 `:root[data-world="dark"]`）。
- `public/worlds/retro/`：复古化学实验室（`world.css` + `world.js` + 复用 WebGL2 槽位控制器 `fire.js`，`mode=0` 绿/橙/蓝/红火焰）。
- `public/worlds/nile/`：尼罗河黄金神庙（`world.css` + `world.js`：砂岩切角塔门、彩釉楣带、青金石莲柱、`C/L/0` 金碑、王名圈石牌、Hijaz 竖琴青铜音效、`mode=1` 熔金耀斑+金沙涡流）。
- `public/assets/fonts/ShanghaiModeng.woff`：1.7 KB 数字字体（仅 `retro` 引用，`unicode-range: U+0030-0039`）。
- `server.js`：Node `node:http` 静态服务（`GET /healthz`、`400/403` 穿越防护、`405` 方法校验、缺失静态扩展名严格 `404`、无扩展名路由回退 `index.html`、`mtimeMs` `gzip` 缓存与 `gzip;q=0` 处理）。
- `package.json`：`"start": "node server.js"`，`"engines": { "node": ">=20" }`，零第三方依赖。
- `.gcloudignore` / `.github/CODEOWNERS`（`* @zhangsimeng`）/ `README.md` / `.gitignore`。当前**无** `tests/`、构建产物、`Dockerfile` 或 `cloudbuild.yaml`。

## 2. 本地启动、调试与验证命令
- 启动：`npm start`（等价 `node server.js`，默认 `http://127.0.0.1:8080`，可用 `PORT` 覆盖）。
- 健康检查：`curl -sf http://127.0.0.1:8080/healthz`
- 静态校验：`node --check` 检查 `server.js`、`public/engine.js`、`public/worlds/manifest.js`、所有 `world.js` 与 `fire.js` 及 `public/index.html` 内嵌脚本。
- 全仓禁用词门禁：`public/` 零 `shadowBlur`、零 `ui-rounded`、零 `innerHTML`、零 `+5 步继续`，全仓零繁体中文。
- 浏览器实测：使用 `ego-browser` 覆盖桌面与 `360–390px` 触控视口 × 三大世界 × 中英文、10 次热切压测及控制台零报错。

## 3. Google Cloud 部署配置（仅记录，勿擅自执行）
- 目标：GCP 项目 `polar-fastness-z3zd3`、Cloud Run 服务 `jelly-merge-100x`、区域 `asia-east1`。
- 远端构建部署（Cloud Build 构建，本地无需 Docker，但仍须先经主人验收）：`gcloud run deploy jelly-merge-100x --source . --region asia-east1 --project polar-fastness-z3zd3 --allow-unauthenticated`。
- 仓库暂无 `Dockerfile`、`cloudbuild.yaml` 或部署脚本；本机尚未安装 `gcloud` 且无登录凭据，此前本机账号在目标项目仅有 `roles/run.viewer`。
- 所需 IAM 角色：`roles/run.admin`、`roles/iam.serviceAccountUser`、`roles/cloudbuild.builds.editor`、`roles/storage.admin`、`roles/artifactregistry.admin`。
- 部署/发版或任何云端写操作前必须经主人验收并附命令输出、浏览器检查与截图证据；`server.js` 在存在 `process.env.K_SERVICE` 时监听 `0.0.0.0`（否则 `127.0.0.1`），读取 `process.env.PORT`，健康检查 `/healthz`。

## 4. 核心玩法、存储与 WorldContract 架构
- **双模式与状态机**：默认关卡第 1 关（`STAGES_PRESET` + `getStageConfig`）；`PLAYING`/`SETTLING`/`CLEAR_WAIT`/`STAGE_CLEAR`（余步 `+80` 分烟花可点跳）/`STAGE_FAIL`/`GAME_OVER`；双档万能球（`wild_low` `T1–T6` `≤6` / `wild_high` `T1–T8` `≤8`，双万能互碰弹开）。
- **WorldContract 与原子热切**：非当前世界 `<link data-world-css>` 置 `disabled=true`；`setWorld` 并行预加载 CSS/JS/字体后单 rAF 切换，局中 100% 保留盘面/分数/步数/连击；`#scoreFire`/`#jarFire` 缓存单例确保全会话 WebGL2 context `<= 2`。
- **世界机台陈列馆与无障碍**：`#worldBtn`（`T` 键）打开 `#worldOverlay`（大画幅 2×2 实体微缩机台预览卡）；全部弹窗经 `setOverlayVisible` 锁定背景 `inert`、`Tab`/`Shift+Tab` 焦点闭环并回源焦点。
- **存档迁移与排行榜**：`loadOrMigrateProfile` 兼容迁移 `jelly_merge_100x_best`、旧 `theme`/`packId` → `worldId`（损坏值自愈），保留 `discoveredTiers` 位掩码；`ScoreStore`/`LocalLeaderboardProvider` 提供异步榜单存取。
- **音效与 QA**：`AudioEngine` 经压缩总线与并发自动增益驱动默认五声/星阶与 `nile` Hijaz 调式+竖琴+青铜泛音+流沙立体声摇匣；`?qa=1` 暴露 `window.__JELLY_QA__`（`setWorld`/`listWorlds`/`validateWorlds`/`getGlContextCount`/`getActiveCssLinks`/`openWorldGallery` 等）。

## 5. 协作约束
- 一律在独立 worktree 分支开发；严禁直推或自行合并 `main`（需 `@zhangsimeng` PR 审核）。
- 发版、部署或云端写操作前必须经主人验收，附命令输出、浏览器检查与截图证据。
- 保持零依赖、零构建极简架构；改动限定任务范围，不引入构建工具或外部字体。
- 若修改目录结构、命令、部署配置或规则，同次提交同步更新 `AGENTS.md`（保持 `<= 50` 行且无精确行号）。
- 文档与回复一律使用**简体中文**或英文，严禁繁体中文。

# Jelly Merge 100x

一款主打极致视听爽感（Juice）的纯前端物理果冻合成小游戏 Demo，零外部依赖、加载极快，兼容桌面鼠标/键盘与手机触控。

A zero-dependency, ultra-juiced HTML5 physics jelly merge game demo with crisp desktop and mobile touch support.

## Features / 核心特色

- **EN / 中文 Multi-language / 中英双语切换**：顶部一键切换（或按 `L`），自动记住偏好并翻译所有界面、提示、弹窗与果冻名称。
- **Zero-Choice Lucky Jar / 轻松自动开盒（幸运罐）**：无需选择三选一卡牌或弹窗打断节奏，合成自动蓄满幸运罐后**自动开盒**，直接赠送高弹球、蓄力球、彩虹万能球、摇一摇次数或狂热充能。
- **Special Balls / 特殊果冻球**：
  - **Hold-to-Charge / 按住蓄力**：任意果冻按住蓄力后松手高速下砸，落地触发冲击波与火花。
  - **⚡ Charge Ball / 蓄力球**：自带金色电光与下砸冲击波，参与合成享 **1.5x 加分**。
  - **🫧 Bouncy Ball / 高弹跳球**：超高弹性连续弹跳 8 次并伴随递增音高弹跳音效。
  - **🌈 Wild Orb / 彩虹万能球**：稀有的幸运罐礼物，碰到任意等级果冻都能直接升级合成。
- **Enhanced Jelly Physics / 更强物理与果冻回弹**：更干脆的重力下坠、速度线、撞击火花与墙面/地面反光闪烁，低阻尼高回弹弹簧与 20 点有机果冻软体轮廓。
- **11-Tier Translucent Jellies / 11 级晶透果冻**：从珊瑚露珠到彩虹皇冠（双 10 级满阶碰撞触发 **超级新星 SUPERNOVA** 清场大爆炸 +2500 分）。
- **Fever x2 Mode / 狂热双倍模式**：连续合成充能，满格触发 10 秒 2 倍得分与动态极光氛围。
- **Shake Jar / 摇晃瓶子道具**：开局自带 1 次，每 1500 分充能 +1（最多 2 次），关键时刻晃动果冻触发连锁合成。
- **Web Audio Pentatonic Chimes / 合成音阶音效**：纯浏览器实时合成 C 大调五声音阶连击和弦、弹性碰撞、下砸低音、自动开盒音效与静音开关。
- **Local Best Score / 本地最高分**：自动通过 `localStorage` 保存最佳成绩。

## Controls / 操作方式

- **Mobile / Touch / 手机触控**：滑动瞄准，松手投放；**停住蓄力**高速下砸，**向上拖出瓶口松手取消**；自动切换纯触控提示，不显示键盘快捷键。
- **Mouse / 鼠标**：移动瞄准，点击快速投放；**按住蓄力**松手下砸，**右键取消**当前蓄力/投放。
- **Keyboard / 键盘**：`←`/`→` 或 `A`/`D` 平滑加速移动（按住 `Shift` 低速微调，兼容中文输入法键位），`Space`/`↓`/`Enter` 点按投放或按住蓄力（`Esc` 取消），`S` 摇一摇，`L` 切换中英文，`M` 静音，`R` 重开；按键实时高亮并自适应键帽提示。

## Run Locally / 本地运行

```bash
npm start
```

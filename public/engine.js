(() => {
  'use strict';

  const W = 420;
  const H = 560;
  const DANGER_Y = 86;
  const FIXED_DT = 1 / 120;
  const GRAVITY = 1760;
  const STORAGE_KEY = 'jelly_merge_100x_best';
  const PROFILE_KEY = 'jelly_merge_100x_profile_v1';
  const LANG_KEY = 'jelly_merge_100x_lang';
  const THEME_KEY = 'jelly_merge_100x_theme';
  const WORLD_KEY = 'jelly_merge_100x_world';
  const CLIENT_VERSION = '2.0.0';
  const CANVAS_FONT_UI = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Noto Sans SC', 'SF Pro Text', system-ui, -apple-system, sans-serif";
  const CANVAS_FONT_NUM = "'Avenir Next', 'DIN Alternate', 'Helvetica Neue', 'SF Pro Display', 'HarmonyOS Sans', sans-serif";
  const MAX_PARTICLES = 160;
  const MAX_RINGS = 24;
  const MAX_AFTERIMAGES = 16;
  const MAX_CORE_FLASHES = 12;
  const MAX_WALL_FLASHES = 12;
  const MAX_POPUPS = 18;
  const STAGE_BONUS_PER_MOVE = 80;
  const STAGE_CLEAR_STEP_SEC = 0.09;
  const STAGE_SETTLE_MAX_SEC = 2.2;
  const SPAWN_WEIGHTS = [34, 28, 20, 12, 6];
  const WILD_LOW_MAX_TIER = 5;   // T0–T5 (max merge result T6)
  const WILD_HIGH_MAX_TIER = 7;  // T0–T7 (max merge result T8; blocks T8/T9/T10)
  const SPAWN_KIND_PROBS = { bouncy: 0.082, charge: 0.072, wildLow: 0.0032, wildHigh: 0.0008 };
  const LUCKY_REWARD_PROBS = { bouncy: 0.32, charge: 0.30, wildLow: 0.04, wildHigh: 0.008, shake: 0.162 };
  const FEVER_DURATION = 10.0;
  const SHAKE_RECHARGE_STEP = 1500;
  const MAX_SHAKES = 2;
  const SHAKE_DURATION = 1.5;
  const SHAKE_REBOUND = 0.3;
  const BLUE_FIRE_COMBO = 15;
  const VFX_COMBO = 20;
  const RED_RIM_COMBO = 30;
  const MOUSE_CHARGE_DELAY = 0.15;
  const KEY_CHARGE_DELAY = 0.15;
  const TOUCH_CHARGE_DELAY = 0.30;
  const CHARGE_FULL_TIME = 0.88;
  const TOUCH_STILL_RADIUS = 7;
  const TOUCH_LOW_CHARGE_RESET_DIST = 36;
  const TOUCH_CANCEL_ABOVE_PX = 32;
  const DROP_BUFFER_WINDOW = 0.16;
  const MAX_BOUNCE_CHARGES = 8;

  const OMEGA_AIR_DAMP = 0.90;
  const OMEGA_CONTACT_DAMP = 1.55;
  const SPIN_COUPLE = 0.42;
  const MAX_OMEGA = 16;
  const OMEGA_STOP_EPS = 0.08;
  const DIZZY_OMEGA_MIN = 4.5;
  const DIZZY_ACCUM_RATE = 0.85;
  const DIZZY_DUR = 2.4;
  const DIZZY_MAX_DUR = 3.2;
  const DIZZY_COOLDOWN = 4.0;
  const MAX_DIZZY_STARS_ONSCREEN = 4;

  const CHARGE_SWEET_MIN = 0.55;
  const CHARGE_SWEET_HOLD = 0.30;
  const OVERCHARGE_DUR = 0.55;
  const OVERCHARGE_MAX_LEVEL = 1.45;
  const OVERCHARGE_DRIFT_MIN = 90;
  const OVERCHARGE_DRIFT_MAX = 190;
  const OVERCHARGE_SPIN_MIN = 9;
  const OVERCHARGE_SPIN_MAX = 14;
  const OVERCHARGE_ANGLE_JITTER = (28 * Math.PI) / 180;
  const OVERCHARGE_AFTERSHOCK_REST = 0.72;
  const SLAM_REF_MASS = 1200;
  const SLAM_MASS_EXP = 0.35;
  const SLAM_WEDGE_MIN_X = 0.55;
  const MAX_SLAM_UP_VY = 420;

  const WORLD_MANIFEST = Array.isArray(window.JELLY_WORLD_MANIFEST) ? window.JELLY_WORLD_MANIFEST : [];
  const WORLD_MANIFEST_MAP = new Map(WORLD_MANIFEST.map((m) => [m.id, m]));
  const WORLD_REGISTRY = window.JELLY_WORLD_REGISTRY instanceof Map ? window.JELLY_WORLD_REGISTRY : new Map();

  const reducedMotionMQ = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = Boolean(reducedMotionMQ?.matches);

  const I18N = {
    en: {
      docTitle: 'Jelly Merge 100x',
      title: 'Jelly Merge 100x',
      modeStage: 'Stage',
      modeEndless: 'Endless',
      stageChip: (id) => `Stage ${id} ▾`,
      endlessChip: 'Endless Run',
      score: 'Score',
      best: 'Best',
      goal: 'Goal',
      moves: 'Moves',
      settling: 'WAIT',
      next: 'NEXT',
      nextTitle: 'Next Jelly',
      lbTitle: 'Local Ranks',
      lbBtnTitle: 'Leaderboard',
      lbGlobal: 'Global Ranks (Coming Soon)',
      lbTabEndless: 'Endless Top 5',
      lbTabStage: (id) => `Stage ${id} Top 5`,
      lbEmpty: 'No records yet. Play a round!',
      lbLegacy: 'Migrated Best',
      stageSelectTitle: 'Select Stage',
      stageTotalStars: (n) => `★ ${n}`,
      stageUnlocked: (n) => `Unlocked: ${n}`,
      confirmTitle: 'Switch Mode?',
      confirmBody: 'Current run progress will reset. Continue?',
      confirmCancel: 'Cancel',
      confirmOk: 'Switch',
      langBtn: '中',
      langTitle: 'Switch to Chinese (L)',
      langTitleTouch: 'Switch to Chinese',
      soundTitle: 'Sound (M)',
      soundTitleTouch: 'Sound',
      restartTitle: 'Restart (R)',
      restartTitleTouch: 'Restart',
      fever: (pct) => `FEVER ${Math.round(pct)}%`,
      feverActive: (sec) => `2x ${sec.toFixed(1)}s`,
      lucky: (pct) => `🎁 ${Math.round(pct)}%`,
      luckyTitle: 'Lucky Jar · Auto-opens at 100%',
      luckyPop: 'LUCKY POP!',
      luckyBouncy: '+BOUNCY BALL!',
      luckyCharge: '+CHARGE BALL!',
      luckyWildLow: '+SILVER WILD!',
      luckyWildHigh: '+GOLD WILD!',
      luckyShake: '+1 SHAKE!',
      luckyFever: 'FEVER BOOST!',
      shake: 'Shake',
      shakeTitle: 'Shake Jar (S)',
      shakeTitleTouch: 'Shake Jar',
      touchHints: ['Slide to aim', 'Release to drop', 'Hold still to slam'],
      mouseHint: 'Move to aim · Click to drop · Hold to slam · Right-click cancel',
      kMove: 'Move',
      kFine: 'Fine',
      kDrop: 'Charge / Drop',
      kDropHold: 'Hold to charge',
      kCancel: 'Cancel',
      kShake: 'Shake',
      kLang: 'Lang',
      kMute: 'Mute',
      kRestart: 'Restart',
      kWorld: 'Worlds',
      worldBtnLabel: 'Worlds',
      worldBtnTitle: 'World Machine Gallery (T)',
      worldBtnTitleTouch: 'World Machine Gallery',
      worldModalTitle: 'World Gallery',
      worldModalSub: 'Swap the whole cabinet: shell, jar, orbs, VFX & audio',
      worldActiveBadge: 'Active',
      footBest: (v) => `BEST ${v}`,
      scoreCombo: (n) => `COMBO ×${n}`,
      comboStampLabel: 'COMBO',
      chargeMax: '⚡ MAX!',
      chargeOver: '🔥 OVERCHARGE!',
      overchargePopup: 'OVERCHARGE!',
      touchCancel: '↑ Release to cancel',
      goTitle: 'Jar Overflow!',
      goSubBest: 'New personal record smashed!',
      goSubHighest: (name) => `Highest: ${name}`,
      clearTitle: (id) => `Stage ${id} Clear!`,
      clearSub: (s) => s === 3 ? 'Flawless 3-star run!' : (s === 2 ? 'Great run! Push for 3★' : 'Cleared! Keep going!'),
      clearBreakdown: (base, m, bonus) => `${base} + ${m}×${STAGE_BONUS_PER_MOVE} = ${base + bonus}`,
      failTitle: 'So Close!',
      failOverflowTitle: 'Jar Overflow!',
      failSubMoves: 'Out of moves before target',
      failSubOverflow: 'Jellies crossed the line',
      failGap: (gap) => `${gap} pts to 1★ target`,
      goTier: 'Top Jelly',
      goCombo: 'Max Combo',
      playAgain: 'Play Again',
      nextStageBtn: (id) => `Next Stage ${id}`,
      retryStageBtn: 'Retry Stage',
      replayBtn: 'Replay',
      stagesBtn: 'Stages',
      switchEndlessBtn: 'Endless',
      ranksBtn: 'Ranks',
      newBest: 'NEW BEST!',
      plusShake: '+1 SHAKE!',
      shakeShout: 'SHAKE!',
      feverShout: 'FEVER x2!',
      combo: (n) => `x${n} COMBO!`,
      slam: 'SLAM!',
      boing: 'BOING!',
      wildLowPop: 'SILVER WILD!',
      wildHighPop: 'GOLD WILD!',
      wildCapPopup: (maxTier) => `Max T${maxTier + 1}`,
      clearBonus: (pts) => `+${pts}`,
      lbMeta: (combo, tierName, stars) => `${stars ? '★'.repeat(stars) + ' · ' : ''}x${combo} · ${tierName}`,
      badgeCharge: '⚡ CHARGE · Impact shockwave',
      badgeBouncy: '🫧 BOUNCY · Super elastic',
      badgeWildLow: '✦ SILVER WILD · T1–T6',
      badgeWildHigh: '👑 GOLD WILD · T1–T8'
    },
    zh: {
      docTitle: 'Q弹果冻合成 100x',
      title: 'Q弹果冻合成',
      modeStage: '关卡',
      modeEndless: '无尽',
      stageChip: (id) => `第 ${id} 关 ▾`,
      endlessChip: '无尽挑战',
      score: '得分',
      best: '最高',
      goal: '目标',
      moves: '步数',
      settling: '结算',
      next: '下个',
      nextTitle: '下一个果冻',
      lbTitle: '本地排行榜',
      lbBtnTitle: '排行榜',
      lbGlobal: '全球榜（即将上线）',
      lbTabEndless: '无尽 Top 5',
      lbTabStage: (id) => `第 ${id} 关 Top 5`,
      lbEmpty: '暂无记录，快来挑战一局吧！',
      lbLegacy: '历史最佳（已迁移）',
      stageSelectTitle: '选择关卡',
      stageTotalStars: (n) => `★ ${n}`,
      stageUnlocked: (n) => `已解锁至第 ${n} 关`,
      confirmTitle: '切换模式？',
      confirmBody: '当前对局进度将被重置，确定切换吗？',
      confirmCancel: '取消',
      confirmOk: '确认切换',
      langBtn: 'EN',
      langTitle: '切换为英文 (L)',
      langTitleTouch: '切换为英文',
      soundTitle: '音效开关 (M)',
      soundTitleTouch: '音效开关',
      restartTitle: '重新开始 (R)',
      restartTitleTouch: '重新开始',
      fever: (pct) => `狂热 ${Math.round(pct)}%`,
      feverActive: (sec) => `双倍 ${sec.toFixed(1)}s`,
      lucky: (pct) => `🎁 ${Math.round(pct)}%`,
      luckyTitle: '幸运罐 · 满格自动开盒',
      luckyPop: '自动开盒！',
      luckyBouncy: '送出高弹球！',
      luckyCharge: '送出蓄力球！',
      luckyWildLow: '送出银虹万能！',
      luckyWildHigh: '送出金虹万能！',
      luckyShake: '摇一摇 +1！',
      luckyFever: '狂热充能！',
      shake: '摇一摇',
      shakeTitle: '摇晃瓶子 (S)',
      shakeTitleTouch: '摇晃瓶子',
      touchHints: ['滑动瞄准', '松手投放', '停住蓄力下砸'],
      mouseHint: '移动瞄准 · 点击投放 · 按住蓄力下砸 · 右键取消',
      kMove: '移动',
      kFine: '微调',
      kDrop: '蓄力投放',
      kDropHold: '按住蓄力投放',
      kCancel: '取消',
      kShake: '摇一摇',
      kLang: '语言',
      kMute: '静音',
      kRestart: '重开',
      kWorld: '换机台',
      worldBtnLabel: '换机台',
      worldBtnTitle: '世界机台陈列馆 (T)',
      worldBtnTitleTouch: '世界机台陈列馆',
      worldModalTitle: '世界机台陈列馆',
      worldModalSub: '一键换整台机器：壳体材质、罐体色温、球体、特效与音效',
      worldActiveBadge: '当前使用',
      footBest: (v) => `最高 ${v}`,
      scoreCombo: (n) => `连击 ×${n}`,
      comboStampLabel: '连击',
      chargeMax: '⚡ 满力!',
      chargeOver: '🔥 过充失控!',
      overchargePopup: '过充！',
      touchCancel: '↑ 松手取消',
      goTitle: '瓶子满啦！',
      goSubBest: '刷新个人最高纪录！',
      goSubHighest: (name) => `最高合成：${name}`,
      clearTitle: (id) => `第 ${id} 关通关！`,
      clearSub: (s) => s === 3 ? '完美三星，爽感拉满！' : (s === 2 ? '表现很棒，再冲三星！' : '顺利过关，继续挑战！'),
      clearBreakdown: (base, m, bonus) => `${base} + 剩余${m}步×${STAGE_BONUS_PER_MOVE} = ${base + bonus}`,
      failTitle: '差一点点！',
      failOverflowTitle: '瓶子满啦！',
      failSubMoves: '步数用尽，未达到过关目标',
      failSubOverflow: '果冻越过警戒线了',
      failGap: (gap) => `距 1★ 目标还差 ${gap} 分`,
      goTier: '最高果冻',
      goCombo: '最高连击',
      playAgain: '再来一局',
      nextStageBtn: (id) => `下一关（第 ${id} 关）`,
      retryStageBtn: '重试本关',
      replayBtn: '重玩',
      stagesBtn: '选关',
      switchEndlessBtn: '切换无尽',
      ranksBtn: '榜单',
      newBest: '新纪录！',
      plusShake: '+1 摇一摇！',
      shakeShout: '摇起来！',
      feverShout: '双倍狂热！',
      combo: (n) => `x${n} 连击！`,
      slam: '蓄力冲击！',
      boing: '高弹！',
      wildLowPop: '银虹合成！',
      wildHighPop: '金虹合成！',
      wildCapPopup: (maxTier) => `仅限 T1–T${maxTier + 1}`,
      clearBonus: (pts) => `+${pts}`,
      lbMeta: (combo, tierName, stars) => `${stars ? '★'.repeat(stars) + ' · ' : ''}x${combo} · ${tierName}`,
      badgeCharge: '⚡ 蓄力球 · 落地冲击波',
      badgeBouncy: '🫧 高弹球 · 超强回弹',
      badgeWildLow: '✦ 银虹万能 · 限T1–T6',
      badgeWildHigh: '👑 金虹万能 · 限T1–T8'
    }
  };

  function detectLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'zh' || saved === 'en') return saved;
    } catch {}
    return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  let lang = detectLang();

  function isWorldAvailable(id) {
    const entry = WORLD_MANIFEST_MAP.get(id);
    return Boolean(entry && entry.available && WORLD_REGISTRY.has(id) || (entry && entry.available && entry.jsPath));
  }

  function resolveInitialWorldId() {
    const domW = document.documentElement.dataset.world;
    if (domW && isWorldAvailable(domW) && WORLD_REGISTRY.has(domW)) return domW;
    if (WORLD_REGISTRY.has('dark')) return 'dark';
    const first = WORLD_REGISTRY.keys().next();
    return first.done ? 'dark' : first.value;
  }

  let activeWorldId = resolveInitialWorldId();
  function getActiveWorld() {
    return WORLD_REGISTRY.get(activeWorldId) || WORLD_REGISTRY.get('dark') || Array.from(WORLD_REGISTRY.values())[0];
  }

  function tr() {
    const base = I18N[lang];
    const override = getActiveWorld()?.ui?.[lang];
    return override ? { ...base, ...override } : base;
  }

  // Immutable physics & scoring table (independent from World Skin for fair leaderboards)
  const TIERS_PHYS = Object.freeze([
    Object.freeze({ r: 15,  pts: 2 }),
    Object.freeze({ r: 21,  pts: 6 }),
    Object.freeze({ r: 28,  pts: 14 }),
    Object.freeze({ r: 35,  pts: 28 }),
    Object.freeze({ r: 43,  pts: 52 }),
    Object.freeze({ r: 52,  pts: 90 }),
    Object.freeze({ r: 62,  pts: 150 }),
    Object.freeze({ r: 73,  pts: 240 }),
    Object.freeze({ r: 84,  pts: 380 }),
    Object.freeze({ r: 96,  pts: 600 }),
    Object.freeze({ r: 110, pts: 1000, prismatic: true })
  ]);
  const DARK_AURA_SCALE = Object.freeze([1.12, 1.16, 1.20, 1.28, 1.28, 1.28, 1.28, 1.36, 1.36, 1.36, 1.36]);
  const FULL_DISCOVERY_MASK = (1 << TIERS_PHYS.length) - 1;

  function hexToRgb(hex) {
    const clean = String(hex || '#ffffff').replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0
    ];
  }

  function rgbToHex(r, g, b) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return `#${c(r)}${c(g)}${c(b)}`;
  }

  function mixHex(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    return rgbToHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  }

  function hexToRgba(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function makePalette(mid, darkMode = true) {
    return {
      hi: mixHex(mid, '#ffffff', darkMode ? 0.62 : 0.45),
      mid,
      lo: mixHex(mid, '#140c24', darkMode ? 0.46 : 0.34)
    };
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
      else if (max === gn) h = ((bn - rn) / d + 2) * 60;
      else h = ((rn - gn) / d + 4) * 60;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  function relLuminance(hex) {
    const vals = hexToRgb(hex).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * vals[0] + 0.7152 * vals[1] + 0.0722 * vals[2];
  }

  function contrastRatio(h1, h2) {
    const l1 = relLuminance(h1);
    const l2 = relLuminance(h2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function hueDist(h1, h2) {
    const d = Math.abs(h1 - h2) % 360;
    return d > 180 ? 360 - d : d;
  }

  const tierSpecCache = new Array(TIERS_PHYS.length);
  let tierSpecCacheKey = '';

  function rebuildTierSpecCache(force = false) {
    const world = getActiveWorld();
    if (!world || !Array.isArray(world.tiers)) return;
    if (!force && tierSpecCacheKey === world.id) return;
    for (let i = 0; i < TIERS_PHYS.length; i++) {
      const phys = TIERS_PHYS[i];
      const td = world.tiers[i];
      tierSpecCache[i] = {
        tier: i,
        r: phys.r,
        pts: phys.pts,
        prismatic: Boolean(phys.prismatic),
        auraScale: DARK_AURA_SCALE[i],
        name: td.name,
        hi: td.palette.hi,
        mid: td.palette.mid,
        lo: td.palette.lo,
        activeHi: td.palette.hi,
        activeMid: td.palette.mid,
        activeLo: td.palette.lo,
        glow: td.glow,
        cheek: td.cheek,
        silhouette: td.silhouette,
        badge: td.badge || '',
        face: td.face
      };
    }
    tierSpecCacheKey = world.id;
  }

  rebuildTierSpecCache(true);

  function getTierSpec(i) {
    if (!tierSpecCache[i]) rebuildTierSpecCache(true);
    return tierSpecCache[Math.max(0, Math.min(TIERS_PHYS.length - 1, i | 0))];
  }

  const tierName = (i) => {
    const s = getTierSpec(i);
    return s.name[lang] || s.name.en;
  };

  const formatSupernova = (pts) => {
    const w = getActiveWorld();
    const label = (w?.supernova && (w.supernova[lang] || w.supernova.en)) || 'SUPERNOVA!';
    return `${label} +${pts}`;
  };

  function validateWorld(world) {
    const res = {
      id: world?.id || 'unknown',
      ok: true,
      silhouettesOk: true,
      minContrast: 999,
      minAdjDH: 999,
      minAdjDL: 999,
      minT04DH: 999,
      failures: []
    };
    if (!world || !Array.isArray(world.tiers) || world.tiers.length !== TIERS_PHYS.length) {
      res.ok = false;
      res.failures.push('tiers length !== 11');
      return res;
    }
    const bg = world.jarBgHex || '#0f1024';
    const minC = Number(world.minContrast) || 3.0;
    const mids = world.tiers.map((t) => t.palette.mid);
    const hsls = mids.map((m) => rgbToHsl(...hexToRgb(m)));

    for (let i = 0; i < world.tiers.length; i++) {
      const c = contrastRatio(mids[i], bg);
      if (c < res.minContrast) res.minContrast = c;
      if (c < minC) res.failures.push(`T${i} contrast ${c.toFixed(2)} < ${minC}`);
      if (i < world.tiers.length - 1) {
        if (world.tiers[i].silhouette.type === world.tiers[i + 1].silhouette.type) {
          res.silhouettesOk = false;
          res.failures.push(`T${i}-T${i + 1} duplicate silhouette ${world.tiers[i].silhouette.type}`);
        }
        const dh = hueDist(hsls[i].h, hsls[i + 1].h);
        const dl = Math.abs(hsls[i].l - hsls[i + 1].l);
        if (dh < res.minAdjDH) res.minAdjDH = dh;
        if (dl < res.minAdjDL) res.minAdjDL = dl;
        if (world.slime03MinDH && i < 3 && dh < world.slime03MinDH) {
          res.failures.push(`T${i}-T${i + 1} dH=${dh.toFixed(1)} < ${world.slime03MinDH}`);
        }
        if (dh < 35 && dl < 18) {
          res.failures.push(`T${i}-T${i + 1} dH=${dh.toFixed(1)} dL=${dl.toFixed(1)}`);
        }
      }
    }
    for (let i = 0; i <= 4; i++) {
      for (let j = i + 1; j <= 4; j++) {
        const dh = hueDist(hsls[i].h, hsls[j].h);
        const dl = Math.abs(hsls[i].l - hsls[j].l);
        if (dh < res.minT04DH) res.minT04DH = dh;
        if (dh < 28 && dl < 16) res.failures.push(`T04 T${i}-T${j} dH=${dh.toFixed(1)} dL=${dl.toFixed(1)}`);
      }
    }
    res.minContrast = Number(res.minContrast.toFixed(2));
    res.minAdjDH = Number(res.minAdjDH.toFixed(1));
    res.minAdjDL = Number(res.minAdjDL.toFixed(1));
    res.minT04DH = Number(res.minT04DH.toFixed(1));
    res.ok = res.failures.length === 0;
    return res;
  }

  function validateAllWorlds() {
    const worlds = [];
    let allOk = true;
    for (const entry of WORLD_MANIFEST) {
      if (!entry.available) continue;
      const w = WORLD_REGISTRY.get(entry.id);
      if (!w) {
        worlds.push({ id: entry.id, ok: false, failures: ['world plugin not registered'] });
        allOk = false;
        continue;
      }
      const r = validateWorld(w);
      if (!r.ok) allOk = false;
      worlds.push(r);
    }
    return { ok: allOk, worlds };
  }

  // Pentatonic C-major scale across 3 octaves (Hz)
  const PENTATONIC = [
    261.63, 293.66, 329.63, 392.00, 440.00,
    523.25, 587.33, 659.25, 783.99, 880.00,
    1046.50, 1174.66, 1318.51, 1567.98, 1760.00
  ];

  // DOM references
  const appRootEl = document.getElementById('appRoot');
  const worldBtn = document.getElementById('worldBtn');
  const worldBtnLabelEl = document.getElementById('worldBtnLabel');
  const instrumentEl = document.getElementById('instrument');
  const comboLayerEl = document.getElementById('comboLayer');
  const jarFireCanvas = document.getElementById('jarFire');
  const scorePanelEl = document.getElementById('scorePanel');
  const scoreFireCanvas = document.getElementById('scoreFire');
  const scoreComboEl = document.getElementById('scoreCombo');
  const footIconFlaskEl = document.getElementById('footIconFlask');
  const footIconAnkhEl = document.getElementById('footIconAnkh');
  const worldFootLabelEl = document.getElementById('worldFootLabel');
  const worldFootBestEl = document.getElementById('worldFootBest');
  const stageChipBtn = document.getElementById('stageChipBtn');
  const modeStageBtn = document.getElementById('modeStageBtn');
  const modeEndlessBtn = document.getElementById('modeEndlessBtn');
  const lbBtn = document.getElementById('lbBtn');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const nextCanvas = document.getElementById('nextCanvas');
  const nextCtx = nextCanvas.getContext('2d');
  const appTitleEl = document.getElementById('appTitle');
  const scoreLabelEl = document.getElementById('scoreLabel');
  const bestLabelEl = document.getElementById('bestLabel');
  const goalCellBtn = document.getElementById('goalCellBtn');
  const goalLabelEl = document.getElementById('goalLabel');
  const goalStarsEl = document.getElementById('goalStars');
  const goalStarSpans = Array.from(goalStarsEl.querySelectorAll('span'));
  const goalValEl = document.getElementById('goalVal');
  const goalBarFillEl = document.getElementById('goalBarFill');
  const movesCellEl = document.getElementById('movesCell');
  const movesLabelEl = document.getElementById('movesLabel');
  const movesValEl = document.getElementById('movesVal');
  const nextLabelEl = document.getElementById('nextLabel');
  const nextBoxEl = document.getElementById('nextBox');
  const langBtn = document.getElementById('langBtn');
  const scoreEl = document.getElementById('scoreVal');
  const bestEl = document.getElementById('bestVal');
  const feverTrackEl = document.getElementById('feverTrack');
  const feverFillEl = document.getElementById('feverFill');
  const feverBadgeEl = document.getElementById('feverBadge');
  const luckyWrapEl = document.getElementById('luckyWrap');
  const luckyTrackEl = document.getElementById('luckyTrack');
  const luckyFillEl = document.getElementById('luckyFill');
  const luckyBadgeEl = document.getElementById('luckyBadge');
  const specialPillEl = document.getElementById('specialPill');
  const evoStripEl = document.getElementById('evoStrip');
  const shakeBtn = document.getElementById('shakeBtn');
  const shakeLabelEl = document.getElementById('shakeLabel');
  const shakeCountEl = document.getElementById('shakeCount');
  const soundBtn = document.getElementById('soundBtn');
  const soundIconOn = document.getElementById('soundIconOn');
  const soundIconOff = document.getElementById('soundIconOff');
  const restartBtn = document.getElementById('restartBtn');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const resultModalEl = document.getElementById('resultModal');
  const goTitleEl = document.getElementById('goTitle');
  const resStarsEl = document.getElementById('resStars');
  const resStarSpans = Array.from(resStarsEl.querySelectorAll('.res-star'));
  const goSub = document.getElementById('goSub');
  const resBreakdownEl = document.getElementById('resBreakdown');
  const failProgressWrapEl = document.getElementById('failProgressWrap');
  const failGapTextEl = document.getElementById('failGapText');
  const failBarFillEl = document.getElementById('failBarFill');
  const failBarScoreEl = document.getElementById('failBarScore');
  const failBarGoalEl = document.getElementById('failBarGoal');
  const goScoreLabelEl = document.getElementById('goScoreLabel');
  const goBestLabelEl = document.getElementById('goBestLabel');
  const goTierLabelEl = document.getElementById('goTierLabel');
  const goComboLabelEl = document.getElementById('goComboLabel');
  const goScore = document.getElementById('goScore');
  const goBest = document.getElementById('goBest');
  const goTierDot = document.getElementById('goTierDot');
  const goTierName = document.getElementById('goTierName');
  const goCombo = document.getElementById('goCombo');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const resReplayBtn = document.getElementById('resReplayBtn');
  const resStagesBtn = document.getElementById('resStagesBtn');
  const resEndlessBtn = document.getElementById('resEndlessBtn');
  const resLbBtn = document.getElementById('resLbBtn');
  const stageSelectOverlay = document.getElementById('stageSelectOverlay');
  const stageSelectTitleEl = document.getElementById('stageSelectTitle');
  const stageSelectCloseBtn = document.getElementById('stageSelectCloseBtn');
  const stageGridEl = document.getElementById('stageGrid');
  const stageTotalStarsEl = document.getElementById('stageTotalStars');
  const stageUnlockedLabelEl = document.getElementById('stageUnlockedLabel');
  const leaderboardOverlay = document.getElementById('leaderboardOverlay');
  const lbTitleEl = document.getElementById('lbTitle');
  const lbCloseBtn = document.getElementById('lbCloseBtn');
  const lbGlobalBannerEl = document.getElementById('lbGlobalBanner');
  const lbTabEndlessEl = document.getElementById('lbTabEndless');
  const lbTabStageEl = document.getElementById('lbTabStage');
  const lbListEl = document.getElementById('lbList');
  const confirmOverlay = document.getElementById('confirmOverlay');
  const confirmTitleEl = document.getElementById('confirmTitle');
  const confirmBodyEl = document.getElementById('confirmBody');
  const confirmCancelBtn = document.getElementById('confirmCancelBtn');
  const confirmOkBtn = document.getElementById('confirmOkBtn');
  const worldOverlay = document.getElementById('worldOverlay');
  const worldModalTitleEl = document.getElementById('worldModalTitle');
  const worldModalSubEl = document.getElementById('worldModalSub');
  const worldCloseBtn = document.getElementById('worldCloseBtn');
  const worldGridEl = document.getElementById('worldGrid');
  const hintLineEl = document.getElementById('hintLine');

  const ALL_OVERLAYS = [gameOverOverlay, stageSelectOverlay, leaderboardOverlay, confirmOverlay, worldOverlay];
  const OVERLAY_BG_NODES = [
    ...Array.from(appRootEl.children).filter((el) => el !== instrumentEl),
    specialPillEl,
    canvas
  ];
  let overlayOpenerEl = null;

  // Crisp DPR & CSS-synced canvas setup
  const NEXT_SIZE = 28;
  const MAX_CANVAS_DPR = 3;
  let lastCanvasW = 0;
  let lastCanvasH = 0;
  let lastNextW = 0;
  let lastNextH = 0;
  let lastRawDpr = 0;
  let canvasMetricsDirty = true;
  let dprMediaQuery = null;

  function getEffectiveDpr() {
    const raw = Number(window.devicePixelRatio);
    return Math.max(1, Math.min(Number.isFinite(raw) && raw > 0 ? raw : 1, MAX_CANVAS_DPR));
  }

  function applyMainTransform() {
    const sx = (canvas.width || W) / W;
    const sy = (canvas.height || H) / H;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
  }

  function applyNextTransform() {
    const sx = (nextCanvas.width || NEXT_SIZE) / NEXT_SIZE;
    const sy = (nextCanvas.height || NEXT_SIZE) / NEXT_SIZE;
    nextCtx.setTransform(sx, 0, 0, sy, 0, 0);
  }

  function ensureNextCanvasBackingStore() {
    const dpr = getEffectiveDpr();
    const nRect = nextCanvas.getBoundingClientRect();
    const hasRect = nRect.width > 1 && nRect.height > 1;
    const nCssW = hasRect ? nRect.width : (nextCanvas.clientWidth > 1 ? nextCanvas.clientWidth : NEXT_SIZE);
    const nCssH = hasRect ? nRect.height : (nextCanvas.clientHeight > 1 ? nextCanvas.clientHeight : nCssW);
    const targetNW = Math.max(1, Math.round(nCssW * dpr));
    const targetNH = Math.max(1, Math.round(nCssH * dpr));
    let changed = false;
    if (nextCanvas.width !== targetNW || nextCanvas.height !== targetNH) {
      nextCanvas.width = targetNW;
      nextCanvas.height = targetNH;
      changed = true;
    }
    lastNextW = nextCanvas.width;
    lastNextH = nextCanvas.height;
    return { changed, hasRect };
  }

  function syncCanvasMetrics(force = false) {
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = getEffectiveDpr();
    if (
      !force && !canvasMetricsDirty && rawDpr === lastRawDpr &&
      canvas.width === lastCanvasW && canvas.height === lastCanvasH &&
      nextCanvas.width === lastNextW && nextCanvas.height === lastNextH &&
      lastCanvasW > 0 && lastNextW > 0
    ) {
      return false;
    }
    lastRawDpr = rawDpr;
    const rect = canvas.getBoundingClientRect();
    const hasMainRect = rect.width > 1 && rect.height > 1;
    const cssW = hasMainRect ? rect.width : (canvas.clientWidth > 1 ? canvas.clientWidth : W);
    const cssH = hasMainRect ? rect.height : (canvas.clientHeight > 1 ? canvas.clientHeight : (cssW * H) / W);
    const targetW = Math.max(1, Math.round(cssW * dpr));
    const targetH = Math.max(1, Math.round(cssH * dpr));

    let mainChanged = false;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      mainChanged = true;
    }
    lastCanvasW = canvas.width;
    lastCanvasH = canvas.height;
    applyMainTransform();

    const nextRes = ensureNextCanvasBackingStore();
    applyNextTransform();
    canvasMetricsDirty = !(hasMainRect && nextRes.hasRect);

    if (nextRes.changed || force) drawNextPreview();
    return mainChanged || nextRes.changed;
  }

  function setupCanvas() {
    canvasMetricsDirty = true;
    syncCanvasMetrics(true);
  }

  function handleCanvasViewportEvent() {
    canvasMetricsDirty = true;
    syncCanvasMetrics(true);
  }

  function onDprMediaChange() {
    canvasMetricsDirty = true;
    syncCanvasMetrics(true);
    watchDprChange();
  }

  function watchDprChange() {
    if (!window.matchMedia) return;
    if (dprMediaQuery) {
      if (dprMediaQuery.removeEventListener) dprMediaQuery.removeEventListener('change', onDprMediaChange);
      else if (dprMediaQuery.removeListener) dprMediaQuery.removeListener(onDprMediaChange);
    }
    dprMediaQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    if (dprMediaQuery.addEventListener) dprMediaQuery.addEventListener('change', onDprMediaChange);
    else if (dprMediaQuery.addListener) dprMediaQuery.addListener(onDprMediaChange);
  }

  const evoDots = TIERS_PHYS.map(() => {
    const dot = document.createElement('span');
    dot.className = 'evo-dot';
    evoStripEl.appendChild(dot);
    return dot;
  });

  function updateEvoStrip() {
    evoDots.forEach((dot, i) => {
      const s = getTierSpec(i);
      if (s.prismatic) {
        dot.style.background = 'conic-gradient(#ff6bb5, #ffd166, #4ef2c9, #69a7ff, #c084fc, #ff6bb5)';
        dot.style.color = '#a8e6ff';
      } else {
        dot.style.background = `radial-gradient(circle at 32% 30%, ${s.activeHi}, ${s.activeMid} 55%, ${s.activeLo})`;
        dot.style.color = s.activeMid;
      }
      dot.classList.toggle('unlocked', i <= maxTier);
      dot.classList.toggle('max', i === maxTier);
      dot.title = `T${i + 1}: ${tierName(i)} (+${s.pts})`;
    });
  }

  const coarseMQ = window.matchMedia?.('(pointer: coarse)');
  const hoverNoneMQ = window.matchMedia?.('(hover: none)');

  function isTouchPrimaryDevice() {
    const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
    if (coarseMQ && coarseMQ.matches) return true;
    if (hasTouch && ((hoverNoneMQ && hoverNoneMQ.matches) || window.innerWidth <= 600)) return true;
    return false;
  }

  let inputMode = isTouchPrimaryDevice() ? 'touch' : 'mouse';
  document.documentElement.dataset.inputMode = inputMode;
  let lastTouchTime = -Infinity;
  let lastKeyTime = -Infinity;
  let hintKbdNodes = [];
  const pulseTimers = new WeakMap();

  function haptic(ms) {
    if (inputMode !== 'touch') return;
    try { navigator.vibrate?.(ms); } catch {}
  }

  function pulseButton(el) {
    if (!el) return;
    el.classList.remove('key-pulse');
    void el.offsetWidth;
    el.classList.add('key-pulse');
    const prev = pulseTimers.get(el);
    if (prev) clearTimeout(prev);
    const tid = setTimeout(() => {
      el.classList.remove('key-pulse');
      pulseTimers.delete(el);
    }, 170);
    pulseTimers.set(el, tid);
  }

  function applyButtonTitles() {
    const t = tr();
    const isTouch = inputMode === 'touch';
    langBtn.title = isTouch ? t.langTitleTouch : t.langTitle;
    soundBtn.title = isTouch ? t.soundTitleTouch : t.soundTitle;
    restartBtn.title = isTouch ? t.restartTitleTouch : t.restartTitle;
    shakeBtn.title = isTouch ? t.shakeTitleTouch : t.shakeTitle;
    worldBtn.title = isTouch ? t.worldBtnTitleTouch : t.worldBtnTitle;
  }

  function updateWorldChromeUI() {
    const t = tr();
    const foot = getActiveWorld()?.foot;
    worldBtnLabelEl.textContent = t.worldBtnLabel;
    worldBtn.setAttribute('aria-label', t.worldBtnTitleTouch);
    const icon = foot?.icon || 'none';
    footIconFlaskEl.style.display = icon === 'flask' ? '' : 'none';
    footIconAnkhEl.style.display = icon === 'ankh' ? '' : 'none';
    worldFootLabelEl.textContent = (foot?.label && (foot.label[lang] || foot.label.en)) || '';
    applyButtonTitles();
    updateWorldFoot(true);
  }

  function createKbd(label, group) {
    const el = document.createElement('kbd');
    el.className = 'hint-kbd';
    el.textContent = label;
    if (group) hintKbdNodes.push([el, group]);
    return el;
  }

  function createHintItem(keySpecs, label) {
    const item = document.createElement('span');
    item.className = 'hint-item';
    const keysWrap = document.createElement('span');
    keysWrap.className = 'hint-keys';
    keySpecs.forEach((spec) => {
      if (spec === '/') {
        const sep = document.createElement('span');
        sep.className = 'hint-sep';
        sep.textContent = '/';
        keysWrap.appendChild(sep);
      } else {
        keysWrap.appendChild(createKbd(spec.text, spec.group));
      }
    });
    item.appendChild(keysWrap);
    const txt = document.createElement('span');
    txt.textContent = label;
    item.appendChild(txt);
    return item;
  }

  function renderHintBar() {
    const t = tr();
    hintKbdNodes = [];
    hintLineEl.textContent = '';

    if (inputMode === 'touch') {
      const row = document.createElement('div');
      row.className = 'hint-row';
      t.touchHints.forEach((label) => {
        const chip = document.createElement('span');
        chip.className = 'hint-chip';
        chip.textContent = label;
        row.appendChild(chip);
      });
      hintLineEl.appendChild(row);
      return;
    }

    if (inputMode === 'mouse') {
      const row1 = document.createElement('div');
      row1.className = 'hint-row';
      row1.textContent = t.mouseHint;
      hintLineEl.appendChild(row1);
      const row2 = document.createElement('div');
      row2.className = 'hint-row secondary';
      row2.appendChild(createHintItem([{ text: '←', group: 'left' }, { text: '→', group: 'right' }, '/', { text: 'A', group: 'left' }, { text: 'D', group: 'right' }], t.kMove));
      row2.appendChild(createHintItem([{ text: 'Space', group: 'drop' }, '/', { text: '↓', group: 'drop' }], t.kDrop));
      row2.appendChild(createHintItem([{ text: 'S', group: null }], t.kShake));
      row2.appendChild(createHintItem([{ text: 'T', group: null }], t.kWorld));
      row2.appendChild(createHintItem([{ text: 'L', group: null }], t.kLang));
      row2.appendChild(createHintItem([{ text: 'M', group: null }], t.kMute));
      row2.appendChild(createHintItem([{ text: 'R', group: null }], t.kRestart));
      hintLineEl.appendChild(row2);
    } else {
      const row1 = document.createElement('div');
      row1.className = 'hint-row';
      row1.appendChild(createHintItem([{ text: '←', group: 'left' }, { text: '→', group: 'right' }, '/', { text: 'A', group: 'left' }, { text: 'D', group: 'right' }], t.kMove));
      row1.appendChild(createHintItem([{ text: 'Shift', group: 'fine' }], t.kFine));
      row1.appendChild(createHintItem([{ text: 'Space', group: 'drop' }, '/', { text: '↓', group: 'drop' }], t.kDropHold));
      row1.appendChild(createHintItem([{ text: 'Esc', group: null }], t.kCancel));
      hintLineEl.appendChild(row1);
      const row2 = document.createElement('div');
      row2.className = 'hint-row secondary';
      row2.appendChild(createHintItem([{ text: 'S', group: null }], t.kShake));
      row2.appendChild(createHintItem([{ text: 'T', group: null }], t.kWorld));
      row2.appendChild(createHintItem([{ text: 'L', group: null }], t.kLang));
      row2.appendChild(createHintItem([{ text: 'M', group: null }], t.kMute));
      row2.appendChild(createHintItem([{ text: 'R', group: null }], t.kRestart));
      hintLineEl.appendChild(row2);
    }
    updateHintKeyHighlights();
  }

  function updateHintKeyHighlights() {
    for (const [el, group] of hintKbdNodes) {
      let active = false;
      if (group === 'left') active = keys.left;
      else if (group === 'right') active = keys.right;
      else if (group === 'fine') active = keys.fine;
      else if (group === 'drop') active = keyDropHeld;
      el.classList.toggle('active', active);
    }
  }

  function setInputMode(nextMode) {
    if (nextMode === inputMode) return;
    inputMode = nextMode;
    document.documentElement.dataset.inputMode = inputMode;
    applyButtonTitles();
    renderHintBar();
  }

  function handlePointerMQChange() {
    setInputMode(isTouchPrimaryDevice() ? 'touch' : 'mouse');
  }
  coarseMQ?.addEventListener?.('change', handlePointerMQChange);
  hoverNoneMQ?.addEventListener?.('change', handlePointerMQChange);

  function applyLanguage() {
    const t = tr();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.docTitle;
    appTitleEl.textContent = t.title;
    modeStageBtn.textContent = t.modeStage;
    modeEndlessBtn.textContent = t.modeEndless;
    scoreLabelEl.textContent = t.score;
    bestLabelEl.textContent = t.best;
    goalLabelEl.textContent = t.goal;
    movesLabelEl.textContent = t.moves;
    nextLabelEl.textContent = t.next;
    nextBoxEl.title = t.nextTitle;
    worldModalTitleEl.textContent = t.worldModalTitle;
    worldModalSubEl.textContent = t.worldModalSub;
    lbBtn.title = t.lbBtnTitle;
    lbTitleEl.textContent = t.lbTitle;
    lbGlobalBannerEl.textContent = `🌐 ${t.lbGlobal}`;
    lbTabEndlessEl.textContent = t.lbTabEndless;
    lbTabStageEl.textContent = t.lbTabStage(currentStageId);
    stageSelectTitleEl.textContent = t.stageSelectTitle;
    stageChipBtn.title = t.stageSelectTitle;
    goalCellBtn.title = t.stageSelectTitle;
    confirmTitleEl.textContent = t.confirmTitle;
    confirmBodyEl.textContent = t.confirmBody;
    confirmCancelBtn.textContent = t.confirmCancel;
    confirmOkBtn.textContent = t.confirmOk;
    langBtn.textContent = t.langBtn;
    luckyWrapEl.title = t.luckyTitle;
    shakeLabelEl.textContent = t.shake;
    applyButtonTitles();
    renderHintBar();
    goScoreLabelEl.textContent = t.score;
    goBestLabelEl.textContent = t.best;
    goTierLabelEl.textContent = t.goTier;
    goComboLabelEl.textContent = t.goCombo;
    resReplayBtn.textContent = t.replayBtn;
    resStagesBtn.textContent = t.stagesBtn;
    resEndlessBtn.textContent = t.switchEndlessBtn;
    resLbBtn.textContent = t.ranksBtn;
    updateModeUI();
    updateWorldChromeUI();
    updateEvoStrip();
    updateFeverUI(true);
    updateLuckyUI(true);
    updateStageHUD(true);
    updateComboUI(false, true);
    updateWorldFoot(true);
    updateSpecialPill();
    if (runState === 'STAGE_CLEAR') {
      renderStageClearCopy();
    } else if (runState === 'STAGE_FAIL') {
      renderStageFailCopy();
    } else if (runState === 'GAME_OVER') {
      goTitleEl.textContent = t.goTitle;
      goSub.textContent = newBestShown ? t.goSubBest : t.goSubHighest(tierName(maxTier));
      playAgainBtn.textContent = t.playAgain;
    } else {
      goTitleEl.textContent = t.goTitle;
      playAgainBtn.textContent = t.playAgain;
    }
    if (stageSelectOverlay.classList.contains('show')) renderStageSelectGrid();
    if (leaderboardOverlay.classList.contains('show')) renderLeaderboard();
    if (worldOverlay.classList.contains('show')) renderWorldModal();
  }

  function toggleLanguage() {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    applyLanguage();
  }

  // Procedural Web Audio API engine (compressor + auto-gain + pluggable world scale/overtone/shake)
  const AudioEngine = {
    ctx: null,
    master: null,
    muted: false,
    lastBoingAt: 0,
    lastDizzyAt: 0,
    lastMergeAt: 0,
    lastWildRejectAt: 0,
    recentMergeCount: 0,
    noiseBuffer: null,
    overchargeNodes: null,
    shakeOutput: null,
    chargeNode: null,

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        if (this.ctx.createDynamicsCompressor) {
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -12;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.004;
          comp.release.value = 0.14;
          comp.connect(this.ctx.destination);
          this.master = comp;
        } else {
          this.master = this.ctx.destination;
        }
        const nLen = Math.floor(this.ctx.sampleRate * 0.25);
        this.noiseBuffer = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
        const nd = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    out() {
      return this.master || (this.ctx ? this.ctx.destination : null);
    },

    toggleMute() {
      this.muted = !this.muted;
      soundIconOn.style.display = this.muted ? 'none' : '';
      soundIconOff.style.display = this.muted ? '' : '';
      if (this.muted) {
        this.stopOverchargeHum();
        this.syncCharge(0);
        this.stopShake();
      } else {
        this.unlock();
      }
    },

    playDrop(tier) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const wa = getActiveWorld()?.audio;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const base = (wa?.dropBaseHz || 360) - tier * 24;
      osc.type = wa?.dropWave || 'sine';
      osc.frequency.setValueAtTime(base * 1.15, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.52, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(now);
      osc.stop(now + 0.12);
    },

    playBoing(speed, tier) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const ms = performance.now();
      if (ms - this.lastBoingAt < 55 || speed < 140) return;
      this.lastBoingAt = ms;
      const now = this.ctx.currentTime;
      const vol = Math.min(0.09, ((speed - 140) / 900) * 0.09);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const base = Math.max(95, 250 - tier * 14);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.035);
      osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(now);
      osc.stop(now + 0.10);
    },

    playMerge(tier, combo, isSupernova) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastMergeAt < 0.06) {
        this.recentMergeCount = Math.min(6, this.recentMergeCount + 1);
      } else {
        this.recentMergeCount = 0;
      }
      this.lastMergeAt = now;
      const level = 1 / (1 + this.recentMergeCount * 0.45);
      const dest = this.out();
      const wa = getActiveWorld()?.audio || {};

      const strike = (hz, peak, decay, type = 'sine', slideTo = 0, attack = 0.005) => {
        if (peak < 0.001) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(hz, now);
        if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, now + Math.min(decay, 0.024));
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak * level, now + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + decay + 0.01);
      };

      const trCfg = wa.transient;
      if (trCfg) {
        strike(trCfg.hz + tier * trCfg.tierStep, trCfg.gain, trCfg.decay, trCfg.type, trCfg.slideTo, trCfg.attack);
      } else {
        strike(2550 + tier * 65, 0.09, 0.026, 'triangle', 1180, 0.0015);
      }

      const safeCombo = Math.max(1, combo);
      const feverBoost = feverTimer > 0 ? 1.05 : 1;
      const detuneMul = wa.detuneMul || 1;
      let freq;
      let phase;
      if (wa.useScaleSteps && Array.isArray(wa.scaleFreqs) && wa.scaleFreqs.length >= 7) {
        const idx = (safeCombo - 1) % 7;
        phase = idx / 7;
        freq = wa.scaleFreqs[idx] * feverBoost * detuneMul;
      } else {
        phase = ((safeCombo - 1) % 12) / 12;
        freq = 293.66 * Math.pow(2, phase) * feverBoost * detuneMul;
      }
      const angle = safeCombo <= 12 ? Math.PI / 2 : phase * (Math.PI / 2);
      const low = Math.sin(angle);
      const high = Math.cos(angle);

      strike(freq, (wa.fundamentalGain || 0.15) * low, wa.fundamentalDecay || 0.34, wa.fundamentalWave || 'sine', 0, wa.fundamentalAttack || 0.005);
      strike(freq * 2, 0.145 * high + 0.042 * low, 0.30, wa.overtoneWave || 'triangle', 0, 0.005);
      strike(freq * 4, 0.032 * high * (wa.shimmerGain ?? 1), 0.22, 'sine', 0, 0.004);

      if (Array.isArray(wa.bronzePartials)) {
        for (const [ratio, peak, decay] of wa.bronzePartials) {
          strike(freq * ratio, peak * (0.55 + 0.45 * (tier / 10)), decay, 'sine', 0, 0.003);
        }
      }

      if (tier >= 3 || isSupernova) {
        const sub = this.ctx.createOscillator();
        const sGain = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(isSupernova ? 168 : 145, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + (isSupernova ? 0.50 : 0.24));
        sGain.gain.setValueAtTime(0.0005, now);
        sGain.gain.linearRampToValueAtTime((isSupernova ? 0.30 : 0.19) * level, now + 0.009);
        sGain.gain.exponentialRampToValueAtTime(0.0005, now + (isSupernova ? 0.54 : 0.28));
        sub.connect(sGain);
        sGain.connect(dest);
        sub.start(now);
        sub.stop(now + (isSupernova ? 0.56 : 0.30));
      }

      if ((tier >= 6 || isSupernova) && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(isSupernova ? 1400 : 1800, now);
        filt.frequency.exponentialRampToValueAtTime(460, now + (isSupernova ? 0.18 : 0.085));
        filt.Q.value = 0.85;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.0005, now);
        nGain.gain.linearRampToValueAtTime((isSupernova ? 0.18 : 0.10) * level, now + 0.004);
        nGain.gain.exponentialRampToValueAtTime(0.0005, now + (isSupernova ? 0.19 : 0.09));
        src.connect(filt);
        filt.connect(nGain);
        nGain.connect(dest);
        src.start(now);
        src.stop(now + (isSupernova ? 0.20 : 0.10));
      }

      if (isSupernova) {
        const chord = wa.chords?.supernova || [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
        chord.forEach((f, i) => {
          const a = this.ctx.createOscillator();
          const ag = this.ctx.createGain();
          const t0 = now + i * 0.048;
          a.type = wa.overtoneWave || 'triangle';
          a.frequency.setValueAtTime(f, t0);
          ag.gain.setValueAtTime(0.001, t0);
          ag.gain.linearRampToValueAtTime(0.11, t0 + 0.012);
          ag.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
          a.connect(ag);
          ag.connect(dest);
          a.start(t0);
          a.stop(t0 + 0.48);
        });
      }
    },

    playClearStep(idx) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const scale = getActiveWorld()?.audio?.scaleFreqs || PENTATONIC;
      const f = scale[Math.min(scale.length - 1, 5 + (idx % 10))];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.10, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(now);
      osc.stop(now + 0.15);
    },

    playStageClear(stars) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const wa = getActiveWorld()?.audio;
      const chord = stars >= 3
        ? (wa?.chords?.stageClear3 || [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98])
        : (wa?.chords?.stageClear || [523.25, 659.25, 783.99, 1046.5]);
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t0 = now + i * 0.06;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.13, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(t0);
        osc.stop(t0 + 0.48);
      });
    },

    playFever() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const notes = getActiveWorld()?.audio?.chords?.fever || [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t0 = now + i * 0.055;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.12, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.4);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(t0);
        osc.stop(t0 + 0.42);
      });
    },

    stopShake() {
      if (this.shakeOutput) {
        try { this.shakeOutput.disconnect(); } catch {}
        this.shakeOutput = null;
      }
    },

    playShake() {
      const ac = this.ctx;
      if (this.muted || !ac || ac.state === 'closed') return;
      this.stopShake();
      const now = ac.currentTime;
      const swing = SHAKE_DURATION - SHAKE_REBOUND;
      const out = this.shakeOutput = ac.createStereoPanner?.() ?? ac.createGain();
      out.connect(this.out());

      const customShake = getActiveWorld()?.audio?.playShake;
      if (typeof customShake === 'function') {
        customShake(ac, out, { now, swing, duration: SHAKE_DURATION, rebound: SHAKE_REBOUND });
        return;
      }

      const pop = (at, hz, endHz, volume, length) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, at);
        osc.frequency.exponentialRampToValueAtTime(endHz, at + length * 0.55);
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(volume, at + 0.003);
        if (endHz > hz) gain.gain.linearRampToValueAtTime(volume * 0.65, at + length * 0.46);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        osc.connect(gain).connect(out);
        osc.start(at);
        osc.stop(at + length);
      };
      pop(now, 1750, 530, 0.12, 0.055);
      pop(now, 470, 155, 0.21, 0.16);

      const noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * swing * 0.5), ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      out.pan?.setValueAtTime(0, now);
      for (const dir of [1, -1]) {
        const turn = now + swing * (0.5 - dir * 0.196);
        const start = turn - swing * 0.27;
        const end = turn + swing * 0.20;
        out.pan?.linearRampToValueAtTime(dir * 0.55, turn);
        const src = ac.createBufferSource();
        src.buffer = noise;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(420, start);
        filter.frequency.exponentialRampToValueAtTime(1700 - dir * 260, turn - 0.07);
        filter.frequency.exponentialRampToValueAtTime(510, end);
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.33, turn - 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, end);
        src.connect(filter).connect(gain).connect(out);
        src.start(start);
        src.stop(end);
        pop(turn, 610 - dir * 70, 190, 0.18, 0.17);
        pop(turn + 0.046, 830 - dir * 80, 320, 0.10, 0.12);
      }
      const settle = now + swing;
      out.pan?.linearRampToValueAtTime(0, settle);
      pop(settle, 390, 145, 0.2, SHAKE_REBOUND * 0.6);
      pop(settle + SHAKE_REBOUND * 0.26, 245, 810, 0.18, SHAKE_REBOUND * 0.74);
    },

    syncCharge(level) {
      if (this.muted || !level || level < 0.02 || level >= 0.99) {
        if (this.chargeNode) {
          const n = this.chargeNode;
          this.chargeNode = null;
          try {
            if (this.ctx) {
              const now = this.ctx.currentTime;
              n.gain.gain.setTargetAtTime(0, now, 0.006);
              n.osc.stop(now + 0.035);
            } else {
              n.osc.stop();
            }
          } catch {}
        }
        return;
      }
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (!this.chargeNode) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 165;
        gain.gain.value = 0;
        osc.connect(gain).connect(this.out());
        osc.start(now);
        this.chargeNode = { osc, gain };
      }
      this.chargeNode.osc.frequency.setTargetAtTime(165 * Math.pow(4, level), now, 0.018);
      this.chargeNode.gain.gain.setTargetAtTime(0.016 + 0.042 * level, now, 0.015);
    },

    playGameOver() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      [392.0, 329.63, 261.63, 196.0].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t0 = now + i * 0.12;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0);
        osc.frequency.exponentialRampToValueAtTime(f * 0.86, t0 + 0.25);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.13, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(t0);
        osc.stop(t0 + 0.3);
      });
    },

    playSlam(power = 0.8, isOver = false) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(isOver ? 195 : (160 + power * 70), now);
      sub.frequency.exponentialRampToValueAtTime(isOver ? 36 : 40, now + (isOver ? 0.32 : 0.22));
      sGain.gain.setValueAtTime(0.001, now);
      sGain.gain.linearRampToValueAtTime(isOver ? 0.30 : (0.18 + Math.min(1, power) * 0.14), now + 0.008);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + (isOver ? 0.36 : 0.26));
      sub.connect(sGain);
      sGain.connect(this.out());
      sub.start(now);
      sub.stop(now + (isOver ? 0.38 : 0.28));

      const snap = this.ctx.createOscillator();
      const nGain = this.ctx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(isOver ? 640 : 520, now);
      snap.frequency.exponentialRampToValueAtTime(isOver ? 95 : 110, now + (isOver ? 0.13 : 0.09));
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(isOver ? 0.16 : 0.11, now + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (isOver ? 0.14 : 0.1));
      snap.connect(nGain);
      nGain.connect(this.out());
      snap.start(now);
      snap.stop(now + (isOver ? 0.15 : 0.11));
    },

    playBouncyBoing(speed, chargeLeft) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const ms = performance.now();
      if (ms - this.lastBoingAt < 40 || speed < 90) return;
      this.lastBoingAt = ms;
      const now = this.ctx.currentTime;
      const pitchBoost = 1 + (MAX_BOUNCE_CHARGES - Math.max(0, chargeLeft)) * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 * pitchBoost, now);
      osc.frequency.exponentialRampToValueAtTime(540 * pitchBoost, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(300 * pitchBoost, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(Math.min(0.15, 0.06 + speed / 2600), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(this.out());
      osc.start(now);
      osc.stop(now + 0.16);
    },

    playLuckyPop() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const notes = getActiveWorld()?.audio?.chords?.fever || [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t0 = now + i * 0.045;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.13, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
    },

    playWildMerge(isHigh = false) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const notes = isHigh
        ? [587.33, 880, 1174.66, 1567.98, 2093.0]
        : [659.25, 880, 1174.66, 1567.98];
      const decay = isHigh ? 0.34 : 0.28;
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t0 = now + i * 0.032;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(isHigh ? 0.13 : 0.12, t0 + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + decay);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(t0);
        osc.stop(t0 + decay + 0.02);
      });
    },

    playWildReject() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const ms = performance.now();
      if (ms - this.lastWildRejectAt < 120) return;
      this.lastWildRejectAt = ms;
      const now = this.ctx.currentTime;
      const dest = this.out();
      const osc1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(560, now);
      osc1.frequency.exponentialRampToValueAtTime(380, now + 0.09);
      g1.gain.setValueAtTime(0.001, now);
      g1.gain.linearRampToValueAtTime(0.085, now + 0.006);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc1.connect(g1).connect(dest);
      osc1.start(now);
      osc1.stop(now + 0.10);
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(840, now);
      osc2.frequency.exponentialRampToValueAtTime(620, now + 0.07);
      g2.gain.setValueAtTime(0.001, now);
      g2.gain.linearRampToValueAtTime(0.045, now + 0.005);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc2.connect(g2).connect(dest);
      osc2.start(now);
      osc2.stop(now + 0.08);
    },

    playChargeReady() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      [880, 1318.51].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t0 = now + i * 0.05;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.08, t0 + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(t0);
        osc.stop(t0 + 0.16);
      });
    },

    playDizzy() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const ms = performance.now();
      if (ms - this.lastDizzyAt < 900) return;
      this.lastDizzyAt = ms;
      const now = this.ctx.currentTime;
      [1, 1.035].forEach((ratio, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(540 * ratio, now);
        osc.frequency.linearRampToValueAtTime(670 * ratio, now + 0.09);
        osc.frequency.linearRampToValueAtTime(470 * ratio, now + 0.21);
        osc.frequency.linearRampToValueAtTime(595 * ratio, now + 0.34);
        const peak = idx === 0 ? 0.048 : 0.024;
        gain.gain.setValueAtTime(0.0005, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.36);
        osc.connect(gain);
        gain.connect(this.out());
        osc.start(now);
        osc.stop(now + 0.38);
      });
    },

    updateOverchargeHum(progress) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') {
        this.stopOverchargeHum();
        return;
      }
      const p = Math.max(0, Math.min(1, progress));
      const now = this.ctx.currentTime;
      if (!this.overchargeNodes) {
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(108, now);
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(10, now);
        lfoGain.gain.setValueAtTime(8, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        filter.Q.value = 3.2;
        gain.gain.setValueAtTime(0.001, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.out());
        osc.start(now);
        lfo.start(now);
        this.overchargeNodes = { osc, lfo, lfoGain, filter, gain };
      }
      const n = this.overchargeNodes;
      n.osc.frequency.setTargetAtTime(108 + p * 127, now, 0.04);
      n.lfo.frequency.setTargetAtTime(10 + p * 12, now, 0.04);
      n.lfoGain.gain.setTargetAtTime(8 + p * 10, now, 0.04);
      n.filter.frequency.setTargetAtTime(420 + p * 540, now, 0.04);
      n.gain.gain.setTargetAtTime(0.035 + p * 0.05, now, 0.04);
    },

    stopOverchargeHum() {
      const n = this.overchargeNodes;
      if (!n) return;
      this.overchargeNodes = null;
      try {
        if (this.ctx) {
          const now = this.ctx.currentTime;
          n.gain.gain.cancelScheduledValues(now);
          n.gain.gain.setValueAtTime(Math.max(0.0001, n.gain.gain.value), now);
          n.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
          n.osc.stop(now + 0.05);
          n.lfo.stop(now + 0.05);
        } else {
          n.osc.stop();
          n.lfo.stop();
        }
      } catch {}
    }
  };

  // =====================================================================
  // ScoreStore / LeaderboardProvider & Profile Migration (v1 -> worldId)
  // =====================================================================
  function genId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function loadLegacyBest() {
    try {
      const v = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch {
      return 0;
    }
  }

  function saveLegacyBest(val) {
    try {
      localStorage.setItem(STORAGE_KEY, String(Math.max(0, Math.floor(val))));
    } catch {}
  }

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    const i = Math.floor(n);
    if (i < min) return min;
    if (i > max) return max;
    return i;
  }

  function sanitizeStageMap(rawStages) {
    const clean = {};
    let healed = false;
    if (!rawStages || typeof rawStages !== 'object' || Array.isArray(rawStages)) {
      return { clean, healed: rawStages !== undefined && rawStages !== null };
    }
    for (const [k, v] of Object.entries(rawStages)) {
      const id = clampInt(k, 1, 999, -1);
      if (id < 1 || String(id) !== k || !v || typeof v !== 'object' || Array.isArray(v)) {
        healed = true;
        continue;
      }
      const bestScore = clampInt(v.bestScore, 0, 999999999, 0);
      const stars = clampInt(v.stars, 0, 3, 0);
      const clears = clampInt(v.clears, 0, 999999, 0);
      if (bestScore !== v.bestScore || stars !== v.stars || clears !== v.clears) healed = true;
      clean[String(id)] = { bestScore, stars, clears };
    }
    return { clean, healed };
  }

  function sanitizeRunsList(rawRuns, fallbackPlayerId) {
    if (!Array.isArray(rawRuns)) return { clean: [], healed: rawRuns !== undefined && rawRuns !== null };
    const clean = [];
    let healed = false;
    for (const r of rawRuns) {
      if (!r || typeof r !== 'object' || Array.isArray(r)) {
        healed = true;
        continue;
      }
      const mode = r.mode === 'endless' ? 'endless' : (r.mode === 'stage' ? 'stage' : null);
      if (!mode) {
        healed = true;
        continue;
      }
      const score = clampInt(r.score, 0, 999999999, 0);
      const stageId = mode === 'stage' ? clampInt(r.stageId, 1, 999, 1) : null;
      if (score !== r.score || (mode === 'stage' && stageId !== r.stageId)) healed = true;
      clean.push({
        runId: typeof r.runId === 'string' && r.runId ? r.runId : genId('run'),
        playerId: typeof r.playerId === 'string' && r.playerId ? r.playerId : fallbackPlayerId,
        nickname: typeof r.nickname === 'string' ? r.nickname : '',
        mode,
        stageId,
        score,
        stars: clampInt(r.stars, 0, 3, 0),
        cleared: Boolean(r.cleared),
        maxTier: clampInt(r.maxTier, 0, TIERS_PHYS.length - 1, 0),
        maxCombo: clampInt(r.maxCombo, 1, 9999, 1),
        dropCount: clampInt(r.dropCount, 0, 999999, 0),
        durationMs: clampInt(r.durationMs, 0, 86400000, 0),
        mergeCount: clampInt(r.mergeCount, 0, 999999, 0),
        supernovaCount: clampInt(r.supernovaCount, 0, 99999, 0),
        clientVersion: typeof r.clientVersion === 'string' ? r.clientVersion : CLIENT_VERSION,
        endedAt: typeof r.endedAt === 'string' ? r.endedAt : new Date().toISOString(),
        legacy: Boolean(r.legacy)
      });
    }
    return { clean: pruneRunsBucket(clean), healed };
  }

  function createRunRecord(data) {
    const src = (data && typeof data === 'object') ? data : {};
    const mode = src.mode === 'endless' ? 'endless' : 'stage';
    return {
      runId: (typeof src.runId === 'string' && src.runId) ? src.runId : genId('run'),
      playerId: (typeof src.playerId === 'string' && src.playerId) ? src.playerId : profile.playerId,
      nickname: typeof src.nickname === 'string' ? src.nickname : (profile.nickname || ''),
      mode,
      stageId: mode === 'stage' ? clampInt(src.stageId, 1, 999, 1) : null,
      score: clampInt(Math.round(Number(src.score) || 0), 0, 999999999, 0),
      stars: clampInt(src.stars, 0, 3, 0),
      cleared: Boolean(src.cleared),
      maxTier: clampInt(src.maxTier, 0, TIERS_PHYS.length - 1, 0),
      maxCombo: clampInt(src.maxCombo, 1, 9999, 1),
      dropCount: clampInt(src.dropCount, 0, 999999, 0),
      durationMs: clampInt(Math.round(Number(src.durationMs) || 0), 0, 86400000, 0),
      mergeCount: clampInt(src.mergeCount, 0, 999999, 0),
      supernovaCount: clampInt(src.supernovaCount, 0, 99999, 0),
      clientVersion: typeof src.clientVersion === 'string' ? src.clientVersion : CLIENT_VERSION,
      endedAt: typeof src.endedAt === 'string' ? src.endedAt : new Date().toISOString()
    };
  }

  function sanitizeWorldState(parsed) {
    let healed = false;
    const isAvail = (id) => {
      const m = WORLD_MANIFEST_MAP.get(id);
      return Boolean(m && m.available);
    };
    let legacyWorldKey = null;
    let legacyThemeKey = null;
    try {
      legacyWorldKey = localStorage.getItem(WORLD_KEY);
      legacyThemeKey = localStorage.getItem(THEME_KEY);
    } catch {}

    let worldId = 'dark';
    if (parsed && typeof parsed.worldId === 'string') {
      if (isAvail(parsed.worldId)) worldId = parsed.worldId;
      else healed = true;
    } else if (legacyWorldKey && isAvail(legacyWorldKey)) {
      worldId = legacyWorldKey;
      healed = true;
    } else if (parsed && parsed.packId === 'nile_sanctum' && isAvail('nile')) {
      worldId = 'nile';
      healed = true;
    } else if ((parsed && parsed.theme === 'retro') || legacyThemeKey === 'retro') {
      if (isAvail('retro')) worldId = 'retro';
      healed = true;
    } else if (parsed && parsed.worldId !== undefined) {
      healed = true;
    }

    // Keep discoveredTiers 11-bit bitmask dictionary self-healing for legacy save compatibility
    const discoveredTiers = {};
    const rawDisc = (parsed && parsed.discoveredTiers && typeof parsed.discoveredTiers === 'object' && !Array.isArray(parsed.discoveredTiers))
      ? parsed.discoveredTiers
      : null;
    if (parsed && parsed.discoveredTiers !== undefined && !rawDisc) healed = true;
    if (rawDisc) {
      for (const [k, rawMask] of Object.entries(rawDisc)) {
        const isValidType = typeof rawMask === 'number' || (typeof rawMask === 'string' && rawMask.trim() !== '');
        const numMask = isValidType ? Number(rawMask) : NaN;
        if (Number.isFinite(numMask) && Number.isInteger(numMask) && numMask >= 0 && numMask <= FULL_DISCOVERY_MASK) {
          discoveredTiers[k] = numMask;
        } else {
          discoveredTiers[k] = 0;
          healed = true;
        }
      }
    }
    return { worldId, discoveredTiers, healed };
  }

  function loadOrMigrateProfile() {
    const legacyBest = clampInt(loadLegacyBest(), 0, 999999999, 0);
    let p = null;
    let dirty = false;
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.schemaVersion === 1 && typeof parsed.playerId === 'string' && parsed.playerId) {
          const unlockedStage = clampInt(parsed.unlockedStage, 1, 999, 1);
          const lastStageId = clampInt(parsed.lastStageId, 1, unlockedStage, 1);
          const endlessBest = clampInt(parsed.endlessBest, 0, 999999999, 0);
          const stageRes = sanitizeStageMap(parsed.stages);
          const runsRes = sanitizeRunsList(parsed.runs, parsed.playerId);
          const worldRes = sanitizeWorldState(parsed);
          if (
            unlockedStage !== parsed.unlockedStage ||
            lastStageId !== parsed.lastStageId ||
            endlessBest !== parsed.endlessBest ||
            stageRes.healed || runsRes.healed || worldRes.healed ||
            !Array.isArray(parsed.pendingSync)
          ) {
            dirty = true;
          }
          p = {
            schemaVersion: 1,
            playerId: parsed.playerId,
            nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
            unlockedStage,
            lastStageId,
            endlessBest,
            stages: stageRes.clean,
            runs: runsRes.clean,
            pendingSync: Array.isArray(parsed.pendingSync) ? parsed.pendingSync.filter((x) => x && typeof x === 'object') : [],
            worldId: worldRes.worldId,
            discoveredTiers: worldRes.discoveredTiers,
            migratedFromLegacy: Boolean(parsed.migratedFromLegacy),
            updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
          };
        } else {
          dirty = true;
        }
      }
    } catch {
      dirty = true;
    }

    if (!p) {
      const worldDefaults = sanitizeWorldState({});
      p = {
        schemaVersion: 1,
        playerId: genId('plr'),
        nickname: '',
        unlockedStage: 1,
        lastStageId: 1,
        endlessBest: legacyBest,
        stages: {},
        runs: [],
        pendingSync: [],
        worldId: worldDefaults.worldId,
        discoveredTiers: worldDefaults.discoveredTiers,
        migratedFromLegacy: legacyBest > 0,
        updatedAt: new Date().toISOString()
      };
      if (legacyBest > 0) {
        p.runs.push({
          runId: 'legacy_migrated_best',
          playerId: p.playerId,
          nickname: '',
          mode: 'endless',
          stageId: null,
          score: legacyBest,
          stars: 0,
          cleared: false,
          maxTier: 0,
          maxCombo: 1,
          dropCount: 0,
          durationMs: 0,
          mergeCount: 0,
          supernovaCount: 0,
          clientVersion: '1.0.0-legacy',
          endedAt: new Date().toISOString(),
          legacy: true
        });
      }
      dirty = true;
    } else if (legacyBest > p.endlessBest) {
      p.endlessBest = legacyBest;
      p.migratedFromLegacy = true;
      if (!p.runs.some((r) => r && r.mode === 'endless' && r.score === legacyBest)) {
        p.runs.push({
          runId: 'legacy_migrated_best',
          playerId: p.playerId,
          nickname: p.nickname,
          mode: 'endless',
          stageId: null,
          score: legacyBest,
          stars: 0,
          cleared: false,
          maxTier: 0,
          maxCombo: 1,
          dropCount: 0,
          durationMs: 0,
          mergeCount: 0,
          supernovaCount: 0,
          clientVersion: '1.0.0-legacy',
          endedAt: new Date().toISOString(),
          legacy: true
        });
      }
      dirty = true;
    }
    if (dirty) saveProfile(p);
    try {
      if (p && typeof p.worldId === 'string' && p.worldId && localStorage.getItem(WORLD_KEY) !== p.worldId) {
        localStorage.setItem(WORLD_KEY, p.worldId);
      }
    } catch {}
    return p;
  }

  function saveProfile(p = profile) {
    p.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
      if (p && typeof p.worldId === 'string' && p.worldId) {
        localStorage.setItem(WORLD_KEY, p.worldId);
      }
    } catch {}
  }

  function cloneJSON(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function pruneRunsBucket(runs) {
    const buckets = new Map();
    for (const r of runs) {
      if (!r || typeof r !== 'object' || Array.isArray(r)) continue;
      const key = r.mode === 'stage' ? `stage:${clampInt(r.stageId, 1, 999, 1)}` : 'endless';
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(r);
    }
    const kept = [];
    for (const arr of buckets.values()) {
      arr.sort((a, b) => ((Number(b.score) || 0) - (Number(a.score) || 0)) || String(b.endedAt).localeCompare(String(a.endedAt)));
      kept.push(...arr.slice(0, 10));
    }
    kept.sort((a, b) => ((Number(b.score) || 0) - (Number(a.score) || 0)) || String(b.endedAt).localeCompare(String(a.endedAt)));
    return kept.slice(0, 80);
  }

  const LocalLeaderboardProvider = {
    async submitRun(rawRecord) {
      const run = createRunRecord(rawRecord);
      let isNewBest = false;
      if (run.mode === 'endless') {
        if (run.score > profile.endlessBest) {
          profile.endlessBest = run.score;
          isNewBest = true;
          saveLegacyBest(profile.endlessBest);
        }
      } else {
        const key = String(run.stageId);
        const existing = profile.stages[key];
        const prev = (existing && typeof existing === 'object' && !Array.isArray(existing))
          ? {
              bestScore: clampInt(existing.bestScore, 0, 999999999, 0),
              stars: clampInt(existing.stars, 0, 3, 0),
              clears: clampInt(existing.clears, 0, 999999, 0)
            }
          : { bestScore: 0, stars: 0, clears: 0 };
        if (run.score > prev.bestScore) {
          prev.bestScore = run.score;
          isNewBest = true;
        }
        if (run.stars > prev.stars) prev.stars = run.stars;
        if (run.cleared) {
          prev.clears = prev.clears + 1;
          const nextUnlock = clampInt(run.stageId + 1, 1, 999, 1);
          if (nextUnlock > profile.unlockedStage) profile.unlockedStage = nextUnlock;
        }
        profile.stages[key] = prev;
        profile.lastStageId = Math.min(profile.unlockedStage, run.stageId);
      }

      if (run.score > 0 || run.cleared) {
        const safeRuns = Array.isArray(profile.runs) ? profile.runs.filter((r) => r && typeof r === 'object' && !Array.isArray(r)) : [];
        profile.runs = pruneRunsBucket([...safeRuns, run]);
      }
      saveProfile(profile);
      return {
        ok: true,
        isNewBest,
        unlockedStage: profile.unlockedStage,
        profile: cloneJSON(profile),
        run: cloneJSON(run)
      };
    },

    async getLeaderboard({ mode = 'endless', stageId = null, scope = 'local', limit = 5 } = {}) {
      const safeLimit = clampInt(limit, 1, 20, 5);
      if (scope === 'global') {
        return {
          scope: 'global',
          available: false,
          comingSoon: true,
          mode,
          stageId: mode === 'stage' ? clampInt(stageId, 1, 999, 1) : null,
          entries: [],
          message: 'coming_soon'
        };
      }
      const targetStage = mode === 'stage' ? clampInt(stageId, 1, 999, 1) : null;
      const safeRuns = Array.isArray(profile.runs) ? profile.runs.filter((r) => r && typeof r === 'object' && !Array.isArray(r)) : [];
      const entries = safeRuns
        .filter((r) => mode === 'endless' ? r.mode === 'endless' : (r.mode === 'stage' && clampInt(r.stageId, 1, 999, 1) === targetStage))
        .sort((a, b) => ((Number(b.score) || 0) - (Number(a.score) || 0)) || String(b.endedAt).localeCompare(String(a.endedAt)))
        .slice(0, safeLimit)
        .map((r, i) => ({ ...cloneJSON(r), rank: i + 1 }));
      const stEntry = mode === 'stage' ? profile.stages[String(targetStage)] : null;
      const personalBest = mode === 'endless'
        ? profile.endlessBest
        : ((stEntry && typeof stEntry === 'object') ? clampInt(stEntry.bestScore, 0, 999999999, 0) : 0);
      return {
        scope: 'local',
        available: true,
        comingSoon: false,
        mode,
        stageId: targetStage,
        entries,
        personalBest
      };
    },

    async getProfile() {
      return cloneJSON(profile);
    },

    async syncPending() {
      return {
        synced: 0,
        pending: profile.pendingSync.length,
        remoteConfigured: false
      };
    }
  };

  let activeProvider = LocalLeaderboardProvider;
  const ScoreStore = {
    setProvider(provider) {
      if (provider && typeof provider.submitRun === 'function' && typeof provider.getLeaderboard === 'function') {
        activeProvider = provider;
      }
    },
    submitRun: (record) => activeProvider.submitRun(record),
    getLeaderboard: (opts) => activeProvider.getLeaderboard(opts),
    getProfile: () => activeProvider.getProfile(),
    syncPending: () => activeProvider.syncPending()
  };

  // =====================================================================
  // Stage Definitions (L1-L10 curated sawtooth + L11+ procedural)
  // =====================================================================
  const STAGES_PRESET = [
    { id: 1,  movesLimit: 18, stars: [500, 750, 1050],    startKind: 'normal', preset: [0, 1, 1, 0] },
    { id: 2,  movesLimit: 20, stars: [850, 1200, 1600],   startKind: 'normal', preset: [1, 0, 2, 0, 1] },
    { id: 3,  movesLimit: 22, stars: [1250, 1750, 2300],  startKind: 'normal', preset: [0, 2, 1, 2, 1, 0] },
    { id: 4,  movesLimit: 24, stars: [1700, 2350, 3100],  startKind: 'normal', preset: [3, 1, 2, 3, 1, 2] },
    { id: 5,  movesLimit: 26, stars: [2300, 3150, 4100],  startKind: 'normal', preset: [2, 3, 1, 4, 1, 3, 2] },
    { id: 6,  movesLimit: 25, stars: [2650, 3550, 4600],  startKind: 'charge', preset: [1, 2, 3, 3, 2, 1] },
    { id: 7,  movesLimit: 28, stars: [3350, 4450, 5800],  startKind: 'normal', preset: [2, 4, 1, 3, 4, 2, 1] },
    { id: 8,  movesLimit: 30, stars: [4150, 5500, 7100],  startKind: 'normal', preset: [3, 2, 4, 1, 4, 2, 3, 1] },
    { id: 9,  movesLimit: 32, stars: [5050, 6650, 8550],  startKind: 'normal', preset: [2, 4, 3, 5, 3, 4, 2, 1] },
    { id: 10, movesLimit: 35, stars: [6200, 8200, 10500], startKind: 'charge', preset: [3, 4, 2, 5, 4, 5, 2, 4, 3] }
  ];

  function getStageConfig(stageId) {
    const id = Math.max(1, Math.floor(stageId || 1));
    if (id <= STAGES_PRESET.length) return STAGES_PRESET[id - 1];
    let seed = (id * 2654435761) >>> 0;
    const rng = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const offset = id - 10;
    const cycle = offset % 5;
    const tierWave = Math.floor(offset / 5);
    const movesLimit = Math.max(28, Math.min(36, 28 + cycle * 2 + (tierWave % 2 === 1 ? 0 : 1) - (cycle === 0 ? 1 : 0)));
    const sawMult = [0.94, 1.0, 1.05, 1.09, 1.16][cycle];
    const base1 = Math.round((6200 + offset * 760 + tierWave * 420) * sawMult / 50) * 50;
    const s2 = Math.round((base1 * 1.32) / 50) * 50;
    const s3 = Math.round((base1 * 1.68) / 50) * 50;
    const count = 6 + (offset % 3);
    const preset = [];
    for (let i = 0; i < count; i++) {
      preset.push(1 + Math.floor(rng() * 4) + (i % 4 === 2 && tierWave > 0 ? 1 : 0));
    }
    return { id, movesLimit, stars: [base1, s2, s3], startKind: cycle === 0 ? 'charge' : 'normal', preset };
  }

  function layoutPresetBalls(tiers) {
    const row1 = [];
    const row2 = [];
    let sumW = 0;
    const pad = 10;
    const maxW = W - pad * 2;
    const gap = 8;

    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      const d = TIERS_PHYS[t].r * 2;
      if (row1.length === 0 || sumW + gap + d <= maxW) {
        row1.push(t);
        sumW += (row1.length === 1 ? d : gap + d);
      } else {
        row2.push(t);
      }
    }

    const placed = [];
    const row1Total = row1.reduce((acc, t, idx) => acc + TIERS_PHYS[t].r * 2 + (idx > 0 ? gap : 0), 0);
    let cx = (W - row1Total) * 0.5;
    for (let i = 0; i < row1.length; i++) {
      const t = row1[i];
      const r = TIERS_PHYS[t].r;
      placed.push({ x: cx + r, y: H - r, tier: t, r });
      cx += r * 2 + gap;
    }

    if (row2.length > 0) {
      const span = Math.min(W - 88, Math.max(120, row2.length * 78));
      const startX = (W - span) * 0.5;
      for (let i = 0; i < row2.length; i++) {
        const t = row2[i];
        const r = TIERS_PHYS[t].r;
        const x = row2.length === 1 ? W * 0.5 : startX + (span * i) / (row2.length - 1);
        const clampedX = Math.max(r + 14, Math.min(W - r - 14, x));
        let topY = H - r;
        for (const p of placed) {
          const dx = Math.abs(clampedX - p.x);
          const minDist = r + p.r + 10;
          if (dx < minDist) {
            const candidateY = p.y - Math.sqrt(Math.max(0, minDist * minDist - dx * dx));
            if (candidateY < topY) topY = candidateY;
          }
        }
        placed.push({ x: clampedX, y: Math.max(DANGER_Y + r + 34, topY), tier: t, r });
      }
    }
    return placed;
  }

  // Game state
  const MAX_SPEED = 1180;
  let profile = loadOrMigrateProfile();
  activeWorldId = WORLD_REGISTRY.has(profile.worldId) ? profile.worldId : resolveInitialWorldId();
  document.documentElement.dataset.world = activeWorldId;
  document.querySelectorAll('link[data-world-css]').forEach((el) => {
    el.disabled = el.getAttribute('data-world-css') !== activeWorldId;
  });
  rebuildTierSpecCache(true);

  let gameMode = 'stage';
  let currentStageId = clampInt(profile.lastStageId, 1, profile.unlockedStage, 1);
  let currentStage = getStageConfig(currentStageId);
  let runState = 'PLAYING';
  let movesLimit = currentStage.movesLimit;
  let movesLeft = currentStage.movesLimit;
  let settleTimer = 0;
  let settleCalmTimer = 0;
  let clearWaitTimer = 0;
  let clearBaseScore = 0;
  let clearBonusMoves = 0;
  let clearBonusStepsLeft = 0;
  let clearBonusAcc = 0;
  let clearStepIdx = 0;
  let stageClearCommitted = false;
  let failReason = 'moves';
  let activeOverlay = null; // null | 'result' | 'stages' | 'lb' | 'confirm' | 'world'
  let pendingModeSwitch = null;
  let lbActiveTab = 'stage';
  let worldSwitchSeq = 0;
  let pendingWorldId = null;
  const inflightScripts = new Map();

  let bodies = [];
  let particles = [];
  let rings = [];
  let afterimages = [];
  let coreFlashes = [];
  let popups = [];
  let wallFlashes = [];
  let stars = [];
  let nextBodyId = 1;

  let score = 0;
  let displayScore = 0;
  let best = profile.endlessBest;
  let bestBeforeRun = profile.endlessBest;
  let lastLegacyBestSaveMs = -1200;
  let newBestShown = false;
  let maxTier = 0;
  let combo = 0;
  let comboTimer = 0;
  let prismTimer = 0;
  let maxCombo = 1;
  let feverMeter = 0;
  let feverTimer = 0;
  let luckyMeter = 0;
  let luckyPopTimer = 0;
  let dropCount = 0;
  let mergeCount = 0;
  let supernovaCount = 0;
  let runStartMs = performance.now();
  let shakeCharges = 1;
  let nextShakeAt = SHAKE_RECHARGE_STEP;

  let currentTier = 0;
  let currentKind = 'normal';
  let nextTier = 0;
  let nextKind = 'normal';
  let aimX = W / 2;
  let dropCooldown = 0;
  let spawnScale = 1;
  let hitstopTimer = 0;
  let slowMoTimer = 0;
  let screenFlashAlpha = 0;
  let screenFlashColor = '#ffffff';
  let screenFlashDecay = 7;
  let screenFlashRadial = false;
  let screenFlashX = W * 0.5;
  let screenFlashY = H * 0.5;
  let jarPulseTimer = 0;
  let trauma = 0;
  let jarTilt = 0;
  let jarTiltVel = 0;
  let shakeTimer = 0;
  let nextPreviewDrawTime = -1;
  let camDipY = 0;
  let camDipVel = 0;
  let sweetFlashTimer = 0;
  let overchargeWarnPlayed = false;
  let overchargeSparkTimer = 0;
  let dangerTimer = 0;
  let gameOver = false;
  let time = 0;
  let accumulator = 0;
  let lastFrameTime = performance.now();
  let pointerDragging = false;
  let activePointerId = null;
  let activePointerType = null;
  let pointerCanceled = false;
  let touchAnchorX = 0;
  let touchAnchorY = 0;
  let chargeAnchorX = 0;
  let holdActive = false;
  let holdTime = 0;
  let chargeLevel = 0;
  let chargeReadyPlayed = false;
  let chargeStartHapticDone = false;
  let bufferedDrop = null;
  let keys = { left: false, right: false, fine: false };
  let lastMoveDir = 0;
  let keyMoveHoldTime = 0;
  let keyDropHeld = false;

  // UI dirty-check cache (guarantees 0 redundant DOM writes per frame when idle)
  let uiDomWrites = 0;
  const uiCache = {
    score: '',
    best: '',
    feverScale: '',
    feverActive: null,
    feverText: '',
    luckyScale: '',
    luckyPop: null,
    luckyText: '',
    goalVal: '',
    goalScale: '',
    goalGold: null,
    goalStars: -1,
    movesText: '',
    movesClass: '',
    feverTitle: null,
    comboHot: null,
    comboBlue: null,
    comboRedRim: null,
    comboTier: '',
    comboText: '',
    comboPct: '',
    comboLayerHidden: null,
    comboLayerOpacity: '',
    instFever: null,
    instPrismatic: null,
    worldFootBest: ''
  };

  function pushCapped(arr, item, maxLen) {
    if (arr.length >= maxLen) arr.shift();
    arr.push(item);
  }

  // VFX host bridge (keeps all DOM writes inside dirty-checked uiCache)
  const vfxHost = {
    scoreFireCanvas,
    jarFireCanvas,
    comboLayerEl,
    scorePanelEl,
    scoreComboEl,
    instrumentEl,
    prefersReducedMotion: () => prefersReducedMotion,
    setComboBadge({ hot, blueFire, redRim, tier, text, pct, triggerPop, force }) {
      const tierStr = String(tier || 0);
      const pctStr = hot ? Number(pct || 0).toFixed(3) : '0';
      if (force || uiCache.comboHot !== hot) {
        scorePanelEl.classList.toggle('is-hot', Boolean(hot));
        scoreComboEl.hidden = !hot;
        uiCache.comboHot = Boolean(hot);
        uiDomWrites++;
      }
      if (force || uiCache.comboBlue !== Boolean(blueFire)) {
        scorePanelEl.classList.toggle('is-blue-fire', Boolean(blueFire));
        uiCache.comboBlue = Boolean(blueFire);
        uiDomWrites++;
      }
      if (force || uiCache.comboRedRim !== Boolean(redRim)) {
        comboLayerEl.classList.toggle('red-rim', Boolean(redRim));
        uiCache.comboRedRim = Boolean(redRim);
        uiDomWrites++;
      }
      if (force || uiCache.comboTier !== tierStr) {
        scoreComboEl.dataset.comboTier = tierStr;
        uiCache.comboTier = tierStr;
        uiDomWrites++;
      }
      if (force || uiCache.comboText !== text) {
        scoreComboEl.textContent = text;
        uiCache.comboText = text;
        uiDomWrites++;
      }
      if (hot && (force || uiCache.comboPct !== pctStr)) {
        scoreComboEl.style.setProperty('--combo-pct', pctStr);
        uiCache.comboPct = pctStr;
        uiDomWrites++;
      } else if (!hot) {
        uiCache.comboPct = '';
      }
      if (hot && triggerPop && !prefersReducedMotion) {
        scoreComboEl.classList.remove('combo-pop');
        void scoreComboEl.offsetWidth;
        scoreComboEl.classList.add('combo-pop');
      }
    },
    setComboLayer(visible, opacity) {
      const wantHidden = !visible;
      if (uiCache.comboLayerHidden !== wantHidden) {
        comboLayerEl.hidden = wantHidden;
        uiCache.comboLayerHidden = wantHidden;
        uiDomWrites++;
      }
      if (visible) {
        const opStr = Number(opacity || 0).toFixed(3);
        if (uiCache.comboLayerOpacity !== opStr) {
          comboLayerEl.style.setProperty('--fx-opacity', opStr);
          uiCache.comboLayerOpacity = opStr;
          uiDomWrites++;
        }
      } else {
        uiCache.comboLayerOpacity = '';
      }
    },
    setInstClass(cls, active, force = false) {
      const cacheKey = cls === 'is-fever' ? 'instFever' : 'instPrismatic';
      const val = Boolean(active);
      if (force || uiCache[cacheKey] !== val) {
        instrumentEl.classList.toggle(cls, val);
        uiCache[cacheKey] = val;
        uiDomWrites++;
      }
    },
    addParticles(list) {
      for (let i = 0; i < list.length; i++) pushCapped(particles, list[i], MAX_PARTICLES);
    }
  };

  const BLOB_N = 20;
  const blobX = new Float32Array(BLOB_N);
  const blobY = new Float32Array(BLOB_N);

  function clearInputState() {
    keys.left = false;
    keys.right = false;
    keys.fine = false;
    lastMoveDir = 0;
    keyMoveHoldTime = 0;
    keyDropHeld = false;
    pointerDragging = false;
    activePointerId = null;
    activePointerType = null;
    pointerCanceled = false;
    holdActive = false;
    holdTime = 0;
    chargeLevel = 0;
    chargeReadyPlayed = false;
    chargeStartHapticDone = false;
    overchargeWarnPlayed = false;
    overchargeSparkTimer = 0;
    AudioEngine.stopOverchargeHum();
    AudioEngine.syncCharge(0);
    bufferedDrop = null;
    updateHintKeyHighlights();
  }

  function saveBest(val, force = false) {
    const clean = clampInt(Math.floor(val), 0, 999999999, 0);
    if (clean <= bestBeforeRun) return;
    const nowMs = performance.now();
    if (!force && nowMs - lastLegacyBestSaveMs < 1200) return;
    lastLegacyBestSaveMs = nowMs;
    saveLegacyBest(clean);
  }

  function clampBodySpeed(b) {
    const spd = Math.hypot(b.vx, b.vy);
    if (spd > MAX_SPEED) {
      const k = MAX_SPEED / spd;
      b.vx *= k;
      b.vy *= k;
    }
  }

  function pickSpawnTier() {
    const weights = SPAWN_WEIGHTS.slice();
    if (
      gameMode === 'stage' && runState === 'PLAYING' &&
      movesLeft > 0 && movesLeft <= 5 && currentStage && currentStage.stars[0] > 0
    ) {
      const gapRatio = (currentStage.stars[0] - score) / currentStage.stars[0];
      if (gapRatio > 0 && gapRatio < 0.25) {
        const boardTiers = new Set();
        for (const b of bodies) {
          if (!b.dead && b.tier >= 0 && b.tier < weights.length) boardTiers.add(b.tier);
        }
        if (boardTiers.size > 0) {
          for (const t of boardTiers) weights[t] *= 1.20;
        } else {
          weights[1] *= 1.20;
          weights[2] *= 1.20;
          weights[3] *= 1.20;
        }
      }
    }
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return 0;
  }

  function isWildKind(kind) {
    return kind === 'wild_low' || kind === 'wild_high';
  }

  function getWildMaxTier(kind) {
    if (kind === 'wild_low') return WILD_LOW_MAX_TIER;
    if (kind === 'wild_high') return WILD_HIGH_MAX_TIER;
    return -1;
  }

  function evaluatePairMerge(a, b) {
    const aWild = isWildKind(a.kind);
    const bWild = isWildKind(b.kind);
    if (aWild && bWild) return { canMerge: false, isWildMerge: false, blockedWild: null };
    if (aWild || bWild) {
      const wildBall = aWild ? a : b;
      const otherBall = aWild ? b : a;
      const maxTierCap = getWildMaxTier(wildBall.kind);
      if (otherBall.tier <= maxTierCap) {
        return { canMerge: true, isWildMerge: true, wildKind: wildBall.kind, baseTier: otherBall.tier };
      }
      return { canMerge: false, isWildMerge: false, blockedWild: wildBall, blockedTarget: otherBall, maxTier: maxTierCap };
    }
    if (a.tier === b.tier) {
      return { canMerge: true, isWildMerge: false, wildKind: null, baseTier: a.tier };
    }
    return { canMerge: false, isWildMerge: false, blockedWild: null };
  }

  function pickSpawnKind() {
    if (dropCount < 2) return 'normal';
    const roll = Math.random();
    let acc = SPAWN_KIND_PROBS.bouncy;
    if (roll < acc) return 'bouncy';
    acc += SPAWN_KIND_PROBS.charge;
    if (roll < acc) return 'charge';
    acc += SPAWN_KIND_PROBS.wildLow;
    if (roll < acc) return 'wild_low';
    acc += SPAWN_KIND_PROBS.wildHigh;
    if (roll < acc) return 'wild_high';
    return 'normal';
  }

  function initStars() {
    stars = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.9 + Math.random() * 1.8,
      p: Math.random() * Math.PI * 2,
      s: 0.4 + Math.random() * 1.1
    }));
  }

  function markTierDiscovered(tier, worldId = activeWorldId) {
    const t = clampInt(tier, 0, TIERS_PHYS.length - 1, -1);
    if (t < 0) return false;
    if (!profile.discoveredTiers || typeof profile.discoveredTiers !== 'object') profile.discoveredTiers = {};
    const prev = clampInt(profile.discoveredTiers[worldId], 0, FULL_DISCOVERY_MASK, 0);
    const next = prev | (1 << t);
    if (next === prev) return false;
    profile.discoveredTiers[worldId] = next;
    saveProfile(profile);
    return true;
  }

  function getPreviewRadius(tier, kind) {
    if (kind === 'wild_low') return 23;
    if (kind === 'wild_high') return 26;
    return TIERS_PHYS[tier].r;
  }

  function clampAim(x, tier = currentTier, kind = currentKind) {
    const pad = getPreviewRadius(tier, kind) + 8;
    return Math.max(pad, Math.min(W - pad, x));
  }

  function getSpawnY(tier = currentTier, kind = currentKind) {
    return Math.min(54, Math.max(38, getPreviewRadius(tier, kind) + 12));
  }

  function makeBody(x, y, tier, vx = 0, vy = 0, kind = 'normal') {
    const r = getPreviewRadius(tier, kind);
    return {
      id: nextBodyId++,
      x, y, vx, vy, r,
      mass: r * r * (kind === 'bouncy' ? 0.72 : (kind === 'charge' ? 1.32 : 1)),
      tier, kind,
      bounceCharges: kind === 'bouncy' ? MAX_BOUNCE_CHARGES : 0,
      slamPower: kind === 'charge' ? 0.85 : 0,
      slamUsed: false,
      angle: (Math.random() - 0.5) * 0.25,
      omega: 0,
      scaleX: 0.55, scaleY: 0.55, scaleVelX: 8.5, scaleVelY: 8.5, squashAngle: 0,
      wobblePhase: Math.random() * Math.PI * 2, wobbleAmp: 0.14, wobbleVel: 0,
      joyTimer: 0, impactTimer: 0, flashTimer: 0,
      blinkTimer: 1.5 + Math.random() * 3.5, blinking: 0,
      dizzyMeter: 0, dizzyTimer: 0, dizzyCd: 0,
      inContact: false, overcharged: false,
      slamAftershock: 0, aftershockArmed: false, aftershockDelay: 0, wildRejectCd: 0,
      lookX: 0, lookY: 0, lookTargetX: 0, lookTargetY: 0, lookTimer: 0.4 + Math.random() * 1.4,
      age: 0, inDanger: false, dead: false
    };
  }

  function triggerSquash(b, sx, sy, angle = 0, wobbleBoost = 0) {
    b.scaleX = sx;
    b.scaleY = sy;
    b.squashAngle = angle;
    b.scaleVelX = (1 - sx) * 2.2;
    b.scaleVelY = (1 - sy) * 2.2;
    const amp = Math.abs(sx - sy) * 0.45 + wobbleBoost;
    if (amp > b.wobbleAmp) b.wobbleAmp = Math.min(0.28, amp);
  }

  function addWallFlash(side, x, y, color, strength = 1) {
    pushCapped(wallFlashes, { side, x, y, color, strength: Math.min(1, strength), life: 0, maxLife: 0.28 }, MAX_WALL_FLASHES);
  }

  function spawnCoreFlash(x, y, radius, color, maxLife = 0.14) {
    pushCapped(coreFlashes, { x, y, r: radius, color, life: 0, maxLife }, MAX_CORE_FLASHES);
  }

  function spawnAfterimage(x, y, r, tier, scaleX, scaleY, color, maxLife = 0.22) {
    pushCapped(afterimages, { x, y, r, tier, scaleX, scaleY, color, life: 0, maxLife }, MAX_AFTERIMAGES);
  }

  function triggerScreenFlash(color, alpha, decay, radial = false, x = W * 0.5, y = H * 0.5) {
    if (prefersReducedMotion) alpha *= 0.35;
    if (alpha >= screenFlashAlpha) {
      screenFlashAlpha = alpha;
      screenFlashColor = color;
      screenFlashDecay = decay;
      screenFlashRadial = radial;
      screenFlashX = x;
      screenFlashY = y;
    }
  }

  function spawnImpactSparks(x, y, nx, ny, color, count = 8, speed = 170) {
    const baseAng = Math.atan2(ny, nx);
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * Math.PI * 1.1;
      const a = baseAng + spread;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const shape = i % 4 === 0 ? 'star' : (i % 2 === 0 ? 'streak' : 'droplet');
      pushCapped(particles, {
        x, y,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35,
        r: 2.2 + Math.random() * 3.4,
        color: i % 3 === 0 ? '#ffffff' : color,
        star: shape === 'star', shape,
        rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 10,
        life: 0, maxLife: 0.24 + Math.random() * 0.22
      }, MAX_PARTICLES);
    }
  }

  function triggerSlamShockwave(b, cx, cy, power, opts = {}) {
    const isOver = Boolean(opts.isOver);
    const mini = Boolean(opts.mini);
    const aftershock = Boolean(opts.aftershock);
    const excludeId = opts.excludeId ?? null;
    const p = isOver ? Math.min(OVERCHARGE_MAX_LEVEL, Math.max(1.0, power)) : Math.min(1.0, Math.max(0.25, power));
    const pNorm = Math.min(1, p);
    let radius = 100 + pNorm * 115;
    if (isOver) radius *= 1.25;
    if (mini) radius *= 0.80;
    if (aftershock) radius *= 0.72;
    let impMult = isOver ? 1.35 : 1.0;
    if (mini) impMult *= 0.60;
    if (aftershock) impMult *= 0.50;

    const motionScale = prefersReducedMotion ? 0.3 : 1;
    trauma = Math.min(1, trauma + (0.20 + pNorm * 0.28 + (isOver ? 0.16 : 0)) * (aftershock ? 0.6 : (mini ? 0.65 : 1)) * motionScale);
    camDipVel += (isOver ? 165 : (p >= CHARGE_SWEET_MIN ? 120 : 75)) * (aftershock ? 0.65 : (mini ? 0.65 : 1)) * motionScale;

    if (isOver && !aftershock && !mini) hitstopTimer = Math.max(hitstopTimer, 0.052);
    else if (p >= 0.85 && !aftershock && !mini) hitstopTimer = Math.max(hitstopTimer, 0.038);
    else hitstopTimer = Math.max(hitstopTimer, 0.018 + pNorm * 0.016);

    AudioEngine.playSlam(p, isOver && !aftershock);
    haptic(isOver ? 22 : 14);
    const ringColor = isOver ? '#ff4d7d' : '#ffe066';
    const subRingColor = isOver ? '#ff9e3d' : '#ffffff';
    spawnRing(cx, cy, 12, radius, ringColor, (4 + pNorm * 3) * (aftershock ? 0.75 : 1), aftershock ? 0.28 : 0.38);
    spawnRing(cx, cy, 6, radius * 0.72, subRingColor, 2.5, 0.28);
    spawnImpactSparks(cx, cy, 0, -1, ringColor, Math.round((12 + pNorm * 10) * (aftershock ? 0.7 : 1)), 260 + pNorm * 150);
    addWallFlash('bottom', cx, Math.min(H, cy + 4), ringColor, aftershock ? 0.65 : 0.92);
    if (b && !b.dead) {
      b.flashTimer = Math.max(b.flashTimer, 0.16);
      b.impactTimer = Math.max(b.impactTimer, 0.38);
    }
    if (isOver && !aftershock && !mini) spawnPopup(cx, cy - 30, tr().overchargePopup, '#ff7aa2', 24);
    else if (!aftershock && !mini && ((b && b.kind === 'charge') || p >= 0.65)) spawnPopup(cx, cy - 26, tr().slam, '#ffe875', 18 + Math.round(pNorm * 5));

    for (const o of bodies) {
      if (o.dead || (b && o.id === b.id) || (excludeId !== null && o.id === excludeId)) continue;
      const dx = o.x - cx;
      const dy = o.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      if (d >= radius) continue;
      const falloff = 1 - d / radius;
      const massFactor = Math.max(0.55, Math.min(1.35, Math.pow(SLAM_REF_MASS / o.mass, SLAM_MASS_EXP)));
      let ux = dx / d;
      let uy = dy / d;
      const useWedgeLift = !mini || cy > H - 60 || (o.y + o.r >= H - 55);

      if (useWedgeLift) {
        if (Math.abs(dx) < o.r * 0.45) {
          const sign = Math.abs(dx) > 1.5 ? (dx > 0 ? 1 : -1) : (o.x < W * 0.5 ? 1 : -1);
          ux = sign * Math.max(Math.abs(ux), SLAM_WEDGE_MIN_X);
        }
        if (dy > 0) uy = 0;
        if (isOver && !aftershock) {
          const jit = (Math.random() * 2 - 1) * OVERCHARGE_ANGLE_JITTER;
          const c = Math.cos(jit);
          const s = Math.sin(jit);
          const rux = ux * c - uy * s;
          const ruy = ux * s + uy * c;
          ux = rux;
          uy = dy > 0 ? Math.min(0, ruy) : ruy;
        }
        const push = falloff * (175 + pNorm * 185) * impMult * massFactor;
        const lift = (125 + pNorm * 135) * falloff * impMult * massFactor;
        o.vx += ux * push;
        const nextVy = o.vy + Math.min(0, uy) * push * 0.30 - lift;
        o.vy = Math.min(o.vy, Math.max(-MAX_SLAM_UP_VY, nextVy));
      } else {
        const push = falloff * (175 + pNorm * 185) * impMult * massFactor;
        o.vx += ux * push;
        o.vy = Math.max(-MAX_SLAM_UP_VY, o.vy + uy * push * 0.75);
      }

      o.omega += (ux >= 0 ? 1 : -1) * (2.6 + pNorm * 3.0) * falloff * (isOver ? 1.55 : 1) * (mini || aftershock ? 0.6 : 1);
      if (isOver && !aftershock) o.omega += (Math.random() * 2 - 1) * 5.0 * falloff;
      o.impactTimer = Math.max(o.impactTimer, 0.28);
      clampBodySpeed(o);
      triggerSquash(o, 1.24, 0.76, Math.atan2(dy, dx), 0.11);
    }
  }

  function addScore(points, x, y, label = null, color = '#ffffff', size = 20) {
    score += points;
    if (gameMode === 'endless' && score > best) {
      best = score;
      saveBest(best);
      if (!newBestShown && score >= 100) {
        newBestShown = true;
        spawnPopup(W / 2, 165, tr().newBest, '#ffe066', 26);
      }
    }
    while (score >= nextShakeAt) {
      nextShakeAt += SHAKE_RECHARGE_STEP;
      if (shakeCharges < MAX_SHAKES) {
        shakeCharges++;
        spawnPopup(W / 2, 220, tr().plusShake, '#ffd166', 21);
      }
    }
    updateShakeUI();
    if (label) spawnPopup(x, y, label, color, size);
    else if (points > 0) spawnPopup(x, y, `+${points}`, color, size);
  }

  function spawnPopup(x, y, text, color = '#ffffff', size = 20, extra = null) {
    const str = String(text);
    const isNumOnly = /^[+\-x×0-9.,%\s!]+$/.test(str);
    const worldFonts = getActiveWorld()?.fonts;
    const fUi = worldFonts?.canvasUi || CANVAS_FONT_UI;
    const fNum = worldFonts?.canvasNum || CANVAS_FONT_NUM;
    const fontFamily = isNumOnly ? fNum : `${fNum}, ${fUi}`;
    let drawSize = size;
    ctx.save();
    ctx.font = `800 ${drawSize}px ${fontFamily}`;
    let textW = ctx.measureText(str).width;
    const maxAllowedW = W - 26;
    const peakScale = extra?.isCombo ? 1.32 : 1.15;
    if (textW * peakScale > maxAllowedW) {
      drawSize = Math.max(12, Math.floor(drawSize * (maxAllowedW / (textW * peakScale))));
      ctx.font = `800 ${drawSize}px ${fontFamily}`;
      textW = ctx.measureText(str).width;
    }
    ctx.restore();
    const halfW = Math.min(W * 0.5 - 10, extra?.isCombo ? 74 : Math.ceil((textW * peakScale) * 0.5 + 8));
    const clampedX = Math.max(halfW, Math.min(W - halfW, x));
    const clampedY = Math.max(extra?.isCombo ? 54 : 38, Math.min(H - 36, y));
    pushCapped(popups, {
      x: clampedX, y: clampedY, text: str, color, size: drawSize, fontFamily,
      vy: extra?.isCombo ? -28 : -72, life: 0, maxLife: extra?.isCombo ? 0.84 : 0.96,
      isCombo: Boolean(extra?.isCombo), comboCount: extra?.comboCount || 0,
      echo: extra?.echo || '#ff5a2a', tilt: extra?.tilt || 0
    }, MAX_POPUPS);
  }

  function spawnRing(x, y, startR, endR, color, width = 4, life = 0.42) {
    pushCapped(rings, { x, y, r: startR, startR, endR, color, width, life: 0, maxLife: life }, MAX_RINGS);
  }

  function spawnBurst(x, y, tier, count, isSupernova = false, customRainbow = false) {
    const t = getTierSpec(tier);
    const effCount = prefersReducedMotion ? Math.max(4, Math.round(count * 0.35)) : count;
    for (let i = 0; i < effCount; i++) {
      const a = (Math.PI * 2 * i) / effCount + (Math.random() - 0.5) * 0.45;
      const spd = (isSupernova ? 220 : 140) + Math.random() * (isSupernova ? 440 : 280);
      const shape = (i % 4 === 0 || (isSupernova && i % 3 === 0)) ? 'star' : (i % 2 === 0 ? 'droplet' : 'streak');
      pushCapped(particles, {
        x: x + Math.cos(a) * t.r * 0.25, y: y + Math.sin(a) * t.r * 0.25,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 95,
        r: shape === 'star' ? 4 + Math.random() * 5.5 : (shape === 'streak' ? 2.4 + Math.random() * 2.8 : 3.2 + Math.random() * 5.4),
        color: (t.prismatic || customRainbow) ? `hsl(${Math.floor(Math.random() * 360)}, 95%, 70%)` : (Math.random() > 0.35 ? t.mid : t.hi),
        star: shape === 'star', shape,
        rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 9,
        life: 0, maxLife: 0.42 + Math.random() * 0.44
      }, MAX_PARTICLES);
    }
  }

  function calcStageStars(sc, stage = currentStage) {
    if (!stage) return 0;
    if (sc >= stage.stars[2]) return 3;
    if (sc >= stage.stars[1]) return 2;
    if (sc >= stage.stars[0]) return 1;
    return 0;
  }

  function updateShakeUI() {
    shakeBtn.classList.toggle('is-shaking', shakeTimer > 0);
    if (!shakeTimer) {
      shakeBtn.style.transform = '';
      instrumentEl.style.transform = '';
    }
    shakeCountEl.textContent = String(shakeCharges);
    shakeBtn.disabled = shakeCharges <= 0 || shakeTimer > 0 || runState !== 'PLAYING' || gameOver || bodies.length === 0;
  }

  function updateWorldFoot(force = false) {
    const val = gameMode === 'endless'
      ? Math.max(best, score, profile.endlessBest)
      : Math.max(score, (profile.stages[String(currentStageId)]?.bestScore) || 0);
    const txt = tr().footBest(val);
    if (force || uiCache.worldFootBest !== txt) {
      worldFootBestEl.textContent = txt;
      uiCache.worldFootBest = txt;
      uiDomWrites++;
    }
  }

  function buildVfxState() {
    return {
      time, combo, comboTimer, feverTimer, prismTimer, gameOver,
      prefersReducedMotion,
      gameplayPaused: activeOverlay !== null && !gameOver,
      scoreComboText: combo >= 2 ? tr().scoreCombo(combo) : '',
      comboStampLabel: tr().comboStampLabel,
      BLUE_FIRE_COMBO, VFX_COMBO, RED_RIM_COMBO
    };
  }

  function updateComboUI(triggerPop = false, force = false) {
    const vfx = getActiveWorld()?.vfx;
    if (typeof vfx?.updateUI === 'function') {
      vfx.updateUI(buildVfxState(), vfxHost, triggerPop, force);
    } else {
      vfxHost.setComboBadge({ hot: false, blueFire: false, redRim: false, tier: 0, text: '', pct: 0, triggerPop: false, force });
    }
  }

  function applyReducedMotion(flag) {
    prefersReducedMotion = Boolean(flag);
    const vfx = getActiveWorld()?.vfx;
    if (prefersReducedMotion) {
      instrumentEl.style.transform = '';
      shakeBtn.style.transform = '';
    }
    vfx?.onReducedMotion?.(prefersReducedMotion, vfxHost);
    updateComboUI(false, true);
    drawNextPreview();
  }
  reducedMotionMQ?.addEventListener?.('change', (ev) => applyReducedMotion(ev.matches));

  function lightPrism() {
    prismTimer = 0.85;
    getActiveWorld()?.vfx?.onLightPrism?.(vfxHost);
  }

  function syncWorldCssLinks(keepWorldId = activeWorldId) {
    document.querySelectorAll('link[data-world-css]').forEach((el) => {
      el.disabled = el.getAttribute('data-world-css') !== keepWorldId;
    });
  }

  function rollbackInactiveCssLink(id) {
    if (!id || id === activeWorldId || id === pendingWorldId) return;
    const staleLink = document.querySelector(`link[data-world-css="${id}"]`);
    if (staleLink) staleLink.disabled = true;
  }

  // Atomic zero-FOUC World Skin loader & switcher
  function loadStylesheet(id, cssPath) {
    return new Promise((resolve) => {
      if (!cssPath) { resolve(true); return; }
      let link = document.querySelector(`link[data-world-css="${id}"]`);
      if (link && link.getAttribute('href') && link.getAttribute('href') !== cssPath) {
        link.remove();
        link = null;
      }
      let created = false;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'stylesheet';
        link.dataset.worldCss = id;
        link.href = cssPath;
        document.head.appendChild(link);
        created = true;
      }
      link.disabled = false;
      if (link.dataset.loaded === '1' || link.sheet) {
        link.dataset.loaded = '1';
        resolve(true);
        return;
      }
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        link.removeEventListener('load', onLoad);
        link.removeEventListener('error', onError);
        if (ok) {
          link.dataset.loaded = '1';
        } else {
          if (id !== activeWorldId) link.disabled = true;
          if (created) link.remove();
        }
        resolve(ok);
      };
      const onLoad = () => finish(true);
      const onError = () => finish(false);
      const timer = setTimeout(() => finish(Boolean(link.sheet || link.dataset.loaded === '1')), 600);
      link.addEventListener('load', onLoad, { once: true });
      link.addEventListener('error', onError, { once: true });
    });
  }

  function loadScriptOnce(src) {
    if (!src) return Promise.resolve(true);
    if (inflightScripts.has(src)) return inflightScripts.get(src);
    const existing = Array.from(document.scripts).find((s) => s.getAttribute('src') === src);
    if (existing) return Promise.resolve(true);
    const promise = new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.src = src;
      sc.async = false;
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        sc.removeEventListener('load', onLoad);
        sc.removeEventListener('error', onError);
        inflightScripts.delete(src);
        if (!ok) sc.remove();
        resolve(ok);
      };
      const onLoad = () => finish(true);
      const onError = () => finish(false);
      const timer = setTimeout(() => finish(false), 1200);
      sc.addEventListener('load', onLoad, { once: true });
      sc.addEventListener('error', onError, { once: true });
      document.body.appendChild(sc);
    });
    inflightScripts.set(src, promise);
    return promise;
  }

  function waitFontCheck(fontSpec) {
    if (!fontSpec || !document.fonts?.load) return Promise.resolve();
    return Promise.race([
      document.fonts.load(fontSpec, '0123456789').catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 250))
    ]);
  }

  function commitWorldSwap(nextId, persist) {
    const prevWorld = getActiveWorld();
    const changed = nextId !== activeWorldId;
    if (changed) prevWorld?.vfx?.pause?.(vfxHost);

    pendingWorldId = null;
    activeWorldId = nextId;
    document.documentElement.dataset.world = nextId;
    syncWorldCssLinks(nextId);

    if (persist) {
      profile.worldId = nextId;
      saveProfile(profile);
      try { localStorage.setItem(WORLD_KEY, nextId); } catch {}
    }

    const nextWorld = getActiveWorld();
    if (!prefersReducedMotion) nextWorld?.vfx?.warmUp?.(vfxHost);

    rebuildTierSpecCache(true);
    guideCacheKey = '';
    updateEvoStrip();
    updateWorldChromeUI();
    applyLanguage();
    updateComboUI(false, true);
    updateFeverUI(true);
    updateWorldFoot(true);
    updateSpecialPill();
    if (worldOverlay.classList.contains('show')) renderWorldModal();
    if (gameOver && (runState === 'GAME_OVER' || runState === 'STAGE_CLEAR' || runState === 'STAGE_FAIL')) {
      fillResultCommonStats();
      if (runState === 'GAME_OVER') {
        goSub.textContent = newBestShown ? tr().goSubBest : tr().goSubHighest(tierName(maxTier));
      }
    }
    canvasMetricsDirty = true;
    syncCanvasMetrics(true);
    drawNextPreview();
    if (!ctx.isContextLost?.()) render(0);
    return true;
  }

  async function setWorld(nextId, { persist = true, immediate = false } = {}) {
    const entry = WORLD_MANIFEST_MAP.get(nextId);
    if (!entry || !entry.available) return false;
    const seq = ++worldSwitchSeq;
    pendingWorldId = nextId;

    if (immediate && WORLD_REGISTRY.has(nextId)) {
      return commitWorldSwap(nextId, persist);
    }

    const cssPromise = loadStylesheet(nextId, entry.cssPath);
    const tasks = [cssPromise];
    if (!WORLD_REGISTRY.has(nextId)) {
      for (const dep of (entry.deps || [])) tasks.push(loadScriptOnce(dep));
      tasks.push(loadScriptOnce(entry.jsPath));
    }
    if (entry.fontCheck) tasks.push(waitFontCheck(entry.fontCheck));

    await Promise.all(tasks);
    const cssOk = await cssPromise;
    if (seq !== worldSwitchSeq) {
      rollbackInactiveCssLink(nextId);
      return false;
    }
    if (!cssOk || !WORLD_REGISTRY.has(nextId)) {
      pendingWorldId = null;
      syncWorldCssLinks(activeWorldId);
      return false;
    }

    if (immediate) return commitWorldSwap(nextId, persist);
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        if (seq !== worldSwitchSeq) {
          rollbackInactiveCssLink(nextId);
          resolve(false);
          return;
        }
        resolve(commitWorldSwap(nextId, persist));
      });
    });
  }

  function updateModeUI() {
    const isStage = gameMode === 'stage';
    appRootEl.dataset.mode = gameMode;
    modeStageBtn.classList.toggle('active', isStage);
    modeStageBtn.setAttribute('aria-selected', isStage ? 'true' : 'false');
    modeEndlessBtn.classList.toggle('active', !isStage);
    modeEndlessBtn.setAttribute('aria-selected', !isStage ? 'true' : 'false');
    stageChipBtn.classList.toggle('is-endless', !isStage);
    stageChipBtn.textContent = isStage ? tr().stageChip(currentStageId) : tr().endlessChip;
    stageChipBtn.disabled = !isStage;
  }

  function updateStageHUD(force = false) {
    if (gameMode !== 'stage' || !currentStage) return;
    const t = tr();
    const earned = calcStageStars(score, currentStage);
    const nextGoal = earned === 0 ? currentStage.stars[0] : (earned === 1 ? currentStage.stars[1] : currentStage.stars[2]);
    const goalValStr = String(nextGoal);
    const ratio = Math.max(0, Math.min(1, score / Math.max(1, currentStage.stars[2])));
    const barScale = (earned === 0 ? Math.min(1, score / Math.max(1, currentStage.stars[0])) : ratio).toFixed(4);
    const isGold = earned >= 1;

    if (force || uiCache.goalVal !== goalValStr) { goalValEl.textContent = goalValStr; uiCache.goalVal = goalValStr; uiDomWrites++; }
    if (force || uiCache.goalScale !== barScale) { goalBarFillEl.style.transform = `scaleX(${barScale})`; uiCache.goalScale = barScale; uiDomWrites++; }
    if (force || uiCache.goalGold !== isGold) { goalBarFillEl.classList.toggle('gold', isGold); uiCache.goalGold = isGold; uiDomWrites++; }
    if (force || uiCache.goalStars !== earned) {
      goalStarSpans.forEach((sp, idx) => sp.classList.toggle('lit', idx < earned));
      uiCache.goalStars = earned;
      uiDomWrites++;
    }

    let movesText = String(movesLeft);
    let movesClass = 'hud-cell cell-moves';
    if (runState === 'SETTLING' || runState === 'CLEAR_WAIT') { movesText = t.settling; movesClass += ' settling'; }
    else if (movesLeft <= 2) movesClass += ' crit';
    else if (movesLeft <= 5) movesClass += ' warn';
    if (force || uiCache.movesText !== movesText) { movesValEl.textContent = movesText; uiCache.movesText = movesText; uiDomWrites++; }
    if (force || uiCache.movesClass !== movesClass) { movesCellEl.className = movesClass; uiCache.movesClass = movesClass; uiDomWrites++; }
  }

  function updateFeverUI(force = false) {
    const t = tr();
    const isActive = feverTimer > 0;
    const rawRatio = isActive ? (feverTimer / FEVER_DURATION) : (feverMeter / 100);
    const scaleStr = Math.max(0, Math.min(1, rawRatio)).toFixed(4);
    const txt = isActive ? t.feverActive(feverTimer) : t.fever(Math.max(0, Math.min(100, feverMeter)));
    if (force || uiCache.feverScale !== scaleStr) { feverFillEl.style.transform = `scaleX(${scaleStr})`; uiCache.feverScale = scaleStr; uiDomWrites++; }
    if (force || uiCache.feverActive !== isActive) { feverTrackEl.classList.toggle('active', isActive); feverBadgeEl.classList.toggle('active', isActive); uiCache.feverActive = isActive; uiDomWrites++; }
    if (force || uiCache.feverText !== txt) { feverBadgeEl.textContent = txt; uiCache.feverText = txt; uiDomWrites++; }
    const wantTitleHi = isActive || slowMoTimer > 0;
    if (force || uiCache.feverTitle !== wantTitleHi) { appTitleEl.classList.toggle('fever-highlight', wantTitleHi); uiCache.feverTitle = wantTitleHi; uiDomWrites++; }
  }

  function updateLuckyUI(force = false) {
    const isPop = luckyPopTimer > 0;
    const pct = Math.max(0, Math.min(100, isPop ? 100 : luckyMeter));
    const scaleStr = (pct / 100).toFixed(4);
    const txt = tr().lucky(pct);
    if (force || uiCache.luckyScale !== scaleStr) { luckyFillEl.style.transform = `scaleX(${scaleStr})`; uiCache.luckyScale = scaleStr; uiDomWrites++; }
    if (force || uiCache.luckyPop !== isPop) { luckyTrackEl.classList.toggle('pop', isPop); luckyBadgeEl.classList.toggle('pop', isPop); uiCache.luckyPop = isPop; uiDomWrites++; }
    if (force || uiCache.luckyText !== txt) { luckyBadgeEl.textContent = txt; uiCache.luckyText = txt; uiDomWrites++; }
  }

  function updateSpecialPill() {
    const t = tr();
    specialPillEl.className = 'special-pill';
    if (gameOver || runState !== 'PLAYING') return;
    if (currentKind === 'charge') { specialPillEl.textContent = t.badgeCharge; specialPillEl.classList.add('show', 'charge'); }
    else if (currentKind === 'bouncy') { specialPillEl.textContent = t.badgeBouncy; specialPillEl.classList.add('show', 'bouncy'); }
    else if (currentKind === 'wild_low') { specialPillEl.textContent = t.badgeWildLow; specialPillEl.classList.add('show', 'wild-low'); }
    else if (currentKind === 'wild_high') { specialPillEl.textContent = t.badgeWildHigh; specialPillEl.classList.add('show', 'wild-high'); }
  }

  function triggerLuckyPop() {
    luckyMeter = 0;
    luckyPopTimer = 1.25;
    AudioEngine.playLuckyPop();
    trauma = Math.min(1, trauma + 0.32);
    spawnBurst(W / 2, 170, 9, 28, false, true);
    spawnRing(W / 2, 170, 14, 170, '#7cf7ff', 5, 0.48);
    spawnPopup(W / 2, 150, tr().luckyPop, '#7efce0', 24);
    const roll = Math.random();
    let acc = LUCKY_REWARD_PROBS.bouncy;
    if (roll < acc) { nextKind = 'bouncy'; spawnPopup(W / 2, 184, tr().luckyBouncy, '#8fffdf', 20); }
    else if (roll < (acc += LUCKY_REWARD_PROBS.charge)) { nextKind = 'charge'; spawnPopup(W / 2, 184, tr().luckyCharge, '#ffe875', 20); }
    else if (roll < (acc += LUCKY_REWARD_PROBS.wildLow)) { nextKind = 'wild_low'; spawnPopup(W / 2, 184, tr().luckyWildLow, '#a5f3fc', 20); }
    else if (roll < (acc += LUCKY_REWARD_PROBS.wildHigh)) { nextKind = 'wild_high'; spawnPopup(W / 2, 184, tr().luckyWildHigh, '#ffe066', 20); }
    else if (roll < (acc += LUCKY_REWARD_PROBS.shake) && shakeCharges < MAX_SHAKES) { shakeCharges++; updateShakeUI(); spawnPopup(W / 2, 184, tr().luckyShake, '#ffd166', 20); }
    else {
      feverMeter = Math.min(100, feverMeter + 45);
      if (feverTimer > 0) feverTimer = Math.min(FEVER_DURATION, feverTimer + 2.5);
      addScore(150, W / 2, 184, `${tr().luckyFever} +150`, '#ffe066', 20);
    }
    drawNextPreview();
    updateLuckyUI();
  }

  function requestDrop(power = 0, isOvercharge = false) {
    if (gameOver || shakeTimer > 0 || runState !== 'PLAYING' || activeOverlay !== null) return;
    if (dropCooldown <= 0) dropJelly(power, isOvercharge);
    else if (dropCooldown <= DROP_BUFFER_WINDOW) bufferedDrop = { power, isOvercharge, x: aimX, timer: DROP_BUFFER_WINDOW };
  }

  function dropJelly(power = 0, isOvercharge = false) {
    if (gameOver || shakeTimer > 0 || runState !== 'PLAYING' || activeOverlay !== null || dropCooldown > 0) return;
    if (gameMode === 'stage' && movesLeft <= 0) return;
    AudioEngine.unlock();
    const x = clampAim(aimX, currentTier, currentKind);
    const y = getSpawnY(currentTier, currentKind);
    const isOver = Boolean(isOvercharge || power > 1.02);
    const p = isOver ? Math.min(OVERCHARGE_MAX_LEVEL, Math.max(1.05, power)) : Math.max(0, Math.min(1, power));
    const vy0 = 56 + p * 880 + (currentKind === 'charge' ? 210 : 0);

    let vx0 = 0;
    let omega0 = 0;
    if (isOver) {
      const driftSign = Math.random() < 0.5 ? -1 : 1;
      const overFrac = Math.max(0, Math.min(1, (p - 1.0) / (OVERCHARGE_MAX_LEVEL - 1.0)));
      const spread = Math.random() * (0.75 + 0.25 * overFrac);
      vx0 = driftSign * (OVERCHARGE_DRIFT_MIN + (OVERCHARGE_DRIFT_MAX - OVERCHARGE_DRIFT_MIN) * spread);
      omega0 = driftSign * (OVERCHARGE_SPIN_MIN + Math.random() * (OVERCHARGE_SPIN_MAX - OVERCHARGE_SPIN_MIN));
    } else if (p < CHARGE_SWEET_MIN) {
      vx0 = (Math.random() - 0.5) * 14;
    }

    const b = makeBody(x, y, currentTier, vx0, vy0, currentKind);
    b.omega = omega0;
    b.slamPower = Math.max(b.slamPower, p);
    if (isOver) { b.overcharged = true; b.slamAftershock = 1; }
    const stretch = isOver ? 1.52 : (p >= CHARGE_SWEET_MIN ? 1.48 : 1.24 + p * 0.24);
    triggerSquash(b, 1 / stretch, stretch, 0, Math.min(1.4, p) * 0.08);
    bodies.push(b);
    dropCount++;
    if (!isWildKind(currentKind)) markTierDiscovered(currentTier);
    if (gameMode === 'stage') {
      movesLeft = Math.max(0, movesLeft - 1);
      if (movesLeft === 0 && score < currentStage.stars[0]) {
        runState = 'SETTLING'; settleTimer = 0; settleCalmTimer = 0;
      }
      updateStageHUD();
    }
    AudioEngine.playDrop(currentTier);

    currentTier = nextTier;
    currentKind = nextKind;
    nextTier = pickSpawnTier();
    nextKind = pickSpawnKind();
    aimX = clampAim(aimX, currentTier, currentKind);
    dropCooldown = 0.30;
    spawnScale = 0.22;
    holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
    chargeStartHapticDone = false; overchargeWarnPlayed = false; overchargeSparkTimer = 0;
    AudioEngine.stopOverchargeHum();
    AudioEngine.syncCharge(0);
    bufferedDrop = null;
    drawNextPreview();
    updateSpecialPill();
    updateShakeUI();
  }

  function triggerShakeJar() {
    if (shakeCharges <= 0 || shakeTimer > 0 || gameOver || runState !== 'PLAYING' || activeOverlay !== null || bodies.length === 0) return;
    AudioEngine.unlock();
    releaseCaptureSafe(activePointerId);
    clearInputState();
    shakeCharges--;
    shakeTimer = SHAKE_DURATION;
    trauma = Math.min(1, trauma + 0.55);
    AudioEngine.playShake();
    haptic(14);
    spawnPopup(W / 2, H * 0.45, tr().shakeShout, '#ffd166', 26);
    spawnRing(W / 2, H * 0.58, 24, 250, 'rgba(255, 224, 102, 0.7)', 5, 0.45);
    for (const b of bodies) {
      const dir = b.x < W / 2 ? 1 : -1;
      const lift = Math.max(60, b.y - b.r) * (0.54 + Math.random() * 0.18);
      b.vx = dir * (280 + Math.random() * 200);
      b.vy = -Math.min(MAX_SPEED * 0.85, Math.sqrt(2 * GRAVITY * lift));
      b.omega += dir * (8.5 + Math.random() * 3.0);
      b.impactTimer = 0.45;
      clampBodySpeed(b);
      triggerSquash(b, 1.26, 0.76, dir * 0.45, 0.14);
    }
    updateShakeUI();
  }

  function getOpenOverlayEl() {
    for (const ov of ALL_OVERLAYS) if (ov.classList.contains('show')) return ov;
    return null;
  }

  function isValidOpener(el) {
    return Boolean(el && el !== document.body && el.isConnected && !ALL_OVERLAYS.some((ov) => ov.contains(el)));
  }

  function captureOverlayOpener(explicitEl = null) {
    if (overlayOpenerEl && overlayOpenerEl.isConnected) return;
    if (isValidOpener(explicitEl)) overlayOpenerEl = explicitEl;
    else if (isValidOpener(document.activeElement)) overlayOpenerEl = document.activeElement;
  }

  function syncOverlayBackgroundInert() {
    const hasOpen = Boolean(getOpenOverlayEl());
    for (const el of OVERLAY_BG_NODES) {
      if (!el) continue;
      if (el.inert !== hasOpen) el.inert = hasOpen;
      if (hasOpen) {
        if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
      } else if (el.hasAttribute('aria-hidden')) {
        el.removeAttribute('aria-hidden');
      }
    }
  }

  function restoreOverlayOpener() {
    const target = overlayOpenerEl;
    overlayOpenerEl = null;
    if (!target || !target.isConnected || target.disabled) return;
    if (getOpenOverlayEl()) return;
    target.focus({ preventScroll: true });
  }

  function getFocusableInOverlay(overlayEl) {
    const sel = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(overlayEl.querySelectorAll(sel)).filter((el) => {
      if (el.closest('[inert]')) return false;
      if (el.getClientRects().length === 0) return false;
      return window.getComputedStyle(el).visibility !== 'hidden';
    });
  }

  function setOverlayVisible(overlayEl, show, focusEl = null) {
    const wasFocusedInside = overlayEl.contains(document.activeElement);
    overlayEl.classList.toggle('show', show);
    overlayEl.inert = !show;
    overlayEl.setAttribute('aria-hidden', show ? 'false' : 'true');
    syncOverlayBackgroundInert();
    if (show && focusEl) focusEl.focus({ preventScroll: true });
    else if (!show && wasFocusedInside) document.activeElement.blur();
  }

  function closeAllOverlays() {
    overlayOpenerEl = null;
    for (const ov of ALL_OVERLAYS) setOverlayVisible(ov, false);
    activeOverlay = null;
    pendingModeSwitch = null;
  }

  function setGameOverOverlayVisible(show) {
    if (show) {
      setOverlayVisible(stageSelectOverlay, false);
      setOverlayVisible(leaderboardOverlay, false);
      setOverlayVisible(confirmOverlay, false);
      setOverlayVisible(worldOverlay, false);
      pendingModeSwitch = null;
    }
    setOverlayVisible(gameOverOverlay, show, show ? playAgainBtn : null);
    if (show) activeOverlay = 'result';
    else if (activeOverlay === 'result') activeOverlay = null;
  }

  function countTotalStars() {
    let total = 0;
    for (const key of Object.keys(profile.stages || {})) {
      total += Math.max(0, Math.min(3, profile.stages[key]?.stars || 0));
    }
    return total;
  }

  function renderStageSelectGrid() {
    const t = tr();
    const safeUnlocked = clampInt(profile.unlockedStage, 1, 999, 1);
    profile.unlockedStage = safeUnlocked;
    const maxShow = Math.min(1000, Math.max(10, Math.ceil(safeUnlocked / 5) * 5));
    stageGridEl.textContent = '';
    for (let id = 1; id <= maxShow; id++) {
      const unlocked = id <= safeUnlocked;
      const stInfo = (profile.stages && typeof profile.stages[String(id)] === 'object' && profile.stages[String(id)]) || { stars: 0, bestScore: 0, clears: 0 };
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-tile';
      if (gameMode === 'stage' && id === currentStageId) btn.classList.add('current');
      if (stInfo.stars > 0) btn.classList.add('cleared');
      btn.disabled = !unlocked;
      const numEl = document.createElement('span');
      numEl.className = 'stage-num';
      numEl.textContent = unlocked ? String(id) : '🔒';
      const pipsEl = document.createElement('span');
      pipsEl.className = 'stage-pips';
      for (let s = 0; s < 3; s++) {
        const sp = document.createElement('span');
        sp.textContent = '★';
        if (s < stInfo.stars) sp.classList.add('lit');
        pipsEl.appendChild(sp);
      }
      btn.appendChild(numEl);
      btn.appendChild(pipsEl);
      btn.addEventListener('click', () => {
        if (!unlocked) return;
        AudioEngine.unlock();
        startStage(id);
      });
      stageGridEl.appendChild(btn);
    }
    stageTotalStarsEl.textContent = t.stageTotalStars(countTotalStars());
    stageUnlockedLabelEl.textContent = t.stageUnlocked(profile.unlockedStage);
  }

  function openStageSelect(openerEl = null) {
    captureOverlayOpener(openerEl || stageChipBtn);
    flushPendingStageClearIfNeeded();
    clearInputState();
    setOverlayVisible(gameOverOverlay, false);
    setOverlayVisible(leaderboardOverlay, false);
    setOverlayVisible(confirmOverlay, false);
    setOverlayVisible(worldOverlay, false);
    renderStageSelectGrid();
    setOverlayVisible(stageSelectOverlay, true, stageSelectCloseBtn);
    activeOverlay = 'stages';
  }

  async function renderLeaderboard() {
    const t = tr();
    const isEndless = lbActiveTab === 'endless';
    lbTabEndlessEl.classList.toggle('active', isEndless);
    lbTabEndlessEl.setAttribute('aria-selected', isEndless ? 'true' : 'false');
    lbTabStageEl.classList.toggle('active', !isEndless);
    lbTabStageEl.setAttribute('aria-selected', !isEndless ? 'true' : 'false');
    lbTabStageEl.textContent = t.lbTabStage(currentStageId);

    const data = await ScoreStore.getLeaderboard({
      mode: isEndless ? 'endless' : 'stage',
      stageId: isEndless ? null : currentStageId,
      scope: 'local',
      limit: 5
    });

    lbListEl.textContent = '';
    if (!data.entries || data.entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = t.lbEmpty;
      lbListEl.appendChild(empty);
      return;
    }

    data.entries.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.className = 'lb-row' + (idx === 0 ? ' top1' : '');
      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      rank.textContent = String(entry.rank || idx + 1);
      const meta = document.createElement('div');
      meta.className = 'lb-meta';
      const sub = document.createElement('span');
      sub.className = 'lb-sub';
      sub.textContent = entry.legacy
        ? t.lbLegacy
        : t.lbMeta(entry.maxCombo || 1, tierName(entry.maxTier || 0), entry.stars || 0);
      meta.appendChild(sub);
      const sc = document.createElement('span');
      sc.className = 'lb-score';
      sc.textContent = String(entry.score);
      row.appendChild(rank);
      row.appendChild(meta);
      row.appendChild(sc);
      lbListEl.appendChild(row);
    });
  }

  function openLeaderboard(tab = null, openerEl = null) {
    captureOverlayOpener(openerEl || lbBtn);
    flushPendingStageClearIfNeeded();
    clearInputState();
    if (tab === 'endless' || tab === 'stage') lbActiveTab = tab;
    else lbActiveTab = gameMode === 'stage' ? 'stage' : 'endless';
    setOverlayVisible(gameOverOverlay, false);
    setOverlayVisible(stageSelectOverlay, false);
    setOverlayVisible(confirmOverlay, false);
    setOverlayVisible(worldOverlay, false);
    setOverlayVisible(leaderboardOverlay, true, lbCloseBtn);
    activeOverlay = 'lb';
    renderLeaderboard();
  }

  function renderWorldModal() {
    const t = tr();
    worldModalTitleEl.textContent = t.worldModalTitle;
    worldModalSubEl.textContent = t.worldModalSub;
    worldGridEl.textContent = '';

    for (const entry of WORLD_MANIFEST) {
      const isCurrent = entry.id === activeWorldId;
      const pv = entry.preview || {};
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'world-card' + (isCurrent ? ' is-active' : '') + (entry.available ? '' : ' is-soon');
      card.dataset.worldId = entry.id;
      card.disabled = !entry.available;
      card.style.background = pv.cardBg || '#181d38';
      card.style.borderColor = isCurrent ? '#ffe270' : (pv.cardBorder || 'rgba(255,255,255,0.2)');
      card.style.color = pv.cardText || '#f4f7ff';
      card.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');

      const preview = document.createElement('div');
      preview.className = 'wcard-preview' + (entry.id === 'nile' ? ' is-pylon' : '');
      preview.style.background = pv.bezelBg || '#121528';
      preview.style.borderColor = pv.bezelBorder || 'rgba(255,255,255,0.16)';

      if (entry.id === 'nile') {
        const frieze = document.createElement('div');
        frieze.className = 'wcard-frieze';
        preview.appendChild(frieze);
      }

      const jar = document.createElement('div');
      jar.className = 'wcard-jar';
      jar.style.background = pv.jarBg || '#090c1c';
      jar.style.borderColor = pv.jarBorder || '#4456a8';
      const orbSizes = [15, 20, 24];
      (pv.orbs || []).forEach((col, idx) => {
        const orb = document.createElement('span');
        orb.className = 'wcard-orb';
        const sz = orbSizes[idx] || 18;
        orb.style.width = `${sz}px`;
        orb.style.height = `${sz}px`;
        orb.style.background = `radial-gradient(circle at 35% 30%, #ffffff55, ${col} 56%, rgba(0,0,0,0.35))`;
        orb.style.borderColor = pv.orbStroke || 'rgba(255,255,255,0.45)';
        if (pv.orbGlow) orb.style.boxShadow = `0 0 8px ${col}`;
        jar.appendChild(orb);
      });
      preview.appendChild(jar);

      const nameEl = document.createElement('div');
      nameEl.className = 'wcard-name';
      nameEl.textContent = entry.name[lang] || entry.name.en;

      const descEl = document.createElement('div');
      descEl.className = 'wcard-desc';
      descEl.style.color = pv.cardMuted || 'rgba(255,255,255,0.75)';
      descEl.textContent = entry.tagline[lang] || entry.tagline.en;

      const badgeEl = document.createElement('span');
      badgeEl.className = 'wcard-badge';
      badgeEl.style.background = pv.badgeBg || '#283163';
      badgeEl.style.color = pv.badgeColor || '#ffffff';
      badgeEl.textContent = isCurrent
        ? t.worldActiveBadge
        : (entry.badge[lang] || entry.badge.en);

      card.appendChild(preview);
      card.appendChild(nameEl);
      card.appendChild(descEl);
      card.appendChild(badgeEl);

      if (entry.available) {
        card.addEventListener('click', () => {
          AudioEngine.unlock();
          if (entry.id === activeWorldId) {
            closeModalOverlay();
            return;
          }
          setWorld(entry.id, { persist: true }).then((ok) => {
            if (ok && activeOverlay === 'world') closeModalOverlay();
          });
        });
      }
      worldGridEl.appendChild(card);
    }
  }

  function openWorldGallery(openerEl = null) {
    captureOverlayOpener(openerEl || worldBtn);
    clearInputState();
    setOverlayVisible(gameOverOverlay, false);
    setOverlayVisible(stageSelectOverlay, false);
    setOverlayVisible(leaderboardOverlay, false);
    setOverlayVisible(confirmOverlay, false);
    renderWorldModal();
    setOverlayVisible(worldOverlay, true, worldCloseBtn);
    activeOverlay = 'world';
  }

  function closeModalOverlay() {
    if (activeOverlay === 'stages' || activeOverlay === 'lb' || activeOverlay === 'world') {
      setOverlayVisible(stageSelectOverlay, false);
      setOverlayVisible(leaderboardOverlay, false);
      setOverlayVisible(worldOverlay, false);
      if (
        (runState === 'STAGE_CLEAR' && clearBonusStepsLeft === 0) ||
        runState === 'STAGE_FAIL' ||
        runState === 'GAME_OVER'
      ) {
        setGameOverOverlayVisible(true);
      } else {
        activeOverlay = null;
        restoreOverlayOpener();
      }
      return;
    }
    if (activeOverlay === 'confirm') {
      setOverlayVisible(confirmOverlay, false);
      pendingModeSwitch = null;
      activeOverlay = null;
      restoreOverlayOpener();
    }
  }

  function commitStageClearOnce() {
    if (stageClearCommitted || gameMode !== 'stage') return;
    stageClearCommitted = true;
    const remMoves = runState === 'STAGE_CLEAR' ? clearBonusStepsLeft : movesLeft;
    const finalScore = score + Math.max(0, remMoves) * STAGE_BONUS_PER_MOVE;
    const stars = Math.max(1, calcStageStars(finalScore, currentStage));
    const runRec = createRunRecord({
      mode: 'stage', stageId: currentStageId, score: finalScore, stars, cleared: true,
      maxTier, maxCombo, dropCount, durationMs: performance.now() - runStartMs, mergeCount, supernovaCount
    });
    ScoreStore.submitRun(runRec).catch(() => {});
  }

  function flushPendingStageClearIfNeeded() {
    if (gameMode === 'stage' && (runState === 'CLEAR_WAIT' || runState === 'STAGE_CLEAR') && !stageClearCommitted) {
      commitStageClearOnce();
    }
  }

  function flushPendingEndlessBestIfNeeded() {
    if (gameMode === 'endless' && !gameOver && best > profile.endlessBest) {
      const cleanBest = clampInt(Math.floor(best), 0, 999999999, 0);
      if (cleanBest > profile.endlessBest) {
        profile.endlessBest = cleanBest;
        saveLegacyBest(cleanBest);
        saveProfile(profile);
      }
    }
  }

  function requestModeSwitch(targetMode, openerEl = null) {
    if (targetMode === gameMode) return;
    if (gameMode === 'stage' && (runState === 'CLEAR_WAIT' || runState === 'STAGE_CLEAR')) {
      flushPendingStageClearIfNeeded();
      switchMode(targetMode);
      return;
    }
    const midRun = (runState === 'PLAYING' || runState === 'SETTLING') && dropCount > 0 && !gameOver;
    if (midRun) {
      captureOverlayOpener(openerEl);
      clearInputState();
      pendingModeSwitch = targetMode;
      setOverlayVisible(stageSelectOverlay, false);
      setOverlayVisible(leaderboardOverlay, false);
      setOverlayVisible(worldOverlay, false);
      setOverlayVisible(confirmOverlay, true, confirmOkBtn);
      activeOverlay = 'confirm';
      return;
    }
    switchMode(targetMode);
  }

  function switchMode(targetMode, stageId = null) {
    flushPendingStageClearIfNeeded();
    flushPendingEndlessBestIfNeeded();
    gameMode = targetMode === 'endless' ? 'endless' : 'stage';
    if (gameMode === 'stage') {
      currentStageId = stageId
        ? clampInt(stageId, 1, 999, 1)
        : clampInt(currentStageId || profile.lastStageId || 1, 1, profile.unlockedStage, 1);
    }
    resetGame();
  }

  function startStage(stageId) {
    flushPendingStageClearIfNeeded();
    flushPendingEndlessBestIfNeeded();
    gameMode = 'stage';
    currentStageId = clampInt(stageId, 1, 999, 1);
    profile.lastStageId = Math.min(profile.unlockedStage, currentStageId);
    saveProfile(profile);
    resetGame();
  }

  function spawnStagePreset(stage) {
    if (!stage || !Array.isArray(stage.preset) || stage.preset.length === 0) return;
    const placed = layoutPresetBalls(stage.preset);
    for (const item of placed) {
      const b = makeBody(item.x, item.y, item.tier, 0, 0, 'normal');
      b.scaleX = 1; b.scaleY = 1; b.wobbleAmp = 0.04; b.age = 2.0;
      bodies.push(b);
      markTierDiscovered(b.tier);
      if (b.tier > maxTier) maxTier = b.tier;
    }
  }

  function resetGame() {
    flushPendingStageClearIfNeeded();
    flushPendingEndlessBestIfNeeded();
    closeAllOverlays();
    bodies = []; particles = []; rings = []; afterimages = []; coreFlashes = []; popups = []; wallFlashes = [];
    getActiveWorld()?.vfx?.onReset?.(vfxHost);
    score = 0; displayScore = 0; best = profile.endlessBest; bestBeforeRun = profile.endlessBest;
    lastLegacyBestSaveMs = -1200; newBestShown = false; maxTier = 0; combo = 0; comboTimer = 0;
    prismTimer = 0; maxCombo = 1; feverMeter = 0; feverTimer = 0; luckyMeter = 0; luckyPopTimer = 0;
    dropCount = 0; mergeCount = 0; supernovaCount = 0; runStartMs = performance.now();
    shakeCharges = 1; nextShakeAt = SHAKE_RECHARGE_STEP;

    currentStage = getStageConfig(currentStageId);
    runState = 'PLAYING'; movesLimit = currentStage.movesLimit; movesLeft = currentStage.movesLimit;
    settleTimer = 0; settleCalmTimer = 0; clearWaitTimer = 0;
    clearBaseScore = 0; clearBonusMoves = 0; clearBonusStepsLeft = 0; clearBonusAcc = 0; clearStepIdx = 0;
    stageClearCommitted = false; failReason = 'moves';

    if (gameMode === 'stage') spawnStagePreset(currentStage);

    currentTier = pickSpawnTier();
    currentKind = (gameMode === 'stage' && currentStage.startKind) ? currentStage.startKind : 'normal';
    nextTier = pickSpawnTier();
    nextKind = 'normal';
    aimX = W / 2; dropCooldown = 0.1; spawnScale = 1;
    clearInputState();
    hitstopTimer = 0; slowMoTimer = 0; screenFlashAlpha = 0; jarPulseTimer = 0;
    trauma = 0; jarTilt = 0; jarTiltVel = 0; shakeTimer = 0;
    AudioEngine.stopShake();
    instrumentEl.style.transform = '';
    shakeBtn.style.transform = '';
    vfxHost.setInstClass('is-prismatic', false, true);
    vfxHost.setInstClass('is-fever', false, true);
    camDipY = 0; camDipVel = 0; sweetFlashTimer = 0; dangerTimer = 0; gameOver = false;

    uiCache.score = ''; uiCache.best = '';
    scoreEl.textContent = '0'; bestEl.textContent = String(best);
    resultModalEl.className = 'modal';
    resStarsEl.style.display = 'none';
    resBreakdownEl.style.display = 'none';
    failProgressWrapEl.style.display = 'none';
    resReplayBtn.style.display = 'none';
    resStagesBtn.style.display = 'none';
    resEndlessBtn.style.display = 'none';
    playAgainBtn.className = 'play-btn';

    applyLanguage();
    updateShakeUI();
    updateStageHUD(true);
    drawNextPreview();
  }

  function fillResultCommonStats() {
    const t = getTierSpec(maxTier);
    goScore.textContent = String(score);
    goBest.textContent = String(
      gameMode === 'endless'
        ? Math.max(best, score, profile.endlessBest)
        : Math.max(score, (profile.stages[String(currentStageId)]?.bestScore) || 0)
    );
    goTierDot.style.background = t.prismatic
      ? 'conic-gradient(#ff6bb5, #ffd166, #4ef2c9, #69a7ff, #c084fc, #ff6bb5)'
      : `radial-gradient(circle at 32% 30%, ${t.hi}, ${t.mid} 55%, ${t.lo})`;
    goTierName.textContent = `T${maxTier + 1}`;
    goCombo.textContent = `x${maxCombo}`;
  }

  function renderStageClearCopy() {
    const t = tr();
    const earned = calcStageStars(score, currentStage);
    const bonus = clearBonusMoves * STAGE_BONUS_PER_MOVE;
    goTitleEl.textContent = t.clearTitle(currentStageId);
    goSub.textContent = t.clearSub(earned);
    resBreakdownEl.textContent = t.clearBreakdown(clearBaseScore, clearBonusMoves, bonus);
    playAgainBtn.textContent = t.nextStageBtn(currentStageId + 1);
  }

  function renderStageFailCopy() {
    const t = tr();
    const target = currentStage.stars[0];
    const gap = Math.max(0, target - score);
    const ratio = Math.max(0, Math.min(1, score / Math.max(1, target)));
    goTitleEl.textContent = failReason === 'overflow' ? t.failOverflowTitle : t.failTitle;
    goSub.textContent = failReason === 'overflow' ? t.failSubOverflow : t.failSubMoves;
    failGapTextEl.textContent = t.failGap(gap);
    failBarFillEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    failBarScoreEl.textContent = String(score);
    failBarGoalEl.textContent = String(target);
    playAgainBtn.textContent = t.retryStageBtn;
  }

  function startStageClear() {
    if (runState === 'STAGE_CLEAR' || gameMode !== 'stage') return;
    runState = 'STAGE_CLEAR'; gameOver = true; shakeTimer = 0;
    AudioEngine.stopShake();
    instrumentEl.style.transform = ''; shakeBtn.style.transform = '';
    clearInputState();
    clearBaseScore = score; clearBonusMoves = movesLeft; clearBonusStepsLeft = movesLeft;
    clearBonusAcc = 0; clearStepIdx = 0;
    commitStageClearOnce();
    updateShakeUI(); updateSpecialPill(); updateStageHUD(true);
    if (clearBonusStepsLeft <= 0) finishStageClear();
  }

  function spawnClearFirework(stepIdx) {
    const fx = 54 + Math.random() * (W - 108);
    const fy = 110 + Math.random() * 240;
    spawnBurst(fx, fy, (stepIdx * 2) % TIERS_PHYS.length, prefersReducedMotion ? 6 : 14, false, true);
    spawnRing(fx, fy, 8, 96, '#ffe066', 3.5, 0.36);
    spawnCoreFlash(fx, fy, 26, '#fff7cc', 0.12);
    spawnPopup(fx, fy - 12, tr().clearBonus(STAGE_BONUS_PER_MOVE), '#ffe875', 21);
    AudioEngine.playClearStep(stepIdx);
  }

  function fastForwardStageClear() {
    if (runState !== 'STAGE_CLEAR' || clearBonusStepsLeft <= 0) return;
    const rem = clearBonusStepsLeft;
    clearBonusStepsLeft = 0; movesLeft = 0; score += rem * STAGE_BONUS_PER_MOVE;
    displayScore = score; scoreEl.textContent = String(score); uiCache.score = String(score);
    spawnPopup(W / 2, H * 0.40, `+${rem * STAGE_BONUS_PER_MOVE}`, '#ffe066', 28);
    spawnBurst(W / 2, H * 0.42, 10, prefersReducedMotion ? 10 : 28, true, true);
    updateStageHUD(true);
    finishStageClear();
  }

  function finishStageClear() {
    const stars = Math.max(1, calcStageStars(score, currentStage));
    AudioEngine.playStageClear(stars);
    trauma = Math.min(1, trauma + 0.35);
    displayScore = score; scoreEl.textContent = String(score); uiCache.score = String(score);
    commitStageClearOnce();
    resultModalEl.className = 'modal theme-clear';
    resStarsEl.style.display = 'flex';
    resStarSpans.forEach((sp, i) => sp.classList.toggle('lit', i < stars));
    resBreakdownEl.style.display = clearBonusMoves > 0 ? 'block' : 'none';
    failProgressWrapEl.style.display = 'none';
    playAgainBtn.className = 'play-btn btn-mint';
    resReplayBtn.style.display = ''; resStagesBtn.style.display = ''; resEndlessBtn.style.display = 'none';
    goBestLabelEl.textContent = tr().best;
    fillResultCommonStats(); renderStageClearCopy(); setGameOverOverlayVisible(true); updateStageHUD(true);
  }

  function endStageFail(reason = 'moves') {
    if (runState === 'STAGE_FAIL' || runState === 'STAGE_CLEAR') return;
    runState = 'STAGE_FAIL'; failReason = reason; gameOver = true; shakeTimer = 0;
    AudioEngine.stopShake();
    instrumentEl.style.transform = ''; shakeBtn.style.transform = '';
    clearInputState(); AudioEngine.playGameOver(); trauma = Math.min(1, trauma + 0.50);
    const runRec = createRunRecord({
      mode: 'stage', stageId: currentStageId, score, stars: 0, cleared: false,
      maxTier, maxCombo, dropCount, durationMs: performance.now() - runStartMs, mergeCount, supernovaCount
    });
    ScoreStore.submitRun(runRec).catch(() => {});
    resultModalEl.className = 'modal theme-fail';
    resStarsEl.style.display = 'none'; resBreakdownEl.style.display = 'none'; failProgressWrapEl.style.display = 'block';
    playAgainBtn.className = 'play-btn';
    resReplayBtn.style.display = 'none'; resStagesBtn.style.display = ''; resEndlessBtn.style.display = '';
    goBestLabelEl.textContent = tr().best;
    fillResultCommonStats(); renderStageFailCopy(); setGameOverOverlayVisible(true);
    updateSpecialPill(); updateShakeUI(); updateStageHUD(true);
  }

  function endGame() {
    if (gameOver || (runState !== 'PLAYING' && runState !== 'SETTLING') || activeOverlay !== null) return;
    if (gameMode === 'stage') {
      if (score >= currentStage.stars[0]) startStageClear();
      else endStageFail('overflow');
      return;
    }
    runState = 'GAME_OVER'; gameOver = true; shakeTimer = 0;
    AudioEngine.stopShake();
    instrumentEl.style.transform = ''; shakeBtn.style.transform = ''; prismTimer = 0;
    vfxHost.setInstClass('is-prismatic', false); vfxHost.setInstClass('is-fever', false);
    clearInputState(); updateComboUI(false, true); AudioEngine.playGameOver(); trauma = Math.min(1, trauma + 0.55);
    const runRec = createRunRecord({
      mode: 'endless', stageId: null, score, stars: 0, cleared: false,
      maxTier, maxCombo, dropCount, durationMs: performance.now() - runStartMs, mergeCount, supernovaCount
    });
    ScoreStore.submitRun(runRec).catch(() => {});
    resultModalEl.className = 'modal';
    resStarsEl.style.display = 'none'; resBreakdownEl.style.display = 'none'; failProgressWrapEl.style.display = 'none';
    playAgainBtn.className = 'play-btn btn-amber';
    resReplayBtn.style.display = 'none'; resStagesBtn.style.display = 'none'; resEndlessBtn.style.display = 'none';
    goTitleEl.textContent = tr().goTitle;
    goSub.textContent = newBestShown ? tr().goSubBest : tr().goSubHighest(tierName(maxTier));
    playAgainBtn.textContent = tr().playAgain;
    fillResultCommonStats(); setGameOverOverlayVisible(true); updateSpecialPill(); updateShakeUI();
  }

  function handleMerge(a, b) {
    if (a.dead || b.dead) return null;
    const mergeInfo = evaluatePairMerge(a, b);
    if (!mergeInfo.canMerge) return null;
    a.dead = true; b.dead = true; mergeCount++;

    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const isWildMerge = mergeInfo.isWildMerge;
    const isHighWild = mergeInfo.wildKind === 'wild_high';
    const hasChargeBonus = a.kind === 'charge' || b.kind === 'charge';
    const baseTier = mergeInfo.baseTier;

    combo = comboTimer > 0 ? combo + 1 : 1;
    comboTimer = 1.7;
    if (combo > maxCombo) maxCombo = combo;

    const world = getActiveWorld();
    world?.vfx?.onMerge?.({ mx, my, combo, tier: baseTier, time, isSupernova: baseTier === TIERS_PHYS.length - 1, VFX_COMBO }, vfxHost);
    updateComboUI(combo >= 2);

    const feverMult = feverTimer > 0 ? 2 : 1;
    const comboMult = 1 + Math.min(combo - 1, 8) * 0.25;
    const chargeMult = hasChargeBonus ? 1.5 : 1;
    const motionScale = prefersReducedMotion ? 0.3 : 1;

    if (baseTier === TIERS_PHYS.length - 1) {
      supernovaCount++;
      markTierDiscovered(TIERS_PHYS.length - 1);
      lightPrism();
      const gained = Math.round(2500 * comboMult * feverMult * chargeMult);
      hitstopTimer = Math.max(hitstopTimer, 0.095 * (prefersReducedMotion ? 0.45 : 1));
      slowMoTimer = prefersReducedMotion ? 0 : 0.25;
      trauma = prefersReducedMotion ? 0.35 : 1;
      camDipVel += 280 * motionScale;
      jarPulseTimer = Math.max(jarPulseTimer, prefersReducedMotion ? 0.16 : 0.48);
      triggerScreenFlash('#ffe082', 0.42, 4.8, true, mx, my);
      spawnCoreFlash(mx, my, 128, '#fff7cc', 0.22);
      addWallFlash('left', 0, my, '#ffd166', 1);
      addWallFlash('right', W, my, '#7cf7ff', 1);
      addWallFlash('bottom', mx, H, '#ffe082', 1);
      AudioEngine.playMerge(10, combo, true);
      spawnBurst(mx, my, 10, 56, true);
      spawnRing(mx, my, 20, 320, '#ffffff', 10, 0.54);
      spawnRing(mx, my, 12, 235, '#ffd166', 6, 0.46);
      spawnRing(mx, my, 6, 170, '#7cf7ff', 4, 0.38);
      addScore(gained, mx, my - 12, formatSupernova(gained), '#fff29c', 24);
      for (const o of bodies) {
        if (o.dead) continue;
        const dx = o.x - mx; const dy = o.y - my; const d = Math.hypot(dx, dy) || 1;
        if (d < 340) {
          const force = (1 - d / 340) * 690;
          const ux = dx / d;
          o.vx += ux * force; o.vy += (dy / d) * force - 190;
          o.omega += (ux >= 0 ? 1 : -1) * (6.2 * (1 - d / 340));
          clampBodySpeed(o);
          triggerSquash(o, 1.36, 0.68, Math.atan2(dy, dx), 0.18);
        }
      }
      return null;
    }

    const nt = Math.min(TIERS_PHYS.length - 1, baseTier + 1);
    markTierDiscovered(baseTier); markTierDiscovered(nt);
    if (nt === TIERS_PHYS.length - 1) lightPrism();
    if (nt > maxTier) {
      maxTier = nt;
      updateEvoStrip();
      if (nt >= 5) spawnPopup(mx, my - 46, `${tierName(nt)}!`, getTierSpec(nt).hi, 18);
    }

    const newBody = makeBody(mx, my, nt, (a.vx + b.vx) * 0.25, Math.min(a.vy, b.vy) * 0.15 - 195);
    newBody.scaleX = 1.68; newBody.scaleY = 0.48; newBody.wobbleAmp = 0.25;
    newBody.joyTimer = 1.05; newBody.flashTimer = 0.16; newBody.age = 0.55;
    bodies.push(newBody);

    const pushRadius = newBody.r * (2.65 + nt * 0.08) * (hasChargeBonus ? 1.15 : 1);
    const baseForce = ((hasChargeBonus ? 260 : 185) + nt * 26) * 1.28;
    for (const o of bodies) {
      if (o.dead || o.id === newBody.id) continue;
      const dx = o.x - mx; const dy = o.y - my; const d = Math.hypot(dx, dy) || 1;
      if (d < pushRadius) {
        const falloff = 1 - d / pushRadius;
        const ux = dx / d; const uy = dy / d;
        const push = falloff * baseForce;
        o.vx += ux * push; o.vy += uy * push - (82 + nt * 5) * falloff;
        o.omega += (ux >= 0 ? 1 : -1) * (3.2 + nt * 0.55) * falloff;
        clampBodySpeed(o);
        triggerSquash(o, 1.26, 0.76, Math.atan2(dy, dx), 0.10);
      }
    }

    if (feverTimer <= 0) {
      feverMeter = Math.min(100, feverMeter + 9 + nt * 2.2 + (combo > 1 ? 6 : 0));
      if (feverMeter >= 100) {
        feverMeter = 0; feverTimer = FEVER_DURATION; trauma = Math.min(1, trauma + 0.45);
        AudioEngine.playFever();
        spawnPopup(W / 2, 190, tr().feverShout, '#ffe066', 28);
        spawnRing(W / 2, H / 2, 30, 320, '#ffe066', 7, 0.60);
      }
    } else {
      feverTimer = Math.min(FEVER_DURATION, feverTimer + 0.35);
    }

    luckyMeter = Math.min(100, luckyMeter + 12 + nt * 2.2 + (combo > 1 ? 5 : 0));
    if (luckyMeter >= 100) triggerLuckyPop();

    const t = getTierSpec(nt);
    let hs = 0; let dip = 42;
    if (nt <= 2) { hs = 0; dip = 36 + nt * 12; }
    else if (nt <= 5) { hs = 0.024 + (nt - 3) * 0.009; dip = 85 + (nt - 3) * 24; }
    else if (nt <= 8) { hs = 0.050 + (nt - 6) * 0.009; dip = 150 + (nt - 6) * 28; triggerScreenFlash(t.mid, 0.24, 14.0, true, mx, my); }
    else { hs = 0.072; dip = 215; triggerScreenFlash(t.hi, 0.30, 11.0, true, mx, my); }
    if (isWildMerge) hs = Math.max(hs, isHighWild ? 0.044 : 0.036);
    if (hasChargeBonus) hs = Math.max(hs, 0.032);
    if (hs > 0) hitstopTimer = Math.max(hitstopTimer, hs * (prefersReducedMotion ? 0.45 : 1));
    camDipVel += dip * motionScale;
    trauma = Math.min(1, trauma + 0.14 + nt * 0.055 + (combo > 1 ? 0.05 : 0) + (hasChargeBonus ? 0.12 : 0));

    if (isWildMerge) AudioEngine.playWildMerge(isHighWild);
    else AudioEngine.playMerge(nt, combo, false);

    spawnCoreFlash(mx, my, newBody.r * 1.48, isWildMerge ? (isHighWild ? '#fff4cc' : '#e6fbff') : '#ffffff', 0.12 + nt * 0.008);
    spawnBurst(mx, my, nt, Math.min(48, 16 + nt * 3 + (hasChargeBonus ? 8 : 0)), false, isWildMerge);
    spawnRing(mx, my, t.r * 0.45, t.r * 2.15, '#ffffff', 3.4 + nt * 0.3, 0.28);
    spawnRing(mx, my, t.r * 0.60, t.r * 3.15, isWildMerge ? (isHighWild ? '#ffd86b' : '#a5f3fc') : (hasChargeBonus ? '#ffe066' : t.mid), 4.0 + nt * 0.32, 0.48);
    if (isHighWild) spawnRing(mx, my, t.r * 0.52, t.r * 2.65, '#fface6', 3.2, 0.38);
    spawnAfterimage(mx, my, t.r, nt, 1.68, 0.48, t.hi, 0.22);
    if (nt >= 5 || combo >= 4 || hasChargeBonus) {
      jarPulseTimer = Math.max(jarPulseTimer, 0.30);
      addWallFlash('left', 0, my, t.mid, 0.72);
      addWallFlash('right', W, my, t.mid, 0.72);
      if (my > H * 0.55) addWallFlash('bottom', mx, H, t.hi, 0.78);
    }

    const gained = Math.round(t.pts * comboMult * feverMult * chargeMult);
    const labelColor = isWildMerge ? (isHighWild ? '#ffe48a' : '#c4f5ff') : (feverTimer > 0 || hasChargeBonus ? '#ffe066' : t.hi);
    addScore(gained, mx, my, `+${gained}`, labelColor, Math.min(28, 17 + nt * 1.0));
    if (isWildMerge) {
      spawnPopup(mx, my - 26, isHighWild ? tr().wildHighPop : tr().wildLowPop, isHighWild ? '#ffe48a' : '#c4f5ff', 18);
    } else if (combo >= 2) {
      if (typeof world?.drawComboPopup === 'function') {
        const tiltDir = combo % 2 === 0 ? -1 : 1;
        spawnPopup(mx, my - 28, tr().combo(combo), combo >= 8 ? '#ffbe6b' : '#ffe37a', Math.min(48, 25 + combo * 1.6), {
          isCombo: true, comboCount: combo,
          echo: combo >= 8 ? '#ff4626' : '#e86a24',
          tilt: tiltDir * (0.095 + Math.min(0.055, combo * 0.004))
        });
      } else {
        spawnPopup(mx, my - 26, tr().combo(combo), combo >= 4 ? '#ff7eb6' : '#ffe066', Math.min(25, 16 + combo * 1.8));
      }
    }
    return newBody;
  }

  function physicsStep(dt) {
    let moveDir = 0;
    if (keys.left && keys.right) moveDir = lastMoveDir;
    else if (keys.left) moveDir = -1;
    else if (keys.right) moveDir = 1;

    if (moveDir !== 0) {
      keyMoveHoldTime = Math.min(0.24, keyMoveHoldTime + dt);
      const tRamp = keyMoveHoldTime / 0.24;
      let aimSpeed = 190 + (460 - 190) * (tRamp * (2 - tRamp));
      if (keys.fine) aimSpeed = 110;
      else if (chargeLevel > 0.05) aimSpeed *= 0.72;
      aimX = clampAim(aimX + moveDir * aimSpeed * dt);
    } else {
      keyMoveHoldTime = 0;
    }

    for (const b of bodies) {
      const gMult = b.kind === 'bouncy' && b.bounceCharges > 0 ? 0.94 : 1;
      b.inContact = false;
      if (b.aftershockDelay > 0) b.aftershockDelay = Math.max(0, b.aftershockDelay - dt);
      if (b.wildRejectCd > 0) b.wildRejectCd = Math.max(0, b.wildRejectCd - dt);
      b.vy += GRAVITY * gMult * dt;
      b.vx *= 0.9988; b.vy *= 0.9988;
      b.x += b.vx * dt; b.y += b.vy * dt; b.angle += b.omega * dt; b.age += dt;
    }

    const merges = [];
    const mergeSet = new Set();
    const pendingSlams = [];
    const ITERS = 8;

    for (let iter = 0; iter < ITERS; iter++) {
      for (const b of bodies) {
        if (b.dead) continue;
        const isBouncy = b.kind === 'bouncy' && b.bounceCharges > 0;
        const wallRest = isBouncy ? 0.86 : 0.36;
        const floorRest = isBouncy ? 0.82 : 0.28;

        if (b.x < b.r) {
          b.x = b.r; b.inContact = true;
          if (b.vx < -45) {
            const impact = -b.vx;
            if (iter === 0) {
              b.omega *= 0.88;
              if (isBouncy) { b.bounceCharges--; AudioEngine.playBouncyBoing(impact, b.bounceCharges); spawnImpactSparks(2, b.y, 1, 0, '#7cf7e4', 6, 150); }
              else AudioEngine.playBoing(impact, b.tier);
              const amt = Math.min(0.36, impact / 1500);
              triggerSquash(b, 1 - amt, 1 + amt, 0, amt * 0.4);
              if (impact > 180) addWallFlash('left', 0, b.y, isBouncy ? '#5ef2d6' : getTierSpec(b.tier).hi, impact / 600);
            }
            b.vx = -b.vx * wallRest;
          } else if (b.vx < 0) b.vx = 0;
        } else if (b.x > W - b.r) {
          b.x = W - b.r; b.inContact = true;
          if (b.vx > 45) {
            const impact = b.vx;
            if (iter === 0) {
              b.omega *= 0.88;
              if (isBouncy) { b.bounceCharges--; AudioEngine.playBouncyBoing(impact, b.bounceCharges); spawnImpactSparks(W - 2, b.y, -1, 0, '#7cf7e4', 6, 150); }
              else AudioEngine.playBoing(impact, b.tier);
              const amt = Math.min(0.36, impact / 1500);
              triggerSquash(b, 1 - amt, 1 + amt, 0, amt * 0.4);
              if (impact > 180) addWallFlash('right', W, b.y, isBouncy ? '#5ef2d6' : getTierSpec(b.tier).hi, impact / 600);
            }
            b.vx = -b.vx * wallRest;
          } else if (b.vx > 0) b.vx = 0;
        }

        if (b.y > H - b.r) {
          b.y = H - b.r; b.inContact = true;
          if (b.vy > 45) {
            const impact = b.vy;
            let useAftershockRest = false;
            if (iter === 0) {
              if (isBouncy && impact > 140) {
                b.bounceCharges--; AudioEngine.playBouncyBoing(impact, b.bounceCharges);
                spawnRing(b.x, H - 2, 6, 44, 'rgba(94, 242, 214, 0.72)', 3, 0.24);
                spawnImpactSparks(b.x, H - 2, 0, -1, '#7cf7e4', 7, 175);
                if (impact > 360) addScore(5, b.x, H - b.r - 12, '+5', '#8fffdf', 13);
              } else AudioEngine.playBoing(impact, b.tier);
              const amt = Math.min(0.38, impact / 1550);
              triggerSquash(b, 1 + amt, 1 - amt, 0, amt * 0.45);
              if (impact > 320) {
                b.impactTimer = 0.28;
                addWallFlash('bottom', b.x, H, isBouncy ? '#5ef2d6' : getTierSpec(b.tier).hi, impact / 700);
                spawnImpactSparks(b.x, H - 2, 0, -1, getTierSpec(b.tier).hi, 5, 130);
              }
              if (!b.slamUsed && b.slamPower > 0.24 && impact > 220) {
                b.slamUsed = true;
                pendingSlams.push({ b, cx: b.x, cy: H - 4, power: b.slamPower, isOver: b.overcharged, mini: false, aftershock: false });
                if (b.overcharged && b.slamAftershock > 0) { useAftershockRest = true; b.aftershockArmed = true; b.aftershockDelay = 0.14; }
              } else if (b.aftershockArmed && b.slamAftershock > 0 && b.aftershockDelay <= 0 && impact > 150) {
                b.slamAftershock = 0; b.aftershockArmed = false;
                pendingSlams.push({ b, cx: b.x, cy: H - 4, power: b.slamPower, isOver: true, mini: false, aftershock: true });
              }
              b.vx *= isBouncy ? 0.96 : 0.91;
              b.omega = b.omega * 0.84 + (b.vx / b.r) * 0.16;
            }
            const effFloorRest = useAftershockRest ? OVERCHARGE_AFTERSHOCK_REST : floorRest;
            b.vy = -Math.min(useAftershockRest ? 540 : 9999, b.vy * effFloorRest);
          } else {
            b.vy = 0;
            if (iter === 0) {
              b.vx *= 0.94;
              const rollRate = Math.abs(b.vx) < 8 ? 0.65 : 2.2;
              b.omega += ((b.vx / b.r) - b.omega) * Math.min(1, rollRate * dt);
              if (Math.abs(b.vx) < 8) { b.vx *= 0.85; if (Math.abs(b.vx) < 0.4) b.vx = 0; }
            }
          }
        }
        if (b.y < b.r) {
          b.y = b.r; b.inContact = true;
          if (b.vy < 0) b.vy = -b.vy * (isBouncy ? 0.7 : 0.25);
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.dead) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.dead) continue;
          const dx = b.x - a.x; const dy = b.y - a.y;
          const minD = a.r + b.r; const distSq = dx * dx + dy * dy;
          const pairInfo = evaluatePairMerge(a, b);
          if (pairInfo.canMerge && distSq <= (minD + 1.8) * (minD + 1.8)) {
            if (!mergeSet.has(a.id) && !mergeSet.has(b.id)) {
              const isSupernovaMerge = pairInfo.baseTier === TIERS_PHYS.length - 1;
              const aSlam = !a.slamUsed && a.slamPower > 0.24;
              const bSlam = !b.slamUsed && b.slamPower > 0.24;
              if (aSlam || bSlam) {
                a.slamUsed = true; b.slamUsed = true;
                if (!isSupernovaMerge) {
                  const slammer = (aSlam && (!bSlam || a.slamPower >= b.slamPower)) ? a : b;
                  pendingSlams.push({ b: slammer, cx: (a.x + b.x) * 0.5, cy: (a.y + b.y) * 0.5, power: slammer.slamPower, isOver: slammer.overcharged, mini: true, aftershock: false, mergePairIds: [a.id, b.id] });
                }
              }
              mergeSet.add(a.id); mergeSet.add(b.id); merges.push([a, b]);
              continue;
            }
          }
          if (distSq >= minD * minD) continue;
          const dist = Math.sqrt(distSq) || 0.0001;
          const nx = dx / dist; const ny = dy / dist;
          const overlap = minD - dist;
          const invA = 1 / a.mass; const invB = 1 / b.mass; const invSum = invA + invB;
          a.inContact = true; b.inContact = true;

          const corr = (Math.max(overlap - 0.14, 0) / invSum) * 0.86;
          a.x -= nx * corr * invA; a.y -= ny * corr * invA;
          b.x += nx * corr * invB; b.y += ny * corr * invB;

          const rvx = b.vx - a.vx; const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal > 0) continue;

          const aBouncy = a.kind === 'bouncy' && a.bounceCharges > 0;
          const bBouncy = b.kind === 'bouncy' && b.bounceCharges > 0;
          const triggerAOver = iter === 0 && !a.slamUsed && a.overcharged && a.slamAftershock > 0 && -velAlongNormal > 180;
          const triggerBOver = iter === 0 && !b.slamUsed && b.overcharged && b.slamAftershock > 0 && -velAlongNormal > 180;
          let rest = Math.abs(velAlongNormal) < 40 ? 0 : ((aBouncy || bBouncy) ? 0.84 : 0.30);
          if (triggerAOver || triggerBOver) rest = Math.max(rest, OVERCHARGE_AFTERSHOCK_REST);
          let jImp = (-(1 + rest) * velAlongNormal) / invSum;
          if (triggerAOver || triggerBOver) {
            const maxJ = 560 / Math.max(invA, invB, 0.0001);
            if (jImp > maxJ) jImp = maxJ;
          }
          a.vx -= jImp * nx * invA; a.vy -= jImp * ny * invA;
          b.vx += jImp * nx * invB; b.vy += jImp * ny * invB;

          const tx = -ny; const ty = nx;
          const vt = rvx * tx + rvy * ty;
          const vtSurf = vt - (a.omega * a.r + b.omega * b.r) * SPIN_COUPLE;
          const invIa = 2 / (a.mass * a.r * a.r); const invIb = 2 / (b.mass * b.r * b.r);
          const torqueGain = 0.32;
          const invSumT = invA + invB + SPIN_COUPLE * torqueGain * (invIa * a.r * a.r + invIb * b.r * b.r);
          const mu = (aBouncy || bBouncy) ? 0.12 : 0.18;
          const jt = Math.max(-jImp * mu, Math.min(jImp * mu, -vtSurf / invSumT));
          a.vx -= jt * tx * invA; a.vy -= jt * ty * invA;
          b.vx += jt * tx * invB; b.vy += jt * ty * invB;
          if (Math.abs(vtSurf) > 2.5 || Math.abs(velAlongNormal) >= 12) {
            a.omega -= jt * a.r * invIa * torqueGain;
            b.omega -= jt * b.r * invIb * torqueGain;
          }

          const blockedWild = pairInfo.blockedWild;
          if (iter === 0 && blockedWild && velAlongNormal < -40) rest = Math.max(rest, 0.56);
          let didWildReject = false;
          if (iter === 0 && blockedWild && blockedWild.wildRejectCd <= 0 && velAlongNormal < -25) {
            didWildReject = true;
            blockedWild.wildRejectCd = 0.9;
            blockedWild.flashTimer = Math.max(blockedWild.flashTimer, 0.14);
            blockedWild.impactTimer = Math.max(blockedWild.impactTimer, 0.28);
            const rcx = a.x + nx * a.r; const rcy = a.y + ny * a.r;
            const isHigh = blockedWild.kind === 'wild_high';
            const rejColor = isHigh ? '#ffd86b' : '#a5f3fc';
            AudioEngine.playWildReject();
            spawnRing(rcx, rcy, 8, blockedWild.r * 1.9, rejColor, 3.0, 0.34);
            spawnImpactSparks(rcx, rcy, blockedWild === a ? -nx : nx, blockedWild === a ? -ny : ny, rejColor, 6, 150);
            spawnPopup(rcx, rcy - 22, tr().wildCapPopup(pairInfo.maxTier), isHigh ? '#ffe48a' : '#c4f5ff', 15);
            triggerSquash(blockedWild, 1.18, 0.84, Math.atan2(ny, nx), 0.08);
          }

          if (iter === 0 && velAlongNormal < -140) {
            const impact = -velAlongNormal;
            const cx = a.x + nx * a.r; const cy = a.y + ny * a.r;
            if (aBouncy || bBouncy) {
              if (aBouncy) a.bounceCharges--;
              if (bBouncy) b.bounceCharges--;
              AudioEngine.playBouncyBoing(impact, Math.min(a.bounceCharges, b.bounceCharges));
              spawnImpactSparks(cx, cy, tx, ty, '#7cf7e4', 6, 175);
              if (impact > 360) spawnPopup(cx, cy - 16, tr().boing, '#8fffdf', 14);
            } else if (!didWildReject) {
              AudioEngine.playBoing(impact, Math.min(a.tier, b.tier));
            }
            const ang = Math.atan2(ny, nx); const amt = Math.min(0.32, impact / 1700);
            triggerSquash(a, 1 - amt, 1 + amt, ang, amt * 0.35);
            triggerSquash(b, 1 - amt, 1 + amt, ang, amt * 0.35);
            if (impact > 270) {
              a.impactTimer = 0.22; b.impactTimer = 0.22;
              spawnImpactSparks(cx, cy, tx, ty, getTierSpec(Math.min(a.tier, b.tier)).hi, 5, 140);
              spawnRing(cx, cy, 4, 24 + amt * 45, 'rgba(255,255,255,0.45)', 2, 0.22);
            }
            if (!a.slamUsed && a.slamPower > 0.24 && impact > 180) {
              a.slamUsed = true; pendingSlams.push({ b: a, cx, cy, power: a.slamPower, isOver: a.overcharged, mini: false, aftershock: false });
              if (a.overcharged && a.slamAftershock > 0) { a.aftershockArmed = true; a.aftershockDelay = 0.14; }
            } else if (a.aftershockArmed && a.slamAftershock > 0 && a.aftershockDelay <= 0 && impact > 150) {
              a.slamAftershock = 0; a.aftershockArmed = false;
              pendingSlams.push({ b: a, cx, cy, power: a.slamPower, isOver: true, mini: false, aftershock: true });
            }
            if (!b.slamUsed && b.slamPower > 0.24 && impact > 180) {
              b.slamUsed = true; pendingSlams.push({ b, cx, cy, power: b.slamPower, isOver: b.overcharged, mini: false, aftershock: false });
              if (b.overcharged && b.slamAftershock > 0) { b.aftershockArmed = true; b.aftershockDelay = 0.14; }
            } else if (b.aftershockArmed && b.slamAftershock > 0 && b.aftershockDelay <= 0 && impact > 150) {
              b.slamAftershock = 0; b.aftershockArmed = false;
              pendingSlams.push({ b, cx, cy, power: b.slamPower, isOver: true, mini: false, aftershock: true });
            }
          }
        }
      }
    }

    const mergedMap = new Map();
    if (merges.length > 0) {
      for (const [a, b] of merges) {
        const nb = handleMerge(a, b);
        if (nb) { mergedMap.set(a.id, nb.id); mergedMap.set(b.id, nb.id); }
      }
      bodies = bodies.filter((b) => !b.dead);
    }

    if (pendingSlams.length > 0) {
      for (const slam of pendingSlams) {
        const excludeId = (slam.mini && slam.mergePairIds) ? (mergedMap.get(slam.mergePairIds[0]) ?? null) : null;
        triggerSlamShockwave(slam.b, slam.cx, slam.cy, slam.power, { isOver: slam.isOver, mini: slam.mini, aftershock: slam.aftershock, excludeId });
      }
    }

    const airDamp = Math.exp(-OMEGA_AIR_DAMP * dt);
    for (const b of bodies) {
      if (b.dead) continue;
      b.omega *= airDamp;
      if (b.inContact) {
        const cDamp = (b.kind === 'bouncy' && b.bounceCharges > 0) ? OMEGA_CONTACT_DAMP * 0.5 : OMEGA_CONTACT_DAMP;
        b.omega *= Math.exp(-cDamp * dt);
      }
      if (b.omega > MAX_OMEGA) b.omega = MAX_OMEGA;
      else if (b.omega < -MAX_OMEGA) b.omega = -MAX_OMEGA;
      if (Math.abs(b.omega) < OMEGA_STOP_EPS) {
        b.omega *= 0.92;
        if (Math.abs(b.omega) < 0.004) b.omega = 0;
      }
      if (b.dizzyCd > 0) b.dizzyCd = Math.max(0, b.dizzyCd - dt);
      const absW = Math.abs(b.omega);
      if (b.dizzyTimer > 0) {
        b.dizzyTimer -= dt;
        if (absW >= DIZZY_OMEGA_MIN) b.dizzyTimer = Math.min(DIZZY_MAX_DUR, b.dizzyTimer + (absW - DIZZY_OMEGA_MIN) * dt * 0.28);
        if (b.dizzyTimer <= 0) { b.dizzyTimer = 0; b.dizzyMeter = 0; b.dizzyCd = DIZZY_COOLDOWN; }
      } else if (b.dizzyCd <= 0 && absW >= DIZZY_OMEGA_MIN) {
        b.dizzyMeter += (absW - DIZZY_OMEGA_MIN) * dt * DIZZY_ACCUM_RATE;
        if (b.dizzyMeter >= 1.0) { b.dizzyMeter = 0; b.dizzyTimer = DIZZY_DUR; AudioEngine.playDizzy(); }
      } else {
        b.dizzyMeter = Math.max(0, b.dizzyMeter - 0.6 * dt);
      }
    }

    if (runState === 'PLAYING' || runState === 'SETTLING') {
      let anyDanger = false;
      for (const b of bodies) {
        b.inDanger = !shakeTimer && b.age > 1.2 && b.y - b.r < DANGER_Y;
        if (b.inDanger) anyDanger = true;
      }
      if (anyDanger) { dangerTimer += dt; if (dangerTimer >= 2.2) endGame(); }
      else dangerTimer = Math.max(0, dangerTimer - dt * 1.6);
    } else {
      dangerTimer = 0;
    }
  }

  function visualUpdate(dt) {
    time += dt;
    if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dt);
    if (bufferedDrop) {
      bufferedDrop.timer -= dt;
      if (dropCooldown <= 0 && !gameOver) {
        const queued = bufferedDrop; bufferedDrop = null; aimX = clampAim(queued.x);
        dropJelly(queued.power, queued.isOvercharge);
      } else if (bufferedDrop.timer <= 0 || gameOver) bufferedDrop = null;
    }
    spawnScale += (1 - spawnScale) * Math.min(1, dt * 14);

    const gameplayPaused = activeOverlay !== null && !gameOver;
    if (!gameplayPaused) {
      if (gameMode === 'stage' && !gameOver) {
        if ((runState === 'PLAYING' || runState === 'SETTLING') && score >= currentStage.stars[0]) {
          runState = 'CLEAR_WAIT'; clearWaitTimer = 0; clearInputState();
          updateShakeUI(); updateSpecialPill(); updateStageHUD();
        } else if (runState === 'CLEAR_WAIT') {
          clearWaitTimer += dt;
          let maxSpd = 0;
          for (const b of bodies) { const sp = Math.hypot(b.vx, b.vy); if (sp > maxSpd) maxSpd = sp; }
          if (clearWaitTimer >= 0.85 || (clearWaitTimer >= 0.22 && comboTimer <= 0.35 && maxSpd < 90)) startStageClear();
        } else if (runState === 'SETTLING') {
          settleTimer += dt;
          let maxSpd = 0; let maxW = 0;
          for (const b of bodies) {
            const sp = Math.hypot(b.vx, b.vy); if (sp > maxSpd) maxSpd = sp;
            const aw = Math.abs(b.omega); if (aw > maxW) maxW = aw;
          }
          if (comboTimer <= 0 && maxSpd < 22 && maxW < 0.8) settleCalmTimer += dt;
          else settleCalmTimer = 0;
          if ((settleTimer >= 0.45 && settleCalmTimer >= 0.25) || settleTimer >= STAGE_SETTLE_MAX_SEC) {
            if (score >= currentStage.stars[0]) startStageClear();
            else endStageFail('moves');
          }
        }
      } else if (activeOverlay === null && gameMode === 'stage' && runState === 'STAGE_CLEAR' && clearBonusStepsLeft > 0) {
        clearBonusAcc += dt;
        while (clearBonusAcc >= STAGE_CLEAR_STEP_SEC && clearBonusStepsLeft > 0) {
          clearBonusAcc -= STAGE_CLEAR_STEP_SEC;
          clearBonusStepsLeft--; movesLeft = Math.max(0, movesLeft - 1); score += STAGE_BONUS_PER_MOVE;
          spawnClearFirework(clearStepIdx++);
          if (clearBonusStepsLeft === 0) { finishStageClear(); break; }
        }
      }
    }

    const chargeDelay = activePointerType === 'touch' ? TOUCH_CHARGE_DELAY : (keyDropHeld ? KEY_CHARGE_DELAY : MOUSE_CHARGE_DELAY);
    if (holdActive && !pointerCanceled && !gameOver && !shakeTimer && runState === 'PLAYING' && activeOverlay === null && dropCooldown <= 0.08) {
      holdTime += dt;
      const chargeTime = holdTime - chargeDelay;
      if (chargeTime > 0) {
        const sweetEnd = CHARGE_FULL_TIME + CHARGE_SWEET_HOLD;
        const overEnd = sweetEnd + OVERCHARGE_DUR;
        if (chargeTime <= CHARGE_FULL_TIME) {
          chargeLevel = chargeTime / CHARGE_FULL_TIME;
          if (!chargeStartHapticDone && chargeLevel >= 0.05) { chargeStartHapticDone = true; haptic(8); }
        } else if (chargeTime <= sweetEnd) {
          chargeLevel = 1.0;
          if (!chargeReadyPlayed) {
            chargeReadyPlayed = true; sweetFlashTimer = 0.28; AudioEngine.playChargeReady(); haptic(18);
            const sx0 = clampAim(aimX, currentTier, currentKind);
            const sy0 = getSpawnY(currentTier, currentKind);
            const sr0 = getPreviewRadius(currentTier, currentKind);
            spawnRing(sx0, sy0, sr0 * 0.9, sr0 + 26, '#ffe885', 3.2, 0.30);
          }
        } else if (chargeTime < overEnd) {
          const overT = (chargeTime - sweetEnd) / OVERCHARGE_DUR;
          chargeLevel = 1.0 + overT * (OVERCHARGE_MAX_LEVEL - 1.0);
          if (!overchargeWarnPlayed) { overchargeWarnPlayed = true; haptic([12, 24, 16]); }
          AudioEngine.updateOverchargeHum(overT);
          overchargeSparkTimer -= dt;
          if (overchargeSparkTimer <= 0) {
            overchargeSparkTimer = 0.055;
            const hx = clampAim(aimX, currentTier, currentKind);
            const hy = getSpawnY(currentTier, currentKind);
            const hr = getPreviewRadius(currentTier, currentKind);
            const count = prefersReducedMotion ? 1 : 2;
            for (let k = 0; k < count; k++) {
              const ang = Math.random() * Math.PI * 2; const spd = 75 + Math.random() * 110;
              pushCapped(particles, {
                x: hx + Math.cos(ang) * (hr + 4), y: hy + Math.sin(ang) * (hr + 4),
                vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45,
                r: 2.0 + Math.random() * 2.4, color: k === 0 ? '#ff4d7d' : '#ffa94d',
                star: false, shape: 'streak', rot: 0, vrot: 0, life: 0, maxLife: 0.22 + Math.random() * 0.14
              }, MAX_PARTICLES);
            }
          }
        } else {
          const pid = activePointerId;
          AudioEngine.syncCharge(0); AudioEngine.stopOverchargeHum(); releaseCaptureSafe(pid);
          pointerDragging = false; activePointerId = null; activePointerType = null; keyDropHeld = false;
          holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
          chargeStartHapticDone = false; overchargeWarnPlayed = false; overchargeSparkTimer = 0;
          updateHintKeyHighlights();
          requestDrop(OVERCHARGE_MAX_LEVEL, true);
        }
      }
    } else {
      chargeLevel = Math.max(0, chargeLevel - dt * 9);
      if (overchargeWarnPlayed || AudioEngine.overchargeNodes) {
        overchargeWarnPlayed = false; overchargeSparkTimer = 0; AudioEngine.stopOverchargeHum();
      }
    }
    AudioEngine.syncCharge(holdActive && !pointerCanceled && !overchargeWarnPlayed ? chargeLevel : 0);

    if (sweetFlashTimer > 0) sweetFlashTimer = Math.max(0, sweetFlashTimer - dt);
    if (screenFlashAlpha > 0) screenFlashAlpha = Math.max(0, screenFlashAlpha - screenFlashDecay * dt);
    if (jarPulseTimer > 0) jarPulseTimer = Math.max(0, jarPulseTimer - dt);

    if (!gameplayPaused) {
      if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) combo = 0; }
      if (feverTimer > 0) feverTimer = Math.max(0, feverTimer - dt);
      if (prismTimer > 0) {
        prismTimer = Math.max(0, prismTimer - dt);
        if (prismTimer === 0) vfxHost.setInstClass('is-prismatic', false);
      }
    }
    if (luckyPopTimer > 0) luckyPopTimer = Math.max(0, luckyPopTimer - dt);

    getActiveWorld()?.vfx?.update?.(dt, buildVfxState(), vfxHost);
    updateComboUI(false);
    updateFeverUI();
    updateLuckyUI();
    if (gameMode === 'stage') updateStageHUD();

    trauma = Math.max(0, trauma - dt * 1.85);
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
      const phase = Math.PI * Math.min(1, (SHAKE_DURATION - shakeTimer) / (SHAKE_DURATION - SHAKE_REBOUND));
      jarTilt = shakeTimer > SHAKE_REBOUND ? 1.48 * Math.sin(phase) * Math.sin(2 * phase) : 0;
      const t = Math.max(0, 1 - shakeTimer / SHAKE_REBOUND);
      const rebound = -0.09 * Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t) * (1 - 0.6 * t);
      const swing = 1 - Math.pow(Math.cos(phase), 8);
      const animate = shakeTimer > 0 && !prefersReducedMotion;
      instrumentEl.style.transform = animate
        ? `translateX(${(6 * jarTilt).toFixed(2)}%) rotate(${jarTilt.toFixed(4)}rad) scale(${(1 - 0.14 * swing + rebound).toFixed(4)})`
        : '';
      shakeBtn.style.transform = animate
        ? `translateX(${(5 * jarTilt).toFixed(2)}px) rotate(${(3 * jarTilt).toFixed(2)}deg) scale(${(1 - 0.06 * swing + rebound).toFixed(4)})`
        : '';
      if (shakeTimer === 0) { jarTilt = 0; jarTiltVel = 0; AudioEngine.stopShake(); updateShakeUI(); }
    } else {
      const tiltAcc = -180 * jarTilt - 18 * jarTiltVel;
      jarTiltVel += tiltAcc * dt; jarTilt += jarTiltVel * dt;
    }

    const dipAcc = -360 * camDipY - 22 * camDipVel;
    camDipVel += dipAcc * dt; camDipY += camDipVel * dt;
    if (Math.abs(camDipY) < 0.02 && Math.abs(camDipVel) < 0.05) { camDipY = 0; camDipVel = 0; }

    if (displayScore < score) {
      displayScore += Math.max(1, Math.ceil((score - displayScore) * Math.min(1, dt * 18)));
      if (displayScore > score) displayScore = score;
    } else if (displayScore > score) displayScore = score;
    const scoreStr = String(displayScore);
    if (uiCache.score !== scoreStr) { scoreEl.textContent = scoreStr; uiCache.score = scoreStr; uiDomWrites++; }
    const bestStr = String(best);
    if (uiCache.best !== bestStr) { bestEl.textContent = bestStr; uiCache.best = bestStr; uiDomWrites++; }
    updateWorldFoot();

    const allowGlance = bodies.length <= 25 && !prefersReducedMotion;
    for (const b of bodies) {
      b.scaleVelX += ((1 - b.scaleX) * 440 - b.scaleVelX * 9.0) * dt;
      b.scaleVelY += ((1 - b.scaleY) * 440 - b.scaleVelY * 9.0) * dt;
      b.scaleX = Math.max(0.46, Math.min(1.72, b.scaleX + b.scaleVelX * dt));
      b.scaleY = Math.max(0.46, Math.min(1.72, b.scaleY + b.scaleVelY * dt));
      b.wobblePhase += dt * (11.5 + b.wobbleAmp * 18);
      b.wobbleAmp *= Math.pow(0.08, dt);
      if (b.joyTimer > 0) b.joyTimer -= dt;
      if (b.impactTimer > 0) b.impactTimer -= dt;
      if (b.flashTimer > 0) b.flashTimer -= dt;
      if (b.blinking > 0) b.blinking -= dt;
      else {
        b.blinkTimer -= dt;
        if (b.blinkTimer <= 0) { b.blinking = 0.13; b.blinkTimer = 2.0 + Math.random() * 3.8; }
      }

      if (allowGlance && !isWildKind(b.kind) && !b.inDanger && b.dizzyTimer <= 0 && b.impactTimer <= 0 && b.joyTimer <= 0) {
        b.lookTimer -= dt;
        if (b.lookTimer <= 0) {
          b.lookTimer = 1.35 + Math.random() * 0.4;
          let bestD2 = 260 * 260; let targetDx = 0; let targetDy = 0; let found = false;
          for (let j = 0; j < bodies.length; j++) {
            const o = bodies[j];
            if (o.dead || o.id === b.id || isWildKind(o.kind) || o.tier !== b.tier) continue;
            const ddx = o.x - b.x; const ddy = o.y - b.y; const d2 = ddx * ddx + ddy * ddy;
            if (d2 > 1 && d2 < bestD2) { bestD2 = d2; targetDx = ddx; targetDy = ddy; found = true; }
          }
          if (found) {
            const invD = 1 / Math.sqrt(bestD2);
            const rot = -b.angle * 0.65; const cs = Math.cos(rot); const sn = Math.sin(rot);
            const mag = b.r * 0.042;
            b.lookTargetX = (targetDx * invD * cs - targetDy * invD * sn) * mag;
            b.lookTargetY = (targetDx * invD * sn + targetDy * invD * cs) * mag;
          } else { b.lookTargetX = 0; b.lookTargetY = 0; }
        }
        const lerpK = Math.min(1, dt * 8);
        b.lookX += (b.lookTargetX - b.lookX) * lerpK;
        b.lookY += (b.lookTargetY - b.lookY) * lerpK;
      } else {
        b.lookTargetX = 0; b.lookTargetY = 0;
        const decay = Math.max(0, 1 - dt * 10);
        b.lookX *= decay; b.lookY *= decay;
      }
    }

    for (const wf of wallFlashes) wf.life += dt;
    wallFlashes = wallFlashes.filter((wf) => wf.life < wf.maxLife);

    for (const p of particles) {
      p.life += dt;
      if (p.ember) { p.vy -= 240 * dt; p.vx *= 0.965; p.x += (p.vx + Math.sin(time * p.freq + p.phase) * 34) * dt; }
      else { p.vy += 760 * dt; p.vx *= 0.985; p.x += p.vx * dt; }
      p.y += p.vy * dt; p.rot += p.vrot * dt;
      if (p.x < p.r) { p.x = p.r; p.vx = -p.vx * 0.52; }
      if (p.x > W - p.r) { p.x = W - p.r; p.vx = -p.vx * 0.52; }
      if (!p.ember && p.y > H - p.r) { p.y = H - p.r; p.vy = -p.vy * 0.45; }
    }
    particles = particles.filter((p) => p.life < p.maxLife);

    for (const rg of rings) {
      rg.life += dt;
      const t = rg.life / rg.maxLife;
      rg.r = rg.startR + (rg.endR - rg.startR) * (1 - Math.pow(1 - t, 3));
    }
    rings = rings.filter((rg) => rg.life < rg.maxLife);

    for (const ai of afterimages) ai.life += dt;
    afterimages = afterimages.filter((ai) => ai.life < ai.maxLife);
    for (const cf of coreFlashes) cf.life += dt;
    coreFlashes = coreFlashes.filter((cf) => cf.life < cf.maxLife);

    for (const pop of popups) {
      pop.life += dt; pop.y += pop.vy * dt; pop.vy *= pop.isCombo ? 0.80 : 0.93;
    }
    popups = popups.filter((pop) => pop.life < pop.maxLife);
  }

  function findLandingY(x, tier, kind = 'normal') {
    const r = getPreviewRadius(tier, kind);
    let bestY = H - r;
    for (const b of bodies) {
      const dx = Math.abs(x - b.x);
      const sumR = r + b.r;
      if (dx < sumR) {
        const contactY = b.y - Math.sqrt(sumR * sumR - dx * dx);
        if (contactY < bestY && contactY >= 20) bestY = contactY;
      }
    }
    return bestY;
  }

  function traceJellyBlob(g, r, wobblePhase, wobbleAmp, cx = 0, cy = 0, newPath = true) {
    if (newPath) g.beginPath();
    if (!wobbleAmp || wobbleAmp < 0.008) {
      g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2); return;
    }
    for (let i = 0; i < BLOB_N; i++) {
      const a = (Math.PI * 2 * i) / BLOB_N;
      const mod = Math.cos(a * 2 - wobblePhase) * wobbleAmp * 0.65 + Math.sin(a * 3 + wobblePhase * 1.25) * wobbleAmp * 0.35;
      const rr = r * (1 + mod);
      blobX[i] = cx + Math.cos(a) * rr; blobY[i] = cy + Math.sin(a) * rr;
    }
    const last = BLOB_N - 1;
    g.moveTo((blobX[last] + blobX[0]) * 0.5, (blobY[last] + blobY[0]) * 0.5);
    for (let i = 0; i < BLOB_N; i++) {
      const nxt = (i + 1) % BLOB_N;
      g.quadraticCurveTo(blobX[i], blobY[i], (blobX[i] + blobX[nxt]) * 0.5, (blobY[i] + blobY[nxt]) * 0.5);
    }
    g.closePath();
  }

  function drawHighlight(g, r, hlType, angle, vx, vy, id, minimal) {
    const refX = Math.max(-r * 0.06, Math.min(r * 0.06, Math.sin(angle) * r * 0.032 + vx * r * 0.000045));
    const refY = Math.max(-r * 0.06, Math.min(r * 0.06, (Math.cos(angle) - 1) * r * 0.025 + vy * r * 0.000045));
    const breathe = minimal ? 1 : (0.9 + 0.1 * Math.sin(time * 2.2 + id * 1.7));
    g.save();
    g.translate(refX, refY);
    if (hlType === 'drop') {
      g.fillStyle = `rgba(255, 255, 255, ${(0.84 * breathe).toFixed(3)})`;
      g.beginPath(); g.arc(-r * 0.33, -r * 0.35, Math.max(1.8, r * 0.16), 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(255, 255, 255, ${(0.66 * breathe).toFixed(3)})`;
      g.beginPath(); g.arc(-r * 0.50, -r * 0.12, Math.max(1.1, r * 0.07), 0, Math.PI * 2); g.fill();
    } else if (hlType === 'crescent') {
      g.save(); g.translate(-r * 0.28, -r * 0.32); g.rotate(-0.66);
      g.strokeStyle = `rgba(255, 255, 255, ${(0.78 * breathe).toFixed(3)})`;
      g.lineWidth = Math.max(2, r * 0.12); g.lineCap = 'round';
      g.beginPath(); g.arc(0, r * 0.22, r * 0.36, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
      g.restore();
      g.fillStyle = `rgba(255, 255, 255, ${(0.82 * breathe).toFixed(3)})`;
      g.beginPath(); g.arc(-r * 0.54, -r * 0.06, Math.max(1.2, r * 0.062), 0, Math.PI * 2); g.fill();
    } else if (hlType === 'doubleArc') {
      g.strokeStyle = `rgba(255, 255, 255, ${(0.78 * breathe).toFixed(3)})`;
      g.lineWidth = Math.max(2, r * 0.09); g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, r * 0.68, Math.PI * 1.06, Math.PI * 1.38); g.stroke();
      g.strokeStyle = `rgba(255, 255, 255, ${(0.46 * breathe).toFixed(3)})`;
      g.lineWidth = Math.max(1.4, r * 0.055);
      g.beginPath(); g.arc(0, 0, r * 0.54, Math.PI * 1.14, Math.PI * 1.44); g.stroke();
      g.fillStyle = `rgba(255, 255, 255, ${(0.88 * breathe).toFixed(3)})`;
      g.beginPath(); g.arc(-r * 0.58, -r * 0.05, Math.max(1.3, r * 0.055), 0, Math.PI * 2); g.fill();
    } else {
      g.save(); g.rotate(-0.62);
      g.fillStyle = `rgba(255, 255, 255, ${(0.46 * breathe).toFixed(3)})`;
      g.beginPath(); g.ellipse(-r * 0.05, -r * 0.44, r * 0.40, r * 0.11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(255, 245, 195, ${(0.34 * breathe).toFixed(3)})`;
      g.beginPath(); g.ellipse(r * 0.12, -r * 0.34, r * 0.24, r * 0.055, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      const sSize = r * (0.125 + 0.025 * Math.sin(time * 4.2 + id));
      drawStar(g, -r * 0.42, -r * 0.42, sSize, time * 0.8 + id * 0.3, `rgba(255, 255, 255, ${(0.92 * breathe).toFixed(3)})`);
    }
    g.restore();
  }

  function drawDizzySpirals(g, ex, ey, eyeR, phase, ink = '#241432') {
    g.lineWidth = Math.max(1.2, eyeR * 0.28);
    g.strokeStyle = ink; g.lineCap = 'round';
    const maxR = eyeR * 1.18; const steps = 16; const maxT = Math.PI * 4;
    for (let s = 0; s < 2; s++) {
      const ox = s === 0 ? -ex : ex;
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps; const a = u * maxT + phase; const rr = u * maxR;
        const px = ox + Math.cos(a) * rr; const py = ey + Math.sin(a) * rr;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
    }
  }

  function drawDizzyOrbitStars(g, r, phase) {
    const oy = -r * 1.04; const rx = r * 0.60; const ry = r * 0.20;
    const starR = Math.max(5.5, r * 0.22);
    for (let i = 0; i < 2; i++) {
      const a = phase + i * Math.PI;
      const sx = Math.cos(a) * rx; const sy = oy + Math.sin(a) * ry;
      const depth = 0.80 + 0.28 * Math.sin(a);
      drawStar(g, sx, sy, starR * depth + 1.4, a * 0.8, 'rgba(20, 12, 34, 0.72)');
      drawStar(g, sx, sy, starR * depth, a * 0.8, i === 0 ? '#ffe866' : '#8ef7ff');
    }
  }

  function drawTierEyes(g, eyeType, ex, ey, eyeR, lookX, lookY, tier, ink = '#241432') {
    const lx = lookX; const ly = lookY;
    g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
    if (eyeType === 'dot') {
      const dr = eyeR * 0.94;
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx;
        g.beginPath(); g.arc(ox, ey + ly, dr, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(ox - dr * 0.3, ey + ly - dr * 0.32, dr * 0.36, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink;
      }
    } else if (eyeType === 'happyArc') {
      g.lineWidth = Math.max(1.6, eyeR * 0.42);
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx * 0.6;
        g.beginPath(); g.arc(ox, ey + ly + eyeR * 0.36, eyeR * 0.95, Math.PI * 1.14, Math.PI * 1.86); g.stroke();
      }
    } else if (eyeType === 'bigRound') {
      const br = eyeR * 1.18;
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx;
        g.beginPath(); g.arc(ox, ey + ly, br, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(ox - br * 0.3, ey + ly - br * 0.3, br * 0.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink;
      }
    } else if (eyeType === 'coolTilt') {
      g.lineWidth = Math.max(1.4, eyeR * 0.34);
      for (let s = 0; s < 2; s++) {
        const dir = s === 0 ? -1 : 1; const ox = dir * ex + lx;
        g.beginPath(); g.arc(ox, ey + ly + eyeR * 0.1, eyeR * 0.92, 0.05, Math.PI - 0.05); g.fill();
        g.beginPath(); g.moveTo(ox - eyeR * 1.05, ey - eyeR * 0.72 + dir * eyeR * 0.2); g.lineTo(ox + eyeR * 1.05, ey - eyeR * 0.72 - dir * eyeR * 0.2); g.stroke();
      }
    } else if (eyeType === 'starGlint') {
      const sr = eyeR * 1.1;
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx;
        g.beginPath(); g.arc(ox, ey + ly, sr, 0, Math.PI * 2); g.fill();
        drawStar(g, ox - sr * 0.12, ey + ly - sr * 0.14, sr * 0.62, 0, '#fff7b8');
        g.fillStyle = ink;
      }
    } else if (eyeType === 'sleepy') {
      g.lineWidth = Math.max(1.5, eyeR * 0.36);
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx * 0.65;
        g.beginPath(); g.arc(ox, ey + ly, eyeR * 0.92, 0.12, Math.PI - 0.12); g.fill();
        g.beginPath(); g.moveTo(ox - eyeR * 1.15, ey + ly + eyeR * 0.04); g.lineTo(ox + eyeR * 1.15, ey + ly + eyeR * 0.04); g.stroke();
      }
    } else if (eyeType === 'watery') {
      const wr = eyeR * 1.16;
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx;
        g.beginPath(); g.arc(ox, ey + ly, wr, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(ox - wr * 0.28, ey + ly - wr * 0.32, wr * 0.38, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(ox + wr * 0.32, ey + ly + wr * 0.32, wr * 0.22, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink;
      }
    } else if (eyeType === 'catSharp') {
      for (let s = 0; s < 2; s++) {
        const dir = s === 0 ? -1 : 1; const ox = dir * ex + lx;
        g.save(); g.translate(ox, ey + ly); g.rotate(dir * -0.18);
        g.beginPath(); g.ellipse(0, 0, eyeR * 1.15, eyeR * 0.88, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f5d0fe';
        g.beginPath(); g.ellipse(0, 0, eyeR * 0.26, eyeR * 0.72, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink; g.restore();
      }
    } else if (eyeType === 'droopySweet') {
      g.lineWidth = Math.max(1.5, eyeR * 0.32);
      for (let s = 0; s < 2; s++) {
        const dir = s === 0 ? -1 : 1; const ox = dir * ex + lx;
        g.beginPath(); g.arc(ox, ey + ly + eyeR * 0.08, eyeR * 1.05, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(ox - eyeR * 0.32, ey + ly - eyeR * 0.24, eyeR * 0.38, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink;
        g.beginPath(); g.moveTo(ox - dir * eyeR * 0.9, ey - eyeR * 1.05); g.quadraticCurveTo(ox, ey - eyeR * 1.25, ox + dir * eyeR * 1.05, ey - eyeR * 0.72); g.stroke();
      }
    } else if (eyeType === 'starPupil') {
      const pr = eyeR * 1.15;
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx;
        g.beginPath(); g.arc(ox, ey + ly, pr, 0, Math.PI * 2); g.fill();
        drawStar(g, ox, ey + ly, pr * 0.74, 0, '#ffe066');
        g.fillStyle = ink;
      }
    } else {
      const pr = eyeR * 1.18; const hue = (time * 95 + tier * 20) % 360;
      for (let s = 0; s < 2; s++) {
        const ox = (s === 0 ? -ex : ex) + lx;
        g.fillStyle = ink; g.beginPath(); g.arc(ox, ey + ly, pr, 0, Math.PI * 2); g.fill();
        drawStar(g, ox, ey + ly, pr * 0.80, time * 1.6, `hsl(${(hue + s * 80) % 360}, 96%, 80%)`);
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ox - pr * 0.3, ey + ly - pr * 0.32, pr * 0.24, 0, Math.PI * 2); g.fill();
      }
    }
  }

  function drawTierMouth(g, mouthType, r, my, ink = '#241432') {
    g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
    g.lineWidth = Math.max(1.3, r * 0.068);
    if (mouthType === 'smallO') { g.beginPath(); g.arc(0, my + r * 0.02, r * 0.075, 0, Math.PI * 2); g.stroke(); }
    else if (mouthType === 'catW') {
      const mw = r * 0.095;
      g.beginPath(); g.arc(-mw, my - r * 0.01, mw, 0.15, Math.PI - 0.1); g.arc(mw, my - r * 0.01, mw, 0.1, Math.PI - 0.15); g.stroke();
    } else if (mouthType === 'halfMoon') {
      g.beginPath(); g.arc(0, my - r * 0.03, r * 0.13, 0, Math.PI); g.closePath(); g.fill();
    } else if (mouthType === 'smirk') {
      g.beginPath(); g.moveTo(-r * 0.11, my + r * 0.02); g.quadraticCurveTo(r * 0.02, my + r * 0.07, r * 0.13, my - r * 0.04); g.stroke();
    } else if (mouthType === 'openHappy') {
      g.beginPath(); g.arc(0, my - r * 0.03, r * 0.145, 0.05, Math.PI - 0.05); g.closePath(); g.fill();
      g.fillStyle = '#ff9cb5'; g.beginPath(); g.arc(0, my + r * 0.07, r * 0.075, Math.PI * 0.1, Math.PI * 0.9); g.fill();
    } else if (mouthType === 'wave') {
      const w = r * 0.14;
      g.beginPath(); g.moveTo(-w, my + r * 0.02); g.quadraticCurveTo(-w * 0.5, my - r * 0.06, 0, my + r * 0.02); g.quadraticCurveTo(w * 0.5, my + r * 0.09, w, my + r * 0.01); g.stroke();
    } else if (mouthType === 'softSmile') {
      g.beginPath(); g.arc(0, my - r * 0.04, r * 0.11, 0.25, Math.PI - 0.25); g.stroke();
    } else if (mouthType === 'sideSmirk') {
      g.beginPath(); g.moveTo(-r * 0.08, my + r * 0.01); g.quadraticCurveTo(r * 0.06, my + r * 0.09, r * 0.15, my - r * 0.05); g.stroke();
    } else if (mouthType === 'sweetArc') {
      g.beginPath(); g.arc(0, my - r * 0.06, r * 0.14, 0.22, Math.PI - 0.22); g.stroke();
    } else if (mouthType === 'bigGrin') {
      g.beginPath(); g.arc(0, my - r * 0.05, r * 0.16, 0.04, Math.PI - 0.04); g.closePath(); g.fill();
      g.fillStyle = '#ff9eb0'; g.beginPath(); g.ellipse(0, my + r * 0.04, r * 0.085, r * 0.045, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath(); g.arc(0, my - r * 0.06, r * 0.18, 0.05, Math.PI - 0.05); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(-r * 0.11, my - r * 0.05, r * 0.22, r * 0.045);
    }
  }

  // 16 reusable parameterized Canvas 2D silhouette primitives (zero blur filter)
  function drawSilhouetteOrbiter(g, r, orbCfg, opts) {
    if (!orbCfg || !orbCfg.count || opts.guide || opts.locked) return;
    const count = Math.max(1, Math.min(3, orbCfg.count | 0));
    const speed = orbCfg.speed || 1.6;
    const frozen = prefersReducedMotion || opts.preview || opts.allowMicroAnim === false;
    const phase = frozen ? 0.55 : (time * speed + (opts.id || 0) * 1.1);
    const orbitR = r * 1.14;
    const dotR = Math.max(1.8, r * (opts.preview ? 0.14 : 0.085));
    const col = orbCfg.color || '#fff3a1';
    for (let i = 0; i < count; i++) {
      const a = phase + (i * Math.PI * 2) / count;
      const ox = Math.cos(a) * orbitR;
      const oy = Math.sin(a) * orbitR * 0.42 - r * 0.18;
      if (opts.retroStyle) {
        g.fillStyle = '#262033'; g.beginPath(); g.arc(ox, oy, dotR + 0.9, 0, Math.PI * 2); g.fill();
      }
      drawStar(g, ox, oy, dotR * 1.35, a * 0.6, col);
    }
  }

  function silStyle(g, cfg, opts, defaultFill, defaultStroke) {
    const retro = Boolean(opts.retroStyle);
    if (opts.locked) {
      g.fillStyle = retro ? '#a39b8c' : '#3a4263';
      g.strokeStyle = retro ? '#5f594d' : '#63709c';
      return { lw: Math.max(1.0, opts.lw || 1.2), retro, locked: true, inner: retro ? '#8c8476' : '#2a304d' };
    }
    const fill = cfg.color || defaultFill;
    const stroke = retro ? '#262033' : (cfg.stroke || defaultStroke);
    g.fillStyle = fill;
    g.strokeStyle = stroke;
    return { lw: Math.max(1.0, (opts.lw || 1.2) * (retro ? 1.15 : 1.0)), retro, locked: false, inner: cfg.inner || fill };
  }

  const SILHOUETTE_RENDERERS = {
    earsPointy(g, r, cfg, layer, opts, sway) {
      if (layer !== 'back') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.048 }, '#273452', '#0f172a');
      g.lineWidth = st.lw; g.lineJoin = 'round';
      for (const dir of [-1, 1]) {
        g.save(); g.translate(dir * r * 0.42, -r * 0.62); g.rotate(dir * (0.20 + sway * 0.06));
        g.beginPath(); g.moveTo(-dir * r * 0.20, r * 0.16); g.lineTo(dir * r * 0.04, -r * 0.52); g.lineTo(dir * r * 0.24, r * 0.10); g.closePath();
        g.fill(); g.stroke();
        if (!st.locked) {
          g.fillStyle = st.inner;
          g.beginPath(); g.moveTo(-dir * r * 0.08, r * 0.06); g.lineTo(dir * r * 0.03, -r * 0.30); g.lineTo(dir * r * 0.12, r * 0.04); g.closePath(); g.fill();
          g.fillStyle = cfg.color || '#273452';
        }
        g.restore();
      }
    },
    earsRound(g, r, cfg, layer, opts, sway) {
      if (layer !== 'back') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.05 }, '#9ee0ff', '#0e4c8a');
      g.lineWidth = st.lw;
      for (const dir of [-1, 1]) {
        const ex = dir * r * 0.58; const ey = -r * 0.68 + sway * r * 0.02 * dir;
        g.beginPath(); g.arc(ex, ey, r * 0.29, 0, Math.PI * 2); g.fill(); g.stroke();
        if (!st.locked) { g.fillStyle = st.inner; g.beginPath(); g.arc(ex, ey, r * 0.14, 0, Math.PI * 2); g.fill(); g.fillStyle = cfg.color || '#9ee0ff'; }
      }
    },
    earsLong(g, r, cfg, layer, opts, sway) {
      if (layer !== 'back') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.048 }, '#d4ff9c', '#2c7a1f');
      g.lineWidth = st.lw;
      for (const dir of [-1, 1]) {
        g.save(); g.translate(dir * r * 0.38, -r * 0.72); g.rotate(dir * (0.28 + sway * 0.07));
        g.beginPath(); g.ellipse(0, -r * 0.28, r * 0.17, r * 0.36, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        if (!st.locked) { g.fillStyle = st.inner; g.beginPath(); g.ellipse(0, -r * 0.26, r * 0.08, r * 0.22, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = cfg.color || '#d4ff9c'; }
        g.restore();
      }
    },
    horns(g, r, cfg, layer, opts) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.045 }, '#f3d9ff', '#581c87');
      g.lineWidth = st.lw; g.lineJoin = 'round';
      if (cfg.variant === 'hathor') {
        for (const dir of [-1, 1]) {
          g.beginPath(); g.moveTo(dir * r * 0.16, -r * 0.72);
          g.quadraticCurveTo(dir * r * 0.56, -r * 0.88, dir * r * 0.36, -r * 1.24);
          g.quadraticCurveTo(dir * r * 0.30, -r * 0.90, dir * r * 0.06, -r * 0.76);
          g.closePath(); g.fill(); g.stroke();
        }
        if (!st.locked) { g.fillStyle = st.inner || '#ff5c5c'; g.beginPath(); g.arc(0, -r * 0.98, r * 0.18, 0, Math.PI * 2); g.fill(); g.stroke(); }
      } else if (cfg.variant === 'meteor') {
        for (const dir of [-1, 1]) {
          g.beginPath(); g.moveTo(dir * r * 0.22, -r * 0.66); g.lineTo(dir * r * 0.56, -r * 1.02); g.lineTo(dir * r * 0.52, -r * 0.72); g.lineTo(dir * r * 0.42, -r * 0.56); g.closePath(); g.fill(); g.stroke();
        }
      } else {
        for (const dir of [-1, 1]) {
          g.beginPath(); g.moveTo(dir * r * 0.26, -r * 0.62);
          g.quadraticCurveTo(dir * r * 0.48, -r * 0.86, dir * r * 0.42, -r * 1.08);
          g.quadraticCurveTo(dir * r * 0.58, -r * 0.82, dir * r * 0.52, -r * 0.54);
          g.closePath(); g.fill(); g.stroke();
        }
      }
    },
    crown(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.045 }, '#ffe066', '#9a5800');
      const cy = -r * 0.74; const cw = r * 0.34; const ch = r * 0.24;
      g.lineWidth = st.lw; g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(-cw, cy + ch * 0.55); g.lineTo(-cw * 1.18, cy - ch * 0.48); g.lineTo(-cw * 0.42, cy + ch * 0.04);
      g.lineTo(0, cy - ch * (cfg.variant === 'pharaoh' ? 1.12 : 0.82));
      g.lineTo(cw * 0.42, cy + ch * 0.04); g.lineTo(cw * 1.18, cy - ch * 0.48); g.lineTo(cw, cy + ch * 0.55);
      g.closePath(); g.fill(); g.stroke();
      if (!st.locked) {
        g.fillStyle = cfg.gem || '#ff6ec7';
        g.beginPath(); g.arc(0, cy + ch * 0.05, Math.max(1.4, r * 0.065), 0, Math.PI * 2); g.fill();
        if (cfg.variant === 'galaxy') drawStar(g, 0, cy - ch * 0.82, r * (0.10 + Math.abs(sway) * 0.02), sway * 0.5, '#ffffff');
        else if (cfg.variant === 'pharaoh') { g.fillStyle = '#fff59d'; g.beginPath(); g.arc(0, cy - ch * 0.92, r * 0.075, 0, Math.PI * 2); g.fill(); g.stroke(); }
      }
    },
    hat(g, r, cfg, layer, opts) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.045 }, '#4c1d95', '#2e1065');
      g.lineWidth = st.lw; g.lineJoin = 'round';
      if (cfg.variant === 'nemes') {
        g.beginPath();
        g.moveTo(-r * 0.82, -r * 0.10); g.quadraticCurveTo(-r * 0.72, -r * 0.96, 0, -r * 1.00); g.quadraticCurveTo(r * 0.72, -r * 0.96, r * 0.82, -r * 0.10);
        g.lineTo(r * 0.62, -r * 0.08); g.quadraticCurveTo(r * 0.54, -r * 0.68, 0, -r * 0.72); g.quadraticCurveTo(-r * 0.54, -r * 0.68, -r * 0.62, -r * 0.08);
        g.closePath(); g.fill(); g.stroke();
        if (!st.locked) {
          g.strokeStyle = cfg.band || '#ffd43b'; g.lineWidth = Math.max(1.2, r * 0.065);
          for (const off of [-0.36, -0.18, 0.18, 0.36]) { g.beginPath(); g.moveTo(r * off, -r * 0.93); g.lineTo(r * off * 1.06, -r * 0.70); g.stroke(); }
          g.fillStyle = cfg.band || '#ffd43b'; g.beginPath(); g.arc(0, -r * 0.84, r * 0.08, 0, Math.PI * 2); g.fill();
        }
      } else {
        g.beginPath(); g.ellipse(0, -r * 0.66, r * 0.54, r * 0.13, -0.08, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-r * 0.30, -r * 0.66); g.quadraticCurveTo(-r * 0.06, -r * 1.16, r * 0.18, -r * 1.24); g.quadraticCurveTo(r * 0.16, -r * 0.90, r * 0.32, -r * 0.68); g.closePath(); g.fill(); g.stroke();
        if (!st.locked) { g.fillStyle = cfg.band || '#ffe066'; g.fillRect(-r * 0.25, -r * 0.76, r * 0.50, r * 0.085); }
      }
    },
    wings(g, r, cfg, layer, opts, sway) {
      if (layer !== 'back') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.048 }, '#e0f2fe', '#1e3a8a');
      g.lineWidth = st.lw; g.lineJoin = 'round';
      for (const dir of [-1, 1]) {
        g.save(); g.translate(dir * r * 0.64, -r * 0.08); g.rotate(dir * (-0.26 + sway * 0.12));
        g.beginPath(); g.moveTo(0, -r * 0.13);
        g.quadraticCurveTo(dir * r * 0.44, -r * 0.36, dir * r * 0.50, -r * 0.07);
        g.quadraticCurveTo(dir * r * 0.40, r * 0.05, dir * r * 0.28, r * 0.05);
        g.quadraticCurveTo(dir * r * 0.34, r * 0.21, dir * r * 0.14, r * 0.18);
        g.quadraticCurveTo(dir * r * 0.07, r * 0.26, 0, r * 0.14);
        g.closePath(); g.fill(); g.stroke(); g.restore();
      }
    },
    tentacles(g, r, cfg, layer, opts, sway) {
      if (layer !== 'back') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.046 }, '#99f6e4', '#115e59');
      g.lineWidth = st.lw; g.lineCap = 'round'; g.lineJoin = 'round';
      if (cfg.variant === 'uraeus') {
        for (const dir of [-1, 1]) {
          const wave = sway * r * 0.05 * dir;
          g.beginPath();
          g.moveTo(dir * r * 0.58, -r * 0.12);
          g.quadraticCurveTo(dir * r * 1.16 + wave, -r * 0.54, dir * r * 0.88, -r * 0.90);
          g.quadraticCurveTo(dir * r * 0.56, -r * 0.72, dir * r * 0.50, -r * 0.34);
          g.closePath(); g.fill(); g.stroke();
          if (!st.locked) {
            g.strokeStyle = cfg.inner || '#4c1d95';
            g.lineWidth = Math.max(1.0, r * 0.035);
            g.beginPath(); g.moveTo(dir * r * 0.66, -r * 0.36); g.quadraticCurveTo(dir * r * 0.88, -r * 0.52, dir * r * 0.80, -r * 0.72); g.stroke();
            g.strokeStyle = cfg.stroke || '#5b3907'; g.lineWidth = st.lw;
          }
        }
        return;
      }
      for (const side of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
          const sx0 = side * r * (0.46 + k * 0.24);
          const sy0 = r * (0.48 - k * 0.14);
          const wave = sway * r * 0.06 * (k === 0 ? side : -side);
          g.beginPath(); g.moveTo(sx0, sy0);
          g.quadraticCurveTo(sx0 + side * r * 0.26 + wave, sy0 + r * 0.28, sx0 + side * r * 0.10 - wave, sy0 + r * 0.52);
          g.quadraticCurveTo(sx0 - side * r * 0.06, sy0 + r * 0.32, sx0 - side * r * 0.06, sy0 + r * 0.06);
          g.closePath(); g.fill(); g.stroke();
        }
      }
    },
    fins(g, r, cfg, layer, opts, sway) {
      if (layer !== 'back') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.048 }, '#a5f3fc', '#0f766e');
      g.lineWidth = st.lw; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-r * 0.16, -r * 0.78); g.quadraticCurveTo(r * 0.08, -r * 1.18, r * 0.24, -r * 0.76); g.closePath(); g.fill(); g.stroke();
      for (const dir of [-1, 1]) {
        g.save(); g.translate(dir * r * 0.78, r * 0.04); g.rotate(dir * (0.18 + sway * 0.10));
        g.beginPath(); g.moveTo(0, -r * 0.18); g.lineTo(dir * r * 0.36, -r * 0.06); g.lineTo(dir * r * 0.28, r * 0.26); g.lineTo(0, r * 0.16); g.closePath(); g.fill(); g.stroke(); g.restore();
      }
    },
    sprout(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.055 }, '#5eead4', '#0f766e');
      g.lineWidth = st.lw; g.lineCap = 'round'; g.lineJoin = 'round';
      g.save(); g.translate(0, -r * 0.78); g.rotate(sway * 0.08);
      if (cfg.variant === 'lotus') {
        for (const dir of [-1, 1]) { g.beginPath(); g.ellipse(dir * r * 0.18, -r * 0.06, r * 0.18, r * 0.09, dir * 0.55, 0, Math.PI * 2); g.fill(); g.stroke(); }
        if (!st.locked) g.fillStyle = '#ff9ec4';
        g.beginPath(); g.moveTo(0, -r * 0.28); g.quadraticCurveTo(r * 0.15, -r * 0.08, 0, r * 0.06); g.quadraticCurveTo(-r * 0.15, -r * 0.08, 0, -r * 0.28); g.fill(); g.stroke();
      } else {
        g.beginPath(); g.moveTo(0, r * 0.06); g.quadraticCurveTo(r * 0.04, -r * 0.12, 0, -r * 0.18); g.stroke();
        g.beginPath(); g.ellipse(r * 0.16, -r * 0.16, r * 0.21, r * 0.10, -0.45, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(-r * 0.13, -r * 0.13, r * 0.13, r * 0.075, 0.55, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.restore();
    },
    halo(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.065 }, '#fff3a1', '#b45309');
      const hy = -r * 0.96 + sway * r * 0.03;
      g.strokeStyle = st.locked ? (st.retro ? '#5f594d' : '#63709c') : (st.retro ? '#262033' : (cfg.stroke || '#b45309'));
      g.lineWidth = Math.max(1.8, r * 0.095); g.beginPath(); g.ellipse(0, hy, r * 0.46, r * 0.13, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = st.locked ? (st.retro ? '#a39b8c' : '#3a4263') : (cfg.color || '#fff3a1');
      g.lineWidth = Math.max(1.1, r * 0.052); g.beginPath(); g.ellipse(0, hy, r * 0.46, r * 0.13, 0, 0, Math.PI * 2); g.stroke();
    },
    ring(g, r, cfg, layer, opts) {
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.085 }, '#ffe4a8', '#7e224e');
      g.save(); g.rotate(-0.28);
      const rx = r * 1.13; const ry = r * 0.27;
      const startA = layer === 'back' ? Math.PI : 0; const endA = layer === 'back' ? Math.PI * 2 : Math.PI;
      g.lineCap = 'round';
      g.strokeStyle = st.locked ? (st.retro ? '#5f594d' : '#63709c') : (st.retro ? '#262033' : (cfg.stroke || '#7e224e'));
      g.lineWidth = Math.max(2.2, r * 0.13); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, startA, endA); g.stroke();
      g.strokeStyle = st.locked ? (st.retro ? '#a39b8c' : '#3a4263') : (cfg.color || '#ffe4a8');
      g.lineWidth = Math.max(1.3, r * 0.075); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, startA, endA); g.stroke();
      g.restore();
    },
    crescent(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.048 }, '#fff3a1', '#925400');
      g.save(); g.translate(0, -r * 0.88 + sway * r * 0.02); g.rotate(-0.32);
      g.lineWidth = st.lw; g.lineJoin = 'round';
      g.beginPath(); g.arc(0, 0, r * 0.24, 0.48, Math.PI * 2 - 0.48, false);
      g.quadraticCurveTo(r * 0.02, 0, Math.cos(0.48) * r * 0.24, Math.sin(0.48) * r * 0.24);
      g.closePath(); g.fill(); g.stroke(); g.restore();
    },
    star(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.05 }, '#fff7b8', '#0c5c8a');
      const sy = -r * 0.86 + sway * r * 0.02; const sr = r * 0.26;
      g.lineWidth = st.lw; g.lineJoin = 'round';
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? sr : sr * 0.38;
        if (i === 0) g.moveTo(Math.cos(a) * rad, sy + Math.sin(a) * rad);
        else g.lineTo(Math.cos(a) * rad, sy + Math.sin(a) * rad);
      }
      g.closePath(); g.fill(); g.stroke();
    },
    flame(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.045 }, '#ffe066', '#9a3412');
      const flick = sway * r * 0.05;
      g.lineWidth = st.lw; g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(-r * 0.24, -r * 0.72);
      g.quadraticCurveTo(-r * 0.34, -r * 0.94, -r * 0.16 + flick * 0.6, -r * 1.02);
      g.quadraticCurveTo(-r * 0.08, -r * 0.88, 0 + flick, -r * 1.20);
      g.quadraticCurveTo(r * 0.10, -r * 0.88, r * 0.18 - flick * 0.6, -r * 1.02);
      g.quadraticCurveTo(r * 0.34, -r * 0.92, r * 0.24, -r * 0.72);
      g.closePath(); g.fill(); g.stroke();
      if (!st.locked) {
        g.fillStyle = st.inner || '#ff4d2e';
        g.beginPath(); g.moveTo(-r * 0.11, -r * 0.74); g.quadraticCurveTo(flick * 0.5, -r * 1.00, r * 0.11, -r * 0.74); g.closePath(); g.fill();
      }
    },
    crest(g, r, cfg, layer, opts, sway) {
      if (layer !== 'front') return;
      const st = silStyle(g, cfg, { ...opts, lw: r * 0.045 }, '#4ade80', '#166534');
      g.lineWidth = st.lw; g.lineJoin = 'round';
      if (cfg.variant === 'horus') {
        const hy = -r * 0.86;
        g.beginPath(); g.moveTo(-r * 0.28, hy); g.quadraticCurveTo(0, hy - r * 0.20, r * 0.28, hy); g.quadraticCurveTo(0, hy + r * 0.16, -r * 0.28, hy); g.closePath(); g.fill(); g.stroke();
        if (!st.locked) { g.fillStyle = st.inner || '#0f3e6e'; g.beginPath(); g.arc(0, hy - r * 0.01, r * 0.09, 0, Math.PI * 2); g.fill(); g.stroke(); }
      } else if (cfg.variant === 'quasar') {
        const qy = -r * 0.86; const qs = r * 0.22;
        g.beginPath(); g.moveTo(0, qy - qs * 1.15); g.lineTo(qs * 0.7, qy); g.lineTo(0, qy + qs * 0.7); g.lineTo(-qs * 0.7, qy); g.closePath(); g.fill(); g.stroke();
        if (!st.locked) drawStar(g, 0, qy - qs * 0.2, r * 0.12, sway * 0.4, '#ffffff');
      } else {
        g.beginPath(); g.moveTo(-r * 0.30, -r * 0.68); g.lineTo(-r * 0.14, -r * 0.94); g.lineTo(0, -r * 0.78); g.lineTo(r * 0.14, -r * 0.94); g.lineTo(r * 0.30, -r * 0.68); g.closePath(); g.fill(); g.stroke();
      }
    }
  };

  function drawSilhouetteLayer(g, r, silCfg, layer, opts = {}) {
    if (!silCfg || !silCfg.type) return;
    const fn = SILHOUETTE_RENDERERS[silCfg.type];
    if (!fn) return;
    const scale = (silCfg.scale ?? 1) * (opts.preview ? 1.06 : (opts.guide ? 0.82 : 1));
    const sway = (opts.allowMicroAnim !== false && !prefersReducedMotion && !opts.preview && !opts.guide && !opts.locked)
      ? Math.sin(time * 3.4 + (opts.id || 0) * 1.3) : 0;
    g.save();
    fn(g, r * scale, silCfg, layer, opts, sway);
    if (layer === 'front' && silCfg.orbiter) drawSilhouetteOrbiter(g, r, silCfg.orbiter, opts);
    g.restore();
  }

  function drawMiniPreviewFace(g, r, eyeType, ink = '#241432') {
    const ex = r * 0.30; const ey = -r * 0.02; const er = Math.max(1.2, r * 0.12);
    g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = Math.max(1.0, r * 0.09);
    if (eyeType === 'happyArc') {
      for (const dir of [-1, 1]) { g.beginPath(); g.arc(dir * ex, ey + er * 0.4, er * 0.95, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    } else {
      for (const dir of [-1, 1]) {
        g.beginPath(); g.arc(dir * ex, ey, er, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(dir * ex - er * 0.28, ey - er * 0.3, er * 0.36, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink;
      }
    }
    g.beginPath(); g.arc(0, ey + r * 0.18, r * 0.12, 0.25, Math.PI - 0.25); g.stroke();
  }

  function drawLightningBolt(g, x, y, s, color) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = color; g.strokeStyle = 'rgba(40, 22, 0, 0.72)'; g.lineWidth = 1.6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(2, -10); g.lineTo(-6, 1); g.lineTo(-0.5, 1); g.lineTo(-2.5, 10); g.lineTo(6.5, -1.5); g.lineTo(1, -1.5); g.closePath();
    g.fill(); g.stroke(); g.restore();
  }

  function drawStar(g, x, y, r, rot, color) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = color; g.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI / 4) * i; const rad = i % 2 === 0 ? r : r * 0.36;
      if (i === 0) g.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else g.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    g.closePath(); g.fill(); g.restore();
  }

  // Offscreen cached evolution ladder on left wall for ALL worlds
  const tierGuide = document.createElement('canvas');
  const guideWidth = 36;
  const guideHeight = H - DANGER_Y - 24;
  tierGuide.width = guideWidth * 2;
  tierGuide.height = guideHeight * 2;
  let guideCacheKey = '';

  function drawTierGuide() {
    const world = getActiveWorld();
    const nextKey = `${activeWorldId}:${maxTier}`;
    if (guideCacheKey !== nextKey) {
      const g = tierGuide.getContext('2d');
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, guideWidth, guideHeight);
      world?.drawTierGuideBackdrop?.(g, guideWidth, guideHeight);
      g.strokeStyle = world?.tierGuideLineColor || 'rgba(190, 218, 255, 0.22)';
      g.lineWidth = 1; g.setLineDash([3, 5]);
      g.beginPath(); g.moveTo(guideWidth - 1, 2); g.lineTo(guideWidth - 1, guideHeight - 2); g.stroke();
      g.setLineDash([]);
      TIERS_PHYS.forEach((phys, i) => {
        const y = guideHeight - (i + 0.5) * guideHeight / TIERS_PHYS.length;
        const r = 5.8 + phys.r * 0.048;
        drawOrb(g, 17, y, r, i, { guide: true, alpha: i <= maxTier ? 0.94 : 0.32 });
        if (i === maxTier) {
          g.strokeStyle = world?.tierGuideActiveRingColor || '#ffe270';
          g.lineWidth = 1.3; g.beginPath(); g.arc(17, y, r + 2.6, 0, Math.PI * 2); g.stroke();
        }
      });
      guideCacheKey = nextKey;
    }
    ctx.drawImage(tierGuide, 0, DANGER_Y + 5, guideWidth, guideHeight);
  }

  const worldKit = {
    W, H, DANGER_Y, BLUE_FIRE_COMBO, VFX_COMBO, RED_RIM_COMBO,
    getTime: () => time,
    isReducedMotion: () => prefersReducedMotion,
    getTierSpec,
    traceJellyBlob,
    drawHighlight,
    drawDizzySpirals,
    drawDizzyOrbitStars,
    drawTierEyes,
    drawTierMouth,
    drawSilhouetteLayer,
    drawMiniPreviewFace,
    drawLightningBolt,
    drawStar,
    drawTierGuide,
    hexToRgba,
    makePalette
  };

  function drawOrb(g, x, y, r, tier, opts = {}) {
    const w = getActiveWorld();
    if (w && typeof w.drawOrb === 'function') w.drawOrb(g, x, y, r, tier, opts, worldKit);
  }

  function drawNextPreview() {
    if (nextCtx.isContextLost?.()) return;
    ensureNextCanvasBackingStore();
    paintNextPreview();
  }

  function paintNextPreview() {
    if (nextCtx.isContextLost?.()) return;
    nextCtx.setTransform(1, 0, 0, 1, 0, 0);
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    applyNextTransform();
    nextCtx.save();
    try {
      const isWildNext = nextKind === 'wild_low' || nextKind === 'wild_high';
      const previewR = isWildNext ? 10.0 : Math.min(10.0, 7.2 + Math.min(nextTier, 4) * 0.65 + Math.max(0, nextTier - 4) * 0.12);
      const py = isWildNext ? NEXT_SIZE * 0.50 : NEXT_SIZE * 0.57;
      drawOrb(nextCtx, NEXT_SIZE * 0.5, py, previewR, nextTier, {
        preview: true, kind: nextKind, bounceCharges: MAX_BOUNCE_CHARGES,
        animatePreview: Boolean(getActiveWorld()?.animateNextPreview && !prefersReducedMotion)
      });
    } finally {
      nextCtx.restore();
    }
  }

  function render(frameDt = 0.016) {
    if (ctx.isContextLost?.()) return;
    syncCanvasMetrics(false);
    applyMainTransform();
    const world = getActiveWorld();
    const vfxState = buildVfxState();

    ctx.save();
    try {
      const motionScale = prefersReducedMotion ? 0.3 : 1;
      const shake = trauma * trauma * motionScale;
      const sx = (Math.random() * 2 - 1) * 11 * shake;
      const sy = (Math.random() * 2 - 1) * 9 * shake;
      const sRot = (shakeTimer > 0 ? 0 : jarTilt * 0.045 * motionScale) + (Math.random() * 2 - 1) * 0.015 * shake;
      ctx.translate(W / 2 + sx, H / 2 + sy + camDipY);
      ctx.rotate(sRot);
      ctx.translate(-W / 2, -H / 2);

      world?.vfx?.render?.(frameDt, vfxState, vfxHost);

      const renderState = { ...vfxState, stars, jarPulseTimer, maxTier, lang };
      world?.renderBackdrop?.(ctx, renderState, worldKit);

      const dangerRatio = Math.min(1, dangerTimer / 2.2);
      const pulse = 0.5 + 0.5 * Math.sin(time * (dangerRatio > 0 ? 12 : 2.5));
      const dl = world?.dangerLine || { color: 'rgba(255, 120, 150, 0.26)', xStart: 36, xEndOffset: 10 };
      ctx.save();
      ctx.strokeStyle = dangerRatio > 0 ? `rgba(255, 82, 110, ${0.55 + pulse * 0.45})` : dl.color;
      ctx.lineWidth = dangerRatio > 0 ? 2.5 : 1.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath(); ctx.moveTo(dl.xStart, DANGER_Y); ctx.lineTo(W - dl.xEndOffset, DANGER_Y); ctx.stroke();
      ctx.setLineDash([]);
      if (dangerRatio > 0) {
        ctx.fillStyle = 'rgba(255, 70, 105, 0.14)'; ctx.fillRect(0, 0, W, DANGER_Y);
        ctx.fillStyle = 'rgba(255, 75, 105, 0.9)'; ctx.fillRect(10, DANGER_Y - 5, (W - 20) * dangerRatio, 3.5);
      }
      ctx.restore();

      if (!gameOver && !shakeTimer && runState === 'PLAYING' && !pointerCanceled && dropCooldown <= 0.18) {
        const x = clampAim(aimX, currentTier, currentKind);
        const sy0 = getSpawnY(currentTier, currentKind);
        const landY = findLandingY(x, currentTier, currentKind);
        const r = getPreviewRadius(currentTier, currentKind);
        const isTouchAim = activePointerType === 'touch' && pointerDragging;
        const isOver = chargeLevel > 1.0;
        const isSweet = chargeLevel >= CHARGE_SWEET_MIN && !isOver;
        const overPulse = isOver ? (0.5 + 0.5 * Math.sin(time * 28)) : 0;
        const feverGlow = feverTimer > 0;

        ctx.save();
        if (chargeLevel > 0.05) {
          ctx.strokeStyle = isOver
            ? `rgba(255, ${Math.round(68 + overPulse * 100)}, ${Math.round(120 - overPulse * 55)}, ${0.66 + overPulse * 0.28})`
            : (isSweet ? 'rgba(255, 224, 102, 0.85)' : `rgba(255, 240, 190, ${0.42 + chargeLevel * 0.36})`);
          ctx.lineWidth = 2.2 + Math.min(1.4, chargeLevel) * 2.8;
          ctx.beginPath(); ctx.moveTo(x, sy0 + r * 0.5); ctx.lineTo(x, landY); ctx.stroke();
          if (chargeLevel >= CHARGE_SWEET_MIN) {
            ctx.strokeStyle = isOver ? 'rgba(255, 232, 240, 0.72)' : 'rgba(255, 255, 255, 0.72)';
            ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, sy0 + r * 0.5); ctx.lineTo(x, landY); ctx.stroke();
          }
        } else {
          ctx.strokeStyle = currentKind === 'bouncy' ? 'rgba(94, 242, 214, 0.44)'
            : (feverGlow ? 'rgba(255, 224, 102, 0.5)' : (isTouchAim ? 'rgba(255, 255, 255, 0.38)' : 'rgba(255, 255, 255, 0.24)'));
          ctx.lineWidth = isTouchAim ? 2.0 : 1.6;
          ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(x, sy0 + r * 0.5); ctx.lineTo(x, landY); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.strokeStyle = isOver ? '#ff5f87' : (currentKind === 'wild_high' ? '#ffd86b' : (currentKind === 'wild_low' ? '#a5f3fc' : (currentKind === 'bouncy' ? '#7cf7e4' : getTierSpec(currentTier).hi)));
        ctx.globalAlpha = (isTouchAim ? 0.38 : 0.28) + Math.min(1, chargeLevel) * 0.24;
        ctx.lineWidth = isTouchAim ? 2.2 : 1.8;
        ctx.beginPath(); ctx.arc(x, landY, r, 0, Math.PI * 2); ctx.stroke();
        if (chargeLevel > 0.24) {
          const previewRad = Math.min(W * 0.48, (100 + Math.min(1, chargeLevel) * 115) * (isOver ? 1.25 : 1) * 0.52);
          ctx.strokeStyle = isOver ? '#ff4d7d' : (isSweet ? '#ffe066' : '#ffffff');
          ctx.globalAlpha = isOver ? (0.48 + overPulse * 0.26) : (0.28 + Math.min(1, chargeLevel) * 0.28);
          ctx.lineWidth = isOver ? 2.4 : 1.6; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.arc(x, landY, previewRad, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
        if (isTouchAim) {
          ctx.fillStyle = currentKind === 'wild_high' ? '#ffd86b' : (currentKind === 'wild_low' ? '#a5f3fc' : (currentKind === 'bouncy' ? '#7cf7e4' : getTierSpec(currentTier).hi));
          ctx.globalAlpha = 0.72; ctx.beginPath(); ctx.arc(x, landY, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      if (!gameOver && !shakeTimer && runState === 'PLAYING' && dropCooldown <= 0.22) {
        const cNorm = pointerCanceled ? 0 : Math.min(1, chargeLevel);
        const overNorm = pointerCanceled ? 0 : Math.max(0, (chargeLevel - 1) / (OVERCHARGE_MAX_LEVEL - 1));
        const isOver = overNorm > 0; const isSweet = !isOver && cNorm >= 0.98;
        const jitScale = prefersReducedMotion ? 0.25 : 1;
        const jitter = !pointerCanceled && chargeLevel > 0.08 ? (Math.random() - 0.5) * (3.5 * cNorm + 5.5 * overNorm) * jitScale : 0;
        const jitterY = !pointerCanceled && chargeLevel > 0.08 ? (Math.random() - 0.5) * (2 * cNorm + 4 * overNorm) * jitScale : 0;
        const x = clampAim(aimX, currentTier, currentKind) + jitter;
        const y = getSpawnY(currentTier, currentKind) + jitterY;
        const r = getPreviewRadius(currentTier, currentKind);
        const osc = overNorm > 0 && !prefersReducedMotion ? Math.sin(time * 36) : 0;

        if (!pointerCanceled && chargeLevel > 0.03) {
          const sweetFlash = sweetFlashTimer > 0 ? sweetFlashTimer / 0.28 : 0;
          const fullPulse = isOver ? (1 + 0.07 * Math.sin(time * 32)) : (isSweet ? (1 + 0.045 * Math.sin(time * 18) + sweetFlash * 0.14) : 1);
          const arcColor = isOver ? (Math.sin(time * 28) > 0 ? '#ff4275' : '#ff942e') : (sweetFlash > 0.25 ? '#ffffff' : (isSweet ? '#fff3a1' : '#ffe066'));
          ctx.save();
          ctx.strokeStyle = isOver ? 'rgba(255, 66, 117, 0.32)' : 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, (r + 9) * fullPulse, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = arcColor; ctx.lineWidth = isOver ? 5.6 : (isSweet ? 5.0 : 4.5); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(x, y, (r + 9) * fullPulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, chargeLevel)); ctx.stroke();
          if (isOver) {
            ctx.strokeStyle = '#ff942e'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(x, y, (r + 14.5) * fullPulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * overNorm); ctx.stroke();
          }
          ctx.restore();
        }

        drawOrb(ctx, x, y, r, currentTier, {
          kind: currentKind, bounceCharges: currentKind === 'bouncy' ? MAX_BOUNCE_CHARGES : 0,
          scaleX: spawnScale * (1 + cNorm * 0.28 + overNorm * 0.08 * osc),
          scaleY: spawnScale * (1 - cNorm * 0.28 - overNorm * 0.06 * osc),
          wobblePhase: time * (isOver ? 18 : 9),
          wobbleAmp: pointerCanceled ? 0 : (cNorm * 0.08 + overNorm * 0.12),
          charging: !pointerCanceled && chargeLevel > 0.08, overchargeRatio: overNorm,
          alpha: pointerCanceled ? 0.30 : (dropCooldown > 0 ? 0.65 : 1)
        });

        const badgeText = pointerCanceled ? tr().touchCancel : (isOver ? tr().chargeOver : (chargeLevel > 0.05 ? (isSweet ? tr().chargeMax : `⚡ ${Math.round(chargeLevel * 100)}%`) : ''));
        if (badgeText) {
          ctx.save();
          ctx.font = `800 11px ${CANVAS_FONT_UI}`;
          const tw = ctx.measureText(badgeText).width;
          const bw = tw + 16; const bh = 20;
          const bx = Math.max(bw * 0.5 + 8, Math.min(W - bw * 0.5 - 8, x));
          const by = y + r + 20;
          ctx.fillStyle = (pointerCanceled || isOver) ? 'rgba(38, 12, 24, 0.90)' : 'rgba(14, 18, 38, 0.86)';
          ctx.strokeStyle = pointerCanceled ? 'rgba(255, 110, 130, 0.72)' : (isOver ? 'rgba(255, 77, 125, 0.95)' : (isSweet ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 224, 102, 0.78)'));
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 999); else ctx.rect(bx - bw / 2, by - bh / 2, bw, bh);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = pointerCanceled ? '#ff9eb0' : (isOver ? '#ff9bb5' : (isSweet ? '#ffffff' : '#ffe885'));
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(badgeText, bx, by + 0.5);
          ctx.restore();
        }
      }

      for (const ai of afterimages) {
        const a = (1 - ai.life / ai.maxLife) * 0.42; const grow = 1 + (ai.life / ai.maxLife) * 0.28;
        ctx.save(); ctx.translate(ai.x, ai.y); ctx.scale(ai.scaleX * grow, ai.scaleY * grow);
        ctx.globalAlpha = Math.max(0, a); ctx.strokeStyle = ai.color;
        ctx.lineWidth = Math.max(1.5, 4.5 * (1 - ai.life / ai.maxLife));
        ctx.beginPath(); ctx.arc(0, 0, ai.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }

      for (const rg of rings) {
        const a = 1 - rg.life / rg.maxLife;
        ctx.save(); ctx.globalAlpha = a * 0.85; ctx.strokeStyle = rg.color;
        ctx.lineWidth = Math.max(0.8, rg.width * a);
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }

      for (const b of bodies) {
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > 440) {
          const a = Math.min(0.45, (speed - 440) / 900);
          const len = Math.min(48, speed * 0.055);
          const dx = -b.vx / speed; const dy = -b.vy / speed;
          ctx.save(); ctx.globalAlpha = a;
          ctx.strokeStyle = b.overcharged ? '#ff648c' : (b.kind === 'wild_high' ? '#ffd86b' : (b.kind === 'wild_low' ? '#a5f3fc' : (b.kind === 'bouncy' ? '#7cf7e4' : (b.slamPower > 0.35 ? '#ffe875' : '#ffffff'))));
          ctx.lineWidth = b.overcharged ? 2.8 : 2; ctx.lineCap = 'round';
          [-0.5, 0, 0.5].forEach((off) => {
            const px = b.x - dy * off * b.r * 1.1; const py = b.y + dx * off * b.r * 1.1;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx * len, py + dy * len); ctx.stroke();
          });
          ctx.restore();
        }
      }

      const allowMicroAnim = bodies.length <= 25 && !prefersReducedMotion;
      let dizzyStarsDrawn = 0;
      for (const b of bodies) {
        const isDizzyVisible = b.dizzyTimer > 0 && !b.inDanger && b.impactTimer <= 0 && b.joyTimer <= 0 && b.flashTimer <= 0;
        const showDizzyStars = isDizzyVisible && dizzyStarsDrawn < MAX_DIZZY_STARS_ONSCREEN;
        if (showDizzyStars) dizzyStarsDrawn++;
        drawOrb(ctx, b.x, b.y, b.r, b.tier, {
          id: b.id, kind: b.kind, bounceCharges: b.bounceCharges,
          scaleX: b.scaleX, scaleY: b.scaleY, squashAngle: b.squashAngle,
          wobblePhase: b.wobblePhase, wobbleAmp: b.wobbleAmp,
          angle: b.angle, vx: b.vx, vy: b.vy, omega: b.omega,
          joy: b.joyTimer > 0, impact: b.impactTimer > 0, dizzy: b.dizzyTimer > 0,
          showDizzyStars, blink: b.blinking > 0, danger: b.inDanger, flash: b.flashTimer,
          lookX: b.lookX, lookY: b.lookY, allowMicroAnim
        });
      }

      const rmAlpha = prefersReducedMotion ? 0.35 : 1;
      for (const cf of coreFlashes) {
        const t = cf.life / cf.maxLife;
        const rad = cf.r * (0.45 + (1 - t) * 0.72);
        const grad = ctx.createRadialGradient(cf.x, cf.y, 1, cf.x, cf.y, Math.max(2, rad));
        grad.addColorStop(0, cf.color); grad.addColorStop(0.55, cf.color); grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save(); ctx.globalAlpha = Math.max(0, (1 - t) * 0.85 * rmAlpha);
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cf.x, cf.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }

      for (const p of particles) {
        const a = 1 - p.life / p.maxLife;
        ctx.save(); ctx.globalAlpha = Math.max(0, a);
        const shape = p.shape || (p.star ? 'star' : 'droplet');
        if (p.ember) {
          const rad = p.r * (0.35 + 0.65 * a);
          ctx.translate(p.x, p.y);
          if (p.tongue) {
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(0, -rad * 1.9); ctx.quadraticCurveTo(rad * 1.15, -rad * 0.1, 0, rad * 1.1); ctx.quadraticCurveTo(-rad * 1.15, -rad * 0.1, 0, -rad * 1.9); ctx.closePath(); ctx.fill();
            ctx.fillStyle = p.core; ctx.beginPath(); ctx.arc(0, rad * 0.1, rad * 0.42, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, rad * 1.35, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = p.core; ctx.beginPath(); ctx.arc(0, 0, rad * 0.55, 0, Math.PI * 2); ctx.fill();
          }
        } else if (shape === 'star') {
          drawStar(ctx, p.x, p.y, p.r * (0.5 + 0.5 * a), p.rot, p.color);
        } else if (shape === 'streak') {
          const spd = Math.hypot(p.vx, p.vy) || 1;
          const len = Math.min(28, 6 + spd * 0.042) * a;
          const dx = p.vx / spd; const dy = p.vy / spd;
          ctx.lineCap = 'round';
          ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(1.4, p.r * 1.15 * a);
          ctx.beginPath(); ctx.moveTo(p.x - dx * len, p.y - dy * len); ctx.lineTo(p.x + dx * len * 0.35, p.y + dy * len * 0.35); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(0.8, p.r * 0.45 * a);
          ctx.beginPath(); ctx.moveTo(p.x - dx * len * 0.55, p.y - dy * len * 0.55); ctx.lineTo(p.x + dx * len * 0.25, p.y + dy * len * 0.25); ctx.stroke();
        } else {
          const spd = Math.hypot(p.vx, p.vy); const ang = Math.atan2(p.vy, p.vx);
          const stretch = Math.min(2.35, 1 + spd / 420); const rr = p.r * (0.42 + 0.58 * a);
          ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.ellipse(0, 0, rr * stretch, rr / Math.sqrt(stretch), 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      const hasCustomCombo = typeof world?.drawComboPopup === 'function';
      for (const pop of popups) {
        const t = pop.life / pop.maxLife;
        let a; let s;
        if (pop.isCombo && hasCustomCombo) {
          a = t < 0.74 ? 1 : (1 - t) / 0.26;
          if (t < 0.10) s = 0.35 + (t / 0.10) * 1.02;
          else if (t < 0.20) s = 1.37 - ((t - 0.10) / 0.10) * 0.37;
          else if (t < 0.74) s = 1;
          else s = 1 - ((t - 0.74) / 0.26) * 0.28;
        } else {
          a = t < 0.7 ? 1 : (1 - t) / 0.3;
          s = t < 0.14 ? 0.55 + (t / 0.14) * 0.58 : (t < 0.25 ? 1.13 - ((t - 0.14) / 0.11) * 0.13 : 1);
        }
        ctx.save();
        const jitterX = (pop.isCombo && hasCustomCombo && pop.comboCount >= 10 && !prefersReducedMotion && t >= 0.12 && t < 0.74) ? (Math.random() - 0.5) * 2.2 : 0;
        const jitterY = (pop.isCombo && hasCustomCombo && pop.comboCount >= 10 && !prefersReducedMotion && t >= 0.12 && t < 0.74) ? (Math.random() - 0.5) * 2.2 : 0;
        ctx.translate(pop.x + jitterX, pop.y + jitterY);
        if (pop.tilt && hasCustomCombo) ctx.rotate(pop.tilt);
        ctx.scale(s, s); ctx.globalAlpha = Math.max(0, a);

        if (!(pop.isCombo && hasCustomCombo && world.drawComboPopup(ctx, pop, vfxState, worldKit))) {
          ctx.font = `800 ${pop.size}px ${pop.fontFamily || CANVAS_FONT_UI}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(10, 12, 28, 0.88)';
          ctx.strokeText(pop.text, 0, 0);
          ctx.fillStyle = pop.color; ctx.fillText(pop.text, 0, 0);
        }
        ctx.restore();
      }

      for (const wf of wallFlashes) {
        const a = (1 - wf.life / wf.maxLife) * wf.strength * 0.65 * rmAlpha;
        const grad = ctx.createRadialGradient(wf.x, wf.y, 4, wf.x, wf.y, 58);
        grad.addColorStop(0, wf.color); grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(wf.x, wf.y, 58, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }

      world?.renderJarWalls?.(ctx, renderState, worldKit);

      if (screenFlashAlpha > 0.005) {
        ctx.save();
        if (screenFlashRadial) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.min(0.45, screenFlashAlpha);
          const rg = ctx.createRadialGradient(screenFlashX, screenFlashY, 12, screenFlashX, screenFlashY, 380);
          rg.addColorStop(0, screenFlashColor);
          rg.addColorStop(0.38, 'rgba(255, 198, 92, 0.42)');
          rg.addColorStop(1, 'rgba(255, 160, 50, 0)');
          ctx.fillStyle = rg;
        } else {
          ctx.globalAlpha = Math.min(0.75, screenFlashAlpha);
          ctx.fillStyle = screenFlashColor;
        }
        ctx.fillRect(-48, -48, W + 96, H + 96);
        ctx.restore();
      }
    } finally {
      ctx.restore();
    }

    world?.renderForeground?.(ctx, vfxState, worldKit);
  }

  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const paused = gameOver || activeOverlay !== null;

    if (!paused) {
      if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - rawDt);
      const physDt = slowMoTimer > 0 ? rawDt * 0.38 : rawDt;
      if (hitstopTimer > 0) hitstopTimer = Math.max(0, hitstopTimer - rawDt);
      else {
        accumulator = Math.min(0.05, accumulator + physDt);
        while (accumulator >= FIXED_DT) { physicsStep(FIXED_DT); accumulator -= FIXED_DT; }
      }
    } else {
      accumulator = 0;
    }

    visualUpdate(rawDt);
    if (getActiveWorld()?.animateNextPreview && !prefersReducedMotion && !gameOver && activeOverlay === null && (time - nextPreviewDrawTime >= 0.05 || nextPreviewDrawTime < 0)) {
      nextPreviewDrawTime = time;
      paintNextPreview();
    }
    render(rawDt);
    requestAnimationFrame(frame);
  }

  function canvasCoordsFromEvent(ev) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: W / 2, y: H / 2, rect };
    return { x: ((ev.clientX - rect.left) / rect.width) * W, y: ((ev.clientY - rect.top) / rect.height) * H, rect };
  }

  function releaseCaptureSafe(pointerId) {
    if (pointerId === null || pointerId === undefined) return;
    try { if (canvas.hasPointerCapture?.(pointerId)) canvas.releasePointerCapture(pointerId); } catch {}
  }

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'touch') { lastTouchTime = performance.now(); setInputMode('touch'); }
    else if (ev.pointerType === 'mouse') {
      if (ev.button === 2 && pointerDragging && activePointerType === 'mouse') {
        ev.preventDefault(); pointerCanceled = true; holdActive = false; holdTime = 0; chargeLevel = 0;
        chargeReadyPlayed = false; chargeStartHapticDone = false; overchargeWarnPlayed = false; overchargeSparkTimer = 0;
        AudioEngine.stopOverchargeHum(); return;
      }
      if (ev.button !== 0) return;
      if (performance.now() - lastTouchTime > 800) setInputMode('mouse');
    }
    if (runState === 'STAGE_CLEAR' && clearBonusStepsLeft > 0) { ev.preventDefault(); fastForwardStageClear(); return; }
    if (gameOver || shakeTimer > 0 || runState !== 'PLAYING' || activeOverlay !== null) return;
    if (activePointerId !== null && activePointerId !== ev.pointerId) return;

    AudioEngine.unlock();
    activePointerId = ev.pointerId; activePointerType = ev.pointerType || 'mouse';
    pointerDragging = true; pointerCanceled = false; holdActive = true; holdTime = 0;
    chargeLevel = 0; chargeReadyPlayed = false; chargeStartHapticDone = false;
    try { canvas.setPointerCapture?.(ev.pointerId); } catch {}
    const { x, y } = canvasCoordsFromEvent(ev);
    aimX = clampAim(x); touchAnchorX = x; touchAnchorY = y; chargeAnchorX = x;
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'touch') lastTouchTime = performance.now();
    if (pointerDragging) {
      if (ev.pointerId !== activePointerId) return;
      const { x, y, rect } = canvasCoordsFromEvent(ev);
      if (activePointerType === 'touch') {
        pointerCanceled = ev.clientY < rect.top - TOUCH_CANCEL_ABOVE_PX;
        if (pointerCanceled) {
          holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
          chargeStartHapticDone = false; overchargeWarnPlayed = false; overchargeSparkTimer = 0;
          AudioEngine.stopOverchargeHum();
        } else {
          holdActive = true; aimX = clampAim(x);
          if (chargeLevel < 0.05) {
            if (Math.hypot(x - touchAnchorX, y - touchAnchorY) > TOUCH_STILL_RADIUS) {
              holdTime = 0; touchAnchorX = x; touchAnchorY = y; chargeAnchorX = x;
            }
          } else if (chargeLevel < 0.35 && Math.abs(x - chargeAnchorX) > TOUCH_LOW_CHARGE_RESET_DIST) {
            holdTime = 0; chargeLevel = 0; chargeStartHapticDone = false;
            touchAnchorX = x; touchAnchorY = y; chargeAnchorX = x;
          }
        }
      } else {
        aimX = clampAim(x);
      }
    } else if (ev.pointerType === 'mouse' && performance.now() - lastTouchTime > 800) {
      aimX = clampAim(canvasCoordsFromEvent(ev).x);
      if (inputMode === 'keyboard' && (Math.abs(ev.movementX || 0) + Math.abs(ev.movementY || 0) > 6) && performance.now() - lastKeyTime > 400) {
        setInputMode('mouse');
      }
    }
  });

  canvas.addEventListener('pointerup', (ev) => {
    if (!pointerDragging || ev.pointerId !== activePointerId) return;
    const wasCanceled = pointerCanceled; const power = chargeLevel; const ptType = activePointerType;
    releaseCaptureSafe(activePointerId);
    pointerDragging = false; activePointerId = null; activePointerType = null; pointerCanceled = false;
    holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
    chargeStartHapticDone = false; overchargeWarnPlayed = false; overchargeSparkTimer = 0;
    AudioEngine.stopOverchargeHum();
    if (wasCanceled || gameOver) return;
    if (ptType === 'touch') lastTouchTime = performance.now();
    aimX = clampAim(canvasCoordsFromEvent(ev).x);
    requestDrop(power, power > 1.02);
  });

  canvas.addEventListener('pointercancel', (ev) => {
    if (activePointerId !== null && ev.pointerId !== activePointerId) return;
    releaseCaptureSafe(activePointerId);
    pointerDragging = false; activePointerId = null; activePointerType = null; pointerCanceled = false;
    holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
    chargeStartHapticDone = false; overchargeWarnPlayed = false; overchargeSparkTimer = 0;
    AudioEngine.stopOverchargeHum();
  });

  function markKeyboardUsed() { lastKeyTime = performance.now(); setInputMode('keyboard'); AudioEngine.unlock(); }

  window.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const code = ev.code || ''; const k = (ev.key || '').toLowerCase();

    if (code === 'Escape' || k === 'escape') {
      if (activeOverlay === 'stages' || activeOverlay === 'lb' || activeOverlay === 'confirm' || activeOverlay === 'world') {
        ev.preventDefault(); closeModalOverlay(); return;
      }
      if (keyDropHeld || pointerDragging) {
        ev.preventDefault(); keyDropHeld = false; pointerCanceled = pointerDragging;
        holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
        overchargeWarnPlayed = false; overchargeSparkTimer = 0; AudioEngine.stopOverchargeHum();
        updateHintKeyHighlights();
      }
      return;
    }

    if (code === 'Tab' || k === 'tab') {
      const openOv = getOpenOverlayEl();
      if (openOv) {
        const focusables = getFocusableInOverlay(openOv);
        if (focusables.length === 0) { ev.preventDefault(); return; }
        const first = focusables[0]; const last = focusables[focusables.length - 1];
        const ae = document.activeElement;
        if (!openOv.contains(ae)) { ev.preventDefault(); (ev.shiftKey ? last : first).focus({ preventScroll: true }); }
        else if (ev.shiftKey && ae === first) { ev.preventDefault(); last.focus({ preventScroll: true }); }
        else if (!ev.shiftKey && ae === last) { ev.preventDefault(); first.focus({ preventScroll: true }); }
        return;
      }
    }

    if (activeOverlay !== null && activeOverlay !== 'result') return;

    if (k === 'shift' || code === 'ShiftLeft' || code === 'ShiftRight') { keys.fine = true; updateHintKeyHighlights(); return; }
    if (code === 'ArrowLeft' || code === 'KeyA' || k === 'arrowleft' || k === 'a') {
      ev.preventDefault(); markKeyboardUsed(); if (!keys.left) lastMoveDir = -1; keys.left = true; updateHintKeyHighlights();
    } else if (code === 'ArrowRight' || code === 'KeyD' || k === 'arrowright' || k === 'd') {
      ev.preventDefault(); markKeyboardUsed(); if (!keys.right) lastMoveDir = 1; keys.right = true; updateHintKeyHighlights();
    } else if (code === 'Space' || code === 'ArrowDown' || code === 'Enter' || k === ' ' || k === 'arrowdown' || k === 'enter') {
      if (gameOver && activeOverlay === 'result') {
        const ae = document.activeElement;
        if (ae && ae.tagName === 'BUTTON' && ae !== playAgainBtn) return;
      }
      ev.preventDefault(); markKeyboardUsed();
      if (runState === 'STAGE_CLEAR' && clearBonusStepsLeft > 0) { if (!ev.repeat) fastForwardStageClear(); }
      else if (gameOver) { if (!ev.repeat && activeOverlay === 'result') handleResultPrimaryAction(); }
      else if (runState === 'PLAYING' && !shakeTimer && !keyDropHeld && !ev.repeat) {
        keyDropHeld = true; activePointerType = null; pointerCanceled = false;
        holdActive = true; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false; updateHintKeyHighlights();
      }
    } else if (code === 'KeyS' || k === 's') {
      if (ev.repeat) return; ev.preventDefault(); markKeyboardUsed(); triggerShakeJar(); pulseButton(shakeBtn);
    } else if (code === 'KeyT' || k === 't') {
      if (ev.repeat) return; ev.preventDefault(); markKeyboardUsed(); openWorldGallery(worldBtn); pulseButton(worldBtn);
    } else if (code === 'KeyL' || k === 'l') {
      if (ev.repeat) return; ev.preventDefault(); markKeyboardUsed(); toggleLanguage(); pulseButton(langBtn);
    } else if (code === 'KeyM' || k === 'm') {
      if (ev.repeat) return; ev.preventDefault(); markKeyboardUsed(); AudioEngine.toggleMute(); pulseButton(soundBtn);
    } else if (code === 'KeyR' || k === 'r') {
      if (ev.repeat) return; ev.preventDefault(); markKeyboardUsed(); resetGame(); pulseButton(restartBtn);
    }
  });

  window.addEventListener('keyup', (ev) => {
    const code = ev.code || ''; const k = (ev.key || '').toLowerCase();
    if (k === 'shift' || code === 'ShiftLeft' || code === 'ShiftRight') keys.fine = false;
    else if (code === 'ArrowLeft' || code === 'KeyA' || k === 'arrowleft' || k === 'a') { keys.left = false; if (keys.right) lastMoveDir = 1; }
    else if (code === 'ArrowRight' || code === 'KeyD' || k === 'arrowright' || k === 'd') { keys.right = false; if (keys.left) lastMoveDir = -1; }
    else if (code === 'Space' || code === 'ArrowDown' || code === 'Enter' || k === ' ' || k === 'arrowdown' || k === 'enter') {
      if (keyDropHeld) {
        keyDropHeld = false; const power = chargeLevel;
        holdActive = false; holdTime = 0; chargeLevel = 0; chargeReadyPlayed = false;
        overchargeWarnPlayed = false; overchargeSparkTimer = 0; AudioEngine.stopOverchargeHum();
        requestDrop(power, power > 1.02);
      }
    }
    updateHintKeyHighlights();
  });

  window.addEventListener('blur', clearInputState);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearInputState(); AudioEngine.stopShake(); }
    else { handleCanvasViewportEvent(); drawNextPreview(); requestAnimationFrame(handleCanvasViewportEvent); }
  });

  function blurIfPointerClick(ev) { if (ev.detail > 0) ev.currentTarget.blur(); }
  function handleResultPrimaryAction() { if (runState === 'STAGE_CLEAR') startStage(currentStageId + 1); else resetGame(); }

  worldBtn.addEventListener('click', (ev) => { const btn = ev.currentTarget; blurIfPointerClick(ev); openWorldGallery(btn); });
  worldCloseBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); closeModalOverlay(); });
  worldOverlay.addEventListener('click', (ev) => { if (ev.target === worldOverlay) closeModalOverlay(); });
  langBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); toggleLanguage(); });
  soundBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); AudioEngine.toggleMute(); });
  restartBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); AudioEngine.unlock(); resetGame(); });
  playAgainBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); AudioEngine.unlock(); handleResultPrimaryAction(); });
  resReplayBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); AudioEngine.unlock(); resetGame(); });
  resStagesBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); openStageSelect(); });
  resEndlessBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); AudioEngine.unlock(); switchMode('endless'); });
  resLbBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); openLeaderboard(); });
  shakeBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); triggerShakeJar(); });
  modeStageBtn.addEventListener('click', (ev) => { const btn = ev.currentTarget; blurIfPointerClick(ev); requestModeSwitch('stage', btn); });
  modeEndlessBtn.addEventListener('click', (ev) => { const btn = ev.currentTarget; blurIfPointerClick(ev); requestModeSwitch('endless', btn); });
  stageChipBtn.addEventListener('click', (ev) => { const btn = ev.currentTarget; blurIfPointerClick(ev); if (gameMode === 'stage') openStageSelect(btn); });
  goalCellBtn.addEventListener('click', (ev) => { const btn = ev.currentTarget; blurIfPointerClick(ev); if (gameMode === 'stage') openStageSelect(btn); });
  stageSelectCloseBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); closeModalOverlay(); });
  lbBtn.addEventListener('click', (ev) => { const btn = ev.currentTarget; blurIfPointerClick(ev); openLeaderboard(null, btn); });
  lbCloseBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); closeModalOverlay(); });
  lbTabEndlessEl.addEventListener('click', (ev) => { blurIfPointerClick(ev); lbActiveTab = 'endless'; renderLeaderboard(); });
  lbTabStageEl.addEventListener('click', (ev) => { blurIfPointerClick(ev); lbActiveTab = 'stage'; renderLeaderboard(); });
  confirmCancelBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); closeModalOverlay(); });
  confirmOkBtn.addEventListener('click', (ev) => { blurIfPointerClick(ev); const target = pendingModeSwitch; closeModalOverlay(); if (target) switchMode(target); });

  window.addEventListener('pagehide', () => {
    flushPendingStageClearIfNeeded(); flushPendingEndlessBestIfNeeded();
    if (gameMode === 'endless' && best > bestBeforeRun) saveBest(best, true);
  });
  window.addEventListener('resize', handleCanvasViewportEvent);
  window.visualViewport?.addEventListener?.('resize', handleCanvasViewportEvent);
  window.addEventListener('orientationchange', () => { handleCanvasViewportEvent(); requestAnimationFrame(handleCanvasViewportEvent); });
  window.addEventListener('pageshow', handleCanvasViewportEvent);
  canvas.addEventListener('contextlost', (ev) => ev.preventDefault());
  canvas.addEventListener('contextrestored', () => {
    guideCacheKey = '';
    for (const w of WORLD_REGISTRY.values()) w.onContextRestored?.();
    canvasMetricsDirty = true; syncCanvasMetrics(true); render();
  });
  nextCanvas.addEventListener('contextlost', (ev) => ev.preventDefault());
  nextCanvas.addEventListener('contextrestored', () => { canvasMetricsDirty = true; syncCanvasMetrics(true); drawNextPreview(); });
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => { canvasMetricsDirty = true; syncCanvasMetrics(false); });
    ro.observe(canvas); ro.observe(nextCanvas);
  }
  watchDprChange();

  // Boot
  initStars();
  setupCanvas();
  resetGame();
  if (!prefersReducedMotion) getActiveWorld()?.vfx?.warmUp?.(vfxHost);

  if (new URLSearchParams(window.location.search).get('qa') === '1') {
    window.__JELLY_QA__ = {
      getState: () => {
        const vfxDiag = getActiveWorld()?.vfx?.getDiagnostics?.() || {};
        return {
          lang, worldId: activeWorldId, theme: activeWorldId,
          inputMode, gameMode, runState, activeOverlay,
          currentStageId, movesLeft, movesLimit,
          stageTargets: currentStage ? currentStage.stars.slice() : [],
          unlockedStage: profile.unlockedStage,
          score, displayScore, best, bestBeforeRun, profileEndlessBest: profile.endlessBest,
          maxTier, combo, maxCombo, dropCount, mergeCount, supernovaCount,
          feverMeter, feverTimer, luckyMeter, dangerTimer, gameOver,
          dropCooldown, chargeLevel, holdTime, shakeTimer,
          aimX, currentTier, currentKind, nextTier, nextKind, camDipY,
          settleTimer, clearBonusStepsLeft, stageClearCommitted, failReason,
          particleCount: particles.length, ringCount: rings.length,
          afterimageCount: afterimages.length, coreFlashCount: coreFlashes.length, popupCount: popups.length,
          comboLayerVisible: !comboLayerEl.hidden,
          scorePanelHot: scorePanelEl.classList.contains('is-hot'),
          scorePanelBlueFire: scorePanelEl.classList.contains('is-blue-fire'),
          redRim: comboLayerEl.classList.contains('red-rim'),
          glContextCount: window.__JELLY_GL_CTX_COUNT__ || 0,
          ...vfxDiag,
          slowMoTimer, hitstopTimer, screenFlashAlpha, prefersReducedMotion, uiDomWrites,
          popups: popups.map((p) => ({ x: p.x, y: p.y, text: p.text, size: p.size })),
          bodies: bodies.map((b) => ({
            id: b.id, x: b.x, y: b.y, vx: b.vx, vy: b.vy, r: b.r, tier: b.tier,
            kind: b.kind, angle: b.angle, omega: b.omega, dizzyMeter: b.dizzyMeter,
            dizzyTimer: b.dizzyTimer, dizzyCd: b.dizzyCd, inDanger: b.inDanger,
            overcharged: b.overcharged, slamAftershock: b.slamAftershock, lookX: b.lookX, lookY: b.lookY
          }))
        };
      },
      clearBodies: () => { bodies = []; particles = []; rings = []; afterimages = []; coreFlashes = []; popups = []; dangerTimer = 0; gameOver = false; runState = 'PLAYING'; closeAllOverlays(); },
      spawnBall: (x, y, tier, vx = 0, vy = 0, kind = 'normal') => { const b = makeBody(x, y, tier, vx, vy, kind); b.scaleX = 1; b.scaleY = 1; b.wobbleAmp = 0; b.age = 2.0; bodies.push(b); return b.id; },
      spawnWildLow: (x, y, vx = 0, vy = 0) => { const b = makeBody(x, y, 0, vx, vy, 'wild_low'); b.scaleX = 1; b.scaleY = 1; b.wobbleAmp = 0; b.age = 2.0; bodies.push(b); return b.id; },
      spawnWildHigh: (x, y, vx = 0, vy = 0) => { const b = makeBody(x, y, 0, vx, vy, 'wild_high'); b.scaleX = 1; b.scaleY = 1; b.wobbleAmp = 0; b.age = 2.0; bodies.push(b); return b.id; },
      setBodyProps: (id, props) => { const b = bodies.find((item) => item.id === id); if (b) Object.assign(b, props); },
      setCurrent: (tier, kind = 'normal') => { currentTier = tier; currentKind = kind; dropCooldown = 0; updateSpecialPill(); },
      setCurrentWild: (level = 'low') => { currentTier = 0; currentKind = level === 'high' ? 'wild_high' : 'wild_low'; dropCooldown = 0; updateSpecialPill(); },
      getWildConfig: () => ({ wildLowMaxTier: WILD_LOW_MAX_TIER, wildHighMaxTier: WILD_HIGH_MAX_TIER, spawnKindProbs: { ...SPAWN_KIND_PROBS }, luckyRewardProbs: { ...LUCKY_REWARD_PROBS } }),
      setNext: (tier, kind = 'normal') => { nextTier = tier; nextKind = kind; drawNextPreview(); },
      setMode: (mode, stageId = null) => switchMode(mode, stageId),
      startStage: (stageId) => startStage(stageId),
      getStageConfig: (stageId) => getStageConfig(stageId),
      setStageState: (opts = {}) => {
        if (typeof opts.movesLeft === 'number') movesLeft = opts.movesLeft;
        if (typeof opts.score === 'number') { score = opts.score; displayScore = opts.score; }
        if (typeof opts.dropCount === 'number') dropCount = opts.dropCount;
        if (typeof opts.combo === 'number') { combo = opts.combo; comboTimer = opts.comboTimer ?? 1.7; }
        if (typeof opts.runState === 'string') runState = opts.runState;
        updateStageHUD(true);
      },
      setScore: (val) => {
        score = Math.max(0, Math.round(val)); displayScore = score;
        if (gameMode === 'endless' && score > best) { best = score; bestEl.textContent = String(best); uiCache.best = String(best); }
        scoreEl.textContent = String(score); uiCache.score = String(score); updateStageHUD(true); updateWorldFoot(true);
      },
      triggerMerge: (tier, x = W * 0.5, y = H * 0.5, kindA = 'normal', kindB = 'normal') => {
        const a = makeBody(x - 10, y, tier, 0, 0, kindA); const b = makeBody(x + 10, y, tier, 0, 0, kindB);
        a.age = 2; b.age = 2; bodies.push(a, b);
        const nb = handleMerge(a, b); bodies = bodies.filter((item) => !item.dead); return nb ? nb.id : null;
      },
      triggerSupernova: (x = W * 0.5, y = H * 0.5) => {
        const a = makeBody(x - 10, y, TIERS_PHYS.length - 1, 0, 0, 'normal');
        const b = makeBody(x + 10, y, TIERS_PHYS.length - 1, 0, 0, 'normal');
        a.age = 2; b.age = 2; bodies.push(a, b); handleMerge(a, b); bodies = bodies.filter((item) => !item.dead);
      },
      triggerStageClear: () => startStageClear(),
      triggerStageFail: (reason = 'moves') => endStageFail(reason),
      openStageSelect: () => openStageSelect(),
      openLeaderboard: (tab = null) => openLeaderboard(tab),
      openWorldGallery: () => openWorldGallery(),
      closeModals: () => closeAllOverlays(),
      unlockStages: (n) => { profile.unlockedStage = Math.max(profile.unlockedStage, clampInt(n, 1, 999, 1)); saveProfile(profile); },
      endGameNow: () => endGame(),
      setWorld: (id, opts = {}) => setWorld(id, opts),
      getWorld: () => activeWorldId,
      listWorlds: () => WORLD_MANIFEST.map((m) => ({ id: m.id, available: m.available, registered: WORLD_REGISTRY.has(m.id), name: { ...m.name } })),
      validateWorlds: () => validateAllWorlds(),
      setTheme: (id, persist = true) => setWorld(id, { persist, immediate: true }),
      getTheme: () => activeWorldId,
      setCombo: (n, opts = {}) => {
        combo = Math.max(0, Math.floor(Number(n) || 0));
        comboTimer = combo > 0 ? (opts.comboTimer ?? 4.0) : 0;
        if (combo > maxCombo) maxCombo = combo;
        getActiveWorld()?.vfx?.onComboChange?.({ combo, time, x: opts.x ?? W * 0.5, y: opts.y ?? H * 0.52, stars: opts.stars ?? 42, VFX_COMBO }, vfxHost);
        updateComboUI(combo >= 2, true);
        if (!ctx.isContextLost?.()) render(0.016);
      },
      resetUiDomWrites: () => { uiDomWrites = 0; },
      setInputMode: (mode) => setInputMode(mode),
      setReducedMotion: (flag) => applyReducedMotion(flag),
      setLang: (nextLang) => { if (nextLang === 'zh' || nextLang === 'en') { lang = nextLang; applyLanguage(); } },
      triggerShake: () => { shakeCharges = Math.max(1, shakeCharges); triggerShakeJar(); },
      resetGame: () => resetGame(),
      dropNow: (power = 0, isOver = false) => dropJelly(power, isOver),
      getGlContextCount: () => window.__JELLY_GL_CTX_COUNT__ || 0,
      getActiveCssLinks: () => Array.from(document.querySelectorAll('link[data-world-css]')).map((el) => ({ id: el.dataset.worldCss, disabled: el.disabled })),
      getCanvasMetrics: () => {
        const rect = canvas.getBoundingClientRect();
        const nRect = nextCanvas.getBoundingClientRect();
        const gm = ctx.getTransform(); const nm = nextCtx.getTransform();
        return {
          dpr: window.devicePixelRatio || 1, effectiveDpr: getEffectiveDpr(),
          canvasWidth: canvas.width, canvasHeight: canvas.height, cssWidth: rect.width, cssHeight: rect.height,
          transform: [gm.a, gm.b, gm.c, gm.d, gm.e, gm.f],
          nextCanvasWidth: nextCanvas.width, nextCanvasHeight: nextCanvas.height,
          nextCssWidth: nRect.width, nextCssHeight: nRect.height,
          nextTransform: [nm.a, nm.b, nm.c, nm.d, nm.e, nm.f]
        };
      },
      scoreStore: ScoreStore
    };
  }

  requestAnimationFrame(frame);
})();

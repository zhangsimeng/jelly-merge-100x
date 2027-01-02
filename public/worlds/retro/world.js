(() => {
  'use strict';

  const MAX_COMBO_STARS = 140;
  const COMBO_STAR_COLORS = ['#ffde69', '#fff5cb', '#80ffe4', '#ff9b7e'];
  const RETRO_FONT_NUM = "'ShanghaiModeng', 'Avenir Next', 'DIN Alternate', 'Helvetica Neue', system-ui, sans-serif";
  const CANVAS_FONT_UI = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Noto Sans SC', 'SF Pro Text', system-ui, -apple-system, sans-serif";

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

  function makeTier(zh, en, mid, silhouette, face, badge, cheekHex = '#ffdce8') {
    return {
      name: { zh, en },
      palette: {
        hi: mixHex(mid, '#ffffff', 0.45),
        mid,
        lo: mixHex(mid, '#140c24', 0.34)
      },
      glow: hexToRgba(mid, 0.42),
      cheek: hexToRgba(cheekHex, 0.60),
      silhouette,
      badge,
      face
    };
  }

  // Per-world VFX state (encapsulated outside engine)
  let retroJarBg = null;
  let comboStars = [];
  let comboPopAnim = 0;
  let rimHitTime = -10;
  let scoreFireFn = null;
  let jarFireFn = null;

  function ensureScoreFire(host) {
    if (host.prefersReducedMotion() || typeof window.createWorldFire !== 'function') return null;
    if (!scoreFireFn) scoreFireFn = window.createWorldFire(host.scoreFireCanvas, true);
    return scoreFireFn;
  }

  function ensureJarFire(host) {
    if (host.prefersReducedMotion() || typeof window.createWorldFire !== 'function') return null;
    if (!jarFireFn) jarFireFn = window.createWorldFire(host.jarFireCanvas, false);
    return jarFireFn;
  }

  function pushStar(item) {
    if (comboStars.length >= MAX_COMBO_STARS) comboStars.shift();
    comboStars.push(item);
  }

  function spawnComboStars(x, y, count, reduced) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
      const spd = 110 + Math.random() * 360;
      pushStar({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 5 + Math.random() * 13,
        color: COMBO_STAR_COLORS[i % COMBO_STAR_COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.90
      });
    }
  }

  function spawnComboEmbers(x, y, n, host) {
    if (host.prefersReducedMotion()) return;
    const count = Math.min(16, 5 + Math.floor(n * 0.9));
    const hot = n >= 8;
    const list = [];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.1;
      const spd = 75 + Math.random() * (145 + Math.min(120, n * 10));
      const isTongue = i % 3 === 0;
      list.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        r: isTongue ? 4.2 + Math.random() * 4.2 : 2.2 + Math.random() * 2.8,
        color: i % 4 === 0 ? '#ffe680' : (hot && i % 3 === 1 ? '#ff4d26' : '#ff8a2b'),
        core: '#fff7cc',
        ember: true,
        tongue: isTongue,
        phase: Math.random() * Math.PI * 2,
        freq: 7 + Math.random() * 6,
        star: false,
        rot: 0,
        vrot: 0,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.46
      });
    }
    host.addParticles(list);
  }

  function drawComboStars(g) {
    if (comboStars.length === 0) return;
    for (let i = 0; i < comboStars.length; i++) {
      const st = comboStars[i];
      const u = st.life / st.maxLife;
      const r = st.size * (1 - 0.8 * u);
      const inner = r * 0.25;
      g.save();
      g.globalAlpha = Math.max(0, 1 - u);
      g.translate(st.x, st.y);
      g.rotate(st.rot);
      g.fillStyle = st.color;
      g.beginPath();
      g.moveTo(0, -r);
      g.lineTo(inner * 0.75, -inner);
      g.lineTo(r * 0.75, 0);
      g.lineTo(inner * 0.75, inner);
      g.lineTo(0, r);
      g.lineTo(-inner * 0.75, inner);
      g.lineTo(-r * 0.75, 0);
      g.lineTo(-inner * 0.75, -inner);
      g.closePath();
      g.fill();
      g.restore();
    }
  }

  function drawComboWatermark(ctx, state, kit) {
    if (state.gameOver || state.combo < 2) return;
    const { W, H, BLUE_FIRE_COMBO } = kit;
    const still = state.prefersReducedMotion;
    const fade = Math.min(1, state.comboTimer * 2.6);
    const pop = still ? 1 : 1 + Math.sin(comboPopAnim * Math.PI) * 0.15;
    const numText = String(state.combo);
    const numSize = Math.min(126, 86 + Math.min(state.combo, 15) * 2.6);
    const xSize = Math.round(numSize * 0.42);
    const isBlue = state.combo >= BLUE_FIRE_COMBO;
    const mainColor = isBlue ? '#9ae8ff' : (state.combo >= 10 ? '#ff9d5c' : '#ffe39a');
    const echoColor = isBlue ? '#2274f5' : (state.combo >= 10 ? '#ff4d24' : '#ff8a3d');

    ctx.save();
    ctx.translate(W / 2, H * 0.41);
    ctx.scale(pop, pop);
    ctx.textBaseline = 'middle';

    ctx.font = `900 ${numSize}px ${RETRO_FONT_NUM}`;
    const digits = [...numText];
    const track = -numSize * 0.08;
    const dWidths = digits.map((ch) => ctx.measureText(ch).width);
    const numW = dWidths.reduce((sum, w) => sum + w, 0) + Math.max(0, digits.length - 1) * track;
    ctx.font = `900 ${xSize}px ${RETRO_FONT_NUM}`;
    const xW = ctx.measureText('×').width;

    const xPos = -(numW * 0.5) - xW * 0.25 + 6;
    const numStart = xW * 0.35 + 4 - numW * 0.5;

    ctx.textAlign = 'center';
    ctx.font = `900 ${numSize}px ${RETRO_FONT_NUM}`;
    let cursor = numStart;
    digits.forEach((ch, i) => {
      const cx = cursor + dWidths[i] * 0.5;
      const cy = 4 + (digits.length > 1 ? (i % 2 === 0 ? -3.5 : 3.5) : 0);
      ctx.globalAlpha = fade * 0.14;
      ctx.fillStyle = echoColor;
      ctx.fillText(ch, cx + 6, cy + 6);
      ctx.globalAlpha = fade * 0.18;
      ctx.fillStyle = mainColor;
      ctx.fillText(ch, cx, cy);
      ctx.globalAlpha = fade * 0.12;
      ctx.strokeStyle = isBlue ? '#e6f9ff' : '#fff9e6';
      ctx.lineWidth = 1.5;
      ctx.strokeText(ch, cx, cy);
      cursor += dWidths[i] + track;
    });

    ctx.save();
    ctx.translate(xPos, -numSize * 0.20);
    ctx.rotate(-0.1);
    ctx.font = `900 ${xSize}px ${RETRO_FONT_NUM}`;
    ctx.globalAlpha = fade * 0.2;
    ctx.fillStyle = mainColor;
    ctx.fillText('×', 0, 0);
    ctx.restore();
    ctx.restore();
  }

  function getComboStampStyle(n, BLUE_FIRE_COMBO) {
    if (n >= BLUE_FIRE_COMBO) {
      return { top: '#f7fdff', bottom: '#8de4ff', block: '#1d6ef5', ink: '#061a40', xCol: '#6ae0ff', depth: 6 };
    }
    if (n >= 10) {
      return { top: '#ffd8b8', bottom: '#ff5d42', block: '#851824', ink: '#22080c', xCol: '#ffe285', depth: 5.5 };
    }
    if (n >= 6) {
      return { top: '#fff6c2', bottom: '#ffcf48', block: '#d63b32', ink: '#290f0c', xCol: '#fff0b3', depth: 5 };
    }
    return { top: '#fffdf5', bottom: '#ffedc2', block: '#d9642c', ink: '#24140e', xCol: '#ffd480', depth: 4.5 };
  }

  function drawRetroFace(g, r, tier, animatePreview, time) {
    const ink = '#262033';
    g.save();
    g.scale(r, r);
    g.lineWidth = Math.max(0.068, 1.55 / r);
    g.lineCap = 'round';
    g.strokeStyle = ink;

    function dot(x, y, rx, ry, color = ink) {
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    }

    function curve(x, y, width, bend) {
      g.beginPath();
      g.moveTo(x - width, y);
      g.quadraticCurveTo(x, y + bend, x + width, y);
      g.stroke();
    }

    const blink = animatePreview ? Math.max(0, 1 - Math.abs((time % 3.2) - 1) / 0.11) : 0;
    const smile = animatePreview ? Math.max(0, Math.sin(((time - 1) * Math.PI) / 1.6)) : 0;
    for (const side of [-1, 1]) {
      const x = side * 0.31;
      if (tier >= 2) dot(side * 0.43, 0.14, 0.132, 0.065, 'rgba(190, 40, 56, 0.27)');
      if (animatePreview && smile < 0.6) {
        dot(x, -0.055, 0.09 + blink * 0.025, 0.1 - blink * 0.078);
      } else if (tier === 1) {
        curve(x, -0.034, 0.09, 0);
      } else if (tier === 2 || tier === 5 || (tier === 4 && side === 1)) {
        curve(x, -0.022, 0.106, -0.17);
      } else if (tier === 7) {
        curve(x, -0.015, 0.126, 0.094);
      } else if (tier === 8) {
        g.beginPath();
        g.moveTo(x + side * 0.09, -0.14);
        g.lineTo(x - side * 0.08, -0.04);
        g.lineTo(x + side * 0.09, 0.035);
        g.stroke();
      } else if (tier === 9) {
        curve(x, -0.08, 0.11, 0);
        dot(x + 0.05, -0.038, 0.05, 0.06);
      } else {
        dot(x, -0.055, tier === 0 ? 0.091 : 0.081, tier === 6 ? 0.125 : 0.099);
      }
    }

    if (smile > 0) {
      curve(0, 0.14 - smile * 0.06, 0.1 + smile * 0.09, 0.08 + smile * 0.22);
    } else {
      switch (tier) {
        case 0: curve(0, 0.145, 0.07, 0); break;
        case 1: curve(0, 0.115, 0.11, 0.12); break;
        case 2: curve(0, 0.09, 0.145, 0.2); break;
        case 3: dot(0, 0.145, 0.094, 0.115); break;
        case 4: curve(0, 0.104, 0.126, 0.09); break;
        case 5:
          curve(-0.073, 0.1, 0.073, 0.116);
          curve(0.073, 0.1, 0.073, 0.116);
          break;
        case 6:
          dot(0, 0.149, 0.137, 0.121);
          dot(0, 0.203, 0.074, 0.045, '#ff9382');
          break;
        case 7: curve(0, 0.14, 0.094, 0.038); break;
        case 8: curve(0, 0.11, 0.082, 0.14); break;
        case 9:
          g.beginPath();
          g.moveTo(-0.07, 0.15);
          g.quadraticCurveTo(0.08, 0.22, 0.17, 0.065);
          g.stroke();
          break;
        case 10: curve(0, 0.105, 0.14, 0.115); break;
      }
    }
    g.restore();
  }

  function getComboBadgeTier(n) {
    if (n < 2) return 0;
    if (n < 4) return 1;
    if (n < 7) return 2;
    if (n < 12) return 3;
    return 4;
  }

  window.registerJellyWorld({
    id: 'retro',
    jarBgHex: '#1d3229',
    minContrast: 2.8,
    slime03MinDH: 45,
    fonts: {
      canvasUi: CANVAS_FONT_UI,
      canvasNum: RETRO_FONT_NUM
    },
    supernova: { zh: '超级新星！', en: 'SUPERNOVA!' },
    foot: {
      show: true,
      icon: 'flask',
      label: { zh: '果冻实验室 · 100x', en: 'JELLY LAB · 100x' }
    },
    dangerLine: {
      color: 'rgba(210, 166, 120, 0.44)',
      xStart: 29,
      xEndOffset: 72
    },
    tierGuideLineColor: 'rgba(213, 235, 214, 0.26)',
    tierGuideActiveRingColor: '#fffaf0',
    animateNextPreview: true,
    audio: {
      overtoneWave: 'triangle',
      shimmerGain: 1.0,
      detuneMul: 1.0
    },
    tiers: [
      makeTier('珊瑚露珠', 'Dewdrop Coral', '#ff7898', { type: 'sprout', color: '#5eead4', stroke: '#0f766e' }, { hl: 'drop', eye: 'dot', mouth: 'smallO' }, '🌿', '#ffdce8'),
      makeTier('柠檬汽水', 'Lemon Fizz', '#ffd042', { type: 'crest', variant: 'calyx', color: '#4ade80', stroke: '#166534' }, { hl: 'drop', eye: 'happyArc', mouth: 'catW' }, '🍋', '#ff9e9e'),
      makeTier('晴空泡泡', 'Sky Bubble', '#59b8ff', { type: 'earsRound', color: '#9ee0ff', inner: '#38b2ff', stroke: '#0e4c8a' }, { hl: 'crescent', eye: 'bigRound', mouth: 'halfMoon' }, '🫧', '#ffd8ec'),
      makeTier('青柠兔灵', 'Lime Bunny', '#7ee055', { type: 'earsLong', color: '#d4ff9c', inner: '#ff9ec4', stroke: '#2c7a1f' }, { hl: 'crescent', eye: 'coolTilt', mouth: 'smirk' }, '🐰', '#ffb8c8'),
      makeTier('紫晶浆果', 'Berry Amethyst', '#be84ff', { type: 'horns', color: '#f3d9ff', stroke: '#581c87' }, { hl: 'crescent', eye: 'starGlint', mouth: 'openHappy' }, '🍇', '#ffd0eb'),
      makeTier('熔橙琥珀', 'Amber Flame', '#ff9045', { type: 'flame', color: '#ffe066', inner: '#ff4d2e', stroke: '#9a3412' }, { hl: 'doubleArc', eye: 'sleepy', mouth: 'wave' }, '🔥', '#ffe8be'),
      makeTier('碧海薄荷', 'Aqua Fin', '#43dfb9', { type: 'fins', color: '#a5f3fc', stroke: '#0f766e' }, { hl: 'doubleArc', eye: 'watery', mouth: 'softSmile', bigCheek: true }, '🌊', '#ffcad9'),
      makeTier('樱桃秘药', 'Crimson Witch', '#ff7ec4', { type: 'hat', color: '#4c1d95', band: '#ffe066', stroke: '#2e1065' }, { hl: 'doubleArc', eye: 'catSharp', mouth: 'sideSmirk' }, '🧙', '#ffe4f2'),
      makeTier('星月蓝宝', 'Lunar Sapphire', '#6fa2ff', { type: 'crescent', color: '#fff3a1', stroke: '#925400' }, { hl: 'prism', eye: 'droopySweet', mouth: 'sweetArc' }, '🌙', '#ffd9ec'),
      makeTier('曜阳金晶', 'Solar Elixir', '#ffbc38', { type: 'halo', color: '#fff3a1', stroke: '#b45309', orbiter: { count: 1, color: '#fff3a1', speed: 1.6 } }, { hl: 'prism', eye: 'starPupil', mouth: 'bigGrin' }, '☀️', '#ff967d'),
      makeTier('贤者虹冠', 'Philosopher Prism', '#88eef2', { type: 'crown', color: '#ffe066', gem: '#ff6ec7', stroke: '#9a5800', orbiter: { count: 2, color: '#ffffff', speed: 1.9 } }, { hl: 'prism', eye: 'prismStar', mouth: 'proudGrin' }, '👑', '#ffd2f0')
    ],

    onContextRestored() {
      retroJarBg = null;
    },

    renderBackdrop(ctx, state, kit) {
      const { W, H, DANGER_Y, VFX_COMBO } = kit;
      const showComboFx = state.combo >= VFX_COMBO && !state.gameOver && !state.prefersReducedMotion;
      if (showComboFx) {
        ctx.clearRect(-48, -48, W + 96, H + 96);
      } else {
        if (!retroJarBg) {
          retroJarBg = ctx.createLinearGradient(0, 0, 0, H);
          retroJarBg.addColorStop(0, '#233b31');
          retroJarBg.addColorStop(1, '#14271f');
        }
        ctx.fillStyle = retroJarBg;
        ctx.fillRect(-48, -48, W + 96, H + 96);
      }
      kit.drawTierGuide();

      ctx.save();
      ctx.font = `600 16px ${RETRO_FONT_NUM}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let i = 0; i <= 16; i++) {
        const y = DANGER_Y + (i * (H - 16 - DANGER_Y)) / 16;
        const major = i % 4 === 0;
        const length = major ? 14 : 7;
        ctx.fillStyle = i === 0 ? '#e3a675' : (major ? '#a4b4a1' : '#687e70');
        ctx.fillRect(W - 10 - length, y, length, 1.25);
        if (major) ctx.fillText(String(100 - i * 6.25), W - 30, y);
      }
      ctx.restore();

      drawComboWatermark(ctx, state, kit);
      drawComboStars(ctx);
    },

    renderForeground(ctx, state, kit) {
      const { W, H } = kit;
      ctx.save();
      ctx.strokeStyle = 'rgba(189, 212, 185, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 16);
      ctx.quadraticCurveTo(W * 0.5, -1, W - 12, 16);
      ctx.moveTo(12, H - 16);
      ctx.quadraticCurveTo(W * 0.5, H + 1, W - 12, H - 16);
      ctx.stroke();
      ctx.restore();
    },

    drawComboPopup(ctx, pop, state, kit) {
      if (!pop.isCombo || !pop.comboCount) return false;
      const { BLUE_FIRE_COMBO } = kit;
      const style = getComboStampStyle(pop.comboCount, BLUE_FIRE_COMBO);
      const numText = String(pop.comboCount);
      const digits = [...numText];
      const showLabel = pop.comboCount < 10;
      const numSize = showLabel ? pop.size : Math.min(54, pop.size + 4);
      const xSize = Math.round(numSize * 0.52);
      const labelSize = Math.max(12, Math.round(numSize * 0.35));

      ctx.font = `900 ${numSize}px ${RETRO_FONT_NUM}`;
      const track = -numSize * 0.085;
      const dWidths = digits.map((ch) => ctx.measureText(ch).width);
      const numW = dWidths.reduce((sum, w) => sum + w, 0) + Math.max(0, digits.length - 1) * track;
      ctx.font = `900 ${xSize}px ${RETRO_FONT_NUM}`;
      const xW = ctx.measureText('×').width;

      const numY = 5;
      const numCenterX = xW * 0.34 + 3;
      const numStart = numCenterX - numW * 0.5;
      const xX = numStart - xW * 0.36;
      const xY = -numSize * 0.14;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      const digitSlots = [];
      let cursor = numStart;
      digits.forEach((ch, i) => {
        const staggerY = digits.length > 1 ? (i % 2 === 0 ? -2.6 : 2.6) : 0;
        const microRot = digits.length > 1 ? (i % 2 === 0 ? -0.035 : 0.035) : 0;
        digitSlots.push({ ch, x: cursor + dWidths[i] * 0.5, y: numY + staggerY, rot: microRot });
        cursor += dWidths[i] + track;
      });

      ctx.font = `900 ${numSize}px ${RETRO_FONT_NUM}`;
      const d = style.depth;
      for (const step of [1, 0.55]) {
        const ox = d * step;
        const oy = d * step;
        for (const slot of digitSlots) {
          ctx.save();
          ctx.translate(slot.x + ox, slot.y + oy);
          if (slot.rot) ctx.rotate(slot.rot);
          ctx.lineWidth = 3.8;
          ctx.strokeStyle = style.ink;
          ctx.strokeText(slot.ch, 0, 0);
          ctx.fillStyle = style.block;
          ctx.fillText(slot.ch, 0, 0);
          ctx.restore();
        }
      }

      const gNum = ctx.createLinearGradient(0, numY - numSize * 0.48, 0, numY + numSize * 0.48);
      gNum.addColorStop(0, style.top);
      gNum.addColorStop(1, style.bottom);
      for (const slot of digitSlots) {
        ctx.save();
        ctx.translate(slot.x, slot.y);
        if (slot.rot) ctx.rotate(slot.rot);
        ctx.lineWidth = 3.6;
        ctx.strokeStyle = style.ink;
        ctx.strokeText(slot.ch, 0, 0);
        ctx.fillStyle = gNum;
        ctx.fillText(slot.ch, 0, 0);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(xX, xY);
      ctx.rotate(-0.12);
      ctx.font = `900 ${xSize}px ${RETRO_FONT_NUM}`;
      ctx.lineWidth = 3.0;
      ctx.strokeStyle = style.ink;
      ctx.strokeText('×', 2.6, 2.6);
      ctx.fillStyle = style.block;
      ctx.fillText('×', 2.6, 2.6);
      ctx.strokeText('×', 0, 0);
      ctx.fillStyle = style.xCol;
      ctx.fillText('×', 0, 0);
      ctx.restore();

      if (showLabel) {
        ctx.save();
        ctx.translate(xX - 2, -numSize * 0.50);
        ctx.rotate(-0.08);
        ctx.font = `700 ${labelSize}px ${CANVAS_FONT_UI}`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(10, 18, 15, 0.45)';
        ctx.strokeText(state.comboStampLabel, 0, 1.5);
        ctx.fillStyle = 'rgba(10, 18, 15, 0.65)';
        ctx.fillText(state.comboStampLabel, 0, 1.5);
        ctx.fillStyle = '#ffe5bf';
        ctx.fillText(state.comboStampLabel, 0, 0);
        ctx.restore();
      }
      return true;
    },

    drawOrb(g, x, y, r, tier, opts, kit) {
      const spec = kit.getTierSpec(tier);
      const time = kit.getTime();
      const still = kit.isReducedMotion();
      const kind = opts.kind ?? 'normal';
      const isWildLow = kind === 'wild_low';
      const isWildHigh = kind === 'wild_high';
      const isWild = isWildLow || isWildHigh;
      const isCharge = kind === 'charge';
      const isBouncy = kind === 'bouncy' && ((opts.bounceCharges ?? 0) > 0 || opts.minimal || opts.preview);
      const isLocked = Boolean(opts.locked);
      const sx = opts.scaleX ?? 1;
      const sy = opts.scaleY ?? 1;
      const sqAng = opts.squashAngle ?? 0;
      const wobblePhase = opts.wobblePhase ?? 0;
      const wobbleAmp = opts.wobbleAmp ?? 0;
      const faceAngle = opts.angle ?? 0;
      const id = opts.id ?? 0;
      const joy = opts.joy ?? false;
      const impact = opts.impact ?? false;
      const dizzy = opts.dizzy ?? false;
      const charging = opts.charging ?? false;
      const overchargeRatio = opts.overchargeRatio ?? 0;
      const blink = opts.blink ?? false;
      const danger = opts.danger ?? false;
      const flash = opts.flash ?? 0;
      const allowMicroAnim = opts.allowMicroAnim ?? true;
      const silOpts = { id, retroStyle: true, locked: isLocked, preview: Boolean(opts.preview), guide: Boolean(opts.guide), allowMicroAnim };

      g.save();
      g.globalAlpha = opts.alpha ?? 1;
      g.translate(x, y);
      g.rotate(sqAng);
      g.scale(sx, sy);
      g.rotate(-sqAng);

      if (!isWild) {
        g.save();
        g.rotate(faceAngle * 0.35);
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'back', silOpts);
        g.restore();
      }

      kit.traceJellyBlob(g, r, wobblePhase, wobbleAmp);
      if (isLocked) {
        g.fillStyle = '#c8c0b1';
      } else if (isWildLow) {
        g.fillStyle = '#4d6d8c';
      } else if (isWildHigh) {
        g.fillStyle = '#6b3b7e';
      } else if (spec.prismatic) {
        const rainbow = g.createLinearGradient(-r, 0, r, 0);
        rainbow.addColorStop(0, '#ff9bd6');
        rainbow.addColorStop(0.32, '#ffdf84');
        rainbow.addColorStop(0.65, spec.mid);
        rainbow.addColorStop(1, '#b99bff');
        g.fillStyle = rainbow;
      } else {
        g.fillStyle = spec.mid;
      }
      g.fill();

      if (flash > 0 && !still && !isLocked) {
        g.fillStyle = `rgba(255, 255, 255, ${Math.min(0.75, flash * 2.4).toFixed(3)})`;
        g.fill();
      }

      kit.traceJellyBlob(g, r * 0.934, wobblePhase, wobbleAmp, -0.0152 * r, -0.0539 * r, false);
      g.fillStyle = isLocked ? 'rgba(64, 52, 42, 0.16)' : 'rgba(64, 23, 38, 0.14)';
      g.fill('evenodd');

      if (isLocked) {
        g.strokeStyle = 'rgba(72, 65, 56, 0.45)';
        g.lineWidth = Math.max(1.2, r * 0.06);
        kit.traceJellyBlob(g, r - g.lineWidth * 0.5, wobblePhase, wobbleAmp);
        g.stroke();
      } else if (overchargeRatio > 0) {
        g.strokeStyle = Math.sin(time * 28) > 0 ? '#ff4275' : '#ff942e';
        g.lineWidth = Math.max(2.0, r * 0.09);
        kit.traceJellyBlob(g, r - g.lineWidth * 0.5, wobblePhase, wobbleAmp);
        g.stroke();
      } else if (isWildLow) {
        g.strokeStyle = '#d7f4ff';
        g.lineWidth = Math.max(1.8, r * 0.085);
        kit.traceJellyBlob(g, r - g.lineWidth * 0.5, wobblePhase, wobbleAmp);
        g.stroke();
      } else if (isWildHigh) {
        g.strokeStyle = '#ffd86b';
        g.lineWidth = Math.max(2.1, r * 0.095);
        kit.traceJellyBlob(g, r - g.lineWidth * 0.5, wobblePhase, wobbleAmp);
        g.stroke();
      } else if (isBouncy || isCharge) {
        g.strokeStyle = isBouncy ? '#155247' : '#ffe866';
        g.lineWidth = Math.max(1.5, r * 0.075);
        if (isBouncy) g.setLineDash([r * 0.19, r * 0.16]);
        kit.traceJellyBlob(g, r - g.lineWidth * 0.85, wobblePhase, wobbleAmp);
        g.stroke();
        g.setLineDash([]);
      }

      if (isLocked) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        g.font = `800 ${Math.max(10, Math.round(r * 0.68))}px ${RETRO_FONT_NUM}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#5c5448';
        g.fillText('?', 0, r * 0.06);
      } else if (isWildLow) {
        if (opts.minimal || opts.preview) {
          kit.drawStar(g, 0, 0, r * 0.52, still ? 0 : time * 1.2, '#e6fbff');
        } else {
          kit.drawStar(g, 0, -r * 0.16, r * 0.36, still ? 0 : time * 1.2, '#e6fbff');
          g.font = `800 ${Math.max(9, Math.round(r * 0.44))}px ${RETRO_FONT_NUM}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.lineWidth = 2.6;
          g.lineJoin = 'round';
          g.strokeStyle = '#182b3a';
          g.strokeText('≤6', 0, r * 0.44);
          g.fillStyle = '#ffffff';
          g.fillText('≤6', 0, r * 0.44);
        }
      } else if (isWildHigh) {
        const cy = (opts.minimal || opts.preview) ? -r * 0.10 : -r * 0.24;
        const cw = (opts.minimal || opts.preview) ? r * 0.42 : r * 0.36;
        const ch = (opts.minimal || opts.preview) ? r * 0.32 : r * 0.26;
        g.fillStyle = '#fff099';
        g.strokeStyle = '#8a4800';
        g.lineWidth = (opts.minimal || opts.preview) ? 1.0 : Math.max(1.2, r * 0.05);
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(-cw, cy + ch * 0.6);
        g.lineTo(-cw * 1.15, cy - ch * 0.45);
        g.lineTo(-cw * 0.4, cy + ch * 0.05);
        g.lineTo(0, cy - ch * 0.72);
        g.lineTo(cw * 0.4, cy + ch * 0.05);
        g.lineTo(cw * 1.15, cy - ch * 0.45);
        g.lineTo(cw, cy + ch * 0.6);
        g.closePath();
        g.fill();
        g.stroke();
        kit.drawStar(g, 0, cy - ch * 0.72, (opts.minimal || opts.preview) ? r * 0.16 : r * 0.12, still ? 0 : time * 1.6, '#ffffff');
        if (!opts.minimal && !opts.preview) {
          g.font = `800 ${Math.max(9, Math.round(r * 0.42))}px ${RETRO_FONT_NUM}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.lineWidth = 2.8;
          g.lineJoin = 'round';
          g.strokeStyle = '#3b1838';
          g.strokeText('≤8', 0, r * 0.44);
          g.fillStyle = '#fff7cc';
          g.fillText('≤8', 0, r * 0.44);
        }
      } else if (opts.guide) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
      } else if (opts.preview) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        drawRetroFace(g, r, tier, Boolean(opts.animatePreview), time);
        if (isCharge) kit.drawLightningBolt(g, 0, -r * 0.56, Math.max(0.45, r / 26), '#ffe866');
        else if (isBouncy) {
          g.fillStyle = '#d6fff4';
          g.beginPath();
          g.arc(0, r * 0.52, Math.max(1.5, r * 0.16), 0, Math.PI * 2);
          g.fill();
        }
      } else if (opts.minimal && !opts.animatePreview) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        if (isCharge) kit.drawLightningBolt(g, 0, 0, r / 17, '#ffe866');
        else if (isBouncy) {
          g.fillStyle = '#d6fff4';
          g.beginPath();
          g.arc(0, 0, r * 0.24, 0, Math.PI * 2);
          g.fill();
        } else {
          drawRetroFace(g, r, tier, false, time);
        }
      } else {
        const expr = danger ? 'danger' : (impact ? 'impact' : (joy ? 'joy' : (flash > 0 ? 'impact' : (dizzy ? 'dizzy' : (charging ? 'charging' : (blink ? 'blink' : 'idle'))))));
        g.save();
        g.rotate(faceAngle * (expr === 'dizzy' ? 1.0 : 0.35));
        const ex = r * 0.30;
        const ey = -r * 0.04;
        const eyeR = Math.max(1.7, r * 0.10);
        const my = ey + r * 0.18;
        if (expr === 'idle') {
          drawRetroFace(g, r, tier, Boolean(opts.animatePreview), time);
        } else if (expr === 'blink') {
          g.strokeStyle = '#262033';
          g.lineWidth = Math.max(1.4, r * 0.072);
          g.lineCap = 'round';
          for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(side * ex - eyeR, ey);
            g.lineTo(side * ex + eyeR, ey);
            g.stroke();
          }
          g.beginPath();
          g.arc(0, my - r * 0.03, r * 0.10, 0.2, Math.PI - 0.2);
          g.stroke();
        } else if (expr === 'dizzy') {
          kit.drawDizzySpirals(g, ex, ey, eyeR, time * 8.2 + id);
          g.strokeStyle = '#262033';
          g.lineWidth = Math.max(1.3, r * 0.068);
          g.lineCap = 'round';
          const w = r * 0.15;
          const wob = Math.sin(time * 12 + id) * r * 0.025;
          g.beginPath();
          g.moveTo(-w, my + wob);
          g.quadraticCurveTo(-w * 0.5, my - r * 0.06 - wob, 0, my + wob * 0.5);
          g.quadraticCurveTo(w * 0.5, my + r * 0.06 + wob, w, my - wob);
          g.stroke();
        } else if (expr === 'danger') {
          drawRetroFace(g, r, tier, false, time);
          g.fillStyle = '#9be8ff';
          g.beginPath();
          const sx2 = r * 0.52;
          const sy2 = -r * 0.36 + (still ? 0 : Math.sin(time * 8) * 2);
          g.moveTo(sx2, sy2 - r * 0.16);
          g.quadraticCurveTo(sx2 + r * 0.13, sy2 + r * 0.05, sx2, sy2 + r * 0.1);
          g.quadraticCurveTo(sx2 - r * 0.13, sy2 + r * 0.05, sx2, sy2 - r * 0.16);
          g.fill();
        } else if (expr === 'impact') {
          g.strokeStyle = '#262033';
          g.fillStyle = '#262033';
          g.lineWidth = Math.max(1.4, r * 0.075);
          g.lineCap = 'round';
          for (const dir of [-1, 1]) {
            const ox = dir * ex;
            g.beginPath();
            g.moveTo(ox - dir * eyeR * 0.85, ey - eyeR * 0.6);
            g.lineTo(ox + dir * eyeR * 0.55, ey);
            g.lineTo(ox - dir * eyeR * 0.85, ey + eyeR * 0.6);
            g.stroke();
          }
          g.beginPath();
          g.ellipse(0, my + r * 0.02, r * 0.095, r * 0.115, 0, 0, Math.PI * 2);
          g.fill();
        } else if (expr === 'joy') {
          g.strokeStyle = '#262033';
          g.lineWidth = Math.max(1.4, r * 0.075);
          g.lineCap = 'round';
          for (const dir of [-1, 1]) {
            g.beginPath();
            g.arc(dir * ex, ey + eyeR * 0.35, eyeR * 1.0, Math.PI * 1.12, Math.PI * 1.88);
            g.stroke();
          }
          g.beginPath();
          g.arc(0, my - r * 0.02, r * 0.14, 0.15, Math.PI - 0.15);
          g.stroke();
        } else if (expr === 'charging') {
          const isOver = overchargeRatio > 0;
          g.strokeStyle = '#262033';
          g.fillStyle = '#262033';
          g.lineWidth = Math.max(1.4, r * 0.072);
          g.lineCap = 'round';
          for (const dir of [-1, 1]) {
            const ox = dir * ex;
            g.beginPath();
            g.arc(ox, ey, eyeR * (isOver ? 1.12 : 0.92), 0, Math.PI * 2);
            g.fill();
            g.beginPath();
            g.moveTo(ox - dir * eyeR * 0.95, ey - eyeR * 0.92);
            g.lineTo(ox + dir * eyeR * 0.9, ey - eyeR * (isOver ? 1.38 : 1.16));
            g.stroke();
          }
          if (isOver) {
            g.beginPath();
            g.ellipse(0, my + r * 0.02, r * 0.11, r * 0.095, 0, 0, Math.PI * 2);
            g.fill();
          } else {
            g.beginPath();
            g.moveTo(-r * 0.10, my + r * 0.02);
            g.lineTo(r * 0.10, my + r * 0.02);
            g.stroke();
          }
        }
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        if (isCharge) kit.drawLightningBolt(g, 0, -r * 0.56, Math.max(0.5, r / 30), '#ffe866');
        g.restore();

        if (expr === 'dizzy' && opts.showDizzyStars) {
          kit.drawDizzyOrbitStars(g, r, time * 5.2 + id * 0.9);
        }
      }

      g.restore();
    },

    vfx: {
      warmUp(host) {
        if (host.prefersReducedMotion()) return;
        const sf = ensureScoreFire(host);
        const jf = ensureJarFire(host);
        sf?.resume?.();
        jf?.resume?.();
      },
      pause(host) {
        scoreFireFn?.pause?.();
        jarFireFn?.pause?.();
        comboStars.length = 0;
        host.setComboLayer(false, 0);
        host.setComboBadge({ hot: false, blueFire: false, redRim: false, tier: 0, text: '', pct: 0, triggerPop: false });
        host.setInstClass('is-fever', false);
        host.setInstClass('is-prismatic', false);
      },
      onReset() {
        comboStars = [];
        comboPopAnim = 0;
        rimHitTime = -10;
      },
      onMerge(ev, host) {
        if (ev.combo >= 2) {
          comboPopAnim = 1;
          spawnComboEmbers(ev.mx, ev.my, ev.combo, host);
        }
        if (ev.combo >= ev.VFX_COMBO) {
          rimHitTime = ev.time;
          spawnComboStars(ev.mx, ev.my, ev.combo === ev.VFX_COMBO ? 42 : 20, host.prefersReducedMotion());
        }
      },
      onComboChange(ev, host) {
        if (ev.combo >= ev.VFX_COMBO && !host.prefersReducedMotion()) {
          rimHitTime = ev.time;
          spawnComboStars(ev.x, ev.y, ev.stars, false);
        } else if (ev.combo === 0) {
          comboStars.length = 0;
        }
      },
      onReducedMotion(reduced, host) {
        if (reduced) {
          scoreFireFn?.pause?.();
          jarFireFn?.pause?.();
          comboStars.length = 0;
          host.setComboLayer(false, 0);
        } else {
          this.warmUp(host);
        }
      },
      onLightPrism(host) {
        host.setInstClass('is-prismatic', true);
      },
      update(dt, state) {
        if (!state.gameplayPaused && comboPopAnim > 0) {
          comboPopAnim = Math.max(0, comboPopAnim - dt * 3.8);
        }
        if (comboStars.length === 0) return;
        let kept = 0;
        for (let i = 0; i < comboStars.length; i++) {
          const st = comboStars[i];
          st.life += dt;
          if (st.life >= st.maxLife) continue;
          st.vy += 280 * dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          st.rot += st.vrot * dt;
          comboStars[kept++] = st;
        }
        comboStars.length = kept;
      },
      updateUI(state, host, triggerPop, force) {
        const tier = state.gameOver ? 0 : getComboBadgeTier(state.combo);
        const hot = tier >= 1;
        const blueFire = !state.gameOver && state.combo >= state.BLUE_FIRE_COMBO;
        const redRim = !state.gameOver && state.combo >= state.RED_RIM_COMBO;
        const pct = hot ? Math.max(0, Math.min(1, state.comboTimer / 1.7)) : 0;
        host.setComboBadge({
          hot,
          blueFire,
          redRim,
          tier,
          text: hot ? state.scoreComboText : '',
          pct,
          triggerPop: hot && triggerPop && !state.prefersReducedMotion,
          force
        });
        host.setInstClass('is-fever', state.feverTimer > 0 && !state.gameOver, force);
        host.setInstClass('is-prismatic', state.prismTimer > 0 && !state.gameOver, force);
      },
      render(frameDt, state, host) {
        const showComboFx = state.combo >= state.VFX_COMBO && !state.gameOver && !state.prefersReducedMotion;
        if (state.combo >= 2 && !state.gameOver && !state.prefersReducedMotion) {
          const sf = ensureScoreFire(host);
          if (sf) {
            if (sf.isPaused()) sf.resume();
            const blueFire = state.combo >= state.BLUE_FIRE_COMBO ? 1 : 0;
            const scoreBoost = blueFire ? 1 : (state.combo >= 8 ? 0.55 : 0);
            sf(state.time, scoreBoost, frameDt, blueFire, 0);
          }
          if (showComboFx) {
            const jf = ensureJarFire(host);
            if (jf) {
              if (jf.isPaused()) jf.resume();
              jf(state.time, state.combo >= state.RED_RIM_COMBO, frameDt, Math.max(0, 1 - (state.time - rimHitTime) / 0.1), 0);
            }
          } else if (jarFireFn && !jarFireFn.isPaused()) {
            jarFireFn.pause();
          }
        } else {
          if (scoreFireFn && !scoreFireFn.isPaused()) scoreFireFn.pause();
          if (jarFireFn && !jarFireFn.isPaused()) jarFireFn.pause();
        }
        host.setComboLayer(showComboFx, showComboFx ? Math.min(1, state.comboTimer * 2.5) : 0);
      },
      getDiagnostics() {
        return {
          comboStarCount: comboStars.length,
          scoreFireReady: Boolean(scoreFireFn?.isReady?.()),
          jarFireReady: Boolean(jarFireFn?.isReady?.()),
          scoreFirePaused: Boolean(scoreFireFn?.isPaused?.()),
          jarFirePaused: Boolean(jarFireFn?.isPaused?.()),
          scoreFireLost: Boolean(scoreFireFn?.isLost?.()),
          jarFireLost: Boolean(jarFireFn?.isLost?.())
        };
      }
    }
  });
})();

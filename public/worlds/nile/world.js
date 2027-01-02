(() => {
  'use strict';

  const MAX_NILE_SPARKS = 72;
  const FONT_SERIF = "Georgia, 'Times New Roman', 'Songti SC', serif";
  const CANVAS_FONT_UI = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Noto Sans SC', 'SF Pro Text', system-ui, -apple-system, sans-serif";

  // D Hijaz scale (D, Eb, F#, G, A, Bb, C#) across 2+ octaves (Hz)
  const HIJAZ_SCALE = [
    293.66, 311.13, 369.99, 392.00, 440.00, 466.16, 554.37,
    587.33, 622.25, 739.99, 783.99, 880.00, 932.33, 1108.73, 1174.66
  ];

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

  function makeRelic(zh, en, mid, silhouette, face, badge, cheekHex = '#ffe7ba') {
    return {
      name: { zh, en },
      palette: {
        hi: mixHex(mid, '#fff7dc', 0.56),
        mid,
        lo: mixHex(mid, '#091529', 0.44)
      },
      glow: hexToRgba(mid, 0.45),
      cheek: hexToRgba(cheekHex, 0.46),
      silhouette,
      badge,
      face
    };
  }

  // World-encapsulated VFX state
  let nileJarBg = null;
  let nileSparks = [];
  let vortexPhase = 0;
  let solarPulse = 0;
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

  function spawnNileSparks(cx, cy, count, reduced) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      if (nileSparks.length >= MAX_NILE_SPARKS) nileSparks.shift();
      const ang = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 88;
      nileSparks.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
        ang,
        radius: 36 + Math.random() * 140,
        spin: (1.2 + Math.random() * 1.9) * (i % 2 === 0 ? 1 : -1),
        size: 2.2 + Math.random() * 3.8,
        color: i % 3 === 0 ? '#fff5c8' : (i % 3 === 1 ? '#ffd35c' : '#6ef0d0'),
        life: 0,
        maxLife: 0.75 + Math.random() * 0.95
      });
    }
  }

  function drawGoldDiamond(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x, y - r);
    g.lineTo(x + r * 0.65, y);
    g.lineTo(x, y + r);
    g.lineTo(x - r * 0.65, y);
    g.closePath();
    g.fill();
  }

  function drawTempleBackdropDetails(ctx, W, H, DANGER_Y) {
    // Left & right carved papyrus/lotus columns
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 200, 105, 0.16)';
    ctx.lineWidth = 1.25;
    for (const [x1, x2, capX] of [[16, 23, 19.5], [W - 23, W - 16, W - 19.5]]) {
      ctx.beginPath();
      ctx.moveTo(x1, 0); ctx.lineTo(x1, H);
      ctx.moveTo(x2, 0); ctx.lineTo(x2, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(capX - 13, H - 6); ctx.quadraticCurveTo(capX, H - 22, capX + 13, H - 6);
      ctx.moveTo(capX - 11, 14); ctx.quadraticCurveTo(capX, 28, capX + 11, 14);
      ctx.stroke();
    }

    // Subtle central winged sun-disk watermark
    ctx.fillStyle = 'rgba(247, 207, 108, 0.10)';
    ctx.save();
    ctx.translate(W * 0.5, H * 0.40);
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 20, -4);
      ctx.quadraticCurveTo(dir * 54, -18, dir * 92, -3);
      ctx.quadraticCurveTo(dir * 58, 2, dir * 24, 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Right-side gold-foil sun-disk stele ruler (C / L / 0)
    const ticks = 16;
    ctx.font = `700 13px ${FONT_SERIF}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const labels = { 0: 'C', 8: 'L', 16: '0' };
    for (let i = 0; i <= ticks; i++) {
      const y = DANGER_Y + (i * (H - 18 - DANGER_Y)) / ticks;
      const major = i % 4 === 0;
      const len = major ? 13 : 6.5;
      ctx.fillStyle = i === 0 ? '#f6d068' : (major ? 'rgba(246, 208, 112, 0.62)' : 'rgba(246, 208, 112, 0.28)');
      ctx.fillRect(W - 28 - len, y, len, major ? 1.5 : 1);
      if (i === 0) {
        ctx.fillStyle = '#e56846';
        ctx.beginPath(); ctx.arc(W - 35, y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      if (labels[i] !== undefined) {
        ctx.fillStyle = '#f3cd70';
        ctx.fillText(labels[i], W - 45, y + 0.5);
      }
    }
    ctx.restore();
  }

  function drawSandVortexClimax(ctx, state, kit) {
    const { W, H, VFX_COMBO } = kit;
    const isClimax = !state.gameOver && (state.combo >= VFX_COMBO || solarPulse > 0.05);
    if (!isClimax && nileSparks.length === 0) return;
    const cx = W * 0.5;
    const cy = H * 0.35;
    const intensity = Math.max(
      solarPulse,
      state.combo >= VFX_COMBO ? Math.min(1, state.comboTimer * 2.2) : 0
    );
    const still = state.prefersReducedMotion;

    if (isClimax && intensity > 0.02) {
      ctx.save();
      // Molten solar radial corona (zero blur filter)
      const corona = ctx.createRadialGradient(cx, cy, 12, cx, cy, 195);
      corona.addColorStop(0, `rgba(255, 234, 148, ${(0.44 * intensity).toFixed(3)})`);
      corona.addColorStop(0.5, `rgba(242, 175, 45, ${(0.18 * intensity).toFixed(3)})`);
      corona.addColorStop(1, 'rgba(242, 175, 45, 0)');
      ctx.fillStyle = corona;
      ctx.beginPath(); ctx.arc(cx, cy, 195, 0, Math.PI * 2); ctx.fill();

      // Rotating dashed sun-disk halo
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(still ? 0 : vortexPhase * 0.55);
      ctx.strokeStyle = `rgba(255, 224, 128, ${(0.55 * intensity).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([12, 7]);
      ctx.beginPath(); ctx.arc(0, 0, 108, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(still ? 0 : -vortexPhase * 1.15);
      ctx.strokeStyle = `rgba(110, 240, 208, ${(0.32 * intensity).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.arc(0, 0, 134, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 4 animated golden sand vortex arcs
      if (!still) {
        ctx.strokeStyle = `rgba(255, 216, 110, ${(0.72 * intensity).toFixed(3)})`;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = vortexPhase * 0.8 + i * (Math.PI * 0.5);
          ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.5;
          if (i % 2 === 1) ctx.setLineDash([5, 7]); else ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(cx, cy, 62 + i * 24, a, a + 1.45);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // Georgia serif ×20 watermark
      if (state.combo >= 2) {
        ctx.globalAlpha = Math.min(1, intensity * 0.46);
        ctx.font = `700 ${Math.min(108, 72 + Math.min(state.combo, 20) * 1.8)}px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#ffdc70';
        ctx.strokeText(`×${state.combo}`, cx, cy + 4);
        ctx.fillStyle = '#ffe48a';
        ctx.globalAlpha = Math.min(1, intensity * 0.28);
        ctx.fillText(`×${state.combo}`, cx, cy + 4);
      }
      ctx.restore();
    }

    // Flowing diamond desert gold sparks
    if (nileSparks.length > 0 && !still) {
      ctx.save();
      for (let i = 0; i < nileSparks.length; i++) {
        const sp = nileSparks[i];
        const u = sp.life / sp.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - u);
        drawGoldDiamond(ctx, sp.x, sp.y, sp.size * (1 - 0.55 * u), sp.color);
      }
      ctx.restore();
    }
  }

  function drawComboWatermark(ctx, state, kit) {
    if (state.gameOver || state.combo < 2 || state.combo >= kit.VFX_COMBO) return;
    const { W, H } = kit;
    const fade = Math.min(1, state.comboTimer * 2.6);
    ctx.save();
    ctx.translate(W * 0.5, H * 0.40);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.min(96, 68 + state.combo * 2)}px ${FONT_SERIF}`;
    ctx.globalAlpha = fade * 0.16;
    ctx.fillStyle = '#ffdf7e';
    ctx.fillText(`×${state.combo}`, 0, 2);
    ctx.globalAlpha = fade * 0.14;
    ctx.strokeStyle = '#ffd15c';
    ctx.lineWidth = 1.6;
    ctx.strokeText(`×${state.combo}`, 0, 2);
    ctx.restore();
  }

  function getComboBadgeTier(n) {
    if (n < 2) return 0;
    if (n < 4) return 1;
    if (n < 7) return 2;
    if (n < 12) return 3;
    return 4;
  }

  function playNileShake(ac, out, { now, swing, rebound }) {
    const thud = (at, hz, endHz, vol, dur) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, at);
      osc.frequency.exponentialRampToValueAtTime(endHz, at + dur * 0.72);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(vol, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(gain).connect(out);
      osc.start(at);
      osc.stop(at + dur + 0.02);
    };
    const sistrum = (at, hz, vol) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(vol, at + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
      osc.connect(gain).connect(out);
      osc.start(at);
      osc.stop(at + 0.26);
    };

    // Heavy stone coffer lift thuds
    thud(now, 118, 54, 0.24, 0.20);
    thud(now + 0.04, 165, 72, 0.14, 0.14);

    // Silky flowing desert sand sweep + bronze sistrum chimes across ±0.55 stereo field
    const noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * swing * 0.52), ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    out.pan?.setValueAtTime(0, now);
    for (const dir of [1, -1]) {
      const turn = now + swing * (0.5 - dir * 0.196);
      const start = turn - swing * 0.27;
      const end = turn + swing * 0.22;
      out.pan?.linearRampToValueAtTime(dir * 0.55, turn);
      const src = ac.createBufferSource();
      src.buffer = noise;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.15;
      filter.frequency.setValueAtTime(950, start);
      filter.frequency.exponentialRampToValueAtTime(2400 - dir * 240, turn - 0.05);
      filter.frequency.exponentialRampToValueAtTime(1100, end);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.26, turn - 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, end);
      src.connect(filter).connect(gain).connect(out);
      src.start(start);
      src.stop(end);
      thud(turn, 132 - dir * 10, 58, 0.18, 0.16);
      sistrum(turn + 0.02, dir > 0 ? 1760 : 2217.46, 0.055);
      sistrum(turn + 0.065, dir > 0 ? 2349.32 : 2959.96, 0.038);
    }

    const settle = now + swing;
    out.pan?.linearRampToValueAtTime(0, settle);
    thud(settle, 112, 48, 0.22, rebound * 0.65);
    sistrum(settle + rebound * 0.25, 1174.66, 0.065);
    sistrum(settle + rebound * 0.34, 1760.0, 0.05);
  }

  window.registerJellyWorld({
    id: 'nile',
    jarBgHex: '#0c1d36',
    minContrast: 3.0,
    fonts: {
      canvasUi: CANVAS_FONT_UI,
      canvasNum: FONT_SERIF
    },
    ui: {
      zh: {
        docTitle: '尼罗河黄金神庙 · 100x',
        title: '尼罗河黄金神庙',
        score: '圣分',
        goal: '神谕',
        best: '最高',
        moves: '余步',
        fever: (pct) => `日轮 ${Math.round(pct)}%`,
        shake: '摇动圣匣',
        shakeTitle: '摇动圣匣 (S)',
        shakeTitleTouch: '摇动圣匣',
        lbTitle: '圣殿排行榜'
      },
      en: {
        docTitle: 'Nile Golden Temple · 100x',
        title: 'Nile Golden Temple',
        score: 'Relic',
        goal: 'Oracle',
        best: 'Best',
        moves: 'Moves',
        fever: (pct) => `SOLAR ${Math.round(pct)}%`,
        shake: 'Shake Coffer',
        shakeTitle: 'Shake Coffer (S)',
        shakeTitleTouch: 'Shake Coffer',
        lbTitle: 'Temple Ranks'
      }
    },
    supernova: { zh: '拉神耀斑！', en: 'SOLAR RA!' },
    foot: {
      show: true,
      icon: 'ankh',
      label: { zh: '黄金神庙 · 100x', en: 'GOLDEN TEMPLE · 100x' }
    },
    dangerLine: {
      color: 'rgba(246, 208, 112, 0.38)',
      xStart: 36,
      xEndOffset: 54
    },
    tierGuideLineColor: 'rgba(246, 208, 112, 0.28)',
    tierGuideActiveRingColor: '#ffdf7e',
    animateNextPreview: false,
    audio: {
      scaleFreqs: HIJAZ_SCALE,
      useScaleSteps: true,
      detuneMul: 1.0,
      dropBaseHz: 330,
      dropWave: 'triangle',
      transient: { hz: 1850, tierStep: 55, gain: 0.085, decay: 0.018, type: 'triangle', slideTo: 920, attack: 0.002 },
      fundamentalWave: 'triangle',
      fundamentalGain: 0.16,
      fundamentalDecay: 0.42,
      fundamentalAttack: 0.003,
      overtoneWave: 'sine',
      shimmerGain: 1.18,
      bronzePartials: [[2.76, 0.055, 0.32], [5.4, 0.018, 0.18]],
      chords: {
        supernova: [293.66, 369.99, 440.00, 466.16, 554.37, 587.33, 739.99, 880.00],
        stageClear3: [293.66, 369.99, 440.00, 554.37, 587.33, 739.99],
        stageClear: [293.66, 369.99, 440.00, 587.33],
        fever: [293.66, 311.13, 369.99, 440.00, 554.37, 587.33]
      },
      playShake: playNileShake
    },
    tiers: [
      makeRelic('翡翠翼圣甲虫', 'Winged Scarab', '#28cfa8', { type: 'wings', color: '#f5cb62', stroke: '#5b3907' }, { hl: 'crescent', eye: 'dot', mouth: 'smallO' }, '𓆣', '#ffe8be'),
      makeRelic('粉红尼罗莲', 'Pink Nile Lotus', '#f06299', { type: 'sprout', variant: 'lotus', color: '#ffd6e8', inner: '#7be0a0', stroke: '#7c1646' }, { hl: 'crescent', eye: 'happyArc', mouth: 'softSmile' }, '🪷', '#ffe4ef'),
      makeRelic('金沙弯月', 'Khonsu Moon', '#f6be3b', { type: 'crescent', color: '#fff3a1', stroke: '#78480a' }, { hl: 'crescent', eye: 'bigRound', mouth: 'halfMoon' }, '🌙', '#ffe4c4'),
      makeRelic('青金胡狼耳', 'Lapis Jackal', '#4f97ff', { type: 'earsPointy', color: '#1b4d9e', inner: '#ffd166', stroke: '#f2c451' }, { hl: 'doubleArc', eye: 'coolTilt', mouth: 'smirk' }, '🐺', '#d8ecff'),
      makeRelic('紫晶蛇灵', 'Amethyst Uraeus', '#b374ff', { type: 'tentacles', variant: 'uraeus', color: '#f5cb62', inner: '#4c1d95', stroke: '#5b3907' }, { hl: 'doubleArc', eye: 'catSharp', mouth: 'sideSmirk' }, '🐍', '#f0d8ff'),
      makeRelic('圣河日轮', 'Sacred Sunring', '#7be04a', { type: 'ring', color: '#ffd43b', stroke: '#5b3907' }, { hl: 'doubleArc', eye: 'starGlint', mouth: 'openHappy' }, '☀️', '#e6ffbf'),
      makeRelic('赫利奥焰', 'Helios Brazier', '#ff7d3b', { type: 'flame', color: '#ffe066', inner: '#e11d48', stroke: '#7c2d12' }, { hl: 'doubleArc', eye: 'sleepy', mouth: 'wave' }, '🔥', '#ffd8b8'),
      makeRelic('哈托尔角', 'Hathor Horns', '#ec6ad8', { type: 'horns', variant: 'hathor', color: '#f5c956', inner: '#e85b48', stroke: '#664007' }, { hl: 'doubleArc', eye: 'droopySweet', mouth: 'sweetArc', bigCheek: true }, '✨', '#ffe0f7'),
      makeRelic('荷鲁斯眼', 'Eye of Horus', '#3fd6ff', { type: 'crest', variant: 'horus', color: '#f5cb62', inner: '#102542', stroke: '#5b3907', orbiter: { count: 1, color: '#ffe588', speed: 1.5 } }, { hl: 'prism', eye: 'watery', mouth: 'catW' }, '👁️', '#dff6ff'),
      makeRelic('法老头巾', 'Pharaoh Nemes', '#ffbb2e', { type: 'hat', variant: 'nemes', color: '#1d4ed8', band: '#ffd43b', stroke: '#102542', orbiter: { count: 1, color: '#7cf7ff', speed: 1.6 } }, { hl: 'prism', eye: 'starPupil', mouth: 'bigGrin' }, '🏺', '#ffad8f'),
      makeRelic('法老虹金冕', 'Pharaoh Crown', '#8cf5ff', { type: 'crown', variant: 'pharaoh', color: '#ffd43b', gem: '#ff4d6d', stroke: '#5b3907', orbiter: { count: 2, color: '#ffe066', speed: 1.8 } }, { hl: 'prism', eye: 'prismStar', mouth: 'proudGrin' }, '👑', '#ffe8a3')
    ],

    onContextRestored() {
      nileJarBg = null;
    },

    drawTierGuideBackdrop(g, guideWidth, guideHeight) {
      g.fillStyle = 'rgba(7, 17, 34, 0.36)';
      g.beginPath();
      if (g.roundRect) g.roundRect(1, 0, guideWidth - 3, guideHeight, 6);
      else g.rect(1, 0, guideWidth - 3, guideHeight);
      g.fill();
    },

    renderBackdrop(ctx, state, kit) {
      const { W, H, DANGER_Y, VFX_COMBO } = kit;
      const showComboFx = state.combo >= VFX_COMBO && !state.gameOver && !state.prefersReducedMotion;
      if (showComboFx) {
        ctx.clearRect(-48, -48, W + 96, H + 96);
      } else {
        if (!nileJarBg) {
          nileJarBg = ctx.createLinearGradient(0, 0, 0, H);
          nileJarBg.addColorStop(0, '#152e52');
          nileJarBg.addColorStop(0.58, '#0c1d36');
          nileJarBg.addColorStop(1, '#071122');
        }
        ctx.fillStyle = nileJarBg;
        ctx.fillRect(-48, -48, W + 96, H + 96);

        const topSun = ctx.createRadialGradient(W * 0.5, 42, 8, W * 0.5, 62, 230);
        topSun.addColorStop(0, 'rgba(247, 204, 96, 0.18)');
        topSun.addColorStop(1, 'rgba(247, 204, 96, 0)');
        ctx.fillStyle = topSun;
        ctx.fillRect(0, 0, W, 280);
      }

      drawTempleBackdropDetails(ctx, W, H, DANGER_Y);
      kit.drawTierGuide();
      drawComboWatermark(ctx, state, kit);
      drawSandVortexClimax(ctx, state, kit);
    },

    renderJarWalls(ctx, state, kit) {
      const { W, H } = kit;
      const feverGlow = state.feverTimer > 0 ? 1 : 0;
      const rmAlpha = state.prefersReducedMotion ? 0.35 : 1;
      const pulseBoost = state.jarPulseTimer > 0 ? Math.min(0.45, state.jarPulseTimer * 1.4) * rmAlpha : 0;
      if (feverGlow || pulseBoost > 0) {
        const leftEdge = ctx.createLinearGradient(0, 0, 18 + pulseBoost * 14, 0);
        leftEdge.addColorStop(0, `rgba(255, 214, 92, ${(0.34 + pulseBoost).toFixed(3)})`);
        leftEdge.addColorStop(1, 'rgba(255, 214, 92, 0)');
        ctx.fillStyle = leftEdge;
        ctx.fillRect(0, 0, 18 + pulseBoost * 14, H);

        const rightEdge = ctx.createLinearGradient(W, 0, W - 18 - pulseBoost * 14, 0);
        rightEdge.addColorStop(0, `rgba(255, 214, 92, ${(0.34 + pulseBoost).toFixed(3)})`);
        rightEdge.addColorStop(1, 'rgba(255, 214, 92, 0)');
        ctx.fillStyle = rightEdge;
        ctx.fillRect(W - 18 - pulseBoost * 14, 0, 18 + pulseBoost * 14, H);
      }
      ctx.fillStyle = feverGlow || pulseBoost > 0 ? '#ffd86b' : 'rgba(212, 163, 56, 0.55)';
      ctx.fillRect(0, H - 3, W, 3);
    },

    renderForeground(ctx, state, kit) {
      const { W, H } = kit;
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 203, 98, 0.52)';
      ctx.lineWidth = 2;
      const s = 14;
      const pad = 6;
      // Engraved gold corner L-brackets
      ctx.beginPath();
      ctx.moveTo(pad, pad + s); ctx.lineTo(pad, pad); ctx.lineTo(pad + s, pad);
      ctx.moveTo(W - pad - s, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + s);
      ctx.moveTo(pad, H - pad - s); ctx.lineTo(pad, H - pad); ctx.lineTo(pad + s, H - pad);
      ctx.moveTo(W - pad - s, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, H - pad - s);
      ctx.stroke();
      ctx.restore();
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
      const lookX = opts.lookX ?? 0;
      const lookY = opts.lookY ?? 0;
      const ink = '#1a1208';
      const silOpts = { id, retroStyle: false, locked: false, preview: Boolean(opts.preview), guide: Boolean(opts.guide), allowMicroAnim };

      g.save();
      g.globalAlpha = opts.alpha ?? 1;
      g.translate(x, y);
      g.rotate(sqAng);
      g.scale(sx, sy);
      g.rotate(-sqAng);

      if (!isWild) {
        g.save();
        g.rotate(faceAngle * 0.45);
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'back', silOpts);
        g.restore();
      }

      // Glazed faience cabochon body
      const bodyGrad = g.createRadialGradient(-r * 0.30, -r * 0.34, r * 0.08, 0, 0, r * 1.05);
      if (isWildLow) {
        bodyGrad.addColorStop(0, '#f4ffff');
        bodyGrad.addColorStop(0.5, '#72cde0');
        bodyGrad.addColorStop(1, '#1d4c6e');
      } else if (isWildHigh) {
        bodyGrad.addColorStop(0, '#fff9dc');
        bodyGrad.addColorStop(0.48, '#f5ba33');
        bodyGrad.addColorStop(1, '#6b3207');
      } else if (spec.prismatic) {
        const hue = (time * 60) % 360;
        bodyGrad.addColorStop(0, '#fffef2');
        bodyGrad.addColorStop(0.36, `hsl(${(45 + hue * 0.25) % 360}, 92%, 72%)`);
        bodyGrad.addColorStop(0.72, '#3ad9c7');
        bodyGrad.addColorStop(1, '#9c3f6f');
      } else {
        bodyGrad.addColorStop(0, spec.hi);
        bodyGrad.addColorStop(0.52, spec.mid);
        bodyGrad.addColorStop(1, spec.lo);
      }
      g.fillStyle = bodyGrad;
      kit.traceJellyBlob(g, r, wobblePhase, wobbleAmp);
      g.fill();

      // Subtle indigo ceramic crescent bevel (zero clip())
      kit.traceJellyBlob(g, r * 0.935, wobblePhase, wobbleAmp, -0.02 * r, -0.05 * r, false);
      g.fillStyle = 'rgba(10, 22, 46, 0.20)';
      g.fill('evenodd');

      if (flash > 0 && !still) {
        g.fillStyle = `rgba(255, 248, 212, ${Math.min(0.72, flash * 2.5).toFixed(3)})`;
        kit.traceJellyBlob(g, r * 0.96, wobblePhase, wobbleAmp);
        g.fill();
      }

      // Double gilded filigree rim
      let outerRim = spec.prismatic ? '#fff2b8' : '#f2c451';
      let outerW = Math.max(1.4, r * 0.068);
      if (overchargeRatio > 0) {
        outerRim = Math.sin(time * 28) > 0 ? '#ff5f42' : '#ffd86b';
        outerW = Math.max(2.0, r * 0.09);
      } else if (isWildLow) {
        outerRim = '#c9f8ff';
        outerW = Math.max(1.8, r * 0.085);
      } else if (isWildHigh) {
        outerRim = '#fff0a8';
        outerW = Math.max(2.2, r * 0.095);
      } else if (isCharge) {
        outerRim = '#ffe97d';
        outerW = Math.max(1.9, r * 0.082);
      } else if (isBouncy) {
        outerRim = '#6ef7d8';
        outerW = Math.max(1.8, r * 0.08);
        g.setLineDash([Math.max(4, r * 0.22), Math.max(3, r * 0.16)]);
      }
      g.strokeStyle = outerRim;
      g.lineWidth = outerW;
      kit.traceJellyBlob(g, r - outerW * 0.45, wobblePhase, wobbleAmp);
      g.stroke();
      g.setLineDash([]);

      // Fine engraved gold inner filigree ring on larger relics
      if (r >= 20 && !opts.guide) {
        g.strokeStyle = 'rgba(255, 232, 152, 0.36)';
        g.lineWidth = 1.0;
        g.beginPath(); g.arc(0, 0, r * 0.84, 0, Math.PI * 2); g.stroke();
      }

      // Tilted warm elliptical ceramic sheen
      if (!opts.guide) {
        g.save();
        g.translate(-r * 0.30, -r * 0.36);
        g.rotate(-0.42);
        g.fillStyle = 'rgba(255, 250, 224, 0.38)';
        g.beginPath(); g.ellipse(0, 0, r * 0.27, r * 0.13, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }

      if (isWildLow) {
        if (opts.minimal || opts.preview) {
          kit.drawStar(g, 0, 0, r * 0.52, still ? 0 : time * 1.1, '#e6fbff');
        } else {
          kit.drawStar(g, 0, -r * 0.16, r * 0.36, still ? 0 : time * 1.1, '#e6fbff');
          g.font = `700 ${Math.max(9, Math.round(r * 0.44))}px ${FONT_SERIF}`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineWidth = 2.6; g.strokeStyle = '#102542';
          g.strokeText('≤6', 0, r * 0.44); g.fillStyle = '#ffffff'; g.fillText('≤6', 0, r * 0.44);
        }
      } else if (isWildHigh) {
        const cy = (opts.minimal || opts.preview) ? -r * 0.10 : -r * 0.24;
        const cw = (opts.minimal || opts.preview) ? r * 0.42 : r * 0.36;
        const ch = (opts.minimal || opts.preview) ? r * 0.32 : r * 0.26;
        g.fillStyle = '#ffe585'; g.strokeStyle = '#663c05'; g.lineWidth = 1.2; g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(-cw, cy + ch * 0.6); g.lineTo(-cw * 1.15, cy - ch * 0.45);
        g.lineTo(-cw * 0.4, cy + ch * 0.05); g.lineTo(0, cy - ch * 0.72);
        g.lineTo(cw * 0.4, cy + ch * 0.05); g.lineTo(cw * 1.15, cy - ch * 0.45);
        g.lineTo(cw, cy + ch * 0.6); g.closePath(); g.fill(); g.stroke();
        kit.drawStar(g, 0, cy - ch * 0.72, (opts.minimal || opts.preview) ? r * 0.15 : r * 0.11, still ? 0 : time * 1.6, '#ffffff');
        if (!opts.minimal && !opts.preview) {
          g.font = `700 ${Math.max(9, Math.round(r * 0.42))}px ${FONT_SERIF}`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineWidth = 2.8; g.strokeStyle = '#3b2004';
          g.strokeText('≤8', 0, r * 0.44); g.fillStyle = '#fff6cf'; g.fillText('≤8', 0, r * 0.44);
        }
      } else if (opts.guide) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
      } else if (opts.preview) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        kit.drawMiniPreviewFace(g, r, spec.face.eye, ink);
        if (isCharge) kit.drawLightningBolt(g, 0, -r * 0.56, Math.max(0.45, r / 26), '#ffe866');
        else if (isBouncy) { g.fillStyle = '#d6fff4'; g.beginPath(); g.arc(0, r * 0.52, Math.max(1.5, r * 0.16), 0, Math.PI * 2); g.fill(); }
      } else if (opts.minimal) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        if (isCharge) kit.drawLightningBolt(g, 0, 0, r / 17, '#ffe866');
        else if (isBouncy) { g.fillStyle = '#d6fff4'; g.beginPath(); g.arc(0, 0, r * 0.24, 0, Math.PI * 2); g.fill(); }
      } else {
        const expr = danger ? 'danger' : (impact ? 'impact' : (joy ? 'joy' : (flash > 0 ? 'impact' : (dizzy ? 'dizzy' : (charging ? 'charging' : (blink ? 'blink' : 'idle'))))));
        g.save();
        g.rotate(faceAngle * (expr === 'dizzy' ? 1.0 : 0.45));
        const ex = r * 0.28; const ey = -r * 0.02; const eyeR = Math.max(1.7, r * 0.102); const my = ey + r * 0.18;

        // Warm gold cheeks
        g.fillStyle = spec.cheek;
        g.beginPath();
        g.ellipse(-ex * 1.15, ey + r * 0.18, r * 0.13, r * 0.075, 0, 0, Math.PI * 2);
        g.ellipse(ex * 1.15, ey + r * 0.18, r * 0.13, r * 0.075, 0, 0, Math.PI * 2);
        g.fill();

        if (expr === 'idle') {
          kit.drawTierEyes(g, spec.face.eye, ex, ey, eyeR, lookX, lookY, tier, ink);
          kit.drawTierMouth(g, spec.face.mouth, r, my, ink);
        } else if (expr === 'blink') {
          g.strokeStyle = ink; g.lineWidth = Math.max(1.4, r * 0.072); g.lineCap = 'round';
          for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * ex - eyeR, ey); g.lineTo(s * ex + eyeR, ey); g.stroke(); }
          kit.drawTierMouth(g, spec.face.mouth, r, my, ink);
        } else if (expr === 'dizzy') {
          kit.drawDizzySpirals(g, ex, ey, eyeR, time * 8.2 + id, ink);
          g.strokeStyle = ink; g.lineWidth = Math.max(1.3, r * 0.068); g.lineCap = 'round';
          const w = r * 0.15; const wob = Math.sin(time * 12 + id) * r * 0.025;
          g.beginPath(); g.moveTo(-w, my + wob); g.quadraticCurveTo(-w * 0.5, my - r * 0.06 - wob, 0, my + wob * 0.5); g.quadraticCurveTo(w * 0.5, my + r * 0.06 + wob, w, my - wob); g.stroke();
        } else if (expr === 'joy') {
          g.strokeStyle = ink; g.lineWidth = Math.max(1.4, r * 0.075); g.lineCap = 'round';
          for (const s of [-1, 1]) { g.beginPath(); g.arc(s * ex, ey + eyeR * 0.35, eyeR * 1.0, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
          g.beginPath(); g.arc(0, my - r * 0.02, r * 0.14, 0.15, Math.PI - 0.15); g.stroke();
        } else if (expr === 'impact') {
          g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = Math.max(1.4, r * 0.075); g.lineCap = 'round';
          for (const dir of [-1, 1]) { const ox = dir * ex; g.beginPath(); g.moveTo(ox - dir * eyeR * 0.85, ey - eyeR * 0.6); g.lineTo(ox + dir * eyeR * 0.55, ey); g.lineTo(ox - dir * eyeR * 0.85, ey + eyeR * 0.6); g.stroke(); }
          g.beginPath(); g.ellipse(0, my + r * 0.02, r * 0.095, r * 0.115, 0, 0, Math.PI * 2); g.fill();
        } else if (expr === 'danger') {
          kit.drawTierEyes(g, 'bigRound', ex, ey, eyeR, 0, 0, tier, ink);
          g.strokeStyle = ink; g.lineWidth = Math.max(1.4, r * 0.07);
          g.beginPath(); g.arc(0, my + r * 0.11, r * 0.11, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
          g.fillStyle = '#9be8ff';
          const sx2 = r * 0.52; const sy2 = -r * 0.36 + (still ? 0 : Math.sin(time * 8) * 2);
          g.beginPath(); g.moveTo(sx2, sy2 - r * 0.16); g.quadraticCurveTo(sx2 + r * 0.13, sy2 + r * 0.05, sx2, sy2 + r * 0.1); g.quadraticCurveTo(sx2 - r * 0.13, sy2 + r * 0.05, sx2, sy2 - r * 0.16); g.fill();
        } else if (expr === 'charging') {
          const isOver = overchargeRatio > 0;
          g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = Math.max(1.4, r * 0.072); g.lineCap = 'round';
          for (const dir of [-1, 1]) {
            const ox = dir * ex;
            g.beginPath(); g.arc(ox, ey, eyeR * (isOver ? 1.12 : 0.92), 0, Math.PI * 2); g.fill();
            g.beginPath(); g.moveTo(ox - dir * eyeR * 0.95, ey - eyeR * 0.92); g.lineTo(ox + dir * eyeR * 0.9, ey - eyeR * (isOver ? 1.38 : 1.16)); g.stroke();
          }
          if (isOver) { g.beginPath(); g.ellipse(0, my + r * 0.02, r * 0.11, r * 0.095, 0, 0, Math.PI * 2); g.fill(); }
          else { g.beginPath(); g.moveTo(-r * 0.10, my + r * 0.02); g.lineTo(r * 0.10, my + r * 0.02); g.stroke(); }
        }

        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        if (isCharge) kit.drawLightningBolt(g, 0, -r * 0.56, Math.max(0.55, r / 29), '#ffe866');
        g.restore();

        if (expr === 'dizzy' && opts.showDizzyStars) kit.drawDizzyOrbitStars(g, r, time * 5.2 + id * 0.9);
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
        nileSparks.length = 0;
        solarPulse = 0;
        host.setComboLayer(false, 0);
        host.setComboBadge({ hot: false, blueFire: false, redRim: false, tier: 0, text: '', pct: 0, triggerPop: false });
        host.setInstClass('is-fever', false);
        host.setInstClass('is-prismatic', false);
      },
      onReset() {
        nileSparks = [];
        vortexPhase = 0;
        solarPulse = 0;
        rimHitTime = -10;
      },
      onMerge(ev, host) {
        if (ev.isSupernova) {
          solarPulse = 1.0;
          rimHitTime = ev.time;
          spawnNileSparks(ev.mx, ev.my, 42, host.prefersReducedMotion());
        } else if (ev.combo >= ev.VFX_COMBO) {
          rimHitTime = ev.time;
          spawnNileSparks(ev.mx, ev.my, ev.combo === ev.VFX_COMBO ? 36 : 16, host.prefersReducedMotion());
        } else if (ev.combo >= 2 && !host.prefersReducedMotion()) {
          spawnNileSparks(ev.mx, ev.my, 6, false);
        }
      },
      onComboChange(ev, host) {
        if (ev.combo >= ev.VFX_COMBO && !host.prefersReducedMotion()) {
          rimHitTime = ev.time;
          spawnNileSparks(ev.x, ev.y, 40, false);
        } else if (ev.combo === 0) {
          nileSparks.length = 0;
        }
      },
      onReducedMotion(reduced, host) {
        if (reduced) {
          scoreFireFn?.pause?.();
          jarFireFn?.pause?.();
          nileSparks.length = 0;
          solarPulse = 0;
          host.setComboLayer(false, 0);
        } else {
          this.warmUp(host);
        }
      },
      onLightPrism(host) {
        solarPulse = Math.max(solarPulse, 0.9);
        host.setInstClass('is-prismatic', true);
      },
      update(dt, state) {
        if (!state.prefersReducedMotion) vortexPhase += dt * (state.combo >= state.VFX_COMBO ? 2.4 : 0.9);
        if (solarPulse > 0) solarPulse = Math.max(0, solarPulse - dt * 0.65);
        if (nileSparks.length === 0) return;
        const cx = 210; const cy = 235;
        let kept = 0;
        for (let i = 0; i < nileSparks.length; i++) {
          const sp = nileSparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) continue;
          sp.ang += sp.spin * dt;
          sp.radius += (sp.life < 0.25 ? 45 : -12) * dt;
          sp.x = cx + Math.cos(sp.ang) * sp.radius;
          sp.y = cy + Math.sin(sp.ang) * sp.radius * 0.85 - 12 * sp.life;
          nileSparks[kept++] = sp;
        }
        nileSparks.length = kept;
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
        const showComboFx = !state.gameOver && !state.prefersReducedMotion && (state.combo >= state.VFX_COMBO || solarPulse > 0.08);
        if (!state.gameOver && !state.prefersReducedMotion && state.combo >= 2) {
          const sf = ensureScoreFire(host);
          if (sf) {
            if (sf.isPaused()) sf.resume();
            const blueFire = state.combo >= state.BLUE_FIRE_COMBO ? 1 : 0;
            const scoreBoost = blueFire ? 1 : (state.combo >= 8 ? 0.55 : 0);
            sf(state.time, scoreBoost, frameDt, blueFire, 1);
          }
          if (showComboFx) {
            const jf = ensureJarFire(host);
            if (jf) {
              if (jf.isPaused()) jf.resume();
              jf(state.time, state.combo >= state.RED_RIM_COMBO, frameDt, Math.max(0, 1 - (state.time - rimHitTime) / 0.12), 1);
            }
          } else if (jarFireFn && !jarFireFn.isPaused()) {
            jarFireFn.pause();
          }
        } else {
          if (scoreFireFn && !scoreFireFn.isPaused()) scoreFireFn.pause();
          if (jarFireFn && !jarFireFn.isPaused()) jarFireFn.pause();
        }
        host.setComboLayer(showComboFx, showComboFx ? Math.max(solarPulse, Math.min(1, state.comboTimer * 2.5)) : 0);
      },
      getDiagnostics() {
        return {
          nileSparkCount: nileSparks.length,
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

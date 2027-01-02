(() => {
  'use strict';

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
        hi: mixHex(mid, '#ffffff', 0.62),
        mid,
        lo: mixHex(mid, '#140c24', 0.46)
      },
      glow: hexToRgba(mid, 0.54),
      cheek: hexToRgba(cheekHex, 0.60),
      silhouette,
      badge,
      face
    };
  }

  const CANVAS_FONT_UI = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Noto Sans SC', 'SF Pro Text', system-ui, -apple-system, sans-serif";
  const CANVAS_FONT_NUM = "'Avenir Next', 'DIN Alternate', 'Helvetica Neue', 'SF Pro Display', 'HarmonyOS Sans', sans-serif";

  window.registerJellyWorld({
    id: 'dark',
    jarBgHex: '#0f1024',
    minContrast: 3.0,
    slime03MinDH: 45,
    fonts: {
      canvasUi: CANVAS_FONT_UI,
      canvasNum: CANVAS_FONT_NUM
    },
    supernova: { zh: '超级新星！', en: 'SUPERNOVA!' },
    foot: {
      show: false,
      icon: 'none',
      label: { zh: '经典暗夜街机 · 100x', en: 'DARK ARCADE · 100x' }
    },
    dangerLine: {
      color: 'rgba(255, 120, 150, 0.26)',
      xStart: 36,
      xEndOffset: 10
    },
    tierGuideLineColor: 'rgba(190, 218, 255, 0.22)',
    tierGuideActiveRingColor: '#ffe270',
    animateNextPreview: false,
    audio: {
      overtoneWave: 'triangle',
      shimmerGain: 1.0,
      detuneMul: 1.0
    },
    tiers: [
      makeTier('珊瑚露珠', 'Dewdrop Coral', '#ff5c8a', { type: 'sprout', color: '#5eead4', stroke: '#0f766e' }, { hl: 'drop', eye: 'dot', mouth: 'smallO' }, '🌿', '#ffdce8'),
      makeTier('柠檬汽水', 'Lemon Fizz', '#ffd43b', { type: 'crest', variant: 'calyx', color: '#4ade80', stroke: '#166534' }, { hl: 'drop', eye: 'happyArc', mouth: 'catW' }, '🍋', '#ff9e9e'),
      makeTier('晴空泡泡', 'Sky Bubble', '#38b2ff', { type: 'earsRound', color: '#9ee0ff', inner: '#38b2ff', stroke: '#0e4c8a' }, { hl: 'crescent', eye: 'bigRound', mouth: 'halfMoon' }, '🫧', '#ffd8ec'),
      makeTier('青柠兔灵', 'Lime Bunny', '#6ae647', { type: 'earsLong', color: '#d4ff9c', inner: '#ff9ec4', stroke: '#2c7a1f' }, { hl: 'crescent', eye: 'coolTilt', mouth: 'smirk' }, '🐰', '#ffb8c8'),
      makeTier('紫晶浆果', 'Berry Amethyst', '#b46bff', { type: 'horns', color: '#f3d9ff', stroke: '#581c87' }, { hl: 'crescent', eye: 'starGlint', mouth: 'openHappy' }, '🍇', '#ffd0eb'),
      makeTier('熔橙琥珀', 'Amber Flame', '#ff8438', { type: 'flame', color: '#ffe066', inner: '#ff4d2e', stroke: '#9a3412' }, { hl: 'doubleArc', eye: 'sleepy', mouth: 'wave' }, '🔥', '#ffe8be'),
      makeTier('碧海薄荷', 'Aqua Fin', '#2be6c2', { type: 'fins', color: '#a5f3fc', stroke: '#0f766e' }, { hl: 'doubleArc', eye: 'watery', mouth: 'softSmile', bigCheek: true }, '🌊', '#ffcad9'),
      makeTier('樱桃秘药', 'Crimson Witch', '#ff59b8', { type: 'hat', color: '#4c1d95', band: '#ffe066', stroke: '#2e1065' }, { hl: 'doubleArc', eye: 'catSharp', mouth: 'sideSmirk' }, '🧙', '#ffe4f2'),
      makeTier('星月蓝宝', 'Lunar Sapphire', '#6194ff', { type: 'crescent', color: '#fff3a1', stroke: '#925400' }, { hl: 'prism', eye: 'droopySweet', mouth: 'sweetArc' }, '🌙', '#ffd9ec'),
      makeTier('曜阳金晶', 'Solar Elixir', '#ffbe26', { type: 'halo', color: '#fff3a1', stroke: '#b45309', orbiter: { count: 1, color: '#fff3a1', speed: 1.6 } }, { hl: 'prism', eye: 'starPupil', mouth: 'bigGrin' }, '☀️', '#ff967d'),
      makeTier('贤者虹冠', 'Philosopher Prism', '#78f5ff', { type: 'crown', color: '#ffe066', gem: '#ff6ec7', stroke: '#9a5800', orbiter: { count: 2, color: '#ffffff', speed: 1.9 } }, { hl: 'prism', eye: 'prismStar', mouth: 'proudGrin' }, '👑', '#ffd2f0')
    ],

    drawTierGuideBackdrop(g, guideWidth, guideHeight) {
      g.fillStyle = 'rgba(10, 14, 34, 0.36)';
      g.beginPath();
      if (g.roundRect) g.roundRect(1, 0, guideWidth - 3, guideHeight, 10);
      else g.rect(1, 0, guideWidth - 3, guideHeight);
      g.fill();
    },

    renderBackdrop(ctx, state, kit) {
      const { W, H } = kit;
      const feverGlow = state.feverTimer > 0 ? 1 : 0;
      const comboBoost = Math.min(1, state.combo / 6);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, feverGlow ? '#201440' : '#0f142d');
      bg.addColorStop(0.58, feverGlow ? '#25143c' : '#0b0e20');
      bg.addColorStop(1, '#070914');
      ctx.fillStyle = bg;
      ctx.fillRect(-48, -48, W + 96, H + 96);

      const orb1Hue = feverGlow ? (state.time * 90) % 360 : 285 + Math.sin(state.time * 0.4) * 28;
      const orb2Hue = feverGlow ? (state.time * 90 + 140) % 360 : 192 + Math.cos(state.time * 0.35) * 26;
      const orbAlpha = 0.14 + comboBoost * 0.10 + feverGlow * 0.14;

      const a1 = ctx.createRadialGradient(
        W * (0.28 + Math.sin(state.time * 0.5) * 0.12), H * 0.25, 10,
        W * 0.28, H * 0.25, 220
      );
      a1.addColorStop(0, `hsla(${orb1Hue}, 95%, 65%, ${orbAlpha})`);
      a1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = a1;
      ctx.fillRect(0, 0, W, H);

      const a2 = ctx.createRadialGradient(
        W * (0.74 + Math.cos(state.time * 0.45) * 0.12), H * 0.68, 10,
        W * 0.74, H * 0.68, 240
      );
      a2.addColorStop(0, `hsla(${orb2Hue}, 95%, 62%, ${orbAlpha})`);
      a2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = a2;
      ctx.fillRect(0, 0, W, H);

      for (const st of state.stars) {
        const tw = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(state.time * st.s * 2 + st.p));
        ctx.fillStyle = feverGlow
          ? `hsla(${(state.time * 120 + st.x) % 360}, 95%, 80%, ${tw})`
          : `rgba(220, 235, 255, ${tw * 0.65})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const floorGlow = ctx.createLinearGradient(0, H - 64, 0, H);
      floorGlow.addColorStop(0, 'rgba(180, 215, 255, 0)');
      floorGlow.addColorStop(1, feverGlow ? 'rgba(255, 215, 110, 0.16)' : 'rgba(140, 190, 255, 0.10)');
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, H - 64, W, 64);

      kit.drawTierGuide();
    },

    renderJarWalls(ctx, state, kit) {
      const { W, H } = kit;
      const feverGlow = state.feverTimer > 0 ? 1 : 0;
      const rmAlpha = state.prefersReducedMotion ? 0.35 : 1;
      const pulseBoost = state.jarPulseTimer > 0 ? Math.min(0.45, state.jarPulseTimer * 1.4) * rmAlpha : 0;

      const leftEdge = ctx.createLinearGradient(0, 0, 14 + pulseBoost * 16, 0);
      leftEdge.addColorStop(0, feverGlow || pulseBoost > 0
        ? `rgba(255, 228, 130, ${(0.35 + pulseBoost).toFixed(3)})`
        : 'rgba(200, 230, 255, 0.22)');
      leftEdge.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = leftEdge;
      ctx.fillRect(0, 0, 14 + pulseBoost * 16, H);

      const rightEdge = ctx.createLinearGradient(W, 0, W - 14 - pulseBoost * 16, 0);
      rightEdge.addColorStop(0, feverGlow || pulseBoost > 0
        ? `rgba(255, 228, 130, ${(0.32 + pulseBoost).toFixed(3)})`
        : 'rgba(200, 230, 255, 0.18)');
      rightEdge.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = rightEdge;
      ctx.fillRect(W - 14 - pulseBoost * 16, 0, 14 + pulseBoost * 16, H);

      ctx.fillStyle = feverGlow || pulseBoost > 0
        ? `rgba(255, 224, 120, ${(0.38 + pulseBoost * 0.8).toFixed(3)})`
        : 'rgba(210, 235, 255, 0.28)';
      ctx.fillRect(0, H - 3, W, 3);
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
      const isBouncy = kind === 'bouncy';
      const isLocked = Boolean(opts.locked);
      const bounceCharges = opts.bounceCharges ?? 0;
      const sx = opts.scaleX ?? 1;
      const sy = opts.scaleY ?? 1;
      const sqAng = opts.squashAngle ?? 0;
      const wobblePhase = opts.wobblePhase ?? 0;
      const wobbleAmp = opts.wobbleAmp ?? 0;
      const faceAngle = opts.angle ?? 0;
      const id = opts.id ?? 0;
      const vx = opts.vx ?? 0;
      const vy = opts.vy ?? 0;
      const joy = opts.joy ?? false;
      const impact = opts.impact ?? false;
      const dizzy = opts.dizzy ?? false;
      const charging = opts.charging ?? false;
      const overchargeRatio = opts.overchargeRatio ?? 0;
      const blink = opts.blink ?? false;
      const danger = opts.danger ?? false;
      const flash = opts.flash ?? 0;
      const alpha = opts.alpha ?? 1;
      const allowMicroAnim = opts.allowMicroAnim ?? true;
      const lookX = opts.lookX ?? 0;
      const lookY = opts.lookY ?? 0;
      const face = spec.face;
      const silOpts = { id, retroStyle: false, locked: isLocked, preview: Boolean(opts.preview), guide: Boolean(opts.guide), allowMicroAnim };

      g.save();
      g.globalAlpha = alpha;
      g.translate(x, y);

      if (!opts.minimal && !opts.preview && !opts.guide && !isLocked) {
        const auraR = r * (isWildHigh ? 1.60 : (isCharge || isWildLow || isBouncy ? 1.46 : spec.auraScale));
        const aura = g.createRadialGradient(0, 0, r * 0.62, 0, 0, auraR);
        if (isWildLow) {
          const h = 185 + Math.sin(time * 2.4) * 32;
          aura.addColorStop(0, `hsla(${h}, 85%, 80%, 0.44)`);
          aura.addColorStop(1, `hsla(${h + 40}, 80%, 72%, 0)`);
        } else if (isWildHigh) {
          aura.addColorStop(0, 'rgba(255, 214, 74, 0.60)');
          aura.addColorStop(0.55, `hsla(${(time * 95) % 360}, 95%, 68%, 0.24)`);
          aura.addColorStop(1, 'rgba(255, 190, 60, 0)');
        } else if (spec.prismatic) {
          const h = (time * 120) % 360;
          aura.addColorStop(0, `hsla(${h}, 96%, 72%, 0.46)`);
          aura.addColorStop(1, `hsla(${(h + 90) % 360}, 95%, 70%, 0)`);
        } else if (overchargeRatio > 0) {
          aura.addColorStop(0, `rgba(255, 72, 118, ${(0.52 + 0.25 * Math.sin(time * 28)).toFixed(3)})`);
          aura.addColorStop(1, 'rgba(255, 130, 50, 0)');
        } else if (isCharge) {
          aura.addColorStop(0, 'rgba(255, 224, 90, 0.56)');
          aura.addColorStop(1, 'rgba(255, 190, 40, 0)');
        } else if (isBouncy && bounceCharges > 0) {
          aura.addColorStop(0, 'rgba(78, 242, 201, 0.52)');
          aura.addColorStop(1, 'rgba(78, 242, 201, 0)');
        } else {
          aura.addColorStop(0, spec.glow);
          aura.addColorStop(1, 'rgba(0,0,0,0)');
        }
        g.fillStyle = aura;
        g.beginPath();
        g.arc(0, 0, auraR, 0, Math.PI * 2);
        g.fill();
      }

      const breathe = (!opts.minimal && !opts.preview && !opts.guide && !isLocked && !charging && !still)
        ? Math.sin(time * (Math.PI * 2 / 2.2) + id * 1.13) * 0.012
        : 0;
      g.rotate(sqAng);
      g.scale(sx * (1 + breathe), sy * (1 - breathe));
      g.rotate(-sqAng);

      if (!isWild) {
        g.save();
        g.rotate(faceAngle * 0.65);
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'back', silOpts);
        g.restore();
      }

      const bodyGrad = g.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.08, 0, 0, r * 1.04);
      if (isLocked) {
        bodyGrad.addColorStop(0, '#465078');
        bodyGrad.addColorStop(0.55, '#2b3252');
        bodyGrad.addColorStop(1, '#181c33');
      } else if (isWildLow) {
        const shift = Math.sin(time * 2.2) * 24;
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.30, `hsl(${185 + shift}, 74%, 86%)`);
        bodyGrad.addColorStop(0.68, `hsl(${215 + shift}, 68%, 68%)`);
        bodyGrad.addColorStop(1, `hsl(${248 + shift}, 58%, 48%)`);
      } else if (isWildHigh) {
        const shift = Math.sin(time * 2.6) * 26;
        bodyGrad.addColorStop(0, '#fffef0');
        bodyGrad.addColorStop(0.28, '#ffe47a');
        bodyGrad.addColorStop(0.64, `hsl(${(38 + shift + 360) % 360}, 96%, 58%)`);
        bodyGrad.addColorStop(1, `hsl(${(295 + shift * 1.4 + 360) % 360}, 82%, 44%)`);
      } else if (spec.prismatic) {
        const hue = (time * 75) % 360;
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.28, `hsl(${hue}, 96%, 78%)`);
        bodyGrad.addColorStop(0.66, `hsl(${(hue + 85) % 360}, 92%, 62%)`);
        bodyGrad.addColorStop(1, `hsl(${(hue + 190) % 360}, 85%, 44%)`);
      } else {
        bodyGrad.addColorStop(0, spec.hi);
        bodyGrad.addColorStop(0.45, spec.mid);
        bodyGrad.addColorStop(0.86, spec.lo);
        bodyGrad.addColorStop(1, spec.lo);
      }

      g.fillStyle = bodyGrad;
      kit.traceJellyBlob(g, r, wobblePhase, wobbleAmp);
      g.fill();

      if (!isLocked) {
        const caustic = g.createRadialGradient(0, r * 0.56, r * 0.05, 0, r * 0.55, r * 0.72);
        caustic.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
        caustic.addColorStop(1, 'rgba(255, 255, 255, 0)');
        g.fillStyle = caustic;
        g.beginPath();
        g.arc(0, 0, r * 0.92, 0, Math.PI * 2);
        g.fill();
      }

      if (flash > 0 && !isLocked) {
        g.save();
        g.globalAlpha = alpha * Math.min(0.75, flash * 4.5);
        g.fillStyle = '#ffffff';
        kit.traceJellyBlob(g, r * 0.96, wobblePhase, wobbleAmp);
        g.fill();
        g.restore();
      }

      if (isLocked) {
        g.strokeStyle = 'rgba(155, 175, 225, 0.34)';
        g.lineWidth = Math.max(1.2, r * 0.05);
      } else if (isCharge) {
        g.strokeStyle = 'rgba(255, 232, 110, 0.92)';
        g.lineWidth = Math.max(2, r * 0.08);
      } else if (isBouncy && (bounceCharges > 0 || opts.minimal || opts.preview)) {
        g.strokeStyle = 'rgba(105, 255, 224, 0.92)';
        g.lineWidth = Math.max(2, r * 0.075);
        g.setLineDash([Math.max(4, r * 0.25), Math.max(3, r * 0.16)]);
      } else if (isWildLow) {
        g.strokeStyle = 'rgba(220, 245, 255, 0.94)';
        g.lineWidth = Math.max(2, r * 0.085);
      } else if (isWildHigh) {
        g.strokeStyle = '#ffe066';
        g.lineWidth = Math.max(2.4, r * 0.095);
      } else if (spec.prismatic) {
        g.strokeStyle = 'rgba(255,255,255,0.88)';
        g.lineWidth = Math.max(1.8, r * 0.06);
      } else {
        g.strokeStyle = 'rgba(255,255,255,0.34)';
        g.lineWidth = Math.max(1.2, r * 0.045);
      }
      kit.traceJellyBlob(g, r - g.lineWidth * 0.45, wobblePhase, wobbleAmp);
      g.stroke();
      g.setLineDash([]);
      if (isWildHigh && !isLocked) {
        g.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(0, 0, r * 0.80, 0, Math.PI * 2);
        g.stroke();
      }

      if (isLocked) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        g.font = `800 ${Math.max(10, Math.round(r * 0.68))}px ${CANVAS_FONT_NUM}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = 'rgba(205, 220, 255, 0.65)';
        g.fillText('?', 0, r * 0.06);
        g.restore();
        return;
      }

      if (!opts.guide) {
        kit.drawHighlight(g, r, face.hl, faceAngle, vx, vy, id, Boolean(opts.minimal || opts.preview));
      }

      if (isWildLow) {
        if (opts.minimal || opts.preview) {
          kit.drawStar(g, 0, 0, r * 0.50, time * 1.2, 'rgba(255, 255, 255, 0.95)');
        } else {
          kit.drawStar(g, 0, -r * 0.16, r * 0.36, time * 1.1, 'rgba(255, 255, 255, 0.95)');
          g.font = `800 ${Math.max(9, Math.round(r * 0.44))}px ${CANVAS_FONT_NUM}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.lineWidth = 2.6;
          g.lineJoin = 'round';
          g.strokeStyle = 'rgba(14, 28, 52, 0.88)';
          g.strokeText('≤6', 0, r * 0.44);
          g.fillStyle = '#ffffff';
          g.fillText('≤6', 0, r * 0.44);
        }
      } else if (isWildHigh) {
        const cy = (opts.minimal || opts.preview) ? -r * 0.12 : -r * 0.24;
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
        kit.drawStar(g, 0, cy - ch * 0.72, (opts.minimal || opts.preview) ? r * 0.16 : r * 0.12, time * 1.6, '#ffffff');
        if (!opts.minimal && !opts.preview) {
          g.font = `800 ${Math.max(9, Math.round(r * 0.42))}px ${CANVAS_FONT_NUM}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.lineWidth = 2.8;
          g.lineJoin = 'round';
          g.strokeStyle = 'rgba(64, 26, 0, 0.92)';
          g.strokeText('≤8', 0, r * 0.44);
          g.fillStyle = '#fff7cc';
          g.fillText('≤8', 0, r * 0.44);
        }
      } else if (opts.guide) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
      } else if (opts.preview) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        kit.drawMiniPreviewFace(g, r, face.eye);
        if (isCharge) kit.drawLightningBolt(g, 0, -r * 0.56, Math.max(0.45, r / 26), '#ffe866');
        else if (isBouncy) {
          g.fillStyle = '#d6fff4';
          g.beginPath();
          g.arc(0, r * 0.52, Math.max(1.5, r * 0.16), 0, Math.PI * 2);
          g.fill();
        }
      } else if (isCharge && opts.minimal) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        kit.drawLightningBolt(g, 0, 0, r / 17, '#ffe866');
      } else if (isBouncy && opts.minimal) {
        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        g.fillStyle = '#d6fff4';
        g.beginPath();
        g.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        g.fill();
      }

      if (!opts.minimal && !opts.preview && !opts.guide && !isWild) {
        const expr = danger ? 'danger' : (impact ? 'impact' : (joy ? 'joy' : (flash > 0 ? 'impact' : (dizzy ? 'dizzy' : (charging ? 'charging' : (blink ? 'blink' : 'idle'))))));
        g.save();
        g.rotate(faceAngle * (expr === 'dizzy' ? 1.0 : 0.65));
        const ex = r * 0.28;
        const ey = -r * 0.02;
        const eyeR = Math.max(1.7, r * 0.105);
        const cRx = face.bigCheek ? r * 0.19 : r * 0.14;
        const cRy = face.bigCheek ? r * 0.11 : r * 0.08;
        g.fillStyle = spec.cheek;
        g.beginPath();
        g.ellipse(-ex * 1.18, ey + r * 0.18, cRx, cRy, 0, 0, Math.PI * 2);
        g.ellipse(ex * 1.18, ey + r * 0.18, cRx, cRy, 0, 0, Math.PI * 2);
        g.fill();

        const my = ey + r * 0.17;
        g.strokeStyle = '#241432';
        g.fillStyle = '#241432';
        g.lineWidth = Math.max(1.4, r * 0.075);
        g.lineCap = 'round';

        if (expr === 'danger') {
          for (let s = 0; s < 2; s++) {
            const dir = s === 0 ? -1 : 1;
            const ox = dir * ex;
            g.beginPath();
            g.arc(ox, ey, eyeR * 0.96, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#ffffff';
            g.beginPath();
            g.arc(ox - eyeR * 0.28, ey - eyeR * 0.28, eyeR * 0.36, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#241432';
            g.beginPath();
            g.moveTo(ox - dir * eyeR * 0.95, ey - eyeR * 1.25);
            g.lineTo(ox + dir * eyeR * 0.95, ey - eyeR * 0.85);
            g.stroke();
          }
          g.beginPath();
          g.arc(0, my + r * 0.11, r * 0.11, Math.PI * 1.15, Math.PI * 1.85);
          g.stroke();
          g.fillStyle = '#9be8ff';
          g.beginPath();
          const sx2 = r * 0.52;
          const sy2 = -r * 0.36 + (still ? 0 : Math.sin(time * 8) * 2);
          g.moveTo(sx2, sy2 - r * 0.16);
          g.quadraticCurveTo(sx2 + r * 0.13, sy2 + r * 0.05, sx2, sy2 + r * 0.1);
          g.quadraticCurveTo(sx2 - r * 0.13, sy2 + r * 0.05, sx2, sy2 - r * 0.16);
          g.fill();
        } else if (expr === 'impact') {
          for (let s = 0; s < 2; s++) {
            const dir = s === 0 ? -1 : 1;
            const ox = dir * ex;
            g.beginPath();
            g.moveTo(ox - dir * eyeR * 0.85, ey - eyeR * 0.6);
            g.lineTo(ox + dir * eyeR * 0.55, ey);
            g.lineTo(ox - dir * eyeR * 0.85, ey + eyeR * 0.6);
            g.stroke();
          }
          g.beginPath();
          g.ellipse(0, my + r * 0.02, r * 0.10, r * 0.12, 0, 0, Math.PI * 2);
          g.fill();
        } else if (expr === 'joy') {
          for (let s = 0; s < 2; s++) {
            const ox = s === 0 ? -ex : ex;
            g.beginPath();
            g.arc(ox, ey + eyeR * 0.35, eyeR * 1.05, Math.PI * 1.12, Math.PI * 1.88);
            g.stroke();
          }
          g.beginPath();
          g.arc(0, my - r * 0.02, r * 0.15, 0.15, Math.PI - 0.15);
          g.stroke();
        } else if (expr === 'dizzy') {
          kit.drawDizzySpirals(g, ex, ey, eyeR, time * 8.2 + id);
          const w = r * 0.155;
          const wob = Math.sin(time * 12 + id) * r * 0.025;
          g.lineWidth = Math.max(1.3, r * 0.068);
          g.beginPath();
          g.moveTo(-w, my + wob);
          g.quadraticCurveTo(-w * 0.5, my - r * 0.065 - wob, 0, my + wob * 0.5);
          g.quadraticCurveTo(w * 0.5, my + r * 0.065 + wob, w, my - wob);
          g.stroke();
        } else if (expr === 'charging') {
          const isOver = overchargeRatio > 0;
          const er = eyeR * (isOver ? 1.16 : 0.94);
          for (let s = 0; s < 2; s++) {
            const dir = s === 0 ? -1 : 1;
            const ox = dir * ex;
            g.beginPath();
            g.arc(ox, ey, er, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = isOver ? '#ff9eb0' : '#fff7b8';
            g.beginPath();
            g.arc(ox - er * 0.25, ey - er * 0.25, er * (isOver ? 0.44 : 0.34), 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#241432';
            g.beginPath();
            g.moveTo(ox - dir * eyeR * 0.95, ey - eyeR * 0.95);
            g.lineTo(ox + dir * eyeR * 0.9, ey - eyeR * (isOver ? 1.38 : 1.18));
            g.stroke();
          }
          if (isOver) {
            g.beginPath();
            g.ellipse(0, my + r * 0.03, r * 0.12, r * 0.10, 0, 0, Math.PI * 2);
            g.fill();
          } else {
            g.beginPath();
            g.moveTo(-r * 0.11, my + r * 0.02);
            g.lineTo(r * 0.11, my + r * 0.02);
            g.stroke();
          }
        } else if (expr === 'blink') {
          for (let s = 0; s < 2; s++) {
            const ox = s === 0 ? -ex : ex;
            g.beginPath();
            g.moveTo(ox - eyeR, ey);
            g.lineTo(ox + eyeR, ey);
            g.stroke();
          }
          kit.drawTierMouth(g, face.mouth, r, my);
        } else {
          kit.drawTierEyes(g, face.eye, ex, ey, eyeR, lookX, lookY, tier);
          kit.drawTierMouth(g, face.mouth, r, my);
        }

        kit.drawSilhouetteLayer(g, r, spec.silhouette, 'front', silOpts);
        if (isCharge) kit.drawLightningBolt(g, 0, -r * 0.62, Math.max(0.58, r / 28), '#ffe866');
        if (isBouncy && bounceCharges > 0) {
          g.strokeStyle = '#b4ffec';
          g.lineWidth = Math.max(1.4, r * 0.065);
          g.beginPath();
          g.arc(0, -r * 0.54, r * 0.20, Math.PI * 1.15, Math.PI * 1.85);
          g.stroke();
        }
        g.restore();

        if (expr === 'dizzy' && opts.showDizzyStars) {
          kit.drawDizzyOrbitStars(g, r, time * 5.2 + id * 0.9);
        }
      }

      g.restore();
    },

    vfx: {
      warmUp() {},
      pause(host) {
        host.setComboLayer(false, 0);
        host.setComboBadge({ hot: false, blueFire: false, redRim: false, tier: 0, text: '', pct: 0, triggerPop: false });
        host.setInstClass('is-fever', false);
        host.setInstClass('is-prismatic', false);
      },
      onReset() {},
      onMerge() {},
      onComboChange() {},
      update() {},
      render(frameDt, state, host) {
        host.setComboLayer(false, 0);
        host.setComboBadge({ hot: false, blueFire: false, redRim: false, tier: 0, text: '', pct: 0, triggerPop: false });
        host.setInstClass('is-fever', false);
        host.setInstClass('is-prismatic', false);
      }
    }
  });
})();

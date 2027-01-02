(() => {
  'use strict';

  const registry = (window.JELLY_WORLD_REGISTRY instanceof Map)
    ? window.JELLY_WORLD_REGISTRY
    : new Map();
  window.JELLY_WORLD_REGISTRY = registry;

  window.registerJellyWorld = function registerJellyWorld(def) {
    if (!def || typeof def.id !== 'string' || !def.id) return false;
    registry.set(def.id, def);
    return true;
  };

  window.JELLY_WORLD_MANIFEST = [
    {
      id: 'dark',
      available: true,
      cssPath: './worlds/dark/world.css',
      jsPath: './worlds/dark/world.js',
      deps: [],
      fontCheck: null,
      name: { zh: '经典暗夜街机', en: 'Classic Dark Arcade' },
      shortName: { zh: '暗夜', en: 'Dark' },
      tagline: { zh: '霓虹磨砂玻璃 · 通透糖果光晕', en: 'Neon frosted glass · Translucent candy glow' },
      badge: { zh: '免费常驻', en: 'Free' },
      unlockRule: { type: 'free', value: 0 },
      preview: {
        cardBg: 'linear-gradient(180deg, #171c3a 0%, #0e1126 100%)',
        cardBorder: '#5366c9',
        cardText: '#f4f7ff',
        cardMuted: 'rgba(205, 217, 255, 0.78)',
        bezelBg: '#1b2144',
        bezelBorder: 'rgba(255,255,255,0.16)',
        jarBg: 'linear-gradient(180deg, #1a1d3d 0%, #090c1c 100%)',
        jarBorder: '#4456a8',
        badgeBg: '#283163',
        badgeColor: '#cdd7ff',
        orbStroke: 'rgba(255,255,255,0.45)',
        orbGlow: true,
        orbs: ['#ff5c8a', '#ffd43b', '#38b2ff']
      }
    },
    {
      id: 'retro',
      available: true,
      cssPath: './worlds/retro/world.css',
      jsPath: './worlds/retro/world.js',
      deps: ['./worlds/retro/fire.js'],
      fontCheck: '400 16px ShanghaiModeng',
      name: { zh: '复古化学实验室', en: 'Retro Jelly Lab' },
      shortName: { zh: '复古', en: 'Retro' },
      tagline: { zh: '奶油掌机硬影 · 实验刻度与火焰', en: 'Cream handheld · Lab ruler & WebGL fire' },
      badge: { zh: '免费常驻', en: 'Free' },
      unlockRule: { type: 'free', value: 0 },
      preview: {
        cardBg: 'linear-gradient(180deg, #fcf9f1 0%, #efe8d9 100%)',
        cardBorder: '#cbc1ae',
        cardText: '#232822',
        cardMuted: '#575c50',
        bezelBg: '#f4efe3',
        bezelBorder: '#c6bdac',
        jarBg: 'linear-gradient(180deg, #233b31 0%, #14271f 100%)',
        jarBorder: '#30382e',
        badgeBg: '#233128',
        badgeColor: '#f4efe3',
        orbStroke: '#262033',
        orbGlow: false,
        orbs: ['#ff7898', '#ffd042', '#59b8ff']
      }
    },
    {
      id: 'nile',
      available: false,
      cssPath: './worlds/nile/world.css',
      jsPath: './worlds/nile/world.js',
      deps: ['./worlds/retro/fire.js'],
      fontCheck: null,
      name: { zh: '尼罗河黄金神庙', en: 'Nile Golden Temple' },
      shortName: { zh: '神庙', en: 'Nile' },
      tagline: { zh: '砂岩塔门切角 · 金沙风暴与竖琴', en: 'Sandstone pylon · Sand vortex & Hijaz harp' },
      badge: { zh: '敬请期待', en: 'Coming Soon' },
      unlockRule: { type: 'coming_soon', value: 0 },
      preview: {
        cardBg: 'linear-gradient(180deg, #f3e2b7 0%, #d8b671 100%)',
        cardBorder: '#c99632',
        cardText: '#2c1c05',
        cardMuted: '#4e3510',
        bezelBg: '#e4c98e',
        bezelBorder: '#8a621c',
        jarBg: 'linear-gradient(180deg, #152e52 0%, #081325 100%)',
        jarBorder: '#d1a036',
        badgeBg: '#102542',
        badgeColor: '#ffde7a',
        orbStroke: '#f7cf6c',
        orbGlow: false,
        orbs: ['#28cfa8', '#f06299', '#f6be3b']
      }
    },
    {
      id: 'abyss',
      available: false,
      cssPath: '',
      jsPath: '',
      deps: [],
      fontCheck: null,
      name: { zh: '深海黄铜深潜舱', en: 'Abyss Bathyscaphe' },
      shortName: { zh: '深潜', en: 'Abyss' },
      tagline: { zh: '铆钉压力舷窗 · 荧光潮汐与声纳', en: 'Riveted brass hull · Bioluminescence & sonar' },
      badge: { zh: '敬请期待', en: 'Coming Soon' },
      unlockRule: { type: 'coming_soon', value: 0 },
      preview: {
        cardBg: 'linear-gradient(180deg, #3d4d52 0%, #222d32 100%)',
        cardBorder: '#9e7e3e',
        cardText: '#e6f6f4',
        cardMuted: 'rgba(205, 239, 242, 0.78)',
        bezelBg: '#2e3b40',
        bezelBorder: '#9e7e3e',
        jarBg: 'linear-gradient(180deg, #062836 0%, #010c14 100%)',
        jarBorder: '#8c6f34',
        badgeBg: '#0f3f4a',
        badgeColor: '#9df9f3',
        orbStroke: 'rgba(190, 255, 248, 0.65)',
        orbGlow: true,
        orbs: ['#63fff0', '#ff5fa2', '#2cc8ff']
      }
    }
  ];
})();

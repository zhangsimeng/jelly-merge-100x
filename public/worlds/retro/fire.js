// Shared WebGL2 VFX slot controller (reused across worlds via `mode` uniform;
// strictly <= 2 WebGL2 contexts per page by caching per canvas element).
// Mobile adaptations of trinketMage's Perlin noise fire (after @febucci)
// https://www.shadertoy.com/view/3tcBzH and Sjeiti's Sparks drifting
// https://www.shadertoy.com/view/MlKSWm. Both use a tiled noise lookup instead
// of evaluating random gradients or 3D simplex noise for each pixel.
function createFire(canvas, score) {
  function noopFire() {}
  noopFire.pause = () => {};
  noopFire.resume = () => {};
  noopFire.isPaused = () => false;
  noopFire.isLost = () => false;
  noopFire.isReady = () => false;

  if (!canvas || typeof canvas.getContext !== 'function') return noopFire;
  if (canvas.__jellyGlFx) return canvas.__jellyGlFx;

  const gl = canvas.getContext('webgl2', {
    antialias: false, depth: false, alpha: !score, powerPreference: 'low-power'
  });
  if (!gl) return noopFire;

  window.__JELLY_GL_CTX_COUNT__ = (window.__JELLY_GL_CTX_COUNT__ || 0) + 1;

  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const vertSource = `
    out vec2 uv;
    void main() {
      uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(uv * 2. - 1., 0., 1.);
    }`;
  const jarFire = `
    vec2 p = (uv - .5) * vec2(1.18, 1.10) * vec2(324., 432.);
    vec2 q = abs(p) - vec2(146., 200.);
    if (max(q.x, q.y) < 11.) {
      color = vec4(0.);
      return;
    }
    float rim = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 16.;
    float side = smoothstep(-7., 7., q.x - q.y);
    float rise = side > .5 ? p.y - t*80. - rim*1.45 : p.x + sin(t*5. + p.x*.08)*rim*.4;
    vec2 flow = vec2(rise*.037, t*2.7 + p.x*.012);
    float heat = .72*noise2(flow) + .28*noise2(flow*2.7);
    float tip = smoothstep(.22, .9, heat) * abs(2.*side - 1.);
    float lengthScale = mix(p.y > 0. ? 10. : 1.5, 12., side);
    float reach = 6.5 + lengthScale*tip*tip + pulse*3.;
    float d = rim - reach;
    float aa = clamp(fwidth(d)*.5, .32, .95);

    if (mode < .5) {
      vec3 ink = mix(vec3(.025,.23,.17), vec3(.39,.045,.075), boost);
      vec3 body = mix(vec3(.04,.84,.56), vec3(.98,.10,.13), boost);
      vec3 gold = mix(vec3(.76,1.,.28), vec3(1.,.61,.035), boost);
      vec3 flame = mix(body, ink, smoothstep(-1.25-aa,-1.25+aa,d));
      flame = mix(flame, gold, 1.-smoothstep(-.4,.4,rim-reach*.52));
      flame = mix(flame, vec3(1.,1.,.86), 1.-smoothstep(1.2,2.,rim));
      flame = mix(flame, vec3(1.), pulse*pulse*.92);
      float alpha = smoothstep(-4.,0.,rim)*(1.-smoothstep(-aa,aa,d));
      color = vec4(flame * alpha, alpha);

      if (abs(p.x) > 170. && abs(p.y) < 214.) {
        float y = p.y - t*66. + sign(p.x)*14.;
        float seed = noise2(vec2(floor(y/61.), sign(p.x)*17.));
        vec2 star = abs(vec2(abs(p.x)-177.-seed*5.-pulse*2., mod(y,61.)-16.-28.*seed));
        float size = (3. + seed*3. + pulse*1.8) * smoothstep(0.,22.,214.-abs(p.y));
        float dist = dot(star,vec2(1.2,1.)) + min(star.x,star.y)*1.7 - size;
        vec3 spark = mix(vec3(1.,.97,.67), vec3(.93,.52,.045), smoothstep(-1.6,-.6,dist));
        color = mix(color, vec4(spark,1.), 1.-smoothstep(-.55,.55,dist));
      }
    } else {
      // Nile molten solar-gold corona & crimson-gold eclipse at boost=1 (30+ combo)
      vec3 ink = mix(vec3(.24,.09,.01), vec3(.36,.04,.02), boost);
      vec3 body = mix(vec3(.96,.64,.10), vec3(1.,.32,.08), boost);
      vec3 core = mix(vec3(1.,.93,.54), vec3(1.,.78,.28), boost);
      vec3 flame = mix(body, ink, smoothstep(-1.25-aa,-1.25+aa,d));
      flame = mix(flame, core, 1.-smoothstep(-.4,.4,rim-reach*.54));
      flame = mix(flame, vec3(1.,.98,.84), 1.-smoothstep(1.2,2.,rim));
      flame = mix(flame, vec3(1.,.96,.72), pulse*pulse*.92);
      float alpha = smoothstep(-4.,0.,rim)*(1.-smoothstep(-aa,aa,d));
      color = vec4(flame * alpha, alpha);

      if (abs(p.x) > 170. && abs(p.y) < 214.) {
        float y = p.y - t*72. + sign(p.x)*19.;
        float seed = noise2(vec2(floor(y/56.), sign(p.x)*23.));
        vec2 dm = abs(vec2(abs(p.x)-176.-seed*6.-pulse*2.5, mod(y,56.)-14.-24.*seed));
        float size = (3.2 + seed*3.2 + pulse*1.9) * smoothstep(0.,24.,214.-abs(p.y));
        float dist = dm.x * 1.35 + dm.y * .95 - size;
        vec3 spark = mix(vec3(1.,.96,.74), vec3(.86,.53,.09), smoothstep(-1.4,-.4,dist));
        color = mix(color, vec4(spark,1.), 1.-smoothstep(-.55,.55,dist));
      }
    }
  `;
  const scoreFire = `
    float blue = clamp(pulse, 0., 1.);
    float flowSpeed = 1. + .35 * blue;
    float fuel = 1. - .55 * abs(2.*uv.x - 1.);
    float y = uv.y / (2.0 + .9 * boost);
    vec2 p = uv * vec2(11., 2.8) - vec2(0., 2.4 * flowSpeed * t);
    p.x += (0.5 - uv.x) * 3. * pow(1.-y, 4.);
    p += .85 * vec2(noise2(p*1.7 + t), noise2(p*1.7 + 27.));
    float n = .60*noise2(p) + .28*noise2(p*2.) + .12*noise2(p*4.);
    float flames = pow(y * n, .9 * fuel);
    float f = 1.55 * pow(1. - flames, 8.);
    float hot = f*f*f;

    vec2 grid = uv*vec2(13.,4.) - vec2(0., 3.5 * flowSpeed * t);
    grid.x += .6*noise2(grid*.5 + t);
    float seed = noise2(floor(grid));
    float angle = 47.*seed + 2.*t;
    vec2 offset = .33*vec2(sin(angle), cos(angle));
    float d = length(fract(grid) - .5 + offset);
    float spark = (1. - smoothstep(0., .055 + .13*seed, d)) * seed;

    if (mode < .5) {
      vec3 orangeFire = vec3(f, .38*hot, .04*hot*hot);
      vec3 blueFire = vec3(.14*hot + .16*hot*hot, .54*f + .38*hot, 1.12*f + .28*hot);
      vec3 fire = mix(orangeFire, blueFire, blue);
      float smoke = fuel * uv.y * (.16 * noise2(p*.4) + .05*(1.-n));
      vec3 emberCol = mix(vec3(1., .54, .10), vec3(.44, .88, 1.), blue);
      vec3 embers = emberCol * spark * (1. + boost);
      vec3 baseCol = mix(vec3(.105,.035,.05), vec3(.025,.065,.165), blue);
      vec3 smokeCol = mix(vec3(smoke), vec3(smoke * .45, smoke * .78, smoke * 1.25), blue);
      color = vec4(baseCol + smokeCol + max(fire, embers), 1.);
    } else {
      // Nile molten solar Ra fire -> rich gold zenith fire with Nile-turquoise sparks at 15+
      vec3 solarGold = vec3(.98*f, .56*hot + .16*f, .07*hot*hot);
      vec3 raZenith = min(vec3(.92*f, .68*f + .14*hot, .22*hot + .12*hot*hot), vec3(.95, .80, .42));
      vec3 fire = mix(solarGold, raZenith, blue);
      float haze = fuel * uv.y * (.16 * noise2(p*.4) + .04*(1.-n));
      vec3 emberCol = mix(vec3(1., .84, .26), vec3(.45, .96, .88), blue);
      vec3 embers = emberCol * spark * (1.1 + boost);
      vec3 baseCol = mix(vec3(.16,.06,.01), vec3(.06,.11,.17), blue);
      vec3 hazeCol = mix(vec3(haze * 1.0, haze * .66, haze * .18), vec3(haze * .70, haze * .66, haze * .44), blue);
      color = vec4(baseCol + hazeCol + max(fire, embers), 1.);
    }
  `;
  const fragSource = `
    precision highp float;
    uniform sampler2D lut;
    uniform float t, boost, pulse, mode;
    in vec2 uv;
    out vec4 color;
    float noise2(vec2 p) {
      vec2 f = fract(p);
      vec2 h = f*f*(3. - 2.*f);
      return texture(lut, (floor(p) + h + .5) / 128.).r;
    }
    void main() { ${score ? scoreFire : jarFire} }`;

  let program = null;
  let noiseTex = null;
  let state = 'compiling';
  let paused = false;
  let time = null;
  let boost = null;
  let pulse = null;
  let modeLoc = null;
  let lastW = 0;
  let lastH = 0;
  let lastDraw = -1;
  let lastStrong;
  let lastPulse;
  let lastMode;

  function attach(targetProgram, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return false;
    gl.shaderSource(shader, '#version 300 es\n' + source);
    gl.compileShader(shader);
    gl.attachShader(targetProgram, shader);
    gl.deleteShader(shader);
    return true;
  }

  function initProgram() {
    if (gl.isContextLost()) {
      state = 'lost';
      return;
    }
    const nextProgram = gl.createProgram();
    if (!nextProgram) {
      state = 'failed';
      return;
    }
    if (!attach(nextProgram, gl.VERTEX_SHADER, vertSource) || !attach(nextProgram, gl.FRAGMENT_SHADER, fragSource)) {
      gl.deleteProgram(nextProgram);
      state = 'failed';
      return;
    }
    gl.linkProgram(nextProgram);
    program = nextProgram;
    noiseTex = null;
    time = null;
    boost = null;
    pulse = null;
    modeLoc = null;
    lastW = 0;
    lastH = 0;
    state = 'compiling';
  }

  function ready() {
    if (state === 'lost' || gl.isContextLost()) {
      state = 'lost';
      return false;
    }
    if (state !== 'compiling') return state === 'ready';
    if (!program) return false;
    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Fire shader unavailable', gl.getProgramInfoLog(program));
      state = 'failed';
      return false;
    }
    gl.useProgram(program);
    time = gl.getUniformLocation(program, 't');
    boost = gl.getUniformLocation(program, 'boost');
    pulse = gl.getUniformLocation(program, 'pulse');
    modeLoc = gl.getUniformLocation(program, 'mode');
    noiseTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const noise = Uint8Array.from({ length: 128 * 128 }, () => Math.random() * 256);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, noise);
    lastW = canvas.width;
    lastH = canvas.height;
    gl.viewport(0, 0, lastW, lastH);
    state = 'ready';
    return true;
  }

  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    state = 'lost';
    program = null;
    noiseTex = null;
    time = null;
    boost = null;
    pulse = null;
    modeLoc = null;
    lastW = 0;
    lastH = 0;
  });

  canvas.addEventListener('webglcontextrestored', () => {
    lastDraw = -1;
    lastStrong = undefined;
    lastPulse = undefined;
    lastMode = undefined;
    initProgram();
  });

  initProgram();

  function draw(seconds, strong, dt, hit = 0, modeVal = 0) {
    if (paused || state === 'lost' || gl.isContextLost()) {
      if (gl.isContextLost()) state = 'lost';
      return;
    }
    if (!ready()) return;
    if (canvas.width !== lastW || canvas.height !== lastH) {
      lastW = canvas.width;
      lastH = canvas.height;
      gl.viewport(0, 0, lastW, lastH);
    }
    const fps = dt > .025 ? 15 : 30;
    const mVal = modeVal >= 0.5 ? 1 : 0;
    if (mVal === lastMode && hit === lastPulse && strong === lastStrong && seconds - lastDraw < 1 / fps - .001) return;
    lastMode = mVal;
    lastPulse = hit;
    lastStrong = strong;
    lastDraw = seconds;
    gl.uniform1f(time, seconds);
    gl.uniform1f(boost, typeof strong === 'number' ? strong : (strong ? 1 : 0));
    gl.uniform1f(pulse, hit);
    if (modeLoc !== null) gl.uniform1f(modeLoc, mVal);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  draw.pause = () => {
    paused = true;
    lastDraw = -1;
    if (state === 'ready' && !gl.isContextLost()) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };
  draw.resume = () => {
    paused = false;
    lastDraw = -1;
    lastStrong = undefined;
    lastPulse = undefined;
    lastMode = undefined;
  };
  draw.isPaused = () => paused;
  draw.isLost = () => state === 'lost' || gl.isContextLost();
  draw.isReady = () => state === 'ready' && !gl.isContextLost();

  canvas.__jellyGlFx = draw;
  return draw;
}

window.createWorldFire = createFire;
window.createFire = createFire;

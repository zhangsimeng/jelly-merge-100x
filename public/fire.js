// Mobile adaptations of trinketMage's Perlin noise fire (after @febucci)
// https://www.shadertoy.com/view/3tcBzH and Sjeiti's Sparks drifting
// https://www.shadertoy.com/view/MlKSWm. Both use a tiled noise lookup instead
// of evaluating random gradients or 3D simplex noise for each pixel.
function createFire(canvas, score) {
  const gl = canvas.getContext('webgl2', {
    antialias: false, depth: false, alpha: !score, powerPreference: 'low-power'
  });
  if (!gl) return () => {};

  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, '#version 300 es\n' + source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `
    out vec2 uv;
    void main() {
      uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(uv * 2. - 1., 0., 1.);
    }`);
  const jarFire = `
    // The same pass extends beyond the glass to light the rounded rim.
    vec2 p = (uv - .5) * vec2(1.12, 1.08) * vec2(324., 432.);
    vec2 q = abs(p) - vec2(146., 200.);
    float rim = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 16.;
    if (rim > -3.) {
      vec2 flow = p * vec2(.090, .052) - vec2(0., t*4.);
      float heat = .7*noise2(flow) + .3*noise2(flow*2.3);
      float reach = 5. + 12. * heat;
      float alpha = smoothstep(-3., 0., rim) * (1. - smoothstep(reach-3., reach, rim));
      vec3 glow = mix(vec3(.02,.88,.48), vec3(.84,1.,.63),
                      smoothstep(.12,.84,heat + .22 - rim*.05));
      color = vec4(glow * alpha, alpha);
      return;
    }
    vec2 pos = vec2(uv.x, uv.y * .72 - t * .3125) * 10.;
    float n = (16.*noise2(pos) + 8.*noise2(pos*2.) + 4.*noise2(pos*4.)
              + 2.*noise2(pos*8.) + noise2(pos*16.)) / 31.;
    float gradient = 1. - uv.y + (0.5 - n) * .52;
    float edge = smoothstep(0., n, gradient);
    float mid = smoothstep(0., n, gradient - .2);
    float core = smoothstep(0., n, gradient - .4);
    vec3 pine = vec3(.012,.19,.15);
    vec3 flame = mix(pine, vec3(.01,.50,.32), edge);
    flame = mix(flame, vec3(.015,.74,.42), mid);
    flame = mix(flame, vec3(.32,1.,.58), core);
    // Keep the guide, scale and resting jellies legible against the hottest layer.
    float sides = smoothstep(.32, .45, abs(uv.x - .5));
    float light = .48 + .52 * smoothstep(.09, .48, uv.y);
    color = vec4(mix(pine, flame, light * (1. - .55*sides)), 1.);
  `;
  const scoreFire = `
    float fuel = 1. - .55 * abs(2.*uv.x - 1.);
    float y = uv.y / (2.0 + .9 * boost);
    vec2 p = uv * vec2(11., 2.8) - vec2(0., 2.4*t);
    p.x += (0.5 - uv.x) * 3. * pow(1.-y, 4.);
    p += .85 * vec2(noise2(p*1.7 + t), noise2(p*1.7 + 27.));
    float n = .60*noise2(p) + .28*noise2(p*2.) + .12*noise2(p*4.);
    float flames = pow(y * n, .9 * fuel);
    float f = 1.55 * pow(1. - flames, 8.);
    float hot = f*f*f;
    vec3 fire = vec3(f, .38*hot, .04*hot*hot);
    float smoke = fuel * uv.y * (.16 * noise2(p*.4) + .05*(1.-n));

    vec2 grid = uv*vec2(13.,4.) - vec2(0., 3.5*t);
    grid.x += .6*noise2(grid*.5 + t);
    float seed = noise2(floor(grid));
    float angle = 47.*seed + 2.*t;
    vec2 offset = .33*vec2(sin(angle), cos(angle));
    float d = length(fract(grid) - .5 + offset);
    float spark = (1. - smoothstep(0., .055 + .13*seed, d)) * seed;
    vec3 embers = vec3(1., .54, .10) * spark * (1. + boost);
    color = vec4(vec3(.105,.035,.05) + smoke + max(fire, embers), 1.);
  `;
  attach(gl.FRAGMENT_SHADER, `
    precision highp float;
    uniform sampler2D lut;
    uniform float t, boost;
    in vec2 uv;
    out vec4 color;
    float noise2(vec2 p) {
      vec2 f = fract(p);
      vec2 h = f*f*(3. - 2.*f);
      return texture(lut, (floor(p) + h + .5) / 128.).r;
    }
    void main() { ${score ? scoreFire : jarFire} }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Fire shader unavailable', gl.getProgramInfoLog(program));
    return () => {};
  }
  gl.useProgram(program);
  const time = gl.getUniformLocation(program, 't');
  const boost = gl.getUniformLocation(program, 'boost');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const noise = Uint8Array.from({ length: 128 * 128 }, () => Math.random() * 256);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, noise);
  let lastDraw = -1;
  return (seconds, strong, dt) => {
    // Leave more time for input and physics when frames take over 25 ms.
    const fps = dt > .025 ? 15 : 30;
    if (seconds - lastDraw < 1 / fps - .001) return;
    lastDraw = seconds;
    gl.uniform1f(time, seconds);
    if (score) gl.uniform1f(boost, strong ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

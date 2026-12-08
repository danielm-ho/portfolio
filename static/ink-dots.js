/* ink-dots.js: one set of dots that prints a picture, spreads out, and reforms
   as the next section's picture.

   Any element with data-f="name" asks for a picture; it prints inside that
   element's .slot (or whatever data-slot points to). data-f="photo:some.webp"
   prints an image from this site, then the real image takes over so it is sharp.

   How it moves: buffer A is where each dot was when the picture changed (page
   pixels). Buffer B is where it belongs in the new one (1 = the slot's width).
   The graphics card moves every dot from A to B, so it stays smooth. */
(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const canvas = $('#press');
  if (!canvas) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const INK = [[1, .831, .118], [1, .259, .306], [.094, .298, .839], [.086, .075, .29]]; // yellow, red, blue, indigo
  const N = innerWidth < 901 ? 16000 : 26000;
  const DONE = 1.05; // seconds until a picture has finished printing

  const noDots = () => { canvas.remove(); root.classList.add('nogl'); };
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return noDots();
  let dead = false;
  canvas.addEventListener('webglcontextlost', () => { dead = true; noDots(); });

  /* ---------- the pictures: lists of [x, y, radius, ink] ---------- */
  const grid = (w, h, p, angle, size, ink, out) => {
    const c = Math.cos(angle), s = Math.sin(angle), n = Math.ceil(Math.hypot(w, h) / p);
    for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
      const x = w / 2 + (i * c - j * s) * p, y = h / 2 + (i * s + j * c) * p;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const r = size(x, y);
      if (r > 0) out.push([x, y, r, ink]);
    }
  };
  const pixels = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g);
    return g.getImageData(0, 0, w, h).data;
  };

  // a photo keeps its own colors
  const photo = im => {
    const w = 700, h = Math.round(700 * im.naturalHeight / im.naturalWidth), out = [];
    const d = pixels(w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); });
    const p = 1 / Math.floor(Math.sqrt(N * .866 * w / h)), e = Math.max(1, Math.round(w * p * .3));
    for (let y = p / 2, row = 0; y < h / w; y += p * .866, row++)
      for (let x = p / 2 + (row % 2) * p / 2; x < 1; x += p) {
        const q = [0, 0, 0];
        for (const [a, b, f] of [[0, 0, 2], [e, 0, 1], [-e, 0, 1], [0, e, 1], [0, -e, 1]]) {
          const k = (clamp((y * w | 0) + b, 0, h - 1) * w + clamp((x * w | 0) + a, 0, w - 1)) * 4;
          for (let z = 0; z < 3; z++) q[z] += d[k + z] * f / 1530;
        }
        if (Math.min(...q) < .965) out.push([x, y, p * (.525 - .07 * (q[0] + q[1] + q[2]) / 3), q]);
      }
    return out;
  };

  const TOP = new Set((typeof HOME === 'undefined' ? [] : HOME.projects).flatMap(p => p.steps || []).flatMap(s => s.list || []).map(r => r[0]));

  const PICTURES = {
    gone: () => [],

    // LivePGH, step 1: six sources in six different shapes
    sources() {
      const o = [], R = .135, C = [[.17, .17, 1], [.5, .14, 3], [.83, .19, 2], [.16, .63, 2], [.5, .66, 1], [.84, .62, 3]];
      const put = (c, x, y, r) => o.push([C[c][0] + x * R, C[c][1] + y * R, r, C[c][2]]);
      for (let i = -11; i <= 11; i++) for (let j = -11; j <= 11; j++) put(0, i / 11.5, j / 11.5, .004);
      for (let q = 1; q <= 11; q++) for (let i = 0, n = Math.round(q * 9.5); i < n; i++) put(1, Math.cos(i / n * 6.283) * q / 11, Math.sin(i / n * 6.283) * q / 11, .0034);
      for (let j = 0; j < 14; j++) for (let i = 0, l = 44 * (.3 + rnd() * .7); i < l; i++) put(2, -1 + i / 22, -1 + j / 6.5, .0038);
      for (let i = 0; i < 520; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()); put(3, Math.cos(a) * d, Math.sin(a) * d, .0018 + rnd() * .0048); }
      for (let j = 0; j < 23; j++) for (let i = 0; i <= j; i++) put(4, (i - j / 2) / 11.5, -1 + j / 11.2, .0039);
      for (let i = 0; i < 17; i++) for (let j = 0, l = 32 * (.2 + rnd() * .8); j < l; j++) put(5, -1 + i / 8, 1 - j / 16, .0038);
      return o;
    },
    // step 2: 156 places, all in one format
    norm() {
      const o = [];
      for (let c = 0; c < 156; c++) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++)
        o.push([.027 + (c % 13) / 13 + i * .0092, .02 + Math.floor(c / 13) * .0745 + j * .0092, .004, 3]);
      return o;
    },
    // step 3: ranked
    rank() {
      const o = [];
      for (let c = 0; c < 156; c++) {
        const h = .1 + .74 * Math.pow(1 - c / 156, 1.25) + rnd() * .012;
        for (let j = 0; j < h / .0064; j++) o.push([.003 + c * .0064, .86 - j * .0064, .0025, c < 4 ? 1 : 3]);
      }
      return o;
    },
    // step 4: Pittsburgh, with the matches in red
    map() {
      if (typeof PGH_MAP === 'undefined') return [];
      const o = [], W = 1000, H = 799, hoods = PGH_MAP.hoods, tone = hoods.map(() => .15 + rnd() * .85);
      const d = pixels(W, H, g => {
        g.fillRect(0, 0, W, H);
        hoods.forEach((n, i) => { g.fillStyle = `rgb(${(i + 1) * 2},0,0)`; g.fill(new Path2D(n.d)); });
      });
      const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[((y | 0) * W + (x | 0)) * 4] >> 1);
      const inside = (x, y, q) => { const k = at(x, y); let n = 0; for (let t = 0; t < 8; t++) if (at(x + Math.cos(t * .785) * q, y + Math.sin(t * .785) * q) === k) n++; return n / 8; };
      const hot = k => TOP.has(hoods[k - 1]?.n);
      grid(1, .799, 1 / 122, 1.31, (x, y) => { const k = at(x * W, y * W); if (!k || !hot(k)) return 0; const e = inside(x * W, y * W, 6); return e > .95 ? .005 : e > .4 ? .003 : 0; }, 1, o);
      grid(1, .799, 1 / 112, .785, (x, y) => { const k = at(x * W, y * W); if (!k || !hoods[k - 1] || hot(k)) return 0; const e = inside(x * W, y * W, 5); return e < .6 ? 0 : (.16 + .36 * tone[k - 1]) / 112 * (e < .95 ? .75 : 1); }, 3, o);
      return o;
    },
    // Zab Hair Studio: a barber pole (the stripes turn in the shader)
    pole() {
      const o = [], X = .5, hw = .2, t = .2, b = 1.08, p = 1 / 92;
      const glass = (x, y) => Math.abs(x - X) < hw && y > t && y < b;
      const metal = (x, y) => {
        if (Math.abs(x - X) < hw + .05 && ((y > t - .06 && y < t - .005) || (y > b + .005 && y < b + .06))) return 1;
        if (Math.hypot(x - X, y - .075) < .066) return 2;
        return Math.abs(x - X) < hw * .72 && y >= b + .06 && y < b + .15 * (1 - Math.abs(x - X) / hw * .6) ? 1 : 0;
      };
      const shade = x => Math.min(1, .5 + .62 * Math.pow(Math.abs((x - X + .05) / hw), 1.6));
      grid(1, 1.282, 1 / 64, 0, (x, y) => (metal(x, y) === 2 ? .0082 : 0), 0, o);
      grid(1, 1.282, p, .785, (x, y) => { const c = metal(x, y); return c === 1 ? p * (.34 + .5 * Math.max(0, (x - X) / .3)) : c === 2 ? p * .2 : 0; }, 3, o);
      grid(1, 1.282, p, 1.31, (x, y) => (glass(x, y) ? p * .56 * shade(x) : 0), 1, o);
      grid(1, 1.282, p, .785, (x, y) => (glass(x, y) ? p * .56 * shade(x) : 0), 2, o);
      return o;
    },
    // the lab: dots gathering into teams (they move in the shader)
    agents() {
      const o = [];
      for (let i = 0; i < 1500; i++) o.push([rnd(), rnd(), .0052 + rnd() * .0026, [3, 1, 2, 3, 0][i % 5]]);
      return o;
    },
    malawi() {
      if (typeof MALAWI === 'undefined') return [];
      const b = atob(MALAWI), u = new Uint8Array(b.length), o = [];
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      const v = new DataView(u.buffer);
      for (let i = 0; i < v.byteLength; i += 7) o.push([v.getUint16(i, true) / 4e4, v.getUint16(i + 2, true) / 3e4, v.getUint16(i + 4, true) / 8e5, v.getUint8(i + 6)]);
      return o;
    },
    hi() {
      const o = [], d = pixels(650, 500, g => { g.font = '900 600px "Darker Grotesque",sans-serif'; g.textAlign = 'center'; g.fillText('hi!', 325, 420); });
      const q = (x, y) => d[((y * 650 | 0) * 650 + (x * 650 | 0)) * 4 + 3] > 128;
      grid(1, .769, 1 / 96, 1.31, (x, y) => (q(x - .012, y - .012) ? .0046 : 0), 1, o);
      grid(1, .769, 1 / 104, .785, (x, y) => (q(x, y) ? .0048 : 0), 3, o);
      return o;
    }
  };
  const MODE = { pole: 1, agents: 2 }; // pictures that keep moving

  /* ---------- loading photos ---------- */
  const images = {}; // url -> undefined, 'loading', an Image, or null if it failed
  const fetchPhoto = (name, then) => {
    const url = name.slice(6);
    if (url in images) return;
    images[url] = 'loading';
    const im = new Image();
    const done = v => { images[url] = v; then && then(); };
    im.onload = () => done(im);
    im.onerror = () => done(null);
    im.src = url;
  };
  const isPhoto = n => n.startsWith('photo:');
  const ready = n => {
    if (!isPhoto(n)) return true;
    fetchPhoto(n);
    return images[n.slice(6)] !== 'loading';
  };

  /* ---------- a picture as a place for every dot ---------- */
  const SD = Float32Array.from({ length: N }, rnd); // a random number for each dot
  const cache = {};
  function form(name) {
    if (cache[name]) return cache[name];
    let list = [];
    try {
      if (isPhoto(name)) { const im = images[name.slice(6)]; list = im ? photo(im) : []; }
      else list = PICTURES[name] ? PICTURES[name]() : [];
    } catch (_) { /* opened from a folder: the browser won't let a script read pictures */ }
    const T = new Float32Array(N * 4), C = new Float32Array(N * 3), m = list.length;
    if (!m) for (let i = 0; i < N; i++) { T[i * 4] = SD[i]; T[i * 4 + 1] = SD[(i * 7 + 3) % N]; C.set(INK[i % 4], i * 3); }
    else {
      // left-to-right with some shuffle, so neighbors travel roughly together
      const L = list.map(q => [q[0] + rnd() * .5, q]).sort((a, b) => a[0] - b[0]);
      for (let i = 0, prev = -1; i < N; i++) {
        const k = Math.floor(i * m / N), q = L[k][1], own = k !== prev;
        prev = k;
        T[i * 4] = q[0]; T[i * 4 + 1] = q[1]; T[i * 4 + 2] = own ? q[2] : 0; T[i * 4 + 3] = Array.isArray(q[3]) ? 9 : q[3];
        C.set(Array.isArray(q[3]) ? q[3] : INK[q[3]], i * 3);
      }
    }
    return cache[name] = { T, C };
  }

  /* ---------- graphics ---------- */
  const program = gl.createProgram();
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  };
  shader(gl.VERTEX_SHADER, `
    layout(location=0) in vec3 A;  layout(location=1) in vec3 ca;   // where it was, its color then
    layout(location=2) in vec4 B;  layout(location=4) in vec3 cb;   // where it goes, its color there
    layout(location=3) in float sd;
    uniform vec2 view, mouse; uniform vec3 slot; uniform float dpr, scroll, t, clock, push, fade; uniform int mode;
    out float vr; out vec3 col;
    void main() {
      vec2 b = B.xy; float r = B.z, an = sd * 97.;
      if (mode == 1 && B.w > .5 && B.w < 2.5 && abs(b.x - .5) < .2) {           // barber pole stripes
        float f = fract(b.y * 1.35 + asin((b.x - .5) / .2) * .242 + clock * .16);
        r *= B.w < 1.5 ? step(f, .27) : step(.5, f) * step(f, .77);
      }
      if (mode == 2) {                                                         // agents joining teams
        float q = floor(fract(sd * 31.7) * 13.), a2 = q * 2.39996 + clock * .05, R = .42 * sqrt((q + .5) / 13.);
        float a6 = fract(sd * 57.3) * 6.283, lone = step(.82, fract(sd * 91.1));
        float go = .5 + .5 * sin(clock * .35 + q * 2.1), rad = mix(.017, .07, sqrt(fract(sd * 7.13))) * (1.25 - .5 * go);
        float aa = a6 * 13. + clock * (fract(sd * 3.3) > .5 ? .4 : -.4);
        vec2 team = vec2(.5) + vec2(cos(a2), sin(a2)) * R + vec2(cos(clock * .28 + q), sin(clock * .36 + q)) * .02 + vec2(cos(aa), sin(aa)) * rad;
        vec2 solo = vec2(.5) + vec2(cos(a6 * 9. + clock * .1), sin(a6 * 5.7 + clock * .08)) * .47 * fract(sd * 3.7);
        b = mix(team, solo, lone);
      }
      float u = clamp((t - sd * .22) / .78, 0., 1.), e = 1. - pow(1. - u, 3.2);
      vec2 p = mix(A.xy, slot.xy + b * slot.z, e);
      p += vec2(cos(an), sin(an)) * (60. + 330. * fract(sd * 13.7)) * sin(3.14159 * pow(u, .55)) * step(u, .9999);
      r = mix(A.z, r * slot.z, B.z > 0. ? e : u * u);
      vec2 q = vec2(p.x, p.y - scroll), o = q - mouse; float l = length(o);
      if (l < push) { float f = 1. - l / push; q += o / max(l, .01) * f * f * 46.; }
      r *= fade;
      col = mix(ca, cb, e); vr = r * dpr; gl_PointSize = 2. * vr + 2.;
      gl_Position = r < .14 ? vec4(9, 9, 9, 1) : vec4(q.x / view.x * 2. - 1., 1. - q.y / view.y * 2., 0, 1);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    in float vr; in vec3 col; out vec4 o;
    void main() { float q = length(gl_PointCoord - .5) * (2. * vr + 2.); o = vec4(mix(vec3(1), col, clamp(vr + .5 - q, 0., 1.)), 1); }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return noDots();
  gl.useProgram(program);
  const U = {};
  for (const n of ['view', 'mouse', 'slot', 'dpr', 'scroll', 't', 'clock', 'push', 'fade', 'mode']) U[n] = gl.getUniformLocation(program, n);

  const A = new Float32Array(N * 6);
  const buffer = (data, usage, ...attrs) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    for (const [loc, size, stride, off] of attrs) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); }
    return data2 => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data2); };
  };
  buffer(SD, gl.STATIC_DRAW, [3, 1, 0, 0]);
  const sendA = buffer(A, gl.DYNAMIC_DRAW, [0, 3, 24, 0], [1, 3, 24, 12]);
  const sendB = buffer(N * 16, gl.DYNAMIC_DRAW, [2, 4, 0, 0]);
  const sendC = buffer(N * 12, gl.DYNAMIC_DRAW, [4, 3, 0, 0]);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.DST_COLOR, gl.ZERO); // inks multiply, like printing
  gl.clearColor(1, 1, 1, 1);

  let W, H, D;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; D = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
    gl.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  };

  /* ---------- which picture, and when ---------- */
  const triggers = [...document.querySelectorAll('[data-f]')];
  const opening = $('.opening'), keep = $('[data-keep]'); // keep: the town, which stays once printed
  let cur = '', slot = null, T0 = -9, now = 0, B = null, C = null, last = [0, 0, 1], dirty = true;
  let mx = -999, my = -999, seenScroll = -1, tick = 0;

  // freeze every dot where it is right now, so changing mid-flight stays smooth
  function freeze(toRoom) {
    const [sx, sy, sw] = last, t = now - T0, agents = MODE[cur] === 2;
    for (let i = 0; i < N; i++) {
      const sd = SD[i], o = i * 4, a = i * 6, k = clamp((t - sd * .22) / .78), e = 1 - Math.pow(1 - k, 3.2), an = sd * 97;
      const am = (60 + 330 * ((sd * 13.7) % 1)) * (k < .9999 ? Math.sin(Math.PI * Math.pow(k, .55)) : 0);
      const bx = agents ? .1 + .8 * ((sd * 31.7) % 1) : B[o], by = agents ? .1 + .8 * ((sd * 57.3) % 1) : B[o + 1];
      A[a] += (sx + bx * sw - A[a]) * e + Math.cos(an) * am;
      A[a + 1] += (sy + by * sw - A[a + 1]) * e + Math.sin(an) * am;
      A[a + 2] += (B[o + 2] * sw - A[a + 2]) * (B[o + 2] > 0 ? e : k * k);
      for (let q = 0; q < 3; q++) A[a + 3 + q] += (C[i * 3 + q] - A[a + 3 + q]) * e;
    }
    // dots that had already faded out behind a drawing start from nothing
    if (slot && slot === keep && !toRoom && t > DONE + .5) for (let i = 0; i < N; i++) A[i * 6 + 2] = 0;
  }
  function go(name, el) {
    const inRoom = !!el.closest('.opening');
    if (B) freeze(inRoom);
    const f = form(name);
    if (!B) for (let i = 0; i < N; i++) { A[i * 6] = Math.random() * W; A[i * 6 + 1] = scrollY + Math.random() * H; A.set(f.C.subarray(i * 3, i * 3 + 3), i * 6 + 3); }
    if (slot && slot !== keep) slot.classList.remove('sharp');
    if (keep && el !== keep) keep.classList.toggle('sharp', !inRoom);
    cur = name; slot = name === 'gone' ? null : el; B = f.T; C = f.C; T0 = still ? now - 9 : now;
    sendA(A); sendB(B); sendC(C);
    root.dataset.print = inRoom ? 'room' : isPhoto(name) ? 'photo' : name;
    dirty = true;
  }
  function pick() {
    if (opening && opening.getBoundingClientRect().bottom > H * .7) return opening;
    let best = null, near = 1e9;
    for (const e of triggers) {
      if (e === opening) continue;
      const r = e.getBoundingClientRect(), mid = H * .52;
      const d = r.top <= mid && r.bottom >= mid ? -1 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < near) { near = d; best = e; }
    }
    return best || opening;
  }
  function frame(ms) {
    if (dead) return;
    requestAnimationFrame(frame);
    now = ms / 1000;
    const moved = scrollY !== seenScroll;
    if (moved || ++tick % 12 === 0) {
      seenScroll = scrollY;
      const e = pick();
      let name = e.dataset.f;
      const el = (e.dataset.slot ? $(e.dataset.slot) : e.querySelector('.slot')) || e;
      if (el === keep && root.classList.contains('night')) { name = 'gone'; keep.classList.add('sharp'); } // ink doesn't show in the dark
      if (!ready(name)) name = 'gone';
      if (name !== cur || (slot && el !== slot)) go(name, el);
    }
    const t = now - T0, r = slot && slot.getBoundingClientRect();
    const solid = slot && isPhoto(cur); // becomes a real picture at the end
    if (solid && t > DONE) slot.classList.add('sharp');
    const fade = solid ? 1 - clamp((t - DONE - .05) / .35) : 1;

    if (!(dirty || moved || t < 1.7 || MODE[cur])) return; // nothing changed: rest
    dirty = false;
    last = r ? [r.left, r.top + scrollY, r.width] : [0, scrollY, W];
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!slot && t > 1.4) return;
    if (!fade) return;
    gl.uniform2f(U.view, W, H);
    gl.uniform2f(U.mouse, mx, my);
    gl.uniform3f(U.slot, ...last);
    gl.uniform1f(U.dpr, D);
    gl.uniform1f(U.scroll, scrollY);
    gl.uniform1f(U.t, t);
    gl.uniform1f(U.clock, still ? 0 : now);
    gl.uniform1f(U.push, still || !slot ? 0 : 100);
    gl.uniform1f(U.fade, fade);
    gl.uniform1i(U.mode, MODE[cur] || 0);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  /* ---------- start ---------- */
  size();
  addEventListener('resize', size);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; dirty = true; } }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = -999; dirty = true; });
  keep?.addEventListener('focusin', () => keep.classList.add('sharp')); // someone is tabbing through the town
  keep?.parentElement.addEventListener('scroll', () => { dirty = true; }, { passive: true });
  window.DOTS_OK = true;
  window.shakeDots = () => { if (slot && isPhoto(cur) && !still) go(cur, slot); }; // throw the dots out and print again
  const start = () => {
    requestAnimationFrame(frame);
    (window.requestIdleCallback || setTimeout)(() => triggers.forEach(e => isPhoto(e.dataset.f) && fetchPhoto(e.dataset.f)));
  };
  const first = opening?.dataset.f || 'gone';
  isPhoto(first) ? fetchPhoto(first, start) : start();
})();

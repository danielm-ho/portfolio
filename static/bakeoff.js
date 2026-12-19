/* bakeoff.js: Bake-off 2, playable. The main tool of our team's final design
   (05-391, fall 2026), rebuilt from our Processing sketch. Same targets, same
   tolerances and the same submit rule as the class's code. The words are in content.js. */

(() => {
  const cv = document.getElementById('bk-canvas');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const submit = $('bk-submit'), fineBtn = $('bk-fine'), status = $('bk-status'), you = $('bk-you');
  const lights = [...document.querySelectorAll('.bk-lights li')];
  const TRIALS = +cv.closest('.bk').dataset.trials || 5;
  const W = 1000, H = 800, PPI = 72, inch = v => v * PPI; // the class sketch ran at 72 pixels per inch
  const g = cv.getContext('2d');
  const C = { ink: '#16134a', red: '#ff424e', blue: '#184cd6', yellow: '#ffd41e', grid: '#eef2fd' };

  /* ---------- the trial ---------- */
  let logo, targets, at, errors, t0, t1, fine = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reset = () => {
    logo = { x: 500, y: 500, z: 50, r: 0 };
    const border = inch(2);
    targets = Array.from({ length: TRIALS }, () => ({
      x: rnd(border, W - border), y: rnd(border, H - border), r: rnd(0, 360),
      z: ((Math.floor(Math.random() * 20) % 12) + 1) * inch(0.25) // .25 up to 3 inches, as in the class code
    }));
    at = 0; errors = 0; t0 = 0; t1 = 0;
    submit.textContent = 'Submit';
    submit.disabled = false;
    tell(`${TRIALS} targets. The clock starts when you first grab the square.`);
    draw();
  };
  const tell = s => { status.textContent = s; };
  const angleOff = (a, b) => { let d = Math.abs(a - b) % 90; return d > 45 ? 90 - d : d; }; // a square looks the same every 90 degrees
  const fits = () => {
    const d = targets[at];
    return { pos: Math.hypot(d.x - logo.x, d.y - logo.y) < inch(0.05), rot: angleOff(d.r, logo.r) <= 5, size: Math.abs(d.z - logo.z) < inch(0.1) };
  };

  /* ---------- the handles ---------- */
  let k = 1; // canvas pixels per drawing unit; hit areas never shrink below a fingertip
  const reach = px => Math.max(px, 11 / (cv.clientWidth / W || 1));
  const ring = () => Math.max(logo.z * Math.SQRT2 / 2, inch(0.35)) + inch(0.3);
  const cornerDist = () => Math.max(logo.z * Math.SQRT2 / 2, inch(0.2));
  const corner = i => { const a = (logo.r + 45 + 90 * i) * Math.PI / 180; return [logo.x + Math.cos(a) * cornerDist(), logo.y + Math.sin(a) * cornerDist(), a]; };
  const arrowLen = () => ring() + inch(0.55);
  const FREE = 1, TURN = 2, AX = 3, AY = 4, CORNER = 5;
  const hit = (mx, my) => {
    const grab = Math.min(reach(inch(0.12)), cornerDist() * 0.7); // never so big that it covers the middle of a tiny square
    for (let i = 0; i < 4; i++) { const [cx, cy] = corner(i); if (Math.hypot(mx - cx, my - cy) < grab) return CORNER; }
    const L = arrowLen();
    if (Math.hypot(mx - logo.x - L, my - logo.y) < reach(inch(0.2))) return AX;
    if (Math.hypot(mx - logo.x, my - logo.y + L) < reach(inch(0.2))) return AY;
    if (Math.abs(Math.hypot(mx - logo.x, my - logo.y) - ring()) < reach(inch(0.12))) return TURN;
    return FREE;
  };

  /* ---------- drawing ---------- */
  let hot = 0, drag = 0, pointer = [0, 0];
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth;
    if (!w) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr * H / W);
    k = cv.width / W;
    draw();
  };
  const square = (o, fill, stroke, width) => {
    g.save(); g.translate(o.x, o.y); g.rotate(o.r * Math.PI / 180);
    if (fill) { g.fillStyle = fill; g.fillRect(-o.z / 2, -o.z / 2, o.z, o.z); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.strokeRect(-o.z / 2, -o.z / 2, o.z, o.z); }
    g.restore();
  };
  const plus = (o, arm, color, width) => {
    g.save(); g.translate(o.x, o.y); g.rotate(o.r * Math.PI / 180);
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(-arm, 0); g.lineTo(arm, 0); g.moveTo(0, -arm); g.lineTo(0, arm); g.stroke();
    g.restore();
  };
  const line = (x1, y1, x2, y2, color, width) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const lit = (on, color, width, path) => { // a handle: yellow with an ink edge when it's the one you'd grab
    if (on) { g.strokeStyle = C.ink; g.lineWidth = width + 4; path(); g.stroke(); g.strokeStyle = C.yellow; } else g.strokeStyle = color;
    g.lineWidth = width; path(); g.stroke();
  };
  const arrow = (dx, dy, on, color) => {
    const L = arrowLen(), s = inch(0.12), tx = logo.x + dx * L, ty = logo.y + dy * L, h = inch(0.2), w = inch(0.09);
    lit(on, color, on ? 4 : 2.5, () => { g.beginPath(); g.moveTo(logo.x + dx * s, logo.y + dy * s); g.lineTo(tx, ty); });
    const bx = tx - dx * h / 2, by = ty - dy * h / 2;
    g.beginPath(); g.moveTo(tx + dx * h / 2, ty + dy * h / 2); g.lineTo(bx - dy * w, by + dx * w); g.lineTo(bx + dy * w, by - dx * w); g.closePath();
    g.fillStyle = on ? C.yellow : color; g.fill();
    if (on) { g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke(); }
  };
  function draw() {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.strokeStyle = C.grid; g.lineWidth = 1;
    g.beginPath();
    for (let x = PPI; x < W; x += PPI) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = PPI; y < H; y += PPI) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    const done = at >= TRIALS;
    if (!done) {
      const d = targets[at];
      square(d, null, C.red, 3);
      plus(d, inch(0.07), '#ff424e99', 1.5);
    }
    square(logo, '#184cd68c');
    plus(logo, 6, C.ink, 1.5);
    if (!done) {
      const f = fits(), all = f.pos && f.rot && f.size;
      if (all) square(logo, null, C.ink, 4);
      lights.forEach(li => li.toggleAttribute('data-on', f[li.dataset.l]));
      const h = drag || hot;
      lit(h === TURN, C.blue, h === TURN ? 4 : 2, () => { g.beginPath(); g.arc(logo.x, logo.y, ring(), 0, Math.PI * 2); });
      if (drag === TURN) line(logo.x, logo.y, pointer[0], pointer[1], C.ink, 1);
      arrow(1, 0, h === AX, C.red);
      arrow(0, -1, h === AY, C.ink);
      if (drag !== CORNER && drag !== TURN) { // the corners get out of the way while you turn or resize
        const s = Math.max(inch(0.12), 10 / (cv.clientWidth / W || 1));
        for (let i = 0; i < 4; i++) {
          const [cx, cy] = corner(i);
          g.save(); g.translate(cx, cy); g.rotate(logo.r * Math.PI / 180);
          g.fillStyle = h === CORNER ? C.yellow : C.ink; g.fillRect(-s / 2, -s / 2, s, s);
          if (h === CORNER) { g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(-s / 2, -s / 2, s, s); }
          g.restore();
        }
      }
    } else lights.forEach(li => li.removeAttribute('data-on'));
  }

  /* ---------- input: mouse, pen or finger ---------- */
  let start = null;
  const where = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', e => {
    if (at >= TRIALS || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    pointer = where(e);
    if (!t0) { t0 = performance.now(); tell(`Target 1 of ${TRIALS}.`); }
    drag = hit(...pointer);
    start = { p: pointer, logo: { ...logo }, last: Math.atan2(pointer[1] - logo.y, pointer[0] - logo.x) * 180 / Math.PI, turned: 0, dir: null };
    if (drag === CORNER) { // scale along the diagonal of the corner you grabbed
      let best = 0, bd = Infinity;
      for (let i = 0; i < 4; i++) { const [cx, cy] = corner(i), dd = Math.hypot(pointer[0] - cx, pointer[1] - cy); if (dd < bd) { bd = dd; best = i; } }
      const a = corner(best)[2];
      start.dir = [Math.cos(a), Math.sin(a)];
    }
    draw();
  });
  cv.addEventListener('pointermove', e => {
    pointer = where(e);
    if (!drag) {
      const h = at < TRIALS ? hit(...pointer) : 0;
      if (h !== hot) { hot = h; cv.style.cursor = h === FREE ? 'move' : h ? 'grab' : ''; draw(); }
      return;
    }
    const gain = fine ? 0.25 : 1, dx = (pointer[0] - start.p[0]) * gain, dy = (pointer[1] - start.p[1]) * gain, o = start.logo;
    if (drag === FREE) { logo.x = o.x + dx; logo.y = o.y + dy; }
    else if (drag === AX) logo.x = o.x + dx;
    else if (drag === AY) logo.y = o.y + dy;
    else if (drag === TURN) {
      const a = Math.atan2(pointer[1] - logo.y, pointer[0] - logo.x) * 180 / Math.PI;
      let da = a - start.last;
      while (da > 180) da -= 360;
      while (da < -180) da += 360;
      start.turned += da; start.last = a;
      logo.r = o.r + start.turned * gain;
    } else if (drag === CORNER) logo.z = Math.min(inch(4), Math.max(0.01, o.z + (dx * start.dir[0] + dy * start.dir[1]) * Math.SQRT2));
    draw();
  });
  const let_go = () => { if (drag) { drag = 0; draw(); } };
  cv.addEventListener('pointerup', let_go);
  cv.addEventListener('pointercancel', let_go);
  cv.addEventListener('pointerleave', () => { if (!drag && hot) { hot = 0; draw(); } });

  submit.addEventListener('click', () => {
    if (at >= TRIALS) { reset(); return; }
    if (!t0) t0 = performance.now();
    if (!Object.values(fits()).every(Boolean)) errors++;
    at++;
    if (at < TRIALS) { tell(`Target ${at + 1} of ${TRIALS}.`); draw(); return; }
    t1 = performance.now();
    const sec = (t1 - t0) / 1000 / TRIALS, hits = TRIALS - errors;
    you.cells[1].textContent = sec.toFixed(2);
    you.cells[2].textContent = `${Math.round(hits / TRIALS * 100)}% on target`;
    tell(`Done: ${sec.toFixed(2)} seconds per target, ${hits} of ${TRIALS} on target.`);
    submit.textContent = 'Go again';
    draw();
  });
  fineBtn.addEventListener('click', () => {
    fine = !fine;
    fineBtn.setAttribute('aria-pressed', fine);
  });

  new ResizeObserver(size).observe(cv);
  reset();
  size();
})();

/* "The Climb" from Daniel's swe-life.py, carried over to the browser. Constants and rules are his:
   gravity 0.5, jump -13 + groomDebuff, speed 2 + room // 20, platforms 70 to 120 apart, a barbershop every fourth platform. */
(() => {
  const $ = s => document.querySelector(s),
    cv = $('#climb');
  if (!cv) return;
  const g = cv.getContext('2d'),
    img = n => {
      const i = new Image();
      i.src = 'static/art/' + n;
      return i;
    },
    SP = img('swe-sprites.png'),
    ST = img('swe-stink.png'),
    BB = img('swe-barber.png');
  const L = { hygiene: 60, grooming: 60, room: 60 },
    W = 400,
    H = 400,
    CW = 170.75,
    CH = 96,
    ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  let S = null,
    run = false,
    keys = new Set(),
    best = 0,
    acc = 0,
    last = 0,
    raf = 0;
  const groom = () => Math.max(0, (100 - L.grooming) / 20),
    vy0 = () => -13 + groom(),
    grow = () => 0.05 + Math.max(0, 100 - L.hygiene) * 0.003,
    speed = () => 2 + Math.max(0, Math.floor(L.room / 20)),
    dand = () => 0.01 + Math.max(0, 100 - L.grooming) * 0.0005;
  const reach = () => {
    let v = vy0(),
      y = 0;
    while ((v += 0.5) < 0) y -= v;
    return Math.round(y);
  };
  function make(to) {
    let hi = S.p.length ? Math.min(...S.p.map(q => q.y)) : H;
    while (hi > to) {
      hi -= ri(70, 120);
      S.p.push({ x: ri(30, W - 30), y: hi });
      if (S.p.length % 4 === 0) S.b.push({ x: ri(30, W - 30), y: hi - 55 });
    }
  }
  function reset() {
    S = { x: 200, y: 316, vx: 0, vy: 0, on: false, cam: 200, p: [], b: [], f: [], hair: 2, hi: 316, bub: 0, dan: 0, over: false };
    make(-400);
    S.p.push({ x: 200, y: 400 });
  }
  const touch = (o, w, h) => {
    const l = S.x - 85 + CW * 0.48,
      r = S.x + 85 - CW * 0.48,
      t = S.y - 48 + 9.6,
      b = S.y + 48 - 9.6;
    return !(r < o.x - w / 2 || l > o.x + w / 2 || b < o.y - h / 2 || t > o.y + h / 2);
  };
  function step() {
    const lf = keys.has('l'),
      rt = keys.has('r');
    S.vx = lf && !rt ? -speed() : rt && !lf ? speed() : 0;
    if (S.on && keys.has('u')) {
      S.vy = vy0();
      S.on = false;
    }
    S.on = false;
    S.vy += 0.5;
    S.x += S.vx;
    S.y += S.vy;
    const hw = 34;
    if (S.x - hw >= W) S.x = -hw;
    else if (S.x + hw <= 0) S.x = W + hw;
    S.hi = Math.min(S.hi, S.y);
    make(S.cam - 400);
    for (const p of S.p)
      if (touch(p, 70, 15)) {
        const b = S.y + 48 - 9.6,
          t = p.y - 7.5;
        if (S.vy > 0 && b >= t && b - S.vy <= t + 15) {
          S.vy = 0;
          S.y = t - 48 + 9.6;
          S.on = true;
          break;
        }
      }
    if (S.y - S.cam < H / 2) S.cam = S.y - 150;
    S.b = S.b.filter(q => {
      if (touch(q, 50, 60)) {
        S.hair = 2;
        return false;
      }
      return true;
    });
    S.hair += grow();
    if (Math.random() < dand()) S.f.push({ x: ri(20, 380), y: S.cam - 20, d: 1 });
    else if (Math.random() < 0.03) S.f.push({ x: ri(20, 380), y: S.cam - 20, d: 0 });
    S.f = S.f.filter(q => {
      q.y += q.d ? 6 : 3;
      if (touch(q, 20, 20)) {
        q.d ? S.dan++ : S.bub++;
        return false;
      }
      return q.y - S.cam < H;
    });
    if (S.p.length > 60) S.p = S.p.filter(p => p.y < S.cam + 500);
    if (S.y - S.cam > H || S.hair >= 45) {
      S.over = true;
      run = false;
      const s = score();
      best = Math.max(best, s);
      msg(S.hair >= 45 ? 'Your hair grew too long.' : 'You fell.', `Score ${s}`);
    }
  }
  const score = () => Math.max(0, Math.floor(-S.hi + S.bub * 10 - S.dan * 20) + 316);
  function draw() {
    const k = cv.width / W;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#ff8080';
    g.fillRect(0, 0, W, H);
    const c = S.cam;
    g.fillStyle = '#a52a2a';
    for (const p of S.p) {
      const y = p.y - c;
      if (y > -30 && y < H + 30) g.fillRect(p.x - 35, y - 16 - 7.5, 70, 15);
    }
    for (const q of S.b) {
      const y = q.y - c;
      if (y > -40 && y < H + 40) g.drawImage(BB, q.x - 25, y - 30, 50, 60);
    }
    for (const q of S.f) {
      const y = q.y - c;
      if (q.d) {
        g.fillStyle = '#808080';
        g.beginPath();
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * 6.283,
            r = i % 2 ? 5 : 10;
          g.lineTo(q.x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        g.fill();
      } else {
        g.fillStyle = '#b0e0e6';
        g.beginPath();
        g.arc(q.x, y, 10, 0, 7);
        g.fill();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(q.x + 3, y - 3, 3.3, 0, 7);
        g.fill();
      }
    }
    const y = S.y - c;
    g.fillStyle = S.hair >= 30 ? '#f00' : '#000';
    g.fillRect(S.x - 14.5, y - 8 - S.hair, 29, S.hair);
    const n = L.grooming <= 33 ? 0 : L.grooming <= 66 ? 1 : L.grooming <= 90 ? 2 : 3;
    g.drawImage(SP, n * 160, 0, 160, 222, S.x - 18.5, y - 33.5, 40, 55.5);
    const op = Math.max(0, 90 - L.hygiene) / 100;
    if (op && ST.complete) {
      g.globalAlpha = op;
      g.drawImage(ST, S.x - 30, y - 56, 26, 24);
      g.drawImage(ST, S.x + 14, y - 50, 26, 24);
      g.globalAlpha = 1;
    }
    g.fillStyle = '#16134a';
    g.font = '600 13px ui-monospace,Menlo,monospace';
    g.textAlign = 'right';
    g.fillText('score ' + score(), 390, 22);
    if (best) g.fillText('best ' + best, 390, 40);
  }
  function msg(a, b) {
    const o = $('#climbmsg');
    o.hidden = false;
    $('#climbt').textContent = a;
    $('#climbs').textContent = b;
    $('#climbgo').textContent = 'Play again';
  }
  function loop(t) {
    raf = 0;
    if (!run) return;
    acc += Math.min(0.1, (t - last) / 1000);
    last = t;
    while (acc >= 1 / 45 && run) {
      acc -= 1 / 45;
      step();
    }
    draw();
    if (run) raf = requestAnimationFrame(loop);
  }
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    cv.width = cv.height = Math.round((cv.clientWidth || 400) * d);
    draw();
  };
  $('#climbgo').onclick = () => {
    reset();
    run = true;
    acc = 0;
    last = performance.now();
    $('#climbmsg').hidden = true;
    cv.focus({ preventScroll: true });
    raf = requestAnimationFrame(loop);
  };
  const KM = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ' ': 'u' };
  cv.addEventListener('keydown', e => {
    const k = KM[e.key];
    if (k && run) {
      keys.add(k);
      e.preventDefault();
    }
  });
  cv.addEventListener('keyup', e => keys.delete(KM[e.key]));
  cv.addEventListener('blur', () => keys.clear());
  document.querySelectorAll('[data-k]').forEach(b => {
    const on = e => {
        e.preventDefault();
        keys.add(b.dataset.k);
      },
      off = () => keys.delete(b.dataset.k);
    b.addEventListener('pointerdown', on);
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, off);
  });
  function show() {
    const f = n => String(Math.round(n * 1000) / 1000);
    $('#v1').textContent = f(groom());
    $('#v2').textContent = f(vy0());
    $('#v3').textContent = f(grow());
    $('#v4').textContent = f(speed());
    $('#jump').textContent = reach();
    for (const k in L) {
      $('#o-' + k).textContent = L[k];
    }
    if (!run) draw();
  }
  for (const k in L) {
    const i = $('#s-' + k);
    i.value = L[k];
    i.oninput = () => {
      L[k] = +i.value;
      show();
    };
  }
  new IntersectionObserver(e => {
    if (!e[0].isIntersecting && run) {
      run = false;
      S.over = true;
      msg('Paused.', 'You scrolled away.');
    }
  }).observe(cv);
  if (matchMedia('(hover:none)').matches) $('#climbs').textContent = 'Use the buttons below.';
  reset();
  SP.onload = BB.onload = () => {
    size();
    show();
  };
  addEventListener('resize', size);
  size();
  show();
})();

/* bakeoff.js: Bake-off 1, playable. Our team's final design (05-391, fall 2026), rebuilt
   from our Processing sketch (Bakeoff1Team15Code.pde): same grid, colors, line, outline,
   nearest-box click and scoring as the sketch. The words are in content.js. */

(() => {
  const cv = document.getElementById('bk-canvas');
  if (!cv) return;
  const $ = id => document.getElementById(id);
  const again = $('bk-again'), status = $('bk-status'), you = $('bk-you');
  const TRIALS = +cv.closest('.bk').dataset.trials || 16;
  // A phone or tablet has no mouse to point with and no keys: it gets the tap words and the clip.
  const TOUCH = (typeof HOME !== 'undefined' && HOME.projects.find(p => p.kind === 'bakeoff')?.play?.touch) || null;
  const onTouch = TOUCH && matchMedia('(hover: none) and (pointer: coarse)').matches;
  const g = cv.getContext('2d');

  /* The sketch's numbers: a 700 x 700 window, 40px boxes 90px apart starting at 200.
     The page shows only the part around the grid and the instructions above it:
     x from 140 to 570, y from 60 to 570. */
  const SIZE = 40, STEP = 90, MARGIN = 200, X0 = 140, Y0 = 60, W = 430, H = 510;
  const box = i => [(i % 4) * STEP + MARGIN, Math.floor(i / 4) * STEP + MARGIN];
  const nearest = (x, y) => {
    let best = 0, bd = Infinity;
    for (let i = 0; i < 16; i++) {
      const [bx, by] = box(i), d = Math.hypot(x - bx - SIZE / 2, y - by - SIZE / 2);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  };
  const inside = (i, x, y) => { const [bx, by] = box(i); return x >= bx && x <= bx + SIZE && y >= by && y <= by + SIZE; };

  /* ---------- the run ---------- */
  let order, at, hits, misses, t0, t1, ptr = null, over = false;
  const reset = () => {
    order = [...Array(16).keys()];
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    order = order.concat(order).slice(0, TRIALS); // each box once for 16; repeats past that
    at = 0; hits = 0; misses = 0; t0 = 0; t1 = 0;
    if (!over) ptr = null; // a finger's last tap doesn't carry into a new run
    tell(`${TRIALS} clicks. The clock starts at your first one.`);
    draw();
  };
  const tell = s => { status.textContent = s; };

  const press = () => { // the sketch's testTargetHit, with nearest-box clicking on
    if (at >= TRIALS || !ptr) return;
    const now = performance.now();
    if (at === 0) t0 = now;
    if (at === TRIALS - 1) t1 = now;
    if (nearest(...ptr) === order[at]) hits++; else misses++;
    at++;
    if (at < TRIALS) { if (at === 1) tell(`Click 2 of ${TRIALS}.`); draw(); return; }
    finish();
  };
  const finish = () => {
    const n = hits + misses, sec = (t1 - t0) / 1000 / n, acc = hits * 100 / n;
    const penalty = Math.min(Math.max((95 - acc) * 0.2, 0), 100); // the class's penalty for accuracy under 95%
    const score = sec + penalty;
    you.cells[1].textContent = score.toFixed(3);
    tell(`Done: ${score.toFixed(3)} seconds per click, ${hits} of ${n} hit.` + (penalty ? ` That includes the class's penalty of ${penalty.toFixed(2)} seconds for hitting under 95%.` : ''));
    draw();
  };

  /* ---------- drawing ---------- */
  let k = 1;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth;
    if (!w) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr * H / W);
    k = cv.width / W;
    draw();
  };
  function draw() {
    g.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k);
    g.fillStyle = '#000';
    g.fillRect(X0, Y0, W, H);
    g.font = '16px Arial, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#fff';
    if (at >= TRIALS) {
      const n = hits + misses;
      g.fillText('Finished!', 355, 330);
      g.fillText(`Hits: ${hits}   Misses: ${misses}`, 355, 356);
      g.fillText(`Accuracy: ${Math.round(hits * 100 / n)}%`, 355, 382);
      return;
    }
    if (at === 0) { // the instructions we added after testing, shown until the first click
      g.fillText('Goal: Press within the teal square quickly,', 355, 80);
      g.fillText('with as few mistakes as possible', 355, 99);
      g.fillText(onTouch ? TOUCH.board : 'Clicks are registered through key presses', 355, 140);
    }
    g.textAlign = 'left';
    g.fillText(`${at + 1} of ${TRIALS}`, X0 + 12, Y0 + H - 14);
    const target = order[at], next = at < TRIALS - 1 ? order[at + 1] : -1, near = ptr ? nearest(...ptr) : -1;
    for (let i = 0; i < 16; i++) {
      const [x, y] = box(i), hover = ptr && inside(i, ...ptr);
      g.fillStyle = i === target ? '#00ffff' : hover ? '#fff' : '#c8c8c8';
      g.fillRect(x, y, SIZE, SIZE);
      if (i === next) { g.fillStyle = '#ff7800'; g.fillRect(x, y, SIZE, SIZE); }
      if (i === near || hover) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(x, y, SIZE, SIZE); }
    }
    if (ptr) { // the red line from the cursor to the middle of the target
      const [x, y] = box(target);
      g.strokeStyle = 'rgba(255,0,0,.78)'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(...ptr); g.lineTo(x + SIZE / 2, y + SIZE / 2); g.stroke();
    }
  }

  /* ---------- input ---------- */
  let tap = null;
  const where = e => { const r = cv.getBoundingClientRect(); return [X0 + (e.clientX - r.left) / r.width * W, Y0 + (e.clientY - r.top) / r.height * H]; };
  // A mouse points and a key clicks, as in our sketch. A mouse click counts too, since
  // visitors expect it, and a finger or pen taps.
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ptr = where(e); over = true; draw(); });
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') over = false; });
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
      if (e.button !== 0) return;
      e.preventDefault(); // no text selection on fast double clicks
      ptr = where(e); over = true;
      press();
      return;
    }
    tap = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  cv.addEventListener('pointerup', e => { // a tap, not the start of a scroll
    if (!tap || tap.id !== e.pointerId) return;
    const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
    tap = null;
    if (moved > 12) return;
    ptr = where(e);
    press();
  });
  cv.addEventListener('pointercancel', () => { tap = null; });
  addEventListener('keydown', e => {
    if (!over || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Shift') return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (at >= TRIALS) return;
    e.preventDefault(); // so the space bar doesn't scroll the page
    press();
  });

  if (onTouch) {
    you.cells[0].textContent = TOUCH.you;
    const fig = document.querySelector('.bk-clip figure');
    if (fig && !fig.firstChild) { // only phones load the clip
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const v = document.createElement('video');
      Object.assign(v, { src: fig.dataset.src, poster: fig.dataset.poster, muted: true, loop: true, playsInline: true, autoplay: !still, controls: still, preload: still ? 'none' : 'auto' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.setAttribute('aria-label', fig.dataset.alt);
      v.width = 440; v.height = 500;
      fig.append(v);
    }
  }
  again.addEventListener('click', reset);
  new ResizeObserver(size).observe(cv);
  reset();
  size();
})();

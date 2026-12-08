/* home.js: the living room, the neighborhood and the barbershop demo. */

/* ---------- the neighborhood ---------- */
(() => {
  const drawing = document.getElementById('drawing');
  if (!drawing || !window.TOWN) return;
  drawing.innerHTML = window.TOWN;
  // The signs are the real links. The buildings under them do the same thing for a mouse.
  drawing.setAttribute('aria-hidden', 'true');
  const all = k => document.querySelectorAll(`[data-b="${k}"]`);
  drawing.querySelectorAll('a.b').forEach(a => {
    const sign = document.querySelector(`.lb[data-b="${a.dataset.b}"]`);
    a.setAttribute('tabindex', '-1');
    a.removeAttribute('aria-label');
    if (sign) a.setAttribute('href', sign.getAttribute('href'));
    else a.removeAttribute('href');
  });
  document.querySelectorAll('[data-b]').forEach(a => {
    for (const [on, v] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]])
      a.addEventListener(on, () => all(a.dataset.b).forEach(e => e.classList.toggle('hot', v)));
  });
  const pan = document.querySelector('.pan');
  if (pan.scrollWidth > pan.clientWidth) pan.scrollLeft = pan.scrollWidth * .42; // phones: start in the middle
})();

/* ---------- the trolley in the room: pulls in, leaves when you scroll ---------- */
(() => {
  const trolley = document.querySelector('.room .tr');
  if (!trolley) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, STOP = .36;
  let x = still ? STOP : -.3, t0 = performance.now(), waiting = 0;
  const draw = t => {
    waiting = 0;
    const W = innerWidth;
    let px;
    if (W < 901) px = still ? W * .2 : -170 + (1 - trolley.getBoundingClientRect().top / innerHeight) * (W + 300);
    else {
      if (x < STOP) {
        const k = (t - t0 - 500) / 1700;
        x = k <= 0 ? -.3 : k >= 1 ? STOP : -.3 + (STOP + .3) * (1 - Math.pow(1 - k, 3));
        ask();
      }
      px = x * W + (still ? 0 : scrollY * 1.25);
    }
    trolley.style.transform = `translateX(${px.toFixed(1)}px)`;
  };
  const ask = () => { waiting ||= requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  ask();

  // a bell, only when it's clicked
  let audio;
  trolley.addEventListener('click', () => {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      for (const d of [0, .16]) [1480, 2220, 3700].forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + d;
        o.frequency.value = f;
        g.gain.setValueAtTime(.09 / (i + 1), at);
        g.gain.exponentialRampToValueAtTime(.0001, at + .55);
        o.connect(g).connect(audio.destination);
        o.start(at); o.stop(at + .6);
      });
    } catch (_) { /* no sound, no problem */ }
  });

  // fish food
  const tank = document.querySelector('.tank'), feed = tank?.querySelector('.feed');
  tank?.addEventListener('click', () => {
    for (let i = 0; i < 9; i++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', 40 + Math.random() * 140);
      c.setAttribute('cy', 26);
      c.setAttribute('r', 2.6);
      c.setAttribute('fill', '#8e2f3c');
      feed.append(c);
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${50 + Math.random() * 30}px)`, opacity: 0 }], { duration: 1800 + Math.random() * 900, easing: 'ease-in' }).onfinish = () => c.remove();
    }
  });
})();

/* ---------- LivePGH: neighborhood names on hover ---------- */
(() => {
  const map = document.getElementById('hoods'), tag = document.getElementById('hoodtag');
  if (!map || typeof PGH_MAP === 'undefined') return;
  map.innerHTML = PGH_MAP.hoods.map(h => `<path d="${h.d}" data-n="${h.n}"/>`).join('');
  map.addEventListener('pointermove', e => {
    const n = e.target.dataset?.n, r = map.getBoundingClientRect();
    tag.hidden = !n;
    if (!n) return;
    tag.textContent = n;
    tag.style.left = e.clientX - r.left + 'px';
    tag.style.top = e.clientY - r.top + 'px';
  });
  map.addEventListener('pointerleave', () => { tag.hidden = true; });
})();

/* ---------- Zab Hair Studio: edit the file, the page changes ---------- */
(() => {
  const $ = id => document.getElementById(id);
  if (!$('z-e')) return;
  const LABELS = ['Years Cutting', 'Clients So Far', 'Chair. Always Roman.'];
  const show = () => {
    const eyebrow = $('z-e').value.trim(), headline = $('z-h').value.trim();
    $('p-e').textContent = eyebrow;
    $('p-e').hidden = !eyebrow;
    $('p-h').textContent = headline.replace('. ', '.\n');
    $('p-h').hidden = !headline;
    $('p-s').replaceChildren(...LABELS.flatMap((label, i) => {
      const num = $('z-n' + (i + 1)).value.trim();
      if (!num) return [];
      const d = document.createElement('div'), b = document.createElement('b');
      b.textContent = num;
      d.append(b, label);
      return [d];
    }));
    $('p-s').hidden = !$('p-s').children.length;
  };
  document.querySelectorAll('.file input').forEach(i => i.addEventListener('input', show));
  show();
})();

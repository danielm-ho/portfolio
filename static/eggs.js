/* eggs.js: the things in the house that do something when you click them. */

(() => {
  if (!window.Neighbor) return;
  const { found, bell, sound, still } = window.Neighbor;
  const $ = s => document.querySelector(s);
  const room = $('.room');
  if (!room) return;
  const on = (el, fn) => el?.addEventListener('click', fn);
  const svg = (tag, attrs) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  /* the trolleys */
  on($('.room .tr'), () => { bell(); found('bell'); });
  document.querySelectorAll('.street svg').forEach(s => {
    s.style.pointerEvents = 'auto';
    s.style.cursor = 'pointer';
    on(s, () => { bell(); found('bell'); });
  });

  /* home from work: the jacket comes off and a sweater goes on */
  const card = $('button.card'), KNIT = ['#ff424e', '#184cd6', '#ffd41e', '#ff8a1c'];
  let k = 0;
  on(card, () => {
    if (card.classList.toggle('swap')) k = (k + 1) % KNIT.length;
    else card.style.setProperty('--knit', KNIT[k]);
    found('sweater');
  });
  const shoes = $('button.shoes');
  on(shoes, () => { shoes.classList.toggle('swap'); found('shoes'); });

  /* the guitar: plucked strings (Karplus and Strong, 1983), four chords */
  const CHORDS = [[98, 123.5, 146.8, 196, 246.9, 392], [73.4, 110, 146.8, 220, 293.7, 370], [82.4, 123.5, 164.8, 196, 246.9, 329.6], [65.4, 130.8, 164.8, 196, 261.6, 329.6]]; // G D Em C
  const strings = {};
  const pluck = (a, f) => {
    if (strings[f]) return strings[f];
    const rate = a.sampleRate, len = Math.floor(rate * 2), b = a.createBuffer(1, len, rate), d = b.getChannelData(0), p = Math.round(rate / f);
    for (let i = 0; i < len; i++) d[i] = i < p ? Math.random() * 2 - 1 : .4985 * (d[i - p] + d[i - p - 1 < 0 ? i - p : i - p - 1]);
    return (strings[f] = b);
  };
  let chord = 0;
  const strum = (x, y) => {
    const notes = CHORDS[chord++ % 4];
    sound(a => {
      const out = a.createGain(), soft = a.createBiquadFilter();
      soft.type = 'lowpass';
      soft.frequency.value = 2600;
      out.gain.value = .13;
      soft.connect(out).connect(a.destination);
      notes.forEach((f, i) => {
        const s = a.createBufferSource();
        s.buffer = pluck(a, f);
        s.connect(soft);
        s.start(a.currentTime + .02 + i * .032);
      });
    });
    found('guitar');
    if (still) return;
    for (let i = 0; i < 4; i++) {
      const s = svg('svg', { viewBox: '0 0 30 40', class: 'note' });
      const c = ['#ff424e', '#fff', '#ffd41e', '#184cd6'][(i + chord) % 4];
      s.innerHTML = `<path d="M11 30V6l14-4v22" fill="none" stroke="#16134a" stroke-width="3.500"/><g fill="${c}" stroke="#16134a" stroke-width="2.500"><ellipse cx="7" cy="31" rx="6" ry="5"/><ellipse cx="21" cy="25" rx="6" ry="5"/></g>`;
      s.style.left = x - 15 + 'px';
      s.style.top = y - 20 + 'px';
      document.body.append(s);
      const dx = (i - 1.5) * 52 + Math.random() * 20;
      s.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${dx * .7}px,-90px) rotate(${dx / 8}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,-190px) rotate(${dx / 4}deg)`, opacity: 0 }], { duration: 1500 + i * 130, easing: 'ease-out' }).onfinish = () => s.remove();
    }
  };
  const guitar = $('button.gtr');
  on(guitar, () => {
    const r = guitar.getBoundingClientRect();
    guitar.classList.remove('strum');
    void guitar.offsetWidth;
    guitar.classList.add('strum');
    strum(r.left + r.width / 2, r.top + r.height * .6);
  });

  /* the football */
  const ball = $('button.ball');
  const pass = (x, y, w) => {
    found('ball');
    if (still) return;
    const b = document.createElement('div'), dir = x > innerWidth / 2 ? -1 : 1, far = dir > 0 ? innerWidth - x + 160 : x + 160, up = Math.min(y - 40, innerHeight * .5);
    b.className = 'ballfly';
    b.style.width = w + 'px';
    b.innerHTML = ball.innerHTML;
    document.body.append(b);
    const path = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, px = x - w / 2 + dir * far * t, py = y - w / 3 - up * 4 * t * (1 - t) * .9, tilt = -Math.atan2(up * 3.6 * (1 - 2 * t), far) * 57.3;
      path.push({ transform: `translate(${px}px,${py}px) scaleX(${dir}) rotate(${tilt}deg) scaleY(${i % 2 ? 1 : .86})` });
    }
    b.animate(path, { duration: 1500, easing: 'linear' }).onfinish = () => b.remove();
  };
  on(ball, () => {
    const r = ball.getBoundingClientRect();
    pass(r.left + r.width / 2, r.top + r.height / 2, r.width);
    if (!still) ball.animate([{ opacity: 0 }, { opacity: 0, offset: .97 }, { opacity: 1 }], { duration: 2000 });
  });

  /* his photos do the same things */
  document.querySelectorAll('[data-egg]').forEach(im => on(im, e => (im.dataset.egg === 'ball' ? pass(e.clientX, e.clientY, 110) : strum(e.clientX, e.clientY))));

  /* the traffic light: a green sends the trolley around the block */
  const light = $('button.light'), car = $('.room .tr svg');
  let busy = false;
  on(light, () => {
    if (busy) return;
    busy = true;
    light.classList.add('signal', 'stop');
    setTimeout(() => {
      light.classList.replace('stop', 'go');
      found('signal');
      bell();
      const W = innerWidth * 1.1, done = () => { light.classList.remove('signal', 'go'); busy = false; };
      if (still) return setTimeout(done, 1500);
      car.animate([{ transform: 'none', easing: 'ease-in' }, { transform: `translateX(${W}px)`, offset: .48 }, { transform: `translateX(-${W}px)`, offset: .4801, easing: 'ease-out' }, { transform: 'none' }], { duration: 3200 }).onfinish = done;
    }, 650);
  });

  /* the light switch, and night outside the window */
  const lamp = $('.switch'), win = $('.win'), hour = new Date().getHours(), evening = hour >= 19 || hour < 6;
  win.classList.toggle('night', evening);
  on(lamp, () => {
    const dark = room.classList.toggle('dark');
    lamp.setAttribute('aria-pressed', !dark);
    win.classList.toggle('night', dark || evening);
    found('lamp');
  });

  /* the portrait */
  on($('.poke'), () => { window.shakeDots?.(); found('dots'); });

  /* the fish, who will keep eating */
  const tank = $('.tank'), feed = tank?.querySelector('.feed'), big = tank?.querySelector('.fish path');
  let meals = 0;
  on(tank, () => {
    found('fish');
    meals++;
    const size = Math.min(1.9, 1 + meals * .09), at = big.dataset.at || (big.dataset.at = big.getAttribute('transform'));
    big.setAttribute('transform', `${at} scale(${size})`);
    tank.querySelector('.fish circle').setAttribute('r', 2.2 * size);
    if (still) return;
    for (let i = 0; i < 9; i++) {
      const c = svg('circle', { cx: 40 + Math.random() * 140, cy: 26, r: 2.6, fill: '#8e2f3c' });
      feed.append(c);
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${50 + Math.random() * 30}px)`, opacity: 0 }], { duration: 1800 + Math.random() * 900, easing: 'ease-in' }).onfinish = () => c.remove();
    }
  });

  console.log('%cHi, neighbor.', 'font:700 22px sans-serif;color:#ff424e', '\nThe code for this is at https://github.com/danielm-ho/portfolio');
})();

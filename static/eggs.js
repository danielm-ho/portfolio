/* eggs.js: the things in the house that do something when you click them. */

(() => {
  if (!window.Neighbor) return;
  const { found, bell, sound, night, evening, still } = window.Neighbor;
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

  /* the guitar */
  let play;
  const strum = (x, y) => {
    sound(a => { play ||= window.Guitar(a); play(); });
    found('guitar');
    if (still) return;
    for (let i = 0; i < 4; i++) {
      const s = svg('svg', { viewBox: '0 0 30 40', class: 'note' });
      const c = ['#ff424e', '#fff', '#ffd41e', '#184cd6'][i];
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

  /* the football in the room: out the window, and somebody throws it back */
  const ball = $('button.ball'), win = $('.win');
  const SPIRAL = `<svg viewBox="-34 -24 68 48"><clipPath id="hide"><path d="M-30 0Q-16-19 0-19T30 0Q16 19 0 19T-30 0z"/></clipPath><path d="M-30 0Q-16-19 0-19T30 0Q16 19 0 19T-30 0z" fill="#8e2f3c" stroke="#16134a" stroke-width="4"/><g clip-path="url(#hide)"><g class="laces">${[-44, 0].map(y => `<path transform="translate(0 ${y})" d="M-9 0H9M-6-4v8M0-4v8M6-4v8" stroke="#fff" stroke-width="3"/>`).join('')}</g></g><path d="M-19-11q5 11 0 22M19-11q-5 11 0 22" fill="none" stroke="#fff" stroke-width="4"/></svg>`;
  let gone = false;
  on(ball, () => {
    found('ball');
    if (still || gone) return;
    gone = true;
    const b = ball.getBoundingClientRect(), w = win.getBoundingClientRect(), f = document.createElement('div'), path = [];
    const x0 = b.left + b.width / 2, y0 = b.top + b.height / 2, x1 = w.left + w.width * .5, y1 = w.top + w.height * .36, up = innerHeight * .34;
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - up * 4 * t * (1 - t) * .5;
      const nose = Math.atan2(y1 - y0 - up * 2 * (1 - 2 * t), x1 - x0) * 57.3;
      path.push({ transform: `translate(${x - b.width / 2}px,${y - b.height / 2}px) rotate(${nose}deg) scale(${1 - .72 * t})`, opacity: i > 28 ? 0 : 1 });
    }
    f.className = 'ballfly';
    f.style.width = b.width + 'px';
    f.innerHTML = SPIRAL;
    document.body.append(f);
    f.querySelector('.laces').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(44px)' }], { duration: 230, iterations: 9 });
    f.animate(path, { duration: 1150, easing: 'cubic-bezier(.2,.5,.6,1)' }).onfinish = () => f.remove();
    const back = b.left + b.width + 40;
    ball.animate([{ opacity: 0, transform: `translateX(-${back}px)` }, { opacity: 0, transform: `translateX(-${back}px) rotate(0deg)`, offset: .52 }, { opacity: 1, transform: `translateX(-${back}px) rotate(0deg)`, offset: .521, easing: 'cubic-bezier(.2,.6,.4,1)' }, { opacity: 1, transform: 'translateX(0) rotate(720deg)' }], { duration: 4200 }).onfinish = () => { gone = false; };
  });

  /* flag football: he runs it all the way around and scores */
  const trip = $('.trip'), [yell, runner] = document.querySelectorAll('[data-egg="run"]');
  // where a photo is actually drawn inside its box, measured from the panels' corner
  const drawn = (im, right) => {
    const r = im.getBoundingClientRect(), o = trip.getBoundingClientRect(), k = Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    return { x: (right ? r.right - w : r.left) - o.left, y: r.bottom - h - o.top, w, h };
  };
  const puff = (x, y) => {
    const p = document.createElement('i');
    p.className = 'puff';
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    trip.append(p);
    p.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: 'translate(-26px,-12px) scale(1.5)', opacity: 0 }], { duration: 520, easing: 'ease-out' }).onfinish = () => p.remove();
  };
  const cheer = () => {
    yell.animate([0, -1, 1, -1, 1, -1, 1, 0].map((d, i) => ({ transform: `translateX(${d * 5}px) rotate(${d}deg) scale(${i && i < 7 ? 1.05 : 1})` })), { duration: 760 });
    const q = drawn(yell), k = q.w / 658, s = svg('svg', { class: 'shout', viewBox: '-150 -150 300 300' });
    s.innerHTML = [-62, -38, -14, 10, 34, 58].map((a, i) => `<path d="M-62 0l-${i % 2 ? 86 : 58}-11v22z" transform="rotate(${a})" fill="${i % 2 ? '#ffd41e' : '#fff'}" stroke="#16134a" stroke-width="4" stroke-linejoin="round"/>`).join('');
    s.style.cssText = `width:${520 * k}px;left:${q.x + 104 * k - 260 * k}px;top:${q.y + 228 * k - 260 * k}px`;
    trip.append(s);
    s.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { transform: 'scale(.92)', opacity: 1, offset: .4 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 1300 }).onfinish = () => s.remove();
  };
  let running = false;
  const run = () => {
    found('run');
    if (still || running || !runner?.naturalWidth) return;
    running = true;
    const q = drawn(runner, true), W = trip.clientWidth, out = document.createElement('div'), man = document.createElement('div');
    out.className = 'runner';
    out.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`;
    man.style.backgroundImage = `url("${runner.currentSrc}")`;
    out.append(man);
    trip.append(out);
    runner.style.visibility = 'hidden';
    const steps = man.animate([{ transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-7%) rotate(2deg)' }, { transform: 'translateY(0) rotate(-3deg)' }], { duration: 300, iterations: Infinity, easing: 'ease-in-out' });
    const dust = setInterval(() => { const r = man.getBoundingClientRect(), o = trip.getBoundingClientRect(); puff(r.left - o.left + r.width * .3, r.bottom - o.top - 16); }, 150);
    const away = W - q.x + 30, start = -(q.x + q.w + 30), time = 900 + W * 1.25;
    out.animate([{ transform: 'none' }, { transform: `translateX(${away}px)` }], { duration: 520, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).onfinish = () => {
      out.animate([{ transform: `translateX(${start}px)` }, { transform: 'none' }], { duration: time, easing: 'cubic-bezier(.3,.3,.45,1)', fill: 'forwards' }).onfinish = () => {
        clearInterval(dust);
        steps.cancel();
        out.remove();
        runner.style.visibility = '';
        running = false;
        cheer();
      };
    };
  };
  document.querySelectorAll('[data-egg]').forEach(im => on(im, e => {
    if (im.dataset.egg === 'run') return run();
    strum(e.clientX, e.clientY);
    if (!still) im.animate([{ transform: 'none' }, { transform: 'rotate(-1.4deg)' }, { transform: 'rotate(1.2deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  }));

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

  /* the light switch: lights out in here, night out there */
  const lamp = $('.switch');
  on(lamp, () => {
    const dark = room.classList.toggle('dark');
    lamp.setAttribute('aria-pressed', !dark);
    night(dark || evening);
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

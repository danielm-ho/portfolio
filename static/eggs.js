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

  /* flag football: a cloud of dust, and a celebration */
  const trip = $('.trip'), [yell, runner] = document.querySelectorAll('[data-egg="run"]');
  // where a photo is actually drawn inside its box, measured from the panels' corner
  const drawn = (im, right) => {
    const r = im.getBoundingClientRect(), o = trip.getBoundingClientRect(), k = Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    return { x: (right ? r.right - w : r.left) - o.left, y: r.bottom - h - o.top, w, h };
  };
  const dust = () => {
    if (!runner?.naturalWidth) return;
    const q = drawn(runner, true), x = q.x + q.w * .68, y = q.y + q.h * .955;
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i'), size = q.w * (.1 + Math.random() * .17), away = q.w * (.15 + Math.random() * .95) * (i % 4 ? -1 : .4), up = q.h * Math.random() * .2;
      p.className = 'puff';
      p.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
      trip.append(p);
      p.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: `translate(${away * .6}px,${-up * .5}px) scale(1)`, opacity: .95, offset: .25 }, { transform: `translate(${away}px,${-up}px) scale(1.5)`, opacity: 0 }], { duration: 800 + Math.random() * 600, delay: i * 14, easing: 'ease-out', fill: 'backwards' }).onfinish = () => p.remove();
    }
  };
  const cheer = () => {
    yell.animate([0, -1, 1, -1, 1, -1, 1, 0].map((d, i) => ({ transform: `translateX(${d * 5}px) rotate(${d}deg) scale(${i && i < 7 ? 1.05 : 1})` })), { duration: 760 });
    const q = drawn(yell), k = q.w / 658, s = svg('svg', { class: 'shout', viewBox: '-150 -150 300 300' });
    s.innerHTML = [-62, -38, -14, 10, 34, 58].map((a, i) => `<path d="M-62 0l-${i % 2 ? 86 : 58}-11v22z" transform="rotate(${a})" fill="${i % 2 ? '#ffd41e' : '#fff'}" stroke="#16134a" stroke-width="4" stroke-linejoin="round"/>`).join('');
    s.style.cssText = `width:${520 * k}px;left:${q.x + 104 * k - 260 * k}px;top:${q.y + 228 * k - 260 * k}px`;
    trip.append(s);
    s.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { transform: 'scale(.92)', opacity: 1, offset: .4 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 1300 }).onfinish = () => s.remove();
  };
  const score = () => {
    found('run');
    if (still || $('.shout')) return;
    dust();
    cheer();
  };
  document.querySelectorAll('[data-egg]').forEach(im => on(im, e => {
    if (im.dataset.egg === 'run') return score();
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
  let flips = 0, flipped = 0;
  on(lamp, () => {
    if (fire.burning()) return; // it's broken
    const t = performance.now();
    flips = t - flipped < 900 ? flips + 1 : 1;
    flipped = t;
    if (flips >= 8) { flips = 0; return fire.start(); }
    if (flips >= 4) fire.spark();
    const dark = room.classList.toggle('dark');
    lamp.setAttribute('aria-pressed', !dark);
    night(dark || evening);
    found('lamp');
  });

  /* flip it too many times and it starts a fire */
  const fire = (() => {
    const FLAME = `<svg viewBox="0 0 100 132" aria-hidden="true"><path d="M50 3C58 30 92 48 88 88c-2 26-18 41-38 41S12 114 12 88c0-24 18-32 18-54 10 8 14 16 14 24C52 44 54 24 50 3z" fill="#ff424e" stroke="#16134a" stroke-width="5" stroke-linejoin="round"/><path d="M52 46c6 18 24 28 22 50-2 18-12 27-24 27-14 0-24-11-23-27 1-14 11-20 11-32 6 6 8 10 9 16 5-10 7-22 5-34z" fill="#ff8a1c"/><path d="M51 82c4 10 12 14 11 25-1 9-6 14-12 14s-13-5-12-14c0-8 6-12 6-18 3 3 4 5 4 8 2-5 4-10 3-15z" fill="#ffd41e"/></svg>`;
    const W = HOME.eggs.fire;
    let flames = [], timers = [], lit = false, said;

    const noise = (a, at, long, pitch, loud) => {
      const b = a.createBuffer(1, Math.ceil(a.sampleRate * long), a.sampleRate), d = b.getChannelData(0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      f.type = 'bandpass';
      f.frequency.value = pitch;
      g.gain.value = loud;
      s.buffer = b;
      s.connect(f).connect(g).connect(a.destination);
      s.start(at);
    };
    const crackle = () => sound(a => { for (let i = 0; i < 4; i++) noise(a, a.currentTime + Math.random() * .5, .015 + Math.random() * .03, 900 + Math.random() * 2600, .12); });
    const hiss = () => sound(a => noise(a, a.currentTime, .5, 4200, .16));

    const say = text => {
      said ||= document.createElement('p');
      said.className = 'alarm';
      said.setAttribute('role', 'status');
      room.append(said);
      said.textContent = text;
    };
    // a dot that flies off and fades: sparks, smoke and steam
    const dot = (x, y, dx, dy, size, color, ms) => {
      const i = document.createElement('i');
      i.className = 'ember';
      i.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;background:${color}`;
      room.append(i);
      i.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${size > 12 ? 2 : .5})`, opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = () => i.remove();
    };
    const box = el => {
      const r = el?.getBoundingClientRect(), o = room.getBoundingClientRect();
      return r?.width ? { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height } : null;
    };
    const spark = () => {
      if (still) return;
      const b = box(lamp);
      sound(a => noise(a, a.currentTime, .06, 5200, .1));
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * 6.28, d = 30 + Math.random() * 60;
        dot(b.x + b.w / 2, b.y + b.h / 2, Math.cos(a) * d, Math.sin(a) * d, 4 + Math.random() * 6, i % 2 ? '#fff' : '#ff8a1c', 420);
      }
    };

    // where it catches, in order: the switch, the picture frame, along the train shelf, then the curtains
    const places = () => {
      const s = box(lamp), f = box($('.hang .fr')), w = box(win), low = box($('.low')), big = room.clientWidth > 900, size = big ? 1 : .72, shelf = low.y + 6, R = room.clientWidth;
      const on = x => [R * x, shelf, 76 + Math.random() * 18];
      return [
        [s.x + s.w / 2, s.y + s.h * .62, 92 * size], [f.x + f.w * .1, f.y + f.h + 4, 124 * size], on(big ? .36 : .3), [f.x + f.w * .9, f.y + f.h + 4, 138 * size], on(big ? .29 : .62),
        ...(w ? [[w.x + w.w * .08, w.y + w.h * .62, 150]] : []), on(big ? .19 : .1), on(big ? .62 : .85), [f.x + f.w * .78, f.y + 10, 104 * size], on(big ? .09 : .47),
        ...(w ? [[w.x + w.w * .95, w.y + w.h * .66, 160], on(.965)] : [])
      ];
    };
    const ignite = ([x, y, size]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'flame';
      b.setAttribute('aria-label', 'Put out this fire');
      b.style.cssText = `left:${x - size / 2}px;top:${y - size * 1.32}px;width:${size}px;--d:${-Math.random().toFixed(2)}s`;
      b.innerHTML = FLAME;
      b.onclick = () => quench(b);
      room.append(b);
      flames.push(b);
      if (!still) b.animate([{ scale: 0 }, { scale: 1.15 }, { scale: 1 }], { duration: 420 });
    };
    const quench = b => {
      if (!flames.includes(b)) return;
      flames = flames.filter(f => f !== b);
      hiss();
      const r = box(b);
      if (still) b.remove();
      else {
        b.disabled = true;
        b.animate([{ scale: 1, opacity: 1 }, { scale: .1, opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => b.remove();
        for (let i = 0; i < 7; i++) dot(r.x + r.w / 2, r.y + r.h * .7, (Math.random() - .5) * 90, -60 - Math.random() * 90, 16 + Math.random() * 18, '#ffffffcc', 800 + Math.random() * 400);
      }
      if (!flames.length) end();
    };
    const start = () => {
      if (lit) return;
      lit = true;
      spark();
      lamp.classList.add('burnt');
      room.classList.add('dark', 'ablaze');
      lamp.setAttribute('aria-pressed', 'false');
      night(true);
      say(win.offsetWidth ? W.help : W.touch);
      const spots = places();
      ignite(spots[0]);
      spots.slice(1).forEach((p, i) => timers.push(setTimeout(() => ignite(p), 700 + i * 620)));
      timers.push(setInterval(crackle, 520), setTimeout(douse, 22000)); // if nobody helps, the sprinklers do
      if (!still) timers.push(setInterval(() => {
        const r = box(flames[Math.floor(Math.random() * flames.length)]);
        if (r) dot(r.x + r.w / 2, r.y, (Math.random() - .3) * 60, -120 - Math.random() * 80, 14 + Math.random() * 14, '#6b6a94aa', 1500);
      }, 240));
      found('fire');
    };
    const end = () => {
      if (!lit) return;
      lit = false;
      timers.forEach(t => { clearTimeout(t); clearInterval(t); });
      timers = [];
      setTimeout(() => {
        room.classList.remove('dark', 'ablaze');
        lamp.setAttribute('aria-pressed', 'true');
        night(evening);
        say(W.out);
        setTimeout(() => !lit && said.remove(), 3500);
      }, still ? 0 : 500);
    };
    // everything at once: the fish tank, or the sprinklers
    const douse = () => {
      timers.forEach(t => { clearTimeout(t); clearInterval(t); });
      timers = [];
      if (!still) for (let i = 0; i < 150; i++) {
        const d = document.createElement('i'), size = 6 + Math.random() * 12, H = room.clientHeight;
        d.className = 'ember';
        d.style.cssText = `left:${Math.random() * 100}%;top:-20px;width:${size}px;height:${size}px;background:${['#8fb0f2', '#dfe8fd', '#5b86ee'][i % 3]}`;
        room.append(d);
        d.animate([{ transform: 'none' }, { transform: `translateY(${H + 40}px)` }], { duration: 750 + Math.random() * 350, delay: Math.random() * 1100, easing: 'ease-in', fill: 'both' }).onfinish = () => d.remove();
      }
      [...flames].forEach((b, i) => setTimeout(() => quench(b), still ? 0 : 500 + i * 90));
    };
    return { start, spark, douse, burning: () => lit };
  })();

  /* the portrait */
  on($('.poke'), () => { window.shakeDots?.(); found('dots'); });

  /* the fish, who will keep eating */
  const tank = $('.tank'), feed = tank?.querySelector('.feed'), big = tank?.querySelector('.fish path');
  let meals = 0;
  on(tank, () => {
    if (fire.burning()) return fire.douse();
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

/* line.js: runs on every page. The trolley line along the bottom, the map,
   and the list of Easter eggs people have found. The words are in content.js. */

(() => {
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = $('[data-page]')?.dataset.page || '';
  const home = page === 'home', base = home ? '' : './';
  const L = HOME.line, E = HOME.eggs;

  /* ---------- day and night ---------- */
  const root = document.documentElement, hour = new Date().getHours(), evening = hour >= 19 || hour < 6;
  const night = on => root.classList.toggle('night', on);
  night(evening); // it gets dark when it gets dark where you are
  addEventListener('click', e => {
    if (!e.target.closest?.('.sun')) return;
    night(!root.classList.contains('night'));
    found('lamp');
  });

  /* ---------- the stops ---------- */
  const project = p => [p.id, p.stop || p.title];
  const named = id => [id, L.names[id]];
  const STOPS = [named('top'), named('town'), ...HOME.projects.map(project), named('why'), named('experience'), named('music'), named('contact')];
  const n = STOPS.length;
  // a case study belongs to whichever homepage project links to it
  const parked = home ? 0 : Math.max(0, STOPS.findIndex(([id]) => id === (PROJECTS[page]?.stop || HOME.projects.find(p => JSON.stringify(p).includes(`projects/${page}/`))?.id)));
  let here = parked;

  // the trolley, with the name of the stop on its side
  const CAR = `<svg viewBox="0 0 136 50"><path d="M36 1h64v9H36z" fill="#184cd6"/><path d="M42 4h52v3H42z" fill="#ffd41e"/><path d="M3 17l9-9h112l9 9z" fill="#184cd6"/><rect x="5" y="16" width="126" height="25" rx="3" fill="#ff424e"/><path d="M10 19h116v18H10z" fill="#fff"/><path d="M9 40h118v5H9z" fill="#16134a"/><g fill="#16134a"><circle cx="28" cy="43" r="7"/><circle cx="48" cy="43" r="7"/><circle cx="88" cy="43" r="7"/><circle cx="108" cy="43" r="7"/></g><g fill="#ffd41e"><circle cx="28" cy="43" r="2.600"/><circle cx="48" cy="43" r="2.600"/><circle cx="88" cy="43" r="2.600"/><circle cx="108" cy="43" r="2.600"/><circle cx="131" cy="34" r="3.500"/></g></svg>`;
  const line = document.createElement('nav');
  line.id = 'line';
  line.setAttribute('aria-label', 'Trolley line');
  line.innerHTML = `
    <button type="button" aria-haspopup="dialog"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round" aria-hidden="true"><path d="M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15M16 6v15"/></svg>${L.map}</button>
    <a href="${base}#top" aria-label="${L.names.top}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L1 12h3v10h6v-7h4v7h6V12h3z" fill="currentColor"/></svg></a>
    <div class="track"><ol>${STOPS.map(([id, name]) => `<li><a href="${base}#${id}">${name}</a></li>`).join('')}</ol><div class="car" aria-hidden="true">${CAR}<span></span></div></div>`;
  document.body.append(line);
  document.body.classList.add('has-line');
  const track = line.querySelector('.track'), car = line.querySelector('.car'), now = car.querySelector('span'), links = [...track.querySelectorAll('a')];

  /* ---------- where the trolley is ---------- */
  const sections = home ? STOPS.map(([id]) => document.getElementById(id)) : [];
  const HALF = 68, short = () => line.classList.contains('short');
  let width = 0, tops = [], last = 0, waiting = 0, dragging = false;
  const measure = () => {
    width = track.clientWidth;
    line.classList.toggle('short', innerWidth < 760 || (innerWidth - 110) / n < Math.max(80, 6.4 * Math.max(...STOPS.map(s => s[1].length))));
    width = track.clientWidth;
    tops = sections.map(e => (e ? e.getBoundingClientRect().top + scrollY : 0));
  };
  const place = at => { // at: 2.5 is halfway between stops 2 and 3
    if (at !== last) car.classList.toggle('back', at < last);
    last = at;
    car.style.transform = `translateX(${(short() ? HALF + at / (n - 1) * (width - 2 * HALF) : (at + .5) / n * width).toFixed(1)}px)`;
    const i = dragging ? Math.round(at) : here;
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    now.textContent = STOPS[i][1];
  };
  // Waits at a stop for about half a screen, then rolls toward the next one.
  const position = () => {
    const H = innerHeight, eye = scrollY + H * .4, end = document.documentElement.scrollHeight - H;
    let i = 0;
    while (i < n - 1 && tops[i + 1] <= eye) i++;
    here = scrollY >= end - 4 ? n - 1 : i;
    if (here === n - 1) return n - 1;
    const wait = Math.min(H * .45, (tops[i + 1] - tops[i]) * .5);
    return i + Math.max(0, eye - tops[i] - wait) / (tops[i + 1] - tops[i] - wait);
  };
  const draw = () => {
    waiting = 0;
    if (!home) { line.classList.add('on'); measure(); return place(parked); }
    if (innerHeight !== draw.H || document.documentElement.scrollHeight !== draw.h) { draw.H = innerHeight; draw.h = document.documentElement.scrollHeight; measure(); }
    line.classList.toggle('on', sections[0].getBoundingClientRect().bottom < innerHeight * .55);
    const at = position();
    if (!dragging) place(at);
  };
  const ask = () => { waiting ||= requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { draw.H = 0; ask(); });
  addEventListener('load', () => { draw.H = 0; ask(); });
  document.fonts?.ready.then(() => { draw.H = 0; ask(); });
  ask();

  /* ---------- drag the trolley to ride it ---------- */
  const spot = x => {
    const px = x - track.getBoundingClientRect().left;
    return Math.min(n - 1, Math.max(0, short() ? (px - HALF) / (width - 2 * HALF) * (n - 1) : px / width * n - .5));
  };
  const ride = at => {
    const i = Math.min(n - 2, Math.floor(at));
    scrollTo({ top: tops[i] + (tops[i + 1] - tops[i]) * (at - i), behavior: 'instant' });
    place(at);
  };
  let from = 0, moved = false;
  track.addEventListener('pointerdown', e => {
    const onCar = car.contains(e.target);
    if (e.button || (!onCar && !short())) return; // elsewhere, the names are links
    e.preventDefault();
    from = e.clientX; moved = false; dragging = onCar ? 'car' : 'track';
    track.setPointerCapture(e.pointerId);
    measure();
  });
  track.addEventListener('pointermove', e => {
    if (!dragging) return;
    if (Math.abs(e.clientX - from) > 5) moved = true;
    if (moved && home) ride(spot(e.clientX));
  });
  const drop = e => {
    if (!dragging) return;
    const was = dragging;
    dragging = false;
    if (e.type === 'pointercancel') return ask();
    if (moved && !home) location.href = `${base}#${STOPS[Math.round(spot(e.clientX))][0]}`;
    else if (!moved && was === 'car') { bell(); found('bell'); }
    else if (!moved) links[Math.round(spot(e.clientX))].click();
    ask();
  };
  track.addEventListener('pointerup', drop);
  track.addEventListener('pointercancel', drop);

  /* ---------- sounds, made from scratch and only after a click ---------- */
  let audio;
  const sound = play => {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      play(audio);
    } catch (_) { /* no sound, no problem */ }
  };
  const bell = () => sound(a => {
    for (const d of [0, .16]) [1480, 2220, 3700].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + d;
      o.frequency.value = f;
      g.gain.setValueAtTime(.09 / (i + 1), at);
      g.gain.exponentialRampToValueAtTime(.0001, at + .55);
      o.connect(g).connect(a.destination);
      o.start(at); o.stop(at + .6);
    });
  });

  /* ---------- Easter eggs found so far ---------- */
  const KEY = 'neighborhood';
  let got = [];
  try { got = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { /* private window */ }
  const touch = matchMedia('(hover: none)').matches;
  const list = Object.keys(E.list).filter(k => !(touch && k === 'word') && !(['fish', 'ball'].includes(k) && innerWidth < 901)); // phones have no tank, football or keyboard
  const count = () => list.filter(k => got.includes(k)).length;
  const toast = document.createElement('div');
  toast.id = 'found';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  const found = id => {
    if (!E.list[id] || got.includes(id)) return;
    got.push(id);
    save();
    window.goatcounter?.count?.({ path: 'egg: ' + id, title: 'egg: ' + id, event: true });
    const have = count(), all = have === list.length;
    // a sign comes down from the ceiling, with a light for every one found
    toast.innerHTML = `<div class="sign"><b>${all ? E.all : E.cheer}</b><p>${E.list[id].found}</p><div class="lights" role="img" aria-label="${have} of ${list.length}">${list.map(k => `<i class="${got.includes(k) ? 'lit' : ''}${k === id ? ' new' : ''}"></i>`).join('')}</div><button type="button">${E.see}</button></div>`;
    toast.querySelector('button').onclick = () => { clearTimeout(timer); toast.classList.remove('on'); openMap(true); };
    (document.querySelector('dialog[open]') || document.body).append(toast); // the map covers everything else
    toast.classList.remove('on');
    void toast.offsetWidth;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(lift, all ? 12000 : 5500);
    if (!['guitar', 'bell', 'signal', 'word'].includes(id)) chime(); // those already made a sound
    confetti(all);
    if (all) parade();
  };
  const lift = () => {
    if (toast.matches(':hover, :focus-within')) return void (timer = setTimeout(lift, 1500)); // still reading
    toast.classList.remove('on');
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (_) { /* private window */ } };
  const chime = () => sound(a => [784, 988, 1175, 1568].forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + .04 + i * .075;
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(.07, at + .008);
    g.gain.exponentialRampToValueAtTime(.0001, at + (i === 3 ? .9 : .4));
    o.connect(g).connect(a.destination);
    o.start(at); o.stop(at + 1);
  }));

  // the dots, thrown like confetti from wherever the click was
  let hit = null;
  addEventListener('pointerdown', e => { hit = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  const confetti = all => {
    if (still) return;
    const c = document.createElement('canvas'), g = c.getContext('2d'), D = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    c.className = 'confetti';
    c.width = W * D;
    c.height = H * D;
    (document.querySelector('dialog[open]') || document.body).append(c);
    const r = document.activeElement?.getBoundingClientRect?.(), focus = r && r.width < W * .5 && r.bottom > 0 && r.top < H;
    const from = hit && performance.now() - hit.t < 1500 ? hit : focus ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: W / 2, y: H * .6 };
    const INKS = ['#ffd41e', '#ff424e', '#184cd6', '#16134a', '#ffffff', '#ff8a1c'], dots = [];
    const throwFrom = (x, y, n, aim, wide, power) => {
      for (let i = 0; i < n; i++) {
        const a = aim + (Math.random() - .5) * wide, v = power * (.35 + Math.random() * .65);
        dots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 7, ink: INKS[i % INKS.length] });
      }
    };
    throwFrom(from.x, from.y, 110, -Math.PI / 2, 2.5, Math.min(1250, H * 1.35));
    if (all) for (const s of [0, 1]) throwFrom(s * W, H, 160, s ? -2.2 : -.95, .8, H * 1.9);
    let last = 0;
    const tick = t => {
      const dt = Math.min(.033, (t - (last || t)) / 1000);
      last = t;
      g.setTransform(D, 0, 0, D, 0, 0);
      g.clearRect(0, 0, W, H);
      let alive = 0;
      for (const d of dots) {
        d.vx *= 1 - 1.5 * dt;
        d.vy += (1500 - d.vy * 1.3) * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y > H + 20) continue;
        alive++;
        g.beginPath();
        g.arc(d.x, d.y, d.r, 0, 6.3);
        g.fillStyle = d.ink;
        g.fill();
      }
      if (alive) requestAnimationFrame(tick);
      else c.remove();
    };
    requestAnimationFrame(tick);
  };

  // a line of trolleys, for saying the word and for finding everything
  const parade = () => {
    bell();
    if (still) return;
    ['#ff424e', '#ffd41e', '#ff8a1c', '#ff424e', '#35a0ff'].forEach((c, i) => {
      const d = document.createElement('div');
      d.className = 'parade';
      d.innerHTML = Render.trolley().replace('#ff424e', c);
      document.body.append(d);
      d.animate([{ transform: 'translateX(-260px)' }, { transform: `translateX(${innerWidth + 40}px)` }], { duration: 3600, delay: i * 620, fill: 'both', easing: 'cubic-bezier(.4,.1,.6,.9)' }).onfinish = () => d.remove();
    });
  };
  let typed = '';
  addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.target.matches?.('input, textarea') || e.metaKey || e.ctrlKey) return;
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed === 'neighbor') { typed = ''; parade(); found('word'); }
  });

  /* ---------- the map ---------- */
  const openMap = eggs => {
    document.querySelectorAll('dialog.map').forEach(old => { old.close(); old.remove(); });
    const id = STOPS[here][0], d = document.createElement('dialog');
    d.className = 'map';
    d.setAttribute('aria-label', L.title);
    d.innerHTML = `
      <header><h2>${L.title}</h2><button type="button" class="btn">Close</button></header>
      <div class="mview"><div class="mtown"><img src="static/art/town.webp" width="1600" height="1010" alt=""><img class="dusk" src="static/art/town-night.webp" width="1600" height="1010" alt="">${Render.SUN}${HOME.town.buildings.filter(b => Render.BUILDING[b.at]).map(b => {
        const at = b.goes === '#' + id || (id === 'top' && b.goes === '#why');
        return `<a class="lb${at ? ' here' : ''}" style="${Render.hangs(b.at)}" href="${b.goes.startsWith('#') ? base + b.goes : b.goes}">${b.sign}${at ? `<small>${L.here}</small>` : ''}</a>`;
      }).join('')}</div></div>
      <nav class="mlist" aria-label="All stops">${STOPS.map(([k, name], i) => `<a href="${base}#${k}"${i === here ? ' aria-current="location"' : ''}>${name}</a>`).join('')}</nav>
      <section class="hunt"><h3>${E.title}</h3><p>${count() === list.length ? `${E.done} <a href="mailto:${SITE.email}">${SITE.email}</a>` : `${E.lead} You've found ${count()} of ${list.length}.`}</p><ul>${list.map(k => `<li${got.includes(k) ? ' class="got"' : ''}>${E.list[k][got.includes(k) ? 'found' : 'hint']}</li>`).join('')}</ul>${got.length ? `<button type="button" class="again">${E.again}</button>` : ''}</section>`;
    d.querySelector('.again')?.addEventListener('click', () => { got = []; save(); openMap(true); });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('header button') || e.target.closest('a[href*="#"]')) d.close(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    const v = d.querySelector('.mview'), mark = d.querySelector('.lb.here');
    v.scrollLeft = mark ? mark.offsetLeft - v.clientWidth / 2 : (v.scrollWidth - v.clientWidth) / 2;
    if (eggs) d.querySelector('.hunt').scrollIntoView({ behavior: 'instant' });
    else d.scrollTop = 0;
  };
  line.querySelector('button').addEventListener('click', () => openMap(false));

  window.Neighbor = { found, bell, sound, night, evening, still };
})();

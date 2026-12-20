/* render.js: turns content.js into the pages.
   The browser runs this when a page opens, so editing content.js is enough to
   change the site. tools/build-pages.mjs runs the same code to save a copy of
   each page for search engines and for visitors without JavaScript.
   No wording lives here except inside the interactive demos. */

const Render = (() => {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const each = (list, fn) => (list || []).map(fn).join('');
  const paras = list => each(list, t => `<p>${t}</p>`);
  const away = url => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');

  const LOOK = { outline: ' out', yellow: ' alt' };
  const button = b =>
    `<a class="btn${LOOK[b.look] || ''}" href="${esc(b.url)}"${away(b.url)}${b.video ? ` data-video="${esc(b.video)}" data-title="${esc(b.label)}"` : ''} data-track="${esc(b.label)}">${b.label}</a>`;
  const buttons = list => (list?.length ? `<p class="go">${each(list, button)}</p>` : '');
  const tech = list => (list?.length ? `<ul class="tech">${each(list, t => `<li>${t}</li>`)}</ul>` : '');

  /* ---------- the town ---------- */
  // where each sign hangs on the drawing (which is 1600 wide), and the building's name inside it
  const BUILDING = {
    library:    { at: [742, 26],   id: 'study-lab',  view: '560 5 360 255' },
    office:     { at: [585, 30],   id: 'experience', view: '441 -32 290 210' },
    ranger:     { at: [1150, 120], id: 'alltrails',  view: '1040 85 230 195' },
    lab:        { at: [974, 112],  id: 'research',   view: '780 95 390 300' },
    barbershop: { at: [1185, 300], id: 'zab',        view: '1010 290 390 330' },
    tower:      { at: [1405, 178], id: 'swe',        view: '1240 170 450 500' },
    myhouse:    { at: [690, 262],  id: 'about',      view: '500 245 385 305' },
    museum:     { at: [483, 436],  id: 'coursework', view: '310 420 350 250' },
    maphall:    { at: [985, 470],  id: 'livepgh',    view: '730 420 520 380' },
    bandshell:  { at: [1320, 650], id: 'music',      view: '1060 635 510 345' },
    house2: { at: [955, 24] },
    house4: { at: [440, 222] }, house5: { at: [300, 340] }, house6: { at: [1545, 545] }
  };
  const hangs = at => `left:${(BUILDING[at].at[0] / 16).toFixed(2)}%;top:${((BUILDING[at].at[1] + 40) / 10.1).toFixed(2)}%`;
  const icon = name => {
    const b = BUILDING[name];
    return b?.view ? `<svg class="ic" viewBox="${b.view}" aria-hidden="true"><use href="#g-${b.id}"/></svg>` : '';
  };
  const heading = p => `<div class="ttl">${icon(p.icon)}<h2>${p.title}</h2></div>`;

  /* ---------- pictures ---------- */
  const frame = (color, inside) => `<div class="fr fr-${color || 'red'}">${inside}</div>`;
  const photoSlot = (src, alt, w, h) =>
    `<div class="slot"${w ? ` style="aspect-ratio:${w}/${h}"` : ''}><img src="${esc(src)}" alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}></div>`;
  const dotSlot = (alt, cls = '') => `<div class="slot ${cls}" role="img" aria-label="${esc(alt)}"></div>`;

  /* ---------- drawings for the living room ---------- */
  const O = 'stroke="#16134a" stroke-width="4" stroke-linejoin="round"';
  const TROLLEY = `<rect x="6" y="58" width="208" height="16" fill="#16134a"/><rect y="20" width="220" height="42" rx="4" fill="#ff424e"/><rect x="10" y="26" width="200" height="20" fill="#fff"/><g class="panes" fill="#184cd6"><rect x="16" y="26" width="26" height="20"/><rect x="50" y="26" width="26" height="20"/><rect x="84" y="26" width="26" height="20"/><rect x="118" y="26" width="26" height="20"/><rect x="152" y="26" width="26" height="20"/><rect x="186" y="26" width="18" height="20"/></g><path d="M-6 20h232l-14-12H8z" fill="#184cd6"/><rect x="56" y="-4" width="108" height="13" fill="#184cd6"/><rect x="66" y="-1" width="88" height="6" fill="#ffd41e"/><g fill="#16134a"><circle cx="46" cy="76" r="13"/><circle cx="84" cy="76" r="13"/><circle cx="138" cy="76" r="13"/><circle cx="176" cy="76" r="13"/></g><g fill="#ffd41e"><circle cx="46" cy="76" r="5"/><circle cx="84" cy="76" r="5"/><circle cx="138" cy="76" r="5"/><circle cx="176" cy="76" r="5"/><circle cx="220" cy="54" r="6"/></g>`;
  const trolley = (cls = '') => `<svg class="${cls}" viewBox="-8 -8 244 100" aria-hidden="true">${TROLLEY}</svg>`;
  const street = () => `<div class="street" aria-hidden="true">${trolley('tram')}</div>`;
  const prop = (cls, label, view, inside) => `<button type="button" class="prop ${cls}" aria-label="${label}"><svg viewBox="${view}" aria-hidden="true">${inside}</svg></button>`;
  const shoe = `<path d="M4 40V6q12 9 28 0 9 15 34 21 24 5 24 13z" fill="#184cd6" ${O}/><path d="M0 40h94v8q0 5-6 5H6q-6 0-6-5z" fill="#fff" ${O}/><path d="M34 13l9 8M42 19l9 7M50 24l9 6" stroke="#fff" stroke-width="4"/>`;
  const sneakers = `<g>${shoe}</g><g transform="translate(100 8)">${shoe}</g>`;
  const loafer = `<path d="M4 42V12q16 8 34 0 8 14 32 18 24 4 24 12z" fill="#8e2f3c" ${O}/><path d="M26 14q10 10 24 8" fill="none" stroke="#16134a" stroke-width="4"/><path d="M0 42h97v7H36l-3 4H2z" fill="#16134a"/>`;
  const SHOES = `<svg class="prop shoes" viewBox="-4 -2 206 66" aria-hidden="true">${sneakers}</svg>`;
  const SHOES2 = prop('shoes', 'The shoes by the door', '-4 -2 206 66', `<g class="a">${sneakers}</g><g class="b"><g>${loafer}</g><g transform="translate(100 8)">${loafer}</g></g>`);
  const BALL = prop('ball', 'A football', '-34 -24 68 48', '<path d="M-30 0Q-16-19 0-19T30 0Q16 19 0 19T-30 0z" fill="#8e2f3c" stroke="#16134a" stroke-width="4"/><path d="M-19-11q5 11 0 22M19-11q-5 11 0 22" fill="none" stroke="#fff" stroke-width="4"/><path d="M-9 0H9M-6-4v8M0-4v8M6-4v8" stroke="#fff" stroke-width="3"/>');
  const screw = y => `<g transform="translate(40 ${y})"><circle r="5.500" fill="#cfdaf8" stroke="#16134a" stroke-width="2.500"/><path d="M-3.500-2l7 4" stroke="#16134a" stroke-width="2.500"/></g>`;
  const SWITCH = `<button type="button" class="switch" aria-label="Light switch" aria-pressed="true"><svg viewBox="0 0 80 128" aria-hidden="true"><rect x="3" y="3" width="74" height="122" rx="9" fill="#fff" ${O}/>${screw(17)}${screw(111)}<g font-family="Instrument Sans,sans-serif" font-weight="700" font-size="13" text-anchor="middle" fill="#16134a"><text x="40" y="36">ON</text><text x="40" y="101">OFF</text></g><rect x="29" y="45" width="22" height="38" rx="3" fill="#16134a"/><g class="lever"><path d="M33 64l-2-19h18l-2 19z" fill="#94abec"/><rect x="28" y="42" width="24" height="13" rx="4" fill="#ffd41e" stroke="#16134a" stroke-width="3.500"/></g></svg></button>`;
  const CARDIGAN = prop('card', 'The sweater on the hook', '0 0 150 190', `<path d="M75 6v22" ${O} fill="none"/><circle cx="75" cy="6" r="6" fill="#16134a"/><g class="a"><path d="M45 34l30-12 30 12 30 24 6 92-22 4-6-58v84H32V96l-6 58-22-4 6-92z" fill="var(--knit,#ff424e)" ${O}/><path d="M60 28l15 40 15-40" fill="#fff" ${O}/><path d="M75 68v112" ${O} stroke-dasharray="5 5" fill="none"/><path d="M44 140h22v24H44zM84 140h22v24H84z" fill="#16134a33" ${O}/><path d="M32 172h86M4 146l22 4M124 150l22-4" ${O} fill="none"/></g><g class="b"><path d="M45 34l30-12 30 12 30 24 6 92-22 4-6-58v84H32V96l-6 58-22-4 6-92z" fill="#2a2778" ${O}/><path d="M56 30l19 66 19-66-19-8z" fill="#fff" ${O}/><path d="M70 30h10l-2 10 5 40-8 13-8-13 5-40z" fill="#ff424e"/><path d="M45 34l11-4 19 66-22-16 6-10-12-6zM105 34l-11-4-19 66 22-16-6-10 12-6z" fill="#2a2778" ${O}/><path d="M75 96v84M44 146h20M86 146h20" ${O} fill="none"/><circle cx="82" cy="116" r="3.500" fill="#ffd41e"/><circle cx="82" cy="136" r="3.500" fill="#ffd41e"/></g>`);
  const LIGHT = prop('light', 'The traffic light', '0 0 80 260', `<path d="M40 150v100M16 252h48" ${O} fill="none"/><rect x="10" y="4" width="60" height="150" rx="8" fill="#16134a"/><circle class="r" cx="40" cy="30" r="17" fill="#5b2350"/><circle class="blink" cx="40" cy="78" r="17" fill="#ffd41e"/><circle class="g" cx="40" cy="126" r="17" fill="#1f3a6b"/>`);
  const GUITAR = prop('gtr', 'The guitar', '0 0 130 300', `<g transform="rotate(9 65 260)"><rect x="58" y="20" width="15" height="150" fill="#8e2f3c" ${O}/><path d="M54 2h23l-3 28H57z" fill="#16134a"/><path d="M65 138c34 0 38 26 32 44-5 14 4 22 11 36 14 34-8 72-43 72s-57-38-43-72c7-14 16-22 11-36-6-18-2-44 32-44z" fill="#ff8a1c" ${O}/><circle cx="65" cy="206" r="17" fill="#16134a"/><path d="M44 250h42" ${O}/><path class="strings" d="M61 30v216M65 30v216M69 30v216" stroke="#fff" stroke-width="1.5"/></g>`);
  const fish = (c, x, y, d) => `<g class="fish" style="--d:${d}s"><path transform="translate(${x} ${y})" d="M0 0q14-13 30 0l12-9v18L30 0Q14 13 0 0z" fill="${c}" stroke="#16134a" stroke-width="3"/><circle cx="${x + 8}" cy="${y - 1}" r="2.2" fill="#16134a"/></g>`;
  const TANK = `<button type="button" class="prop tank" aria-label="Feed the fish"><svg viewBox="0 0 220 120" aria-hidden="true"><rect x="4" y="6" width="212" height="110" rx="5" fill="#dfe8fd" ${O}/><rect x="6" y="24" width="208" height="90" fill="#8fb0f2"/><path d="M6 114q30-18 60-6t70-4 78 2v8H6z" fill="#ffd41e"/><path d="M32 112q-8-26 2-44M44 112q10-20 0-38M188 112q-8-22 4-40" stroke="#163fb4" stroke-width="6" fill="none" stroke-linecap="round"/>${fish('#ff424e', 60, 56, 0)}${fish('#ffd41e', 120, 82, -2.4)}${fish('#fff', 140, 46, -4.2)}<g class="feed"></g><rect x="4" y="6" width="212" height="110" rx="5" fill="none" ${O}/></svg></button>`;
  const CURTAINS = `<svg class="curt" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h400v14H0z" fill="#16134a"/><path d="M10 14h98q4 240-92 340-14-130-6-340zM390 14h-98q-4 240 92 340 14-130 6-340z" fill="#ff424e" stroke="#16134a" stroke-width="4"/><path d="M34 14q4 190-12 320M68 14q2 150-30 280M366 14q-4 190 12 320M332 14q-2 150 30 280" stroke="#c9243f" stroke-width="5" fill="none"/></svg>`;

  const nav = (SITE, home) => {
    const to = h => (home ? h : './' + h);
    return `<nav class="nav" aria-label="Primary">${home ? '' : `<a class="me" href="./">${esc(SITE.name)}</a>`}<a href="${to('#livepgh')}">Work</a><a href="${to('#why')}">Why I do this</a><a href="${to('#experience')}">Experience</a><a href="${to('#music')}">Off the clock</a><a class="gh" href="${SITE.github}" target="_blank" rel="noopener">GitHub</a><a class="cv" href="${SITE.resume}" target="_blank" rel="noopener" data-track="resume">Resume</a><a class="cv em" href="mailto:${SITE.email}" data-track="contact: email">Email me</a></nav>`;
  };

  /* ---------- homepage: opening ---------- */
  const room = (SITE, H) => `
<header class="room opening" id="top" data-f="photo:${esc(H.photo.src)}">
  ${nav(SITE, true)}
  <div class="rt">
    <p class="hi">${H.hello}</p><h1>${esc(SITE.name)}</h1>
    <p class="lead">${H.statement}</p><p class="sub">${H.sub}</p>
    <div class="cta"><a class="btn" href="#${H.projects[0].id}">See my work</a><a class="btn out" href="#town">Take the trolley</a></div>
  </div>
  <div class="hang"><svg class="wire" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M20 60L100 6l80 54" fill="none" stroke="#16134a" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><i class="nail"></i>${frame('red', photoSlot(H.photo.src, H.photo.alt, 880, 1056))}<button type="button" class="poke" aria-label="Shake up the picture"></button>${SWITCH}</div>
  <a class="win" href="#town" aria-label="Out the window: the neighborhood"><img src="static/art/window.webp" alt="" width="700" height="1207"><img class="dusk" src="static/art/window-night.webp" alt="" width="700" height="1207" loading="lazy"><i></i>${CURTAINS}</a>
  ${TANK}
  <a class="tr" href="#town" aria-label="Take the trolley to the neighborhood">${trolley()}</a>
  <div class="low"><div class="rail"></div>${CARDIGAN}${SHOES2}${BALL}${GUITAR}${LIGHT}</div>
</header>`;

  const SUN = `<button type="button" class="sun" aria-label="Day or night"><svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="day"><g class="rays" stroke="#16134a" stroke-width="3" stroke-linejoin="round" fill="#ffd41e">${[...Array(12)].map((_, i) => `<path d="M-8-38L0-57 8-38z" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="34" fill="#ffd41e" ${O}/></g><g class="eve"><path d="M14-42A44 44 0 1 0 42 18 36 36 0 0 1 14-42z" fill="#fff3b0"/></g></svg></button>`;
  const town = T => `
<section class="town4" id="town" data-f="photo:static/art/town-print.webp" data-slot=".sheet">
  <div class="tw"><h2>${T.title}</h2><p class="lead">${T.lead}</p></div>
  ${SUN}
  <div class="pan" tabindex="-1"><div class="sheet" data-keep>
    <div id="drawing"><img src="static/art/town.webp" alt="An illustrated neighborhood" width="1600" height="1010" loading="lazy"></div>
    ${each(T.buildings, b => {
      const q = BUILDING[b.at];
      return q ? `<a class="lb" href="${esc(b.goes)}" data-b="${q.id || b.at}" aria-label="${esc(b.about || b.sign)}" style="${hangs(b.at)}">${b.sign}</a>` : '';
    })}
  </div></div>
</section>${street()}`;

  /* ---------- homepage: one function per kind of project ---------- */
  const open = (p, attrs = '') => `<section class="sec wall-${p.wall || 'white'}" id="${p.id}" ${attrs}><div class="in`;

  const KIND = {
    framed: p => `${open(p, `data-f="photo:${esc(p.image)}"`)} half"><div>${frame(p.frame, photoSlot(p.image, p.alt, p.width, p.height))}</div>
      <div class="stack">${heading(p)}<p class="lead">${p.lead}</p>${p.meta ? `<p class="meta">${p.meta}</p>` : ''}${tech(p.tech)}${paras(p.text)}${buttons(p.buttons)}</div></div></section>`,

    sketch: p => `${open(p, `data-f="${p.picture}"`)} half"><div class="stack">${heading(p)}<p class="lead">${p.lead}</p>${p.meta ? `<p class="meta">${p.meta}</p>` : ''}${paras(p.text)}${buttons(p.buttons)}</div>
      <div>${frame(p.frame, dotSlot(p.alt || p.title))}</div></div></section>`,

    pipeline: p => `${open(p)}">
      <div class="scro"><div><div class="stick">${frame(p.frame, `<div class="slot" id="s-live"><svg id="hoods" viewBox="0 0 1000 799" aria-hidden="true"></svg><span id="hoodtag" hidden></span></div>`)}</div></div>
      <div><div class="step" data-f="${p.steps[0].picture}" data-slot="#s-live">${heading(p)}<p class="lead">${p.lead}</p><p class="meta">${p.meta}</p>${tech(p.tech)}</div>
      ${each(p.steps, s => `<div class="step" data-f="${s.picture}" data-slot="#s-live"><h3>${s.title}</h3><p>${s.text}</p>${s.list ? `<div class="fits">${each(s.list, r => `<b>${r[0]}</b><span>${r[1]}</span>`)}</div>` : ''}</div>`)}</div></div>
      <div class="after"><img src="${p.after.image}" width="${p.after.width}" height="${p.after.height}" loading="lazy" alt="${esc(p.after.alt)}"><div class="stack"><h3>${p.after.title}</h3>${paras(p.after.text)}${buttons(p.after.buttons)}</div></div>
    </div></section>`,

    editor: p => `${open(p, 'data-f="pole"')} zab"><div>${frame(p.frame, dotSlot('A turning barber pole made of dots'))}</div><div>${heading(p)}<p class="lead">${p.lead}</p><div class="say">${paras(p.text)}</div>
      <div class="demo"><div class="file"><b>content.js</b>hero: {<br>&nbsp; eyebrow: "<input id="z-e" size="17" aria-label="eyebrow" value="Newtown Square, PA">",<br>&nbsp; headline: "<input id="z-h" size="18" aria-label="headline" value="Sharp. Every Time.">",<br>},<br>stats: [<br>&nbsp; { num: "<input id="z-n1" size="3" aria-label="first number" value="7">", label: "Years Cutting" },<br>&nbsp; { num: "<input id="z-n2" size="8" aria-label="second number" value="15,000+">", label: "Clients So Far" },<br>&nbsp; { num: "<input id="z-n3" size="3" aria-label="third number" value="1">", label: "Chair. Always Roman." },<br>]</div>
      <div class="pv" aria-live="polite" aria-label="Preview of the site"><div class="e" id="p-e">Newtown Square, PA</div><div class="h" id="p-h">Sharp.<br>Every Time.</div><div class="st" id="p-s"></div></div></div>${buttons(p.buttons)}</div></div></section>`,

    game: p => `<section class="sec game-sec" id="${p.id}" data-f="gone">
      <div class="code" aria-hidden="true"></div>
      <div class="in"><div class="swt"><div><h2>${p.title}</h2><p class="lead">${p.lead}</p>${buttons(p.buttons)}</div>
        <div class="climbers" role="img" aria-label="The game's character, from very messy to clean, hopping up four platforms">${[0, 1, 2, 3].map(n => `<i style="left:${n * 25}%;bottom:${n * 20}%"><s style="--n:${n}"></s></i>`).join('')}</div></div>
      <div class="lab"><div class="ctl"><p class="big">${p.note}</p>
        ${[['grooming', 'Grooming', 'groomDebuff = max(0, (100 - app.grooming.level) / 20)<i id="v1"></i>\napp.character.vy = -13 + groomDebuff<i id="v2"></i>'], ['hygiene', 'Hygiene', 'self.hairGrowRate = 0.05 + hygieneDebuff * 0.003<i id="v3"></i>'], ['room', 'Room', 'self.speed = 2 + max(0, self.roomLevel // 20)<i id="v4"></i>']].map(([k, n, c]) => `<div class="sl"><label for="s-${k}"><span>${n}</span><output id="o-${k}">60</output></label><input type="range" id="s-${k}" min="0" max="100" step="5" value="60"><pre>${c}</pre></div>`).join('')}
        <p class="big">Right now your jump clears <span id="jump">116</span> pixels. The platforms are 70 to 120 apart.</p></div>
        <div class="gamebox"><div class="game"><canvas id="climb" tabindex="0" aria-label="The Climb, a playable level. Arrow keys to move and jump."></canvas><div id="climbmsg"><p id="climbt">The Climb</p><p id="climbs">Arrow keys to move, up to jump.</p><button type="button" class="btn" id="climbgo">Play</button></div></div><div class="pad" aria-label="Game controls"><button type="button" data-k="l">Left</button><button type="button" data-k="u">Jump</button><button type="button" data-k="r">Right</button></div></div>
      </div></div></section>`,

    bakeoff: p => {
      const P = p.play, row = (cells, id = '') => `<tr${id ? ` id="${id}"` : ''}>${each(cells, c => `<td>${c}</td>`)}</tr>`;
      return `${open(p, 'data-f="gone"')}">
      <div class="stack bk-top">${heading(p)}<p class="lead">${p.lead}</p>${p.meta ? `<p class="meta">${p.meta}</p>` : ''}${tech(p.tech)}</div>
      <div class="bk" data-trials="${P.trials}">
        <div class="bk-board">${frame(p.frame, `<canvas id="bk-canvas" width="430" height="510" role="img" aria-label="Bake-off 1: a grid of sixteen boxes. Point at the teal one and press a key, click it or tap it. It needs a mouse or a touchscreen."></canvas>`)}</div>
        <div class="stack bk-intro"><h3>${P.title}</h3><p>${P.text}</p><p class="bk-how bk-mouse">${P.how}</p>${P.touch ? `<p class="bk-how bk-tap">${P.touch.how}</p>` : ''}</div>
        <div class="stack bk-ctl">
          <p class="go"><button type="button" class="btn out" id="bk-again">Start over</button></p>
          <p class="bk-status" id="bk-status" aria-live="polite">${P.trials} clicks. The clock starts at your first one.</p>
        </div>
        <table class="res bk-res"><thead><tr>${each(P.head, h => `<th scope="col">${h}</th>`)}</tr></thead><tbody>${each(P.compare, c => row(c))}${row(['You', '–'], 'bk-you')}</tbody></table>
        ${P.touch ? `<div class="stack bk-clip bk-tap"><p class="bk-apart">${P.touch.apart}</p><p>${P.touch.note}</p><figure data-src="${P.touch.clip}" data-poster="${P.touch.poster}" data-alt="${esc(P.touch.alt)}"></figure></div>` : ''}
      </div>
      <ol class="bk-rounds">${each(p.rounds, r => `<li><h3>${r.title}</h3><p class="bk-job">${r.job}</p><p class="bk-num"><b>${r.big}</b></p><p>${r.unit}<br><span class="bk-note">${r.note}</span></p><p class="bk-team">${r.team}</p></li>`)}</ol>
      <div class="stack bk-after"><h3>${p.after.title}</h3>${paras(p.after.text)}${buttons(p.buttons)}</div>
    </div></section>`;
    },

    closure: p => {
      const D = p.demo, tName = id => D.trails.find(t => t.id === id)?.name || '';
      const trail = (t, i) => `<label class="ct-trail" data-t="${t.id}"><input type="radio" name="ct-trail" value="${t.id}"${t.closed ? ' disabled' : i === 0 ? ' checked' : ''}><span class="ct-tn">${esc(t.name)}</span><span class="ct-to">${esc(t.org)}</span><span class="ct-pill${t.closed ? ' shut' : ''}">${t.closed ? esc(t.closed) : 'Open'}</span></label>`;
      const phone = ([id, name]) => `<li class="ct-phone" data-h="${id}"><p class="ct-pn">${esc(name)}</p><div class="ct-inbox" aria-live="off"></div><p class="ct-quiet" hidden></p><p class="ct-sl">Saved lists</p><ul class="ct-lists">${each(D.lists.filter(l => l[2] === id), l => `<li><b>${esc(l[1])}</b> ${each(l[3], t => `<span data-t="${t}">${esc(tName(t))}</span>`)}</li>`)}</ul></li>`;
      const step = (n, title) => `<li class="ct-step" data-s="${n}"><h4>${title}</h4><p class="ct-res">Waiting for a closure.</p><pre class="ct-sql"></pre></li>`;
      return `${open(p, 'data-f="gone"')}">
      <div class="stack ct-top">${heading(p)}<p class="lead">${p.lead}</p>${p.meta ? `<p class="meta">${p.meta}</p>` : ''}${tech(p.tech)}</div>
      <div class="ct" role="group" aria-labelledby="ct-title">
        <div class="ct-head"><h3 id="ct-title">${D.title}</h3><p>${D.text}</p></div>
        <div class="ct-stage">
          <form class="ct-mgr" id="ct-form">
            <p class="ct-app">Trail manager</p>
            <fieldset><legend>Pick a trail</legend>${each(D.trails, trail)}</fieldset>
            <p class="ct-who" id="ct-who"></p>
            <p class="go"><button type="submit" class="btn" id="ct-go">${D.publish}</button><button type="button" class="btn out" id="ct-reset" hidden>${D.reset}</button></p>
          </form>
          <ul class="ct-phones" aria-label="The hikers' phones">${each(D.hikers, phone)}</ul>
        </div>
        <p class="ct-status" id="ct-status" aria-live="polite"></p>
        <h4 class="ct-did">What the database did</h4>
        <ol class="ct-steps">${step(1, 'Add the closure')}${step(2, 'Find who saved the trail')}${step(3, 'Notify each of them once')}</ol>
      </div>
      <div class="stack ct-after"><h3>${p.after.title}</h3>${paras(p.after.text)}${buttons(p.buttons)}</div>
    </div></section>`;
    },

    shelf: p => `${open(p, 'data-f="gone"')}">${heading(p)}<ul class="shelf">${each(p.items, it => `<li><h3>${it.title}</h3><p>${it.text}</p>${buttons([{ ...it.button, look: 'outline' }])}</li>`)}</ul></div></section>`,

    notebook: p => `${open(p, 'data-f="gone"')}">${heading(p)}<div class="cw">${each(p.items, n => `<article><h3>${n.title}</h3><p>${n.intro}</p>${n.code ? `<pre>${highlight(n.code, n.lang)}</pre>` : ''}${n.table ? `<table class="res">${each(n.table, r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`)}</table>` : ''}${n.tree ? tree(n.tree) : ''}<p>${n.outro}</p>${buttons(n.buttons)}</article>`)}</div></div></section>`
  };

  const WORDS = { sql: /\b(SELECT|DISTINCT|AVG|CASE WHEN|THEN|ELSE|END|FROM|COUNT|AS|MAX|JOIN|ON|GROUP BY|WHERE|ORDER BY)\b/g, r: /\b(rpart|factor|lm|glm|library)\b/g };
  const highlight = (code, lang) => (WORDS[lang] ? esc(code).replace(WORDS[lang], '<b>$1</b>') : esc(code));
  const tree = t => `<svg class="tree" viewBox="0 0 460 250" role="img" aria-label="The top of the classification tree, which splits on: ${esc(t.join(', then '))}"><path d="M140 34L40 110M140 34L262 84M262 84L176 152M262 84L392 160M176 152L110 226M176 152L262 206" fill="none" stroke="#16134a" stroke-width="3"/>${[[64, 14, 152], [202, 66, 120], [118, 134, 116], [186, 190, 152]].map(([x, y, w], i) => (t[i] ? `<rect x="${x}" y="${y}" width="${w}" height="38" fill="#ffd41e"/><text x="${x + w / 2}" y="${y + 25}">${esc(t[i])}</text>` : '')).join('')}</svg>`;

  /* ---------- homepage: the rest ---------- */
  const why = W => `<section class="sec wall-white" id="why" data-f="malawi"><div class="in half"><div>${frame('red', dotSlot('Malawi, with its lake in blue', 'tall'))}</div><div class="stack"><h2>${W.title}</h2><p class="lead">${W.lead}</p>${paras(W.text)}</div></div></section>`;
  const experience = H => `<section class="sec" id="experience" data-f="gone"><div class="in">${heading({ icon: 'office', title: 'Experience' })}<ol class="road">${each(H.experience, e => `<li><h3>${e.role}</h3><time>${e.when}</time><p>${e.text}</p></li>`)}</ol><dl class="facts">${each(H.facts, f => `<dt>${f[0]}</dt><dd>${f[1]}</dd>`)}</dl></div></section>`;
  const panels = L => `<div class="trip" id="music" data-f="gone">${each(L, p => `<article class="t-${p.color}${p.photos?.length > 1 ? ' duo' : ''}"><h2>${p.title}</h2><p>${p.text}</p>${buttons(p.buttons)}<figure>${each(p.photos, f => `<img src="${f.src}" width="${f.w}" height="${f.h}" loading="lazy" alt="${esc(f.alt)}"${f.egg ? ` data-egg="${f.egg}"` : ''}>`)}</figure></article>`)}</div>`;
  const contact = (SITE, C) => `<section class="sec wall-yellow" id="contact" data-f="hi"><div class="in"><div class="half"><div><h2>${C.title}</h2><a class="write" href="mailto:${SITE.email}" data-track="contact: email"><b>${C.button}</b><span>${SITE.email}</span></a><p class="go"><a class="btn out" href="${SITE.resume}" target="_blank" rel="noopener" data-track="resume">Resume</a><a class="btn out" href="${SITE.linkedin}" target="_blank" rel="noopener" data-track="contact: linkedin">LinkedIn</a><a class="btn out" href="${SITE.github}" target="_blank" rel="noopener" data-track="contact: github">GitHub</a></p></div><div>${frame('blue', dotSlot('hi!', 'hi'))}</div></div></div>
    <div class="endlow">${SHOES}<footer><span>${esc(SITE.name)}, Pittsburgh</span><span>Neighborhood outlines: City of Pittsburgh via <a href="https://data.wprdc.org/dataset/neighborhoods2" target="_blank" rel="noopener">WPRDC</a> (CC BY). Malawi: Natural Earth.</span></footer></div></section>`;

  const home = (SITE, H) => room(SITE, H) + `<main id="main">` + town(H.town) + each(H.projects, p => (KIND[p.kind] || KIND.framed)(p) + (p.street ? street() : '')) + why(H.why) + experience(H) + panels(H.panels) + contact(SITE, H.contact) + `</main>`;

  /* ---------- case study pages ---------- */
  const shot = (src, alt, o = {}) => {
    const kind = o.frame === 'phone' ? ' phone' : o.frame === 'browser' ? ' browser' : '';
    return `<figure class="shot${kind}"><button type="button" class="zoom" data-zoom="${esc(src)}" data-title="${esc(alt)}" aria-label="Enlarge: ${esc(alt)}"><span class="fr fr-${o.color || 'blue'}"><img src="${esc(src)}" alt="${esc(alt)}"${o.first ? ' fetchpriority="high"' : ' loading="lazy"'}>${each(o.pins, (c, i) => `<b class="pin" style="left:${c.x}%;top:${c.y}%">${i + 1}</b>`)}</span></button>${o.live ? `<p class="go"><button type="button" class="btn" data-video="${esc(o.live.url)}" data-wide data-title="${esc(o.live.label)}">${o.live.label}</button></p>` : ''}${o.caption ? `<figcaption>${o.caption}</figcaption>` : ''}${o.pins?.length ? `<ol class="pins">${each(o.pins, c => `<li>${c.text}</li>`)}</ol>` : ''}</figure>`;
  };
  const lead = m => {
    const q = m?.main;
    if (!q) return '';
    if (q.kind === 'image') return shot(q.src, q.alt, { frame: m.frame, color: 'red', first: true, pins: m.callouts, live: m.live });
    const src = q.kind === 'youtube' ? `https://www.youtube.com/embed/${q.videoId}?autoplay=1&rel=0` : q.src;
    return `<figure class="shot${q.ratio === 'square' ? ' square' : ''}"><button type="button" class="zoom play" data-video="${esc(src)}" data-title="${esc(q.title)}"><span class="fr fr-red">${q.poster ? `<img src="${esc(q.poster)}" alt="" loading="lazy">` : ''}<b class="btn">${q.label || 'Play video'}</b></span></button></figure>`;
  };
  const project = (slug, PROJECTS, SITE) => {
    const p = PROJECTS[slug], L = { challenge: 'Challenge', approach: 'Approach', decision: 'Key decision', result: 'Result', ...p.labels };
    const part = k => (p[k] ? `<section class="part${k === 'decision' ? ' key' : ''}"><h2>${L[k]}</h2><p>${p[k]}</p></section>` : '');
    const slugs = Object.keys(PROJECTS), next = slugs[(slugs.indexOf(slug) + 1) % slugs.length], m = p.media || {}, C = ['blue', 'yellow', 'red'];
    return `<header class="pwall">${nav(SITE, false)}<div class="in"><p class="back"><a href="./#town">Back to the neighborhood</a></p><h1>${p.title}</h1><p class="lead">${p.summary}</p>${p.links?.length ? `<p class="go">${each(p.links, (l, i) => button({ ...l, look: i ? 'outline' : '' }))}</p>` : ''}<p class="meta">${p.sub}. ${p.role}, ${p.year}.</p></div><div class="rail"></div>${trolley('ptr')}</header>
<main id="main" class="pmain"><div class="in"><div class="plead">${lead(m)}</div><div class="pcols"><div>${part('challenge')}${p.pipeline ? `<ol class="pipe" aria-label="${esc(p.pipeline.label)}">${each(p.pipeline.steps, s => `<li><h3>${s.t}</h3><p>${s.d}</p></li>`)}</ol>` : ''}${part('approach')}${part('decision')}${part('result')}</div><aside>${p.resultStat ? `<p class="stat"><b>${p.resultStat.value}</b>${p.resultStat.label}</p>` : ''}<h3>Built with</h3>${tech(p.stack)}</aside></div>
${m.secondary?.length ? `<div class="pshots">${each(m.secondary, (it, i) => shot(it.src || it, m.captions?.[i] || p.title, { frame: it.frame || m.frame, caption: m.captions?.[i], color: C[i % 3] }))}</div>` : ''}</div></main>
${street()}<a class="pnext wall-yellow" href="projects/${encodeURIComponent(next)}/"><span>Next stop</span><b>${PROJECTS[next].title}</b></a>`;
  };

  /* a short fingerprint, so the browser can tell the saved copy is already up to date */
  const print = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
  return { home, project, print, trolley, hangs, SUN, BUILDING };
})();

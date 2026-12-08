/* site.js: runs on every page. Fills in the page, opens videos and pictures, counts visits. */

/* ---------- the page itself ---------- */
// The saved page already holds this; it is only redrawn when content.js has changed since.
(() => {
  const old = location.hash.match(/^#\/project\/([^/]+)/); // links from the old site
  if (old) return location.replace('projects/' + old[1] + '/');
  const box = document.querySelector('[data-page]');
  if (!box) return;
  const html = box.dataset.page === 'home' ? Render.home(SITE, HOME) : PROJECTS[box.dataset.page] && Render.project(box.dataset.page, PROJECTS, SITE);
  if (html && box.dataset.print !== Render.print(html)) box.innerHTML = html;
})();

/* ---------- videos and enlarged pictures ---------- */
(() => {
  let box;
  const open = (inside, title, link, wide) => {
    box?.remove();
    box = document.createElement('dialog');
    box.className = 'view' + (wide ? ' wide' : '');
    box.setAttribute('aria-label', title);
    box.innerHTML = `<div class="bar"><span></span>${link ? '<a target="_blank" rel="noopener">Open in a new tab</a>' : ''}<button type="button" class="btn">Close</button></div><div class="fr"></div>`;
    box.querySelector('span').textContent = title;
    if (link) box.querySelector('a').href = link;
    else box.querySelector('button').style.marginLeft = 'auto';
    box.querySelector('.fr').append(inside);
    box.addEventListener('click', e => { if (e.target === box || e.target.matches('button')) box.close(); });
    const here = box;
    box.addEventListener('close', () => here.remove()); // also stops the video
    document.body.append(box);
    box.showModal();
    box.querySelector('button').focus();
  };
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !window.HTMLDialogElement) return;
    const v = e.target.closest('[data-video]'), z = e.target.closest('[data-zoom]');
    if (v) {
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = v.dataset.video; f.title = v.dataset.title || 'Video';
      f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
      open(f, f.title, v.href || v.dataset.video.replace('/preview', '/view').replace(/youtube\.com\/embed\/([\w-]+).*/, 'youtube.com/watch?v=$1'), 'wide' in v.dataset);
    } else if (z) {
      const im = new Image();
      im.src = z.dataset.zoom; im.alt = z.dataset.title || '';
      open(im, '', '', false);
    }
  });
})();

/* ---------- the trolley between sections ---------- */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const streets = [...document.querySelectorAll('.street')].map(e => [e, e.querySelector('svg')]);
  let waiting = 0;
  const draw = () => {
    waiting = 0;
    for (const [e, s] of streets) {
      const r = e.getBoundingClientRect(), k = 1 - (r.top + r.height) / (innerHeight + r.height);
      if (k > -.2 && k < 1.2) s.style.transform = `translateX(${(-220 + k * (innerWidth + 260)).toFixed(1)}px)`;
    }
  };
  const ask = () => { waiting ||= requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  ask();
})();

/* ---------- visitor counts ---------- */
// GoatCounter: no cookies. Anything with data-track also counts its clicks.
(() => {
  const code = (SITE.goatcounter || '').trim();
  if (!code || !location.href.startsWith(SITE.url)) return; // only on the live site
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${encodeURIComponent(code)}.goatcounter.com/count`;
  document.head.append(s);
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-track]');
    if (el) window.goatcounter?.count?.({ path: el.dataset.track, title: el.dataset.track, event: true });
  }, true);
})();

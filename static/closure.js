/* closure.js: AllTrails. Close a trail as its manager and see who hears about it:
   the hikers who saved it get one notification each, everyone else gets nothing.
   Below, the three statements the database runs, with the real numbers.
   The sample data is in content.js; the SQL runs as written on the team's database. */

(() => {
  const form = document.getElementById('ct-form');
  if (!form || typeof HOME === 'undefined') return;
  const D = HOME.projects.find(p => p.kind === 'closure')?.demo;
  if (!D) return;
  const $ = id => document.getElementById(id);
  const go = $('ct-go'), reset = $('ct-reset'), status = $('ct-status'), who = $('ct-who');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEYS = /\b(INSERT INTO|VALUES|SELECT DISTINCT|SELECT|FROM|JOIN|ON|WHERE|ORDER BY|OVER|ROW_NUMBER|now)\b/g;
  const sql = text => esc(text).replace(KEYS, '<b>$1</b>');
  const names = list => list.length < 3 ? list.join(' and ') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
  const trail = id => D.trails.find(t => t.id === id);
  const hiker = id => D.hikers.find(h => h[0] === id)[1];
  const steps = [...document.querySelectorAll('.ct-step')];
  const phones = new Map([...document.querySelectorAll('.ct-phone')].map(li => [+li.dataset.h, li]));

  let alertId, noteId, busy = false;
  const chosen = () => +(form.querySelector('input[name="ct-trail"]:checked:not(:disabled)')?.value || 0);
  const showWho = () => {
    const t = trail(chosen());
    who.textContent = t ? `Publishing as ${t.manager[1]}, ${t.org}.` : 'Every trail is closed. Start over to try again.';
  };

  const start = () => {
    alertId = D.nextAlert; noteId = D.nextNote;
    form.querySelectorAll('.ct-trail').forEach(l => {
      const t = trail(+l.dataset.t), input = l.querySelector('input'), pill = l.querySelector('.ct-pill');
      input.disabled = !!t.closed;
      pill.textContent = t.closed || 'Open';
      pill.classList.toggle('shut', !!t.closed);
      l.classList.remove('done');
    });
    form.querySelector('input:not(:disabled)').checked = true;
    phones.forEach(li => {
      li.querySelector('.ct-inbox').replaceChildren();
      const q = li.querySelector('.ct-quiet'); q.hidden = false; q.textContent = 'No notifications yet.';
      li.classList.remove('got', 'none');
      li.querySelectorAll('[data-t]').forEach(s => s.classList.toggle('shut', !!trail(+s.dataset.t)?.closed));
    });
    steps.forEach(s => { s.classList.remove('on'); s.querySelector('.ct-res').textContent = 'Waiting for a closure.'; s.querySelector('.ct-sql').textContent = ''; });
    status.textContent = '';
    go.disabled = false;
    reset.hidden = true;
    showWho();
  };

  form.addEventListener('change', showWho);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || go.disabled) return;
    const t = trail(chosen());
    if (!t) return;
    busy = true;
    go.disabled = true;
    const id = alertId++;
    const [title, message] = D.reason;

    // who saved it: every list with the trail on it, one entry per hiker (SELECT DISTINCT)
    const lists = D.lists.filter(l => l[3].includes(t.id));
    const savers = [...new Set(lists.map(l => l[2]))].sort((a, b) => a - b);
    const notes = savers.map(h => [noteId++, h]);
    const base = notes.length ? notes[0][0] - 1 : noteId - 1;

    phones.forEach(li => li.classList.remove('got', 'none'));
    steps.forEach(s => s.classList.remove('on'));

    // 1. the alert
    const s1 = steps[0];
    s1.querySelector('.ct-sql').innerHTML = sql(`INSERT INTO ClosureAlerts
  (alert_id, title, message,
   published_at, starts_at,
   land_manager_id, trail_id)
VALUES (${id}, '${title}',
  '${message}',
  now(), now(), ${t.manager[0]}, ${t.id});`);
    s1.querySelector('.ct-res').textContent = `Alert ${id} for ${t.name}, published by ${t.manager[1]}.`;
    s1.classList.add('on');
    const label = form.querySelector(`.ct-trail[data-t="${t.id}"]`);
    label.querySelector('input').disabled = true;
    label.querySelector('.ct-pill').textContent = `Closed just now (alert ${id})`;
    label.querySelector('.ct-pill').classList.add('shut');
    label.classList.add('done');
    status.textContent = `${t.name} is closed. Finding who saved it…`;
    await wait(650);

    // 2. who saved it
    const s2 = steps[1];
    const query = `SELECT DISTINCT sl.hiker_id
FROM SavedLists sl
JOIN ListEntries le
  ON le.list_id = sl.list_id
WHERE le.trail_id = ${t.id};`;
    s2.querySelector('.ct-sql').innerHTML = sql(query);
    const twice = savers.filter(h => lists.filter(l => l[2] === h).length > 1).map(hiker);
    s2.querySelector('.ct-res').textContent = savers.length
      ? `${savers.length} hiker${savers.length > 1 ? 's' : ''}: ${names(savers.map(hiker))}.` + (twice.length ? ` ${names(twice)} saved it on two lists and ${twice.length > 1 ? 'are' : 'is'} counted once.` : '')
      : 'Nobody saved it.';
    s2.classList.add('on');
    await wait(650);

    // 3. one notification each
    const s3 = steps[2];
    s3.querySelector('.ct-sql').innerHTML = sql(`INSERT INTO ClosureNotifications
  (notification_id, hiker_id, alert_id)
SELECT ${base} + ROW_NUMBER()
         OVER (ORDER BY hiker_id),
       hiker_id, ${id}
FROM (${query.slice(0, -1).replace(/\n/g, '\n      ')}) s;`);
    s3.querySelector('.ct-res').textContent = notes.length
      ? `Notification${notes.length > 1 ? 's' : ''} ${names(notes.map(n => n[0]))}, one for each of them.`
      : 'No notifications.';
    s3.classList.add('on');

    // the phones
    phones.forEach((li, h) => {
      li.querySelectorAll(`[data-t="${t.id}"]`).forEach(s => s.classList.add('shut'));
      const mine = lists.filter(l => l[2] === h).map(l => l[1]);
      if (mine.length) {
        const card = document.createElement('div');
        card.className = 'ct-note';
        card.innerHTML = `<b>${esc(t.name)} is closed</b><span>${esc(title)}. You saved it in ${esc(names(mine))}.</span><small>Notification ${notes.find(n => n[1] === h)[0]}, alert ${id}</small>`;
        li.querySelector('.ct-inbox').prepend(card);
        li.querySelector('.ct-quiet').hidden = true;
        li.classList.add('got');
      } else {
        const q = li.querySelector('.ct-quiet');
        q.textContent = `No notification. ${hiker(h).split(' ')[0]} didn't save ${t.name}.`;
        q.hidden = false;
        li.classList.add('none');
      }
    });
    const quiet = D.hikers.map(h => h[0]).filter(h => !savers.includes(h)).map(hiker);
    status.textContent = `${t.name} is closed. ${savers.length ? `${names(savers.map(hiker))} got a notification.` : 'Nobody got a notification.'}${quiet.length ? ` ${names(quiet)} didn't, because they didn't save it.` : ''}`;

    const open = form.querySelector('input:not(:disabled)');
    if (open) { open.checked = true; go.disabled = false; }
    showWho();
    reset.hidden = false;
    busy = false;
  });

  reset.addEventListener('click', () => { start(); go.focus(); });
  start();
})();

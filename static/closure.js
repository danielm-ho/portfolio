/* closure.js: AllTrails. Publish one closure and watch it move through the
   team's tables: a new ClosureAlerts row, the hikers who saved the trail, and one
   ClosureNotifications row for each of them. The rows are in content.js. */

(() => {
  const go = document.getElementById('ct-go');
  if (!go || typeof HOME === 'undefined') return;
  const D = HOME.projects.find(p => p.kind === 'closure')?.demo;
  if (!D) return;
  const $ = id => document.getElementById(id);
  const reset = $('ct-reset'), status = $('ct-status');
  const alerts = $('ct-alerts').tBodies[0], notes = $('ct-notes').tBodies[0], saved = $('ct-saved').tBodies[0];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const row = cells => {
    const tr = document.createElement('tr');
    tr.className = 'new';
    for (const c of cells) { const td = document.createElement('td'); td.textContent = c; tr.append(td); }
    return tr;
  };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
  let busy = false;

  go.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    go.disabled = true;
    const [id, title, trail] = D.newAlert;
    alerts.append(row([id, title, trail, today()]));
    status.textContent = `Alert ${id} is published for ${D.trail.name}.`;
    await wait(700);
    [...saved.rows].forEach(r => r.classList.add('new'));
    status.textContent = `The query finds the ${D.saved.length} hikers who saved ${D.trail.name}.`;
    await wait(700);
    const next = Math.max(...D.notes.map(n => n[0])) + 1;
    D.saved.forEach(([hiker], i) => notes.append(row([next + i, hiker, id])));
    status.textContent = `Each of them gets one notification, and nobody else does. The notification has no time of its own: it was sent when alert ${id} was published.`;
    go.hidden = true;
    reset.hidden = false;
    busy = false;
    reset.focus();
  });

  reset.addEventListener('click', () => {
    document.querySelectorAll('.ct tr.new').forEach(r => (r.closest('#ct-saved') ? r.classList.remove('new') : r.remove()));
    status.textContent = '';
    reset.hidden = true;
    go.hidden = false;
    go.disabled = false;
    go.focus();
  });
})();

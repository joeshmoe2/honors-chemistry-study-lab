/* ======================= APP SHELL ======================= */
(() => {
/* Unit 6 was merged into Unit 5: carry any saved progress over once */
if (Progress.d.u6) { const a = Progress.d.u5 || (Progress.d.u5 = { a: 0, c: 0 }); a.a += Progress.d.u6.a; a.c += Progress.d.u6.c; delete Progress.d.u6; Store.set('progress', Progress.d); }
const app = $('#app');
UNITS.sort((a, b) => a.num - b.num); /* display order follows unit numbers; ids (u4, u5) stay fixed so saved progress keeps its topic */
const TABS = [['ideas', 'Key Ideas'], ['tools', 'Tools'], ['cards', 'Flashcards'], ['quiz', 'Quiz']];
const unitPool = u => u.quiz.map(f => ({ u: u.id, f }));
let current = { uid: null, tab: null };
function tile(u, href) {
  return `<a class="tile ${u.id}" href="#${href || u.id}"><div class="elem"><span class="z">${u.num}</span><span class="sy">${u.sym}</span><span class="ms">Unit ${u.num}</span></div>
    <div style="min-width:0"><h3>${u.name}</h3><p>${u.blurb}</p><div class="pbar" data-prog="${u.id}"><i></i></div><div class="plabel"></div></div></a>`;
}
function renderHome() {
  current = { uid: null, tab: null }; document.title = 'Honors Chemistry Study Lab';
  $('#crumb').textContent = '';
  app.innerHTML = `<div class="wrap"><section class="hero"><h1>Honors Chemistry Study Lab</h1><p>Six units, each with key ideas, hands-on tools, flashcards, and a 10-question quiz that changes every time. Practice problems use new numbers on every try and show the full worked solution.</p>
    <div class="overall"><div class="stat"><b data-overall-a>0</b><span>questions tried</span></div><div class="stat"><b data-overall-c>0</b><span>correct</span></div><div class="stat"><b data-overall-p>—</b><span>accuracy</span></div></div></section>
    <div class="tiles">${UNITS.map(u => tile(u)).join('')}
    <a class="tile mixed" href="#mixed"><div class="elem"><span class="z">∑</span><span class="sy">Mx</span><span class="ms">All units</span></div><div><h3>Mixed Review</h3><p>10 questions drawn from all six units. Great the night before a cumulative test.</p><div class="pbar" data-prog="mixed-none" style="visibility:hidden"><i></i></div></div></a></div>
    <div id="myResults"></div>
    <div class="homefoot"><span data-savenote>Progress is saved on this device. If your browser blocks storage, it lasts until you close the page.</span><span class="row" data-reset-wrap><button class="btn sm ghost" type="button" data-reset>Reset all progress</button></span></div></div>`;
  const rw = $('[data-reset-wrap]', app);
  $('[data-reset]', app).onclick = () => { rw.innerHTML = `<span class="small">Erase all progress?</span><button class="btn sm" type="button" data-yes>Yes, reset</button><button class="btn sm ghost" type="button" data-no>Cancel</button>`; $('[data-yes]', rw).onclick = () => { Progress.reset(); renderHome(); toast('Progress reset'); }; $('[data-no]', rw).onclick = renderHome; };
  updateProgressUI(); Hooks.home && Hooks.home();
}
function renderMixed() {
  current = { uid: 'mixed', tab: null }; document.title = 'Mixed Review · Honors Chemistry Study Lab';
  $('#crumb').textContent = 'Mixed Review';
  app.innerHTML = `<div class="mixed"><header class="uhead"><div class="wrap"><div class="elem"><span class="z">∑</span><span class="sy">Mx</span></div><div class="grow"><h1 style="font-size:1.5rem">Mixed Review</h1><p>10 random questions from all six units. Each answer counts toward that unit’s progress.</p></div></div></header>
    <div class="wrap panel"><div class="row small" style="margin-bottom:12px" data-units>${UNITS.map(u => `<label class="row ${u.id}" style="gap:6px"><input type="checkbox" value="${u.id}" checked> Unit ${u.num}</label>`).join('')}<button class="btn sm" type="button" data-go>Start a new mixed quiz</button></div><div data-q></div></div></div>`;
  const go = () => { const ids = $$('[data-units] input:checked', app).map(i => i.value); if (!ids.length) { toast('Pick at least one unit.'); return; }
    let pool = []; UNITS.filter(u => ids.includes(u.id)).forEach(u => pool = pool.concat(shuffle(unitPool(u)).slice(0, Math.max(3, Math.ceil(12 / ids.length)))));
    Quiz($('[data-q]', app), pool, 'Mixed Review', 'mixed'); };
  $('[data-go]', app).onclick = go; go();
}
function renderUnit(u, tab) {
  const isTool = !TABS.some(t => t[0] === tab); const tabKey = isTool ? 'tools' : tab;
  if (current.uid === u.id && $('#unitPanel')) { switchTab(u, tabKey, isTool ? tab : null); return; }
  current = { uid: u.id, tab: null };
  document.title = `Unit ${u.num}: ${u.name} · Honors Chemistry Study Lab`;
  $('#crumb').textContent = `Unit ${u.num} · ${u.name}`;
  app.innerHTML = `<div class="${u.id}"><header class="uhead"><div class="wrap"><div class="elem"><span class="z">${u.num}</span><span class="sy">${u.sym}</span></div><div class="grow"><h1 style="font-size:clamp(1.3rem,3.5vw,1.8rem)">Unit ${u.num}: ${u.name}</h1><p>${u.blurb}</p><div class="pbar" data-prog="${u.id}" style="max-width:320px"><i></i></div><div class="plabel"></div></div></div></header>
    <nav class="tabs" aria-label="Unit sections"><div class="wrap" role="tablist">${TABS.map(([k, l]) => `<button class="tab" role="tab" type="button" data-tab="${k}" aria-selected="false">${l}</button>`).join('')}</div></nav>
    <div class="wrap panel" id="unitPanel"></div></div>`;
  $('.tabs', app).onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; const k = b.dataset.tab; location.hash = `${u.id}-${k}`; };
  updateProgressUI(); window.scrollTo(0, 0);
  switchTab(u, tabKey, isTool ? tab : null);
}
function switchTab(u, tab, toolId) {
  const panel = $('#unitPanel'); $$('.tab', app).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  if (tab === 'tools' && current.tab === 'tools' && $('.toolpick', panel)) { openTool(u, toolId || u.tools[0].id, true); return; }
  Live.clear(); current.tab = tab; panel.innerHTML = '';
  if (tab === 'ideas') {
    panel.innerHTML = `<div class="ideas">${u.ideas}</div><div class="row" style="margin-top:18px"><a class="btn primary" href="#${u.id}-tools">Try the tools →</a><a class="btn" href="#${u.id}-cards">Flashcards</a><a class="btn" href="#${u.id}-quiz">Take the quiz</a></div>`;
  } else if (tab === 'cards') { Flashcards(panel, u.cards, u.id); }
  else if (tab === 'quiz') { panel.appendChild(el(`<p class="small muted" style="margin-bottom:10px">10 random questions with instant feedback and a worked explanation for each one. Numeric answers accept ±2%.</p>`)); const qb = el('<div></div>'); panel.appendChild(qb); Quiz(qb, unitPool(u), `Unit ${u.num} quiz`, u.id); }
  else {
    panel.innerHTML = `<div class="toolpick" role="group" aria-label="Tools">${u.tools.map(t => `<button class="toolbtn" type="button" data-tool="${t.id}" aria-pressed="false"><b>${t.name}</b><span>${t.desc}</span></button>`).join('')}</div><div id="toolArea"></div>`;
    $('.toolpick', panel).onclick = e => { const b = e.target.closest('[data-tool]'); if (b) location.hash = `${u.id}-${b.dataset.tool}`; };
    openTool(u, toolId || u.tools[0].id, false);
  }
}
function openTool(u, id, scroll) {
  const t = u.tools.find(x => x.id === id) || u.tools[0];
  Live.clear(); Theme.reset();
  $$('.toolbtn', app).forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t.id));
  const area = $('#toolArea'); area.innerHTML = '';
  try { t.render(area); } catch (err) { console.error(err); area.innerHTML = `<div class="qfb no">This tool hit an error: ${esc(err.message)}</div>`; }
  if (scroll) { const y = area.getBoundingClientRect().top + window.scrollY - 120; window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion() ? 'auto' : 'smooth' }); }
}
function route() {
  app.onclick = null;
  const h = (location.hash || '').slice(1) || 'home';
  if (h === 'home') { Live.clear(); renderHome(); window.scrollTo(0, 0); return; }
  if (h === 'mixed') { Live.clear(); renderMixed(); window.scrollTo(0, 0); return; }
  if (ExtraRoutes[h]) { Live.clear(); current = { uid: h, tab: null }; $('#crumb').textContent = ''; ExtraRoutes[h](app); window.scrollTo(0, 0); return; }
  if (/^u6(-|$)/.test(h)) { const rest6 = h.slice(2); location.replace('#u5' + (rest6 && !['-ideas', '-cards', '-quiz', '-tools'].includes(rest6) ? rest6 : rest6 === '-tools' ? '-water' : '')); return; }
  const [uid, ...rest] = h.split('-'); const u = UNITS.find(x => x.id === uid);
  if (!u) { Live.clear(); renderHome(); return; }
  if (current.uid !== u.id) Live.clear();
  renderUnit(u, rest.join('-') || 'ideas');
}
window.addEventListener('hashchange', route);
route();
})();

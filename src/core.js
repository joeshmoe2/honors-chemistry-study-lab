'use strict';
/* ================= utilities ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
function el(str) { const t = document.createElement('template'); t.innerHTML = str.trim(); if (t.content.children.length > 1) console.error('el(): multiple roots: ' + str.trim().slice(0, 90)); return t.content.firstElementChild; }
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, n) => shuffle(a).slice(0, n);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
function rf(x, d) { const p = 10 ** d; return Math.round(x * p) / p; }
/* number formatting: n significant figures, thousands separators, no exponent for typical values */
function num(x, n = 4) {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0';
  const ax = Math.abs(x);
  if (ax < 1e-3 || ax >= 1e9) { const [m, e] = x.toExponential(n - 1).split('e'); return `${m} × 10<sup>${+e}</sup>`; }
  const v = Number(x.toPrecision(n));
  const dec = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
  return v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: Math.min(dec, 8) });
}
/* plain-text version (for inputs and SVG text) */
function numt(x, n = 4) { return num(x, n).replace(/<sup>(.*?)<\/sup>/, '^$1'); }
function parseNum(s) {
  if (s == null) return NaN;
  s = String(s).trim().replace(/[,\s]/g, '').replace(/[−–]/g, '-');
  s = s.replace(/(?:[×xX*]|\\times)10\^?\(?([-+]?\d+)\)?/, 'e$1');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
  return parseFloat(s);
}
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUBD = '₀₁₂₃₄₅₆₇₈₉';
const supNum = n => String(n).split('').map(c => c === '+' ? '⁺' : c === '-' ? '⁻' : SUPD[+c] ?? c).join('');
const subNum = n => String(n).split('').map(c => SUBD[+c] ?? c).join('');
/* chemical formula to HTML: digits after letters/parens become subscripts, ^2- style charge to superscript */
function chem(f) {
  return f.replace(/\^([0-9]*[+\-−])/g, (m, c) => `<sup>${c.replace('-', '−')}</sup>`)
    .replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>');
}
function chargeStr(q) { if (q === 0) return ''; const a = Math.abs(q); return (a === 1 ? '' : a) + (q > 0 ? '+' : '−'); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toast(msg, ms = 1800) { const t = el(`<div class="toast" role="status">${msg}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), ms); }

/* ================= storage (always wrapped) ================= */
const Store = {
  mem: {},
  get(k, d) { try { const v = localStorage.getItem('hcsl:' + k); if (v != null) return JSON.parse(v); } catch (e) { } return k in this.mem ? this.mem[k] : d; },
  set(k, v) { this.mem[k] = v; try { localStorage.setItem('hcsl:' + k, JSON.stringify(v)); } catch (e) { } }
};
/* optional listeners and extra pages (used by the accounts module on the GitHub Pages build; inert elsewhere) */
const Hooks = { progress: null, quizDone: null, home: null };
const ExtraRoutes = {};
const Progress = {
  d: Store.get('progress', {}),
  rec(u, ok) { if (!u) return; const p = this.d[u] || (this.d[u] = { a: 0, c: 0 }); p.a++; if (ok) p.c++; Store.set('progress', this.d); updateProgressUI(); Hooks.progress && Hooks.progress(); },
  get(u) { return this.d[u] || { a: 0, c: 0 }; },
  reset() { this.d = {}; Store.set('progress', {}); updateProgressUI(); Hooks.progress && Hooks.progress(); }
};
function updateProgressUI() {
  $$('[data-prog]').forEach(n => {
    const p = Progress.get(n.dataset.prog);
    const pct = p.a ? Math.round(100 * p.c / p.a) : 0;
    const bar = $('i', n); if (bar) bar.style.width = (p.a ? pct : 0) + '%';
    const lab = n.nextElementSibling && n.nextElementSibling.classList.contains('plabel') ? n.nextElementSibling : null;
    if (lab) lab.textContent = p.a ? `${p.c} of ${p.a} correct (${pct}%)` : 'Not started yet';
  });
  $$('[data-progtext]').forEach(n => { const p = Progress.get(n.dataset.progtext); n.textContent = p.a ? `${p.c}/${p.a} correct` : 'No attempts yet'; });
  const tot = Object.values(Progress.d).reduce((s, p) => ({ a: s.a + p.a, c: s.c + p.c }), { a: 0, c: 0 });
  $$('[data-overall-a]').forEach(n => n.textContent = tot.a);
  $$('[data-overall-c]').forEach(n => n.textContent = tot.c);
  $$('[data-overall-p]').forEach(n => n.textContent = tot.a ? Math.round(100 * tot.c / tot.a) + '%' : '—');
}

/* ================= lifecycle for animations / observers ================= */
const Live = { fns: [], add(f) { this.fns.push(f); }, clear() { this.fns.forEach(f => { try { f(); } catch (e) { } }); this.fns = []; } };
function loop(fn) {
  let id, last = performance.now(), run = true;
  const f = t => { if (!run) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; try { fn(dt, t); } catch (e) { console.error(e); run = false; return; } id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f);
  const stop = () => { run = false; cancelAnimationFrame(id); };
  Live.add(stop); return stop;
}
const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const Theme = {
  c: {}, get(n) { if (!(n in this.c)) this.c[n] = getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888'; return this.c[n]; },
  reset() { this.c = {}; }
};
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => Theme.reset()); } catch (e) { }
try { new MutationObserver(() => Theme.reset()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { }
function unitColor(box) { return getComputedStyle(box).getPropertyValue('--uc').trim() || Theme.get('--fg'); }

function makeCanvas(parent, aspect = 0.6, maxH = 420, minH = 200) {
  const cv = document.createElement('canvas'); cv.className = 'cv'; parent.appendChild(cv);
  const ctx = cv.getContext('2d'); const o = { cv, ctx, w: 300, h: 180 };
  function size() {
    const w = cv.clientWidth || parent.clientWidth || 320;
    const h = clamp(Math.round(w * aspect), minH, maxH);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (o.w === w && o.h === h && cv.width === Math.round(w * dpr)) return;
    cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); o.w = w; o.h = h; o.onresize && o.onresize();
  }
  size();
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => size()); ro.observe(cv); Live.add(() => ro.disconnect()); }
  o.pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  return o;
}
function svgPt(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }

/* ================= question rendering (shared by quizzes + drills) =================
 q = {type:'mc', q, choices:[...], answer:i, explain}
     {type:'num', q, answer, unit, units:[{u,f}], tol, abs, explain, show(decimal string)}
     {type:'text', q, check(v)->bool|{ok,msg}, answerText, explain, placeholder}
     {type:'multi', q, choices, answers:[i...], explain}                          */
function MC(q, choices, explain, extra = {}) { return Object.assign({ type: 'mc', q, choices, answer: 0, explain }, extra); }
function renderQuestion(box, q, onDone, opts = {}) {
  box.innerHTML = '';
  const w = el(`<div class="qcard"><div class="qtext"></div><div class="qbody"></div><div class="qfb" hidden aria-live="polite"></div></div>`);
  $('.qtext', w).innerHTML = q.q; box.appendChild(w);
  const body = $('.qbody', w), fb = $('.qfb', w);
  let done = false;
  function finish(ok, msg) {
    if (done) return; done = true;
    fb.hidden = false; fb.className = 'qfb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<div class="fbhead">${ok ? '✓ Correct!' : '✗ Not quite.'} ${msg || ''}</div>${q.explain ? `<div class="explain">${q.explain}</div>` : ''}`;
    onDone && onDone(ok, fb);
  }
  if (q.type === 'mc' || q.type === 'multi') {
    const multi = q.type === 'multi';
    const idx = q.noShuffle ? q.choices.map((_, i) => i) : shuffle(q.choices.map((_, i) => i));
    const ch = el(`<div class="choices" role="group"></div>`); body.appendChild(ch);
    const btns = idx.map(i => { const b = el(`<button class="choice" type="button"></button>`); b.innerHTML = q.choices[i]; b.dataset.i = i; ch.appendChild(b); return b; });
    if (!multi) {
      btns.forEach(b => b.onclick = () => {
        const i = +b.dataset.i; btns.forEach(x => { x.disabled = true; if (+x.dataset.i === q.answer) x.classList.add('right'); });
        if (i !== q.answer) b.classList.add('wrong');
        finish(i === q.answer);
      });
    } else {
      btns.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.onclick = () => { b.classList.toggle('sel'); b.setAttribute('aria-pressed', b.classList.contains('sel')); }; });
      const go = el(`<button class="btn primary qnext" type="button">Check</button>`); body.appendChild(go);
      go.onclick = () => {
        const set = new Set(q.answers); let ok = true;
        btns.forEach(b => { const i = +b.dataset.i, s = b.classList.contains('sel'); b.disabled = true; b.classList.remove('sel'); if (set.has(i)) b.classList.add('right'); if (s && !set.has(i)) { b.classList.add('wrong'); ok = false; } if (!s && set.has(i)) ok = false; });
        go.remove(); finish(ok, ok ? '' : 'Green = the full correct set.');
      };
    }
  } else if (q.type === 'num' || q.type === 'text') {
    const row = el(`<form class="ansrow" autocomplete="off"><input type="text" inputmode="${q.type === 'num' ? 'decimal' : 'text'}" aria-label="Your answer" placeholder="${esc(q.placeholder || (q.type === 'num' ? 'Your answer' : 'Type your answer'))}"></form>`);
    const inp = $('input', row);
    let sel = null;
    if (q.units && q.units.length) { sel = el(`<select aria-label="Units">${q.units.map((u, i) => `<option value="${i}">${u.u}</option>`).join('')}</select>`); row.appendChild(sel); }
    else if (q.unit) row.appendChild(el(`<span class="muted">${q.unit}</span>`));
    row.appendChild(el(`<button class="btn primary" type="submit">Check</button>`));
    body.appendChild(row);
    row.onsubmit = e => {
      e.preventDefault(); if (done) return;
      const raw = inp.value.trim(); if (!raw) { inp.focus(); return; }
      if (q.type === 'num') {
        let v = parseNum(raw); if (isNaN(v)) { toast('Enter a number, like 41800 or 4.18e4'); return; }
        if (sel) v *= q.units[+sel.value].f;
        const tol = q.tol ?? 0.02; const a = q.answer;
        const ok = q.abs != null ? Math.abs(v - a) <= q.abs : (a === 0 ? Math.abs(v) < 1e-9 : Math.abs(v - a) <= Math.abs(a) * tol);
        inp.disabled = true; if (sel) sel.disabled = true; $('button', row).disabled = true;
        const shown = q.show || `${num(a, q.sf || 4)} ${q.unit || (q.units ? q.units[0].u : '')}`;
        finish(ok, ok ? `Answer: ${shown}` : `Correct answer: ${shown}`);
      } else {
        const r = q.check(raw); const ok = typeof r === 'object' ? r.ok : !!r; const msg = typeof r === 'object' ? r.msg : '';
        inp.disabled = true; $('button', row).disabled = true;
        finish(ok, (msg || '') + (!ok && q.answerText ? ` Answer: ${q.answerText}` : (ok && q.answerText ? ` ${q.answerText}` : '')));
      }
    };
    if (opts.autofocus) setTimeout(() => inp.focus({ preventScroll: true }), 30);
  } else if (q.type === 'fields') {
    const f = el(`<form class="stack" autocomplete="off"><div class="row" style="align-items:flex-end">${q.fields.map((x, i) => `<label class="fld">${x.label}<input type="text" data-i="${i}" inputmode="${x.kind === 'text' ? 'text' : 'decimal'}" style="width:${x.w || 110}px"></label>`).join('')}</div><div><button class="btn primary" type="submit">Check</button></div></form>`);
    body.appendChild(f);
    f.onsubmit = e => {
      e.preventDefault(); if (done) return;
      const ins = $$('input', f); if (ins.some(i => !i.value.trim())) { toast('Fill in every box.'); return; }
      let all = true;
      ins.forEach((inp, i) => {
        const x = q.fields[i], v = inp.value.trim(); let ok;
        if (x.check) ok = x.check(v);
        else if (x.kind === 'text') ok = v.replace(/\s/g, '').toLowerCase() === String(x.answer).toLowerCase();
        else { const n = parseNum(v.replace(/^\+/, '')); ok = !isNaN(n) && Math.abs(n - x.answer) <= (x.abs ?? Math.abs(x.answer) * (x.tol ?? 0)) + 1e-9; }
        inp.disabled = true; inp.style.borderColor = ok ? 'var(--good)' : 'var(--bad)'; inp.style.borderWidth = '2px';
        if (!ok) { all = false; inp.insertAdjacentHTML('afterend', `<span class="small" style="color:var(--bad)">→ ${x.show ?? x.answer}</span>`); }
      });
      $('button', f).disabled = true; finish(all);
    };
  }
  return w;
}
/* Endless practice with a generator; every answer records progress */
function Drill(box, gen, uid, opts = {}) {
  let a = 0, c = 0, streak = 0;
  const d = el(`<div class="drill"><div class="drillbar"><span class="score">Answer one to start a streak</span><button class="btn sm ghost" type="button">Skip / new question</button></div><div class="dq"></div></div>`);
  box.appendChild(d);
  const sc = $('.score', d), dq = $('.dq', d);
  function next() {
    const q = gen();
    renderQuestion(dq, q, (ok, fb) => {
      a++; if (ok) { c++; streak++; } else streak = 0; Progress.rec(uid, ok);
      sc.textContent = `${c} of ${a} correct · streak ${streak}`;
      const nb = el(`<button class="btn primary qnext" type="button">Next question →</button>`); fb.appendChild(nb); nb.onclick = next; nb.focus({ preventScroll: true });
    });
  }
  $('button', d).onclick = next; next();
  return { next };
}
/* 10-question quiz from a pool of {u, f} where f() returns a question */
function Quiz(box, pool, title, unitId) {
  function start() {
    const order = shuffle(pool); const chosen = [];
    for (let i = 0; chosen.length < 10 && i < 40; i++) chosen.push(order[i % order.length]);
    const qs = chosen.map(p => ({ u: p.u, q: p.f() }));
    const res = []; let i = 0;
    box.innerHTML = '';
    const head = el(`<div class="qhead"><span class="qn"></span><div class="dots">${qs.map(() => '<i></i>').join('')}</div></div>`);
    const area = el('<div></div>'); box.append(head, area);
    function show() {
      $('.qn', head).textContent = `${title} · Question ${i + 1} of 10 · Score ${res.filter(Boolean).length}`;
      $$('.dots i', head).forEach((d, k) => { d.className = k < res.length ? (res[k] ? 'ok' : 'no') : (k === i ? 'cur' : ''); });
      renderQuestion(area, qs[i].q, (ok, fb) => {
        res.push(ok); Progress.rec(qs[i].u, ok);
        $$('.dots i', head)[i].className = ok ? 'ok' : 'no';
        $('.qn', head).textContent = `${title} · Question ${i + 1} of 10 · Score ${res.filter(Boolean).length}`;
        const nb = el(`<button class="btn primary qnext" type="button">${i < 9 ? 'Next question →' : 'See results'}</button>`); fb.appendChild(nb);
        nb.onclick = () => { i++; if (i < 10) { show(); box.scrollIntoView({ block: 'start', behavior: 'smooth' }); } else end(); };
        nb.focus({ preventScroll: true });
      });
    }
    function end() {
      const s = res.filter(Boolean).length;
      if (Hooks.quizDone) { try { Hooks.quizDone({ unit: unitId || '', title, score: s, total: 10, missed: qs.filter((_, k) => !res[k]).map(x => x.q.q.replace(/<svg[\s\S]*?<\/svg>/g, '[diagram]').replace(/<sub>(\d+)<\/sub>/g, (m, d) => subNum(d)).replace(/<sup>([0-9+\-−]+)<\/sup>/g, (m, d) => supNum(d.replace('−', '-'))).replace(/<(br|\/div|\/p|\/li|\/td)[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim().slice(0, 100)) }); } catch (e) { } }
      const msg = s >= 9 ? 'Test-ready. Try Mixed Review to keep it fresh.' : s >= 7 ? 'Solid. Re-read the explanations you missed and retake.' : s >= 5 ? 'Getting there. Use the tools for the topics you missed, then retake.' : 'Start with Key Ideas and the flashcards, then try again.';
      area.innerHTML = `<div class="qcard center stack" style="align-items:center"><div class="big">${s} / 10</div><p>${msg}</p><button class="btn primary" type="button">New 10-question quiz</button></div>`;
      $('.qn', head).textContent = `${title} · Finished`;
      $('button', area).onclick = start;
    }
    show();
  }
  start();
}
/* ================= drag or tap helper ================= */
function dragTap(node, { onTap, onDrop, zoneSel, onMoveZone }) {
  node.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    const sx = e.clientX, sy = e.clientY; let dragging = false, ghost = null, ox = 0, oy = 0, hot = null;
    try { node.setPointerCapture(e.pointerId); } catch (_) { }
    const move = ev => {
      if (!dragging && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
        dragging = true; const r = node.getBoundingClientRect(); ox = sx - r.left; oy = sy - r.top;
        ghost = node.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px'; document.body.appendChild(ghost);
      }
      if (dragging) {
        ghost.style.left = (ev.clientX - ox) + 'px'; ghost.style.top = (ev.clientY - oy) + 'px';
        const t = document.elementFromPoint(ev.clientX, ev.clientY); const z = t && t.closest(zoneSel);
        if (z !== hot) { hot && hot.classList.remove('hot'); hot = z; hot && hot.classList.add('hot'); }
      }
    };
    const up = ev => {
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up);
      hot && hot.classList.remove('hot');
      if (dragging) { ghost.remove(); const t = document.elementFromPoint(ev.clientX, ev.clientY); onDrop(t && t.closest(zoneSel)); }
      else if (ev.type === 'pointerup') onTap();
    };
    node.addEventListener('pointermove', move); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
  node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } });
}
/* ================= Sorter: drag (or tap-then-tap) items into bins ================= */
function Sorter(box, { bins, items, uid, intro, hint, newRound, instructions }) {
  box.innerHTML = '';
  const root = el(`<div class="stack">
    ${instructions !== false ? `<p class="small muted">${instructions || 'Drag each card into a bin, or tap a card and then tap a bin. Tap a placed card to move it again.'}</p>` : ''}
    <div class="tray" data-zone="tray"></div>
    <div class="bins">${bins.map(b => `<div class="bin" data-zone="${b.id}" role="button" tabindex="0" aria-label="${esc(b.label)}"><h4>${b.label}</h4><div class="chips"></div></div>`).join('')}</div>
    <div class="row"><button class="btn primary" data-act="check" type="button">Check my sort</button>${hint ? '<button class="btn" data-act="hint" type="button">Show hint</button>' : ''}<button class="btn ghost" data-act="new" type="button">${newRound ? 'New items' : 'Reset'}</button><span class="score" data-out></span></div>
    <div data-hint hidden class="callout small"></div>
    <div data-res></div></div>`);
  box.appendChild(root);
  const tray = $('.tray', root); let selected = null; let list = items(); let checked = false;
  function zoneBody(z) { return z.dataset.zone === 'tray' ? tray : $('.chips', z); }
  function place(chip, zone) { if (!zone) return; zoneBody(zone).appendChild(chip); chip.dataset.at = zone.dataset.zone; chip.classList.remove('sel', 'right', 'wrong'); selected = null; }
  function build() {
    tray.innerHTML = ''; $$('.bin .chips', root).forEach(c => c.innerHTML = ''); $('[data-res]', root).innerHTML = ''; $('[data-out]', root).textContent = ''; checked = false;
    shuffle(list).forEach((it, k) => {
      const c = el(`<div class="chip" tabindex="0" role="button"></div>`); c.innerHTML = it.text; c.dataset.k = list.indexOf(it); c.dataset.at = 'tray'; tray.appendChild(c);
      dragTap(c, {
        zoneSel: '[data-zone]',
        onTap: () => { if (selected === c) { c.classList.remove('sel'); selected = null; return; } $$('.chip.sel', root).forEach(x => x.classList.remove('sel')); selected = c; c.classList.add('sel'); },
        onDrop: z => place(c, z)
      });
    });
  }
  $$('[data-zone]', root).forEach(z => {
    const go = e => { if (!selected) return; if (e.target.closest('.chip') && e.target.closest('.chip') !== selected && z.dataset.zone !== 'tray') { } place(selected, z); };
    z.addEventListener('click', e => { if (e.target.closest('.chip')) return; go(e); });
    z.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === z) { e.preventDefault(); go(e); } });
  });
  $('[data-act=check]', root).onclick = () => {
    const chips = $$('.chip', root).filter(c => !c.classList.contains('ghost'));
    const placed = chips.filter(c => c.dataset.at !== 'tray');
    if (placed.length < chips.length) { toast(`Place all ${chips.length} cards first (${chips.length - placed.length} left).`); return; }
    let right = 0; const lines = [];
    chips.forEach(c => {
      const it = list[+c.dataset.k]; const ok = it.bin === c.dataset.at; c.classList.toggle('right', ok); c.classList.toggle('wrong', !ok);
      if (ok) right++; if (!checked) Progress.rec(uid, ok);
      const bl = bins.find(b => b.id === it.bin).label;
      lines.push(`<li>${ok ? '✓' : '✗'} <b>${it.text}</b> → ${bl}${it.why ? '. ' + it.why : ''}</li>`);
    });
    checked = true;
    $('[data-out]', root).textContent = `${right} of ${chips.length} correct`;
    $('[data-res]', root).innerHTML = `<div class="card"><h4 style="margin-bottom:6px">Why each one goes where it goes</h4><ul class="why">${lines.join('')}</ul></div>`;
  };
  if (hint) $('[data-act=hint]', root).onclick = () => { const h = $('[data-hint]', root); h.hidden = !h.hidden; h.innerHTML = hint; };
  $('[data-act=new]', root).onclick = () => { if (newRound) list = items(true); build(); };
  build();
}
/* ================= Ranker: drag or arrows to order items ================= */
function Ranker(box, { items, prompt, uid, reveal, onCheck }) {
  const root = el(`<div class="stack"><p>${prompt}</p><ol class="rank"></ol>
    <div class="row"><button class="btn primary" type="button" data-a="check">Check order</button><span class="score" data-out></span></div><div data-res></div></div>`);
  box.appendChild(root);
  const ol = $('.rank', root);
  shuffle(items).forEach(it => {
    const li = el(`<li><span class="grip" aria-hidden="true">⋮⋮</span><span class="lbl"></span><span class="val" hidden></span><button class="btn sm" type="button" aria-label="Move up">▲</button><button class="btn sm" type="button" aria-label="Move down">▼</button></li>`);
    $('.lbl', li).innerHTML = it.label; li.item = it; ol.appendChild(li);
    const [up, dn] = $$('button', li);
    up.onclick = () => { if (li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling); };
    dn.onclick = () => { if (li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li); };
    li.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      try { li.setPointerCapture(e.pointerId); } catch (_) { }
      li.classList.add('lift');
      const mv = ev => {
        const sibs = $$('li', ol);
        for (const s of sibs) { if (s === li) continue; const r = s.getBoundingClientRect(); const mid = r.top + r.height / 2;
          const lr = li.getBoundingClientRect();
          if (ev.clientY < mid && lr.top > r.top) { ol.insertBefore(li, s); break; }
          if (ev.clientY > mid && lr.top < r.top) { ol.insertBefore(li, s.nextElementSibling); break; } }
      };
      const end = () => { li.classList.remove('lift'); li.removeEventListener('pointermove', mv); li.removeEventListener('pointerup', end); li.removeEventListener('pointercancel', end); };
      li.addEventListener('pointermove', mv); li.addEventListener('pointerup', end); li.addEventListener('pointercancel', end);
    });
  });
  let checked = false;
  $('[data-a=check]', root).onclick = () => {
    const lis = $$('li', ol); const vals = lis.map(l => l.item.value);
    const sorted = [...vals].sort((a, b) => a - b);
    let ok = vals.every((v, i) => v === sorted[i]);
    lis.forEach((l, i) => { l.classList.toggle('right', l.item.value === sorted[i]); l.classList.toggle('wrong', l.item.value !== sorted[i]); const v = $('.val', l); v.hidden = false; v.innerHTML = l.item.show; });
    if (!checked) Progress.rec(uid, ok); checked = true;
    $('[data-out]', root).textContent = ok ? '✓ Correct order!' : '✗ Not quite — the values are shown. Rearrange and check again.';
    $('[data-res]', root).innerHTML = reveal ? `<div class="callout small">${reveal(ok)}</div>` : '';
  };
}
/* ================= Flashcards ================= */
function Flashcards(box, deck, uid, title = 'Vocabulary') {
  let cards = deck.map((d, i) => ({ t: d[0], d: d[1], i })), pos = 0, known = new Set(), defFirst = false;
  const root = el(`<div class="stack">
   <div class="row fc-bar"><span class="score" data-c></span><div class="row"><button class="btn sm" type="button" data-a="shuf">Shuffle</button><button class="btn sm" type="button" data-a="mode" aria-pressed="false">Show definition first</button><button class="btn sm ghost" type="button" data-a="reset">Restore all</button></div></div>
   <div class="fc"><div class="fc-in" role="button" tabindex="0" aria-label="Flip card"><div class="fc-face front"></div><div class="fc-face back"></div></div></div>
   <div class="row" style="justify-content:center"><button class="btn" type="button" data-a="prev">← Back</button><button class="btn" type="button" data-a="again">Study again</button><button class="btn primary" type="button" data-a="know">I know it ✓</button><button class="btn" type="button" data-a="next">Next →</button></div>
   <p class="small muted center">Tap the card to flip it. "I know it" removes a card from this round.</p></div>`);
  box.appendChild(root);
  const fc = $('.fc', root);
  function pile() { return cards.filter(c => !known.has(c.i)); }
  function show() {
    const p = pile();
    fc.classList.remove('flip');
    if (!p.length) { $('.front', root).innerHTML = `<div class="term">All ${cards.length} cards known 🎉</div><div class="def">Press “Restore all” to go again.</div>`; $('.back', root).innerHTML = ''; $('[data-c]', root).textContent = `${known.size} known · 0 left`; return; }
    pos = (pos + p.length) % p.length; const c = p[pos];
    const T = `<div class="term">${c.t}</div><span class="hintt">tap to flip</span>`, D = `<div class="def">${c.d}</div><span class="hintt">tap to flip</span>`;
    $('.front', root).innerHTML = defFirst ? D : T; $('.back', root).innerHTML = defFirst ? T : D;
    $('[data-c]', root).textContent = `${title}: card ${pos + 1} of ${p.length} · ${known.size} known`;
  }
  const flip = () => fc.classList.toggle('flip');
  $('.fc-in', root).onclick = flip;
  $('.fc-in', root).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return; const p = pile();
    switch (a.dataset.a) {
      case 'next': pos++; break; case 'prev': pos--; break;
      case 'know': if (p[pos]) { known.add(p[pos].i); Progress.rec(uid, true); } break;
      case 'again': if (p[pos]) Progress.rec(uid, false); pos++; break;
      case 'shuf': cards = shuffle(cards); pos = 0; break;
      case 'mode': defFirst = !defFirst; a.setAttribute('aria-pressed', defFirst); a.classList.toggle('on', defFirst); break;
      case 'reset': known.clear(); pos = 0; break;
    }
    show();
  });
  show();
}
/* simple select builder */
function selectHTML(id, opts, val) { return `<select id="${id}">${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(val) ? ' selected' : ''}>${l}</option>`; }).join('')}</select>`; }
function tool(box, title, lead) { const t = el(`<section class="tool"><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</section>`); box.appendChild(t); return t; }

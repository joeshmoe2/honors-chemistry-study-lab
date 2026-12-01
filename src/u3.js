/* ======================= UNIT 3 — ELECTRONS AND THE PERIODIC TABLE ======================= */
const PT_COLORS = {
  cat: { alkali: ['#e4572e', 'Alkali metals'], alkearth: ['#f2a541', 'Alkaline earth metals'], trans: ['#3a86ff', 'Transition metals'], inner: ['#9b5de5', 'Inner transition (lanthanides/actinides)'], halogen: ['#2ec4b6', 'Halogens'], noble: ['#f15bb5', 'Noble gases'], other: ['#8d99ae', 'Other main-group elements / H'] },
  block: { s: ['#e4572e', 's-block'], p: ['#f2c14e', 'p-block'], d: ['#3a86ff', 'd-block'], f: ['#9b5de5', 'f-block'] },
  kind: { metal: ['#3a86ff', 'Metals'], nonmetal: ['#f2c14e', 'Nonmetals'], metalloid: ['#2ec4b6', 'Metalloids (B, Si, Ge, As, Sb, Te)'] }
};
function hexRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function mixHex(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function lum(h) { const [r, g, b] = hexRgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function heat(t) { return t < 0.5 ? mixHex('#fbf3c4', '#f08a4b', t * 2) : mixHex('#f08a4b', '#6d1b52', (t - 0.5) * 2); }
function PTable(container, { content, style, onPick }) {
  const wrap = el(`<div class="ptwrap"><div class="pt"></div></div>`); const pt = $('.pt', wrap); const cells = {};
  for (let Z = 1; Z <= 118; Z++) {
    const e = ELEMENTS[Z]; const row = e.frow ? (e.frow === 6 ? 9 : 10) : e.period; const col = e.frow ? e.fcol + 3 : e.group;
    const b = el(`<button class="cell" type="button" style="grid-row:${row};grid-column:${col}" aria-label="${e.name}"></button>`); b.dataset.z = Z; pt.appendChild(b); cells[Z] = b;
  }
  pt.appendChild(el(`<div class="ph" style="grid-row:6;grid-column:3">57–71</div>`)); pt.appendChild(el(`<div class="ph" style="grid-row:7;grid-column:3">89–103</div>`));
  pt.appendChild(el(`<div style="grid-row:8;grid-column:1/-1;height:8px"></div>`));
  pt.appendChild(el(`<div class="ph" style="grid-row:9;grid-column:1/3;border:0">Lanthanides</div>`)); pt.appendChild(el(`<div class="ph" style="grid-row:10;grid-column:1/3;border:0">Actinides</div>`));
  container.appendChild(wrap);
  let sel = null;
  function refresh() { for (let Z = 1; Z <= 118; Z++) { const e = ELEMENTS[Z], c = cells[Z]; c.innerHTML = content ? content(e) : `<span class="zz">${Z}</span><b>${e.sym}</b>`; const st = style ? style(e) : {}; c.style.background = st.bg || ''; c.style.color = st.fg || ''; c.style.opacity = st.dim ? 0.35 : 1; } }
  pt.onclick = ev => { const c = ev.target.closest('.cell'); if (!c) return; select(+c.dataset.z); };
  function select(Z) { if (sel) cells[sel].classList.remove('sel'); sel = Z; cells[Z].classList.add('sel'); onPick && onPick(ELEMENTS[Z]); }
  refresh(); return { refresh, select, cells };
}
(() => {
const U = 'u3';
const EXCEPT_Z = new Set([24, 29, 41, 42, 44, 45, 46, 47]);
const mainGroup = e => e && !e.frow && e.group && (e.group <= 2 || e.group >= 13);

/* ---------- orbital filling diagram ---------- */
const ORB_SUBS = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p'];
function toolOrbitals(box) {
  const t = tool(box, 'Orbital filling diagram', 'Pick an element, choose an arrow, and tap boxes to place electrons in Aufbau order. Violations of the Pauli exclusion principle, Hund’s rule, and the Aufbau principle are flagged as you go.');
  const opts = [['0', 'Free build']]; for (let z = 1; z <= 36; z++) if (!EXCEPT_Z.has(z)) opts.push([z, `${ELEMENTS[z].sym} (${z}) ${ELEMENTS[z].name}`]);
  const ctl = el(`<div class="row" style="margin-bottom:12px"><label class="row small">Target ${selectHTML('orbT', opts, 8)}</label>
    <div class="seg" role="group" aria-label="pen"><button class="btn on" type="button" data-pen="↑">↑ spin up</button><button class="btn" type="button" data-pen="↓">↓ spin down</button><button class="btn" type="button" data-pen="x">Erase</button></div>
    <button class="btn" type="button" data-auto>Watch it fill</button><button class="btn ghost" type="button" data-clear>Clear</button></div>`);
  const grid = el(`<div class="orbs"></div>`);
  const out = el(`<div class="stack" style="margin-top:14px"></div>`);
  t.append(ctl, el('<p class="small muted">Sublevels are shown in Aufbau (energy) order: 1s 2s 2p 3s 3p 4s 3d 4p.</p>'), grid, out);
  t.appendChild(el(`<p class="small muted" style="margin-top:8px">Cr and Cu are left out on purpose. Their real configurations (4s¹3d⁵ and 4s¹3d¹⁰) break the simple Aufbau pattern because half-filled and filled d sublevels are extra stable.</p>`));
  const state = {}; ORB_SUBS.forEach(s => state[s] = Array(CAP[s[1]] / 2).fill(''));
  let pen = '↑', timer = null;
  ORB_SUBS.forEach(s => { const sb = el(`<div class="sub" data-s="${s}"><div class="boxes">${state[s].map((_, i) => `<button class="obox" type="button" data-s="${s}" data-i="${i}" aria-label="${s} orbital ${i + 1}"></button>`).join('')}</div><span class="sl">${s}</span></div>`); grid.appendChild(sb); });
  grid.onclick = e => { const b = e.target.closest('.obox'); if (!b) return; stopAuto(); const s = b.dataset.s, i = +b.dataset.i; let v = state[s][i];
    if (pen === 'x') v = ''; else if (v.length < 2) v += pen; else toast('An orbital holds at most 2 electrons.'); state[s][i] = v; draw(); };
  ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pen) { pen = b.dataset.pen; $$('[data-pen]', ctl).forEach(x => x.classList.toggle('on', x === b)); }
    if ('clear' in b.dataset) { stopAuto(); ORB_SUBS.forEach(s => state[s].fill('')); draw(); }
    if ('auto' in b.dataset) autoFill(); };
  $('#orbT', ctl).onchange = () => { stopAuto(); ORB_SUBS.forEach(s => state[s].fill('')); draw(); };
  function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
  Live.add(stopAuto);
  function autoFill() {
    stopAuto(); ORB_SUBS.forEach(s => state[s].fill('')); draw();
    const Z = +$('#orbT', ctl).value || 18; const seq = [];
    ORB_SUBS.forEach(s => { const n = state[s].length; for (let i = 0; i < n; i++) seq.push([s, i, '↑']); for (let i = 0; i < n; i++) seq.push([s, i, '↓']); });
    let k = 0; timer = setInterval(() => { if (k >= Z) { stopAuto(); return; } const [s, i, a] = seq[k++]; state[s][i] += a; draw(); }, reduceMotion() ? 30 : 260);
  }
  function analyze() {
    const issues = []; const counts = {};
    ORB_SUBS.forEach(s => { counts[s] = state[s].reduce((a, v) => a + v.length, 0); });
    ORB_SUBS.forEach(s => {
      const boxes = state[s];
      boxes.forEach((v, i) => { if (v === '↑↑' || v === '↓↓') issues.push({ s, i, type: 'Pauli', msg: `<b>Pauli exclusion</b> (${s}): two electrons in the same orbital must have opposite spins (↑↓).` }); });
      if (boxes.length > 1) {
        if (boxes.some(v => v.length === 2) && boxes.some(v => v.length === 0)) issues.push({ s, type: 'Hund', msg: `<b>Hund’s rule</b> (${s}): put one electron in each orbital of the sublevel before pairing any.` });
        const singles = boxes.filter(v => v.length === 1); if (singles.length > 1 && new Set(singles).size > 1) issues.push({ s, type: 'Hund', msg: `<b>Hund’s rule</b> (${s}): unpaired electrons in a sublevel should have parallel spins (all ↑).` });
      }
    });
    ORB_SUBS.forEach((s, k) => { if (counts[s] > 0) { const lower = ORB_SUBS.slice(0, k).find(x => counts[x] < CAP[x[1]]); if (lower) issues.push({ s, type: 'Aufbau', msg: `<b>Aufbau principle</b>: ${s} has electrons but ${lower} isn’t full yet. Fill lower-energy sublevels first (otherwise it is an <i>excited state</i>).` }); } });
    const uniq = []; const seen = new Set(); issues.forEach(x => { const key = x.type + x.s; if (!seen.has(key)) { seen.add(key); uniq.push(x); } });
    return { counts, issues: uniq, total: Object.values(counts).reduce((a, b) => a + b, 0) };
  }
  function draw() {
    const A = analyze(); const bad = new Set(A.issues.map(x => x.s));
    $$('.obox', grid).forEach(b => { const v = state[b.dataset.s][+b.dataset.i]; b.textContent = v; b.classList.toggle('bad', v === '↑↑' || v === '↓↓'); });
    $$('.sub', grid).forEach(sb => sb.classList.toggle('badsub', bad.has(sb.dataset.s)));
    const cfgObj = {}; ORB_SUBS.forEach(s => { if (A.counts[s]) cfgObj[s] = A.counts[s]; });
    const cfgStr = ORB_SUBS.filter(s => A.counts[s]).map(s => s + supNum(A.counts[s])).join(' ') || '(empty)';
    const Z = +$('#orbT', ctl).value; let verdict = '';
    if (Z) {
      const E = ELEMENTS[Z];
      if (A.total === Z && !A.issues.length && cfgEqual(cfgObj, configOf(Z))) { verdict = `<div class="qfb ok"><b>✓ Correct ground-state diagram for ${E.name}!</b> ${cfgShort(configOf(Z))}</div>`; if (!t.dataset.done) { Progress.rec(U, true); t.dataset.done = Z; } }
      else verdict = `<p class="small">Target: <b>${E.name}</b> needs <b>${Z}</b> electrons. You have placed ${A.total}.</p>`;
      if (t.dataset.done && +t.dataset.done !== Z) delete t.dataset.done;
    }
    out.innerHTML = `<div class="card"><div class="small muted">Configuration from your boxes</div><div class="big" style="font-size:1.25rem;overflow-wrap:anywhere">${cfgStr}</div><div class="small muted">${A.total} electron${A.total === 1 ? '' : 's'}</div></div>
      ${A.issues.length ? `<div class="qfb no"><b>Rule check</b><ul class="why">${A.issues.map(x => `<li>${x.msg}</li>`).join('')}</ul></div>` : A.total ? '<p class="small" style="color:var(--good);font-weight:700">✓ No rule violations.</p>' : ''}${verdict}`;
  }
  draw();
}
/* ---------- configuration practice ---------- */
const PRAC_Z = []; for (let z = 1; z <= 56; z++) if (!EXCEPT_Z.has(z)) PRAC_Z.push(z);
const IONS = [['O', -2], ['F', -1], ['N', -3], ['S', -2], ['Cl', -1], ['P', -3], ['Na', 1], ['Mg', 2], ['Al', 3], ['K', 1], ['Ca', 2], ['Fe', 2], ['Fe', 3], ['Zn', 2], ['Cu', 1], ['Cu', 2], ['Mn', 2], ['Co', 2], ['Ni', 2], ['Cr', 3], ['Sc', 3], ['Ti', 4], ['Ga', 3], ['Br', -1], ['Se', -2], ['Sr', 2], ['Sn', 2], ['I', -1], ['Li', 1], ['Ba', 2]];
function checkCfgAnswer(v, target, { needCore = null, allowFull = true } = {}) {
  const r = parseCfg(v); if (r.err) return { ok: false, msg: r.err };
  if (!cfgEqual(r.cfg, target)) { const n = cfgCount(r.cfg), N = cfgCount(target); return { ok: false, msg: n !== N ? `Your configuration has ${n} electrons; it should have ${N}.` : 'Right number of electrons, but the sublevels are not filled correctly.' }; }
  if (needCore) { if (!r.core) return { ok: false, msg: `The electrons are right, but use noble-gas shorthand starting with [${needCore}].` }; if (r.core !== needCore) return { ok: false, msg: `The electrons are right, but use the nearest noble gas, [${needCore}].` }; }
  return { ok: true };
}
const cfgModes = {
  full() { const Z = pick(PRAC_Z.filter(z => z <= 38)); const E = ELEMENTS[Z], c = configOf(Z); return { type: 'text', q: `Write the <b>full</b> electron configuration for <b>${E.name} (${E.sym}, Z = ${Z})</b>.`, placeholder: 'e.g. 1s2 2s2 2p6', check: v => checkCfgAnswer(v, c), answerText: cfgFull(c), explain: `Fill in Aufbau order until you reach ${Z} electrons:<div class="fbox">${cfgFull(c)}</div>Check: ${Object.values(c).join(' + ')} = ${Z}.` }; },
  short() { const Z = pick(PRAC_Z.filter(z => z > 2)); const E = ELEMENTS[Z], c = configOf(Z); const core = ELEMENTS[nobleCoreFor(Z)].sym; return { type: 'text', q: `Write the <b>noble-gas shorthand</b> configuration for <b>${E.name} (${E.sym}, Z = ${Z})</b>.`, placeholder: 'e.g. [Ne] 3s2 3p4', check: v => checkCfgAnswer(v, c, { needCore: core }), answerText: cfgShort(c), explain: `The noble gas before ${E.sym} is ${core} (Z = ${BYSYM[core].Z}). Put [${core}] in brackets, then add the remaining ${Z - BYSYM[core].Z} electrons:<div class="fbox">${cfgShort(c)}</div>` }; },
  identify() { const Z = pick(PRAC_Z); const E = ELEMENTS[Z], c = configOf(Z); const shown = Math.random() < 0.5 ? cfgFull(c) : cfgShort(c); return { type: 'text', q: `Which element has the configuration <b class="mono">${shown}</b>?`, placeholder: 'symbol or name', check: v => v.trim() === E.sym || v.trim().toLowerCase() === E.name.toLowerCase(), answerText: `${E.name} (${E.sym})`, explain: `Count the electrons: ${Object.values(c).join(' + ')} = ${Z}. Z = ${Z} is ${E.name}. Or find it on the table: the last sublevel (${Object.keys(c).pop()}) tells you the block and row.` }; },
  invalid() {
    const zs = sample(PRAC_Z.filter(z => z >= 5 && z <= 38), 4); const good = zs.slice(0, 3).map(z => cfgFull(configOf(z)));
    const base = configOf(zs[3]); const keys = Object.keys(base); let bad, why;
    const kind = ri(1, 3);
    if (kind === 1) { const k = pick(keys.filter(x => base[x] === CAP[x[1]])) || keys[0]; const parts = keys.map(x => x === k ? `${x}${supNum(CAP[x[1]] + 1)}` : `${x}${supNum(base[x])}`); bad = parts.join(' '); why = `${k} would hold ${CAP[k[1]] + 1} electrons, but a${k[1] === 's' ? 'n s' : ' ' + k[1]} sublevel holds at most ${CAP[k[1]]}.`; }
    else if (kind === 2) { const fake = pick(['1p', '2d', '3f']); const repl = { '1p': '2s', '2d': '2p', '3f': '3d' }[fake]; if (base[repl]) { bad = keys.map(x => x === repl ? `${fake}${supNum(base[x])}` : `${x}${supNum(base[x])}`).join(' '); } else { bad = `1s² ${fake}${supNum(2)}`; } why = `There is no ${fake} sublevel. Level n has only n sublevels: n = 1 has s only, n = 2 has s and p, and n = 3 has s, p, d.`; }
    else { bad = '1s³ 2s² 2p' + supNum(ri(1, 5)); why = 'An s sublevel (one orbital) holds at most 2 electrons.'; }
    return MC('Which electron configuration is <b>impossible</b>?', [`<span class="mono">${bad}</span>`, ...good.map(g => `<span class="mono">${g}</span>`)], `${why} The other three are valid ground-state configurations.`);
  },
  ion() { const [s, q] = pick(IONS); const E = BYSYM[s], c = ionConfig(E.Z, q); const neutral = configOf(E.Z);
    return { type: 'text', q: `Write the electron configuration for <b>${ionSym(s, q)}</b> (full or noble-gas shorthand).`, placeholder: 'e.g. [Ar] 3d5', check: v => checkCfgAnswer(v, c), answerText: `${ionShort(c)}  =  ${cfgFull(c)}`,
      explain: `Neutral ${s}: ${cfgShort(neutral)} (${E.Z} e⁻).<br>${q > 0 ? `Lose ${q} electron${q > 1 ? 's' : ''} from the <b>highest energy level first</b>${E.group >= 3 && E.group <= 12 ? ' (4s/5s before 3d/4d!)' : ''}.` : `Gain ${-q} electron${q < -1 ? 's' : ''} into the next open sublevel.`}<div class="fbox">${ionSym(s, q)}: ${ionShort(c)} = ${cfgFull(c)} (${E.Z - q} e⁻)</div>${cfgCount(c) === 10 || cfgCount(c) === 18 || cfgCount(c) === 36 || cfgCount(c) === 2 ? `It is isoelectronic with ${ELEMENTS[cfgCount(c)].name}.` : ''}` }; },
  excited() {
    const Z = pick(PRAC_Z.filter(z => z >= 3 && z <= 20)); const E = ELEMENTS[Z]; const g = configOf(Z); const keys = Object.keys(g); const kind = ri(0, 2); let c, ans, why;
    if (kind === 0) { c = g; ans = 0; why = 'Every sublevel fills in Aufbau order and none is over capacity, so this is the ground state.'; }
    else if (kind === 1) { c = Object.assign({}, g); const last = keys[keys.length - 1]; const nxt = AUFBAU[AUFBAU.indexOf(last) + 1]; const from = keys.length > 1 && Math.random() < 0.5 ? keys[keys.length - 2] : last; c[from]--; if (!c[from]) delete c[from]; c[nxt] = (c[nxt] || 0) + 1; c = cleanCfg(c); ans = 1; why = `An electron from ${from} has jumped up to ${nxt} before the lower sublevel was full. The electron count (${Z}) is right and no sublevel is over capacity, so it is an <b>excited state</b>. It will release energy (light) when it falls back.`; }
    else { c = Object.assign({}, g); const k = keys.find(x => x[1] === 's' && c[x] === 2) || keys[0]; c[k] = 3; const last = keys[keys.length - 1]; c[last]--; if (!c[last]) delete c[last]; ans = 2; why = `${k}³ is impossible: an s sublevel holds at most 2 electrons.`; }
    const shown = AUFBAU.filter(s => c[s]).map(s => `${s}${supNum(c[s])}`).join(' ');
    return { type: 'mc', noShuffle: true, q: `This configuration has ${Z} electrons (${E.name}): <b class="mono">${shown}</b>. It is…`, choices: ['Ground state', 'Excited state', 'Impossible'], answer: ans, explain: why + `<br>Ground state of ${E.sym}: ${cfgFull(g)}` };
  }
};
const CFG_LABEL = { mix: 'Mixed', full: 'Full config', short: 'Noble-gas shorthand', identify: 'Identify element', invalid: 'Spot the impossible', ion: 'Ion configs', excited: 'Excited states' };
function cfgMixed() { return cfgModes[pick(Object.keys(cfgModes))](); }
function toolConfig(box) {
  const t = tool(box, 'Configuration practice', 'Type answers like <span class="formula">1s2 2s2 2p6</span> or <span class="formula">[Ar] 4s2 3d6</span>. Superscripts and ^ also work, and either order (4s before 3d or 3d before 4s) is accepted.');
  const seg = el(`<div class="seg" style="margin-bottom:12px">${Object.entries(CFG_LABEL).map(([k, l], i) => `<button class="btn sm${i ? '' : ' on'}" type="button" data-m="${k}">${l}</button>`).join('')}</div>`);
  const area = el('<div></div>'); t.append(seg, area);
  function go(m) { area.innerHTML = ''; Drill(area, m === 'mix' ? cfgMixed : cfgModes[m], U); }
  seg.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('[data-m]', seg).forEach(x => x.classList.toggle('on', x === b)); go(b.dataset.m); };
  go('mix');
}
/* ---------- interactive periodic table ---------- */
function toolPTable(box) {
  const t = tool(box, 'Interactive periodic table', 'Tap any element for its configuration, valence electrons, group name, and block. Switch the color layer to see regions, blocks, or metals vs. nonmetals.');
  const seg = el(`<div class="seg" style="margin-bottom:10px"><button class="btn sm on" type="button" data-l="cat">Regions / families</button><button class="btn sm" type="button" data-l="block">Blocks (s p d f)</button><button class="btn sm" type="button" data-l="kind">Metal / nonmetal / metalloid</button><button class="btn sm" type="button" data-l="none">No color</button></div>`);
  t.appendChild(seg);
  let layer = 'cat';
  const info = el(`<div class="card" style="margin-top:12px"></div>`);
  const tbl = PTable(t, { style: e => { if (layer === 'none') return {}; const key = layer === 'cat' ? e.catKey : layer === 'block' ? e.block : e.kind; const c = PT_COLORS[layer][key][0]; return { bg: c + '55' }; }, onPick: e => showInfo(e) });
  const leg = el('<div class="legend"></div>'); t.append(leg, info);
  function legend() { leg.innerHTML = layer === 'none' ? '' : Object.values(PT_COLORS[layer]).map(([c, l]) => `<span><i style="background:${c}55"></i>${l}</span>`).join(''); }
  seg.onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; layer = b.dataset.l; $$('[data-l]', seg).forEach(x => x.classList.toggle('on', x === b)); tbl.refresh(); legend(); };
  function showInfo(e) {
    const c = configOf(e.Z); const v = valenceE(e);
    const exc = EXC[e.Z] ? `<p class="small" style="color:var(--warn)"><b>Exception:</b> the simple Aufbau order would predict a different configuration. ${[24, 29, 42, 47, 79].includes(e.Z) ? 'A half-filled or filled d sublevel is extra stable.' : ''}</p>` : '';
    info.innerHTML = `<div class="row" style="align-items:flex-start;gap:16px"><div class="elem" style="--uc:${PT_COLORS.cat[e.catKey][0]};--uc-soft:${PT_COLORS.cat[e.catKey][0]}33;flex:none"><span class="z">${e.Z}</span><span class="sy">${e.sym}</span><span class="ms">${e.mass}</span></div>
      <dl class="kv grow"><dt>Name</dt><dd>${e.name}</dd><dt>Family</dt><dd>${e.cat}</dd><dt>Group / period</dt><dd>${e.group ? `Group ${e.group}` : 'f-block (no group number)'} · Period ${e.period}</dd><dt>Block</dt><dd>${e.block}-block</dd><dt>Type</dt><dd>${e.kind}</dd>
      <dt>Configuration</dt><dd class="mono">${e.Z <= 54 ? cfgFull(c) + '<br>' : ''}${cfgShort(c)}</dd><dt>Valence e⁻</dt><dd>${v != null ? `${v} (outermost s + p electrons)` : e.block === 'd' ? 'Transition metal: usually 2 outer s electrons, and d electrons can also take part' : 'f-block: varies'}</dd>
      ${e.en ? `<dt>Electronegativity</dt><dd>${e.en}</dd>` : ''}${e.ie ? `<dt>1st ionization energy</dt><dd>${e.ie} kJ/mol</dd>` : ''}${e.rad ? `<dt>Atomic radius</dt><dd>${e.rad} pm</dd>` : ''}</dl></div>${exc}`;
  }
  legend(); tbl.select(26);
}
/* ---------- trend heat map ---------- */
const TRENDS = {
  rad: { name: 'Atomic radius', unit: 'pm', key: 'rad', across: 'decreases →', down: 'increases ↓', why: '<b>Across a period</b> protons are added but the electrons stay in the same energy level, and inner-electron shielding barely changes. The greater effective nuclear charge pulls the electron cloud in, so the radius <b>shrinks</b>.<br><b>Down a group</b> each period adds a new energy level farther from the nucleus, and more inner electrons shield the outer ones, so the radius <b>grows</b>.<br><b>Ions:</b> cations are smaller than their atoms (they lose electrons, often a whole level, and repulsion drops). Anions are larger (added electrons repel, and the nuclear charge is unchanged).' },
  ie: { name: 'First ionization energy', unit: 'kJ/mol', key: 'ie', across: 'increases →', down: 'decreases ↓', why: 'Ionization energy is the energy needed to <b>remove</b> the outermost electron from a gaseous atom.<br><b>Across</b>: more nuclear charge and a smaller radius hold electrons tighter, so IE <b>increases</b> (noble gases are highest).<br><b>Down</b>: the outer electron is farther away and more shielded, so it is easier to remove and IE <b>decreases</b>.<br><i>Honors exceptions:</i> B < Be (the 2p electron is shielded by 2s) and O < N (the first paired 2p electron repels its partner).' },
  ea: { name: 'Electron affinity (energy released)', unit: 'kJ/mol', key: 'ea', across: 'generally increases →', down: 'generally decreases ↓', why: 'Electron affinity is the energy change when a gaseous atom <b>gains</b> an electron. Here bigger numbers mean more energy is released, which is a stronger attraction for an added electron.<br><b>Across</b>: atoms closer to a full octet attract electrons more, and halogens release the most.<br><b>Down</b>: the added electron sits farther from the nucleus, so less energy is released.<br><i>Irregular:</i> groups 2, 15, and 18 are near zero (gray = anion unstable), and Cl (349) releases slightly more than F (328) because fluorine’s tiny 2p level is crowded.' },
  en: { name: 'Electronegativity (Pauling)', unit: '', key: 'en', across: 'increases →', down: 'decreases ↓', why: 'Electronegativity is an atom’s ability to <b>attract shared electrons in a bond</b>.<br><b>Across</b>: more nuclear charge and a smaller radius mean a stronger pull, so EN <b>increases</b>. Fluorine is highest at 3.98.<br><b>Down</b>: bonding electrons are farther away and more shielded, so EN <b>decreases</b>. Cs and Fr are lowest.<br>Noble gases are usually left out because they rarely form bonds.' }
};
function toolTrends(box) {
  const t = tool(box, 'Trend heat-map explorer', 'Switch properties to recolor the table (pale = low, dark = high). The arrows show the general direction of each trend.');
  const seg = el(`<div class="seg" style="margin-bottom:10px">${Object.entries(TRENDS).map(([k, v], i) => `<button class="btn sm${i ? '' : ' on'}" type="button" data-k="${k}">${v.name.split(' (')[0]}</button>`).join('')}<label class="row small" style="margin-left:6px"><input type="checkbox" id="trVals" checked> show values</label></div>`);
  const arrows = el(`<div class="row small" style="margin-bottom:6px;gap:16px"></div>`);
  t.append(seg, arrows);
  let k = 'rad';
  const val = e => { const v = e[TRENDS[k].key]; if (v == null) return null; if (k === 'ea' && v < 0) return 0; if (k === 'en' && e.group === 18) return null; return v; };
  function range() { let lo = 1e9, hi = -1e9; for (let Z = 1; Z <= 118; Z++) { const v = val(ELEMENTS[Z]); if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } return [lo, hi]; }
  let R = range();
  const tbl = PTable(t, {
    content: e => { const v = val(e); return `<span class="zz">${e.Z}</span><b>${e.sym}</b>${$('#trVals') && $('#trVals').checked && v != null ? `<span class="vv">${k === 'ea' && e.ea < 0 ? '≈0' : v}</span>` : ''}`; },
    style: e => { const v = val(e); if (v == null) return { dim: true }; if (k === 'ea' && e.ea < 0) return { bg: '#9aa3b2', fg: '#10151f' }; const tt = (v - R[0]) / (R[1] - R[0]); const bg = heat(tt); return { bg, fg: lum(bg) > 0.3 ? '#10151f' : '#ffffff' }; },
    onPick: e => { const v = e[TRENDS[k].key]; pickInfo.innerHTML = `<b>${e.name}</b>: ${TRENDS[k].name} = ${v == null ? 'no data' : (k === 'ea' && v < 0 ? '≈ 0 (anion unstable)' : `${v} ${TRENDS[k].unit}`)}`; }
  });
  const scale = el(`<div class="row small" style="margin-top:8px"><span>low</span><span style="flex:1;max-width:260px;height:12px;border-radius:6px;background:linear-gradient(90deg,${heat(0)},${heat(0.5)},${heat(1)})"></span><span>high</span><span class="muted" data-range></span></div>`);
  const pickInfo = el(`<p class="small" style="margin-top:6px">Tap an element to read its value.</p>`);
  const expl = el(`<div class="callout" style="margin-top:10px"></div>`);
  t.append(scale, pickInfo, expl);
  function upd() { R = range(); tbl.refresh(); const T = TRENDS[k]; arrows.innerHTML = `<span class="badge">Across a period: ${T.across}</span><span class="badge">Down a group: ${T.down}</span>`; $('[data-range]', scale).textContent = `(${R[0]}–${R[1]} ${T.unit})`; expl.innerHTML = `<h3 style="margin-bottom:6px">${T.name}: why?</h3><p class="small">${T.why}</p>`; }
  seg.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; k = b.dataset.k; $$('[data-k]', seg).forEach(x => x.classList.toggle('on', x === b)); upd(); };
  $('#trVals', seg).onchange = upd; upd();
}
/* ---------- pair games ---------- */
const PAIR_POOL = []; for (let z = 1; z <= 56; z++) { const e = ELEMENTS[z]; if (z > 2 && mainGroup(e)) PAIR_POOL.push(e); }
function trendPredict(a, b, prop) { // returns the element predicted to have the HIGHER value, or null if not comparable
  if (a.period === b.period) { const hiGroup = a.group > b.group ? a : b; return prop === 'rad' ? (hiGroup === a ? b : a) : hiGroup; }
  if (a.group === b.group) { const upper = a.period < b.period ? a : b; return prop === 'rad' ? (upper === a ? b : a) : upper; }
  return null;
}
const ION_PAIRS = [
  ['Fe', 0, 'Fe', 3, 'Cations are smaller than their neutral atoms. Fe³⁺ lost its two 4s electrons (a whole energy level) plus one 3d electron, and the 26 protons pull the remaining 23 electrons in tighter.'],
  ['Fe', 2, 'Fe', 3, 'Fe²⁺ (78 pm) > Fe³⁺ (65 pm): same 26 protons, but Fe³⁺ has one fewer electron, so there is less repulsion and a tighter pull.'],
  ['Cl', -1, 'Cl', 0, 'Anions are larger than their atoms. The extra electron adds repulsion while the nuclear charge (17 p) stays the same.'],
  ['Na', 0, 'Na', 1, 'Na⁺ loses its only 3s electron, so the whole third energy level is gone. Na⁺ is much smaller.'],
  ['S', -2, 'Cl', -1, 'Isoelectronic (18 e⁻ each). S²⁻ has 16 protons and Cl⁻ has 17, so fewer protons pull the same electrons less tightly: S²⁻ (184 pm) > Cl⁻ (181 pm).'],
  ['Na', 1, 'Mg', 2, 'Isoelectronic (10 e⁻). Mg²⁺ has 12 protons vs. 11 for Na⁺, so Mg²⁺ is smaller: Na⁺ 102 pm > Mg²⁺ 72 pm.'],
  ['O', -2, 'F', -1, 'Isoelectronic (10 e⁻). O²⁻ has 8 protons and F⁻ has 9: O²⁻ 140 pm > F⁻ 133 pm.'],
  ['Cl', -1, 'K', 1, 'Isoelectronic (18 e⁻). K⁺ has 19 protons and Cl⁻ only 17: Cl⁻ 181 pm > K⁺ 138 pm.'],
  ['K', 1, 'Ca', 2, 'Isoelectronic (18 e⁻). Ca²⁺ has more protons (20 vs. 19): K⁺ 138 pm > Ca²⁺ 100 pm.'],
  ['Cl', -1, 'F', -1, 'Same charge, same group: Cl⁻ has one more energy level. Cl⁻ 181 pm > F⁻ 133 pm.'],
  ['Mg', 2, 'Al', 3, 'Isoelectronic (10 e⁻). Al³⁺ has 13 protons: Mg²⁺ 72 pm > Al³⁺ 54 pm.'],
  ['N', -3, 'O', -2, 'Isoelectronic (10 e⁻). N³⁻ has only 7 protons: N³⁻ 146 pm > O²⁻ 140 pm.'],
  ['Br', -1, 'Br', 0, 'Anion > atom: an added electron increases repulsion.'],
  ['O', 0, 'O', -2, 'O²⁻ gains two electrons with the same 8 protons, so it is larger.'],
  ['Ca', 0, 'Ca', 2, 'Ca²⁺ loses its 4s level, so the cation is much smaller.'],
  ['S', -2, 'S', 0, 'S²⁻ is larger than S because of the two added electrons.'],
  ['Al', 0, 'Al', 3, 'Al³⁺ loses the entire n = 3 level.'],
  ['Li', 1, 'Na', 1, 'Same charge, one more energy level for Na⁺: Na⁺ 102 pm > Li⁺ 76 pm.'],
  ['Cu', 1, 'Cu', 2, 'Cu⁺ (77 pm) > Cu²⁺ (73 pm): same protons, fewer electrons in Cu²⁺.']
];
function pairQ(prop) {
  if (prop === 'rad' && Math.random() < 0.45) {
    const [s1, q1, s2, q2, why] = pick(ION_PAIRS); const opts = shuffle([[s1, q1], [s2, q2]]);
    const bigger = `${s1}${q1}`; const labels = opts.map(([s, q]) => ionSym(s, q));
    return { type: 'mc', noShuffle: true, q: `Which is <b>larger</b>?`, choices: labels, answer: opts.findIndex(([s, q]) => `${s}${q}` === bigger), explain: why };
  }
  let a, b, hi, tries = 0;
  do { a = pick(PAIR_POOL); b = pick(PAIR_POOL); tries++;
    if (a === b) continue; if (prop !== 'ie' && (a.group === 18 || b.group === 18)) continue;
    const va = a[prop], vb = b[prop]; if (va == null || vb == null) continue;
    hi = trendPredict(a, b, prop); if (!hi) continue;
    const realHi = va > vb ? a : b; if (realHi !== hi) continue; if (Math.abs(va - vb) / Math.max(va, vb) < 0.04) continue; break;
  } while (tries < 500);
  const word = { rad: 'has the larger atomic radius', ie: 'has the higher first ionization energy', en: 'is more electronegative' }[prop];
  const unit = { rad: 'pm', ie: 'kJ/mol', en: '' }[prop];
  const same = a.period === b.period ? `Both are in period ${a.period}` : `Both are in group ${a.group}`;
  const reason = a.period === b.period
    ? (prop === 'rad' ? `${same}: the element farther left has fewer protons pulling on the same energy level, so it is bigger.` : `${same}: the element farther right has more protons pulling on the same energy level (smaller atom), so it holds electrons more tightly.`)
    : (prop === 'rad' ? `${same}: the lower element has more energy levels and more shielding, so it is bigger.` : `${same}: the higher element’s outer electrons are closer to the nucleus and less shielded.`);
  const opts = [a, b];
  return { type: 'mc', noShuffle: true, q: `Which element ${word}?`, choices: opts.map(e => `${e.sym} <span class="muted small">(${e.name})</span>`), answer: opts.indexOf(hi), explain: `${reason}<br>Data: ${a.sym} = ${a[prop]} ${unit}, ${b.sym} = ${b[prop]} ${unit}.` };
}
function toolPairs(box) {
  const t = tool(box, '“Which is bigger?” and “Which is higher?”', 'Compare atoms and ions. Use the trend and the reason: nuclear charge, energy levels, shielding.');
  const seg = el(`<div class="seg" style="margin-bottom:12px"><button class="btn sm on" type="button" data-p="rad">Bigger: atoms & ions</button><button class="btn sm" type="button" data-p="ie">Higher IE</button><button class="btn sm" type="button" data-p="en">Higher EN</button></div>`);
  const area = el('<div></div>'); t.append(seg, area);
  const go = p => { area.innerHTML = ''; Drill(area, () => pairQ(p), U); };
  seg.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; $$('[data-p]', seg).forEach(x => x.classList.toggle('on', x === b)); go(b.dataset.p); };
  go('rad');
}
/* ---------- rank game ---------- */
function toolRank(box) {
  const t = tool(box, 'Drag to rank', 'Put the five elements in order from <b>lowest to highest</b> (top = lowest). Drag them, or use the arrows.');
  const seg = el(`<div class="seg" style="margin-bottom:12px"><button class="btn sm on" type="button" data-p="rad">Atomic radius</button><button class="btn sm" type="button" data-p="ie">Ionization energy</button><button class="btn sm" type="button" data-p="ea">Electron affinity</button><button class="btn sm" type="button" data-p="en">Electronegativity</button><button class="btn sm" type="button" data-new>New set</button></div>`);
  const area = el('<div></div>'); t.append(seg, area); let prop = 'rad';
  function deal() {
    area.innerHTML = '';
    const pool = PAIR_POOL.filter(e => e[prop] != null && !(prop === 'ea' && e.ea < 0) && !(prop !== 'ie' && e.group === 18));
    let set; for (let k = 0; k < 400; k++) { set = sample(pool, 5); const v = set.map(e => e[prop]).sort((a, b) => a - b); if (v.every((x, i) => !i || (x - v[i - 1]) / x > 0.06)) break; }
    const nm = { rad: 'atomic radius', ie: 'first ionization energy', ea: 'electron affinity (energy released)', en: 'electronegativity' }[prop], u = { rad: ' pm', ie: ' kJ/mol', ea: ' kJ/mol', en: '' }[prop];
    Ranker(area, { prompt: `Order by increasing <b>${nm}</b>:`, uid: U, items: set.map(e => ({ label: `${e.sym} <span class="small muted">${e.name}</span>`, value: e[prop], show: e[prop] + u })), reveal: ok => `${TRENDS[prop].name}: across a period ${TRENDS[prop].across}, down a group ${TRENDS[prop].down}.${prop === 'ea' ? ' Electron affinity has many exceptions, so trust the data.' : ''} ${ok ? '' : 'Use the shown values to fix your order.'}` });
  }
  seg.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { prop = b.dataset.p; $$('[data-p]', seg).forEach(x => x.classList.toggle('on', x === b)); } deal(); };
  deal();
}
/* ---------- isoelectronic finder ---------- */
const ISO_SETS = { 2: [['He', 0], ['Li', 1], ['Be', 2], ['H', -1]], 10: [['Ne', 0], ['Na', 1], ['Mg', 2], ['Al', 3], ['F', -1], ['O', -2], ['N', -3]], 18: [['Ar', 0], ['K', 1], ['Ca', 2], ['Sc', 3], ['Cl', -1], ['S', -2], ['P', -3]], 28: [['Ni', 0], ['Cu', 1], ['Zn', 2], ['Ga', 3]], 36: [['Kr', 0], ['Rb', 1], ['Sr', 2], ['Y', 3], ['Br', -1], ['Se', -2], ['As', -3]] };
function isoQ() {
  const n = pick([10, 18, 36, 10, 18, 2, 28]); const same = shuffle(ISO_SETS[n]); const target = same[0]; const corr = same.slice(1, 1 + ri(2, 4));
  const others = shuffle(Object.entries(ISO_SETS).filter(([k]) => +k !== n).flatMap(([, v]) => v)).slice(0, 8 - corr.length);
  // add tricky near-misses: same element, different charge
  const choices = shuffle([...corr, ...others]); const answers = choices.map((c, i) => corr.includes(c) ? i : -1).filter(i => i >= 0);
  const eCount = ([s, q]) => BYSYM[s].Z - q;
  return { type: 'multi', noShuffle: true, q: `Select <b>all</b> species that are isoelectronic with <b>${ionSym(...target)}</b> (${n} electrons).`, choices: choices.map(c => ionSym(...c)), answers,
    explain: `Isoelectronic means the same number of electrons. Electrons = Z − charge:<br>${choices.map(c => `${ionSym(...c)}: ${BYSYM[c[0]].Z} − (${c[1] > 0 ? '+' : ''}${c[1]}) = <b>${eCount(c)}</b>`).join(' · ')}` };
}
function toolIso(box) {
  const t = tool(box, 'Isoelectronic finder', 'Species with the same number of electrons (and the same configuration) are <b>isoelectronic</b>. Electrons = Z − charge. Example: Na⁺, Mg²⁺, F⁻, O²⁻ all have 10 e⁻ like Ne.');
  Drill(t, isoQ, U);
}
/* ---------- sublevel capacity quiz ---------- */
function capQ() {
  const v = ri(1, 10);
  if (v === 1) { const s = pick(['2s', '3p', '3d', '4f', '4d', '5p', '6s', '5f']); return { type: 'num', q: `How many electrons can the <b>${s}</b> sublevel hold?`, answer: CAP[s[1]], unit: 'e⁻', explain: `${s[1]} sublevels have ${CAP[s[1]] / 2} orbital${s[1] === 's' ? '' : 's'} × 2 electrons each = ${CAP[s[1]]}. (s 2, p 6, d 10, f 14)`, show: CAP[s[1]] + ' electrons' }; }
  if (v === 2) { const n = ri(1, 4); return { type: 'num', q: `What is the maximum number of electrons in energy level <b>n = ${n}</b>?`, answer: 2 * n * n, unit: 'e⁻', explain: `<div class="fbox">max e⁻ = 2n² = 2(${n})² = ${2 * n * n}</div>`, show: `${2 * n * n}` }; }
  if (v === 3) { const s = pick(['s', 'p', 'd', 'f']); return { type: 'num', q: `How many orbitals are in a <b>${s}</b> sublevel?`, answer: CAP[s] / 2, explain: 's = 1, p = 3, d = 5, f = 7 orbitals.', show: `${CAP[s] / 2}` }; }
  if (v === 4) { const n = ri(1, 4); return { type: 'num', q: `How many orbitals are in energy level <b>n = ${n}</b>?`, answer: n * n, explain: `<div class="fbox">orbitals = n² = ${n * n}</div>${['s', 's + p', 's + p + d', 's + p + d + f'][n - 1]} = ${[1, 4, 9, 16][n - 1]}`, show: `${n * n}` }; }
  if (v === 5) { const s = pick(['p', 'd', 'f']); const lo = { p: 2, d: 3, f: 4 }[s]; return { type: 'num', q: `What is the lowest energy level that has <b>${s}</b> orbitals?`, answer: lo, explain: `Level n has n sublevels: n = 1 (s), n = 2 (s, p), n = 3 (s, p, d), n = 4 (s, p, d, f). So ${s} first appears at n = ${lo}.`, show: `n = ${lo}` }; }
  if (v === 6) { const fake = pick(['2d', '1p', '3f']); return MC('Which sublevel does <b>not</b> exist?', [fake, ...sample(['4f', '3d', '2p', '5s', '4d', '6p'], 3)], `${fake} is impossible: level ${fake[0]} contains only ${['s', 's and p', 's, p and d'][+fake[0] - 1]}.`); }
  if (v === 7) return MC('What is the maximum number of electrons in one orbital?', ['2, with opposite spins', '1', '6', '8'], 'Pauli exclusion principle: an orbital holds at most two electrons, and they must have opposite spins.');
  if (v === 8) { const [a, b] = pick([['4s', '3d'], ['3p', '4s'], ['5s', '4d'], ['3d', '4p'], ['6s', '4f'], ['2p', '3s']]); return MC(`In Aufbau order, which sublevel fills right after <b>${a}</b>?`, [b, ...sample(AUFBAU.filter(x => x !== b && x !== a), 3)], `Aufbau order: ${AUFBAU.slice(0, 15).join(' → ')}. Notice that 4s fills before 3d because it is lower in energy.`); }
  if (v === 9) return pick([MC('The shape of an s orbital is…', ['a sphere', 'a dumbbell', 'a cloverleaf', 'a ring'], 's orbitals are spherical. p orbitals are dumbbells. Most d orbitals are cloverleaf-shaped.'), MC('The shape of a p orbital is…', ['a dumbbell (two lobes)', 'a sphere', 'a cloverleaf', 'a cube'], 'Each of the three p orbitals (pₓ, p_y, p_z) has two lobes on one axis.')]);
  const n = ri(1, 4); return { type: 'num', q: `How many sublevels are in energy level <b>n = ${n}</b>?`, answer: n, explain: `The number of sublevels equals n. n = ${n}: ${['s', 's, p', 's, p, d', 's, p, d, f'][n - 1]}.`, show: `${n}` };
}
function toolCap(box) {
  const t = tool(box, 'Sublevel capacity quiz', 'Orbitals per sublevel: s 1, p 3, d 5, f 7. Two electrons per orbital. Level n has n sublevels, n² orbitals, and 2n² electrons.');
  Drill(t, capQ, U);
}
const ideas = `
<div class="idea"><h3>Energy levels, sublevels, orbitals</h3><ul><li>Principal energy level <b>n</b> = 1, 2, 3… Level n has n sublevels, n² orbitals, and holds up to <b>2n²</b> electrons.</li><li>Sublevels: <b>s</b> (1 orbital, 2 e⁻, sphere), <b>p</b> (3 orbitals, 6 e⁻, dumbbells), <b>d</b> (5, 10 e⁻), <b>f</b> (7, 14 e⁻).</li><li>An orbital is a region of high probability for finding an electron, and holds at most 2 electrons.</li></ul></div>
<div class="idea"><h3>Three rules for filling</h3><ul><li><b>Aufbau</b>: fill the lowest-energy sublevel first: 1s 2s 2p 3s 3p <b>4s 3d</b> 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p.</li><li><b>Pauli exclusion</b>: at most 2 electrons per orbital, with opposite spins (↑↓).</li><li><b>Hund’s rule</b>: in a sublevel, put one electron in each orbital (same spin) before pairing.</li></ul></div>
<div class="idea"><h3>Writing configurations</h3><ul><li>Full: S (16) = 1s² 2s² 2p⁶ 3s² 3p⁴</li><li>Noble-gas shorthand: S = [Ne] 3s² 3p⁴ (use the noble gas from the previous row).</li><li><b>Exceptions</b>: Cr = [Ar] 4s¹ 3d⁵, Cu = [Ar] 4s¹ 3d¹⁰ (half-filled or filled d is extra stable).</li><li><b>Excited state</b>: correct total, but an electron sits in a higher sublevel before a lower one is full (e.g., 1s² 2s¹ 2p¹ for Be).</li></ul></div>
<div class="idea"><h3>Ions and isoelectronic species</h3><ul><li><b>Anions</b>: add electrons to the next open sublevel. O²⁻ = 1s² 2s² 2p⁶.</li><li><b>Cations</b>: remove from the <b>highest n first</b>. For transition metals, 4s goes before 3d: Fe = [Ar] 4s² 3d⁶ → Fe²⁺ = [Ar] 3d⁶ → Fe³⁺ = [Ar] 3d⁵.</li><li><b>Isoelectronic</b>: same number of electrons (N³⁻, O²⁻, F⁻, Ne, Na⁺, Mg²⁺, Al³⁺ all have 10).</li></ul></div>
<div class="idea"><h3>Valence electrons and Lewis dots</h3><ul><li>Valence electrons = electrons in the outermost energy level (highest n, s + p).</li><li>Main groups: group 1 → 1, group 2 → 2, groups 13–18 → group − 10 (He has 2).</li><li>Elements in the same group have the same number of valence electrons, so they have similar chemistry.</li></ul></div>
<div class="idea"><h3>Organization of the table</h3><ul><li><b>Periods</b> (rows) = energy levels being filled. <b>Groups</b> (columns) = families with the same valence configuration.</li><li><b>Blocks</b>: s (groups 1–2 + He), p (13–18), d (3–12, transition metals), f (lanthanides and actinides, inner transition metals).</li><li>Families: alkali metals (1), alkaline earth metals (2), halogens (17), noble gases (18).</li><li>Metals are on the left and center, nonmetals on the upper right, and metalloids (B, Si, Ge, As, Sb, Te) sit along the staircase.</li></ul></div>
<div class="idea"><h3>Periodic trends</h3><div class="tscroll"><table class="t"><tr><th>Property</th><th>Across →</th><th>Down ↓</th></tr><tr><td>Atomic radius</td><td>decreases</td><td>increases</td></tr><tr><td>Ionization energy</td><td>increases</td><td>decreases</td></tr><tr><td>Electron affinity</td><td>increases (more released)</td><td>decreases</td></tr><tr><td>Electronegativity</td><td>increases</td><td>decreases</td></tr></table></div>
<p><b>Why:</b> across a period the <b>nuclear charge</b> increases while electrons fill the same <b>energy level</b> with similar <b>shielding</b>, so electrons are pulled closer and held tighter. Down a group, each new energy level and the extra inner-electron shielding put the outer electrons farther away and hold them more loosely.</p><p><b>Ionic radius</b>: cation < parent atom and anion > parent atom. In an isoelectronic series, more protons means a smaller ion.</p></div>`;
const cards = [
  ['Energy level (n)', 'Principal shell. It holds up to 2n² electrons.'], ['Sublevel', 's, p, d, or f subdivision of an energy level.'], ['Orbital', 'Region of space where an electron is likely found. It holds at most 2 e⁻.'],
  ['Aufbau principle', 'Electrons fill the lowest-energy orbitals first.'], ['Pauli exclusion principle', 'An orbital holds at most 2 electrons, and they must have opposite spins.'], ['Hund’s rule', 'Electrons occupy each orbital of a sublevel singly, with parallel spins, before pairing.'],
  ['Electron configuration', 'Notation showing how electrons are arranged in sublevels (1s² 2s² 2p⁶…).'], ['Noble-gas shorthand', 'Configuration that uses the previous noble gas in brackets for the core: [Ne] 3s² 3p⁴.'], ['Excited state', 'An atom with an electron in a higher-energy orbital than in the ground state.'],
  ['Ground state', 'The lowest-energy electron arrangement of an atom.'], ['Valence electrons', 'Electrons in the outermost energy level. They are involved in bonding.'], ['Isoelectronic', 'Having the same number of electrons (e.g., Na⁺, Ne, F⁻).'],
  ['Period', 'A horizontal row of the periodic table.'], ['Group (family)', 'A vertical column. Members have similar properties and the same valence-electron count.'], ['Alkali metals', 'Group 1 (not H). Very reactive, with 1 valence electron, and form +1 ions.'],
  ['Alkaline earth metals', 'Group 2. 2 valence electrons, form +2 ions.'], ['Halogens', 'Group 17. 7 valence electrons, reactive nonmetals, form −1 ions.'], ['Noble gases', 'Group 18. Full outer level, very unreactive.'],
  ['Transition metals', 'd-block, groups 3–12.'], ['Inner transition metals', 'f-block: lanthanides and actinides.'], ['Metalloids', 'Elements with properties between metals and nonmetals: B, Si, Ge, As, Sb, Te.'],
  ['Atomic radius', 'Half the distance between the nuclei of two bonded identical atoms. Decreases across a period and increases down a group.'], ['Ionization energy', 'Energy needed to remove an electron from a gaseous atom. Increases across a period and decreases down a group.'],
  ['Electron affinity', 'Energy change when a gaseous atom gains an electron. Halogens release the most.'], ['Electronegativity', 'Ability of an atom to attract shared electrons in a bond. F is highest (3.98).'],
  ['Shielding', 'Inner electrons reduce the nuclear pull felt by outer electrons.'], ['Effective nuclear charge', 'Net positive charge felt by valence electrons. It increases across a period.']
];
const quiz = [
  cfgModes.full, cfgModes.short, cfgModes.identify, cfgModes.invalid, cfgModes.ion, cfgModes.excited, capQ, capQ, isoQ,
  () => pairQ('rad'), () => pairQ('ie'), () => pairQ('en'),
  S('Which electron configuration shows a violation of <b>Hund’s rule</b>?', ['2p: [↑↓][ ][ ]', '2p: [↑][↑][ ]', '2p: [↑][↑][↑]', '2p: [↑↓][↑][↑]'], 'Hund’s rule: each p orbital gets one electron before any pairing. Pairing while orbitals are empty violates it.'),
  S('Why does atomic radius decrease across a period?', ['Increasing nuclear charge pulls electrons in the same energy level closer', 'More energy levels are added', 'Shielding increases greatly', 'Electrons repel more'], 'Same energy level, more protons, similar shielding → a stronger pull.'),
  S('Why does ionization energy decrease down a group?', ['Outer electrons are farther from the nucleus and more shielded', 'Nuclear charge decreases', 'Atoms have fewer electrons', 'Atoms get smaller'], 'More energy levels → the outer electron is farther away and shielded by inner electrons, so it is easier to remove.'),
  S('Which element has the highest electronegativity?', ['Fluorine', 'Oxygen', 'Chlorine', 'Cesium'], 'F = 3.98, the top of the table (noble gases aside).'),
  S('Which family has a full valence shell (ns² np⁶)?', ['Noble gases', 'Halogens', 'Alkali metals', 'Alkaline earth metals'], 'Group 18: very stable and unreactive.'),
  S('How many valence electrons does a phosphorus atom have?', ['5', '3', '15', '2'], 'P = [Ne] 3s² 3p³. Outer level n = 3: 2 + 3 = 5.'),
  S('Which removes electrons first when Fe forms Fe²⁺?', ['4s', '3d', '3p', 'It doesn’t matter'], 'Electrons leave from the highest energy level (n = 4) first: [Ar] 4s² 3d⁶ → [Ar] 3d⁶.'),
  S('Which element is a metalloid?', ['Silicon', 'Sulfur', 'Sodium', 'Scandium'], 'Metalloids: B, Si, Ge, As, Sb, Te.'),
  S('The element in period 4, group 17 is…', ['Bromine', 'Chlorine', 'Iodine', 'Krypton'], 'Period 4 row, halogen column → Br.')
];
UNITS.push({ id: U, num: 3, sym: 'Ep', name: 'Electrons and the Periodic Table', blurb: 'Configurations, orbital diagrams, ions, table organization, periodic trends.', ideas, cards, quiz,
  tools: [
    { id: 'orbitals', name: 'Orbital filling diagram', desc: 'Place arrows; Pauli/Hund/Aufbau checker', render: toolOrbitals },
    { id: 'configs', name: 'Configuration practice', desc: '6 modes: full, shorthand, ions…', render: toolConfig },
    { id: 'table', name: 'Interactive periodic table', desc: 'Tap any element; color layers', render: toolPTable },
    { id: 'trends', name: 'Trend heat map', desc: 'Radius, IE, EA, EN with why', render: toolTrends },
    { id: 'pairs', name: 'Which is bigger?', desc: 'Atoms & ions; higher IE/EN pairs', render: toolPairs },
    { id: 'rank', name: 'Drag to rank', desc: 'Order 5 elements by a trend', render: toolRank },
    { id: 'iso', name: 'Isoelectronic finder', desc: 'Pick species with equal electrons', render: toolIso },
    { id: 'capacity', name: 'Sublevel capacity quiz', desc: 'Orbitals, electrons, 2n²', render: toolCap }
  ] });
})();

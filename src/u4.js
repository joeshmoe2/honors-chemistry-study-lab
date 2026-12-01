/* ======================= UNIT 4 — CHEMICAL BONDING ======================= */
(() => {
const U = 'u4';
/* Temporarily hidden: hybridization and sigma/pi bonds. Set to true to bring them all back. */
const SHOW_HYB_SIGPI = false;
/* Temporarily hidden: bond angles. Set to true to bring them back. */
const SHOW_ANGLES = false;
const VAL = { H: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7, P: 5, S: 6, Cl: 7, Br: 7, I: 7, Xe: 8, Si: 4 };
/* ---------- valence electron counter ---------- */
function toolValence(box) {
  const t = tool(box, 'Valence electron counter', 'Pick a main-group element. Its configuration is shown with the <b>valence electrons</b> (outermost energy level) highlighted, plus its Lewis dot symbol.');
  const opts = []; for (let z = 1; z <= 56; z++) { const e = ELEMENTS[z]; if (z <= 2 || (e.group && (e.group <= 2 || e.group >= 13))) opts.push([z, `${e.sym} (${z}) ${e.name}`]); }
  const ctl = el(`<label class="row small">Element ${selectHTML('valZ', opts, 16)}</label>`);
  const out = el('<div style="margin-top:12px"></div>'); t.append(ctl, out);
  function draw() {
    const e = ELEMENTS[+$('#valZ', ctl).value]; const c = configOf(e.Z); const maxN = Math.max(...Object.keys(c).map(s => +s[0])); const v = valenceE(e);
    const parts = AUFBAU.filter(s => c[s]).map(s => +s[0] === maxN && 'sp'.includes(s[1]) ? `<mark style="background:var(--uc-soft);color:var(--fg);border:2px solid var(--uc);border-radius:6px;padding:0 3px;font-weight:700">${s}${supNum(c[s])}</mark>` : `<span>${s}${supNum(c[s])}</span>`).join(' ');
    const ion = COMMON_IONS[e.sym] ? COMMON_IONS[e.sym].filter(q => (e.group <= 2 && q > 0) || (e.group >= 13 && q !== 0) || e.Z === 1) : [];
    out.innerHTML = `<div class="split"><div class="stack"><div class="big mono" style="font-size:1.25rem;overflow-wrap:anywhere">${parts}</div>
      <p>Highest energy level: <b>n = ${maxN}</b>. Valence electrons = ${AUFBAU.filter(s => c[s] && +s[0] === maxN && 'sp'.includes(s[1])).map(s => c[s]).join(' + ')} = <b>${v}</b>${e.group >= 13 ? ` (group ${e.group} → ${e.group} − 10 = ${v})` : e.Z > 2 ? ` (group ${e.group})` : ''}.</p>
      <p class="small muted">${e.kind === 'metal' ? `${e.name} is a metal, so it tends to <b>lose</b> its ${v} valence electron${v > 1 ? 's' : ''} and form a +${v} ion.` : e.group === 18 ? 'Noble gas: the octet (or duet) is already full, so it is unreactive.' : e.Z === 1 ? 'Hydrogen needs only 2 electrons (a duet) to be stable. It usually shares one electron.' : `${e.name} tends to <b>gain</b> or share ${8 - v} electron${8 - v > 1 ? 's' : ''} to complete an octet${ion.length ? ` (forms ${ion.map(q => ionSym(e.sym, q)).join(', ')})` : ''}.`}</p></div>
      <div class="card center">${lewisDotSVG(e.sym, v, 150)}<p class="small muted">Lewis dot symbol: one dot per valence electron, single dots on each side before pairing.</p></div></div>`;
  }
  $('#valZ', ctl).onchange = draw; draw();
}
/* ---------- Lewis structure builder ---------- */
const LEWIS = [
  { f: 'HF', atoms: [['H', 0, 0], ['F', 1, 0]], bonds: [[0, 1]], sol: { bo: [1], lp: [0, 3] } },
  { f: 'H2O', atoms: [['H', 0, 0], ['O', 1, 0], ['H', 2, 0]], bonds: [[0, 1], [1, 2]], sol: { bo: [1, 1], lp: [0, 2, 0] } },
  { f: 'NH3', atoms: [['H', 0, 0], ['N', 1, 0], ['H', 2, 0], ['H', 1, 1]], bonds: [[0, 1], [1, 2], [1, 3]], sol: { bo: [1, 1, 1], lp: [0, 1, 0, 0] } },
  { f: 'CH4', atoms: [['C', 1, 1], ['H', 1, 0], ['H', 0, 1], ['H', 2, 1], ['H', 1, 2]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], sol: { bo: [1, 1, 1, 1], lp: [0, 0, 0, 0, 0] } },
  { f: 'PF3', atoms: [['F', 0, 0], ['P', 1, 0], ['F', 2, 0], ['F', 1, 1]], bonds: [[0, 1], [1, 2], [1, 3]], sol: { bo: [1, 1, 1], lp: [3, 1, 3, 3] } },
  { f: 'NCl3', atoms: [['Cl', 0, 0], ['N', 1, 0], ['Cl', 2, 0], ['Cl', 1, 1]], bonds: [[0, 1], [1, 2], [1, 3]], sol: { bo: [1, 1, 1], lp: [3, 1, 3, 3] } },
  { f: 'CO2', atoms: [['O', 0, 0], ['C', 1, 0], ['O', 2, 0]], bonds: [[0, 1], [1, 2]], sol: { bo: [2, 2], lp: [2, 0, 2] } },
  { f: 'C2H2', atoms: [['H', 0, 0], ['C', 1, 0], ['C', 2, 0], ['H', 3, 0]], bonds: [[0, 1], [1, 2], [2, 3]], sol: { bo: [1, 3, 1], lp: [0, 0, 0, 0] } },
  { f: 'HCN', atoms: [['H', 0, 0], ['C', 1, 0], ['N', 2, 0]], bonds: [[0, 1], [1, 2]], sol: { bo: [1, 3], lp: [0, 0, 1] } },
  { f: 'N2', atoms: [['N', 0, 0], ['N', 1, 0]], bonds: [[0, 1]], sol: { bo: [3], lp: [1, 1] } },
  { f: 'O2', atoms: [['O', 0, 0], ['O', 1, 0]], bonds: [[0, 1]], sol: { bo: [2], lp: [2, 2] } },
  { f: 'CH2O', atoms: [['C', 1, 1], ['O', 1, 0], ['H', 0, 1], ['H', 2, 1]], bonds: [[0, 1], [0, 2], [0, 3]], sol: { bo: [2, 1, 1], lp: [0, 2, 0, 0] } },
  { f: 'C2H4', atoms: [['C', 1, 1], ['C', 2, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 2, 2]], bonds: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]], sol: { bo: [2, 1, 1, 1, 1], lp: [0, 0, 0, 0, 0, 0] } },
  { f: 'CO3^2-', charge: -2, atoms: [['C', 1, 1], ['O', 1, 0], ['O', 0, 1], ['O', 2, 1]], bonds: [[0, 1], [0, 2], [0, 3]], sol: { bo: [2, 1, 1], lp: [0, 2, 3, 3] }, resonance: true }
];
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function lewisSVG(m, st, interactive) {
  const S = 92, P = 52; const maxX = Math.max(...m.atoms.map(a => a[1])), maxY = Math.max(...m.atoms.map(a => a[2]));
  const W = maxX * S + 2 * P, H = maxY * S + 2 * P; const pos = m.atoms.map(a => [P + a[1] * S, P + a[2] * S]);
  let g = '';
  m.bonds.forEach(([i, j], k) => {
    const [x1, y1] = pos[i], [x2, y2] = pos[j]; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const bo = st.bo[k]; const offs = bo === 1 ? [0] : bo === 2 ? [-4, 4] : bo === 3 ? [-7, 0, 7] : [];
    offs.forEach(o => { g += `<line x1="${x1 + ux * 17 + nx * o}" y1="${y1 + uy * 17 + ny * o}" x2="${x2 - ux * 17 + nx * o}" y2="${y2 - uy * 17 + ny * o}" stroke="var(--fg)" stroke-width="3" stroke-linecap="round"/>`; });
    if (!bo && interactive) g += `<line x1="${x1 + ux * 17}" y1="${y1 + uy * 17}" x2="${x2 - ux * 17}" y2="${y2 - uy * 17}" stroke="var(--muted)" stroke-width="2" stroke-dasharray="3 5"/>`;
    if (interactive) g += `<rect data-b="${k}" x="${Math.min(x1, x2) + (dx ? 18 : -16)}" y="${Math.min(y1, y2) + (dy ? 18 : -16)}" width="${dx ? Math.abs(dx) - 36 : 32}" height="${dy ? Math.abs(dy) - 36 : 32}" fill="transparent" style="cursor:pointer"><title>bond: tap to change</title></rect>`;
  });
  m.atoms.forEach(([sym], i) => {
    const [x, y] = pos[i]; const used = new Set();
    m.bonds.forEach(([a, b]) => { if (a === i || b === i) { const o = a === i ? b : a; const dx = Math.sign(pos[o][0] - x), dy = Math.sign(pos[o][1] - y); used.add(SIDES.findIndex(s => s[0] === dx && s[1] === dy)); } });
    const free = [0, 1, 2, 3].filter(s => !used.has(s));
    const lp = st.lp[i]; const lpSides = free.slice(0, lp); // filled in side order
    g += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="700" fill="var(--fg)" font-family="var(--f-display)">${sym}</text>`;
    free.forEach(s => {
      const [sx, sy] = SIDES[s]; const cx = x + sx * 24, cy = y + sy * 24; const on = st.lps && st.lps[i] ? st.lps[i].has(s) : lpSides.includes(s);
      if (on) { const ox = sy ? 5 : 0, oy = sx ? 5 : 0; g += `<circle cx="${cx - ox}" cy="${cy - oy}" r="3.4" fill="var(--fg)"/><circle cx="${cx + ox}" cy="${cy + oy}" r="3.4" fill="var(--fg)"/>`; }
      if (interactive && sym !== 'H') g += `<rect data-a="${i}" data-s="${s}" x="${cx - 14}" y="${cy - 14}" width="28" height="28" rx="6" fill="${on ? 'transparent' : 'var(--uc-soft)'}" stroke="${on ? 'transparent' : 'var(--uc)'}" stroke-dasharray="3 3" style="cursor:pointer"><title>lone pair spot</title></rect>`;
    });
    if (st.fc && st.fc[i]) g += `<text x="${x + 17}" y="${y - 17}" font-size="13" font-weight="700" fill="var(--bad)">${st.fc[i] > 0 ? '+' : '−'}${Math.abs(st.fc[i]) > 1 ? Math.abs(st.fc[i]) : ''}</text>`;
    if (st.count) { const c = st.count[i], need = sym === 'H' ? 2 : 8; g += `<text x="${x}" y="${y + 40}" text-anchor="middle" font-size="11" font-weight="700" fill="${c === need ? 'var(--good)' : 'var(--bad)'}">${c}/${need}</text>`; }
  });
  const br = m.charge ? `<text x="${W - 8}" y="16" text-anchor="end" font-size="16" font-weight="700" fill="var(--fg)">[ ]${chargeStr(m.charge).replace('−', '−')}</text>` : '';
  return `<svg class="dia" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.25}px;touch-action:manipulation">${g}${br}</svg>`;
}
function toolLewis(box) {
  const t = tool(box, 'Lewis structure builder', 'The skeleton is drawn for you. <b>Tap a bond</b> to cycle single → double → triple → none. <b>Tap a dashed square</b> to add or remove a lone pair. Then check octets (H needs 2) and the total valence electrons.');
  const ctl = el(`<div class="row" style="margin-bottom:10px"><label class="row small">Molecule ${selectHTML('lwM', LEWIS.map((m, i) => [i, chem(m.f)]), 0)}</label><button class="btn primary" type="button" data-chk>Check</button><button class="btn" type="button" data-show>Show answer</button><button class="btn ghost" type="button" data-reset>Reset</button></div>`);
  ctl.querySelectorAll('option').forEach((o, i) => o.textContent = LEWIS[i].f.replace(/\^(.*)$/, ' ($1)').replace(/(\d)/g, d => subNum(d)).replace(/₂-/, '²⁻'));
  const info = el('<p class="small" data-info></p>'); const svgBox = el('<div class="card center lewis-wrap"></div>'); const fb = el('<div style="margin-top:10px"></div>');
  t.append(ctl, info, svgBox, fb);
  let m, st;
  const total = mm => mm.atoms.reduce((s, a) => s + VAL[a[0]], 0) - (mm.charge || 0);
  function counts() { return m.atoms.map((a, i) => st.lps[i].size * 2 + m.bonds.reduce((s, [x, y], k) => s + ((x === i || y === i) ? st.bo[k] * 2 : 0), 0)); }
  function used() { return m.atoms.reduce((s, _, i) => s + st.lps[i].size * 2, 0) + st.bo.reduce((s, b) => s + b * 2, 0); }
  function reset() { m = LEWIS[+$('#lwM', ctl).value]; st = { bo: m.bonds.map(() => 1), lps: m.atoms.map(() => new Set()) }; fb.innerHTML = ''; draw(); }
  function draw() { st.count = counts(); st.lp = st.lps.map(s => s.size); svgBox.innerHTML = lewisSVG(m, st, true); info.innerHTML = `Valence electrons available: <b>${m.atoms.map(a => `${a[0]} ${VAL[a[0]]}`).join(' + ')}${m.charge ? ` + ${-m.charge} (charge)` : ''} = ${total(m)}</b> · Used in your drawing: <b style="color:${used() === total(m) ? 'var(--good)' : 'var(--bad)'}">${used()}</b>. Numbers under atoms = electrons around each atom.`; }
  svgBox.onclick = e => { const b = e.target.closest('[data-b]'), a = e.target.closest('[data-a]');
    if (b) { const k = +b.dataset.b; st.bo[k] = (st.bo[k] + 1) % 4; }
    else if (a) { const i = +a.dataset.a, s = +a.dataset.s; st.lps[i].has(s) ? st.lps[i].delete(s) : st.lps[i].add(s); } else return; st.fc = null; draw(); };
  function fcs() { return m.atoms.map((a, i) => VAL[a[0]] - st.lps[i].size * 2 - m.bonds.reduce((s, [x, y], k) => s + ((x === i || y === i) ? st.bo[k] : 0), 0)); }
  $('[data-chk]', ctl).onclick = () => {
    const c = counts(); const probs = [];
    if (used() !== total(m)) probs.push(`You used ${used()} electrons but ${chem(m.f)} has <b>${total(m)}</b> valence electrons.`);
    m.atoms.forEach((a, i) => { const need = a[0] === 'H' ? 2 : 8; if (c[i] !== need) probs.push(`${a[0]} (atom ${i + 1}) has ${c[i]} electrons around it; it needs ${need}${a[0] === 'H' ? ' (duet)' : ' (octet)'}.`); });
    const f = fcs(); const sumFC = f.reduce((s, x) => s + Math.abs(x), 0); const best = (() => { const fc0 = m.atoms.map((a, i) => VAL[a[0]] - m.sol.lp[i] * 2 - m.bonds.reduce((s, [x, y], k) => s + ((x === i || y === i) ? m.sol.bo[k] : 0), 0)); return fc0.reduce((s, x) => s + Math.abs(x), 0); })();
    st.fc = probs.length ? null : f; draw();
    if (probs.length) { Progress.rec(U, false); fb.innerHTML = `<div class="qfb no"><b>Not yet:</b><ul class="why">${probs.map(p => `<li>${p}</li>`).join('')}</ul><p class="small">Tip: if you run short of electrons, turn lone pairs into double or triple bonds.</p></div>`; return; }
    if (sumFC > best) { Progress.rec(U, false); fb.innerHTML = `<div class="qfb no"><b>Every atom has an octet and the electron count is right,</b> but the formal charges (shown in red) aren't minimized. Try moving a double bond. <div class="fbox">formal charge = valence e⁻ − lone-pair e⁻ − bonds</div></div>`; return; }
    Progress.rec(U, true);
    let extra = '';
    if (m.resonance) {
      const forms = [0, 1, 2].map(r => { const bo = [1, 1, 1]; bo[r] = 2; const lp = [0, 3, 3, 3]; lp[r + 1] = 2; return lewisSVG(m, { bo, lp, fc: [0, ...bo.map(b => b === 2 ? 0 : -1)] }, false); });
      extra = `<div class="card" style="margin-top:8px"><b>Resonance!</b> The double bond can be drawn to any of the three O atoms. The real ion is an average of all three, with every C–O bond identical (bond order 1⅓).<div class="row" style="justify-content:center;flex-wrap:wrap">${forms.map(s => `<div style="width:140px">${s}</div>`).join('<span class="big">↔</span>')}</div></div>`;
    }
    fb.innerHTML = `<div class="qfb ok"><b>✓ Valid Lewis structure.</b> ${total(m)} electrons, every atom satisfied, formal charges minimized.${f.some(x => x) ? ' Nonzero formal charges are shown in red.' : ''}</div>${extra}`;
  };
  $('[data-show]', ctl).onclick = () => { st.bo = m.sol.bo.slice(); st.lps = m.atoms.map((a, i) => { const s = new Set(); const used2 = new Set(); m.bonds.forEach(([x, y]) => { if (x === i || y === i) { const o = x === i ? y : x; const dx = Math.sign(m.atoms[o][1] - a[1]), dy = Math.sign(m.atoms[o][2] - a[2]); used2.add(SIDES.findIndex(q => q[0] === dx && q[1] === dy)); } }); [0, 1, 2, 3].filter(q => !used2.has(q)).slice(0, m.sol.lp[i]).forEach(q => s.add(q)); return s; }); st.fc = fcs(); draw(); fb.innerHTML = '<p class="small muted">Answer shown. Press Reset to try another way, or pick a new molecule.</p>'; };
  $('[data-reset]', ctl).onclick = reset; $('#lwM', ctl).onchange = reset; reset();
}
/* ---------- ionic transfer animation ---------- */
const IONIC = [['NaCl', [['Na', 1]], [['Cl', 1]]], ['CaCl2', [['Ca', 1]], [['Cl', 2]]], ['MgO', [['Mg', 1]], [['O', 1]]], ['Li2O', [['Li', 2]], [['O', 1]]], ['AlCl3', [['Al', 1]], [['Cl', 3]]], ['K2S', [['K', 2]], [['S', 1]]], ['MgF2', [['Mg', 1]], [['F', 2]]]];
function toolIonic(box) {
  const t = tool(box, 'Ionic bonding: electron transfer', 'Metals <b>lose</b> valence electrons and nonmetals <b>gain</b> them until each has a noble-gas configuration. Watch the electrons move and the ion charges appear.');
  const ctl = el(`<div class="row" style="margin-bottom:10px"><div class="seg">${IONIC.map((x, i) => `<button class="btn sm${i ? '' : ' on'}" type="button" data-i="${i}">${chem(x[0])}</button>`).join('')}</div><button class="btn primary" type="button" data-go>▶ Transfer electrons</button></div>`);
  const stage = el('<div class="card center"></div>'); const note = el('<p class="small" style="margin-top:8px"></p>'); t.append(ctl, stage, note);
  let cur = 0, raf = 0; Live.add(() => cancelAnimationFrame(raf));
  const slotPos = (cx, cy, k) => { const side = k % 4, second = k >= 4; const [sx, sy] = SIDES[side]; const o = second ? 6 : -6; return [cx + sx * 26 + (sy ? o : 0), cy + sy * 26 + (sx ? o : 0)]; };
  function setup() {
    cancelAnimationFrame(raf); const [f, metals, nons] = IONIC[cur];
    const M = [], N = []; metals.forEach(([s, n]) => { for (let i = 0; i < n; i++) M.push(s); }); nons.forEach(([s, n]) => { for (let i = 0; i < n; i++) N.push(s); });
    const H = Math.max(M.length, N.length) * 90 + 30, W = 360;
    const mPos = M.map((s, i) => [80, 30 + 90 * i + 45 + (Math.max(M.length, N.length) - M.length) * 45]); const nPos = N.map((s, i) => [280, 30 + 90 * i + 45 + (Math.max(M.length, N.length) - N.length) * 45]);
    let svg = `<svg class="dia" viewBox="0 0 ${W} ${H}" style="max-width:420px">`;
    const atoms = [...M.map((s, i) => ({ s, x: mPos[i][0], y: mPos[i][1], v: VAL[s] || BYSYM[s].group, metal: true })), ...N.map((s, i) => ({ s, x: nPos[i][0], y: nPos[i][1], v: valenceE(BYSYM[s]), metal: false }))];
    atoms.forEach((a, i) => { a.filled = a.metal ? 0 : a.v; svg += `<g data-atom="${i}"><text x="${a.x}" y="${a.y}" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="700" fill="var(--fg)" font-family="var(--f-display)">${a.s}</text><text data-q x="${a.x + 26}" y="${a.y - 28}" font-size="16" font-weight="700" fill="var(--uc)"></text><text data-br x="${a.x}" y="${a.y + 4}" text-anchor="middle" dominant-baseline="central" font-size="64" fill="var(--muted)" opacity="0">[  ]</text></g>`; });
    const dots = [];
    atoms.forEach((a, i) => { for (let k = 0; k < a.v; k++) { const [x, y] = slotPos(a.x, a.y, k); dots.push({ x, y, owner: i, metal: a.metal, k }); } });
    dots.forEach((d, j) => { svg += `<circle data-d="${j}" cx="${d.x}" cy="${d.y}" r="4" fill="${d.metal ? '#e4572e' : 'var(--fg)'}"/>`; });
    svg += `</svg>`; stage.innerHTML = svg;
    note.innerHTML = `${M.map(s => `${s}: ${VAL[s] || BYSYM[s].group} valence e⁻`).filter((v, i, a) => a.indexOf(v) === i).join(', ')} · ${N.map(s => `${s}: ${valenceE(BYSYM[s])} valence e⁻ (needs ${8 - valenceE(BYSYM[s])})`).filter((v, i, a) => a.indexOf(v) === i).join(', ')}. Red dots are the metal’s electrons.`;
    return { atoms, dots, f };
  }
  let scene = setup();
  function play() {
    scene = setup(); const { atoms, dots, f } = scene; const svg = $('svg', stage);
    const moves = []; const nonIdx = atoms.map((a, i) => i).filter(i => !atoms[i].metal);
    dots.filter(d => d.metal).forEach(d => { const tgt = nonIdx.find(i => atoms[i].filled < 8); if (tgt == null) return; const k = atoms[tgt].filled++; const [x, y] = slotPos(atoms[tgt].x, atoms[tgt].y, k); moves.push({ d, x0: d.x, y0: d.y, x1: x, y1: y, tgt }); });
    let i = 0, t0 = performance.now(); const dur = reduceMotion() ? 60 : 700;
    function step(now) {
      if (i >= moves.length) { finish(); return; }
      const mv = moves[i]; const u = Math.min(1, (now - t0) / dur); const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
      const x = lerp(mv.x0, mv.x1, e), y = lerp(mv.y0, mv.y1, e) - Math.sin(Math.PI * e) * 40;
      const c = svg.querySelector(`[data-d="${dots.indexOf(mv.d)}"]`); c.setAttribute('cx', x); c.setAttribute('cy', y);
      if (u >= 1) { i++; t0 = now; }
      raf = requestAnimationFrame(step);
    }
    function finish() {
      atoms.forEach((a, idx) => { const g = svg.querySelector(`[data-atom="${idx}"]`); const q = a.metal ? a.v : -(8 - a.v); $('[data-q]', g).textContent = chargeStr(q); $('[data-br]', g).setAttribute('opacity', 1); });
      const ions = [...new Set(atoms.map(a => a.s))].map(s => { const a = atoms.find(x => x.s === s); const q = a.metal ? a.v : -(8 - a.v); const c = ionConfig(BYSYM[s].Z, q); return `${ionSym(s, q)} = ${ionShort(c)}`; });
      note.innerHTML = `<b>Result:</b> ${ions.join(' · ')} (noble-gas configurations). Total charge: ${atoms.reduce((s, a) => s + (a.metal ? a.v : -(8 - a.v)), 0)}, so the formula unit is <b>${chem(f)}</b>. Opposite charges attract: that attraction is the ionic bond.`;
    }
    raf = requestAnimationFrame(step);
  }
  ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { cur = +b.dataset.i; $$('[data-i]', ctl).forEach(x => x.classList.toggle('on', x === b)); scene = setup(); } if ('go' in b.dataset) play(); };
}
/* ---------- electronegativity ---------- */
const bondType = d => d < 0.4 ? 'Nonpolar covalent' : d < 2.0 ? 'Polar covalent' : 'Ionic';
const EN_PAIRS = [['H', 'C'], ['H', 'O'], ['Na', 'F'], ['Ca', 'Cl'], ['S', 'O'], ['Al', 'Cl'], ['C', 'N'], ['H', 'Cl'], ['C', 'O'], ['N', 'H'], ['Mg', 'O'], ['K', 'Br'], ['C', 'S'], ['Cl', 'Cl'], ['Li', 'F'], ['B', 'H'], ['Si', 'O'], ['P', 'H'], ['Na', 'Cl'], ['H', 'F'], ['Ca', 'O'], ['Br', 'Cl'], ['C', 'F'], ['N', 'O'], ['K', 'Cl'], ['Ba', 'O'], ['Cs', 'F'], ['O', 'F']];
function enQ() {
  const [a, b] = pick(EN_PAIRS); const A = BYSYM[a], B = BYSYM[b]; const d = rf(Math.abs(A.en - B.en), 2); const ty = bondType(d);
  return { type: 'mc', noShuffle: true, q: `Classify the <b>${a}–${b}</b> bond.`, choices: ['Nonpolar covalent', 'Polar covalent', 'Ionic'], answer: ['Nonpolar covalent', 'Polar covalent', 'Ionic'].indexOf(ty), explain: `<div class="fbox">ΔEN = |${A.en} − ${B.en}| = ${d.toFixed(2)}</div>Cutoffs: &lt; 0.4 nonpolar covalent · 0.4–2.0 polar covalent · ≥ 2.0 ionic → <b>${ty}</b>.${ty === 'Polar covalent' ? ` The δ− end is ${A.en > B.en ? a : b} (more electronegative).` : ''}` };
}
function toolEN(box) {
  const t = tool(box, 'Electronegativity difference calculator', 'Pick two atoms. ΔEN decides the bond type: <b>&lt; 0.4</b> nonpolar covalent · <b>0.4–2.0</b> polar covalent · <b>≥ 2.0</b> ionic (Pauling scale).');
  const opts = []; for (let z = 1; z <= 103; z++) if (ELEMENTS[z].en) opts.push([ELEMENTS[z].sym, `${ELEMENTS[z].sym} ${ELEMENTS[z].name} (${ELEMENTS[z].en})`]);
  const ctl = el(`<div class="row"><label class="fld">Atom A ${selectHTML('enA', opts, 'H')}</label><label class="fld">Atom B ${selectHTML('enB', opts, 'O')}</label></div>`);
  const out = el('<div style="margin-top:12px"></div>'); t.append(ctl, out);
  function draw() {
    const A = BYSYM[$('#enA', ctl).value], B = BYSYM[$('#enB', ctl).value]; const d = rf(Math.abs(A.en - B.en), 2); const ty = bondType(d); const pct = Math.min(100, d / 3.3 * 100);
    const neg = A.en === B.en ? null : (A.en > B.en ? A : B), pos = neg === A ? B : A;
    out.innerHTML = `<div class="fbox">ΔEN = |${A.en} − ${B.en}| = <b>${d.toFixed(2)}</b></div>
     <div style="position:relative;height:34px;border-radius:8px;overflow:hidden;display:flex;margin-top:8px" aria-hidden="true"><div style="width:${0.4 / 3.3 * 100}%;background:#2a9d8f"></div><div style="width:${1.6 / 3.3 * 100}%;background:#f2c14e"></div><div style="flex:1;background:#e4572e"></div><div style="position:absolute;left:calc(${pct}% - 3px);top:0;bottom:0;width:6px;background:var(--fg);border:2px solid var(--surface);border-radius:3px"></div></div>
     <div class="row small" style="justify-content:space-between"><span>0 nonpolar</span><span>0.4 polar covalent</span><span>2.0 ionic</span><span>3.3</span></div>
     <p style="margin-top:8px;font-size:1.1rem"><b>${ty}</b> ${ty === 'Polar covalent' ? `<span class="badge">${pos.sym}<sup>δ+</sup>–${neg.sym}<sup>δ−</sup></span>` : ty === 'Ionic' ? `<span class="badge">${pos.sym} gives electron(s) to ${neg.sym}</span>` : '<span class="badge">electrons shared about equally</span>'}</p>
     <p class="small muted">${ty === 'Ionic' ? 'The difference is so large that the more electronegative atom essentially takes the electron(s): electron transfer.' : ty === 'Polar covalent' ? `Electrons are shared unequally. They spend more time near ${neg.sym}.` : 'Electrons are shared (nearly) equally.'}</p>`;
  }
  ctl.onchange = draw; draw();
  t.appendChild(el('<div class="hr"></div>')); t.appendChild(el('<h3 style="margin-bottom:8px">Practice set</h3>'));
  Drill(t, enQ, U);
}
/* ---------- ionic / covalent / both ---------- */
const ICB = [['CaCl₂', 'ion', 'Metal (Ca) + nonmetal (Cl): ionic bonds only.'], ['BaSO₄', 'both', 'Ba²⁺ is ionically bonded to SO₄²⁻, and S–O bonds inside the polyatomic ion are covalent.'], ['CH₄', 'cov', 'Nonmetals sharing electrons.'], ['NaOH', 'both', 'Na⁺ … OH⁻ is ionic, and the O–H bond inside hydroxide is covalent.'], ['Na₂CO₃', 'both', 'Na⁺ with the carbonate ion (C–O covalent inside).'], ['AlPO₄', 'both', 'Al³⁺ with phosphate PO₄³⁻ (P–O covalent).'], ['N₂O₄', 'cov', 'Two nonmetals: molecular, covalent only.'], ['KBr', 'ion', 'Metal + nonmetal.'], ['NH₄Cl', 'both', 'All nonmetals, but NH₄⁺ is a polyatomic cation. The NH₄⁺…Cl⁻ attraction is ionic and the N–H bonds are covalent.'], ['CO₂', 'cov', 'Nonmetals only.'], ['MgO', 'ion', 'Metal + nonmetal.'], ['H₂O', 'cov', 'Nonmetals only.'], ['(NH₄)₂SO₄', 'both', 'Two polyatomic ions held together ionically, with covalent bonds inside each ion.'], ['KNO₃', 'both', 'K⁺ with nitrate NO₃⁻.'], ['SO₃', 'cov', 'Nonmetals only.'], ['NaCl', 'ion', 'Metal + nonmetal.'], ['Ca(OH)₂', 'both', 'Ca²⁺ with hydroxide ions.'], ['C₆H₁₂O₆', 'cov', 'Glucose: a molecular compound of nonmetals.'], ['Li₂O', 'ion', 'Metal + nonmetal.'], ['PCl₃', 'cov', 'Nonmetals only.'], ['CaCO₃', 'both', 'Ca²⁺ with carbonate.'], ['Fe₂O₃', 'ion', 'Metal + nonmetal.'], ['NH₃', 'cov', 'Nonmetals only.'], ['K₃PO₄', 'both', 'K⁺ with phosphate.']];
function toolICB(box) {
  const t = tool(box, 'Ionic, covalent, or both?', 'Metal + nonmetal → <b>ionic</b>. Only nonmetals → <b>covalent</b>. A compound with a <b>polyatomic ion</b> has both: ionic between the ions and covalent inside the polyatomic ion.');
  Sorter(t, { bins: [{ id: 'ion', label: 'Ionic only' }, { id: 'cov', label: 'Covalent only' }, { id: 'both', label: 'Both' }], uid: U, newRound: true, items: () => sample(ICB, 10).map(([text, bin, why]) => ({ text, bin, why })), hint: 'Common polyatomic ions: NH₄⁺, OH⁻, NO₃⁻, CO₃²⁻, SO₄²⁻, PO₄³⁻, ClO₃⁻. Ammonium makes an all-nonmetal compound ionic!' });
}
/* ---------- VSEPR 3D ---------- */
const GEOM = {
  linear: [[1, 0, 0], [-1, 0, 0]], trig: [[0, 1, 0], [0.866, -0.5, 0], [-0.866, -0.5, 0]],
  tet: [[0, 1, 0], [0.9428, -0.3333, 0], [-0.4714, -0.3333, 0.8165], [-0.4714, -0.3333, -0.8165]],
  tbp: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.5, 0, 0.866], [-0.5, 0, -0.866]], oct: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]
};
const AX = {
  AX2: ['Linear', 'linear', [], '180°', 'sp'], AX3: ['Trigonal planar', 'trig', [], '120°', 'sp²'], AX2E: ['Bent', 'trig', [0], '<120° (≈117°)', 'sp²'],
  AX4: ['Tetrahedral', 'tet', [], '109.5°', 'sp³'], AX3E: ['Trigonal pyramidal', 'tet', [0], '<109.5° (≈107°)', 'sp³'], AX2E2: ['Bent', 'tet', [0, 1], '<109.5° (≈104.5°)', 'sp³'],
  AX5: ['Trigonal bipyramidal', 'tbp', [], '90°, 120°, 180°', 'sp³d'], AX4E: ['Seesaw', 'tbp', [2], '<90°, <120°', 'sp³d'], AX3E2: ['T-shaped', 'tbp', [2, 3], '<90°', 'sp³d'], AX2E3: ['Linear', 'tbp', [2, 3, 4], '180°', 'sp³d'],
  AX6: ['Octahedral', 'oct', [], '90°', 'sp³d²'], AX5E: ['Square pyramidal', 'oct', [0], '<90°', 'sp³d²'], AX4E2: ['Square planar', 'oct', [0, 1], '90°', 'sp³d²']
};
const MOLS = [
  { f: 'CO2', c: 'C', lig: ['O', 'O'], bo: [2, 2], ax: 'AX2' }, { f: 'BeCl2', c: 'Be', lig: ['Cl', 'Cl'], ax: 'AX2', note: 'Be is stable with only 4 valence electrons (an octet exception).' }, { f: 'HCN', c: 'C', lig: ['H', 'N'], bo: [1, 3], ax: 'AX2' },
  { f: 'BF3', c: 'B', lig: ['F', 'F', 'F'], ax: 'AX3', note: 'B has only 6 electrons around it (an octet exception).' }, { f: 'CH2O', c: 'C', lig: ['O', 'H', 'H'], bo: [2, 1, 1], ax: 'AX3' }, { f: 'SO3', c: 'S', lig: ['O', 'O', 'O'], bo: [1.5, 1.5, 1.5], ax: 'AX3' }, { f: 'NO3^-', c: 'N', lig: ['O', 'O', 'O'], bo: [1.5, 1.5, 1.5], ax: 'AX3', ion: true },
  { f: 'SO2', c: 'S', lig: ['O', 'O'], bo: [1.5, 1.5], ax: 'AX2E' }, { f: 'O3', c: 'O', lig: ['O', 'O'], bo: [1.5, 1.5], ax: 'AX2E', skipPolar: true },
  { f: 'CH4', c: 'C', lig: ['H', 'H', 'H', 'H'], ax: 'AX4' }, { f: 'CCl4', c: 'C', lig: ['Cl', 'Cl', 'Cl', 'Cl'], ax: 'AX4' }, { f: 'CH3Cl', c: 'C', lig: ['Cl', 'H', 'H', 'H'], ax: 'AX4' }, { f: 'CH2Cl2', c: 'C', lig: ['Cl', 'Cl', 'H', 'H'], ax: 'AX4' }, { f: 'CHCl3', c: 'C', lig: ['H', 'Cl', 'Cl', 'Cl'], ax: 'AX4' }, { f: 'NH4^+', c: 'N', lig: ['H', 'H', 'H', 'H'], ax: 'AX4', ion: true },
  { f: 'NH3', c: 'N', lig: ['H', 'H', 'H'], ax: 'AX3E', angle: '107°' }, { f: 'PF3', c: 'P', lig: ['F', 'F', 'F'], ax: 'AX3E' }, { f: 'NCl3', c: 'N', lig: ['Cl', 'Cl', 'Cl'], ax: 'AX3E' }, { f: 'NF3', c: 'N', lig: ['F', 'F', 'F'], ax: 'AX3E' }, { f: 'H3O^+', c: 'O', lig: ['H', 'H', 'H'], ax: 'AX3E', ion: true },
  { f: 'H2O', c: 'O', lig: ['H', 'H'], ax: 'AX2E2', angle: '104.5°' }, { f: 'OF2', c: 'O', lig: ['F', 'F'], ax: 'AX2E2' },
  { f: 'PCl5', c: 'P', lig: ['Cl', 'Cl', 'Cl', 'Cl', 'Cl'], ax: 'AX5' }, { f: 'SF4', c: 'S', lig: ['F', 'F', 'F', 'F'], ax: 'AX4E' }, { f: 'ClF3', c: 'Cl', lig: ['F', 'F', 'F'], ax: 'AX3E2' }, { f: 'XeF2', c: 'Xe', lig: ['F', 'F'], ax: 'AX2E3' }, { f: 'I3^-', c: 'I', lig: ['I', 'I'], ax: 'AX2E3', ion: true },
  { f: 'SF6', c: 'S', lig: ['F', 'F', 'F', 'F', 'F', 'F'], ax: 'AX6' }, { f: 'BrF5', c: 'Br', lig: ['F', 'F', 'F', 'F', 'F'], ax: 'AX5E' }, { f: 'XeF4', c: 'Xe', lig: ['F', 'F', 'F', 'F'], ax: 'AX4E2' }
];
MOLS.forEach(m => { const a = AX[m.ax]; const dirs = GEOM[a[1]]; const lpI = a[2]; m.lpDirs = lpI.map(i => dirs[i]); m.bDirs = dirs.filter((_, i) => !lpI.includes(i)); m.shape = a[0]; m.angleTxt = m.angle || a[3]; m.hyb = a[4]; m.nB = m.bDirs.length; m.nE = lpI.length;
  const dip = [0, 0, 0]; m.bDirs.forEach((d, i) => { const de = BYSYM[m.lig[i]].en - BYSYM[m.c].en; dip[0] += d[0] * de; dip[1] += d[1] * de; dip[2] += d[2] * de; }); m.dip = dip; m.dipMag = Math.hypot(...dip); m.polar = m.dipMag > 0.05; });
const CPK = { H: '#f4f4f4', C: '#4d5361', N: '#3a6ff7', O: '#e4402e', F: '#86d95a', Cl: '#2fb34a', Br: '#a1352a', I: '#7b3fa0', S: '#f2c63a', P: '#f08a24', B: '#f4a98a', Be: '#b8e04a', Xe: '#3fb7c4' };
const molName = f => f.replace(/\^(.*)$/, '<sup>$1</sup>').replace(/([A-Za-z])(\d+)/g, '$1<sub>$2</sub>');
function Mol3D(parent) {
  const C = makeCanvas(parent, 0.8, 380, 240);
  let rx = -0.35, ry = 0.5, auto = true, mol = MOLS[0], dip = false, lps = true, drag = null;
  C.cv.addEventListener('pointerdown', e => { auto = false; drag = { x: e.clientX, y: e.clientY }; try { C.cv.setPointerCapture(e.pointerId); } catch (_) { } });
  C.cv.addEventListener('pointermove', e => { if (!drag) return; ry += (e.clientX - drag.x) * 0.012; rx += (e.clientY - drag.y) * 0.012; drag = { x: e.clientX, y: e.clientY }; });
  const end = () => { drag = null; }; C.cv.addEventListener('pointerup', end); C.cv.addEventListener('pointercancel', end);
  function R([x, y, z]) { const cy = Math.cos(ry), sy = Math.sin(ry); const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; const cx = Math.cos(rx), sx = Math.sin(rx); return [x1, y * cx - z1 * sx, y * sx + z1 * cx]; }
  loop(dt => {
    if (auto && !reduceMotion()) ry += dt * 0.5;
    const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const L = Math.min(w, h) * 0.33, cx = w / 2, cy = h / 2 + 4;
    const P = v => { const [x, y, z] = R(v); const s = 3 / (3 - z * 0.6); return [cx + x * L * s, cy - y * L * s, z, s]; };
    const items = []; const c0 = P([0, 0, 0]);
    mol.bDirs.forEach((d, i) => { const p = P(d); items.push({ z: p[2] / 2 - 0.01, draw: () => bond(c0, p, (mol.bo || [])[i] || 1) }); items.push({ z: p[2], draw: () => atom(p, mol.lig[i], mol.lig[i] === 'H' ? 0.17 : 0.23) }); });
    if (lps) mol.lpDirs.forEach(d => { const p = P(d.map(v => v * 0.62)); items.push({ z: p[2], draw: () => lobe(c0, p) }); });
    items.push({ z: 0, draw: () => atom(c0, mol.c, 0.28) });
    items.sort((a, b) => a.z - b.z).forEach(it => it.draw());
    if (dip) {
      mol.bDirs.forEach((d, i) => { const de = BYSYM[mol.lig[i]].en - BYSYM[mol.c].en; if (Math.abs(de) < 0.05) return; const a = P(d.map(v => v * (de > 0 ? 0.3 : 0.85))), b = P(d.map(v => v * (de > 0 ? 0.85 : 0.3))); arrow(a, b, '#f08a24', 2.5); });
      if (mol.polar) { const n = mol.dipMag; const u = mol.dip.map(v => v / n * Math.min(1.25, 0.55 + n * 0.5)); arrow(P([0, 0, 0]), P(u), '#9b5de5', 5); }
    }
    ctx.fillStyle = Theme.get('--muted'); ctx.font = '12px sans-serif'; ctx.fillText('drag to rotate', 8, h - 8);
    function bond(a, b, bo) { const dx = b[0] - a[0], dy = b[1] - a[1], Lb = Math.hypot(dx, dy) || 1, nx = -dy / Lb, ny = dx / Lb; const offs = bo === 2 ? [-3.5, 3.5] : bo === 3 ? [-6, 0, 6] : bo === 1.5 ? [-3, 3] : [0];
      offs.forEach((o, k) => { ctx.strokeStyle = Theme.get('--muted'); ctx.lineWidth = bo === 1 ? 7 : 4; ctx.setLineDash(bo === 1.5 && k === 1 ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(a[0] + nx * o, a[1] + ny * o); ctx.lineTo(b[0] + nx * o, b[1] + ny * o); ctx.stroke(); }); ctx.setLineDash([]); }
    function atom(p, s, r) { const rr = r * L * p[3]; const g = ctx.createRadialGradient(p[0] - rr * 0.35, p[1] - rr * 0.35, rr * 0.1, p[0], p[1], rr); const col = CPK[s] || '#c08cff'; g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, mixHex(col, '#000000', 0.45)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, 7); ctx.fill(); ctx.fillStyle = lum(col) > 0.35 ? '#111' : '#fff'; ctx.font = `bold ${Math.max(11, rr * 0.8)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, p[0], p[1] + 1); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
    function lobe(a, p) { const dx = p[0] - a[0], dy = p[1] - a[1], len = Math.hypot(dx, dy); const ang = Math.atan2(dy, dx); ctx.save(); ctx.translate(a[0] + dx * 0.75, a[1] + dy * 0.75); ctx.rotate(ang); ctx.fillStyle = 'rgba(155,93,229,.28)'; ctx.strokeStyle = 'rgba(155,93,229,.6)'; ctx.beginPath(); ctx.ellipse(0, 0, Math.max(10, len * 0.7), L * 0.17, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9b5de5'; [-4, 4].forEach(o => { ctx.beginPath(); ctx.arc(len * 0.25, o, 3, 0, 7); ctx.fill(); }); ctx.restore(); }
    function arrow(a, b, col, lw) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = Math.hypot(dx, dy); if (L2 < 4) return; const ux = dx / L2, uy = dy / L2; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] - ux * 8, b[1] - uy * 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - ux * 12 - uy * 6, b[1] - uy * 12 + ux * 6); ctx.lineTo(b[0] - ux * 12 + uy * 6, b[1] - uy * 12 - ux * 6); ctx.fill(); const tx = a[0] + ux * 7, ty = a[1] + uy * 7; ctx.beginPath(); ctx.moveTo(tx - uy * 6, ty + ux * 6); ctx.lineTo(tx + uy * 6, ty - ux * 6); ctx.stroke(); }
  });
  return { set(m) { mol = m; }, dip(v) { dip = v; }, lps(v) { lps = v; }, spin() { auto = true; } };
}
function molInfo(m, polarToo = true) {
  return `<dl class="kv"><dt>Formula</dt><dd>${molName(m.f)}</dd><dt>AXₘEₙ</dt><dd>${m.ax.replace(/X(\d)/, 'X<sub>$1</sub>').replace(/E(\d)/, 'E<sub>$1</sub>')} (${m.nB} bonding domain${m.nB > 1 ? 's' : ''}, ${m.nE} lone pair${m.nE === 1 ? '' : 's'} on ${m.c})</dd><dt>Electron geometry</dt><dd>${{ linear: 'Linear', trig: 'Trigonal planar', tet: 'Tetrahedral', tbp: 'Trigonal bipyramidal', oct: 'Octahedral' }[AX[m.ax][1]]} (${m.nB + m.nE} domains)</dd><dt>Molecular shape</dt><dd>${m.shape}</dd>${SHOW_ANGLES ? `<dt>Bond angle</dt><dd>${m.angleTxt}</dd>` : ''}${SHOW_HYB_SIGPI ? `<dt>Hybridization</dt><dd>${m.hyb}</dd>` : ''}${polarToo ? `<dt>Polarity</dt><dd>${m.ion ? 'Ion (charged), so polarity doesn’t apply in the usual way' : m.f === 'O3' ? 'Slightly polar. Every bond is O–O (ΔEN = 0), but the bent shape and unequal electron distribution on the central O (formal charges) leave a small dipole.' : m.polar ? 'Polar' : 'Nonpolar'}</dd>` : ''}</dl>${m.note ? `<p class="small muted">${m.note}</p>` : ''}`;
}
function shapeQ() {
  const m = pick(MOLS); const shapes = [...new Set(Object.values(AX).map(a => a[0]))];
  const tot = VAL[m.c] + m.lig.reduce((s, l) => s + VAL[l], 0) - (m.f.includes('^-') ? -1 : m.f.includes('^+') ? 1 : 0);
  const v = pick([1, ...(SHOW_HYB_SIGPI ? [2] : []), ...(SHOW_ANGLES ? [3] : [])]);
  const steps = `Count valence electrons (${tot}), draw the Lewis structure, then count electron domains on the central ${m.c}: <b>${m.nB} bonding</b> (a double or triple bond counts as one) + <b>${m.nE} lone pair${m.nE === 1 ? '' : 's'}</b> = ${m.nB + m.nE} domains → ${m.ax}.`;
  if (v === 1) return MC(`Predict the <b>molecular shape</b> of ${molName(m.f)}.`, [m.shape, ...sample(shapes.filter(s => s !== m.shape), 3)], `${steps} Shape: <b>${m.shape}</b>${SHOW_ANGLES ? `, angle ${m.angleTxt}` : ''}.`);
  if (v === 2) { const hy = ['sp', 'sp²', 'sp³', 'sp³d', 'sp³d²']; return MC(`What is the hybridization of the central atom in ${molName(m.f)}?`, [m.hyb, ...sample(hy.filter(x => x !== m.hyb), 3)], `${steps} ${m.nB + m.nE} domains → ${m.hyb} (2 → sp, 3 → sp², 4 → sp³, 5 → sp³d, 6 → sp³d²).`); }
  const angs = ['180°', '120°', '109.5°', '<109.5° (≈107°)', '<109.5° (≈104.5°)', '90°', '<90°', '<120° (≈117°)'];
  return MC(`What is the approximate bond angle in ${molName(m.f)}?`, [m.angleTxt, ...sample(angs.filter(a => a !== m.angleTxt && a !== AX[m.ax][3]), 3)], `${steps} Lone pairs repel more than bonding pairs, so they squeeze bond angles below the ideal value. ${m.shape}: ${m.angleTxt}.`);
}
function toolVSEPR(box) {
  const t = tool(box, '3D VSEPR viewer', 'Electron domains (bonds and lone pairs) push as far apart as possible. Purple lobes are lone pairs. Drag the model to spin it.');
  const ctl = el(`<div class="row" style="margin-bottom:10px"><label class="row small">Molecule <select id="vsM">${MOLS.map((m, i) => `<option value="${i}">${m.f.replace(/\^(.)/, ' $1').replace(/(\d)/g, d => subNum(d))} · ${m.shape}</option>`).join('')}</select></label><label class="row small"><input type="checkbox" id="vsLP" checked> lone pairs</label><button class="btn sm" type="button" data-spin>Auto-spin</button></div>`);
  const wrap = el(`<div class="split"><div data-c></div><div class="card" data-i></div></div>`);
  t.append(ctl, wrap);
  const V = Mol3D($('[data-c]', wrap));
  const upd = () => { const m = MOLS[+$('#vsM', ctl).value]; V.set(m); $('[data-i]', wrap).innerHTML = molInfo(m); };
  $('#vsM', ctl).onchange = upd; $('#vsLP', ctl).onchange = e => V.lps(e.target.checked); $('[data-spin]', ctl).onclick = () => V.spin(); upd();
  t.appendChild(el('<div class="hr"></div>')); t.appendChild(el('<h3 style="margin-bottom:8px">Predict the shape quiz</h3>'));
  Drill(t, shapeQ, U);
}
function toolPolarity(box) {
  const t = tool(box, 'Polarity checker', 'Orange arrows are <b>bond dipoles</b> (pointing toward the more electronegative atom, with the crossed tail at δ+). If they cancel by symmetry, the molecule is <b>nonpolar</b>. If not, the purple net dipole appears and the molecule is <b>polar</b>.');
  const POL = MOLS.filter(m => !m.ion && !m.skipPolar);
  const ctl = el(`<div class="row" style="margin-bottom:10px"><button class="btn primary" type="button" data-new>New molecule</button><label class="row small"><input type="checkbox" id="pdShow" checked> show bond dipoles before I answer</label></div>`);
  const wrap = el(`<div class="split"><div data-c></div><div class="stack" data-q></div></div>`); t.append(ctl, wrap);
  const V = Mol3D($('[data-c]', wrap));
  function next() {
    const m = pick(POL); V.set(m); V.dip($('#pdShow', ctl).checked);
    const q = $('[data-q]', wrap); q.innerHTML = `<h3>${molName(m.f)}: ${m.shape}</h3><p class="small">Bonds: ${[...new Set(m.lig)].map(l => `${m.c}–${l} ΔEN = ${rf(Math.abs(BYSYM[l].en - BYSYM[m.c].en), 2).toFixed(2)}`).join(', ')}</p><div class="row"><button class="btn" type="button" data-a="1">Polar</button><button class="btn" type="button" data-a="0">Nonpolar</button></div><div data-fb></div>`;
    q.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || q.dataset.done) return; q.dataset.done = 1; const ok = (+b.dataset.a === 1) === m.polar; Progress.rec(U, ok); V.dip(true);
      $('[data-fb]', q).innerHTML = `<div class="qfb ${ok ? 'ok' : 'no'}"><b>${ok ? '✓ Correct' : '✗ Not quite'}: ${m.polar ? 'polar' : 'nonpolar'}.</b> ${m.polar ? `The bond dipoles do not cancel${m.nE ? ', partly because the lone pair(s) make the shape asymmetric' : ' because the attached atoms are not all the same'}. The net dipole is shown in purple.` : `The ${m.shape.toLowerCase()} shape is symmetric${new Set(m.lig).size === 1 ? ' and all the outer atoms are the same' : ''}, so the bond dipoles cancel${m.nE ? ' (the lone pairs are arranged symmetrically too)' : ''}.`}</div>${molInfo(m, false)}`; };
    delete q.dataset.done;
  }
  $('[data-new]', ctl).onclick = next; $('#pdShow', ctl).onchange = e => V.dip(e.target.checked); next();
}
/* ---------- sigma / pi ---------- */
const SIGPI = [['N₂', 'N≡N', 0, 0, 1], ['O₂', 'O=O', 0, 1, 0], ['CO₂', 'O=C=O', 0, 2, 0], ['HCN', 'H–C≡N', 1, 0, 1], ['C₂H₂ (acetylene)', 'H–C≡C–H', 2, 0, 1], ['C₂H₄ (ethylene)', 'H₂C=CH₂', 4, 1, 0], ['CH₂O (formaldehyde)', 'H₂C=O', 2, 1, 0], ['C₂H₆ (ethane)', 'H₃C–CH₃', 7, 0, 0], ['CH₃COOH (acetic acid)', 'CH₃–C(=O)–O–H', 6, 1, 0], ['HCOOH (formic acid)', 'H–C(=O)–O–H', 3, 1, 0], ['C₃H₄ (propyne)', 'H₃C–C≡C–H', 5, 0, 1], ['C₃H₃N (acrylonitrile)', 'H₂C=CH–C≡N', 4, 1, 1], ['C₆H₆ (benzene, one resonance form)', 'six C in a ring with alternating C=C, each C bonded to one H', 9, 3, 0], ['CH₃CHO (acetaldehyde)', 'CH₃–CH=O', 5, 1, 0], ['CO (carbon monoxide)', 'C≡O', 0, 0, 1], ['C₂Cl₄', 'Cl₂C=CCl₂', 4, 1, 0], ['CH₄', 'CH₄: four C–H', 4, 0, 0]];
function sigQ() {
  const [n, s, sg, db, tr] = pick(SIGPI); const sig = sg + db + tr, pi = db + 2 * tr;
  return { type: 'fields', q: `How many σ (sigma) and π (pi) bonds are in <b>${n}</b>?<div class="fbox">${s}</div>`, fields: [{ label: 'σ bonds', answer: sig }, { label: 'π bonds', answer: pi }],
    explain: `Every single bond = 1σ. Double = 1σ + 1π. Triple = 1σ + 2π.<div class="fbox">singles: ${sg} · doubles: ${db} · triples: ${tr}<br>σ = ${sg} + ${db} + ${tr} = ${sig}<br>π = ${db} + 2(${tr}) = ${pi}</div>` };
}
function toolSigPi(box) {
  const t = tool(box, 'Sigma and pi bond counter', 'A <b>σ bond</b> is head-on overlap along the bond axis (every bond has exactly one). A <b>π bond</b> is side-by-side overlap of p orbitals (above and below the axis).');
  t.appendChild(el(`<div class="tscroll" style="margin-bottom:12px"><table class="t small" style="max-width:420px"><tr><th>Bond</th><th>σ</th><th>π</th></tr><tr><td>single</td><td>1</td><td>0</td></tr><tr><td>double</td><td>1</td><td>1</td></tr><tr><td>triple</td><td>1</td><td>2</td></tr></table></div>`));
  Drill(t, sigQ, U);
}
const ideas = `
<div class="idea"><h3>Why atoms bond</h3><ul><li>Atoms bond to reach a stable noble-gas configuration: the <b>octet rule</b> (8 valence e⁻). Hydrogen is happy with 2 (a duet).</li><li><b>Metals lose</b> valence electrons and become cations. <b>Nonmetals gain</b> them and become anions, or they share.</li></ul></div>
<div class="idea"><h3>Ionic vs. covalent</h3><ul><li><b>Ionic</b>: electron <i>transfer</i> from a metal to a nonmetal. The bond is the attraction between oppositely charged ions in a crystal lattice (formula units).</li><li><b>Covalent</b>: electron <i>sharing</i> between nonmetals, forming molecules.</li><li>Compounds with <b>polyatomic ions</b> (NaOH, CaCO₃, NH₄Cl) contain <b>both</b>: ionic between the ions, covalent inside the polyatomic ion.</li></ul></div>
<div class="idea"><h3>Electronegativity and bond type</h3><div class="fbox">ΔEN = |EN₁ − EN₂|</div><ul><li>ΔEN &lt; 0.4 → nonpolar covalent (equal sharing)</li><li>0.4 ≤ ΔEN &lt; 2.0 → polar covalent (unequal sharing, δ+ and δ−)</li><li>ΔEN ≥ 2.0 → ionic</li></ul></div>
<div class="idea"><h3>Lewis structures</h3><ol style="margin:0;padding-left:1.2rem"><li>Add up valence electrons (add one for each negative charge, subtract one for each positive charge).</li><li>Put the least electronegative atom in the center (never H) and connect with single bonds.</li><li>Complete octets on the outer atoms, then put any leftover electrons on the central atom.</li><li>If the central atom lacks an octet, turn lone pairs into double or triple bonds.</li></ol><p><b>Resonance</b>: when more than one valid structure exists (CO₃²⁻, NO₃⁻, O₃), the real structure is an average.</p><div class="fbox">formal charge = valence e⁻ − lone-pair e⁻ − bonds</div></div>
<div class="idea"><h3>VSEPR shapes</h3><div class="tscroll"><table class="t small"><tr><th>AXₘEₙ</th><th>Shape</th><th>Angle</th><th>Hybrid.</th><th>Example</th></tr>
<tr><td>AX₂</td><td>linear</td><td>180°</td><td>sp</td><td>CO₂</td></tr><tr><td>AX₃</td><td>trigonal planar</td><td>120°</td><td>sp²</td><td>BF₃</td></tr><tr><td>AX₂E</td><td>bent</td><td>&lt;120°</td><td>sp²</td><td>SO₂</td></tr>
<tr><td>AX₄</td><td>tetrahedral</td><td>109.5°</td><td>sp³</td><td>CH₄</td></tr><tr><td>AX₃E</td><td>trigonal pyramidal</td><td>≈107°</td><td>sp³</td><td>NH₃</td></tr><tr><td>AX₂E₂</td><td>bent</td><td>≈104.5°</td><td>sp³</td><td>H₂O</td></tr>
<tr><td>AX₅</td><td>trigonal bipyramidal</td><td>90°, 120°</td><td>sp³d</td><td>PCl₅</td></tr><tr><td>AX₄E</td><td>seesaw</td><td>&lt;90°, &lt;120°</td><td>sp³d</td><td>SF₄</td></tr><tr><td>AX₃E₂</td><td>T-shaped</td><td>&lt;90°</td><td>sp³d</td><td>ClF₃</td></tr><tr><td>AX₂E₃</td><td>linear</td><td>180°</td><td>sp³d</td><td>XeF₂</td></tr>
<tr><td>AX₆</td><td>octahedral</td><td>90°</td><td>sp³d²</td><td>SF₆</td></tr><tr><td>AX₅E</td><td>square pyramidal</td><td>&lt;90°</td><td>sp³d²</td><td>BrF₅</td></tr><tr><td>AX₄E₂</td><td>square planar</td><td>90°</td><td>sp³d²</td><td>XeF₄</td></tr></table></div><p class="small">A double or triple bond counts as <b>one</b> domain. Lone pairs repel more strongly and shrink the angles.</p></div>
<div class="idea"><h3>Sigma and pi bonds</h3><ul><li>Single = 1σ. Double = 1σ + 1π. Triple = 1σ + 2π.</li><li>σ: head-on overlap (hybrid or s orbitals). π: sideways overlap of unhybridized p orbitals.</li></ul></div>
<div class="idea"><h3>Molecular polarity</h3><ul><li>Polar bonds + an <b>asymmetric</b> shape → polar molecule (H₂O, NH₃, CH₃Cl).</li><li>Polar bonds + a <b>symmetric</b> shape with identical outer atoms → dipoles cancel → nonpolar (CO₂, CCl₄, BF₃, XeF₄).</li><li>Lone pairs on the central atom usually make a molecule polar (unless they are arranged symmetrically, as in XeF₂ and XeF₄).</li></ul></div>
<div class="idea"><h3>Ionic vs. molecular substances</h3><div class="tscroll"><table class="t small"><tr><th></th><th>Ionic (NaCl, CaO)</th><th>Molecular (CS₂, H₂O)</th></tr><tr><td>Particles</td><td>ions in a lattice</td><td>discrete molecules</td></tr><tr><td>Melting point</td><td>high</td><td>low</td></tr><tr><td>Conducts?</td><td>when melted or dissolved</td><td>no (generally)</td></tr><tr><td>State at room T</td><td>solid, hard, brittle</td><td>often gas or liquid, or soft solid</td></tr></table></div><p class="small"><b>Why CaO melts far higher than CS₂:</b> melting CaO means overcoming strong attractions between Ca²⁺ and O²⁻ throughout the lattice (with charges of 2+ and 2−, these are especially strong). Melting CS₂ only overcomes weak intermolecular forces between neutral molecules. The covalent bonds inside CS₂ do not break.</p></div>`;
const cards = [
  ['Octet rule', 'Atoms tend to gain, lose, or share electrons to get 8 valence electrons (H: 2).'], ['Ionic bond', 'Electrostatic attraction between oppositely charged ions, formed by electron transfer.'], ['Covalent bond', 'A shared pair of electrons between two nonmetal atoms.'],
  ['Cation', 'A positive ion, formed when an atom (usually a metal) loses electrons.'], ['Anion', 'A negative ion, formed when an atom (usually a nonmetal) gains electrons.'], ['Formula unit', 'The simplest ratio of ions in an ionic compound (e.g., NaCl).'],
  ['Polyatomic ion', 'A covalently bonded group of atoms with an overall charge (SO₄²⁻, NH₄⁺).'], ['Lewis structure', 'Diagram showing valence electrons as dots and bonds as lines.'], ['Lone pair', 'A pair of valence electrons not shared in a bond.'],
  ['Double bond', 'Two shared pairs (1σ + 1π).'], ['Triple bond', 'Three shared pairs (1σ + 2π).'], ['Resonance', 'Two or more valid Lewis structures. The real molecule is an average of them.'],
  ['Formal charge', 'Valence e⁻ − lone-pair e⁻ − number of bonds. The best structures minimize it.'], ['Electronegativity', 'Ability of an atom to attract shared electrons.'], ['Nonpolar covalent bond', 'ΔEN < 0.4: electrons shared equally.'], ['Polar covalent bond', '0.4 ≤ ΔEN < 2.0: unequal sharing with partial charges δ+ and δ−.'],
  ['VSEPR theory', 'Electron domains around a central atom repel and arrange themselves as far apart as possible.'], ['Electron domain', 'A region of electron density: a lone pair, or any bond (single, double, or triple counts as one).'],
  ['AXₘEₙ notation', 'A = central atom, X = bonded atoms, E = lone pairs on the central atom.'], ['Hybridization', 'Mixing atomic orbitals to form equivalent hybrid orbitals: sp, sp², sp³, sp³d, sp³d².'],
  ['Sigma (σ) bond', 'Head-on orbital overlap along the bond axis. Every bond has one.'], ['Pi (π) bond', 'Side-by-side overlap of p orbitals, found in double and triple bonds.'],
  ['Dipole', 'Separation of partial positive and negative charge.'], ['Polar molecule', 'A molecule with a net dipole: polar bonds in an asymmetric shape.'], ['Nonpolar molecule', 'Bond dipoles cancel (symmetric shape) or bonds are nonpolar.']
];
const quiz = [
  enQ, enQ, shapeQ, shapeQ, shapeQ, ...(SHOW_HYB_SIGPI ? [sigQ, sigQ] : []),
  () => { const [n, b, w] = pick(ICB); return { type: 'mc', q: `${n} contains which type(s) of bonding?`, noShuffle: true, choices: ['Ionic only', 'Covalent only', 'Both ionic and covalent'], answer: ['ion', 'cov', 'both'].indexOf(b), explain: w }; },
  () => { const m = pick(MOLS.filter(x => !x.ion && !x.skipPolar)); return { type: 'mc', noShuffle: true, q: `Is ${molName(m.f)} (${m.shape.toLowerCase()}) polar or nonpolar?`, choices: ['Polar', 'Nonpolar'], answer: m.polar ? 0 : 1, explain: m.polar ? 'The bond dipoles do not cancel: the shape is asymmetric or the outer atoms differ.' : 'The shape is symmetric with identical outer atoms (or nonpolar bonds), so the dipoles cancel.' }; },
  S('Why does CaO have a much higher melting point than CS₂?', ['CaO has strong attractions between 2+ and 2− ions in a lattice; CS₂ has weak forces between molecules', 'CS₂ has ionic bonds that break easily', 'CaO molecules are heavier', 'CS₂ has hydrogen bonds'], 'Melting an ionic solid overcomes strong ionic attractions. Melting a molecular solid only overcomes weak intermolecular forces.'),
  S('How many total valence electrons are in CO₃²⁻?', ['24', '22', '18', '26'], 'C 4 + 3 × O 6 = 22, plus 2 for the 2− charge = 24.'),
  S('Which molecule has a triple bond?', ['N₂', 'O₂', 'H₂O', 'CH₄'], 'N≡N: each N has one lone pair and the triple bond completes both octets.'),
  S('Metals tend to ___ electrons to form ___ ions.', ['lose; positive', 'gain; negative', 'lose; negative', 'share; neutral'], 'Low ionization energy: metals lose valence electrons → cations.'),
  S('Which statement about the Lewis structure of H₂O is correct?', ['O has two bonding pairs and two lone pairs', 'O has one double bond', 'Each H has a lone pair', 'O has three lone pairs'], '8 valence e⁻: two O–H bonds (4 e⁻) + two lone pairs on O (4 e⁻).'),
  S('Which property is typical of ionic compounds?', ['Conduct electricity when dissolved in water', 'Low melting points', 'Soft and flexible', 'Exist as discrete molecules'], 'Dissolved or melted ions are free to move and carry charge.')
];
function ideasNoHyb(h) { return h.replace('<th>Hybrid.</th>', '').replace(/<td>sp[^<]*<\/td>/g, '').replace(/<div class="idea"><h3>Sigma and pi bonds<\/h3>[\s\S]*?<\/div>/, ''); }
function ideasNoAngles(h) { return h.replace('<th>Angle</th>', '').replace(/<td>[^<]*°[^<]*<\/td>/g, '').replace(' Lone pairs repel more strongly and shrink the angles.', ' Lone pairs repel more strongly than bonding pairs.'); }
function cardsNoHyb(c) { return c.filter(([t]) => !/Hybridization|Sigma|Pi \(/.test(t)).map(([t, d]) => [t, d.replace(/ \(1σ \+ \dπ\)/, '')]); }
UNITS.push({ id: U, num: 5, sym: 'Bd', name: 'Chemical Bonding', blurb: SHOW_HYB_SIGPI ? 'Lewis structures, ionic vs. covalent, ΔEN, VSEPR, hybridization, σ/π, polarity.' : 'Lewis structures, ionic vs. covalent, ΔEN, VSEPR shapes, polarity.', ideas: (h => SHOW_ANGLES ? h : ideasNoAngles(h))(SHOW_HYB_SIGPI ? ideas : ideasNoHyb(ideas)), cards: SHOW_HYB_SIGPI ? cards : cardsNoHyb(cards), quiz,
  tools: [
    { id: 'valence', name: 'Valence electron counter', desc: 'Config with valence e⁻ highlighted', render: toolValence },
    { id: 'lewis', name: 'Lewis structure builder', desc: 'Place bonds and lone pairs; octet check', render: toolLewis },
    { id: 'ionic', name: 'Ionic transfer animation', desc: 'Watch electrons move; ions form', render: toolIonic },
    { id: 'en', name: 'Electronegativity calculator', desc: 'ΔEN bar plus practice set', render: toolEN },
    { id: 'icb', name: 'Ionic / covalent / both', desc: 'Sort compounds by bond type', render: toolICB },
    { id: 'vsepr', name: '3D VSEPR viewer', desc: 'Rotate shapes; predict-the-shape quiz', render: toolVSEPR },
    { id: 'polarity', name: 'Polarity checker', desc: 'Bond dipoles on 3D shapes', render: toolPolarity },
    { id: 'sigpi', name: 'Sigma / pi counter', desc: 'Count σ and π bonds', render: toolSigPi }
  ].filter(t => SHOW_HYB_SIGPI || t.id !== 'sigpi') });
})();

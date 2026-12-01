/* ======================= UNIT 5 — PHASE CHANGES AND HEAT ======================= */
const K_PRESETS = {
  packet: { label: 'Class packet (J)', sys: 'J', cw: 4.18, ci: 2.06, cs: 2.02, hf: 334, hv: 2260 },
  alt: { label: 'Alt. worksheet (J)', sys: 'J', cw: 4.18, ci: 2.09, cs: 2.02, hf: 333, hv: 2260 },
  alt344: { label: 'ΔH_fus 344 worksheet (J)', sys: 'J', cw: 4.18, ci: 2.09, cs: 2.02, hf: 344, hv: 2260 },
  cal: { label: 'Calories', sys: 'cal', cw: 1.0, ci: 0.50, cs: 0.48, hf: 79.72, hv: 539.4 }
};
const K = Object.assign({}, K_PRESETS.packet, Store.get('consts', {}));
const K_LISTENERS = new Set();
function eU() { return K.sys === 'cal' ? 'cal' : 'J'; }
function ekU() { return K.sys === 'cal' ? 'kcal' : 'kJ'; }
function cU() { return K.sys === 'cal' ? 'cal/g·°C' : 'J/g·°C'; }
function hU() { return K.sys === 'cal' ? 'cal/g' : 'J/g'; }
function constPanel(box, onChange) {
  const d = el(`<details class="card" style="margin-bottom:14px"><summary style="cursor:pointer;font-weight:700;min-height:32px">⚙ Constants: <span data-sum></span></summary>
    <div class="stack" style="margin-top:10px"><div class="seg">${Object.entries(K_PRESETS).map(([k, p]) => `<button class="btn sm" type="button" data-p="${k}">${p.label}</button>`).join('')}</div>
    <div class="row">${[['cw', 'c (liquid water)'], ['ci', 'c (ice)'], ['cs', 'c (steam)'], ['hf', 'ΔH_fus'], ['hv', 'ΔH_vap']].map(([k, l]) => `<label class="fld">${l}<input type="number" step="any" data-k="${k}" style="width:110px"></label>`).join('')}</div>
    <p class="small muted">Units follow the preset: J/g·°C and J/g, or cal/g·°C and cal/g. Some worksheets use c(ice) = 2.09 J/g·°C or ΔH_fus = 333 or 344 J/g. Match your packet. These settings apply to every heat tool in this unit and are saved on this device.</p></div></details>`);
  box.appendChild(d);
  function sync() { $$('[data-k]', d).forEach(i => i.value = K[i.dataset.k]); $('[data-sum]', d).textContent = `c_water ${K.cw}, c_ice ${K.ci}, c_steam ${K.cs} ${cU()} · ΔH_fus ${K.hf}, ΔH_vap ${K.hv} ${hU()}`; }
  d.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; Object.assign(K, K_PRESETS[b.dataset.p]); Store.set('consts', K); sync(); K_LISTENERS.forEach(f => f()); });
  d.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const v = parseFloat(e.target.value); if (v > 0) { K[k] = v; Store.set('consts', K); $('[data-sum]', d).textContent = `c_water ${K.cw}, c_ice ${K.ci}, c_steam ${K.cs} ${cU()} · ΔH_fus ${K.hf}, ΔH_vap ${K.hv} ${hU()}`; K_LISTENERS.forEach(f => f()); } });
  sync(); if (onChange) { K_LISTENERS.add(onChange); Live.add(() => K_LISTENERS.delete(onChange)); }
}
/* heat path through ice → water → steam */
const PH = ['ice', 'water', 'steam'], PHN = ['Ice', 'Liquid water', 'Steam'];
function phaseFor(T) { return T < 0 ? 0 : T > 100 ? 2 : 1; }
function phaseOK(p, T) { return p === 0 ? T <= 0 : p === 1 ? (T >= 0 && T <= 100) : T >= 100; }
function heatPath(m, T1, p1, T2, p2) {
  const c = [K.ci, K.cw, K.cs]; const steps = []; let p = p1, T = T1;
  const heating = p2 > p1 || (p2 === p1 && T2 >= T1);
  const f = x => num(x, 4);
  const warm = (p, a, b) => { const q = m * c[p] * (b - a); steps.push({ label: `${PHN[p]} ${b > a ? 'warms' : 'cools'} from ${f(a)} °C to ${f(b)} °C`, kind: 'KE', q, formula: `q = m·c·ΔT = ${f(m)} g × ${c[p]} ${cU()} × (${f(b)} − ${a < 0 ? '(' + f(a) + ')' : f(a)}) °C = ${num(q, 4)} ${eU()}` }); };
  const trans = (lower, dir) => { const melt = lower === 0; const H = melt ? K.hf : K.hv; const q = dir * m * H; const name = dir > 0 ? (melt ? 'Melting at 0 °C' : 'Boiling (vaporization) at 100 °C') : (melt ? 'Freezing at 0 °C' : 'Condensing at 100 °C'); steps.push({ label: name, kind: 'PE', q, formula: `q = ${dir < 0 ? '−' : ''}m·ΔH_${melt ? 'fus' : 'vap'} = ${dir < 0 ? '−' : ''}${f(m)} g × ${H} ${hU()} = ${num(q, 4)} ${eU()}` }); };
  let guard = 0;
  if (heating) { while (guard++ < 6) { const top = p === 0 ? 0 : p === 1 ? 100 : Infinity; const tgt = p === p2 ? T2 : top; if (tgt !== T) warm(p, T, tgt); T = tgt; if (p === p2) break; trans(p, 1); p++; } }
  else { while (guard++ < 6) { const bot = p === 2 ? 100 : p === 1 ? 0 : -Infinity; const tgt = p === p2 ? T2 : bot; if (tgt !== T) warm(p, T, tgt); T = tgt; if (p === p2) break; trans(p - 1, -1); p--; } }
  const total = steps.reduce((s, x) => s + x.q, 0);
  return { steps, total, heating };
}
function pathHTML(m, T1, p1, T2, p2) {
  const r = heatPath(m, T1, p1, T2, p2);
  return { r, html: `<ol class="steps">${r.steps.map(s => `<li><b>${s.label}</b> <span class="badge ${s.kind === 'PE' ? 'pill-warn' : ''}" style="font-size:.7rem">${s.kind === 'PE' ? 'PE changes, T constant' : 'KE changes'}</span><div class="fbox">${s.formula}</div></li>`).join('')}</ol>
    <div class="fbox"><b>q_total = ${r.steps.map(s => num(s.q, 4)).join(' + ').replace(/\+ -/g, '− ')} = ${num(r.total, 4)} ${eU()} = ${num(r.total / 1000, 4)} ${ekU()}</b></div>${r.heating ? '' : `<p class="small">Negative q means heat is <b>released</b> by the water (exothermic): ${num(Math.abs(r.total), 4)} ${eU()} given off.</p>`}` };
}
(() => {
const U = 'u5';
/* ---------- animated heating curve ---------- */
function toolHeating(box) {
  const t = tool(box, 'Animated heating and cooling curve', 'Drag the energy slider. Sloped segments: temperature (average <b>kinetic energy</b>) changes. Flat segments: a phase change, where energy goes into <b>potential energy</b> (breaking or forming attractions between particles).');
  constPanel(t, () => draw());
  const ctl = el(`<div><div class="row" style="margin-bottom:8px"><div class="seg"><button class="btn sm on" type="button" data-m="heat">Heating curve</button><button class="btn sm" type="button" data-m="cool">Cooling curve</button></div><label class="row small">Mass of water <input type="number" id="hcM" value="100" min="1" step="any" style="width:90px"> g</label></div>
    <label class="fld" for="hcE"><span data-elab>Energy added</span><input type="range" id="hcE" min="0" max="1000" value="120"></label></div>`);
  const wrap = el(`<div class="split" style="margin-top:8px"><div data-g></div><div class="stack"><div class="row" style="align-items:stretch;flex-wrap:nowrap"><div data-th style="width:64px;flex:none"></div><div data-p class="grow"></div></div><div class="callout" data-co></div></div></div>`);
  t.append(ctl, wrap);
  const PC = makeCanvas($('[data-p]', wrap), 0.85, 220, 150);
  let mode = 'heat';
  const T0 = -40, T1 = 140;
  function segs() { const m = Math.max(0.1, parseFloat($('#hcM', ctl).value) || 100); return { m, q: [m * K.ci * (0 - T0), m * K.hf, m * K.cw * 100, m * K.hv, m * K.cs * (T1 - 100)] }; }
  function state(frac) {
    const { m, q } = segs(); const tot = q.reduce((a, b) => a + b, 0); let E = frac * tot; let i = 0;
    while (i < 4 && E > q[i]) { E -= q[i]; i++; } const u = q[i] ? Math.min(1, E / q[i]) : 0;
    const T = i === 0 ? T0 + u * (0 - T0) : i === 1 ? 0 : i === 2 ? u * 100 : i === 3 ? 100 : 100 + u * (T1 - 100);
    return { i, u, T, tot, q, m, E: frac * tot };
  }
  const HEAT_LAB = ['Solid (ice) warming', 'Melting (solid ⇌ liquid)', 'Liquid water warming', 'Boiling / vaporization', 'Vapor (steam) warming'];
  const COOL_LAB = ['Ice cooling', 'Freezing / crystallization', 'Liquid water cooling', 'Condensation', 'Steam cooling'];
  let S = state(0.12);
  function draw() {
    const v = +$('#hcE', ctl).value / 1000; const frac = mode === 'heat' ? v : 1 - v; S = state(frac);
    $('[data-elab]', ctl).textContent = `${mode === 'heat' ? 'Energy added' : 'Energy removed'}: ${num((mode === 'heat' ? S.E : S.tot - S.E) / 1000, 3)} ${ekU()} of ${num(S.tot / 1000, 3)} ${ekU()}`;
    // graph
    const W = 420, H = 260, L = 46, B = 36, R = 10, Tp = 12; const X = e => L + (e / S.tot) * (W - L - R), Y = T => H - B - (T - T0) / (T1 - T0) * (H - B - Tp);
    const pts = [[0, T0]]; let acc = 0; S.q.forEach((q, k) => { acc += q; pts.push([acc, [0, 0, 100, 100, T1][k]]); });
    let svg = `<svg class="dia" viewBox="0 0 ${W} ${H}" role="img" aria-label="heating curve">`;
    [-40, 0, 50, 100, 140].forEach(T => { svg += `<line x1="${L}" x2="${W - R}" y1="${Y(T)}" y2="${Y(T)}" stroke="var(--line)" stroke-dasharray="${T === 0 || T === 100 ? '0' : '3 4'}"/><text x="${L - 6}" y="${Y(T) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${T}</text>`; });
    svg += `<text x="12" y="${H / 2}" transform="rotate(-90 12 ${H / 2})" text-anchor="middle" font-size="11" fill="var(--muted)">Temperature (°C)</text><text x="${(W + L) / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">Energy ${mode === 'heat' ? 'added' : 'removed ←'} (${ekU()})</text>`;
    for (let k = 0; k < 5; k++) { const a = pts[k], b = pts[k + 1]; svg += `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${k === S.i ? 'var(--uc)' : 'var(--muted)'}" stroke-width="${k === S.i ? 5 : 3}" stroke-linecap="round"/>`; const mx = (X(a[0]) + X(b[0])) / 2, my = (Y(a[1]) + Y(b[1])) / 2; svg += `<text x="${mx}" y="${my - 9}" text-anchor="middle" font-size="10" fill="var(--fg)">${['S', 'S + L', 'L', 'L + G', 'G'][k]}</text>`; }
    for (let k = 0; k <= 4; k++) { const e = pts.slice(1, k + 2).length ? pts[k + 1][0] : 0; if (k < 4) svg += `<text x="${X(pts[k + 1][0])}" y="${H - B + 14}" text-anchor="middle" font-size="9" fill="var(--muted)">${num(pts[k + 1][0] / 1000, 3)}</text>`; }
    svg += `<circle cx="${X(S.E)}" cy="${Y(S.T)}" r="7" fill="var(--uc)" stroke="var(--surface)" stroke-width="2"/></svg>`;
    $('[data-g]', wrap).innerHTML = svg;
    // thermometer
    const th = (S.T - T0) / (T1 - T0);
    $('[data-th]', wrap).innerHTML = `<svg viewBox="0 0 64 220" width="64" height="220" role="img" aria-label="thermometer"><rect x="24" y="10" width="16" height="170" rx="8" fill="var(--surface-2)" stroke="var(--fg)"/><rect x="28" y="${14 + 162 * (1 - th)}" width="8" height="${162 * th + 6}" fill="#e4572e"/><circle cx="32" cy="192" r="14" fill="#e4572e" stroke="var(--fg)"/><text x="32" y="216" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg)">${num(S.T, 3)}°C</text></svg>`;
    const flat = S.i === 1 || S.i === 3; const lab = (mode === 'heat' ? HEAT_LAB : COOL_LAB)[S.i]; const up = mode === 'heat';
    const segQ = S.i === 0 ? `q = m·c_ice·ΔT = ${num(S.m, 4)} × ${K.ci} × ${num(S.T - T0, 3)}` : S.i === 2 ? `q = m·c_water·ΔT = ${num(S.m, 4)} × ${K.cw} × ${num(S.T, 3)}` : S.i === 4 ? `q = m·c_steam·ΔT = ${num(S.m, 4)} × ${K.cs} × ${num(S.T - 100, 3)}` : S.i === 1 ? `q = m·ΔH_fus = ${num(S.m, 4)} × ${K.hf} (${num(S.u * 100, 3)}% ${up ? 'melted' : 'still liquid'})` : `q = m·ΔH_vap = ${num(S.m, 4)} × ${K.hv} (${num(S.u * 100, 3)}% ${up ? 'vaporized' : 'still gas'})`;
    $('[data-co]', wrap).innerHTML = `<b style="font-size:1.1rem">${lab}</b><p class="small" style="margin-top:4px">${flat ? `<b>Flat segment:</b> temperature stays at ${S.i === 1 ? 0 : 100} °C, so <b>kinetic energy is constant</b>. <b>Potential energy ${up ? 'increases' : 'decreases'}</b> as attractions between molecules are ${up ? 'overcome' : 'formed'}. Two phases are present together.` : `<b>Sloped segment:</b> temperature ${up ? 'rises' : 'falls'}, so the <b>average kinetic energy ${up ? 'increases' : 'decreases'}</b>. Potential energy stays constant (no phase change).`}</p><div class="fbox small">${segQ}</div><p class="small muted">${mode === 'heat' ? 'Endothermic: energy is absorbed.' : 'Exothermic: energy is released.'}</p>`;
  }
  ctl.addEventListener('input', draw);
  ctl.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('[data-m]', ctl).forEach(x => x.classList.toggle('on', x === b)); $('#hcE', ctl).value = mode === 'heat' ? 120 : 120; draw(); });
  draw();
  // particles
  const N = 36; const ps = Array.from({ length: N }, (_, k) => ({ k, x: 0, y: 0, vx: 0, vy: 0, init: false }));
  loop(dt => {
    const { ctx, w, h } = PC; ctx.clearRect(0, 0, w, h);
    const sp = Math.sqrt((S.T + 273.15) / 373.15);
    const nChanged = Math.round(S.u * N);
    const modeOf = k => { if (S.i === 0) return 's'; if (S.i === 1) return k < nChanged ? 'l' : 's'; if (S.i === 2) return 'l'; if (S.i === 3) return k < nChanged ? 'g' : 'l'; return 'g'; };
    const cols = 6, gap = Math.min(w, h) * 0.085, gx = w / 2 - (cols - 1) * gap / 2, gy = h - 10 - 5 * gap;
    for (const p of ps) {
      const md = modeOf(p.k); const lx = gx + (p.k % cols) * gap, ly = gy + Math.floor(p.k / cols) * gap;
      if (!p.init) { p.x = lx; p.y = ly; p.init = true; }
      if (md === 's') { const amp = 1.5 + 2.5 * sp; p.x += (lx + rnd(-amp, amp) - p.x) * Math.min(1, dt * 8); p.y += (ly + rnd(-amp, amp) - p.y) * Math.min(1, dt * 8); p.vx = rnd(-1, 1) * 60; p.vy = rnd(-1, 1) * 60; }
      else {
        const v = (md === 'g' ? 260 : 70) * sp; const cur = Math.hypot(p.vx, p.vy) || 1; p.vx = p.vx / cur * v + rnd(-20, 20); p.vy = p.vy / cur * v + rnd(-20, 20);
        if (md === 'l' && p.y < h * 0.5) p.vy += 900 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const top = md === 'l' ? h * 0.5 : 6;
        if (p.x < 6) { p.x = 6; p.vx = Math.abs(p.vx); } if (p.x > w - 6) { p.x = w - 6; p.vx = -Math.abs(p.vx); }
        if (p.y > h - 6) { p.y = h - 6; p.vy = -Math.abs(p.vy); } if (p.y < top && md === 'g') { p.y = top; p.vy = Math.abs(p.vy); }
      }
      ctx.fillStyle = md === 's' ? '#7fb3ff' : md === 'l' ? '#3a86ff' : '#e4572e'; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(3, gap * 0.32), 0, 7); ctx.fill();
    }
    ctx.fillStyle = Theme.get('--muted'); ctx.font = '11px sans-serif'; ctx.fillText('particle view', 6, 14);
  });
}
/* ---------- multi-step heat calculator ---------- */
function heatProblem() {
  const r1 = () => Math.random() < 0.5 ? ri(10, 250) : rf(rnd(10, 250), 1);
  const m = r1(); const kind = ri(1, 7); let T1, p1, T2, p2;
  const tv = (a, b) => Math.random() < 0.5 ? ri(a, b) : rf(rnd(a, b), 1);
  if (kind === 1) { T1 = tv(-40, -5); p1 = 0; T2 = tv(10, 95); p2 = 1; }
  else if (kind === 2) { T1 = tv(-30, -5); p1 = 0; T2 = tv(105, 140); p2 = 2; }
  else if (kind === 3) { T1 = tv(10, 90); p1 = 1; T2 = tv(105, 130); p2 = 2; }
  else if (kind === 4) { T1 = tv(105, 140); p1 = 2; T2 = tv(15, 90); p2 = 1; }
  else if (kind === 5) { T1 = tv(10, 80); p1 = 1; T2 = tv(-30, -5); p2 = 0; }
  else if (kind === 6) { T1 = 0; p1 = 0; T2 = tv(20, 90); p2 = 1; }
  else { T1 = tv(-35, -10); p1 = 0; T2 = 0; p2 = 1; }
  const desc = (T, p) => `${PH[p] === 'water' ? 'liquid water' : PH[p]} at ${T} °C`;
  const { r, html } = pathHTML(m, T1, p1, T2, p2);
  const rel = !r.heating;
  return { type: 'num', q: `How much heat is ${rel ? '<b>released</b>' : '<b>absorbed</b>'} when <b>${m} g</b> of ${desc(T1, p1)} ${rel ? 'is cooled to' : 'is heated to'} ${desc(T2, p2)}?<p class="small muted">Using c_ice = ${K.ci}, c_water = ${K.cw}, c_steam = ${K.cs} ${cU()}; ΔH_fus = ${K.hf}, ΔH_vap = ${K.hv} ${hU()}.</p>`, answer: Math.abs(r.total), units: K.sys === 'cal' ? [{ u: 'cal', f: 1 }, { u: 'kcal', f: 1000 }] : [{ u: 'J', f: 1 }, { u: 'kJ', f: 1000 }], explain: html, show: `${num(Math.abs(r.total), 4)} ${eU()} (${num(Math.abs(r.total) / 1000, 4)} ${ekU()})` };
}
const SUBST = [['water', 4.18], ['aluminum', 0.897], ['copper', 0.385], ['iron', 0.449], ['ethanol', 2.44], ['granite', 0.790], ['glass', 0.840], ['lead', 0.129], ['silver', 0.235], ['gold', 0.129]];
function mcdtProblem() {
  const [s, c0] = pick(SUBST); const c = s === 'water' ? 4.18 : c0; const m = rf(rnd(15, 400), 1); const Ti = rf(rnd(5, 40), 1); const dT = rf(rnd(8, 60), 1); const Tf = rf(Ti + dT, 1); const q = m * c * dT; const v = ri(1, 4);
  const base = `<div class="fbox">q = m·c·ΔT</div>`;
  if (v === 1) return { type: 'num', q: `How much heat is needed to raise <b>${m} g</b> of ${s} (c = ${c} J/g·°C) from ${Ti} °C to ${Tf} °C?`, answer: q, units: [{ u: 'J', f: 1 }, { u: 'kJ', f: 1000 }], explain: `${base}<div class="fbox">q = ${m} g × ${c} J/g·°C × (${Tf} − ${Ti}) °C = ${num(q, 4)} J</div>`, show: `${num(q, 4)} J` };
  if (v === 2) { const qq = rf(q, 0); return { type: 'num', q: `A ${m} g sample of a metal absorbs <b>${qq} J</b> and warms from ${Ti} °C to ${Tf} °C. What is its specific heat?`, answer: qq / (m * dT), unit: 'J/g·°C', explain: `${base}<div class="fbox">c = q / (m·ΔT) = ${qq} J / (${m} g × ${rf(dT, 1)} °C) = ${num(qq / (m * dT), 3)} J/g·°C</div>${s !== 'water' ? `That matches <b>${s}</b>.` : ''}`, show: `${num(qq / (m * dT), 3)} J/g·°C` }; }
  if (v === 3) { const qq = rf(q, 0); return { type: 'num', q: `<b>${qq} J</b> of heat raises the temperature of a sample of ${s} (c = ${c} J/g·°C) by ${rf(dT, 1)} °C. What is the mass?`, answer: qq / (c * dT), unit: 'g', explain: `${base}<div class="fbox">m = q / (c·ΔT) = ${qq} / (${c} × ${rf(dT, 1)}) = ${num(qq / (c * dT), 4)} g</div>`, show: `${num(qq / (c * dT), 4)} g` }; }
  const qq = rf(q, 0); return { type: 'num', q: `${m} g of ${s} (c = ${c} J/g·°C) at ${Ti} °C absorbs <b>${qq} J</b>. What is its final temperature?`, answer: Ti + qq / (m * c), unit: '°C', abs: 0.5, explain: `${base}<div class="fbox">ΔT = q / (m·c) = ${qq} / (${m} × ${c}) = ${num(qq / (m * c), 4)} °C<br>T_f = ${Ti} + ${num(qq / (m * c), 4)} = ${num(Ti + qq / (m * c), 4)} °C</div>`, show: `${num(Ti + qq / (m * c), 4)} °C` };
}
function phaseProblem() {
  const m = rf(rnd(5, 300), 1); const v = ri(1, 4);
  const [nm, H, hn] = v <= 2 ? ['melt', K.hf, 'fus'] : ['vaporize', K.hv, 'vap'];
  if (v % 2) return { type: 'num', q: `How much energy is needed to ${nm} <b>${m} g</b> of ${nm === 'melt' ? 'ice at 0 °C' : 'water at 100 °C'}? (ΔH_${hn} = ${H} ${hU()})`, answer: m * H, units: K.sys === 'cal' ? [{ u: 'cal', f: 1 }, { u: 'kcal', f: 1000 }] : [{ u: 'J', f: 1 }, { u: 'kJ', f: 1000 }], explain: `Temperature is constant during a phase change, so use <b>q = m·ΔH</b>, not mcΔT.<div class="fbox">q = ${m} g × ${H} ${hU()} = ${num(m * H, 4)} ${eU()}</div>`, show: `${num(m * H, 4)} ${eU()}` };
  const q = rf(m * H, 0); return { type: 'num', q: `<b>${q} ${eU()}</b> is absorbed while a sample ${nm === 'melt' ? 'melts at 0 °C' : 'boils at 100 °C'}. What mass of water ${nm === 'melt' ? 'melted' : 'vaporized'}? (ΔH_${hn} = ${H} ${hU()})`, answer: q / H, unit: 'g', explain: `<div class="fbox">m = q / ΔH = ${q} / ${H} = ${num(q / H, 4)} g</div>`, show: `${num(q / H, 4)} g` };
}
function toolMultiStep(box) {
  const t = tool(box, 'Multi-step heat calculator', 'Enter a mass and starting and ending conditions. The calculator splits the problem into steps (warm, melt, warm, boil, warm), shows each q with its formula, and adds them up.');
  constPanel(t, () => calc());
  const f = el(`<div class="row" style="align-items:flex-end"><label class="fld">Mass (g)<input type="number" id="msM" value="125" step="any" style="width:100px"></label>
    <label class="fld">Start temp (°C)<input type="number" id="msT1" value="-32.9" step="any" style="width:100px"></label><label class="fld">Start phase${selectHTML('msP1', [[0, 'ice'], [1, 'liquid'], [2, 'steam']], 0)}</label>
    <label class="fld">End temp (°C)<input type="number" id="msT2" value="75" step="any" style="width:100px"></label><label class="fld">End phase${selectHTML('msP2', [[0, 'ice'], [1, 'liquid'], [2, 'steam']], 1)}</label></div>`);
  const out = el('<div style="margin-top:12px"></div>'); t.append(f, out);
  function calc() {
    const m = parseFloat($('#msM', f).value), T1 = parseFloat($('#msT1', f).value), T2 = parseFloat($('#msT2', f).value), p1 = +$('#msP1', f).value, p2 = +$('#msP2', f).value;
    if (!(m > 0) || isNaN(T1) || isNaN(T2)) { out.innerHTML = '<p class="small" style="color:var(--bad)">Enter a positive mass and both temperatures.</p>'; return; }
    if (!phaseOK(p1, T1) || !phaseOK(p2, T2)) { out.innerHTML = `<p class="small" style="color:var(--bad)">At 1 atm, ice is ≤ 0 °C, liquid water is 0–100 °C, and steam is ≥ 100 °C. Check the phase for each temperature.</p>`; return; }
    out.innerHTML = `<div class="callout">${pathHTML(m, T1, p1, T2, p2).html}</div>`;
  }
  f.addEventListener('input', e => { if (e.target.id === 'msT1') $('#msP1', f).value = phaseFor(parseFloat(e.target.value)); if (e.target.id === 'msT2') $('#msP2', f).value = phaseFor(parseFloat(e.target.value)); calc(); });
  f.addEventListener('change', calc); calc();
  t.appendChild(el('<div class="hr"></div>')); t.appendChild(el('<h3 style="margin-bottom:8px">Random heat problems</h3>'));
  const seg = el(`<div class="seg" style="margin-bottom:10px"><button class="btn sm on" type="button" data-g="multi">Multi-step</button><button class="btn sm" type="button" data-g="mcdt">q = m·c·ΔT</button><button class="btn sm" type="button" data-g="phase">q = m·ΔH</button><button class="btn sm" type="button" data-g="mix">Mixed</button></div>`);
  const area = el('<div></div>'); t.append(seg, area);
  const G = { multi: heatProblem, mcdt: mcdtProblem, phase: phaseProblem, mix: () => pick([heatProblem, mcdtProblem, phaseProblem])() };
  const go = g => { area.innerHTML = ''; Drill(area, G[g], U); };
  seg.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; $$('[data-g]', seg).forEach(x => x.classList.toggle('on', x === b)); go(b.dataset.g); }; go('multi');
}
/* ---------- specific heat demos ---------- */
function thermoSVG(T, label, max = 100) { const f = clamp((T - 0) / max, 0, 1); return `<svg viewBox="0 0 70 200" width="70" height="200" role="img" aria-label="${label} thermometer"><rect x="27" y="8" width="16" height="150" rx="8" fill="var(--surface-2)" stroke="var(--fg)"/><rect x="31" y="${12 + 142 * (1 - f)}" width="8" height="${142 * f + 6}" fill="#e4572e"/><circle cx="35" cy="170" r="13" fill="#e4572e" stroke="var(--fg)"/><text x="35" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg)">${num(T, 3)}°C</text></svg>`; }
function toolSpecHeat(box) {
  const t = tool(box, 'Specific heat demos', 'Specific heat (c) is the energy needed to raise 1 g of a substance by 1 °C. With the same energy input, a larger mass or a higher c means a <b>smaller</b> temperature change.');
  const seg = el(`<div class="seg" style="margin-bottom:10px"><button class="btn sm on" type="button" data-s="pots">Two pots, same burner</button><button class="btn sm" type="button" data-s="sun">Car hood vs. puddle</button></div>`);
  const ctl = el(`<div class="row" style="margin-bottom:8px"><button class="btn primary" type="button" data-play>▶ Play</button><button class="btn ghost" type="button" data-reset>Reset</button><label class="grow fld" for="shT" style="min-width:200px"><span data-tl>Time: 0 s</span><input type="range" id="shT" min="0" max="300" value="0"></label></div>`);
  const stage = el('<div class="row" style="justify-content:space-around;align-items:flex-end"></div>'); const note = el('<div class="callout small" style="margin-top:10px"></div>');
  t.append(seg, ctl, stage, note);
  let sc = 'pots', playing = false;
  const S = {
    pots: { tmax: 300, P: 500, a: { name: 'Small pot: 500 g water', m: 500, c: 4.18 }, b: { name: 'Big pot: 1000 g water', m: 1000, c: 4.18 }, cap: 100, take: 'Same energy per second, but the big pot has twice the mass, so it warms half as fast: ΔT = q / (m·c). This is why a full pot takes longer to boil.' },
    sun: { tmax: 120, P: 200, a: { name: 'Steel car hood (1000 g, c = 0.45)', m: 1000, c: 0.45 }, b: { name: 'Puddle of water (1000 g, c = 4.18)', m: 1000, c: 4.18 }, cap: 95, take: 'Equal mass and equal sunlight, but water’s specific heat is about 9× larger than steel’s. The hood heats up about 9 times as much, and the puddle barely warms. Water’s high specific heat (from hydrogen bonding) moderates coastal climates and your body temperature.' }
  };
  function draw() {
    const s = S[sc]; const tt = +$('#shT', ctl).value * s.tmax / 300; $('[data-tl]', ctl).textContent = `Time: ${Math.round(tt)} s · energy into each: q = P·t = ${s.P} J/s × ${Math.round(tt)} s = ${num(s.P * tt, 4)} J`;
    const T = o => Math.min(s.cap, 20 + s.P * tt / (o.m * o.c));
    const card = (o, k) => `<div class="stack" style="align-items:center;max-width:46%">${thermoSVG(T(o), o.name, s.cap)}<div class="center small"><b>${o.name}</b><div class="mono" style="font-size:.78rem">ΔT = q/(m·c) = ${num(s.P * tt, 4)} / (${o.m} × ${o.c})<br>= ${num(T(o) - 20, 3)} °C${T(o) >= s.cap ? (sc === 'pots' ? ' (boiling!)' : ' (hot!)') : ''}</div></div></div>`;
    stage.innerHTML = card(s.a) + card(s.b); note.innerHTML = s.take;
  }
  seg.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; sc = b.dataset.s; $$('[data-s]', seg).forEach(x => x.classList.toggle('on', x === b)); $('#shT', ctl).value = 0; draw(); };
  ctl.addEventListener('input', draw);
  ctl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('play' in b.dataset) { playing = !playing; b.textContent = playing ? '❚❚ Pause' : '▶ Play'; } if ('reset' in b.dataset) { $('#shT', ctl).value = 0; draw(); } });
  loop(dt => { if (!playing) return; const r = $('#shT', ctl); let v = +r.value + dt * 30; if (v >= 300) { v = 300; playing = false; $('[data-play]', ctl).textContent = '▶ Play'; } r.value = v; draw(); });
  draw();
}
/* ---------- calorimetry lab ---------- */
const METALS = [['Aluminum', 0.897], ['Copper', 0.385], ['Iron', 0.449], ['Lead', 0.129], ['Silver', 0.235], ['Zinc', 0.388], ['Gold', 0.129]];
function mixSolve(m1, c1, T1, m2, c2, T2) { return (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2); }
function calorQ() {
  const v = ri(1, 3); const cw = 4.18;
  if (v === 1) { const [n, c] = pick(METALS); const mm = rf(rnd(20, 150), 1), Tm = rf(rnd(70, 100), 1), mw = rf(rnd(50, 250), 1), Tw = rf(rnd(15, 25), 1); const Tf = mixSolve(mm, c, Tm, mw, cw, Tw);
    return { type: 'num', q: `A <b>${mm} g</b> piece of ${n.toLowerCase()} (c = ${c} J/g·°C) at <b>${Tm} °C</b> is dropped into <b>${mw} g</b> of water at <b>${Tw} °C</b>. What is the final temperature?`, answer: Tf, unit: '°C', tol: 0.01, abs: Math.max(0.2, Tf * 0.01), explain: `Heat lost by metal = heat gained by water:<div class="fbox">−m_m c_m (T_f − T_m) = m_w c_w (T_f − T_w)<br>T_f = (m_m c_m T_m + m_w c_w T_w) / (m_m c_m + m_w c_w)<br>= (${mm}·${c}·${Tm} + ${mw}·${cw}·${Tw}) / (${mm}·${c} + ${mw}·${cw})<br>= ${num(mm * c * Tm + mw * cw * Tw, 5)} / ${num(mm * c + mw * cw, 5)} = <b>${num(Tf, 4)} °C</b></div>Check: metal loses ${num(mm * c * (Tm - Tf), 4)} J and water gains ${num(mw * cw * (Tf - Tw), 4)} J. ✓`, show: `${num(Tf, 4)} °C` }; }
  if (v === 2) { const [n, c] = pick(METALS); const mm = rf(rnd(20, 150), 1), Tm = rf(rnd(80, 100), 1), mw = rf(rnd(50, 200), 1), Tw = rf(rnd(18, 24), 1); const Tf = rf(mixSolve(mm, c, Tm, mw, cw, Tw), 1); const cc = mw * cw * (Tf - Tw) / (mm * (Tm - Tf));
    return { type: 'num', q: `A <b>${mm} g</b> unknown metal at <b>${Tm} °C</b> is placed in <b>${mw} g</b> of water at <b>${Tw} °C</b>. The final temperature is <b>${Tf} °C</b>. Find the metal’s specific heat.`, answer: cc, unit: 'J/g·°C', explain: `<div class="fbox">q_water = m_w c_w ΔT_w = ${mw} × ${cw} × (${Tf} − ${Tw}) = ${num(mw * cw * (Tf - Tw), 4)} J<br>q_metal = −q_water → c_m = q_water / (m_m × (T_m − T_f))<br>c_m = ${num(mw * cw * (Tf - Tw), 4)} / (${mm} × ${rf(Tm - Tf, 1)}) = <b>${num(cc, 3)} J/g·°C</b></div>Closest match: <b>${METALS.reduce((b, x) => Math.abs(x[1] - cc) < Math.abs(b[1] - cc) ? x : b)[0]}</b>.`, show: `${num(cc, 3)} J/g·°C` }; }
  const m1 = rf(rnd(50, 300), 1), T1 = rf(rnd(60, 90), 1), m2 = rf(rnd(50, 300), 1), T2 = rf(rnd(5, 25), 1); const Tf = mixSolve(m1, 1, T1, m2, 1, T2);
  return { type: 'num', q: `<b>${m1} g</b> of water at <b>${T1} °C</b> is mixed with <b>${m2} g</b> of water at <b>${T2} °C</b>. What is the final temperature?`, answer: Tf, unit: '°C', abs: Math.max(0.2, Tf * 0.01), explain: `Same substance, so c cancels:<div class="fbox">m₁(T₁ − T_f) = m₂(T_f − T₂)<br>T_f = (m₁T₁ + m₂T₂)/(m₁ + m₂) = (${m1}·${T1} + ${m2}·${T2}) / ${rf(m1 + m2, 1)} = <b>${num(Tf, 4)} °C</b></div>`, show: `${num(Tf, 4)} °C` };
}
function toolCalor(box) {
  const t = tool(box, 'Calorimetry lab', 'Drop a hot metal into water, or mix two water samples. In an insulated calorimeter, <b>heat lost = heat gained</b>.');
  const seg = el(`<div class="seg" style="margin-bottom:10px"><button class="btn sm on" type="button" data-m="metal">Metal into water</button><button class="btn sm" type="button" data-m="water">Mix two waters</button></div>`);
  const f = el(`<div class="row" style="align-items:flex-end"></div>`);
  const stage = el(`<div class="split" style="margin-top:12px"><div data-g></div><div class="callout small" data-eq></div></div>`);
  t.append(seg, f, el(`<div class="row" style="margin-top:8px"><button class="btn primary" type="button" data-drop>▶ Combine and watch</button></div>`), stage);
  let mode = 'metal', anim = 1, playing = false;
  function form() {
    f.innerHTML = mode === 'metal' ? `<label class="fld">Metal${selectHTML('clMet', METALS.map(([n, c]) => [c, `${n} (c = ${c})`]), 0.385)}</label><label class="fld">Metal mass (g)<input type="number" id="clMm" value="50" step="any" style="width:90px"></label><label class="fld">Metal temp (°C)<input type="number" id="clTm" value="95" step="any" style="width:90px"></label><label class="fld">Water mass (g)<input type="number" id="clMw" value="100" step="any" style="width:90px"></label><label class="fld">Water temp (°C)<input type="number" id="clTw" value="20" step="any" style="width:90px"></label>`
      : `<label class="fld">Hot water mass (g)<input type="number" id="clMm" value="150" step="any" style="width:100px"></label><label class="fld">Hot temp (°C)<input type="number" id="clTm" value="80" step="any" style="width:90px"></label><label class="fld">Cold water mass (g)<input type="number" id="clMw" value="100" step="any" style="width:100px"></label><label class="fld">Cold temp (°C)<input type="number" id="clTw" value="15" step="any" style="width:90px"></label>`;
  }
  function vals() { const g = id => parseFloat($('#' + id, f).value); const c1 = mode === 'metal' ? parseFloat($('#clMet', f).value) : 4.18; return { m1: g('clMm'), c1, T1: g('clTm'), m2: g('clMw'), c2: 4.18, T2: g('clTw') }; }
  function draw() {
    const v = vals(); if (![v.m1, v.T1, v.m2, v.T2].every(isFinite) || v.m1 <= 0 || v.m2 <= 0) { $('[data-eq]', stage).innerHTML = 'Enter positive masses and both temperatures.'; return; }
    const Tf = mixSolve(v.m1, v.c1, v.T1, v.m2, v.c2, v.T2); const k = 4;
    const Ta = Tf + (v.T1 - Tf) * Math.exp(-k * anim * (1 - (playing ? 0 : 0))), Tb = Tf + (v.T2 - Tf) * Math.exp(-k * anim);
    const W = 360, H = 200, L = 36, B = 26, lo = Math.min(v.T1, v.T2) - 5, hi = Math.max(v.T1, v.T2) + 5; const Y = T => H - B - (T - lo) / (hi - lo) * (H - B - 10), X = s => L + s * (W - L - 10);
    let pa = '', pb = ''; for (let s = 0; s <= anim + 1e-9; s += 0.02) { const ta = Tf + (v.T1 - Tf) * Math.exp(-k * s), tb = Tf + (v.T2 - Tf) * Math.exp(-k * s); pa += `${s ? 'L' : 'M'}${X(s)},${Y(ta)} `; pb += `${s ? 'L' : 'M'}${X(s)},${Y(tb)} `; }
    $('[data-g]', stage).innerHTML = `<svg class="dia" viewBox="0 0 ${W} ${H}" role="img" aria-label="temperature vs time"><line x1="${L}" y1="${Y(Tf)}" x2="${W - 10}" y2="${Y(Tf)}" stroke="var(--line)" stroke-dasharray="4 4"/><text x="${W - 12}" y="${Y(Tf) - 4}" text-anchor="end" font-size="11" fill="var(--muted)">T_f = ${num(Tf, 4)} °C</text>
      <path d="${pa}" fill="none" stroke="#e4572e" stroke-width="3"/><path d="${pb}" fill="none" stroke="#3a86ff" stroke-width="3"/><line x1="${L}" y1="10" x2="${L}" y2="${H - B}" stroke="var(--fg)"/><line x1="${L}" y1="${H - B}" x2="${W - 10}" y2="${H - B}" stroke="var(--fg)"/>
      <text x="${L - 4}" y="${Y(v.T1) + 4}" text-anchor="end" font-size="10" fill="#e4572e">${num(v.T1, 3)}</text><text x="${L - 4}" y="${Y(v.T2) + 4}" text-anchor="end" font-size="10" fill="#3a86ff">${num(v.T2, 3)}</text><text x="${(W + L) / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">time →</text>
      <text x="${L + 6}" y="20" font-size="11" fill="#e4572e">${mode === 'metal' ? 'metal' : 'hot water'}: ${num(Ta, 3)} °C</text><text x="${L + 6}" y="34" font-size="11" fill="#3a86ff">${mode === 'metal' ? 'water' : 'cold water'}: ${num(Tb, 3)} °C</text></svg>`;
    const n1 = mode === 'metal' ? 'm_metal' : 'm_hot', n2 = mode === 'metal' ? 'm_water' : 'm_cold';
    $('[data-eq]', stage).innerHTML = `<b>Heat lost = heat gained</b><div class="fbox">−${n1}·c₁·(T_f − T₁) = ${n2}·c₂·(T_f − T₂)</div><div class="fbox">T_f = (m₁c₁T₁ + m₂c₂T₂) / (m₁c₁ + m₂c₂)<br>= (${v.m1}·${v.c1}·${v.T1} + ${v.m2}·${v.c2}·${v.T2}) / (${v.m1}·${v.c1} + ${v.m2}·${v.c2})<br>= <b>${num(Tf, 4)} °C</b></div>
      <p>${mode === 'metal' ? 'Metal' : 'Hot water'} loses q = ${v.m1} × ${v.c1} × ${num(v.T1 - Tf, 4)} = <b>${num(v.m1 * v.c1 * (v.T1 - Tf), 4)} J</b><br>${mode === 'metal' ? 'Water' : 'Cold water'} gains q = ${v.m2} × ${v.c2} × ${num(Tf - v.T2, 4)} = <b>${num(v.m2 * v.c2 * (Tf - v.T2), 4)} J</b></p>${mode === 'metal' ? `<p class="muted">The metal’s temperature changes much more than the water’s because its specific heat is smaller (and often its mass is too).</p>` : ''}`;
  }
  seg.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('[data-m]', seg).forEach(x => x.classList.toggle('on', x === b)); form(); anim = 1; draw(); };
  f.addEventListener('input', () => { anim = 1; draw(); }); f.addEventListener('change', () => { anim = 1; draw(); });
  $('[data-drop]', t).onclick = () => { anim = 0; playing = true; };
  loop(dt => { if (!playing) return; anim = Math.min(1, anim + dt / 3); draw(); if (anim >= 1) playing = false; });
  form(); draw();
  t.appendChild(el('<div class="hr"></div>')); t.appendChild(el('<h3 style="margin-bottom:8px">Calorimetry problems (c_water = 4.18 J/g·°C)</h3>'));
  Drill(t, calorQ, U);
}
/* ---------- vapor pressure curves ---------- */
const LIQ = [{ n: 'A', like: 'like diethyl ether', A: 6.92032, B: 1064.07, C: 228.8, col: '#e4572e' }, { n: 'B', like: 'like ethanol', A: 8.20417, B: 1642.89, C: 230.3, col: '#2a9d8f' }, { n: 'C', like: 'like water', A: 8.07131, B: 1730.63, C: 233.426, col: '#3a86ff' }];
const vp = (L, T) => 10 ** (L.A - L.B / (L.C + T));
const bpAt = (L, P) => L.B / (L.A - Math.log10(P)) - L.C;
function vpQ() {
  const v = ri(1, 5); const L = pick(LIQ);
  if (v === 1) return { type: 'num', q: `Using the vapor pressure curves, what is the <b>normal boiling point</b> of liquid ${L.n}? (read to the nearest few degrees)`, answer: bpAt(L, 760), unit: '°C', abs: 3, explain: `The normal boiling point is where the curve crosses <b>760 torr (1 atm)</b>: about ${num(bpAt(L, 760), 3)} °C.`, show: `≈ ${Math.round(bpAt(L, 760))} °C` };
  if (v === 2) { const P = pick([200, 300, 400, 500, 600, 1000, 1200]); const b = bpAt(L, P); if (b < 0 || b > 120) return vpQ(); return { type: 'num', q: `If the external pressure is <b>${P} torr</b>, at what temperature does liquid ${L.n} boil?`, answer: b, unit: '°C', abs: 3, explain: `A liquid boils when its vapor pressure equals the external pressure. Read across at ${P} torr to curve ${L.n}: about ${num(b, 3)} °C.`, show: `≈ ${Math.round(b)} °C` }; }
  if (v === 3) return MC('Which liquid has the <b>strongest</b> intermolecular forces?', ['C', 'A', 'B', 'They are equal'], 'Liquid C has the lowest vapor pressure at every temperature and the highest boiling point. Its molecules are held most strongly (like water’s hydrogen bonding).');
  if (v === 4) { const T = pick([20, 30, 40, 50]); return MC(`At ${T} °C, which liquid has the <b>highest vapor pressure</b>?`, ['A', 'B', 'C'], `A’s curve is highest at every temperature (${num(vp(LIQ[0], T), 3)} torr at ${T} °C). Weak intermolecular forces let molecules escape easily: A is the most volatile.`); }
  const T = pick([40, 50, 60, 70]); return { type: 'num', q: `What is the vapor pressure of liquid ${L === LIQ[0] ? 'B' : L.n} at <b>${T} °C</b>? (read the graph; ±10%)`, answer: vp(L === LIQ[0] ? LIQ[1] : L, T), unit: 'torr', tol: 0.1, explain: `Go up from ${T} °C to the curve, then across: about ${num(vp(L === LIQ[0] ? LIQ[1] : L, T), 3)} torr.`, show: `≈ ${Math.round(vp(L === LIQ[0] ? LIQ[1] : L, T))} torr` };
}
function toolVP(box) {
  const t = tool(box, 'Vapor pressure curves', 'Drag the dashed <b>atmospheric pressure</b> line. A liquid <b>boils</b> when its vapor pressure equals the pressure above it. At 760 torr you read the <b>normal boiling points</b>.');
  const ctl = el(`<div class="row small" style="margin-bottom:8px"><span class="muted">Set pressure:</span><button class="btn sm" type="button" data-p="760">Sea level 760</button><button class="btn sm" type="button" data-p="630">Denver ~630</button><button class="btn sm" type="button" data-p="253">Everest ~253</button><button class="btn sm" type="button" data-p="1520">Pressure cooker ~1520</button></div>`);
  const g = el('<div></div>'); const out = el('<div class="callout small" style="margin-top:8px"></div>'); t.append(ctl, g, out);
  let P = 760; const W = 460, H = 300, L = 50, B = 36, R = 12, Tp = 10, Tmax = 120, Pmax = 1600;
  const X = T => L + T / Tmax * (W - L - R), Y = p => H - B - p / Pmax * (H - B - Tp), Pinv = y => (H - B - y) / (H - B - Tp) * Pmax;
  function draw() {
    let s = `<svg class="dia" viewBox="0 0 ${W} ${H}" style="touch-action:none;cursor:ns-resize" role="img" aria-label="vapor pressure curves">`;
    for (let T = 0; T <= Tmax; T += 20) s += `<line x1="${X(T)}" y1="${Tp}" x2="${X(T)}" y2="${H - B}" stroke="var(--line)"/><text x="${X(T)}" y="${H - B + 14}" text-anchor="middle" font-size="11" fill="var(--muted)">${T}</text>`;
    for (let p = 0; p <= Pmax; p += 200) s += `<line x1="${L}" y1="${Y(p)}" x2="${W - R}" y2="${Y(p)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(p) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${p}</text>`;
    s += `<line x1="${L}" y1="${Y(760)}" x2="${W - R}" y2="${Y(760)}" stroke="var(--muted)" stroke-width="1.5"/><text x="${W - R - 2}" y="${Y(760) - 4}" text-anchor="end" font-size="10" fill="var(--muted)">760 torr = 1 atm</text>`;
    s += `<text x="${(W + L) / 2}" y="${H - 4}" text-anchor="middle" font-size="11" fill="var(--muted)">Temperature (°C)</text><text x="12" y="${H / 2}" transform="rotate(-90 12 ${H / 2})" text-anchor="middle" font-size="11" fill="var(--muted)">Vapor pressure (torr)</text>`;
    LIQ.forEach(Lq => { let d = ''; for (let T = 0; T <= Tmax; T += 1) { const p = vp(Lq, T); if (p > Pmax) break; d += `${d ? 'L' : 'M'}${X(T).toFixed(1)},${Y(p).toFixed(1)} `; } s += `<path d="${d}" fill="none" stroke="${Lq.col}" stroke-width="3"/>`; const Tl = Math.min(Tmax - 8, bpAt(Lq, 1450)); s += `<text x="${X(Tl) + 6}" y="${Y(Math.min(1450, vp(Lq, Tl)))}" font-size="13" font-weight="700" fill="${Lq.col}">${Lq.n}</text>`; });
    s += `<line x1="${L}" y1="${Y(P)}" x2="${W - R}" y2="${Y(P)}" stroke="var(--fg)" stroke-width="2.5" stroke-dasharray="7 5"/><rect x="${L}" y="${Y(P) - 14}" width="${W - L - R}" height="28" fill="transparent" data-drag/><text x="${L + 6}" y="${Y(P) - 6}" font-size="11" font-weight="700" fill="var(--fg)">P_atm = ${Math.round(P)} torr</text>`;
    LIQ.forEach(Lq => { const b = bpAt(Lq, P); if (b >= 0 && b <= Tmax) s += `<line x1="${X(b)}" y1="${Y(P)}" x2="${X(b)}" y2="${H - B}" stroke="${Lq.col}" stroke-dasharray="3 3"/><circle cx="${X(b)}" cy="${Y(P)}" r="5" fill="${Lq.col}"/>`; });
    s += '</svg>'; g.innerHTML = s;
    out.innerHTML = `<b>Boiling points at ${Math.round(P)} torr (${num(P / 760, 3)} atm):</b> ${LIQ.map(Lq => { const b = bpAt(Lq, P); return `<span style="color:${Lq.col};font-weight:700">${Lq.n}</span> ${b < 0 ? '< 0' : b > Tmax ? `> ${Tmax}` : num(b, 3)} °C <span class="muted">(${Lq.like})</span>`; }).join(' · ')}<br>Normal boiling points (760 torr): ${LIQ.map(Lq => `${Lq.n} ≈ ${num(bpAt(Lq, 760), 3)} °C`).join(', ')}. <b>C has the strongest IMFs</b> (lowest vapor pressure, highest boiling point), and A has the weakest. Lower the pressure and every liquid boils at a lower temperature.`;
  }
  let dragging = false;
  g.addEventListener('pointerdown', e => { const sv = $('svg', g); if (!sv) return; dragging = true; try { g.setPointerCapture(e.pointerId); } catch (_) { } P = clamp(Pinv(svgPt(sv, e).y), 50, Pmax - 20); draw(); });
  g.addEventListener('pointermove', e => { if (!dragging) return; P = clamp(Pinv(svgPt($('svg', g), e).y), 50, Pmax - 20); draw(); });
  g.addEventListener('pointerup', () => dragging = false); g.addEventListener('pointercancel', () => dragging = false);
  ctl.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { P = +b.dataset.p; draw(); } };
  draw();
  t.appendChild(el('<div class="hr"></div>')); t.appendChild(el('<h3 style="margin-bottom:8px">Read the graph</h3>'));
  Drill(t, vpQ, U);
}
/* ---------- particle simulator ---------- */
function toolParticleSim(box) {
  const t = tool(box, 'Particle simulator', 'Raise the temperature: particles in every state move faster because temperature measures their <b>average kinetic energy</b>. The arrangement depends on how well intermolecular forces hold the particles.');
  const ctl = el(`<label class="fld" for="psT"><span data-tl></span><input type="range" id="psT" min="10" max="100" value="45"></label>`);
  const row = el(`<div class="row" style="align-items:flex-start;margin-top:8px"></div>`); t.append(ctl, row);
  const boxes = ['Solid', 'Liquid', 'Gas'].map(n => { const c = el(`<div class="grow" style="min-width:150px"><h4 class="center" style="margin-bottom:4px">${n}</h4></div>`); row.appendChild(c); const cv = makeCanvas(c, 1, 220, 140); c.appendChild(el(`<p class="small muted">${{ Solid: 'Packed in a fixed pattern, vibrating in place. Definite shape and volume.', Liquid: 'Close together but sliding past one another. Definite volume, takes the container’s shape.', Gas: 'Far apart, moving fast and randomly. Fills its container; easily compressed.' }[n]}</p>`)); return { n, cv, ps: [] }; });
  const lev = () => +$('#psT', ctl).value / 100;
  const upd = () => { $('[data-tl]', ctl).textContent = `Relative temperature (average kinetic energy): ${Math.round(lev() * 100)}%`; }; ctl.oninput = upd; upd();
  boxes.forEach(b => { const N = b.n === 'Gas' ? 16 : 30; for (let i = 0; i < N; i++) b.ps.push({ i, x: 0, y: 0, vx: rnd(-1, 1), vy: rnd(-1, 1), init: false }); });
  loop(dt => {
    const L = lev(); boxes.forEach(b => {
      const { ctx, w, h } = b.cv; ctx.clearRect(0, 0, w, h); const r = Math.min(w, h) * 0.045;
      b.ps.forEach(p => {
        if (b.n === 'Solid') { const cols = 6, gp = r * 2.3, x0 = w / 2 - (cols - 1) * gp / 2, y0 = h - r * 1.5 - 4 * gp; const lx = x0 + (p.i % cols) * gp, ly = y0 + Math.floor(p.i / cols) * gp; const a = r * 0.15 + r * 0.45 * L; p.x = lx + rnd(-a, a); p.y = ly + rnd(-a, a); }
        else {
          if (!p.init) { p.x = rnd(r, w - r); p.y = b.n === 'Liquid' ? rnd(h * 0.45, h - r) : rnd(r, h - r); p.init = true; }
          const v = (b.n === 'Gas' ? 160 : 45) * (0.4 + L * 1.3); const m = Math.hypot(p.vx, p.vy) || 1; p.vx = p.vx / m * v + rnd(-15, 15); p.vy = p.vy / m * v + rnd(-15, 15);
          p.x += p.vx * dt; p.y += p.vy * dt; const top = b.n === 'Liquid' ? h * 0.42 : r;
          if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); } if (p.x > w - r) { p.x = w - r; p.vx = -Math.abs(p.vx); } if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy); } if (p.y > h - r) { p.y = h - r; p.vy = -Math.abs(p.vy); }
        }
        ctx.fillStyle = b.n === 'Solid' ? '#7fb3ff' : b.n === 'Liquid' ? '#3a86ff' : '#e4572e'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      });
    });
  });
}
/* ---------- six transitions matcher ---------- */
const TRANS = [['Melting', 'S', 'L', 'endo'], ['Freezing', 'L', 'S', 'exo'], ['Vaporization', 'L', 'G', 'endo'], ['Condensation', 'G', 'L', 'exo'], ['Sublimation', 'S', 'G', 'endo'], ['Deposition', 'G', 'S', 'exo']];
function toolSix(box) {
  const t = tool(box, 'Six phase transitions', 'Tap a transition, then tap its <b>starting</b> state and its <b>ending</b> state. Arrows going up (toward gas) are endothermic, and arrows going down are exothermic.');
  const chips = el(`<div class="row" style="margin-bottom:10px">${TRANS.map((x, i) => `<button class="btn" type="button" data-t="${i}">${x[0]}</button>`).join('')}<button class="btn ghost" type="button" data-reset>Reset</button></div>`);
  const status = el('<p class="small" aria-live="polite">Pick a transition to start.</p>');
  const stage = el('<div class="card center"></div>'); t.append(chips, status, stage);
  const NODES = { S: [80, 230, 'Solid'], L: [320, 230, 'Liquid'], G: [200, 50, 'Gas'] };
  let sel = null, start = null, done = new Set();
  function arrowPath(a, b, side) { const [x1, y1] = NODES[a], [x2, y2] = NODES[b]; const dx = x2 - x1, dy = y2 - y1, Lh = Math.hypot(dx, dy), ux = dx / Lh, uy = dy / Lh, nx = -uy * side, ny = ux * side; const sx = x1 + ux * 44 + nx * 12, sy = y1 + uy * 44 + ny * 12, ex = x2 - ux * 46 + nx * 12, ey = y2 - uy * 46 + ny * 12; const mx = (sx + ex) / 2 + nx * 18, my = (sy + ey) / 2 + ny * 18; return { d: `M${sx},${sy} Q${mx},${my} ${ex},${ey}`, mx: mx + nx * 14, my: my + ny * 14 }; }
  function draw() {
    let s = `<svg class="dia" viewBox="0 0 400 290" style="max-width:520px"><defs><marker id="sxA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--uc)"/></marker></defs>`;
    done.forEach(i => { const [n, a, b, e] = TRANS[i]; const p = arrowPath(a, b, 1); s += `<path d="${p.d}" fill="none" stroke="var(--uc)" stroke-width="3" marker-end="url(#sxA)"/><text x="${p.mx}" y="${p.my}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg)">${n}</text><text x="${p.mx}" y="${p.my + 13}" text-anchor="middle" font-size="10" fill="${e === 'endo' ? '#e4572e' : '#3a86ff'}">${e === 'endo' ? 'endothermic' : 'exothermic'}</text>`; });
    Object.entries(NODES).forEach(([k, [x, y, n]]) => { s += `<g data-n="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="40" fill="${start === k ? 'var(--uc-soft)' : 'var(--surface)'}" stroke="${start === k ? 'var(--uc)' : 'var(--fg)'}" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--fg)">${n}</text></g>`; });
    s += '</svg>'; stage.innerHTML = s;
    $$('[data-t]', chips).forEach(b => { b.classList.toggle('on', +b.dataset.t === sel); b.disabled = done.has(+b.dataset.t); });
  }
  chips.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('reset' in b.dataset) { done.clear(); sel = null; start = null; status.textContent = 'Pick a transition to start.'; draw(); return; } sel = +b.dataset.t; start = null; status.innerHTML = `<b>${TRANS[sel][0]}</b>: now tap the <b>starting</b> state.`; draw(); };
  stage.onclick = e => { const g = e.target.closest('[data-n]'); if (!g || sel == null) return; const k = g.dataset.n;
    if (!start) { start = k; status.innerHTML = `<b>${TRANS[sel][0]}</b> from ${NODES[k][2]}: now tap the <b>ending</b> state.`; draw(); return; }
    const [n, a, b] = TRANS[sel]; const ok = start === a && k === b; Progress.rec(U, ok);
    if (ok) { done.add(sel); status.innerHTML = `✓ <b>${n}</b>: ${NODES[a][2]} → ${NODES[b][2]} (${TRANS[sel][3] === 'endo' ? 'absorbs energy' : 'releases energy'}).${done.size === 6 ? ' All six matched! 🎉' : ''}`; }
    else status.innerHTML = `✗ ${n} is not ${NODES[start][2]} → ${NODES[k][2]}. Try again: tap the starting state.`;
    start = null; if (ok) sel = null; draw(); };
  draw();
}
const ideas = `
<div class="idea"><h3>Energy and temperature</h3><ul><li><b>Kinetic energy</b> (KE) is energy of motion. <b>Potential energy</b> (PE) is stored energy, here from the positions of particles and the attractions between them.</li><li><b>Temperature</b> measures the <b>average kinetic energy</b> of the particles.</li><li><b>Heat</b> (q) is energy transferred because of a temperature difference. It flows from hot to cold.</li></ul></div>
<div class="idea"><h3>Intermolecular forces and water</h3><ul><li>IMFs are attractions <i>between</i> molecules. In order of strength: London dispersion &lt; dipole–dipole &lt; <b>hydrogen bonding</b> (H bonded to N, O, or F).</li><li>Water’s hydrogen bonds give it unusually high <b>surface tension</b>, <b>specific heat</b>, <b>heat of vaporization</b>, and <b>boiling point</b> for such a small molecule. They also make ice less dense than liquid water.</li><li>Stronger IMFs → higher boiling point and lower vapor pressure.</li></ul></div>
<div class="idea"><h3>Phase changes</h3><div class="tscroll"><table class="t"><tr><th>Change</th><th>From → to</th><th>Energy</th></tr><tr><td>Melting</td><td>s → l</td><td>endothermic</td></tr><tr><td>Freezing</td><td>l → s</td><td>exothermic</td></tr><tr><td>Vaporization</td><td>l → g</td><td>endothermic</td></tr><tr><td>Condensation</td><td>g → l</td><td>exothermic</td></tr><tr><td>Sublimation</td><td>s → g</td><td>endothermic</td></tr><tr><td>Deposition</td><td>g → s</td><td>exothermic</td></tr></table></div></div>
<div class="idea"><h3>Heating and cooling curves</h3><ul><li><b>Sloped</b> segments: one phase is warming or cooling. T changes, so KE changes. Use <span class="formula">q = m·c·ΔT</span>.</li><li><b>Flat</b> segments: a phase change. T is constant (KE constant) while PE changes. Use <span class="formula">q = m·ΔH</span>.</li><li>The boiling plateau is much longer than the melting plateau because ΔH_vap (2260 J/g) ≫ ΔH_fus (334 J/g): molecules must separate completely.</li></ul></div>
<div class="idea"><h3>Equations and constants</h3><div class="fbox">q = m·c·ΔT &nbsp;&nbsp;(ΔT = T_final − T_initial)<br>q = m·ΔH_fus &nbsp;or&nbsp; q = m·ΔH_vap</div><div class="tscroll"><table class="t small"><tr><th></th><th>Joules</th><th>calories</th></tr><tr><td>c (liquid water)</td><td>4.18 J/g·°C</td><td>1.0 cal/g·°C</td></tr><tr><td>c (ice)</td><td>2.06 J/g·°C</td><td>0.50 cal/g·°C</td></tr><tr><td>c (steam)</td><td>2.02 J/g·°C</td><td>0.48 cal/g·°C</td></tr><tr><td>ΔH_fus</td><td>334 J/g</td><td>79.72 cal/g</td></tr><tr><td>ΔH_vap</td><td>2260 J/g</td><td>539.4 cal/g</td></tr></table></div><p class="small muted">Some worksheets use c(ice) = 2.09 J/g·°C and ΔH_fus = 333 or 344 J/g. Change these in the ⚙ Constants panel in any heat tool in this unit. 1 cal = 4.184 J.</p></div>
<div class="idea"><h3>Multi-step problems</h3><p>Break the path into pieces and add them up. Example: 125 g of ice at −32.9 °C → water at 75 °C:</p><ol style="margin:0;padding-left:1.2rem"><li>Warm ice to 0 °C: m·c_ice·ΔT</li><li>Melt: m·ΔH_fus</li><li>Warm water to 75 °C: m·c_water·ΔT</li></ol><p>q_total = q₁ + q₂ + q₃</p></div>
<div class="idea"><h3>Calorimetry</h3><ul><li>In an insulated system, <b>heat lost = heat gained</b>: <span class="formula">−q_hot = q_cold</span>.</li><li><span class="formula">−m₁c₁(T_f − T₁) = m₂c₂(T_f − T₂)</span></li><li>Solve for T_f, or for an unknown c to identify a metal.</li></ul></div>
<div class="idea"><h3>Vapor pressure and boiling</h3><ul><li><b>Vapor pressure</b>: pressure of the vapor above a liquid at equilibrium. It rises with temperature.</li><li>A liquid <b>boils when its vapor pressure equals the external (atmospheric) pressure</b>.</li><li><b>Normal boiling point</b>: boiling point at 1 atm (760 torr). Lower pressure (mountains) → lower boiling point. Higher pressure (pressure cooker) → higher.</li><li>Evaporation happens at the surface at any temperature. Boiling happens throughout the liquid.</li></ul></div>`;
const cards = [
  ['Kinetic energy', 'Energy of motion. Temperature is a measure of average KE.'], ['Potential energy', 'Stored energy due to position, here from particle attractions. It changes during phase changes.'], ['Temperature', 'Measure of the average kinetic energy of particles.'],
  ['Heat (q)', 'Energy transferred from a hotter object to a colder one.'], ['Specific heat (c)', 'Energy needed to raise 1 g of a substance by 1 °C. Water: 4.18 J/g·°C.'], ['Heat of fusion (ΔH_fus)', 'Energy to melt 1 g of a solid at its melting point (334 J/g for ice).'], ['Heat of vaporization (ΔH_vap)', 'Energy to vaporize 1 g of a liquid at its boiling point (2260 J/g for water).'],
  ['Intermolecular forces', 'Attractive forces between molecules (dispersion, dipole–dipole, hydrogen bonding).'], ['Hydrogen bond', 'Strong dipole attraction between H (bonded to N, O, or F) and a lone pair on another N, O, or F.'], ['Surface tension', 'Inward pull at a liquid’s surface due to IMFs. High for water.'],
  ['Melting', 'Solid → liquid (endothermic).'], ['Freezing', 'Liquid → solid (exothermic).'], ['Vaporization', 'Liquid → gas (endothermic). Includes evaporation and boiling.'], ['Condensation', 'Gas → liquid (exothermic).'], ['Sublimation', 'Solid → gas directly (endothermic), e.g., dry ice.'], ['Deposition', 'Gas → solid directly (exothermic), e.g., frost.'],
  ['Heating curve', 'Graph of temperature vs. energy added. Plateaus = phase changes.'], ['Calorimetry', 'Measuring heat transfer. Heat lost by the hot object = heat gained by the cold one.'], ['Calorimeter', 'Insulated container used to measure heat changes.'],
  ['Vapor pressure', 'Pressure exerted by a vapor in equilibrium with its liquid. It increases with temperature.'], ['Boiling point', 'Temperature at which a liquid’s vapor pressure equals the external pressure.'], ['Normal boiling point', 'Boiling point at 1 atm (760 torr). Water: 100 °C.'], ['Evaporation', 'Vaporization from the surface of a liquid below its boiling point.'], ['Volatile', 'Evaporates easily, with high vapor pressure and weak IMFs.']
];
const quiz = [
  heatProblem, heatProblem, mcdtProblem, mcdtProblem, phaseProblem, calorQ, calorQ, vpQ,
  S('During the flat section of a heating curve, the energy added…', ['increases potential energy as attractions are overcome', 'increases the average kinetic energy', 'is lost to the surroundings', 'raises the temperature slowly'], 'T is constant, so KE is constant. The energy goes into separating particles (PE).'),
  S('Why is the boiling plateau longer than the melting plateau for water?', ['ΔH_vap is much larger than ΔH_fus', 'Water boils at a higher temperature', 'Steam has a lower specific heat', 'Ice is less dense'], 'Vaporizing requires separating molecules completely (2260 J/g) vs. just loosening them to melt (334 J/g).'),
  S('A liquid boils when…', ['its vapor pressure equals the external pressure', 'it reaches 100 °C', 'all its molecules have the same KE', 'its vapor pressure is zero'], 'This is the definition. 100 °C is only water’s boiling point at 1 atm.'),
  S('Water boils at a lower temperature on a mountain because…', ['the atmospheric pressure is lower', 'the air is colder', 'there is less oxygen', 'water’s IMFs are weaker there'], 'Lower external pressure means the vapor pressure reaches it at a lower temperature.'),
  S('Which property of water is due to hydrogen bonding?', ['All of these', 'High specific heat', 'High surface tension', 'High boiling point for its size'], 'Hydrogen bonds are strong IMFs that explain all of these.'),
  S('Which change is exothermic?', ['Deposition', 'Sublimation', 'Melting', 'Evaporation'], 'Gas → solid releases energy.'),
  S('Equal masses of water and iron absorb the same heat. Which has the larger temperature change?', ['Iron (lower specific heat)', 'Water (higher specific heat)', 'They change equally', 'It depends on the starting temperature'], 'ΔT = q/(m·c): a smaller c gives a larger ΔT.'),
  S('Temperature is a measure of…', ['average kinetic energy of particles', 'total energy of a sample', 'potential energy', 'heat content'], 'Average KE. A bathtub at 40 °C holds more total energy than a cup at 40 °C.')
];
UNITS.push({ id: U, num: 4, sym: 'Ph', name: 'Phase Changes and Heat', blurb: 'Heating curves, q = mcΔT and q = mΔH, calorimetry, vapor pressure, IMFs.', ideas, cards, quiz,
  tools: [
    { id: 'curve', name: 'Animated heating curve', desc: 'Energy slider, KE vs. PE, cooling mode', render: toolHeating },
    { id: 'multistep', name: 'Multi-step heat calculator', desc: 'Step-by-step q plus random problems', render: toolMultiStep },
    { id: 'specheat', name: 'Specific heat demos', desc: 'Two pots; car hood vs. puddle', render: toolSpecHeat },
    { id: 'calor', name: 'Calorimetry lab', desc: 'Heat lost = heat gained', render: toolCalor },
    { id: 'vapor', name: 'Vapor pressure curves', desc: 'Drag P_atm, read boiling points', render: toolVP },
    { id: 'psim', name: 'Particle simulator', desc: 'Solid / liquid / gas with temperature', render: toolParticleSim },
    { id: 'six', name: 'Six transitions matcher', desc: 'Connect start and end states', render: toolSix }
  ] });
})();

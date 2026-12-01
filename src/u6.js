/* ======== PHASE DIAGRAMS (merged into Unit 4: Phase Changes, Heat & Phase Diagrams) ======== */
(() => {
const U = 'u5';
/* ---- water diagram mapping: piecewise-linear T axis (not to scale), log P axis (0.0001–1000 atm) ---- */
const TX = [[-60, 0], [0, 0.22], [0.01, 0.25], [100, 0.55], [374, 0.85], [450, 1]];
function xOfT(T) { for (let i = 1; i < TX.length; i++) if (T <= TX[i][0]) { const [a, xa] = TX[i - 1], [b, xb] = TX[i]; return xa + (T - a) / (b - a) * (xb - xa); } return 1; }
function TofX(x) { for (let i = 1; i < TX.length; i++) if (x <= TX[i][1]) { const [a, xa] = TX[i - 1], [b, xb] = TX[i]; return a + (x - xa) / (xb - xa) * (b - a); } return 450; }
const yOfP = P => (Math.log10(P) + 4) / 7, PofY = y => 10 ** (y * 7 - 4);
const VPW = [[0.01, 0.006037], [25, 0.03128], [50, 0.1219], [100, 1], [150, 4.70], [200, 15.34], [250, 39.25], [300, 84.78], [374, 217.7]];
const VPI = [[-60, 1.07e-5], [-40, 1.27e-4], [-20, 1.02e-3], [-10, 2.57e-3], [0.01, 0.006037]];
function interpLnP(tab, T) { const K = T + 273.15; for (let i = 1; i < tab.length; i++) if (T <= tab[i][0] || i === tab.length - 1) { const [a, pa] = tab[i - 1], [b, pb] = tab[i]; const ia = 1 / (a + 273.15), ib = 1 / (b + 273.15), u = (1 / K - ia) / (ib - ia); return Math.exp(Math.log(pa) + u * (Math.log(pb) - Math.log(pa))); } }
const waterVP = T => interpLnP(VPW, T), iceVP = T => interpLnP(VPI, T);
const xTP = 0.25, yTP = yOfP(0.006037), xCP = 0.85, yCP = yOfP(217.7), yAtm = yOfP(1), xNMP = 0.22, xNBP = 0.55;
const W_DIA = { meltX: y => xTP + (y - yTP) * (xNMP - xTP) / (yAtm - yTP), vapY: x => x <= xTP ? yTP : yOfP(waterVP(TofX(Math.min(x, xCP)))), subY: x => x >= xTP ? yTP : yOfP(iceVP(TofX(x))), xt: xTP, yt: yTP, xc: xCP, yc: yCP };
function phaseAt(D, x, y, tol = 0.013) {
  if (Math.hypot(x - D.xt, y - D.yt) < tol * 1.6) return 'tp';
  if (y >= D.yt) {
    const mx = D.meltX(y); if (x < mx - tol) return 'solid'; if (x <= mx + tol) return 'sl';
    if (x <= D.xc) { const vy = D.vapY(x); if (y > vy + tol) return 'liquid'; if (y >= vy - tol) return 'lg'; return 'gas'; }
    return y >= D.yc ? 'scf' : 'gas';
  }
  if (x < D.xt) { const sy = D.subY(x); if (y > sy + tol) return 'solid'; if (y >= sy - tol) return 'sg'; }
  return 'gas';
}
const PH_TXT = { solid: 'Solid', liquid: 'Liquid', gas: 'Gas (vapor)', scf: 'Supercritical fluid', sl: 'On the melting line: solid ⇌ liquid at equilibrium', lg: 'On the vapor-pressure curve: liquid ⇌ gas at equilibrium', sg: 'On the sublimation curve: solid ⇌ gas at equilibrium', tp: 'Triple point: solid, liquid and gas all at equilibrium' };
const PH_COL = { solid: '#7fb3ff', liquid: '#2a9d8f', gas: '#f2c14e', scf: '#9b5de5' };
/* SVG of a diagram defined by D (functions in display units) */
function diaSVG(D, o = {}) {
  const W = o.W || 440, H = o.H || 330, L = o.L ?? 54, B = o.B ?? 40, R = 14, T = 12;
  const X = x => L + x * (W - L - R), Y = y => H - B - y * (H - B - T);
  const pts = (arr) => arr.map(([x, y]) => `${X(x).toFixed(1)},${Y(clamp(y, 0, 1)).toFixed(1)}`).join(' ');
  const N = 60; const sub = [], vap = [], melt = [];
  for (let i = 0; i <= N; i++) { const x = D.xt * i / N; sub.push([x, D.subY(x)]); }
  for (let i = 0; i <= N; i++) { const x = D.xt + (D.xc - D.xt) * i / N; vap.push([x, D.vapY(x)]); }
  melt.push([D.xt, D.yt], [D.meltX(1), 1]);
  let s = `<svg class="dia" viewBox="0 0 ${W} ${H}" ${o.interactive ? 'style="touch-action:none;cursor:crosshair"' : ''} role="img" aria-label="phase diagram">`;
  s += `<polygon points="${pts([[0, 1], [D.meltX(1), 1], [D.xt, D.yt], ...sub.slice().reverse(), [0, 0]])}" fill="${PH_COL.solid}" opacity=".28"/>`;
  s += `<polygon points="${pts([[D.xt, D.yt], [D.meltX(1), 1], [D.xc, 1], [D.xc, D.yc], ...vap.slice().reverse()])}" fill="${PH_COL.liquid}" opacity=".26"/>`;
  s += `<polygon points="${pts([[0, 0], ...sub, ...vap, [1, D.yc], [1, 0]])}" fill="${PH_COL.gas}" opacity=".26"/>`;
  s += `<polygon points="${pts([[D.xc, D.yc], [D.xc, 1], [1, 1], [1, D.yc]])}" fill="${PH_COL.scf}" opacity=".2"/>`;
  s += `<line x1="${X(D.xc)}" y1="${Y(D.yc)}" x2="${X(D.xc)}" y2="${Y(1)}" stroke="var(--muted)" stroke-dasharray="4 4"/><line x1="${X(D.xc)}" y1="${Y(D.yc)}" x2="${X(1)}" y2="${Y(D.yc)}" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
  if (o.atmY != null) s += `<line x1="${X(0)}" y1="${Y(o.atmY)}" x2="${X(1)}" y2="${Y(o.atmY)}" stroke="var(--fg)" stroke-dasharray="6 5" opacity=".7"/><text x="${X(1) - 2}" y="${Y(o.atmY) - 5}" text-anchor="end" font-size="11" fill="var(--fg)">1 atm</text>`;
  [sub, vap].forEach(a => s += `<polyline points="${pts(a)}" fill="none" stroke="var(--fg)" stroke-width="2.5"/>`);
  s += `<polyline points="${pts(melt)}" fill="none" stroke="var(--fg)" stroke-width="2.5"/>`;
  s += `<line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="var(--fg)"/><line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="var(--fg)"/>`;
  s += `<text x="${(W + L) / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="var(--muted)">Temperature${o.tUnit ? ' (°C)' : ' →'}</text><text x="13" y="${(H - B) / 2}" transform="rotate(-90 13 ${(H - B) / 2})" text-anchor="middle" font-size="12" fill="var(--muted)">Pressure${o.pUnit ? ' (atm, log scale)' : ' →'}</text>`;
  (o.xt || []).forEach(([x, lab]) => s += `<line x1="${X(x)}" y1="${H - B}" x2="${X(x)}" y2="${H - B + 5}" stroke="var(--fg)"/><text x="${X(x)}" y="${H - B + 17}" text-anchor="middle" font-size="10" fill="var(--fg)">${lab}</text>`);
  (o.yt || []).forEach(([y, lab]) => s += `<line x1="${L - 5}" y1="${Y(y)}" x2="${L}" y2="${Y(y)}" stroke="var(--fg)"/><text x="${L - 7}" y="${Y(y) + 4}" text-anchor="end" font-size="10" fill="var(--fg)">${lab}</text>`);
  (o.regionLabels !== false) && [['Solid', o.solidL || [D.xt * 0.45, (1 + D.yt) / 2 + 0.08]], ['Liquid', o.liqL || [(D.meltX(0.85) + D.xc) / 2, 0.9]], ['Gas', o.gasL || [0.72, 0.12]], ['Supercritical\nfluid', o.scfL || [(D.xc + 1) / 2, (D.yc + 1) / 2]]].forEach(([t, [x, y]]) => { if (o.hideRegions) return; t.split('\n').forEach((ln, k) => s += `<text x="${X(x)}" y="${Y(y) + k * 12}" text-anchor="middle" font-size="${k || t.includes('\n') ? 10 : 13}" font-weight="700" fill="var(--fg)" opacity=".8">${ln}</text>`); });
  (o.marks || []).forEach(([x, y, lab, dx = 8, dy = -8, noDot]) => s += noDot ? `<text x="${X(x)}" y="${Y(y) + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="var(--fg)">${lab}</text>` : `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="var(--fg)"/><text x="${X(x) + dx}" y="${Y(y) + dy}" font-size="12" font-weight="700" fill="var(--fg)" ${dx < 0 ? 'text-anchor="end"' : ''}>${lab}</text>`);
  s += o.extra ? o.extra(X, Y) : '';
  return s + '</svg>';
}
const W_TICKS = { xt: [[xOfT(-40), '−40'], [xNMP, '0'], [xTP + 0.012, ''], [xNBP, '100'], [xCP, '374']], yt: [[yOfP(0.001), '0.001'], [yTP, '0.006'], [yOfP(0.1), '0.1'], [yAtm, '1'], [yOfP(10), '10'], [yCP, '218'], [yOfP(1000), '1000']] };
/* particle view */
function PhaseParticles(parent) {
  const C = makeCanvas(parent, 0.75, 200, 140); let st = 'solid'; const N = 30; const ps = Array.from({ length: N }, (_, i) => ({ i, x: rnd(10, 100), y: rnd(10, 100), vx: rnd(-1, 1), vy: rnd(-1, 1) }));
  loop(dt => {
    const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const r = Math.min(w, h) * 0.042;
    const mix = { solid: ['s'], liquid: ['l'], gas: ['g'], scf: ['f'], sl: ['s', 'l'], lg: ['l', 'g'], sg: ['s', 'g'], tp: ['s', 'l', 'g'] }[st] || ['g'];
    ps.forEach(p => {
      const ph = mix[p.i % mix.length]; const two = mix.length > 1;
      if (ph === 's') { const cols = 5, gp = r * 2.25, x0 = (two ? w * 0.27 : w / 2) - (cols - 1) * gp / 2, y0 = h - r * 1.4 - 5 * gp; const k = Math.floor(p.i / mix.length); const tx = x0 + (k % cols) * gp, ty = y0 + Math.floor(k / cols) * gp + (two ? gp * 2 : 0); p.x += (tx + rnd(-1.5, 1.5) - p.x) * Math.min(1, dt * 6); p.y += (ty + rnd(-1.5, 1.5) - p.y) * Math.min(1, dt * 6); }
      else { const v = ph === 'g' ? 170 : ph === 'f' ? 110 : 55; const m = Math.hypot(p.vx, p.vy) || 1; p.vx = p.vx / m * v + rnd(-20, 20); p.vy = p.vy / m * v + rnd(-20, 20); p.x += p.vx * dt; p.y += p.vy * dt;
        let x0 = r, x1 = w - r, y0 = r, y1 = h - r;
        if (ph === 'l') { y0 = h * (mix.includes('g') ? 0.55 : 0.4); if (mix.includes('s')) x0 = w * (mix.length === 3 ? 0.5 : 0.52); }
        if (ph === 'g' && mix.length > 1) { y1 = h * (mix.includes('l') ? 0.5 : 1) - r; if (mix.includes('s') && !mix.includes('l')) x0 = w * 0.52; }
        if (p.x < x0) { p.x = x0; p.vx = Math.abs(p.vx); } if (p.x > x1) { p.x = x1; p.vx = -Math.abs(p.vx); } if (p.y < y0) { p.y = y0; p.vy = Math.abs(p.vy); } if (p.y > y1) { p.y = y1; p.vy = -Math.abs(p.vy); } }
      ctx.fillStyle = ph === 's' ? '#7fb3ff' : ph === 'l' ? '#2a9d8f' : ph === 'f' ? '#9b5de5' : '#e4572e'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    });
  });
  return { set(s) { st = s; } };
}
const SNAPS = [[xTP, yTP, 'Triple point', '0.01 °C, 0.006 atm (4.58 torr, 0.611 kPa)'], [xCP, yCP, 'Critical point', '374 °C, 218 atm. Above this temperature water cannot be liquefied by any pressure.'], [xNMP, yAtm, 'Normal melting (freezing) point', '0 °C at 1 atm'], [xNBP, yAtm, 'Normal boiling point', '100 °C at 1 atm']];
function readout(x, y) {
  const T = TofX(x), P = PofY(y); const ph = phaseAt(W_DIA, x, y);
  return { T, P, ph, html: `<dl class="kv"><dt>Temperature</dt><dd>${T > -0.005 && T < 0.015 ? T.toFixed(3) : num(T, 3)} °C</dd><dt>Pressure</dt><dd>${num(P, 3)} atm = ${num(P * 101.325, 4)} kPa = ${num(P * 760, 3)} torr</dd><dt>Phase</dt><dd><span class="badge" style="background:${PH_COL[ph] ? PH_COL[ph] + '55' : 'var(--uc-soft)'}">${PH_TXT[ph]}</span></dd></dl>` };
}
function toolWater(box) {
  const t = tool(box, 'Interactive water phase diagram', 'Tap or drag anywhere to place the point. It snaps to the triple point, critical point, and normal melting and boiling points. The diagram is not to scale: the temperature axis is stretched and the melting line’s slope is exaggerated so you can see it.');
  const wrap = el(`<div class="split"><div data-d></div><div class="stack"><div class="card" data-r></div><div data-pp></div><div class="callout small" data-snap hidden></div></div></div>`); t.appendChild(wrap);
  const PP = PhaseParticles($('[data-pp]', wrap));
  let pt = [0.4, 0.7];
  const g = $('[data-d]', wrap);
  function draw() {
    g.innerHTML = diaSVG(W_DIA, { interactive: true, atmY: yAtm, tUnit: 1, pUnit: 1, ...W_TICKS, marks: [[xTP, yTP, 'TP', 8, 16], [xCP, yCP, 'CP', -8, -8]], extra: (X, Y) => `<circle cx="${X(pt[0])}" cy="${Y(pt[1])}" r="9" fill="var(--uc)" stroke="var(--surface)" stroke-width="3"/>` });
    const r = readout(pt[0], pt[1]); $('[data-r]', wrap).innerHTML = r.html; PP.set(r.ph);
  }
  function setFrom(e) { const sv = $('svg', g); const p = svgPt(sv, e); const W = 440, H = 330, L = 54, B = 40, R = 14, T = 12; let x = clamp((p.x - L) / (W - L - R), 0, 1), y = clamp((H - B - p.y) / (H - B - T), 0, 1);
    const sn = SNAPS.find(s => Math.hypot(s[0] - x, s[1] - y) < 0.035); const sb = $('[data-snap]', wrap);
    if (sn) { x = sn[0]; y = sn[1]; sb.hidden = false; sb.innerHTML = `<b>${sn[2]}</b>: ${sn[3]}`; } else sb.hidden = true;
    pt = [x, y]; draw(); }
  let down = false;
  g.addEventListener('pointerdown', e => { down = true; try { g.setPointerCapture(e.pointerId); } catch (_) { } setFrom(e); });
  g.addEventListener('pointermove', e => { if (down) setFrom(e); }); g.addEventListener('pointerup', () => down = false); g.addEventListener('pointercancel', () => down = false);
  const presets = el(`<div class="row small" style="margin-top:10px"><span class="muted">Jump to:</span>${[['Ice at −20 °C, 1 atm', -20, 1], ['Water at 25 °C, 1 atm', 25, 1], ['Steam at 120 °C, 1 atm', 120, 1], ['Water at 50 °C, 0.05 atm', 50, 0.05], ['Ice at −10 °C, 0.001 atm', -10, 0.001], ['400 °C, 300 atm', 400, 300]].map(([l, T, P]) => `<button class="btn sm" type="button" data-t="${T}" data-p="${P}">${l}</button>`).join('')}</div>`);
  t.appendChild(presets); presets.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; pt = [xOfT(+b.dataset.t), yOfP(+b.dataset.p)]; $('[data-snap]', wrap).hidden = true; draw(); };
  draw();
}
/* path tool */
const TR_NAME = { 'solid>liquid': 'Melting', 'liquid>solid': 'Freezing', 'liquid>gas': 'Vaporization (boiling)', 'gas>liquid': 'Condensation', 'solid>gas': 'Sublimation', 'gas>solid': 'Deposition' };
function crossings(D, a, b) {
  const out = []; let prev = null;
  for (let i = 0; i <= 400; i++) { const x = lerp(a[0], b[0], i / 400), y = lerp(a[1], b[1], i / 400); const ph = phaseAt(D, x, y, 0.0005); if (!['solid', 'liquid', 'gas', 'scf'].includes(ph)) continue; if (prev && ph !== prev) out.push(TR_NAME[`${prev}>${ph}`] || (ph === 'scf' ? `${prev === 'liquid' ? 'Liquid' : 'Gas'} gradually becomes a supercritical fluid (no boundary crossed)` : `Supercritical fluid gradually becomes ${ph} (no boundary crossed)`)); prev = ph; }
  return out;
}
function toolPath(box) {
  const t = tool(box, 'Phase-change path tool', 'Choose a path type, then <b>press and drag</b> on the diagram. A horizontal arrow means heating or cooling at constant pressure. A vertical arrow means compressing or expanding at constant temperature. Every phase change crossed is listed in order.');
  const seg = el(`<div class="seg" style="margin-bottom:10px"><button class="btn sm on" type="button" data-m="h">↔ Constant pressure (heat / cool)</button><button class="btn sm" type="button" data-m="v">↕ Constant temperature (compress / expand)</button></div>`);
  const wrap = el(`<div class="split"><div data-d></div><div class="card" data-o><p class="small muted">Drag on the diagram to draw a path.</p></div></div>`); t.append(seg, wrap);
  let mode = 'h', a = [0.1, yAtm], b = [0.7, yAtm]; const g = $('[data-d]', wrap);
  function draw() {
    g.innerHTML = diaSVG(W_DIA, { interactive: true, atmY: yAtm, tUnit: 1, pUnit: 1, ...W_TICKS, extra: (X, Y) => `<defs><marker id="pa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--uc)"/></marker></defs><line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="var(--uc)" stroke-width="5" marker-end="url(#pa)"/><circle cx="${X(a[0])}" cy="${Y(a[1])}" r="6" fill="var(--uc)"/>` });
    const c = crossings(W_DIA, a, b); const ra = readout(...a), rb = readout(...b);
    $('[data-o]', wrap).innerHTML = `<p class="small"><b>Start:</b> ${num(ra.T, 3)} °C, ${num(ra.P, 3)} atm (${PH_TXT[ra.ph]})<br><b>End:</b> ${num(rb.T, 3)} °C, ${num(rb.P, 3)} atm (${PH_TXT[rb.ph]})</p><h4 style="margin:8px 0 4px">Phase changes crossed</h4>${c.length ? `<ol class="steps">${c.map(x => `<li><b>${x}</b></li>`).join('')}</ol>` : '<p class="small">None: the path stays in one region.</p>'}`;
  }
  const toD = e => { const sv = $('svg', g); const p = svgPt(sv, e); return [clamp((p.x - 54) / (440 - 54 - 14), 0, 1), clamp((330 - 40 - p.y) / (330 - 40 - 12), 0, 1)]; };
  let down = false;
  g.addEventListener('pointerdown', e => { down = true; try { g.setPointerCapture(e.pointerId); } catch (_) { } a = toD(e); b = a.slice(); draw(); });
  g.addEventListener('pointermove', e => { if (!down) return; const p = toD(e); b = mode === 'h' ? [p[0], a[1]] : [a[0], p[1]]; draw(); });
  g.addEventListener('pointerup', () => down = false); g.addEventListener('pointercancel', () => down = false);
  seg.onclick = e => { const bb = e.target.closest('[data-m]'); if (!bb) return; mode = bb.dataset.m; $$('[data-m]', seg).forEach(x => x.classList.toggle('on', x === bb)); };
  draw();
  t.appendChild(el('<div class="hr"></div>')); t.appendChild(el('<h3 style="margin-bottom:8px">Name the changes</h3>'));
  Drill(t, pathQ, U);
}
function pathQ() {
  let a, b, c, desc, tries = 0;
  do { tries++; const h = Math.random() < 0.6; if (h) { const P = pick([0.001, 0.003, 0.5, 1, 1, 10, 100]); const T1 = pick([-50, -30, -10, 20, 50]), T2 = pick([50, 120, 200, 300]); const rev = Math.random() < 0.4; a = [xOfT(rev ? T2 : T1), yOfP(P)]; b = [xOfT(rev ? T1 : T2), yOfP(P)]; desc = `${rev ? 'cooled' : 'heated'} at a constant <b>${P} atm</b> from ${rev ? T2 : T1} °C to ${rev ? T1 : T2} °C`; }
    else { const T = pick([-20, -5, 25, 50, 150, 300]); const P1 = pick([0.0005, 0.001, 0.01]), P2 = pick([10, 100, 500]); const rev = Math.random() < 0.4; a = [xOfT(T), yOfP(rev ? P2 : P1)]; b = [xOfT(T), yOfP(rev ? P1 : P2)]; desc = `${rev ? 'expanded (pressure lowered)' : 'compressed'} at a constant <b>${T} °C</b> from ${rev ? P2 : P1} atm to ${rev ? P1 : P2} atm`; }
    c = crossings(W_DIA, a, b); } while ((!c.length || c.some(x => x.includes('supercritical'))) && tries < 60);
  const right = c.join(' → '); const all = ['Melting', 'Freezing', 'Vaporization (boiling)', 'Condensation', 'Sublimation', 'Deposition'];
  const wrong = new Set(); while (wrong.size < 3) { const n = ri(1, 2); const w = sample(all, n).join(' → '); if (w !== right) wrong.add(w); }
  return MC(`On the water phase diagram, a sample is ${desc}. Which phase change(s) occur, in order?`, [right, ...wrong], `Start: ${PH_TXT[phaseAt(W_DIA, ...a)]}. End: ${PH_TXT[phaseAt(W_DIA, ...b)]}. Tracing the path crosses: <b>${right}</b>. Use the Path tool to draw it yourself.`);
}
/* water vs CO2 */
function schem(p) { const { xt, yt, xc, yc, s } = p; return { xt, yt, xc, yc, meltX: y => xt + s * (y - yt), vapY: x => x <= xt ? yt : yt + (yc - yt) * Math.pow(Math.min(1, (x - xt) / (xc - xt)), 1.7), subY: x => x >= xt ? yt : yt * Math.pow(Math.max(0, x - 0.02) / (xt - 0.02), 2) }; }
const CO2 = schem({ xt: 0.32, yt: 0.45, xc: 0.68, yc: 0.82, s: 0.11 });
const WAT = schem({ xt: 0.3, yt: 0.25, xc: 0.82, yc: 0.85, s: -0.09 });
function toolCompare(box) {
  const t = tool(box, 'Water vs. carbon dioxide', 'Same layout, two key differences: the slope of the solid–liquid line and where 1 atm falls relative to the triple point.');
  const btns = el(`<div class="row" style="margin-bottom:10px"><button class="btn primary" type="button" data-sq>▶ Squeeze: increase pressure at constant temperature</button><button class="btn" type="button" data-warm>▶ Warm the solid at 1 atm</button></div>`);
  const grid = el(`<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))"><div class="stack"><h3>Water (H₂O)</h3><div data-w></div><div class="small" data-wt></div></div><div class="stack"><h3>Carbon dioxide (CO₂)</h3><div data-c></div><div class="small" data-ct></div></div></div>`);
  t.append(btns, grid);
  const wAtm = (WAT.yt + WAT.yc) / 2 - 0.08, cAtm = 0.2;
  const inv = (D, y) => { let lo = D.xt, hi = D.xc; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; D.vapY(m) < y ? lo = m : hi = m; } return (lo + hi) / 2; };
  const invS = (D, y) => { let lo = 0.02, hi = D.xt; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; D.subY(m) < y ? lo = m : hi = m; } return (lo + hi) / 2; };
  let dot = null, an = 0, kind = null;
  function draw() {
    const wDot = kind === 'sq' ? [WAT.meltX(0.45) - 0.02, lerp(0.35, 0.92, an)] : kind === 'warm' ? [lerp(0.08, 0.7, an), wAtm] : null;
    const cDot = kind === 'sq' ? [CO2.meltX(0.6) + 0.025, lerp(0.55, 0.95, an)] : kind === 'warm' ? [lerp(0.08, 0.7, an), cAtm] : null;
    const ex = d => (X, Y) => d ? `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="8" fill="var(--uc)" stroke="var(--surface)" stroke-width="3"/>` : '';
    $('[data-w]', grid).innerHTML = diaSVG(WAT, { W: 360, H: 280, atmY: wAtm, marks: [[WAT.xt, WAT.yt, 'TP 0.01 °C, 0.006 atm', 6, 16], [WAT.xc, WAT.yc, 'CP 374 °C', -8, -8], [WAT.meltX(wAtm), wAtm, '0 °C', -6, -6], [inv(WAT, wAtm), wAtm, '100 °C', 6, 16]], extra: ex(wDot) });
    $('[data-c]', grid).innerHTML = diaSVG(CO2, { W: 360, H: 280, atmY: cAtm, marks: [[CO2.xt, CO2.yt, 'TP −56.6 °C, 5.11 atm', -6, -10], [CO2.xc, CO2.yc, 'CP 31.0 °C, 72.9 atm', -8, -10], [invS(CO2, cAtm), cAtm, '−78.5 °C', 6, 16]], extra: ex(cDot) });
    const ph = (D, d) => d ? PH_TXT[phaseAt(D, d[0], d[1])].split(':')[0] : '';
    $('[data-wt]', grid).innerHTML = `<ul class="why"><li>Solid–liquid line slopes <b>backward (negative)</b>: ice is <b>less dense</b> than liquid water (hydrogen-bonded open lattice), so ice floats.</li><li>Squeezing ice can <b>melt</b> it: higher pressure favors the denser liquid.</li><li>1 atm is <b>above</b> the triple point (0.006 atm), so ice melts, then boils, at 1 atm. Ice sublimes only below 0.006 atm.</li></ul>${wDot ? `<p class="badge">Dot: ${ph(WAT, wDot)}</p>` : ''}`;
    $('[data-ct]', grid).innerHTML = `<ul class="why"><li>Solid–liquid line slopes <b>forward (positive)</b>: solid CO₂ is <b>denser</b> than liquid CO₂ (normal behavior).</li><li>Squeezing liquid CO₂ can <b>freeze</b> it.</li><li>1 atm is <b>below</b> the triple point (5.11 atm), so liquid CO₂ can’t exist at 1 atm. Dry ice <b>sublimes</b> at −78.5 °C.</li></ul>${cDot ? `<p class="badge">Dot: ${ph(CO2, cDot)}</p>` : ''}`;
  }
  btns.onclick = e => { const b = e.target.closest('button'); if (!b) return; kind = 'sq' in b.dataset ? 'sq' : 'warm'; an = 0; };
  loop(dt => { if (!kind || an >= 1) return; an = Math.min(1, an + dt / 2.5); draw(); });
  draw();
}
/* random phase diagram quiz */
function genDiagramQ() {
  const xt = rnd(0.24, 0.36), yt = rnd(0.22, 0.38), xc = rnd(0.72, 0.84), yc = rnd(0.72, 0.84), s = (Math.random() < 0.5 ? -1 : 1) * rnd(0.07, 0.13);
  const D = schem({ xt, yt, xc, yc, s }); const below = Math.random() < 0.2; const atmY = below ? yt * rnd(0.45, 0.7) : rnd(yt + 0.12, yc - 0.12);
  const inv = y => { let lo = xt, hi = xc; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; D.vapY(m) < y ? lo = m : hi = m; } return (lo + hi) / 2; };
  const invS = y => { let lo = 0.02, hi = xt; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; D.subY(m) < y ? lo = m : hi = m; } return (lo + hi) / 2; };
  const Ttp = ri(-80, 10), Tbp = Ttp + ri(40, 140), Tc = Tbp + ri(60, 220), Tsub = Ttp - ri(15, 40), Tmp = Ttp + (s > 0 ? ri(1, 4) : -ri(1, 2));
  const yLab = (D.yt + 1) / 2 + 0.06; const liqY = below ? (yt + yc) / 2 + 0.12 : (atmY + yc) / 2 + 0.05; const xMid = (D.meltX(liqY) + inv(Math.min(liqY, yc - 0.01))) / 2;
  const P = { solid: [xt * 0.45, yLab], liquid: [xMid, liqY], gas: [0.74, 0.1], tp: [xt, yt], cp: [xc, yc] };
  if (!below) { P.nbp = [inv(atmY), atmY]; P.nmp = [D.meltX(atmY), atmY]; } else P.sub = [invS(atmY), atmY];
  const keys = Object.keys(P); const letters = shuffle('ABCDEFG'.split('')).slice(0, keys.length); const L = {}; keys.forEach((k, i) => L[k] = letters[i]);
  const xt_ = [[xt, `${Ttp}`], [xc, `${Tc}`]]; if (!below) xt_.push([P.nbp[0], `${Tbp}`]); else xt_.push([P.sub[0], `${Tsub}`]);
  const svg = diaSVG(D, { W: 400, H: 300, atmY, regionLabels: false, xt: xt_, tUnit: 1, marks: keys.map(k => [P[k][0], P[k][1], L[k], k === 'nmp' ? -9 : 8, k === 'nbp' || k === 'sub' ? 16 : -8, ['solid', 'liquid', 'gas'].includes(k)]) });
  const q = pick(below ? ['tp', 'cp', 'region', 'region', 'density', 'pressure', 'sub'] : ['tp', 'cp', 'nbp', 'region', 'density', 'pressure', 'readbp']);
  const others = (k) => letters.filter(l => l !== L[k]);
  const pre = `<div>${svg}</div>`;
  if (q === 'tp') return MC(`${pre}Which letter marks the <b>triple point</b>?`, [L.tp, ...sample(others('tp'), 3)], 'The triple point is where all three boundary lines meet: solid, liquid and gas coexist.');
  if (q === 'cp') return MC(`${pre}Which letter marks the <b>critical point</b>?`, [L.cp, ...sample(others('cp'), 3)], 'The critical point is the end of the liquid–gas line. Above its temperature the substance cannot be liquefied, no matter the pressure.');
  if (q === 'nbp') return MC(`${pre}Which letter marks the <b>normal boiling point</b>?`, [L.nbp, ...sample(others('nbp'), 3)], 'Normal boiling point = where the liquid–gas line crosses 1 atm (dashed line).');
  if (q === 'readbp') return MC(`${pre}What is the substance’s <b>normal boiling point</b>?`, [`${Tbp} °C`, `${Ttp} °C`, `${Tc} °C`, `${Tmp} °C`].filter((v, i, a) => a.indexOf(v) === i), `Find where the liquid–gas curve crosses the 1 atm line (point ${L.nbp}) and read down: ${Tbp} °C. (${Ttp} °C is the triple point and ${Tc} °C is the critical temperature.)`);
  if (q === 'sub') return MC(`${pre}What happens when the solid is warmed at a constant <b>1 atm</b>?`, ['It sublimes directly to a gas', 'It melts, then boils', 'It melts only', 'Nothing; it stays solid'], `1 atm lies below the triple-point pressure, so the horizontal path at 1 atm only crosses the solid–gas line (at point ${L.sub}). Dry ice behaves this way.`);
  if (q === 'region') { const r = pick(['solid', 'liquid', 'gas']); return MC(`${pre}Which letter is in the <b>${r}</b> region?`, [L[r], ...sample(['solid', 'liquid', 'gas'].filter(x => x !== r).map(x => L[x]).concat([L.tp]), 3)], 'Solid: high pressure, low temperature (upper left). Gas: low pressure, high temperature (bottom right). Liquid: between the melting line and the vapor-pressure curve.'); }
  if (q === 'density') return MC(`${pre}Based on the slope of the solid–liquid line, which is denser?`, s > 0 ? ['The solid', 'The liquid', 'They are equally dense'] : ['The liquid', 'The solid', 'They are equally dense'], s > 0 ? 'The line slopes to the right (positive), so higher pressure favors the solid and the solid is denser. This is normal behavior, like CO₂.' : 'The line slopes to the left (negative), like water, so higher pressure favors the liquid. The liquid is denser and the solid floats.');
  return MC(`${pre}A sample sits exactly on the solid–liquid line. If the <b>pressure is increased</b> at constant temperature, the sample will…`, s > 0 ? ['freeze (become solid)', 'melt (become liquid)', 'boil', 'sublime'] : ['melt (become liquid)', 'freeze (become solid)', 'boil', 'sublime'], `Moving straight up from the line lands in the ${s > 0 ? 'solid' : 'liquid'} region because the line slopes ${s > 0 ? 'right (positive)' : 'left (negative)'}. Pressure favors the denser phase.`);
}
function toolGenQuiz(box) {
  const t = tool(box, 'Generic phase-diagram quiz', 'Each diagram is randomly generated, with random letters, slopes, and temperatures. Read it the same way every time.');
  Drill(t, genDiagramQ, U);
}
/* concept questions */
const CONCEPT = [
  () => ({ type: 'num', q: 'Using the water phase diagram, what is the boiling point of water when the external pressure is <b>0.1 atm</b>? (±3 °C)', answer: 45.8, unit: '°C', abs: 3, explain: 'Find 0.1 atm on the pressure axis, go across to the liquid–gas curve, then read down: about <b>46 °C</b>. Lower pressure means a lower boiling point, because water’s vapor pressure reaches 0.1 atm at a lower temperature.', show: '≈ 46 °C' }),
  () => ({ type: 'num', q: 'What is the vapor pressure of water at <b>25 °C</b>?', answer: 23.8, units: [{ u: 'torr', f: 1 }, { u: 'atm', f: 760 }, { u: 'kPa', f: 760 / 101.325 }, { u: 'mmHg', f: 1 }], tol: 0.05, explain: 'Go up from 25 °C to the vapor-pressure curve: about <b>23.8 torr</b> = 0.0313 atm = 3.17 kPa. That is far below 760 torr, so water does not boil at room temperature (but it does evaporate).', show: '23.8 torr (0.0313 atm, 3.17 kPa)' }),
  S('Can ice exist above 0 °C?', ['Yes, slightly: at pressures below 1 atm, solid water exists up to 0.01 °C (the triple point)', 'No, never', 'Yes, at any temperature if the pressure is high enough', 'Only in a freezer'], 'The melting line slopes backward from the triple point (0.01 °C, 0.006 atm) to 0 °C at 1 atm, so at lower pressures ice survives to just above 0 °C. (Exotic high-pressure ices also exist at much higher temperatures.)'),
  S('Define boiling point in terms of vapor pressure.', ['The temperature at which a liquid’s vapor pressure equals the external pressure', 'The temperature at which vapor pressure is zero', 'Always 100 °C', 'The temperature at which the liquid and solid have equal vapor pressure'], 'When the vapor pressure equals the surrounding pressure, bubbles of vapor can form throughout the liquid. At 1 atm this is the normal boiling point.'),
  S('Ice can sublime only below what pressure?', ['About 0.006 atm (4.58 torr), the triple-point pressure', '1 atm', '218 atm', '0.5 atm'], 'Below the triple-point pressure there is no liquid region, so heating ice takes it straight to vapor (freeze-drying uses this).'),
  S('What phase is water in at 50 °C and 0.05 atm?', ['Gas', 'Liquid', 'Solid', 'Supercritical fluid'], 'The vapor pressure of water at 50 °C is about 0.12 atm. The external pressure (0.05 atm) is lower, so the point lies below the curve: gas.'),
  S('What phase is water in at 120 °C and 5 atm?', ['Liquid', 'Gas', 'Solid', 'Supercritical fluid'], 'The vapor pressure at 120 °C is about 2 atm, which is less than 5 atm, so the point is above the vapor-pressure curve: liquid (this is how pressure cookers work).'),
  S('Why does water’s solid–liquid line slope to the left (negative slope)?', ['Ice is less dense than liquid water, so pressure favors the liquid', 'Ice is denser than water', 'Water has a high specific heat', 'Water’s critical point is high'], 'Hydrogen bonds hold ice in an open hexagonal lattice that takes up more space than the liquid.'),
  S('Above what temperature can water NOT be liquefied, no matter how much pressure is applied?', ['374 °C (critical temperature)', '100 °C', '0.01 °C', '218 °C'], 'Beyond the critical point the liquid and gas become a single supercritical fluid.'),
  S('STP is defined as…', ['0 °C and 1 atm (101.325 kPa, 760 torr)', '25 °C and 1 atm', '0 °C and 0 atm', '100 °C and 1 atm'], 'Standard temperature and pressure: 273.15 K and 1 atm.'),
  S('The triple point of a substance is…', ['the one T and P where solid, liquid and gas coexist in equilibrium', 'its normal boiling point', 'the highest temperature at which a liquid exists', 'where solid turns directly to gas at 1 atm'], 'All three phase boundaries meet at the triple point.'),
  S('A line on a phase diagram represents…', ['conditions where two phases are in equilibrium', 'a single phase', 'the critical temperature', 'only the boiling point'], 'For example, every point on the liquid–gas line is a boiling point at that pressure.'),
  S('Why does dry ice (solid CO₂) sublime at room pressure instead of melting?', ['1 atm is below CO₂’s triple-point pressure (5.11 atm)', 'CO₂ has no liquid phase', 'Dry ice is less dense than liquid CO₂', 'Its critical point is below room temperature'], 'With no liquid region at 1 atm, warming crosses the solid–gas line at −78.5 °C.'),
  S('Increasing the pressure on ice at −1 °C (enough) will…', ['melt it', 'make it colder', 'sublime it', 'have no effect'], 'Water’s negative melting-line slope means that moving up (higher P) from just left of the line crosses into the liquid region.'),
  S('The normal melting point of a substance is measured at…', ['1 atm', 'its triple point', 'its critical point', '0 atm'], '“Normal” always means at 1 atm pressure.')
];
function conceptQ() { return pick(CONCEPT)(); }
function toolConcept(box) {
  const t = tool(box, 'ChemQuest concept questions', 'Use the water phase diagram (Interactive water phase diagram tool) to answer. Keep the definitions in mind: boiling happens when vapor pressure equals external pressure.');
  t.appendChild(el(`<div class="card small" style="margin-bottom:10px">Key values for water: triple point 0.01 °C, 0.006 atm (4.58 torr) · critical point 374 °C, 218 atm · normal mp 0 °C · normal bp 100 °C · VP at 25 °C = 23.8 torr</div>`));
  Drill(t, conceptQ, U);
}
const ideas = `
<div class="idea"><h3>Reading a phase diagram</h3><ul><li>Axes: <b>pressure (y) vs. temperature (x)</b>.</li><li>Regions: <b>solid</b> (high P, low T, upper left), <b>liquid</b> (middle), <b>gas</b> (low P, high T, lower right).</li><li>Each <b>line</b> = two phases in equilibrium. Solid–liquid = melting/freezing line. Liquid–gas = <b>vapor-pressure curve</b> (boiling points). Solid–gas = sublimation curve.</li></ul></div>
<div class="idea"><h3>Special points</h3><ul><li><b>Triple point</b>: the only T and P where all three phases coexist. Water: 0.01 °C, 0.006 atm (4.58 torr, 0.611 kPa).</li><li><b>Critical point</b>: end of the liquid–gas line. Above the critical temperature a gas cannot be liquefied by any pressure, and it becomes a <b>supercritical fluid</b>. Water: 374 °C, 218 atm.</li><li><b>Normal melting point</b> and <b>normal boiling point</b>: where the lines cross <b>1 atm</b>. Water: 0 °C and 100 °C.</li></ul></div>
<div class="idea"><h3>Pressure units and STP</h3><div class="fbox">1 atm = 101.325 kPa = 760 torr = 760 mmHg</div><p><b>STP</b> = 0 °C (273.15 K) and 1 atm.</p></div>
<div class="idea"><h3>Moving around the diagram</h3><ul><li><b>Horizontal path</b> (constant P): heating or cooling. Crossing lines from left to right: melting, then boiling (or sublimation if P is below the triple point).</li><li><b>Vertical path</b> (constant T): compressing or expanding. Compressing a gas → condensation or deposition.</li><li>Ice sublimes only below ~0.006 atm (freeze-drying).</li></ul></div>
<div class="idea"><h3>Water vs. CO₂</h3><ul><li><b>Water</b>: solid–liquid line slopes <b>negatively</b> (leans left). Ice is less dense than liquid water, so pressure can melt ice. 1 atm is above the triple point, so ice melts.</li><li><b>CO₂</b>: solid–liquid line slopes <b>positively</b> (normal). Solid is denser. Triple point 5.11 atm, −56.6 °C. 1 atm is below it, so dry ice <b>sublimes</b> at −78.5 °C.</li></ul></div>
<div class="idea"><h3>Connecting diagrams to vapor pressure</h3><ul><li>The liquid–gas line is the vapor-pressure curve. A liquid boils when its vapor pressure = external pressure.</li><li>Lower pressure → lower boiling point: water boils at about 46 °C at 0.1 atm.</li><li>Vapor pressure of water at 25 °C = 23.8 torr.</li></ul></div>`;
const cards = [
  ['Phase diagram', 'Graph of pressure vs. temperature showing which phase is stable under each set of conditions.'], ['Triple point', 'The T and P where solid, liquid, and gas coexist. Water: 0.01 °C, 0.006 atm.'], ['Critical point', 'End of the liquid–gas line. Above it the substance cannot be liquefied. Water: 374 °C, 218 atm.'],
  ['Critical temperature', 'The highest temperature at which a gas can be liquefied by pressure.'], ['Critical pressure', 'The pressure needed to liquefy a gas at its critical temperature.'], ['Supercritical fluid', 'State beyond the critical point with properties of both liquid and gas.'],
  ['Vapor-pressure curve', 'The liquid–gas boundary. Each point is a boiling point at that pressure.'], ['Melting (fusion) curve', 'The solid–liquid boundary.'], ['Sublimation curve', 'The solid–gas boundary, below the triple-point pressure.'],
  ['Normal boiling point', 'Temperature where the liquid–gas line crosses 1 atm.'], ['Normal melting point', 'Temperature where the solid–liquid line crosses 1 atm.'], ['STP', '0 °C (273.15 K) and 1 atm (101.325 kPa, 760 torr).'],
  ['1 atm', '= 101.325 kPa = 760 torr = 760 mmHg.'], ['Equilibrium line', 'Any boundary line: two phases coexist at equal rates of change.'], ['Negative slope (water)', 'The solid is less dense than the liquid, so pressure melts the solid.'], ['Positive slope (CO₂)', 'The solid is denser than the liquid, so pressure freezes the liquid.'],
  ['Dry ice', 'Solid CO₂. It sublimes at −78.5 °C at 1 atm because 1 atm is below its triple point.'], ['Freeze-drying', 'Removing water by sublimation at low pressure (below 0.006 atm).']
];
const quiz = [genDiagramQ, genDiagramQ, genDiagramQ, pathQ, pathQ, conceptQ, conceptQ, conceptQ, conceptQ];
const host = UNITS.find(u => u.id === 'u5');
host.name = 'Phase Changes, Heat & Phase Diagrams';
host.blurb = 'Heating curves, q = mcΔT and q = mΔH, calorimetry, vapor pressure, IMFs, phase diagrams.';
host.ideas += `<h2 class="sect">Phase diagrams</h2>` + ideas;
host.cards = host.cards.concat(cards.filter(c => !host.cards.some(h => h[0] === c[0])));
host.quiz = host.quiz.concat(quiz);
const vi = host.tools.findIndex(t => t.id === 'vapor'); const [vap] = host.tools.splice(vi, 1); host.tools.push(vap);
host.tools.push(
    { id: 'water', name: 'Water phase diagram', desc: 'Drag a point: phase, T, P, particles', render: toolWater },
    { id: 'path', name: 'Path tool', desc: 'Draw arrows; name the changes crossed', render: toolPath },
    { id: 'compare', name: 'Water vs. CO₂', desc: 'Slope, density, sublimation', render: toolCompare },
    { id: 'genquiz', name: 'Random diagram quiz', desc: 'Lettered points and regions', render: toolGenQuiz },
    { id: 'concept', name: 'Concept questions', desc: 'ChemQuest-style questions', render: toolConcept });
})();

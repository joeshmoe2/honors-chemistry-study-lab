/* ======================= UNIT 2 — ATOMIC THEORY & NUCLEAR CHEMISTRY ======================= */
(() => {
const U = 'u2';
function nuc(sym, A, Z, q = 0) { return `<span class="nuc"><span class="az"><span>${A ?? ''}</span><span>${Z ?? ''}</span></span>${sym}${q ? `<span class="q">${chargeStr(q)}</span>` : ''}</span>`; }

/* ---------- model diagrams ---------- */
const svgWrap = inner => `<svg class="dia" viewBox="0 0 200 160" style="max-width:260px" role="img">${inner}</svg>`;
const MODELS = [
  { id: 'dem', who: 'Democritus', yr: '~400 BCE', exp: 'No experiment. He reasoned that if you keep cutting matter you eventually reach a piece that cannot be cut: <i>atomos</i> (“indivisible”).', model: 'Matter is made of tiny, indivisible, eternal particles moving through empty space.', changed: 'First atomic idea. <b>Aristotle</b> rejected it: he taught that matter is continuous and made of four elements (earth, air, fire, water). Aristotle’s influence kept atomism ignored for about 2000 years.',
    svg: () => svgWrap(`<circle cx="100" cy="80" r="44" fill="var(--surface-3)" stroke="var(--fg)" stroke-width="2"/><text x="100" y="86" text-anchor="middle" font-size="15" fill="var(--fg)" font-style="italic">atomos</text>`) },
  { id: 'dal', who: 'John Dalton', yr: '1803', exp: 'Studied how elements combine in fixed mass ratios (laws of definite and multiple proportions).', model: '“Billiard ball” model: atoms are solid, indivisible spheres. <b>Postulates:</b> ① all matter is made of tiny atoms; ② atoms of the same element are identical in mass and properties, and atoms of different elements differ; ③ atoms cannot be created, divided, or destroyed; ④ atoms combine in simple whole-number ratios to form compounds; ⑤ in chemical reactions atoms are separated, combined, or rearranged.', changed: 'First <i>scientific</i> atomic theory. <b>Later disproven:</b> atoms are NOT indivisible (they contain subatomic particles), and atoms of the same element are NOT all identical (isotopes have different masses).',
    svg: () => svgWrap(`<defs><radialGradient id="dg" cx="35%" cy="35%"><stop offset="0" stop-color="#cfd6e2"/><stop offset="1" stop-color="#5a6577"/></radialGradient></defs><circle cx="100" cy="80" r="48" fill="url(#dg)" stroke="var(--fg)" stroke-width="2"/>`) },
  { id: 'gold', who: 'Eugen Goldstein', yr: '1886', exp: 'Used a cathode ray tube with holes in the cathode. Rays traveled the <i>opposite</i> way (canal rays / anode rays).', model: 'Canal rays are positively charged particles. Their mass depends on the gas in the tube, and the lightest (from hydrogen) was later named the <b>proton</b>.', changed: 'Evidence for positive particles in atoms. (Rutherford later identified and named the proton.)',
    svg: () => svgWrap(`<rect x="15" y="55" width="170" height="50" rx="25" fill="var(--surface-3)" stroke="var(--fg)"/><rect x="95" y="50" width="6" height="60" fill="var(--fg)"/><circle cx="98" cy="72" r="3" fill="var(--surface)"/><circle cx="98" cy="88" r="3" fill="var(--surface)"/><text x="98" y="44" text-anchor="middle" font-size="11" fill="var(--fg)">cathode (−) with holes</text><path d="M104 80 H170" stroke="#e4572e" stroke-width="3" marker-end="url(#ar)"/><path d="M90 80 H35" stroke="#3a86ff" stroke-width="3" stroke-dasharray="4 3"/><text x="140" y="125" text-anchor="middle" font-size="11" fill="#e4572e">+ canal rays</text><text x="55" y="125" text-anchor="middle" font-size="11" fill="#3a86ff">e⁻ rays</text><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e4572e"/></marker></defs>`) },
  { id: 'thom', who: 'J. J. Thomson', yr: '1897', exp: '<b>Cathode ray tube</b>: the beam bent toward the <b>positive</b> plate in an electric field, and it did the same no matter which metal the cathode was made of. He measured the charge-to-mass ratio (e/m).', model: '<b>Plum pudding model</b>: a sphere of spread-out positive charge with negative electrons scattered in it, like raisins in pudding.', changed: 'Atoms are divisible! Discovered the <b>electron</b>, a negative particle found in all atoms.',
    svg: () => svgWrap(`<circle cx="100" cy="80" r="58" fill="#f6c4b8" stroke="var(--fg)" stroke-width="2"/>${[[75, 55], [120, 50], [95, 85], [135, 92], [70, 105], [110, 118], [60, 78], [140, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#3a86ff"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">−</text>`).join('')}<text x="100" y="152" text-anchor="middle" font-size="11" fill="var(--fg)">positive “pudding” + electrons</text>`) },
  { id: 'mill', who: 'Robert Millikan', yr: '1909', exp: '<b>Oil drop experiment</b>: balanced charged oil drops between electric plates. Every drop’s charge was a whole-number multiple of one smallest charge.', model: 'Charge of one electron = 1.602 × 10⁻¹⁹ C. Combined with Thomson’s e/m ratio, this gives the electron mass: 9.109 × 10⁻²⁸ g.', changed: 'Gave the electron’s actual charge and mass. The electron is about 1/1840 the mass of a proton.',
    svg: () => svgWrap(`<rect x="30" y="30" width="140" height="8" fill="#e4572e"/><text x="178" y="38" font-size="12" fill="var(--fg)">+</text><rect x="30" y="122" width="140" height="8" fill="#3a86ff"/><text x="178" y="130" font-size="14" fill="var(--fg)">−</text>${[[70, 70], [100, 90], [130, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#f2c14e" stroke="var(--fg)"/>`).join('')}<path d="M100 60 v-14" stroke="var(--fg)" marker-end="url(#ar2)"/><path d="M100 102 v14" stroke="var(--fg)" marker-end="url(#ar2)"/><text x="108" y="52" font-size="10" fill="var(--fg)">electric force</text><text x="108" y="116" font-size="10" fill="var(--fg)">gravity</text><defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--fg)"/></marker></defs>`) },
  { id: 'ruth', who: 'Ernest Rutherford', yr: '1911', exp: '<b>Gold foil experiment</b> (with Geiger and Marsden): fired alpha particles at thin gold foil. Most went straight through, but a few deflected at large angles and some bounced back.', model: '<b>Nuclear model</b>: a tiny, dense, positive <b>nucleus</b> holds almost all the mass. Electrons move around it in mostly empty space.', changed: 'Plum pudding model overturned. Atoms are mostly empty space. The nucleus is about 1/100,000 the diameter of the atom.',
    svg: () => svgWrap(`<circle cx="100" cy="80" r="62" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/><circle cx="100" cy="80" r="6" fill="#e4572e"/>${[[50, 60], [150, 95], [90, 28], [118, 138], [60, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#3a86ff"/>`).join('')}<text x="100" y="157" text-anchor="middle" font-size="11" fill="var(--fg)">tiny + nucleus, mostly empty space</text>`) },
  { id: 'bohr', who: 'Niels Bohr', yr: '1913', exp: 'Studied the bright-line spectrum of hydrogen. Each element gives off only certain colors of light.', model: '<b>Planetary model</b>: electrons orbit the nucleus in fixed energy levels. Electrons jump between levels by absorbing or emitting specific amounts of energy.', changed: 'Explained line spectra and introduced energy levels (bridge to Unit 3).',
    svg: () => svgWrap(`${[22, 40, 58].map(r => `<circle cx="100" cy="80" r="${r}" fill="none" stroke="var(--muted)"/>`).join('')}<circle cx="100" cy="80" r="8" fill="#e4572e"/><circle cx="122" cy="80" r="4.5" fill="#3a86ff"/><circle cx="78" cy="80" r="4.5" fill="#3a86ff"/><circle cx="100" cy="40" r="4.5" fill="#3a86ff"/><circle cx="141" cy="52" r="4.5" fill="#3a86ff"/><circle cx="58" cy="122" r="4.5" fill="#3a86ff"/>`) },
  { id: 'chad', who: 'James Chadwick', yr: '1932', exp: 'Bombarded beryllium with alpha particles. The resulting neutral radiation knocked protons out of paraffin wax, so it had to be a neutral particle with about the mass of a proton.', model: 'Nucleus contains <b>protons and neutrons</b>.', changed: 'Discovered the <b>neutron</b>. This explained why atomic masses are larger than the proton count and explained isotopes.',
    svg: () => svgWrap(`<circle cx="100" cy="80" r="60" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/>${[[94, 74, 1], [106, 74, 0], [100, 84, 1], [90, 86, 0], [110, 86, 1], [100, 70, 0]].map(([x, y, p]) => `<circle cx="${x}" cy="${y}" r="7" fill="${p ? '#e4572e' : '#9aa3b2'}" stroke="var(--fg)" stroke-width=".8"/>`).join('')}<circle cx="40" cy="80" r="4.5" fill="#3a86ff"/><circle cx="160" cy="80" r="4.5" fill="#3a86ff"/><circle cx="100" cy="20" r="4.5" fill="#3a86ff"/><text x="100" y="157" text-anchor="middle" font-size="11" fill="var(--fg)">red = proton, gray = neutron</text>`) },
  { id: 'qm', who: 'Schrödinger & Heisenberg', yr: '1926', exp: 'Mathematical (wave) treatment of electrons, plus the uncertainty principle.', model: '<b>Quantum mechanical / electron cloud model</b>: electrons occupy orbitals, which are regions of high probability, not fixed paths.', changed: 'The modern model (Unit 3: orbitals s, p, d, f).',
    svg: () => svgWrap(`<defs><radialGradient id="cl"><stop offset="0" stop-color="#3a86ff" stop-opacity=".75"/><stop offset=".6" stop-color="#3a86ff" stop-opacity=".25"/><stop offset="1" stop-color="#3a86ff" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="80" r="64" fill="url(#cl)"/><circle cx="100" cy="80" r="5" fill="#e4572e"/>`) }
];
function toolTimeline(box) {
  const t = tool(box, 'Timeline of atomic models', 'Tap a card. Each model was revised because a new experiment produced evidence the old model could not explain.');
  const bar = el(`<div class="timeline" role="group">${MODELS.map((m, i) => `<button class="tl" type="button" data-i="${i}" aria-pressed="${i === 0}"><b>${m.who.split(' ').slice(-1)[0].replace('Heisenberg', 'Schrödinger')}</b><span>${m.yr}</span></button>`).join('')}</div>`);
  const view = el('<div style="margin-top:12px"></div>'); t.append(bar, view);
  function show(i) {
    const m = MODELS[i]; $$('.tl', bar).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    view.innerHTML = `<div class="split"><div class="stack"><div><span class="badge">${m.yr}</span><h3 style="margin-top:6px">${m.who}</h3></div>
      <div><b>Experiment or evidence</b><p>${m.exp}</p></div><div><b>Model</b><p>${m.model}</p></div><div class="callout"><b>What changed</b><p>${m.changed}</p></div>
      <div class="row"><button class="btn sm" type="button" data-p ${i ? '' : 'disabled'}>← Earlier</button><button class="btn sm" type="button" data-n ${i < MODELS.length - 1 ? '' : 'disabled'}>Later →</button></div></div>
      <div class="card center">${m.svg()}</div></div>`;
    $('[data-p]', view).onclick = () => show(i - 1); $('[data-n]', view).onclick = () => show(i + 1);
  }
  bar.onclick = e => { const b = e.target.closest('.tl'); if (b) show(+b.dataset.i); };
  show(0);
}
/* ---------- gold foil ---------- */
function toolGoldFoil(box) {
  const t = tool(box, 'Gold foil experiment', 'Alpha particles (He²⁺ nuclei) are fired at gold foil. Compare what the plum pudding model predicts with what Rutherford actually saw.');
  const ctl = el(`<div class="row" style="margin-bottom:10px"><div class="seg"><button class="btn on" type="button" data-m="real">What actually happened</button><button class="btn" type="button" data-m="plum">Plum pudding prediction</button></div>
    <button class="btn primary" type="button" data-f="1">Fire 1</button><button class="btn" type="button" data-f="25">Fire 25</button><button class="btn" type="button" data-auto aria-pressed="false">Auto-fire</button><button class="btn ghost" type="button" data-r>Reset counts</button></div>`);
  t.appendChild(ctl);
  const C = makeCanvas(t, 0.55, 420, 230);
  const stats = el(`<div class="ctr" style="margin-top:10px"><div class="card"><span class="small muted">Straight through (&lt;10°)</span><b data-s>0</b></div><div class="card"><span class="small muted">Deflected (10–90°)</span><b data-d>0</b></div><div class="card"><span class="small muted">Bounced back (&gt;90°)</span><b data-b>0</b></div></div>`);
  const note = el(`<p class="callout small" style="margin-top:10px"></p>`); t.append(stats, note);
  let mode = 'real', parts = [], hits = [], cnt = { s: 0, d: 0, b: 0 }, auto = false, acc = 0;
  const D0 = 0.16; // distance-of-closest-approach scale (px) → realistic rarity of big deflections
  function nuclei() { const { w, h } = C; const cx = w * 0.55, out = []; const sp = 38; for (let c = 0; c < 3; c++) for (let y = -sp * 6 + (c % 2) * sp / 2; y <= h + sp * 6; y += sp) out.push({ x: cx + (c - 1) * 22, y: h / 2 + (y - h / 2) }); return out; }
  let NUC = nuclei(); C.onresize = () => { NUC = nuclei(); };
  function fire(n) { for (let i = 0; i < n; i++) parts.push({ x: -5 - i * 9, y: C.h / 2 + rnd(-C.h * 0.32, C.h * 0.32), vx: 260, vy: 0, done: false, trail: [], col: new Set() }); }
  function note_() { note.innerHTML = mode === 'plum' ? '<b>Prediction:</b> positive charge is spread thinly through the whole atom, so nothing can push hard on a fast alpha particle. Every particle should pass straight through with almost no deflection.' : '<b>Observation:</b> most alpha particles pass straight through (the atom is mostly empty space), a few are deflected, and a very few bounce back. Only a tiny, dense, positive <b>nucleus</b> can repel them that hard.'; }
  note_();
  ctl.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { mode = b.dataset.m; $$('[data-m]', ctl).forEach(x => x.classList.toggle('on', x === b)); parts = []; hits = []; cnt = { s: 0, d: 0, b: 0 }; upd(); note_(); }
    if (b.dataset.f) fire(+b.dataset.f);
    if ('auto' in b.dataset) { auto = !auto; b.classList.toggle('on', auto); b.setAttribute('aria-pressed', auto); }
    if ('r' in b.dataset) { cnt = { s: 0, d: 0, b: 0 }; hits = []; upd(); }
  };
  function upd() { $('[data-s]', stats).textContent = cnt.s; $('[data-d]', stats).textContent = cnt.d; $('[data-b]', stats).textContent = cnt.b; }
  loop(dt => {
    const { ctx, w, h } = C; if (auto) { acc += dt * 14; while (acc > 1) { fire(1); acc--; } }
    ctx.clearRect(0, 0, w, h);
    const fg = Theme.get('--fg'), mut = Theme.get('--muted');
    // source
    ctx.fillStyle = Theme.get('--surface-3'); ctx.fillRect(0, h / 2 - h * 0.36, 14, h * 0.72);
    // foil atoms
    NUC.forEach(n => {
      if (n.y < -20 || n.y > h + 20) return;
      if (mode === 'plum') { ctx.fillStyle = 'rgba(240,150,130,.35)'; ctx.beginPath(); ctx.arc(n.x, n.y, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#3a86ff'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(n.x + Math.cos(k * 2.1 + n.y) * 9, n.y + Math.sin(k * 2.1 + n.y) * 9, 2, 0, 7); ctx.fill(); } }
      else { ctx.strokeStyle = 'rgba(150,150,170,.35)'; ctx.beginPath(); ctx.arc(n.x, n.y, 18, 0, 7); ctx.stroke(); ctx.fillStyle = '#d4a017'; ctx.beginPath(); ctx.arc(n.x, n.y, 2.6, 0, 7); ctx.fill(); }
    });
    ctx.fillStyle = mut; ctx.font = '12px sans-serif'; ctx.fillText('gold atoms (zoomed in)', w * 0.55 - 60, 14); ctx.fillText('α source', 18, h / 2 - h * 0.36 - 4);
    // particles
    for (const p of parts) {
      if (p.done) continue;
      const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
      // interaction: when crossing a nucleus column, rotate velocity by Rutherford angle (or tiny jitter for plum pudding)
      for (let ci = 0; ci < NUC.length; ci++) {
        const n = NUC[ci]; if (p.col.has(Math.round(n.x))) continue;
        const sp = Math.hypot(p.vx, p.vy), ux = p.vx / sp, uy = p.vy / sp;
        const rx = n.x - ox, ry = n.y - oy, along = rx * ux + ry * uy;
        const rx2 = n.x - p.x, ry2 = n.y - p.y, along2 = rx2 * ux + ry2 * uy;
        if (along > 0 && along2 <= 0) {
          const b = rx * uy - ry * ux; // signed perpendicular distance
          if (Math.abs(b) > 19) continue; // only the atom we pass through
          p.col.add(Math.round(n.x));
          let th = mode === 'plum' ? (Math.random() - 0.5) * 0.02 : 2 * Math.atan(D0 / (2 * Math.max(Math.abs(b), 1e-3))) * (b > 0 ? 1 : -1);
          const c = Math.cos(th), s = Math.sin(th); const vx = p.vx * c - p.vy * s, vy = p.vx * s + p.vy * c; p.vx = vx; p.vy = vy;
          if (mode === 'real' && Math.abs(th) > 0.17) { p.x = n.x - ux * 3; p.y = n.y - uy * 3 - Math.sign(b) * 1; }
        }
      }
      p.trail.push([p.x, p.y]); if (p.trail.length > 18) p.trail.shift();
      if ((p.x < -10 && p.vx < 0) || p.x > w + 10 || p.y < -10 || p.y > h + 10) {
        const ang = Math.abs(Math.atan2(p.vy, p.vx)) * 180 / Math.PI;
        if (ang < 10) cnt.s++; else if (ang <= 90) cnt.d++; else cnt.b++;
        hits.push({ x: clamp(p.x, 2, w - 2), y: clamp(p.y, 2, h - 2), a: 1 }); upd();
        p.done = true;
      }
    }
    parts = parts.filter(p => !p.done);
    for (const p of parts) {
      ctx.strokeStyle = 'rgba(228,87,46,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); p.trail.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
    }
    hits.forEach(hh => { hh.a -= dt * 0.25; ctx.fillStyle = `rgba(80,220,120,${Math.max(0, hh.a)})`; ctx.beginPath(); ctx.arc(hh.x, hh.y, 4, 0, 7); ctx.fill(); });
    hits = hits.filter(hh => hh.a > 0);
  });
}
/* ---------- cathode ray tube ---------- */
function toolCRT(box) {
  const t = tool(box, 'Cathode ray tube', 'Electrons stream from the cathode (−) toward the anode (+) and hit a glowing screen. Turn the electric field on to see which way the beam bends.');
  const ctl = el(`<div class="row" style="margin-bottom:10px"><button class="btn primary" type="button" data-e aria-pressed="false">Electric field: OFF</button><button class="btn" type="button" data-s>Swap plate charges</button><label class="row small">Cathode metal ${selectHTML('crtMetal', ['Copper', 'Iron', 'Aluminum', 'Platinum'], 'Copper')}</label></div>`);
  t.appendChild(ctl);
  const C = makeCanvas(t, 0.45, 340, 200);
  const info = el(`<p class="callout small" style="margin-top:10px"></p>`); t.appendChild(info);
  let on = false, topPos = true, dots = [], acc = 0, defl = 0;
  function msg() { info.innerHTML = on ? `The beam bends toward the <b>${topPos ? 'top' : 'bottom'} (+) plate</b>: opposite charges attract, so the particles are <b>negative</b>. Changing the cathode metal (now ${$('#crtMetal', ctl).value}) gives the same particles, so <b>electrons are in all atoms</b>. From the amount of bending, Thomson calculated the charge-to-mass ratio.` : 'Field off: the beam travels straight and makes a spot in the center of the screen. A magnet or electric field will bend it, which shows the beam is made of charged particles.'; }
  msg();
  ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('e' in b.dataset) { on = !on; b.textContent = `Electric field: ${on ? 'ON' : 'OFF'}`; b.setAttribute('aria-pressed', on); } if ('s' in b.dataset) topPos = !topPos; msg(); };
  $('#crtMetal', ctl).onchange = msg;
  loop(dt => {
    const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h);
    const fg = Theme.get('--fg'), cy = h / 2, x0 = w * 0.08, xa = w * 0.22, p1 = w * 0.42, p2 = w * 0.62, xs = w * 0.93;
    const target = on ? (topPos ? -1 : 1) : 0; defl += (target - defl) * Math.min(1, dt * 4);
    // tube
    ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.fillStyle = Theme.get('--surface');
    ctx.beginPath(); ctx.moveTo(x0 - 20, cy - 26); ctx.lineTo(p2 + 10, cy - 26); ctx.lineTo(xs, cy - h * 0.42); ctx.lineTo(xs, cy + h * 0.42); ctx.lineTo(p2 + 10, cy + 26); ctx.lineTo(x0 - 20, cy + 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    // electrodes
    ctx.fillStyle = '#3a86ff'; ctx.fillRect(x0 - 6, cy - 16, 6, 32); ctx.fillStyle = '#e4572e'; ctx.fillRect(xa, cy - 22, 5, 18); ctx.fillRect(xa, cy + 4, 5, 18);
    ctx.fillStyle = fg; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('cathode −', x0 - 3, cy + 42); ctx.fillText('anode +', xa + 2, cy - 30);
    // plates
    const tc = on ? (topPos ? '#e4572e' : '#3a86ff') : Theme.get('--muted'), bc = on ? (topPos ? '#3a86ff' : '#e4572e') : Theme.get('--muted');
    ctx.fillStyle = tc; ctx.fillRect(p1, cy - 24, p2 - p1, 5); ctx.fillStyle = bc; ctx.fillRect(p1, cy + 19, p2 - p1, 5);
    if (on) { ctx.fillStyle = fg; ctx.font = 'bold 14px sans-serif'; ctx.fillText(topPos ? '+ + + +' : '− − − −', (p1 + p2) / 2, cy - 30); ctx.fillText(topPos ? '− − − −' : '+ + + +', (p1 + p2) / 2, cy + 40); }
    // screen glow
    const endY = beamY(xs);
    ctx.fillStyle = 'rgba(80,220,120,.85)'; ctx.beginPath(); ctx.arc(xs - 3, endY, 6, 0, 7); ctx.fill();
    ctx.fillStyle = fg; ctx.font = '12px sans-serif'; ctx.fillText('screen', xs - 18, cy + h * 0.42 + 14 > h ? h - 4 : cy + h * 0.42 + 14);
    function beamY(x) {
      const A = defl * 18; // vertical shift at plate exit
      if (x <= p1) return cy;
      if (x <= p2) { const u = (x - p1) / (p2 - p1); return cy + A * u * u; }
      return cy + A + 2 * A * (x - p2) / (p2 - p1);
    }
    // beam path
    ctx.strokeStyle = 'rgba(58,134,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = x0; x <= xs - 3; x += 4) { const y = beamY(x); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    acc += dt * 30; while (acc > 1) { dots.push(x0); acc--; }
    ctx.fillStyle = '#3a86ff';
    dots = dots.map(x => x + dt * w * 0.5).filter(x => x < xs - 4);
    dots.forEach(x => { ctx.beginPath(); ctx.arc(x, beamY(x), 2.2, 0, 7); ctx.fill(); });
    ctx.textAlign = 'left';
  });
}
/* ---------- atom builder ---------- */
function bohrSVG(p, n, e) {
  const cfg = e > 0 ? (() => { let left = e; const c = {}; for (const s of AUFBAU) { if (left <= 0) break; const k = Math.min(CAP[s[1]], left); c[s] = k; left -= k; } return c; })() : {};
  const shells = {}; Object.entries(cfg).forEach(([s, k]) => { shells[s[0]] = (shells[s[0]] || 0) + k; });
  const ns = Object.keys(shells).map(Number).sort();
  let out = `<svg class="dia" viewBox="0 0 240 240" style="max-width:280px" role="img" aria-label="Bohr diagram">`;
  const R0 = 34, dr = Math.min(24, 82 / Math.max(1, ns.length));
  ns.forEach((k, i) => { const r = R0 + dr * (i + 1); out += `<circle cx="120" cy="120" r="${r}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`; const m = shells[k]; for (let j = 0; j < m; j++) { const a = -Math.PI / 2 + j * 2 * Math.PI / m; out += `<circle cx="${(120 + r * Math.cos(a)).toFixed(1)}" cy="${(120 + r * Math.sin(a)).toFixed(1)}" r="4.5" fill="#3a86ff"/>`; } });
  const tot = p + n, list = []; for (let i = 0; i < tot; i++) list.push(i < p ? 1 : 0);
  const sh = shuffle(list); const rr = Math.min(28, 6 + Math.sqrt(tot) * 3.4);
  sh.forEach((isP, i) => { const a = i * 2.39996, rad = rr * Math.sqrt((i + 0.5) / Math.max(tot, 1)); out += `<circle cx="${(120 + rad * Math.cos(a)).toFixed(1)}" cy="${(120 + rad * Math.sin(a)).toFixed(1)}" r="4.2" fill="${isP ? '#e4572e' : '#9aa3b2'}" stroke="#1d2433" stroke-width=".6"/>`; });
  return out + '</svg>';
}
function toolAtom(box) {
  const t = tool(box, 'Atom builder', 'Add or remove protons, neutrons, and electrons. Protons set the identity, neutrons change the isotope, and electrons change the charge.');
  let p = 6, n = 6, e = 6;
  const w = el(`<div class="split"><div class="stack">
    <div class="ctr">${[['p', 'Protons', '#e4572e'], ['n', 'Neutrons', '#9aa3b2'], ['e', 'Electrons', '#3a86ff']].map(([k, l, c]) => `<div class="card"><span class="small" style="font-weight:700"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c}"></i> ${l}</span><b data-v="${k}">0</b><div class="row"><button class="btn" type="button" data-k="${k}" data-d="-1" aria-label="remove ${l}">−</button><button class="btn" type="button" data-k="${k}" data-d="1" aria-label="add ${l}">+</button></div></div>`).join('')}</div>
    <div class="row small"><span class="muted">Presets:</span>${[['C-12', 6, 6, 6], ['C-14', 6, 8, 6], ['O²⁻', 8, 8, 10], ['Na⁺', 11, 12, 10], ['Cl⁻', 17, 18, 18], ['H-3', 1, 2, 1]].map(([l, a, b, c]) => `<button class="btn sm" type="button" data-pre="${a},${b},${c}">${l}</button>`).join('')}</div>
    <div class="card"><dl class="kv" data-out></dl></div></div>
    <div class="card center" data-bohr></div></div>`);
  t.appendChild(w);
  w.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.k) { const d = +b.dataset.d; if (b.dataset.k === 'p') p = clamp(p + d, 0, 36); if (b.dataset.k === 'n') n = clamp(n + d, 0, 50); if (b.dataset.k === 'e') e = clamp(e + d, 0, 40); } if (b.dataset.pre) [p, n, e] = b.dataset.pre.split(',').map(Number); draw(); };
  function draw() {
    $('[data-v=p]', w).textContent = p; $('[data-v=n]', w).textContent = n; $('[data-v=e]', w).textContent = e;
    const A = p + n, q = p - e, E = ELEMENTS[p];
    let rows;
    if (!p) rows = `<dt>Element</dt><dd>None. Add a proton: the number of protons defines the element.</dd>`;
    else {
      const common = Math.round(E.massNum);
      rows = `<dt>Element</dt><dd>${E.name} (Z = ${p})</dd><dt>Notation</dt><dd>${nuc(E.sym, A, p, q)}</dd><dt>Isotope name</dt><dd>${E.name.toLowerCase()}-${A}</dd>
      <dt>Mass number A</dt><dd>${p} p + ${n} n = ${A}</dd><dt>Charge</dt><dd>${p} − ${e} = ${q > 0 ? '+' : ''}${q}</dd>
      <dt>Type</dt><dd>${q === 0 ? 'Neutral atom (p = e)' : q > 0 ? `Cation (lost ${q} e⁻)` : `Anion (gained ${-q} e⁻)`}</dd>
      <dt>Avg. atomic mass</dt><dd>${E.mass} amu. The most common isotope is near ${E.name.toLowerCase()}-${common}${A === common ? ' (this one!)' : ''}.</dd>`;
    }
    $('[data-out]', w).innerHTML = rows; $('[data-bohr]', w).innerHTML = bohrSVG(p, n, e) + '<p class="small muted">Electron shells filled by energy level (Bohr-style view).</p>';
  }
  draw();
}
/* ---------- notation drill ---------- */
const NOTE_POOL = [1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20, 26, 29, 30, 34, 35, 47, 53, 56, 79, 82, 92];
function notationQ() {
  const Z = pick(NOTE_POOL), E = ELEMENTS[Z]; const base = Math.round(E.massNum);
  const A = Z === 1 ? pick([1, 2, 3]) : base + pick([-1, 0, 0, 1, 2]);
  const q = Math.random() < 0.5 && COMMON_IONS[E.sym] ? pick(COMMON_IONS[E.sym]) : 0;
  const N = A - Z, e = Z - q;
  const steps = `<ul class="steps"><li>Z = number of protons = ${Z} (this makes it ${E.name}).</li><li>Neutrons = A − Z = ${A} − ${Z} = ${N}</li><li>Electrons = Z − charge = ${Z} − (${q > 0 ? '+' : ''}${q}) = ${e}</li></ul>`;
  const v = ri(1, 4);
  if (v === 1) return { type: 'fields', q: `For ${nuc(E.sym, A, Z, q)} find the number of protons, neutrons and electrons.`, fields: [{ label: 'Protons', answer: Z }, { label: 'Neutrons', answer: N }, { label: 'Electrons', answer: e }], explain: steps };
  if (v === 2) return { type: 'fields', q: `An ${q ? 'ion' : 'atom'} has <b>Z = ${Z}</b>, <b>A = ${A}</b>${q ? ` and a charge of <b>${chargeStr(q)}</b>` : ' and is neutral'}. Identify it and find its neutrons and electrons.`, fields: [{ label: 'Symbol', kind: 'text', answer: E.sym, check: v => v.trim() === E.sym || v.trim().toLowerCase() === E.name.toLowerCase(), w: 90 }, { label: 'Neutrons', answer: N }, { label: 'Electrons', answer: e }], explain: steps };
  if (v === 3) return { type: 'fields', q: `A particle has <b>${Z} protons, ${N} neutrons and ${e} electrons</b>. Write its symbol, mass number and charge (use 0 for neutral, e.g. 2+ or 1−).`, fields: [{ label: 'Symbol', kind: 'text', answer: E.sym, check: v => v.trim() === E.sym, w: 80 }, { label: 'Mass number A', answer: A }, { label: 'Charge', answer: q, show: q ? chargeStr(q) : '0', check: v => { const s = v.replace(/\s/g, '').replace('−', '-'); const m = s.match(/^([+-]?)(\d*)([+-]?)$/); if (!m) return false; const sign = (m[1] || m[3]) === '-' ? -1 : 1; const mag = m[2] === '' ? (m[1] || m[3] ? 1 : 0) : +m[2]; return sign * mag === q; } }], explain: steps + `<p>So the notation is ${nuc(E.sym, A, Z, q)} (${E.name.toLowerCase()}-${A}).</p>` };
  return { type: 'fields', q: `How many protons, neutrons, and electrons are in a neutral atom of <b>${E.name.toLowerCase()}-${A}</b>?`, fields: [{ label: 'Protons', answer: Z }, { label: 'Neutrons', answer: N }, { label: 'Electrons', answer: Z }], explain: `<ul class="steps"><li>The number after the name is the mass number: A = ${A}.</li><li>${E.name} has Z = ${Z}, so it has ${Z} protons (and ${Z} electrons when neutral).</li><li>Neutrons = ${A} − ${Z} = ${N}</li></ul>` };
}
function toolNotation(box) {
  const t = tool(box, 'Atomic notation drill', 'Given any two pieces, find the rest. Remember: <span class="formula">A = p + n</span>, <span class="formula">Z = p</span>, <span class="formula">charge = p − e</span>.');
  t.appendChild(el(`<div class="card small" style="margin-bottom:12px">Worked examples: ${nuc('F', 19, 9)} → 9 p, 10 n, 9 e. ${nuc('Br', 80, 35, -1)} → 35 p, 45 n, 36 e. Z = 34, A = 78 → selenium (Se), 44 n.</div>`));
  Drill(t, notationQ, U);
}
/* ---------- average atomic mass ---------- */
const ISO = {
  Mg: [['Mg-24', 23.985, 78.99], ['Mg-25', 24.986, 10.00], ['Mg-26', 25.983, 11.01]], B: [['B-10', 10.013, 19.9], ['B-11', 11.009, 80.1]], Cl: [['Cl-35', 34.969, 75.78], ['Cl-37', 36.966, 24.22]],
  Cu: [['Cu-63', 62.930, 69.15], ['Cu-65', 64.928, 30.85]], Si: [['Si-28', 27.977, 92.23], ['Si-29', 28.976, 4.68], ['Si-30', 29.974, 3.09]], Br: [['Br-79', 78.918, 50.69], ['Br-81', 80.916, 49.31]],
  Li: [['Li-6', 6.015, 7.59], ['Li-7', 7.016, 92.41]], Ga: [['Ga-69', 68.926, 60.11], ['Ga-71', 70.925, 39.89]]
};
function avgSteps(rows) {
  const tot = rows.reduce((s, r) => s + r[1] * r[2] / 100, 0);
  return { tot, html: `<div class="fbox">avg. atomic mass = Σ (mass × fractional abundance)</div><ul class="steps">${rows.map(r => `<li>${r[0]}: ${r[1]} amu × ${rf(r[2] / 100, 6)} = ${num(r[1] * r[2] / 100, 5)} amu</li>`).join('')}</ul><div class="fbox">${rows.map(r => num(r[1] * r[2] / 100, 5)).join(' + ')} = <b>${num(tot, 5)} amu</b></div>` };
}
function avgQ() {
  const v = ri(1, 4);
  if (v === 1) { const k = pick(Object.keys(ISO)), rows = ISO[k]; const s = avgSteps(rows); return { type: 'num', q: `Calculate the average atomic mass of ${ELEMENTS[BYSYM[k].Z].name.toLowerCase()}:<div class="tscroll"><table class="t" style="max-width:360px;margin-top:6px"><tr><th>Isotope</th><th>Mass (amu)</th><th>Abundance</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}%</td></tr>`).join('')}</table></div>`, answer: s.tot, unit: 'amu', tol: 0.001, explain: s.html, show: `${num(s.tot, 5)} amu` }; }
  if (v === 2) { const k = pick(['Mg', 'B', 'Cl', 'Cu', 'Br']); const rows = ISO[k].map(r => { const A = +r[0].split('-')[1]; return [r[0], A, rf(r[2], 0)]; }); const fix = 100 - rows.slice(1).reduce((s, r) => s + r[2], 0); rows[0][2] = fix; const s = avgSteps(rows); return { type: 'num', q: `Use mass numbers as the isotope masses: ${rows.map(r => `<b>${r[0]}</b> (${r[2]}%)`).join(', ')}. What is the average atomic mass?`, answer: s.tot, unit: 'amu', tol: 0.002, explain: s.html, show: `${num(s.tot, 4)} amu` }; }
  if (v === 3) { const nI = ri(2, 3); const base = ri(20, 120); let left = 100; const rows = []; for (let i = 0; i < nI; i++) { const pct = i === nI - 1 ? rf(left, 1) : rf(rnd(10, left - 10 * (nI - i - 1)), 1); left -= pct; rows.push([`X-${base + i}`, rf(base + i + rnd(-0.05, 0.05), 3), pct]); } const s = avgSteps(rows); return { type: 'num', q: `Element X has these isotopes: ${rows.map(r => `<b>${r[1]} amu</b> (${r[2]}%)`).join(', ')}. Calculate its average atomic mass.`, answer: s.tot, unit: 'amu', tol: 0.002, explain: s.html, show: `${num(s.tot, 5)} amu` }; }
  const k = pick(['B', 'Cl', 'Cu', 'Ga', 'Br', 'Li']); const [a, b] = ISO[k]; const avg = rf(a[1] * a[2] / 100 + b[1] * b[2] / 100, 3); const x = (avg - b[1]) / (a[1] - b[1]);
  return { type: 'num', q: `${ELEMENTS[BYSYM[k].Z].name} has two isotopes: ${a[0]} (${a[1]} amu) and ${b[0]} (${b[1]} amu). Its average atomic mass is ${avg} amu. What is the percent abundance of <b>${a[0]}</b>?`, answer: x * 100, unit: '%', tol: 0.02, explain: `Let x = fraction of ${a[0]}; then (1 − x) = fraction of ${b[0]}.<div class="fbox">${avg} = ${a[1]}x + ${b[1]}(1 − x)<br>${avg} − ${b[1]} = (${a[1]} − ${b[1]})x<br>x = ${rf(avg - b[1], 3)} / ${rf(a[1] - b[1], 3)} = ${rf(x, 4)}</div>So ${a[0]} ≈ <b>${num(x * 100, 3)}%</b> and ${b[0]} ≈ ${num(100 - x * 100, 3)}%.`, show: `${num(x * 100, 3)}%` };
}
function toolAvgMass(box) {
  const t = tool(box, 'Average atomic mass', 'The mass on the periodic table is a <b>weighted average</b> of all naturally occurring isotopes. Edit the table or load a preset, then practice with random problems.');
  const calc = el(`<div class="stack"><div class="row small"><span class="muted">Presets:</span>${Object.keys(ISO).map(k => `<button class="btn sm" type="button" data-k="${k}">${k}</button>`).join('')}</div>
    <div class="tscroll"><table class="t"><thead><tr><th>Isotope</th><th>Mass (amu)</th><th>Abundance (%)</th><th>mass × fraction</th><th></th></tr></thead><tbody></tbody></table></div>
    <div class="row"><button class="btn sm" type="button" data-add>+ Add isotope</button></div><div data-res></div><div class="hr"></div><h3>Practice problems</h3></div>`);
  t.appendChild(calc);
  let rows = ISO.Mg.map(r => r.slice());
  function render() {
    $('tbody', calc).innerHTML = rows.map((r, i) => `<tr><td><input type="text" value="${esc(r[0])}" data-i="${i}" data-c="0" style="width:90px" aria-label="isotope name"></td><td><input type="number" step="any" value="${r[1]}" data-i="${i}" data-c="1" style="width:110px" aria-label="mass"></td><td><input type="number" step="any" value="${r[2]}" data-i="${i}" data-c="2" style="width:100px" aria-label="percent"></td><td class="mono" data-p="${i}"></td><td><button class="btn sm ghost" type="button" data-del="${i}" aria-label="remove row">✕</button></td></tr>`).join('');
    compute();
  }
  function compute() {
    rows.forEach((r, i) => { const c = $(`[data-p="${i}"]`, calc); if (c) c.textContent = isFinite(r[1] * r[2]) ? numt(r[1] * r[2] / 100, 5) : '—'; });
    const pct = rows.reduce((s, r) => s + (+r[2] || 0), 0); const s = avgSteps(rows.filter(r => isFinite(r[1]) && isFinite(r[2])));
    $('[data-res]', calc).innerHTML = `<div class="callout">${s.html}${Math.abs(pct - 100) > 0.05 ? `<p style="color:var(--bad);font-weight:700">⚠ Abundances add to ${rf(pct, 2)}%, not 100%.</p>` : ''}</div>`;
  }
  calc.addEventListener('input', e => { const i = e.target.dataset.i, c = e.target.dataset.c; if (i == null) return; rows[+i][+c] = c === '0' ? e.target.value : parseFloat(e.target.value); compute(); });
  calc.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) rows = ISO[b.dataset.k].map(r => r.slice()); if ('add' in b.dataset) rows.push(['new', 0, 0]); if (b.dataset.del) rows.splice(+b.dataset.del, 1); render(); });
  render();
  Drill(t, avgQ, U);
}
/* ---------- radiation ---------- */
function toolRadiation(box) {
  const t = tool(box, 'Alpha, beta, gamma: penetration and charge', 'Fire each type of radiation at shields, or send it between charged plates.');
  const ctl = el(`<div class="row" style="margin-bottom:10px"><div class="seg"><button class="btn on" type="button" data-m="pen">Shielding</button><button class="btn" type="button" data-m="field">Electric field</button></div>
     <div class="seg"><button class="btn on" type="button" data-r="a">α</button><button class="btn on" type="button" data-r="b">β</button><button class="btn on" type="button" data-r="g">γ</button></div></div>`);
  t.appendChild(ctl);
  const C = makeCanvas(t, 0.5, 360, 220);
  t.appendChild(el(`<div class="tscroll" style="margin-top:12px"><table class="t small"><tr><th>Type</th><th>Symbol</th><th>Made of</th><th>Charge</th><th>Mass</th><th>Stopped by</th><th>In a field</th></tr>
   <tr><td style="color:#e4572e;font-weight:700">Alpha α</td><td>${nuc('He', 4, 2)} or α</td><td>2 protons + 2 neutrons (helium nucleus)</td><td>+2</td><td>4 amu</td><td>paper, skin</td><td>bends slightly toward −</td></tr>
   <tr><td style="color:#3a86ff;font-weight:700">Beta β</td><td>${nuc('e', 0, '−1')} or β⁻</td><td>a fast electron (a neutron → proton + electron)</td><td>−1</td><td>≈ 0 (1/1840 amu)</td><td>aluminum foil or sheet, wood</td><td>bends strongly toward +</td></tr>
   <tr><td style="color:#2a9d8f;font-weight:700">Gamma γ</td><td>${nuc('γ', 0, 0)}</td><td>high-energy electromagnetic radiation (photon)</td><td>0</td><td>0</td><td>reduced by thick lead or concrete</td><td>not deflected</td></tr></table></div>`));
  let mode = 'pen', on = { a: true, b: true, g: true }, ps = [], acc = 0;
  ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { mode = b.dataset.m; $$('[data-m]', ctl).forEach(x => x.classList.toggle('on', x === b)); ps = []; } if (b.dataset.r) { on[b.dataset.r] = !on[b.dataset.r]; b.classList.toggle('on', on[b.dataset.r]); } };
  const COL = { a: '#e4572e', b: '#3a86ff', g: '#2a9d8f' };
  loop(dt => {
    const { ctx, w, h } = C; ctx.clearRect(0, 0, w, h); const fg = Theme.get('--fg');
    const lanes = { a: h * 0.25, b: h * 0.5, g: h * 0.75 };
    acc += dt * 9; while (acc > 1) { acc--; for (const k of ['a', 'b', 'g']) if (on[k]) ps.push({ k, x: 40, y: mode === 'pen' ? lanes[k] + rnd(-6, 6) : h / 2 + rnd(-3, 3), vy: 0, dead: false, life: 1 }); }
    ctx.fillStyle = Theme.get('--surface-3'); ctx.fillRect(4, mode === 'pen' ? h * 0.12 : h / 2 - 22, 34, mode === 'pen' ? h * 0.76 : 44); ctx.fillStyle = fg; ctx.font = '11px sans-serif'; ctx.fillText('source', 4, mode === 'pen' ? h * 0.1 : h / 2 - 26);
    const xP = w * 0.35, xA = w * 0.55, xC = w * 0.78;
    if (mode === 'pen') {
      ctx.fillStyle = '#f3e9c6'; ctx.fillRect(xP, h * 0.08, 4, h * 0.84); ctx.fillStyle = '#b8c0cc'; ctx.fillRect(xA, h * 0.08, 10, h * 0.84); ctx.fillStyle = '#7d7f84'; ctx.fillRect(xC, h * 0.08, 34, h * 0.84);
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.font = '12px sans-serif'; ctx.fillText('paper', xP + 2, h * 0.06 + 2); ctx.fillText('aluminum', xA + 5, h * 0.06 + 2); ctx.fillText('lead/concrete', xC + 17, h * 0.06 + 2);
      ctx.textAlign = 'left'; ['a', 'b', 'g'].forEach(k => { ctx.fillStyle = COL[k]; ctx.font = 'bold 14px sans-serif'; ctx.fillText({ a: 'α', b: 'β', g: 'γ' }[k], 14, lanes[k] + 5); });
    } else {
      ctx.fillStyle = '#e4572e'; ctx.fillRect(w * 0.3, h * 0.12, w * 0.4, 6); ctx.fillStyle = '#3a86ff'; ctx.fillRect(w * 0.3, h * 0.88 - 6, w * 0.4, 6);
      ctx.fillStyle = fg; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+ + + + + +', w / 2, h * 0.1); ctx.fillText('− − − − − −', w / 2, h * 0.88 + 16); ctx.textAlign = 'left';
      ctx.fillStyle = Theme.get('--surface-3'); ctx.fillRect(w - 14, 0, 10, h);
    }
    const sp = w * 0.45;
    for (const p of ps) {
      if (p.dead) { p.life -= dt * 2; continue; }
      const ox = p.x; p.x += sp * dt * (p.k === 'a' ? 0.6 : p.k === 'b' ? 1.1 : 1.6);
      if (mode === 'pen') {
        if (p.k === 'a' && ox < xP && p.x >= xP) { p.x = xP - 1; p.dead = true; }
        if (p.k === 'b' && ox < xA && p.x >= xA) { p.x = xA - 1; p.dead = true; }
        if (p.k === 'g' && ox < xC + 10 && p.x >= xC + 10 && Math.random() < 0.85) { p.x = xC + 10; p.dead = true; }
      } else if (p.x > w * 0.3) {
        const acc2 = p.k === 'a' ? h * 0.35 : p.k === 'b' ? -h * 1.9 : 0; // + plate is on top: beta up, alpha down
        p.vy += acc2 * dt; p.y += p.vy * dt;
        if (p.y < h * 0.12 + 6 || p.y > h * 0.88 - 6) p.dead = true;
      }
      if (p.x > w - 14) p.dead = true;
    }
    ps = ps.filter(p => p.life > 0);
    for (const p of ps) { ctx.globalAlpha = p.dead ? Math.max(0, p.life) : 1; ctx.fillStyle = COL[p.k]; ctx.beginPath(); ctx.arc(p.x, p.y, p.k === 'a' ? 4.5 : p.k === 'b' ? 2.5 : 2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (mode === 'field') { ctx.font = '12px sans-serif'; ctx.fillStyle = fg; ctx.fillText('β bends a lot toward + (tiny mass). α bends a little toward − (heavy). γ goes straight (no charge).', 8, h - 6); }
  });
}
/* ---------- nuclear equation generator (quiz) ---------- */
function decayQ() {
  const list = [['U', 238, 92, 'a'], ['Ra', 226, 88, 'a'], ['Po', 210, 84, 'a'], ['Th', 230, 90, 'a'], ['Pu', 239, 94, 'a'], ['C', 14, 6, 'b'], ['I', 131, 53, 'b'], ['Sr', 90, 38, 'b'], ['Cs', 137, 55, 'b'], ['Co', 60, 27, 'b'], ['P', 32, 15, 'b']];
  const [s, A, Z, k] = pick(list); const nA = k === 'a' ? A - 4 : A, nZ = k === 'a' ? Z - 2 : Z + 1; const P = ELEMENTS[nZ];
  const right = `${P.name.toLowerCase()}-${nA}`;
  const wrong = k === 'a' ? [`${ELEMENTS[Z + 2].name.toLowerCase()}-${A + 4}`, `${ELEMENTS[Z - 1].name.toLowerCase()}-${A}`, `${ELEMENTS[Z].name.toLowerCase()}-${A - 4}`] : [`${ELEMENTS[Z - 1].name.toLowerCase()}-${A}`, `${ELEMENTS[Z + 1].name.toLowerCase()}-${A + 1}`, `${ELEMENTS[Z].name.toLowerCase()}-${A - 1}`];
  return MC(`${ELEMENTS[Z].name}-${A} undergoes <b>${k === 'a' ? 'alpha' : 'beta'}</b> decay. What isotope is produced?`, [right, ...wrong], `${k === 'a' ? 'An alpha particle is ⁴₂He, so A drops by 4 and Z drops by 2.' : 'A beta particle is ⁰₋₁e (a neutron becomes a proton), so A stays the same and Z rises by 1.'}<div class="fbox">${ELEMENTS[Z].sym}-${A} (Z=${Z}) → ${P.sym}-${nA} (Z=${nZ}) + ${k === 'a' ? '⁴₂He' : '⁰₋₁e'}</div>Mass numbers and atomic numbers both balance on each side.`);
}
const ideas = `
<div class="idea"><h3>Early ideas</h3><ul><li><b>Democritus</b> (~400 BCE): matter is made of indivisible <i>atomos</i>. This was a philosophical idea with no experiments.</li><li><b>Aristotle</b>: matter is continuous and made of earth, air, fire, and water. His authority kept atomism ignored for centuries.</li></ul></div>
<div class="idea"><h3>Dalton’s atomic theory (1803)</h3><ol style="margin:0;padding-left:1.2rem"><li>All matter is made of tiny particles called atoms.</li><li>Atoms of the same element are identical, and atoms of different elements differ. <b>✗ Disproven: isotopes</b></li><li>Atoms cannot be created, divided, or destroyed. <b>✗ Disproven: “indivisible” (subatomic particles; nuclear reactions)</b></li><li>Atoms combine in simple whole-number ratios to form compounds.</li><li>Chemical reactions rearrange atoms.</li></ol></div>
<div class="idea"><h3>Discovering subatomic particles</h3><ul><li><b>Thomson</b> (1897): cathode ray tube. The beam bends toward +, so it is made of negative <b>electrons</b>, which are found in all atoms. → plum pudding model.</li><li><b>Millikan</b> (1909): oil drop. Electron charge = 1.602 × 10⁻¹⁹ C, which gives its mass.</li><li><b>Goldstein</b> (1886): canal rays, positive particles (later the <b>proton</b>).</li><li><b>Rutherford</b> (1911): gold foil. Most α pass through and a few bounce back → small, dense, positive <b>nucleus</b>, atom mostly empty space.</li><li><b>Chadwick</b> (1932): <b>neutron</b>, a neutral particle in the nucleus.</li></ul></div>
<div class="idea"><h3>Subatomic particles</h3><div class="tscroll"><table class="t"><tr><th>Particle</th><th>Charge</th><th>Relative mass</th><th>Actual mass (g)</th><th>Location</th></tr><tr><td>proton p⁺</td><td>+1</td><td>1 amu</td><td>1.673 × 10⁻²⁴</td><td>nucleus</td></tr><tr><td>neutron n⁰</td><td>0</td><td>1 amu</td><td>1.675 × 10⁻²⁴</td><td>nucleus</td></tr><tr><td>electron e⁻</td><td>−1</td><td>1/1840 amu</td><td>9.109 × 10⁻²⁸</td><td>outside nucleus</td></tr></table></div></div>
<div class="idea"><h3>Atomic number, mass number, isotopes</h3><ul><li><b>Z</b> (atomic number) = number of protons. It identifies the element.</li><li><b>A</b> (mass number) = protons + neutrons.</li><li>Notation: ${nuc('X', 'A', 'Z', 0)} . The charge goes at the upper right.</li><li><b>Isotopes</b>: same element (same Z), different numbers of neutrons (different A). Name them by mass number: carbon-14 = C-14 = ¹⁴C (6 p, 8 n).</li><li>Neutral atom: electrons = protons. Ion: electrons = Z − charge.</li></ul><div class="fbox">n = A − Z &nbsp;&nbsp; e⁻ = Z − charge</div></div>
<div class="idea"><h3>Atomic mass</h3><ul><li><b>amu</b> (atomic mass unit) = 1/12 the mass of one carbon-12 atom = 1.66 × 10⁻²⁴ g. Carbon-12 is the standard and is exactly 12 amu.</li><li>The periodic table mass is a <b>weighted average</b> of the naturally occurring isotopes, which is why it isn’t a whole number.</li></ul><div class="fbox">avg. mass = Σ (isotope mass × fractional abundance)</div></div>
<div class="idea"><h3>Nuclear radiation</h3><ul><li><b>Alpha (α)</b>: ⁴₂He nucleus, +2, heavy. Stopped by paper or skin.</li><li><b>Beta (β⁻)</b>: fast electron ⁰₋₁e, −1, almost no mass. Stopped by aluminum foil.</li><li><b>Gamma (γ)</b>: high-energy EM ray, no charge or mass. Needs thick lead or concrete.</li><li>In an electric field: α → toward −, β → toward + (bends more), γ → straight.</li></ul></div>
<div class="idea"><h3>The periodic law</h3><ul><li><b>Mendeleev</b> (1869): arranged elements by increasing <b>atomic mass</b>, grouped similar properties, and left gaps for undiscovered elements (correctly predicted Ga, Ge, Sc). Some pairs were out of order (Te/I).</li><li><b>Moseley</b> (1913): used X-rays to find each element’s nuclear charge and arranged by <b>atomic number</b>, which fixed the problems.</li><li><b>Periodic law</b>: properties of elements repeat periodically when arranged by increasing atomic number.</li></ul></div>`;
const cards = [
  ['Atom', 'The smallest particle of an element that keeps the properties of that element.'], ['Democritus', 'Greek philosopher who proposed indivisible “atomos”, without experiments.'], ['Dalton’s two disproven postulates', 'Atoms are indivisible (they have subatomic particles) and all atoms of an element are identical (isotopes).'],
  ['Cathode ray tube', 'Thomson’s experiment. The beam bent toward the + plate, revealing negative electrons.'], ['Plum pudding model', 'Thomson’s model: electrons scattered in a sphere of positive charge.'], ['Oil drop experiment', 'Millikan measured the electron’s charge (1.602 × 10⁻¹⁹ C), which gave its mass.'],
  ['Canal rays', 'Goldstein’s positive rays traveling opposite to cathode rays: evidence for protons.'], ['Gold foil experiment', 'Rutherford: most α particles passed through and a few bounced back → tiny dense positive nucleus.'], ['Nucleus', 'Tiny, dense, positive center of the atom containing protons and neutrons.'],
  ['Neutron', 'Neutral particle in the nucleus, about 1 amu. Discovered by Chadwick (1932).'], ['Proton', 'Positive (+1) particle in the nucleus, about 1 amu (1.673 × 10⁻²⁴ g).'], ['Electron', 'Negative (−1) particle outside the nucleus, 9.109 × 10⁻²⁸ g (≈1/1840 amu).'],
  ['Atomic number (Z)', 'Number of protons. It defines the element.'], ['Mass number (A)', 'Protons + neutrons.'], ['Isotopes', 'Atoms of the same element with different numbers of neutrons.'], ['Ion', 'An atom with a net charge because electrons ≠ protons. Cation +, anion −.'],
  ['Atomic mass unit (amu)', '1/12 the mass of a carbon-12 atom (≈ 1.66 × 10⁻²⁴ g).'], ['Average atomic mass', 'Weighted average of the masses of an element’s naturally occurring isotopes.'],
  ['Alpha particle', '⁴₂He nucleus: 2p + 2n, charge +2. Stopped by paper.'], ['Beta particle', 'High-speed electron ⁰₋₁e, charge −1. Stopped by aluminum.'], ['Gamma ray', 'High-energy electromagnetic radiation, no mass or charge. Needs lead or concrete.'],
  ['Mendeleev', 'Arranged elements by atomic mass, left gaps, and predicted undiscovered elements.'], ['Moseley', 'Arranged elements by atomic number (nuclear charge), the basis of the modern table.'], ['Periodic law', 'Properties of elements repeat periodically when arranged by atomic number.']
];
const quiz = [
  S('Which two of Dalton’s postulates were later shown to be incorrect?', ['Atoms are indivisible; all atoms of an element are identical', 'Atoms combine in whole-number ratios; reactions rearrange atoms', 'Matter is made of atoms; atoms combine in ratios', 'Reactions rearrange atoms; atoms are indivisible'], 'Subatomic particles show atoms can be divided, and isotopes show atoms of the same element can have different masses.'),
  S('Thomson’s cathode ray beam bent toward the positive plate. This showed the beam was…', ['negatively charged particles', 'positively charged particles', 'neutral particles', 'light waves'], 'Opposite charges attract, so a beam pulled toward + must be negative. These particles are electrons.'),
  S('In the gold foil experiment, what did the few large-angle deflections show?', ['A small, dense, positive nucleus', 'Electrons orbit in energy levels', 'Positive charge is spread evenly', 'Neutrons exist'], 'Only a concentrated positive charge could repel a fast α particle that strongly.'),
  S('Most alpha particles passed straight through the foil. This shows the atom is…', ['mostly empty space', 'a solid sphere', 'negatively charged', 'made of neutrons'], 'Nothing was in their way: the nucleus is tiny compared with the atom.'),
  S('Who discovered the neutron?', ['Chadwick', 'Rutherford', 'Thomson', 'Millikan'], 'Chadwick, 1932, by bombarding beryllium with α particles.'),
  S('Which particle has the smallest mass?', ['Electron', 'Proton', 'Neutron', 'Alpha particle'], 'Electron = 9.109 × 10⁻²⁸ g, about 1/1840 of a proton.'),
  S('Isotopes of an element differ in their number of…', ['neutrons', 'protons', 'electrons only', 'energy levels'], 'Same element means same Z (protons). Different isotopes means different A, so a different number of neutrons.'),
  S('Which radiation is stopped by a sheet of paper?', ['Alpha', 'Beta', 'Gamma', 'All three'], 'α particles are large and +2, so they lose energy quickly.'),
  S('Which radiation is NOT deflected by an electric field?', ['Gamma', 'Alpha', 'Beta', 'Both alpha and beta'], 'γ rays have no charge.'),
  S('The amu is defined as…', ['1/12 the mass of a carbon-12 atom', 'the mass of one proton', 'the mass of a hydrogen atom', '1/16 the mass of an oxygen atom'], 'Carbon-12 is the standard: exactly 12 amu.'),
  S('Moseley arranged the periodic table by…', ['atomic number', 'atomic mass', 'number of neutrons', 'density'], 'His X-ray work measured nuclear charge (Z). Mendeleev used atomic mass.'),
  S('Why is chlorine’s atomic mass 35.45 instead of a whole number?', ['It is a weighted average of Cl-35 and Cl-37', 'Electrons add mass', 'Scientists measure it inaccurately', 'Chlorine atoms lose neutrons'], 'About 76% Cl-35 and 24% Cl-37 average to 35.45 amu.'),
  S('Which scientist’s experiment measured the charge of the electron?', ['Millikan', 'Thomson', 'Goldstein', 'Dalton'], 'The oil drop experiment (1909).'),
  notationQ, notationQ, notationQ, avgQ, avgQ, decayQ, decayQ
];
UNITS.push({ id: U, num: 2, sym: 'At', name: 'Atomic Theory & Nuclear Chemistry', blurb: 'Models of the atom, subatomic particles, isotopes, average mass, radiation.', ideas, cards, quiz,
  tools: [
    { id: 'timeline', name: 'Atomic model timeline', desc: 'Scientist, experiment, model, change', render: toolTimeline },
    { id: 'goldfoil', name: 'Gold foil simulation', desc: 'Plum pudding vs. reality', render: toolGoldFoil },
    { id: 'crt', name: 'Cathode ray tube', desc: 'Toggle the field, watch the beam bend', render: toolCRT },
    { id: 'atom', name: 'Atom builder', desc: 'p, n, e → notation, isotope, charge', render: toolAtom },
    { id: 'notation', name: 'Notation drill', desc: 'Find the missing p / n / e / Z / A', render: toolNotation },
    { id: 'avgmass', name: 'Average atomic mass', desc: 'Calculator and random problems', render: toolAvgMass },
    { id: 'radiation', name: 'Radiation simulator', desc: 'α, β, γ vs. shields and plates', render: toolRadiation }
  ] });
})();

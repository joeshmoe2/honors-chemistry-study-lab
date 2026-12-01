/* ======================= UNIT 1 — MATTER AND CHANGE ======================= */
(() => {
const U = 'u1';
const CLASSIFY = [
  { text: 'Air', bin: 'hom', why: 'Air is a uniform blend of N₂, O₂, Ar, CO₂… you cannot see separate parts.' },
  { text: 'Sugar water', bin: 'hom', why: 'Sugar dissolves evenly. A solution is a homogeneous mixture.' },
  { text: 'Iron (Fe)', bin: 'el', why: 'Only one kind of atom, and it is listed on the periodic table.' },
  { text: 'Sulfur + iron filings', bin: 'het', why: 'You can see yellow sulfur and gray iron, and a magnet pulls the iron out.' },
  { text: 'Sodium chloride (NaCl)', bin: 'cmp', why: 'Na and Cl chemically combined in a fixed 1:1 ratio.' },
  { text: 'Brass', bin: 'hom', why: 'Brass is an alloy (Cu + Zn), a solid solution with the same composition throughout.' },
  { text: 'Vinegar', bin: 'hom', why: 'Vinegar is acetic acid dissolved in water: a solution.' },
  { text: 'Helium (He)', bin: 'el', why: 'A single kind of atom.' },
  { text: 'Ethanol (C₂H₅OH)', bin: 'cmp', why: 'One substance with a fixed formula made of C, H and O.' },
  { text: 'Motor oil', bin: 'hom', why: 'Clean motor oil is a uniform blend of many hydrocarbons plus additives. It is a mixture, but it looks the same throughout.' }
];
const CLASSIFY_EXTRA = [
  { text: 'Salad dressing', bin: 'het', why: 'Oil and vinegar layers and herb bits are visible.' },
  { text: 'Granite', bin: 'het', why: 'You can see separate mineral grains.' },
  { text: 'Water (H₂O)', bin: 'cmp', why: 'Hydrogen and oxygen chemically combined, always 2:1.' },
  { text: 'Carbon dioxide (CO₂)', bin: 'cmp', why: 'Fixed formula, made of two elements.' },
  { text: 'Gold (Au)', bin: 'el', why: 'One kind of atom.' },
  { text: 'Concrete', bin: 'het', why: 'Gravel, sand and cement are visibly different parts.' },
  { text: 'Oxygen gas (O₂)', bin: 'el', why: 'Diatomic molecules, but only one kind of atom, so it is still an element.' },
  { text: 'Sand in water', bin: 'het', why: 'The sand settles out and is visible.' },
  { text: 'Brewed tea (strained)', bin: 'hom', why: 'Dissolved compounds spread evenly in water.' },
  { text: 'Chocolate-chip cookie', bin: 'het', why: 'Chips are visibly different from the dough.' },
  { text: 'Sucrose (table sugar)', bin: 'cmp', why: 'C₁₂H₂₂O₁₁, one substance with a fixed formula.' },
  { text: 'Steel', bin: 'hom', why: 'An alloy of iron and carbon (a solid solution).' },
  { text: 'Milk', bin: 'het', why: 'Milk is a colloid: fat droplets are spread out but not dissolved. It scatters light (Tyndall effect), so it counts as heterogeneous.' },
  { text: 'Copper (Cu)', bin: 'el', why: 'One kind of atom.' },
  { text: 'Italian dressing', bin: 'het', why: 'Separates into layers.' },
  { text: 'Salt water', bin: 'hom', why: 'NaCl dissolves evenly.' }
];
const CLASS_BINS = [{ id: 'el', label: 'Element' }, { id: 'cmp', label: 'Compound' }, { id: 'hom', label: 'Homogeneous mixture' }, { id: 'het', label: 'Heterogeneous mixture' }];

const PC = [
  ['Rusting nail', 'C', 'Iron reacts with oxygen to form iron oxide, a new substance (color change).'],
  ['Burning gasoline', 'C', 'Combustion makes CO₂ and H₂O and releases heat and light.'],
  ['Cutting paper', 'P', 'Smaller pieces, still paper.'],
  ['Dissolving NaOH in water', 'P', 'Dissolving is physical: Na⁺ and OH⁻ ions spread out but are not changed. It does get warm, but a temperature change alone does not prove a new substance formed.'],
  ['Acid + base (neutralization)', 'C', 'H⁺ and OH⁻ react to make water and a salt, releasing heat.'],
  ['Melting ice', 'P', 'Still H₂O, just a different state.'],
  ['Baking a cake', 'C', 'Baking soda releases CO₂ gas and proteins change permanently.'],
  ['Boiling water', 'P', 'The bubbles are water vapor, not a new gas. Still H₂O.'],
  ['Silver tarnishing', 'C', 'Silver reacts with sulfur compounds to form black Ag₂S.'],
  ['Crushing a can', 'P', 'Shape changes, still aluminum.'],
  ['Fireworks exploding', 'C', 'Light, heat, gas and smoke come from new substances forming.'],
  ['Dissolving sugar in tea', 'P', 'Sugar molecules spread out. Evaporate the water and the sugar comes back.'],
  ['Milk souring', 'C', 'Bacteria convert lactose to lactic acid, giving a new odor and taste.'],
  ['Freezing juice', 'P', 'Change of state only.'],
  ['Digesting food', 'C', 'Enzymes break molecules into different, smaller molecules.'],
  ['Breaking glass', 'P', 'Still glass, just smaller pieces.'],
  ['Antacid tablet fizzing in water', 'C', 'A reaction produces CO₂ gas (bubbles without heating).'],
  ['Bending a copper wire', 'P', 'Shape change only.'],
  ['Frying an egg', 'C', 'Proteins change permanently. You cannot un-cook it.'],
  ['Dry ice subliming', 'P', 'Solid CO₂ becomes gaseous CO₂, the same substance.'],
  ['Baking soda + vinegar', 'C', 'Bubbles of CO₂ gas form and the mixture gets colder.'],
  ['Leaves changing color in fall', 'C', 'Chlorophyll breaks down chemically, revealing other pigments.'],
  ['Shredding cheese', 'P', 'Smaller pieces of the same cheese.'],
  ['Copper statue turning green', 'C', 'Copper reacts with air and water to form green copper carbonates (patina).']
];
const PC_HINT = '<b>Evidence of a chemical change</b> (a new substance forms): ① unexpected color change, ② gas produced <i>without</i> boiling (bubbles, fizzing, odor), ③ a precipitate (solid) forms from two liquids, ④ energy released or absorbed as heat or light, ⑤ hard to reverse. <b>Physical changes</b> (state changes, cutting, dissolving, bending) keep the same substance.';

const EE = [
  ['Melting ice', 'endo', 'Energy must be absorbed to overcome attractions in the solid.'],
  ['Freezing water', 'exo', 'Particles lock into place and release energy.'],
  ['Boiling / vaporization', 'endo', 'Particles absorb energy to escape the liquid.'],
  ['Condensation of steam', 'exo', 'Gas particles release energy as attractions form.'],
  ['Sublimation of dry ice', 'endo', 'Solid → gas needs energy input.'],
  ['Frost forming (deposition)', 'exo', 'Gas → solid releases energy.'],
  ['Burning wood', 'exo', 'Combustion releases heat and light.'],
  ['Photosynthesis', 'endo', 'Plants absorb light energy to make glucose.'],
  ['Instant cold pack (NH₄NO₃ dissolving)', 'endo', 'The pack feels cold because it absorbs heat from your hand.'],
  ['Hand warmer (iron oxidizing)', 'exo', 'Rusting iron releases heat.'],
  ['Cellular respiration', 'exo', 'Glucose + O₂ release energy your cells use.'],
  ['Baking soda + vinegar', 'endo', 'The mixture gets colder: it absorbs heat from the surroundings.'],
  ['Sweat evaporating', 'endo', 'Evaporation absorbs heat from your skin, cooling you.'],
  ['Electrolysis of water', 'endo', 'Electrical energy must be supplied to split H₂O.'],
  ['Neutralization (HCl + NaOH)', 'exo', 'The solution warms up.'],
  ['Cooking an egg', 'endo', 'The egg must keep absorbing heat to change.'],
  ['A match burning', 'exo', 'Heat and light are released.'],
  ['Water vapor forming dew', 'exo', 'Condensation releases energy.']
];
const SEP = [
  ['Sand mixed with water', 'Filtration', 'Sand particles are too big to pass through filter paper; water passes through.'],
  ['Salt dissolved in water: you want to keep the salt', 'Evaporation', 'Heat drives off the water and leaves the solid salt behind.'],
  ['Salt water: you want to collect pure drinking water', 'Simple distillation', 'Boil the water, then condense the vapor in a separate flask. The salt stays behind.'],
  ['Ethanol (bp 78 °C) mixed with water (bp 100 °C)', 'Fractional distillation', 'Two liquids with different boiling points: a fractionating column separates them.'],
  ['Crude oil into gasoline, kerosene, diesel…', 'Fractional distillation', 'Components boil off at different temperatures up the column.'],
  ['The colored dyes in black marker ink', 'Chromatography', 'Dyes travel different distances up the paper because they differ in attraction to the paper and solvent.'],
  ['Pigments in spinach leaves', 'Chromatography', 'Pigments separate by how strongly they stick to the paper vs. dissolve in the solvent.'],
  ['Oil floating on water', 'Decanting', 'Immiscible liquids form layers, so carefully pour off the top layer (or use a separatory funnel).'],
  ['Heavy sand settled at the bottom of a bucket of water', 'Decanting', 'The solid has settled, so pour the liquid off the top.'],
  ['Large, pure copper(II) sulfate crystals from a hot saturated solution', 'Crystallization', 'Cooling a saturated solution slowly lets pure crystals form and grow.'],
  ['Iron filings mixed with sulfur powder', 'Magnet', 'Iron is magnetic and sulfur is not: a physical property difference.'],
  ['Salt mixed with sand (both solids)', 'Dissolve, filter, then evaporate', 'Salt dissolves and sand does not. Filter out the sand, then evaporate the water to recover the salt.'],
  ['Water (H₂O) into hydrogen and oxygen', 'Chemical decomposition (electrolysis)', 'Water is a compound, so no physical method can separate it. Only a chemical change (electrolysis) breaks it into its elements.'],
  ['Muddy water: you want clear water', 'Filtration', 'Filter paper traps the suspended soil particles.'],
  ['Mercury(II) oxide into mercury and oxygen', 'Chemical decomposition (electrolysis)', 'HgO is a compound. Heating it decomposes it chemically. Physical methods cannot separate a compound.']
];
const METHODS = ['Filtration', 'Evaporation', 'Simple distillation', 'Fractional distillation', 'Chromatography', 'Decanting', 'Crystallization', 'Magnet', 'Dissolve, filter, then evaporate', 'Chemical decomposition (electrolysis)'];
const SYMBOLS = [['Hydrogen', 'H'], ['Helium', 'He'], ['Lithium', 'Li'], ['Beryllium', 'Be'], ['Boron', 'B'], ['Carbon', 'C'], ['Nitrogen', 'N'], ['Oxygen', 'O'], ['Fluorine', 'F'], ['Neon', 'Ne'], ['Sodium', 'Na'], ['Magnesium', 'Mg'], ['Aluminum', 'Al'], ['Silicon', 'Si'], ['Phosphorus', 'P'], ['Sulfur', 'S'], ['Chlorine', 'Cl'], ['Argon', 'Ar'], ['Potassium', 'K'], ['Calcium', 'Ca'], ['Iron', 'Fe'], ['Copper', 'Cu'], ['Zinc', 'Zn'], ['Silver', 'Ag'], ['Gold', 'Au'], ['Mercury', 'Hg'], ['Lead', 'Pb'], ['Tin', 'Sn'], ['Iodine', 'I'], ['Bromine', 'Br'], ['Nickel', 'Ni'], ['Chromium', 'Cr'], ['Manganese', 'Mn'], ['Cobalt', 'Co'], ['Barium', 'Ba'], ['Strontium', 'Sr'], ['Radium', 'Ra'], ['Uranium', 'U'], ['Platinum', 'Pt'], ['Tungsten', 'W'], ['Titanium', 'Ti'], ['Krypton', 'Kr'], ['Xenon', 'Xe'], ['Radon', 'Rn'], ['Antimony', 'Sb']];

/* ---------- particle diagrams ---------- */
const PCOL = ['#e4572e', '#3a86ff', '#f2c14e', '#2a9d8f', '#9b5de5'];
function particleQ() {
  const cols = sample(PCOL, 3);
  const mono = c => [[c, 0, 0, 9]], di = c => [[c, -8, 0, 9], [c, 8, 0, 9]];
  const ab = (a, b) => [[a, -8, 0, 9], [b, 8, 0, 9]];
  const ab2 = (a, b) => [[a, 0, -3, 10], [b, -12, 7, 7], [b, 12, 7, 7]];
  const kinds = [
    { k: 'Element', make: () => Array(ri(8, 11)).fill(0).map(() => mono(cols[0])), why: 'Every particle is identical and contains only <b>one kind of atom</b> → element (pure substance).' },
    { k: 'Element', make: () => Array(ri(6, 8)).fill(0).map(() => di(cols[0])), why: 'Identical particles made of <b>one kind of atom</b>. Diatomic molecules (like O₂, N₂, Cl₂) are still an element.' },
    { k: 'Compound', make: () => { const f = pick([ab, ab2]); return Array(ri(6, 8)).fill(0).map(() => f(cols[0], cols[1])); }, why: 'Every particle is the <b>same</b> and each contains <b>two different atoms bonded together</b> → compound (pure substance).' },
    { k: 'Mixture of elements', make: () => [...Array(ri(4, 5)).fill(0).map(() => mono(cols[0])), ...Array(ri(3, 4)).fill(0).map(() => pick([mono, di])(cols[1]))], why: 'Two <b>different kinds</b> of particles (so it is a mixture) and each kind contains only one type of atom (elements).' },
    { k: 'Mixture of element + compound', make: () => [...Array(ri(3, 4)).fill(0).map(() => pick([mono, di])(cols[2])), ...Array(ri(3, 4)).fill(0).map(() => ab(cols[0], cols[1]))], why: 'Some particles have one kind of atom (element) and others have two kinds bonded (compound). Different particles mixed together → mixture.' },
    { k: 'Mixture of compounds', make: () => [...Array(ri(3, 4)).fill(0).map(() => ab(cols[0], cols[1])), ...Array(ri(3, 4)).fill(0).map(() => ab2(cols[2], cols[0]))], why: 'Two <b>different</b> kinds of molecules, each made of more than one kind of atom → mixture of compounds.' }
  ];
  const K = pick(kinds); const parts = shuffle(K.make());
  const placed = []; let svg = '';
  parts.forEach(p => {
    let x, y, t = 0; do { x = rnd(28, 192); y = rnd(28, 192); t++; } while (t < 300 && placed.some(q => Math.hypot(q[0] - x, q[1] - y) < 40));
    placed.push([x, y]); const a = rnd(0, 360);
    svg += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})">${p.map(([c, dx, dy, r]) => `<circle cx="${dx}" cy="${dy}" r="${r}" fill="${c}" stroke="#1d2433" stroke-width="1.5"/>`).join('')}</g>`;
  });
  const box = `<svg class="dia" viewBox="0 0 220 220" style="max-width:240px" role="img" aria-label="particle diagram"><rect x="2" y="2" width="216" height="216" rx="8" fill="var(--surface-2)" stroke="var(--fg)" stroke-width="2"/>${svg}</svg>`;
  const choices = ['Element', 'Compound', 'Mixture of elements', 'Mixture of element + compound', 'Mixture of compounds'];
  return { type: 'mc', q: `<p>Each circle is an atom, and each color is a different element. Classify the matter in the box.</p>${box}`, choices, answer: choices.indexOf(K.k), explain: K.why + (K.k.startsWith('Mixture') ? ' A mixture is <i>not</i> a pure substance.' : ' This is a <b>pure substance</b>.') };
}
function sepQ() {
  const [mix, ans, why] = pick(SEP);
  const opts = [ans, ...sample(METHODS.filter(m => m !== ans), 3)];
  return MC(`What is the best way to separate: <b>${mix}</b>?`, opts, why);
}
function massQ() {
  const t = pick([
    () => { const a = rf(rnd(10, 60), 1), b = rf(rnd(5, 40), 1); return { q: `In a closed container, <b>${a} g</b> of reactant A reacts completely with <b>${b} g</b> of reactant B to form a single product C. What mass of C forms?`, ans: a + b, steps: `Law of Conservation of Mass: mass of reactants = mass of products.<div class="fbox">m(C) = m(A) + m(B) = ${a} g + ${b} g = ${rf(a + b, 1)} g</div>` }; },
    () => { const caco3 = rf(rnd(20, 80), 1), cao = rf(caco3 * 0.5603, 1); return { q: `Heating <b>${caco3} g</b> of calcium carbonate produces <b>${cao} g</b> of calcium oxide and carbon dioxide gas: CaCO₃ → CaO + CO₂. What mass of CO₂ escaped?`, ans: caco3 - cao, steps: `Mass of reactant = total mass of products.<div class="fbox">m(CO₂) = m(CaCO₃) − m(CaO) = ${caco3} g − ${cao} g = ${rf(caco3 - cao, 1)} g</div>` }; },
    () => { const mg = rf(rnd(5, 30), 2), mgo = rf(mg * 1.6583, 2); return { q: `<b>${mg} g</b> of magnesium burns in oxygen to form <b>${mgo} g</b> of magnesium oxide (2Mg + O₂ → 2MgO). What mass of oxygen reacted?`, ans: mgo - mg, steps: `Mass is conserved, so the extra mass in the product came from oxygen.<div class="fbox">m(O₂) = m(MgO) − m(Mg) = ${mgo} g − ${mg} g = ${rf(mgo - mg, 2)} g</div>` }; },
    () => { const w = rf(rnd(150, 300), 1), s = rf(rnd(2, 8), 2), end = rf(w + s - rnd(0.8, 2.5), 2); return { q: `An open beaker of vinegar plus a baking soda tablet has a total mass of <b>${rf(w + s, 2)} g</b>. After fizzing stops, the mass is <b>${end} g</b>. What mass of CO₂ gas left the beaker?`, ans: w + s - end, steps: `The mass did not disappear: CO₂ gas escaped the open container. Mass lost = mass of gas.<div class="fbox">m(CO₂) = ${rf(w + s, 2)} g − ${end} g = ${rf(w + s - end, 2)} g</div>` }; }
  ])();
  return { type: 'num', q: t.q, answer: t.ans, unit: 'g', explain: t.steps, show: `${rf(t.ans, 2)} g` };
}

/* ---------- tools ---------- */
function toolClassify(box) {
  const t = tool(box, 'Element, compound, or mixture?', 'Sort each sample. A pure substance has a fixed composition (element or compound). A mixture is a physical blend that can be separated physically.');
  let first = true;
  Sorter(t, { bins: CLASS_BINS, uid: U, newRound: true, items: () => { if (first) { first = false; return CLASSIFY.slice(); } return sample([...CLASSIFY, ...CLASSIFY_EXTRA], 10); }, hint: '<b>Ask in order:</b> Is it on the periodic table? → element. Does it have one chemical formula (fixed ratio)? → compound. Otherwise it is a mixture: if it looks the same throughout (solutions, alloys, air) it is homogeneous, and if you can see different parts (or it scatters light like milk) it is heterogeneous.' });
}
function toolParticles(box) {
  const t = tool(box, 'Particle-diagram classifier', 'Look at the particles. Same particles throughout → pure substance. More than one kind → mixture. Then check what each particle is made of.');
  t.appendChild(el(`<div class="legend small"><span><i style="background:#e4572e"></i>atom of element X</span><span><i style="background:#3a86ff"></i>atom of element Y</span><span>Touching circles are bonded into one molecule.</span></div>`));
  Drill(t, particleQ, U);
}
function toolPhysChem(box) {
  const t = tool(box, 'Physical vs. chemical change', 'Did a new substance form? Use the evidence of chemical change.');
  Sorter(t, { bins: [{ id: 'P', label: 'Physical change' }, { id: 'C', label: 'Chemical change' }], uid: U, newRound: true, hint: PC_HINT, items: () => sample(PC, 10).map(([text, bin, why]) => ({ text, bin, why })) });
}
function toolSep(box) {
  const t = tool(box, 'Separation-method matcher', 'Physical methods separate mixtures by using differences in physical properties (particle size, boiling point, solubility, magnetism). A compound can only be broken down by a chemical change.');
  t.appendChild(el(`<div class="tscroll" style="margin-bottom:12px"><table class="t small"><tr><th>Method</th><th>Property it uses</th></tr><tr><td>Filtration</td><td>particle size (insoluble solid vs. liquid)</td></tr><tr><td>Decanting</td><td>density (solid settled, or immiscible layers)</td></tr><tr><td>Evaporation</td><td>keeps the dissolved solid and loses the liquid</td></tr><tr><td>Simple distillation</td><td>boiling point, and collects the liquid</td></tr><tr><td>Fractional distillation</td><td>small differences in boiling point between liquids</td></tr><tr><td>Chromatography</td><td>attraction to paper vs. solvent</td></tr><tr><td>Crystallization</td><td>solubility changes with temperature</td></tr></table></div>`));
  Drill(t, sepQ, U);
}
function toolEndoExo(box) {
  const t = tool(box, 'Endothermic or exothermic?', '<b>Endothermic</b> = system absorbs energy (surroundings feel colder). <b>Exothermic</b> = system releases energy (surroundings feel warmer). Phase changes going “up” (solid → liquid → gas) are endothermic.');
  Sorter(t, { bins: [{ id: 'endo', label: 'Endothermic (absorbs)' }, { id: 'exo', label: 'Exothermic (releases)' }], uid: U, newRound: true, items: () => sample(EE, 10).map(([text, bin, why]) => ({ text, bin, why })) });
}
function toolSymbols(box) {
  const t = tool(box, 'Element symbols: flashcards and timed match', 'Learn the common elements, then race the clock. A wrong match adds 2 seconds.');
  const mode = el(`<div class="seg" style="margin-bottom:14px"><button class="btn on" type="button" data-m="game">Timed match game</button><button class="btn" type="button" data-m="cards">Flashcards</button></div>`);
  const area = el('<div></div>'); t.append(mode, area);
  let stopT = null;
  function game() {
    area.innerHTML = ''; stopT && stopT();
    const best = Store.get('symBest', null);
    const g = el(`<div class="stack"><div class="row" style="justify-content:space-between"><div><span class="big" data-t>0.0</span> <span class="muted">s</span></div><span class="muted small" data-b>${best ? `Best: ${best.toFixed(1)} s` : 'No best time yet'}</span></div>
      <div class="row small muted"><label class="row">Pairs ${selectHTML('symN', [6, 8, 10], 6)}</label><button class="btn sm" type="button" data-new>New round</button></div>
      <div class="mgrid"></div><p class="small muted">Tap a name, then its symbol. The timer starts on your first tap.</p></div>`);
    area.appendChild(g);
    const grid = $('.mgrid', g);
    let N = 6, start = 0, pen = 0, sel = null, left = 0, running = false, raf = 0;
    function deal() {
      N = +$('#symN', g).value; const pairs = sample(SYMBOLS, N); left = N; start = 0; pen = 0; running = false; sel = null; $('[data-t]', g).textContent = '0.0';
      const names = shuffle(pairs), syms = shuffle(pairs); grid.innerHTML = '';
      for (let i = 0; i < N; i++) {
        grid.appendChild(el(`<button class="mtile" type="button" data-side="n" data-k="${names[i][1]}">${names[i][0]}</button>`));
        grid.appendChild(el(`<button class="mtile" type="button" data-side="s" data-k="${syms[i][1]}" style="font-family:var(--f-display);font-size:1.2rem">${syms[i][1]}</button>`));
      }
    }
    function tick() { if (!running) return; $('[data-t]', g).textContent = ((performance.now() - start) / 1000 + pen).toFixed(1); raf = requestAnimationFrame(tick); }
    stopT = () => { running = false; cancelAnimationFrame(raf); }; Live.add(stopT);
    grid.onclick = e => {
      const b = e.target.closest('.mtile'); if (!b || b.classList.contains('done')) return;
      if (!running && left) { running = true; start = performance.now(); tick(); }
      if (!sel || sel.dataset.side === b.dataset.side) { $$('.mtile.sel', grid).forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
      const ok = sel.dataset.k === b.dataset.k; Progress.rec(U, ok);
      if (ok) { sel.classList.add('done'); b.classList.add('done'); left--; sel = null;
        if (!left) { running = false; cancelAnimationFrame(raf); const tm = (performance.now() - start) / 1000 + pen; $('[data-t]', g).textContent = tm.toFixed(1);
          const key = 'symBest'; const prev = Store.get(key, null); if (N === 6 && (!prev || tm < prev)) { Store.set(key, tm); $('[data-b]', g).textContent = `New best (6 pairs): ${tm.toFixed(1)} s`; } toast(`Done in ${tm.toFixed(1)} s`); }
      } else { pen += 2; [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 320); }); sel = null; }
    };
    $('[data-new]', g).onclick = deal; $('#symN', g).onchange = deal; deal();
  }
  function cards() { area.innerHTML = ''; stopT && stopT(); Flashcards(area, SYMBOLS.map(([n, s]) => [n, `<span style="font-family:var(--f-display);font-size:2.4rem;font-weight:700">${s}</span>`]), U, 'Symbols'); }
  mode.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('[data-m]', mode).forEach(x => x.classList.toggle('on', x === b)); b.dataset.m === 'game' ? game() : cards(); };
  game();
}
function toolCER(box) {
  const t = tool(box, 'Claim–Evidence–Reasoning builder', 'Anchoring phenomenon: <b>“Why does this rock change colors?”</b> Use what you observed in class. Your draft saves on this device.');
  const saved = Store.get('cer', { claim: '', evidence: '', reasoning: '', obs: [] });
  const OBS = ['The color changed when the rock was heated.', 'The color changed when water was added.', 'The color changed back when it dried or cooled.', 'The color did NOT change back.', 'Bubbles, smoke, or an odor appeared.', 'The mass changed after the color change.', 'A new coating or solid formed on the surface.'];
  const f = el(`<div class="stack">
   <div class="card small"><b>Steps:</b> 1 Claim → 2 Evidence → 3 Reasoning → 4 Revise. A strong CER answers the question, uses specific observations, and explains them with a science idea (particles, new substance, physical vs. chemical change).</div>
   <label class="fld" for="cerClaim">1 · CLAIM: one sentence that answers the question
     <textarea id="cerClaim" placeholder="The rock changes color because…"></textarea></label>
   <div class="fld">2 · EVIDENCE: which observations did you make? (tap to add)<div class="row" data-obs>${OBS.map((o, i) => `<button class="btn sm" type="button" data-o="${i}" aria-pressed="false">${o}</button>`).join('')}</div></div>
   <label class="fld" for="cerEv">Write your evidence (specific, observable, measurable if possible)
     <textarea id="cerEv" placeholder="When we… we observed…"></textarea></label>
   <label class="fld" for="cerRe">3 · REASONING: connect the evidence to the claim with a science principle
     <textarea id="cerRe" placeholder="This evidence shows… because…"></textarea></label>
   <div class="row"><button class="btn primary" type="button" data-rev>4 · Revise: check my CER</button><button class="btn ghost" type="button" data-clear>Clear draft</button></div>
   <div data-fb></div></div>`);
  t.appendChild(f);
  const C = $('#cerClaim', f), E = $('#cerEv', f), R = $('#cerRe', f);
  C.value = saved.claim; E.value = saved.evidence; R.value = saved.reasoning;
  const obs = new Set(saved.obs || []);
  $$('[data-o]', f).forEach(b => { const on = obs.has(+b.dataset.o); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const save = () => Store.set('cer', { claim: C.value, evidence: E.value, reasoning: R.value, obs: [...obs] });
  [C, E, R].forEach(x => x.addEventListener('input', save));
  $('[data-obs]', f).onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; const i = +b.dataset.o;
    if (obs.has(i)) obs.delete(i); else { obs.add(i); E.value = (E.value ? E.value.trim() + ' ' : '') + OBS[i]; }
    b.classList.toggle('on', obs.has(i)); b.setAttribute('aria-pressed', obs.has(i)); save(); };
  $('[data-clear]', f).onclick = () => { C.value = E.value = R.value = ''; obs.clear(); $$('[data-o]', f).forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); save(); $('[data-fb]', f).innerHTML = ''; };
  $('[data-rev]', f).onclick = () => {
    const c = C.value.toLowerCase(), e = E.value.toLowerCase(), r = R.value.toLowerCase();
    const words = s => s.split(/\s+/).filter(Boolean).length;
    const checks = [
      ['Claim answers the question in a complete sentence', words(c) >= 6 && /colou?r/.test(c), 'Restate the question: “The rock changes color because…”'],
      ['Claim names the type of change (physical or chemical)', /physical|chemical/.test(c), 'Decide: is a new substance forming (chemical) or is the same substance changing appearance (physical)?'],
      ['Evidence includes at least two observations', (E.value.match(/[.!?](\s|$)/g) || []).length >= 2 || obs.size >= 2, 'Add a second observation, such as what happened when the condition was reversed.'],
      ['Evidence is specific (conditions, numbers, or what you saw)', /\d|heat|water|wet|dry|cool|mass|gram|bubble|odor|smell|reverse|back|temperature/.test(e), 'Say exactly what you did and saw (e.g., “after 2 minutes in the flame it turned from blue to white”).'],
      ['Reasoning uses a linking phrase', /because|since|this shows|this means|therefore|so /.test(r), 'Use “This shows… because…” to tie evidence to claim.'],
      ['Reasoning uses a science idea', /particle|atom|molecule|new substance|composition|bond|reversib|chemical change|physical change|water of hydration|react/.test(r), 'Name the science idea: a chemical change forms a new substance with a different composition, while a physical change keeps the same particles.'],
      ['Reasoning refers back to the evidence', words(r) >= 15, 'Explain how each piece of evidence supports the claim. Reasoning is usually the longest part.']
    ];
    const score = checks.filter(x => x[1]).length;
    Progress.rec(U, score >= 6);
    const para = `${C.value.trim()} ${E.value.trim()} ${R.value.trim()}`.trim();
    $('[data-fb]', f).innerHTML = `<div class="card stack"><h3>Revision feedback: ${score}/${checks.length} criteria met</h3>
      <ul class="why">${checks.map(([lab, ok, tip]) => `<li>${ok ? '✓' : '✗'} <b>${lab}</b>${ok ? '' : ` — ${tip}`}</li>`).join('')}</ul>
      <div class="callout small"><b>Questions to push your thinking:</b><ul class="why"><li>If the change reversed, could the substance still be the same? What does that suggest?</li><li>Would the mass change if something new formed or something (like water or a gas) left the rock?</li><li>What would you see at the particle level in each case?</li><li>What extra test could prove whether a new substance formed?</li></ul></div>
      <div><b>Your CER paragraph</b><p class="card" style="background:var(--surface)" id="cerOut">${esc(para) || '<span class=muted>Write your claim, evidence and reasoning above.</span>'}</p><button class="btn sm" type="button" data-copy>Copy paragraph</button></div></div>`;
    $('[data-copy]', f).onclick = () => { const done = () => toast('Copied'); try { navigator.clipboard.writeText(para).then(done, () => { selectText($('#cerOut', f)); toast('Selected. Press Ctrl/Cmd+C to copy.'); }); } catch (err) { selectText($('#cerOut', f)); } };
  };
}
function selectText(n) { try { const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } }

/* ---------- key ideas ---------- */
const ideas = `
<div class="idea"><h3>States of matter</h3><div class="tscroll"><table class="t"><tr><th></th><th>Solid</th><th>Liquid</th><th>Gas</th></tr>
<tr><td>Particles</td><td>packed, fixed positions, vibrate</td><td>close but slide past each other</td><td>far apart, random fast motion</td></tr>
<tr><td>Shape / volume</td><td>definite / definite</td><td>takes container's shape / definite</td><td>fills container / indefinite</td></tr>
<tr><td>Kinetic energy</td><td>lowest</td><td>medium</td><td>highest</td></tr>
<tr><td>Intermolecular forces</td><td>strongest hold</td><td>partly overcome</td><td>essentially overcome</td></tr></table></div></div>
<div class="idea"><h3>Properties and changes</h3><ul>
<li><b>Physical property</b>: observed without changing identity (color, density, melting point, conductivity, solubility).</li>
<li><b>Chemical property</b>: ability to react (flammability, reactivity with acid, tendency to rust).</li>
<li><b>Physical change</b>: same substance (state change, dissolving, cutting).</li>
<li><b>Chemical change</b>: new substance. Evidence: color change, gas (not boiling), precipitate, heat or light, odor.</li>
<li><b>Intensive</b> properties don't depend on amount (density, bp). <b>Extensive</b> properties do (mass, volume).</li></ul></div>
<div class="idea"><h3>Classifying matter</h3><ul>
<li><b>Pure substance</b>: fixed composition. <b>Element</b> = one kind of atom. <b>Compound</b> = two or more elements chemically combined in a fixed ratio (H₂O, NaCl).</li>
<li><b>Mixture</b>: physical blend, variable composition.<ul><li><b>Homogeneous (solution)</b>: uniform throughout (salt water, air, brass).</li><li><b>Heterogeneous</b>: visibly different parts (granite, sand + water).</li><li><b>Colloid</b>: medium-size particles that stay dispersed and scatter light (Tyndall effect): milk, fog, gelatin.</li></ul></li></ul></div>
<div class="idea"><h3>Separating mixtures vs. decomposing compounds</h3><ul>
<li>Filtration (solid from liquid), decanting (pour off the top layer), evaporation (keep the dissolved solid), simple distillation (collect the liquid), fractional distillation (liquids with close boiling points), chromatography (dyes or pigments), crystallization (pure crystals from a saturated solution).</li>
<li>These use <i>physical</i> differences. A <b>compound</b> can only be separated into elements by a <b>chemical change</b> (electrolysis of water, heating HgO).</li></ul></div>
<div class="idea"><h3>Conservation laws</h3><ul>
<li><b>Law of Conservation of Mass</b>: in a chemical or physical change, mass is neither created nor destroyed. Total mass of reactants = total mass of products. (Open containers “lose” mass when gas escapes.)</li>
<li><b>Law of Conservation of Energy</b>: energy changes form (chemical → heat, light) but the total is constant.</li></ul>
<div class="fbox">m(reactants) = m(products)</div></div>
<div class="idea"><h3>Endothermic vs. exothermic</h3><ul>
<li><b>Endothermic</b>: system absorbs energy, so the surroundings get colder (melting, boiling, sublimation, photosynthesis, cold packs).</li>
<li><b>Exothermic</b>: system releases energy, so the surroundings get warmer (freezing, condensing, deposition, combustion, hand warmers).</li></ul></div>`;

const cards = [
  ['Matter', 'Anything that has mass and takes up space (volume).'], ['Kinetic energy', 'Energy of motion. Higher temperature means faster particles.'], ['Intermolecular forces', 'Attractions between particles. Strongest effect in solids, weakest in gases.'],
  ['Physical property', 'A characteristic observed without changing the substance (color, density, boiling point).'], ['Chemical property', 'A substance’s ability to undergo a chemical change (flammability, reactivity).'],
  ['Physical change', 'A change in form or state. No new substance forms.'], ['Chemical change', 'A change that produces one or more new substances (a chemical reaction).'],
  ['Intensive property', 'Does not depend on the amount of sample (density, melting point).'], ['Extensive property', 'Depends on the amount of sample (mass, volume).'],
  ['Pure substance', 'Matter with a fixed, uniform composition: an element or a compound.'], ['Element', 'A pure substance made of only one kind of atom.'], ['Compound', 'Two or more elements chemically combined in a fixed ratio.'],
  ['Mixture', 'Two or more substances physically combined, with variable composition.'], ['Homogeneous mixture (solution)', 'A mixture that is uniform throughout (salt water, air, brass).'], ['Heterogeneous mixture', 'A mixture with visibly different parts (granite, salad).'],
  ['Colloid', 'A mixture with medium-sized dispersed particles that do not settle and scatter light (Tyndall effect).'], ['Alloy', 'A homogeneous mixture of metals (brass = Cu + Zn).'],
  ['Filtration', 'Separates an insoluble solid from a liquid using filter paper.'], ['Decanting', 'Pouring off a liquid layer, leaving a settled solid or a denser liquid behind.'],
  ['Distillation', 'Separates by boiling point: vaporize, then condense the vapor.'], ['Fractional distillation', 'Distillation with a column to separate liquids with close boiling points.'],
  ['Chromatography', 'Separates components by how strongly they are attracted to a stationary phase (paper) vs. a mobile phase (solvent).'], ['Crystallization', 'Forming pure solid crystals from a saturated solution.'], ['Evaporation', 'Removing a liquid by vaporizing it, leaving the dissolved solid behind.'],
  ['Law of Conservation of Mass', 'Mass is neither created nor destroyed in chemical or physical changes.'], ['Law of Conservation of Energy', 'Energy cannot be created or destroyed, only transformed.'],
  ['Endothermic', 'A process that absorbs energy from the surroundings.'], ['Exothermic', 'A process that releases energy to the surroundings.'], ['Precipitate', 'An insoluble solid that forms when two solutions react.']
];
const quiz = [
  S('Which is a <b>chemical</b> property?', ['Flammability', 'Density', 'Boiling point', 'Color'], 'A chemical property describes how a substance reacts. Flammability can only be observed by burning it. The rest are physical properties.'),
  S('Which is an <b>intensive</b> property?', ['Density', 'Mass', 'Volume', 'Length'], 'Density = m/V is the same for any sample size, so it is intensive. Mass, volume, and length depend on the amount.'),
  S('Brass is best classified as a(n)…', ['Homogeneous mixture', 'Compound', 'Element', 'Heterogeneous mixture'], 'Brass is an alloy of copper and zinc. Its composition can vary, but it is uniform throughout, which makes it a solution.'),
  S('Which change is <b>physical</b>?', ['Dissolving sugar in water', 'Burning a candle wick', 'Rusting iron', 'Baking bread'], 'Dissolving does not create a new substance. Evaporating the water gives the sugar back.'),
  S('Which observation is the best evidence that a <b>chemical change</b> occurred?', ['Mixing two clear solutions forms a yellow solid', 'Water boils and bubbles form', 'Ice melts into a puddle', 'Salt dissolves in water'], 'A precipitate forming from two solutions shows a new substance. The bubbles in boiling water are just water vapor (physical).'),
  S('In which state do particles have the <b>most</b> kinetic energy and the <b>weakest</b> attractions holding them?', ['Gas', 'Liquid', 'Solid', 'All states are equal'], 'Gas particles move fastest and are far apart. Intermolecular forces have essentially been overcome.'),
  S('Which method best separates a mixture of two liquids with boiling points of 65 °C and 82 °C?', ['Fractional distillation', 'Filtration', 'Decanting', 'Chromatography'], 'Close boiling points require a fractionating column.'),
  S('Which can be separated <b>only by a chemical change</b>?', ['Water (H₂O)', 'Salt water', 'Sand and iron filings', 'Air'], 'Water is a compound. Breaking it into H₂ and O₂ requires a chemical change (electrolysis). The others are mixtures.'),
  S('Milk scatters a flashlight beam (Tyndall effect). Milk is a…', ['Colloid', 'True solution', 'Element', 'Compound'], 'Colloid particles are large enough to scatter light but small enough not to settle.'),
  S('An ice pack feels cold when activated. The process is…', ['Endothermic: it absorbs heat from your skin', 'Exothermic: it releases cold', 'Exothermic: it absorbs heat', 'Neither'], 'Cold is not a thing that can be released. The pack absorbs heat from your hand, so it is endothermic.'),
  S('Which phase change is <b>exothermic</b>?', ['Condensation', 'Melting', 'Vaporization', 'Sublimation'], 'Gas → liquid releases energy as attractions form.'),
  S('Which is a <b>pure substance</b>?', ['Carbon dioxide', 'Air', 'Sea water', 'Granite'], 'CO₂ has a fixed composition. The others are mixtures.'),
  S('A sealed flask with steel wool weighs 152.40 g. The steel wool rusts. Afterwards the sealed flask weighs…', ['152.40 g', 'more than 152.40 g', 'less than 152.40 g', 'It depends on how much rust forms'], 'In a closed system no matter enters or leaves, so the total mass is conserved even though the iron combined with oxygen.'),
  S('Which statement about compounds and mixtures is TRUE?', ['A compound has a fixed composition; a mixture’s composition can vary.', 'Both can be separated by filtration.', 'Mixtures always look heterogeneous.', 'Compounds keep the properties of their elements.'], 'NaCl is always 1:1, while salt water can be any concentration. Compounds have new properties (Na is a reactive metal and Cl₂ a toxic gas, but NaCl is table salt).'),
  massQ, massQ, particleQ, particleQ, sepQ,
  () => { const it = pick([...CLASSIFY, ...CLASSIFY_EXTRA]); const lab = { el: 'Element', cmp: 'Compound', hom: 'Homogeneous mixture', het: 'Heterogeneous mixture' }; return { type: 'mc', q: `Classify: <b>${it.text}</b>`, choices: Object.values(lab), answer: Object.keys(lab).indexOf(it.bin), explain: it.why, noShuffle: true }; },
  () => { const [n, b, w] = pick(PC); return { type: 'mc', q: `<b>${n}</b> is a…`, choices: ['Physical change', 'Chemical change'], answer: b === 'P' ? 0 : 1, explain: w, noShuffle: true }; },
  () => { const [n, b, w] = pick(EE); return { type: 'mc', q: `<b>${n}</b> is…`, choices: ['Endothermic', 'Exothermic'], answer: b === 'endo' ? 0 : 1, explain: w, noShuffle: true }; }
];

UNITS.push({ id: U, num: 1, sym: 'Mc', name: 'Matter and Change', blurb: 'States, properties, classifying matter, separations, conservation, endo/exo.', ideas, cards,
  quiz: quiz,
  tools: [
    { id: 'classify', name: 'Classify matter', desc: 'Drag-and-sort 10 samples', render: toolClassify },
    { id: 'particles', name: 'Particle diagrams', desc: 'Identify boxes of atoms and molecules', render: toolParticles },
    { id: 'physchem', name: 'Physical vs. chemical', desc: 'Sort changes, with evidence hints', render: toolPhysChem },
    { id: 'separate', name: 'Separation matcher', desc: 'Pick the best method and see why', render: toolSep },
    { id: 'endoexo', name: 'Endo vs. exo sorter', desc: 'Phase changes and reactions', render: toolEndoExo },
    { id: 'symbols', name: 'Element symbols', desc: 'Flashcards and a timed match', render: toolSymbols },
    { id: 'cer', name: 'CER builder', desc: '“Why does this rock change colors?”', render: toolCER }
  ] });
})();

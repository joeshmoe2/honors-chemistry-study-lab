/* ======================= UNIT 7 — NOMENCLATURE ======================= */
(() => {
const U = 'u7';
/* ---------- ion data (class list) ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const ion = (f, q, name, poly = false, extra = {}) => Object.assign({ f, q, name, poly }, extra);
const FIXED = [ion('Li', 1, 'lithium'), ion('Na', 1, 'sodium'), ion('K', 1, 'potassium'), ion('Rb', 1, 'rubidium'), ion('Cs', 1, 'cesium'), ion('Ag', 1, 'silver'),
  ion('Mg', 2, 'magnesium'), ion('Ca', 2, 'calcium'), ion('Sr', 2, 'strontium'), ion('Ba', 2, 'barium'), ion('Zn', 2, 'zinc'), ion('Cd', 2, 'cadmium'), ion('Al', 3, 'aluminum')];
const NH4 = ion('NH4', 1, 'ammonium', true);
const HION = ion('H', 1, 'hydrogen');
const MULTI = { Fe: ['iron', [2, 3]], Cu: ['copper', [1, 2]], Sn: ['tin', [2, 4]], Pb: ['lead', [2, 4]], Co: ['cobalt', [2, 3]], Cr: ['chromium', [2, 3]], Mn: ['manganese', [2, 3]], Ni: ['nickel', [2, 3]], Hg: ['mercury', [1, 2]], Au: ['gold', [1, 3]] };
const TRAD = { Cu1: 'cuprous', Cu2: 'cupric', Co2: 'cobaltous', Co3: 'cobaltic', Cr2: 'chromous', Cr3: 'chromic', Fe2: 'ferrous', Fe3: 'ferric', Mn2: 'manganous', Mn3: 'manganic', Pb2: 'plumbous', Pb4: 'plumbic', Sn2: 'stannous', Sn4: 'stannic', Hg1: 'mercurous', Hg2: 'mercuric' };
function multiIon(sym, q) {
  const [nm] = MULTI[sym];
  if (sym === 'Hg' && q === 1) return ion('Hg2', 2, 'mercury(I)', false, { metal: 'Hg', mq: 1, atoms: 2, trad: 'mercurous', base: nm });
  return ion(sym, q, `${nm}(${ROMAN[q]})`, false, { metal: sym, mq: q, atoms: 1, trad: TRAD[sym + q] || null, base: nm });
}
const MULTI_IONS = Object.keys(MULTI).flatMap(s => MULTI[s][1].map(q => multiIon(s, q)));
const MONO_AN = [ion('F', -1, 'fluoride'), ion('Cl', -1, 'chloride'), ion('Br', -1, 'bromide'), ion('I', -1, 'iodide'), ion('H', -1, 'hydride'), ion('O', -2, 'oxide'), ion('S', -2, 'sulfide'), ion('Se', -2, 'selenide'), ion('N', -3, 'nitride'), ion('P', -3, 'phosphide'), ion('C', -4, 'carbide')];
const POLY_AN = [
  ion('C2H3O2', -1, 'acetate', true, { alt: 'CH3COO' }), ion('HCO3', -1, 'bicarbonate', true, { aka: 'hydrogen carbonate' }), ion('BrO3', -1, 'bromate', true), ion('ClO3', -1, 'chlorate', true),
  ion('CNO', -1, 'cyanate', true), ion('CN', -1, 'cyanide', true), ion('H2PO4', -1, 'dihydrogen phosphate', true), ion('FO3', -1, 'fluorate', true), ion('HSO4', -1, 'hydrogen sulfate', true),
  ion('OH', -1, 'hydroxide', true), ion('IO3', -1, 'iodate', true), ion('NO3', -1, 'nitrate', true), ion('NO2', -1, 'nitrite', true), ion('MnO4', -1, 'permanganate', true),
  ion('ClO', -1, 'hypochlorite', true), ion('ClO2', -1, 'chlorite', true), ion('ClO4', -1, 'perchlorate', true),
  ion('CO3', -2, 'carbonate', true), ion('CrO4', -2, 'chromate', true), ion('Cr2O7', -2, 'dichromate', true), ion('HPO4', -2, 'hydrogen phosphate', true), ion('MnO4', -2, 'manganate', true),
  ion('C2O4', -2, 'oxalate', true), ion('O2', -2, 'peroxide', true, { paren: false }), ion('SO4', -2, 'sulfate', true), ion('SO3', -2, 'sulfite', true), ion('C4H4O6', -2, 'tartrate', true),
  ion('AsO4', -3, 'arsenate', true), ion('BO3', -3, 'borate', true), ion('PO4', -3, 'phosphate', true)
];
const ALL_CAT = [...FIXED, ...MULTI_IONS, NH4];
const METAL_SYMS = new Set([...FIXED.map(c => c.f), ...Object.keys(MULTI)]);
/* a cation–anion pairing is allowed unless it would need parentheses around peroxide or Hg₂ */
const pairOK = (c, a) => !(a.f === 'O2' && c.q > 2) && !(c.f === 'Hg2' && a.q < -2);
const ionHTML = x => `${chem(x.f)}<sup>${chargeStr(x.q)}</sup>`;
const signed = q => (q > 0 ? '+' : '−') + Math.abs(q);
/* criss-cross: charges swap to subscripts, then reduce */
function build(c, a) {
  const qc = c.q, qa = -a.q, g = gcd(qc, qa); const nc = qa / g, na = qc / g;
  const part = (x, n) => n === 1 ? x.f : (x.poly && x.paren !== false ? `(${x.f})${n}` : x.f + n);
  return { f: part(c, nc) + part(a, na), nc, na, rawC: qa, rawA: qc, reduced: g > 1 };
}
const cname = (c, trad) => trad ? c.trad : c.name;
const aname = a => a.name;
function crossHTML(c, a, B) {
  const parens = (c.poly && B.nc > 1) || (a.poly && a.paren !== false && B.na > 1);
  return `<div class="fbox">${ionHTML(c)} + ${ionHTML(a)}<br>criss-cross the charge numbers: ${chem(c.f)} × ${B.rawC}, ${chem(a.f)} × ${B.rawA}${B.reduced ? `<br>reduce ${B.rawC} : ${B.rawA} → ${B.nc} : ${B.na}` : ''}<br>check: ${B.nc}(${signed(c.q)}) + ${B.na}(${signed(a.q)}) = 0 → <b>${chem(B.f)}</b></div>${parens ? 'Parentheses go around the polyatomic ion because there is more than one of it.' : ''}${a.f === 'C' ? ' <span class="small muted">(Class convention: carbide = C⁴⁻. Fun fact: real calcium carbide is CaC₂, which contains the C₂²⁻ ion.)</span>' : ''}`;
}
/* ---------- answer normalization ---------- */
function normName(s) {
  return String(s).toLowerCase().replace(/[–—]/g, '-').replace(/\s*\(\s*/g, '(').replace(/\s*\)\s*/g, ') ').replace(/\s+/g, ' ').trim()
    .replace(/hydrogen carbonate/g, 'bicarbonate').replace(/hydriodic/g, 'hydroiodic');
}
function normF(s) {
  s = String(s).replace(/[₀-₉]/g, d => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/[\s_·]/g, '').replace(/CH3COOH/g, 'HC2H3O2').replace(/CH3COO/g, 'C2H3O2');
  return s.replace(/\(([^()]+)\)(?!\d)/g, '$1');
}
function diagnoseName(a, t) {
  if (t.includes('(') && !a.includes('(')) return 'This metal can have more than one charge, so the name needs a Roman numeral, like iron(III).';
  if (a.includes('(') && !t.includes('(')) return 'This metal has only one possible charge, so leave out the Roman numeral.';
  if (/ide\b/.test(t) && /(ate|ite)\b/.test(a) && !/acid/.test(t)) return '-ide is for a one-element anion (like phosphide, P³⁻). -ate and -ite are polyatomic ions.';
  if (/(ate|ite)\b/.test(t) && /ide\b/.test(a) && !/acid/.test(t)) return 'This anion is polyatomic, so use its polyatomic name (-ate or -ite), not -ide.';
  if (/acid/.test(t) && !/acid/.test(a)) return 'Acid names end with the word “acid”.';
  if (/^mono/.test(a)) return 'Never put “mono” on the first element.';
  if (/(a|o)oxide/.test(a)) return 'Drop the vowel before “oxide”: pentoxide, not pentaoxide.';
  return '';
}
function nameCheck(answer, alts = []) {
  return v => { const a = normName(v); if ([answer, ...alts].some(x => normName(x) === a)) return { ok: true }; return { ok: false, msg: diagnoseName(a, normName(answer)) }; };
}
function formulaCheck(answer, alts = []) {
  return v => {
    const a = normF(v), all = [answer, ...alts].map(normF);
    if (all.includes(a)) return { ok: true };
    if (all.some(x => x.toLowerCase() === a.toLowerCase())) return { ok: false, msg: 'Check capitalization: each symbol is one capital letter plus an optional lowercase letter (Co is cobalt; CO is carbon monoxide).' };
    if (all.some(x => x.replace(/[()]/g, '') === a.replace(/[()]/g, ''))) return { ok: false, msg: 'Use parentheses around a polyatomic ion when there is more than one of it.' };
    return { ok: false, msg: '' };
  };
}
function parseCharge(v) { const s = String(v).replace(/\s/g, '').replace(/[−–]/g, '-'); const m = s.match(/^([+-]?)(\d+)([+-]?)$/); if (!m) return NaN; const sign = (m[1] || m[3]) === '-' ? -1 : 1; return sign * +m[2]; }
/* ---------- molecular compounds ---------- */
const PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
const NM = { C: 'carbon', N: 'nitrogen', S: 'sulfur', P: 'phosphorus', Si: 'silicon', B: 'boron', Cl: 'chlorine', I: 'iodine', Xe: 'xenon', O: 'oxygen', Br: 'bromine', Se: 'selenium', F: 'fluorine' };
const IDE = { O: 'oxide', S: 'sulfide', Cl: 'chloride', F: 'fluoride', Br: 'bromide', I: 'iodide', N: 'nitride', P: 'phosphide', Se: 'selenide', C: 'carbide', B: 'boride', Si: 'silicide', Xe: 'xenide' };
const prefixed = (n, word) => { let p = PRE[n]; if (word[0] === 'o' && /[ao]$/.test(p)) p = p.slice(0, -1); return p + word; };
const molName = (e1, n1, e2, n2) => `${n1 > 1 ? PRE[n1] : ''}${NM[e1]} ${prefixed(n2, IDE[e2])}`;
const molFormula = (e1, n1, e2, n2) => `${e1}${n1 > 1 ? n1 : ''}${e2}${n2 > 1 ? n2 : ''}`;
const MOLS = [['C', 1, 'O', 1], ['C', 1, 'O', 2], ['N', 2, 'O', 1], ['N', 1, 'O', 1], ['N', 1, 'O', 2], ['N', 2, 'O', 3], ['N', 2, 'O', 4], ['N', 2, 'O', 5], ['S', 1, 'O', 2], ['S', 1, 'O', 3], ['P', 2, 'O', 5], ['P', 4, 'O', 10],
  ['P', 1, 'Cl', 3], ['P', 1, 'Cl', 5], ['C', 1, 'Cl', 4], ['C', 1, 'S', 2], ['S', 1, 'F', 6], ['S', 2, 'F', 6], ['N', 1, 'F', 3], ['N', 1, 'Cl', 3], ['Si', 1, 'O', 2], ['Si', 1, 'Cl', 4], ['Si', 1, 'F', 4], ['B', 1, 'F', 3], ['B', 1, 'Cl', 3],
  ['Cl', 1, 'F', 3], ['I', 1, 'F', 5], ['I', 1, 'F', 7], ['Xe', 1, 'F', 4], ['Xe', 1, 'F', 6], ['O', 1, 'F', 2], ['Cl', 2, 'O', 7], ['Cl', 2, 'O', 1], ['S', 1, 'Cl', 2], ['S', 2, 'Cl', 2], ['P', 4, 'S', 3], ['Se', 1, 'O', 2],
  ['C', 1, 'Br', 4], ['Br', 1, 'F', 5], ['I', 1, 'Cl', 1], ['P', 1, 'Br', 3], ['N', 2, 'F', 4]].map(([a, n, b, m]) => ({ e1: a, n1: n, e2: b, n2: m, f: molFormula(a, n, b, m), name: molName(a, n, b, m) }));
function molExplain(m) {
  const p1 = m.n1 > 1 ? `${PRE[m.n1]} (${m.n1})` : 'no prefix (never “mono” on the first element)';
  const raw = PRE[m.n2] + IDE[m.e2]; const p2 = prefixed(m.n2, IDE[m.e2]);
  return `Two nonmetals → molecular compound → Greek prefixes.<div class="fbox">${NM[m.e1]}: ${p1}<br>${NM[m.e2]} → ${IDE[m.e2]}, ×${m.n2} → ${PRE[m.n2]}${raw !== p2 ? ` (drop the vowel before “oxide”: ${p2})` : ''}<br>→ <b>${m.name}</b> = ${chem(m.f)}</div>`;
}
/* ---------- acids ---------- */
const ACIDS = [['chloride', 'Cl', -1, 'hydrochloric acid', 'ide'], ['fluoride', 'F', -1, 'hydrofluoric acid', 'ide'], ['bromide', 'Br', -1, 'hydrobromic acid', 'ide'], ['iodide', 'I', -1, 'hydroiodic acid', 'ide'], ['sulfide', 'S', -2, 'hydrosulfuric acid', 'ide'], ['cyanide', 'CN', -1, 'hydrocyanic acid', 'ide'],
  ['sulfate', 'SO4', -2, 'sulfuric acid', 'ate'], ['nitrate', 'NO3', -1, 'nitric acid', 'ate'], ['phosphate', 'PO4', -3, 'phosphoric acid', 'ate'], ['acetate', 'C2H3O2', -1, 'acetic acid', 'ate'], ['carbonate', 'CO3', -2, 'carbonic acid', 'ate'], ['chlorate', 'ClO3', -1, 'chloric acid', 'ate'], ['perchlorate', 'ClO4', -1, 'perchloric acid', 'ate'],
  ['bromate', 'BrO3', -1, 'bromic acid', 'ate'], ['iodate', 'IO3', -1, 'iodic acid', 'ate'], ['chromate', 'CrO4', -2, 'chromic acid', 'ate'], ['oxalate', 'C2O4', -2, 'oxalic acid', 'ate'], ['borate', 'BO3', -3, 'boric acid', 'ate'], ['arsenate', 'AsO4', -3, 'arsenic acid', 'ate'], ['permanganate', 'MnO4', -1, 'permanganic acid', 'ate'],
  ['sulfite', 'SO3', -2, 'sulfurous acid', 'ite'], ['nitrite', 'NO2', -1, 'nitrous acid', 'ite'], ['phosphite', 'PO3', -3, 'phosphorous acid', 'ite'], ['chlorite', 'ClO2', -1, 'chlorous acid', 'ite'], ['hypochlorite', 'ClO', -1, 'hypochlorous acid', 'ite']]
  .map(([an, af, q, name, type]) => ({ an, af, q, name, type, f: `H${-q > 1 ? -q : ''}${af}` }));
const ACID_RULE = { ide: '-ide anion → <b>hydro___ic acid</b>', ate: '-ate anion → <b>___ic acid</b> (“I ate something icky”)', ite: '-ite anion → <b>___ous acid</b> (“a bite of something delicious”)' };
function acidExplain(A) {
  const stemNote = A.an === 'sulfate' || A.an === 'sulfite' ? ' (sulfur acids keep “-ur-”: sulfuric, sulfurous)' : A.an === 'phosphate' || A.an === 'phosphite' ? ' (phosphorus acids keep “-or-”: phosphoric, phosphorous)' : '';
  return `Starts with H → acid. Anion: ${A.an} (${ionHTML({ f: A.af, q: A.q })}).<div class="fbox">${ACID_RULE[A.type]}${stemNote}<br>H atoms = |anion charge| = ${-A.q} → <b>${chem(A.f)}</b> = <b>${A.name}</b></div>${A.an === 'phosphite' ? '<span class="small muted">Phosphite (PO₃³⁻) isn’t on the class ion list; it’s included here because phosphorous acid is.</span>' : ''}`;
}
/* ---------- random compound generators ---------- */
function randIonic(kind) {
  for (let t = 0; t < 200; t++) {
    let c, a;
    if (kind === 'binary') { c = pick(FIXED); a = pick(MONO_AN); }
    else if (kind === 'poly') { if (Math.random() < 0.3) { c = NH4; a = pick([...MONO_AN.filter(x => !['H', 'C', 'N'].includes(x.f)), ...POLY_AN]); } else { c = pick(FIXED); a = pick(POLY_AN); } }
    else { c = pick(MULTI_IONS); a = pick([...MONO_AN.filter(x => x.f !== 'H'), ...POLY_AN.filter(x => !['O2', 'MnO4'].includes(x.f))]); }
    if (pairOK(c, a)) return { c, a, B: build(c, a) };
  }
}
function ionicQ(kind, dir) {
  const { c, a, B } = randIonic(kind); const trad = kind === 'multi' && c.trad && Math.random() < 0.4;
  const name = `${cname(c, trad)} ${aname(a)}`; const alts = a.aka ? [`${cname(c, trad)} ${a.aka}`] : [];
  dir = dir || pick(['name', 'formula']);
  const rn = kind === 'multi' ? `<br>${c.base[0].toUpperCase() + c.base.slice(1)} has more than one charge. Here: ${B.na} × (${signed(a.q)}) = ${signed(B.na * a.q)} total negative, ÷ ${B.nc * (c.atoms || 1)} ${c.base} atom${B.nc * (c.atoms || 1) > 1 ? 's' : ''} = ${signed(c.mq)} → <b>${c.name}</b>${c.trad ? ` (traditional: <b>${c.trad}</b>, ${TRAD_NOTE})` : ' (no traditional -ous/-ic name on the class list)'}.` : '';
  const how = `Cation first, then anion.${kind === 'binary' ? ' Single-element anion → -ide.' : ''}${rn}`;
  if (dir === 'name') return { type: 'text', q: `Name <b>${chem(B.f)}</b>${trad ? ' using the <b>traditional -ous/-ic</b> name' : ''}.`, check: nameCheck(name, alts), answerText: name, explain: `${how}${crossHTML(c, a, B)}<b>${name}</b>`, placeholder: 'type the name' };
  return { type: 'text', q: `Write the formula for <b>${name}</b>.`, check: formulaCheck(B.f), answerText: B.f.replace(/\d/g, d => subNum(d)), explain: `${how}${crossHTML(c, a, B)}`, placeholder: 'e.g. Ca(NO3)2' };
}
const TRAD_NOTE = 'lower charge = -ous, higher = -ic';
function molQ(dir) {
  const m = pick(MOLS); dir = dir || pick(['name', 'formula']);
  if (Math.random() < 0.08) { const w = pick([['H2O', 'water'], ['NH3', 'ammonia']]); return { type: 'text', q: `What is the common name of <b>${chem(w[0])}</b>?`, check: nameCheck(w[1]), answerText: w[1], explain: `${chem(w[0])} is always called <b>${w[1]}</b>, not by its prefix name.` }; }
  if (dir === 'name') return { type: 'text', q: `Name the molecular compound <b>${chem(m.f)}</b>.`, check: nameCheck(m.name), answerText: m.name, explain: molExplain(m) };
  return { type: 'text', q: `Write the formula for <b>${m.name}</b>.`, check: formulaCheck(m.f), answerText: m.f, explain: molExplain(m) };
}
function acidQ(dir) {
  const A = pick(ACIDS.filter(x => x.an !== 'phosphite' || Math.random() < 0.3)); dir = dir || pick(['name', 'formula']);
  if (dir === 'name') return { type: 'text', q: `Name the acid <b>${chem(A.f)}</b>.`, check: nameCheck(A.name, A.an === 'iodide' ? ['hydriodic acid'] : []), answerText: A.name, explain: acidExplain(A) };
  return { type: 'text', q: `Write the formula for <b>${A.name}</b>.`, check: formulaCheck(A.f), answerText: A.f, explain: acidExplain(A) };
}
const GEN = {
  binary: () => ionicQ('binary'), poly: () => ionicQ('poly'), multi: () => ionicQ('multi'), molecular: () => molQ(), acids: () => acidQ(),
  gauntlet: () => pick([() => ionicQ('binary'), () => ionicQ('poly'), () => ionicQ('multi'), () => molQ(), () => acidQ()])()
};
/* ---------- 1. decision tree ---------- */
function elementCount(f) { return new Set(normF(f).match(/[A-Z][a-z]?/g)).size; }
function randCompound() {
  const r = Math.random();
  if (r < 0.2) { const A = pick(ACIDS.filter(x => x.an !== 'phosphite')); return { f: A.f, name: A.name, cat: 'acid', acid: A }; }
  if (r < 0.45) { const m = pick(MOLS.filter(x => x.e1 !== 'O')); return { f: m.f, name: m.name, cat: 'molecular', mol: m }; }
  const kind = pick(['binary', 'poly', 'poly', 'multi', 'multi']); const { c, a, B } = randIonic(kind);
  return { f: B.f, name: `${c.name} ${a.name}`, cat: 'ionic', c, a, B };
}
function toolTree(box) {
  const t = tool(box, '“Which kind of compound?” decision tree', 'Work through the class flowchart one question at a time. A wrong click gets a hint, and the name appears at the end.');
  const area = el('<div class="stack"></div>'); const ctl = el('<div class="row"><button class="btn primary" type="button">New formula</button><span class="score" data-s></span></div>'); t.append(ctl, area);
  let a = 0, c = 0;
  function start() {
    const X = randCompound(); let errors = 0; area.innerHTML = `<div class="card center"><div class="small muted">Formula</div><div class="big" style="font-size:2.2rem">${chem(X.f)}</div></div>`;
    const first = normF(X.f).match(/[A-Z][a-z]?/)[0]; const startsH = first === 'H', startsMetal = METAL_SYMS.has(first), n3 = elementCount(X.f) >= 3;
    const steps = [];
    steps.push({ q: 'Does the formula start with H?', opts: ['Yes', 'No'], ans: startsH ? 0 : 1, hint: `The first symbol is ${first}.`, then: startsH ? '→ It’s an <b>acid</b>.' : '' });
    if (X.cat === 'acid') steps.push({ q: 'What kind of anion is in it?', opts: ['-ide (no oxygen)', '-ate', '-ite'], ans: ['ide', 'ate', 'ite'].indexOf(X.acid.type), hint: `Without the H’s, the anion is ${chem(X.acid.af)}: ${X.acid.an}.`, then: ACID_RULE[X.acid.type] });
    else {
      steps.push({ q: 'Does it start with a metal?', opts: ['Yes', 'No'], ans: startsMetal ? 0 : 1, hint: `${first} is ${startsMetal ? 'a metal' : 'a nonmetal'}.`, then: startsMetal ? '→ It’s <b>ionic</b>: name the cation, then the anion.' : '' });
      if (startsMetal) {
        steps.push({ q: 'Are there 3 or more elements (a polyatomic ion)?', opts: ['Yes', 'No'], ans: n3 ? 0 : 1, hint: `Count the different symbols: ${[...new Set(normF(X.f).match(/[A-Z][a-z]?/g))].join(', ')}.`, then: n3 ? `→ Contains the polyatomic ion <b>${X.a.name}</b>.` : '→ Binary ionic: the anion ends in <b>-ide</b>.' });
        steps.push({ q: 'Can this metal have more than one charge?', opts: ['Yes', 'No'], ans: X.c.metal ? 0 : 1, hint: 'Multi-charge metals on our list: Fe, Cu, Sn, Pb, Co, Cr, Mn, Ni, Hg, Au. Groups 1–2, Al, Zn, Ag and Cd have one charge.', then: X.c.metal ? '→ Add a <b>Roman numeral</b>: work backward from the anion’s charge.' : '→ No Roman numeral.' });
      } else {
        steps.push({ q: 'Are there 3 or more elements?', opts: ['Yes', 'No'], ans: n3 ? 0 : 1, hint: `Count the different symbols: ${[...new Set(normF(X.f).match(/[A-Z][a-z]?/g))].join(', ')}.`, then: n3 ? '→ It contains a <b>polyatomic ion</b> (here, ammonium NH₄⁺): ionic, name the ions.' : '→ Two nonmetals: <b>covalent (molecular)</b>, so use Greek prefixes.' });
      }
    }
    let k = 0;
    function show() {
      if (k >= steps.length) return finish();
      const s = steps[k]; const node = el(`<div class="card dt-node"><b>${k + 1}. ${s.q}</b><div class="row" style="margin-top:8px">${s.opts.map((o, i) => `<button class="btn" type="button" data-i="${i}">${o}</button>`).join('')}</div><p class="small" data-h></p></div>`);
      if (k) area.appendChild(el('<div class="dt-arrow" aria-hidden="true">↓</div>'));
      area.appendChild(node);
      node.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || node.dataset.done) return;
        if (+b.dataset.i === s.ans) { node.dataset.done = 1; b.classList.add('on'); $$('button', node).forEach(x => x.disabled = true); $('[data-h]', node).innerHTML = s.then || '✓'; k++; show(); }
        else { errors++; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 320); $('[data-h]', node).innerHTML = `<span style="color:var(--bad)">Not quite. ${s.hint}</span>`; } };
    }
    function finish() {
      a++; if (!errors) c++; Progress.rec(U, !errors); $('[data-s]', ctl).textContent = `${c} of ${a} with no wrong turns`;
      let how = '';
      if (X.cat === 'acid') how = acidExplain(X.acid);
      else if (X.cat === 'molecular') how = molExplain(X.mol);
      else how = crossHTML(X.c, X.a, X.B) + (X.c.metal ? `<p>Roman numeral: ${X.B.na} × (${signed(X.a.q)}) ÷ ${X.B.nc * X.c.atoms} = ${signed(X.c.mq)}.${X.c.trad ? ` Traditional name: <b>${X.c.trad} ${X.a.name}</b>.` : ''}</p>` : '');
      area.appendChild(el('<div class="dt-arrow" aria-hidden="true">↓</div>'));
      area.appendChild(el(`<div class="qfb ok dt-node"><div class="fbhead">Name: ${X.name}</div><div class="explain">${how}</div></div>`));
    }
    show();
  }
  $('button', ctl).onclick = start; start();
}
/* ---------- 2. polyatomic ion trainer ---------- */
const POLY_ALL = [NH4, ...POLY_AN];
const polyDef = x => `<span style="font-family:var(--f-display);font-size:2rem;font-weight:700">${ionHTML(x)}</span><br><span class="small">charge ${signed(x.q)}${x.alt ? ` · also written ${chem(x.alt)}⁻` : ''}${x.aka ? ` · also called ${x.aka}` : ''}</span>`;
function MatchGame(area, pairs, uid, key, n = 6) {
  const g = el(`<div class="stack"><div class="row" style="justify-content:space-between"><div><span class="big" data-t>0.0</span> <span class="muted">s</span></div><span class="muted small" data-b></span></div><div class="mgrid"></div><button class="btn sm" type="button" data-new>New round</button></div>`);
  area.appendChild(g); const grid = $('.mgrid', g);
  let start = 0, pen = 0, sel = null, left = 0, running = false, raf = 0;
  const best = () => { const v = Store.get(key, null); $('[data-b]', g).textContent = v ? `Best: ${v.toFixed(1)} s` : 'No best time yet'; };
  function deal() {
    const ps = sample(pairs, Math.min(n, pairs.length)); left = ps.length; start = 0; pen = 0; running = false; sel = null; $('[data-t]', g).textContent = '0.0';
    const L = shuffle(ps), R = shuffle(ps); grid.innerHTML = '';
    for (let i = 0; i < ps.length; i++) { grid.appendChild(el(`<button class="mtile" type="button" data-side="l" data-k="${i}">${L[i][0]}</button>`)); grid.appendChild(el(`<button class="mtile" type="button" data-side="r" data-k="${i}">${R[i][1]}</button>`)); }
    $$('.mtile', grid).forEach(b => { const arr = b.dataset.side === 'l' ? L : R; b.dataset.k = ps.indexOf(arr[+b.dataset.k]); }); best();
  }
  function tick() { if (!running) return; $('[data-t]', g).textContent = ((performance.now() - start) / 1000 + pen).toFixed(1); raf = requestAnimationFrame(tick); }
  Live.add(() => { running = false; cancelAnimationFrame(raf); });
  grid.onclick = e => {
    const b = e.target.closest('.mtile'); if (!b || b.classList.contains('done')) return;
    if (!running && left) { running = true; start = performance.now(); tick(); }
    if (!sel || sel.dataset.side === b.dataset.side) { $$('.mtile.sel', grid).forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
    const ok = sel.dataset.k === b.dataset.k; Progress.rec(uid, ok);
    if (ok) { sel.classList.add('done'); b.classList.add('done'); left--; sel = null;
      if (!left) { running = false; cancelAnimationFrame(raf); const tm = (performance.now() - start) / 1000 + pen; $('[data-t]', g).textContent = tm.toFixed(1); const prev = Store.get(key, null); if (!prev || tm < prev) { Store.set(key, tm); } best(); toast(`Done in ${tm.toFixed(1)} s`); } }
    else { pen += 2; [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 320); }); sel = null; }
  };
  $('[data-new]', g).onclick = deal; deal();
}
const OXY = [['Cl', 'chlor'], ['Br', 'brom'], ['I', 'iod']];
function oxyQ() {
  const v = ri(1, 4); const [X, st] = pick(OXY);
  const series = [[`hypo${st}ite`, 1], [`${st}ite`, 2], [`${st}ate`, 3], [`per${st}ate`, 4]];
  const why = `Pattern (same −1 charge for all four): <div class="fbox">hypo___ite ${X}O⁻ · ___ite ${X}O₂⁻ · ___ate ${X}O₃⁻ · per___ate ${X}O₄⁻</div>-ate is the reference ion, -ite has one fewer O, per-…-ate one more, hypo-…-ite two fewer.`;
  if (v === 1) { const [n, k] = pick(series); return MC(`What is the name of <b>${ionHTML({ f: X + 'O' + (k > 1 ? k : ''), q: -1 })}</b>?`, [n, ...series.filter(s => s[0] !== n).map(s => s[0])], why); }
  if (v === 2) { const [n, k] = pick(series); const f = X + 'O' + (k > 1 ? k : ''); return { type: 'text', q: `Write the formula of the <b>${n}</b> ion (charge included is optional).`, check: v2 => formulaCheck(f)(String(v2).replace(/\^?\d*[-−]$/, '').replace(/⁻$/, '')), answerText: `${f}⁻`, explain: why }; }
  if (v === 3) { const pr = pick([['nitrate', 'NO3', 'nitrite', 'NO2'], ['sulfate', 'SO4', 'sulfite', 'SO3'], ['chlorate', 'ClO3', 'chlorite', 'ClO2']]); return MC(`${pr[0]} is ${ionHTML({ f: pr[1], q: pr[0] === 'sulfate' ? -2 : -1 })}. What is ${pr[2]}?`, [ionHTML({ f: pr[3], q: pr[0] === 'sulfate' ? -2 : -1 }), ionHTML({ f: pr[1].replace(/\d$/, d => +d + 1), q: pr[0] === 'sulfate' ? -2 : -1 }), ionHTML({ f: pr[3], q: pr[0] === 'sulfate' ? -1 : -2 }), ionHTML({ f: pr[1], q: pr[0] === 'sulfate' ? -3 : -2 })], '-ite has one fewer oxygen than -ate, with the same charge.'); }
  return MC(`Which ion has the <b>most</b> oxygen atoms?`, [`per${st}ate`, `${st}ate`, `${st}ite`, `hypo${st}ite`], why);
}
function toolPolyIons(box) {
  const t = tool(box, 'Polyatomic ion trainer', 'Learn the class list: name ↔ formula ↔ charge. Hard ones come back until you get them.');
  const seg = el(`<div class="seg" style="margin-bottom:12px"><button class="btn sm on" type="button" data-m="cards">Flashcards</button><button class="btn sm" type="button" data-m="recall">Recall drill (misses repeat)</button><button class="btn sm" type="button" data-m="match">Timed match by charge</button><button class="btn sm" type="button" data-m="oxy">-ate / -ite / per- / hypo-</button></div>`);
  const area = el('<div></div>'); t.append(seg, area);
  t.appendChild(el(`<div class="tscroll" style="margin-top:14px"><table class="t small"><tr><th>Charge</th><th>Ions (class list)</th></tr>${[1, -1, -2, -3].map(q => `<tr><td>${signed(q)}</td><td>${POLY_ALL.filter(x => x.q === q).map(x => `${x.name} ${ionHTML(x)}`).join(' · ')}</td></tr>`).join('')}</table></div>`));
  const go = m => {
    area.innerHTML = '';
    if (m === 'cards') { area.appendChild(el('<p class="small muted" style="margin-bottom:8px">Tap “Study again” on the ones you miss: they stay in the pile until you mark them “I know it”. Use “Show definition first” to quiz formula → name.</p>')); Flashcards(area, POLY_ALL.map(x => [x.name, polyDef(x)]), U, 'Polyatomic ions'); }
    else if (m === 'recall') {
      let missed = [], last = null, lastOk = true;
      area.appendChild(el('<p class="small muted" style="margin-bottom:8px">Ions you miss go into a review pile and come back about half the time until you get them right.</p>'));
      Drill(area, () => {
        if (last) { if (!lastOk) { if (!missed.includes(last)) missed.push(last); } else missed = missed.filter(x => x !== last); }
        const x = missed.length && Math.random() < 0.5 ? pick(missed) : pick(POLY_ALL); last = x; lastOk = true;
        const flag = ok => { if (!ok) lastOk = false; return ok; };
        if (Math.random() < 0.5) return { type: 'fields', q: `Give the formula and charge of <b>${x.name}</b>.${missed.length ? ` <span class="badge">${missed.length} in review pile</span>` : ''}`, fields: [{ label: 'Formula', kind: 'text', w: 130, show: chem(x.f), check: v => flag(formulaCheck(x.f, x.alt ? [x.alt] : [])(v).ok) }, { label: 'Charge', kind: 'text', w: 80, show: signed(x.q), check: v => flag(parseCharge(v) === x.q) }], explain: polyDef(x) };
        return { type: 'text', q: `Name the ion <b>${ionHTML(x)}</b>.${missed.length ? ` <span class="badge">${missed.length} in review pile</span>` : ''}`, check: v => flag(nameCheck(x.name, x.aka ? [x.aka] : [])(v).ok), answerText: x.name, explain: polyDef(x) + (x.f === 'MnO4' ? '<p class="small">Careful: MnO₄⁻ is permanganate and MnO₄²⁻ is manganate. Same atoms, different charge.</p>' : '') };
      }, U);
    }
    else if (m === 'match') {
      const g = el(`<div class="seg" style="margin-bottom:10px"><button class="btn sm on" type="button" data-g="-1">−1 (and NH₄⁺)</button><button class="btn sm" type="button" data-g="-2">−2</button><button class="btn sm" type="button" data-g="-3">−3</button><button class="btn sm" type="button" data-g="all">All</button></div>`); const ga = el('<div></div>'); area.append(g, ga);
      const play = q => { ga.innerHTML = ''; Live.clear(); const list = POLY_ALL.filter(x => q === 'all' || x.q === +q || (q === '-1' && x.q === 1)); MatchGame(ga, list.map(x => [x.name, ionHTML(x)]), U, 'polyBest' + q, q === '-3' ? 3 : 6); };
      g.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; $$('[data-g]', g).forEach(x => x.classList.toggle('on', x === b)); play(b.dataset.g); }; play('-1');
    }
    else Drill(area, oxyQ, U);
  };
  seg.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('[data-m]', seg).forEach(x => x.classList.toggle('on', x === b)); Live.clear(); go(b.dataset.m); };
  go('cards');
}
/* ---------- 3. criss-cross builder ---------- */
const CC_CAT = ['Na', 'K', 'NH4', 'Ag', 'Ca', 'Mg', 'Zn', 'Ba', 'Al'].map(s => s === 'NH4' ? NH4 : FIXED.find(c => c.f === s)).concat([multiIon('Fe', 2), multiIon('Fe', 3), multiIon('Cu', 1), multiIon('Cu', 2), multiIon('Sn', 4), multiIon('Pb', 2)]);
const CC_AN = ['Cl', 'Br', 'O', 'S', 'N', 'P'].map(s => MONO_AN.find(a => a.f === s)).concat(['OH', 'NO3', 'C2H3O2', 'SO4', 'CO3', 'PO4'].map(s => POLY_AN.find(a => a.f === s)));
const GRID_CAT = [ion('Na', 1, 'sodium'), NH4, ion('K', 1, 'potassium'), ion('Ca', 2, 'calcium'), ion('Mg', 2, 'magnesium'), ion('Zn', 2, 'zinc'), multiIon('Fe', 3), ion('Al', 3, 'aluminum'), multiIon('Co', 3), multiIon('Fe', 2), HION];
const GRID_AN = ['Cl', 'CO3', 'OH', 'SO4', 'PO4', 'NO3'].map(s => [...MONO_AN, ...POLY_AN].find(a => a.f === s));
function gridAnswer(c, a) { if (c.f === 'H' && a.f === 'OH') return { f: 'H2O', alts: ['HOH'] }; return { f: build(c, a).f, alts: [] }; }
function toolCross(box) {
  const t = tool(box, 'Criss-cross formula builder', 'Like the Ion Chips worksheet: add ion chips to each side of the balance until the charges add to zero. The formula builds itself, with parentheses and reduced ratios.');
  const seg = el(`<div class="seg" style="margin-bottom:12px"><button class="btn sm on" type="button" data-m="bal">Balance builder</button><button class="btn sm" type="button" data-m="grid">Ion grid worksheet</button></div>`);
  const area = el('<div></div>'); t.append(seg, area);
  function balance() {
    area.innerHTML = `<div class="stack"><p class="small muted">Tap a chip to add it to its side, or drag it. Tap a chip on the balance to remove one.</p>
      <div><b class="small">Cations</b><div class="row" data-pal="c">${CC_CAT.map((c, i) => `<div class="chip cat" tabindex="0" role="button" data-c="${i}">${ionHTML(c)}</div>`).join('')}</div></div>
      <div><b class="small">Anions</b><div class="row" data-pal="a">${CC_AN.map((a, i) => `<div class="chip an" tabindex="0" role="button" data-a="${i}">${ionHTML(a)}</div>`).join('')}</div></div>
      <div class="card"><div class="beam" data-beam></div><div class="row" style="align-items:stretch;flex-wrap:nowrap;gap:10px"><div class="pan grow" data-pan="c" aria-label="cation side"></div><div class="pan grow" data-pan="a" aria-label="anion side"></div></div><p class="center" data-net style="margin-top:8px"></p></div>
      <div data-out></div><div><button class="btn ghost sm" type="button" data-clear>Clear</button></div></div>`;
    let C = null, A = null, nc = 0, na = 0; const done = new Set();
    const add = (side, x) => { if (side === 'c') { if (C !== x) { C = x; nc = 0; } if (nc < 6) nc++; } else { if (A !== x) { A = x; na = 0; } if (na < 6) na++; } draw(); };
    $$('[data-c]', area).forEach(ch => dragTap(ch, { zoneSel: '[data-pan]', onTap: () => add('c', CC_CAT[+ch.dataset.c]), onDrop: z => { if (z && z.dataset.pan === 'c') add('c', CC_CAT[+ch.dataset.c]); } }));
    $$('[data-a]', area).forEach(ch => dragTap(ch, { zoneSel: '[data-pan]', onTap: () => add('a', CC_AN[+ch.dataset.a]), onDrop: z => { if (z && z.dataset.pan === 'a') add('a', CC_AN[+ch.dataset.a]); } }));
    area.onclick = e => { const p = e.target.closest('[data-rm]'); if (p) { if (p.dataset.rm === 'c') nc--; else na--; if (!nc) C = null; if (!na) A = null; draw(); } if (e.target.closest('[data-clear]')) { C = A = null; nc = na = 0; draw(); } };
    function draw() {
      $('[data-pan=c]', area).innerHTML = C ? Array(nc).fill(`<button class="chip cat" type="button" data-rm="c">${ionHTML(C)}</button>`).join('') : '<span class="small muted">cation side</span>';
      $('[data-pan=a]', area).innerHTML = A ? Array(na).fill(`<button class="chip an" type="button" data-rm="a">${ionHTML(A)}</button>`).join('') : '<span class="small muted">anion side</span>';
      const pos = C ? nc * C.q : 0, neg = A ? na * A.q : 0, net = pos + neg;
      $('[data-beam]', area).style.transform = `rotate(${clamp(-net * 3, -14, 14)}deg)`;
      $('[data-net]', area).innerHTML = `positive ${signed(pos || 0).replace('−0', '+0')} &nbsp;|&nbsp; negative ${neg ? signed(neg) : '0'} &nbsp;→&nbsp; <b>net ${net > 0 ? '+' + net : net < 0 ? signed(net) : '0'}</b>`;
      const out = $('[data-out]', area);
      if (!C || !A) { out.innerHTML = '<p class="small muted">Add at least one cation and one anion.</p>'; return; }
      if (!pairOK(C, A)) { out.innerHTML = '<p class="small">That pair isn’t used in this course. Try another.</p>'; return; }
      if (net !== 0) { out.innerHTML = `<p class="small">Not balanced yet: ${net > 0 ? `${net} extra positive charge. Add more ${A.name} ions.` : `${-net} extra negative charge. Add more ${C.name} ions.`}</p>`; return; }
      const B = build(C, A); const g = gcd(nc, na);
      const key = C.f + C.q + A.f; if (!done.has(key)) { done.add(key); Progress.rec(U, true); }
      out.innerHTML = `<div class="qfb ok"><div class="fbhead">Balanced! ${chem(B.f)} = ${C.name} ${A.name}</div><div class="explain">${g > 1 ? `You used ${nc} : ${na}. Reduce to the lowest whole-number ratio ${nc / g} : ${na / g}.<br>` : ''}${crossHTML(C, A, B)}</div></div>`;
    }
    draw();
  }
  function grid() {
    area.onclick = null;
    area.innerHTML = `<p class="small muted" style="margin-bottom:8px">Write the formula for each cation + anion pair (type 2 for a subscript). Then check.</p>
      <div class="tscroll"><table class="t grid7"><tr><th></th>${GRID_AN.map(a => `<th>${ionHTML(a)}<div class="small muted">${a.name}</div></th>`).join('')}</tr>
      ${GRID_CAT.map((c, i) => `<tr><th>${ionHTML(c)}<div class="small muted">${c.name}</div></th>${GRID_AN.map((a, j) => `<td><input type="text" data-i="${i}" data-j="${j}" aria-label="${c.name} + ${a.name}" autocomplete="off"></td>`).join('')}</tr>`).join('')}</table></div>
      <div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-chk>Check</button><button class="btn" type="button" data-show>Show answers</button><button class="btn ghost" type="button" data-clr>Clear</button><span class="score" data-sc></span></div>
      <p class="small muted" style="margin-top:6px">H⁺ + OH⁻ makes water, H₂O (HOH is accepted).</p>`;
    const last = {};
    $('[data-chk]', area).onclick = () => { let r = 0, n = 0; $$('input', area).forEach(inp => { const v = inp.value.trim(); inp.style.borderColor = ''; if (!v) return; n++; const c = GRID_CAT[+inp.dataset.i], a = GRID_AN[+inp.dataset.j]; const ans = gridAnswer(c, a); const ok = formulaCheck(ans.f, ans.alts)(v).ok; if (ok) r++; inp.style.borderColor = ok ? 'var(--good)' : 'var(--bad)'; inp.style.borderWidth = '2px'; const k = inp.dataset.i + '-' + inp.dataset.j; if (last[k] !== v) { last[k] = v; Progress.rec(U, ok); } }); $('[data-sc]', area).textContent = n ? `${r} of ${n} filled cells correct (${GRID_CAT.length * GRID_AN.length} total)` : 'Fill in some cells first.'; };
    $('[data-show]', area).onclick = () => $$('input', area).forEach(inp => { const ans = gridAnswer(GRID_CAT[+inp.dataset.i], GRID_AN[+inp.dataset.j]); if (!formulaCheck(ans.f, ans.alts)(inp.value).ok) { inp.value = ans.f; inp.style.borderColor = 'var(--warn)'; } });
    $('[data-clr]', area).onclick = () => $$('input', area).forEach(inp => { inp.value = ''; inp.style.borderColor = ''; });
  }
  seg.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('[data-m]', seg).forEach(x => x.classList.toggle('on', x === b)); b.dataset.m === 'bal' ? balance() : grid(); };
  balance();
}
/* ---------- 4. Roman numeral detective ---------- */
const DETECT_FIXED = [['Fe', 3, 'SO4'], ['Pb', 4, 'O'], ['Cu', 1, 'O'], ['Hg', 2, 'NO3'], ['Hg', 1, 'Cl'], ['Sn', 4, 'Cl'], ['Co', 2, 'PO4'], ['Cr', 3, 'OH'], ['Mn', 2, 'CO3']];
function romanQ() {
  let c, a;
  if (Math.random() < 0.3) { const [s, q, af] = pick(DETECT_FIXED); c = multiIon(s, q); a = [...MONO_AN, ...POLY_AN].find(x => x.f === af); }
  else { do { c = pick(MULTI_IONS); a = pick([...MONO_AN.filter(x => x.f !== 'H'), ...POLY_AN.filter(x => !['O2', 'MnO4'].includes(x.f))]); } while (!pairOK(c, a)); }
  const B = build(c, a); const atoms = B.nc * c.atoms; const tot = B.na * a.q;
  const fields = [{ label: '1. Charge of one anion', kind: 'text', w: 90, show: signed(a.q), check: v => parseCharge(v) === a.q }, { label: '2. Total negative charge', kind: 'text', w: 90, show: signed(tot), check: v => parseCharge(v) === tot },
    { label: `3. Number of ${c.base} atoms`, answer: atoms, w: 80 }, { label: '4. Charge on each metal ion', kind: 'text', w: 90, show: signed(c.mq), check: v => parseCharge(v) === c.mq },
    { label: '5. Stock name', kind: 'text', w: 230, show: `${c.name} ${a.name}`, check: v => nameCheck(`${c.name} ${a.name}`, a.aka ? [`${c.name} ${a.aka}`] : [])(v).ok }];
  if (c.trad) fields.push({ label: '6. Traditional name', kind: 'text', w: 230, show: `${c.trad} ${a.name}`, check: v => nameCheck(`${c.trad} ${a.name}`, a.aka ? [`${c.trad} ${a.aka}`] : [])(v).ok });
  return { type: 'fields', q: `Find the metal’s charge in <b style="font-size:1.4rem">${chem(B.f)}</b>, then name it.${c.trad ? '' : ` <span class="small muted">(${c.base} has no -ous/-ic name on the class list, so there is no step 6.)</span>`}`, fields,
    explain: `<div class="fbox">anion: ${a.name} = ${signed(a.q)}<br>total negative = ${B.na} × (${signed(a.q)}) = ${signed(tot)}<br>total positive must be ${signed(-tot)}, shared by ${atoms} ${c.base} atom${atoms > 1 ? 's' : ''}<br>each ${c.metal} = ${signed(-tot)} ÷ ${atoms} = <b>${signed(c.mq)}</b> → Roman numeral ${ROMAN[c.mq]}</div><b>${c.name} ${a.name}</b>${c.trad ? ` = <b>${c.trad} ${a.name}</b> (${TRAD_NOTE})` : ''}${c.f === 'Hg2' ? '<p class="small">Mercury(I) exists as the Hg₂²⁺ pair, which is why the formula keeps Hg₂ instead of reducing.</p>' : ''}` };
}
function toolRoman(box) {
  const t = tool(box, 'Roman numeral detective', 'Work backward from the anion: the total positive charge must cancel the total negative charge, so <span class="formula wrap">metal charge = total anion charge ÷ number of metal atoms</span>.');
  t.appendChild(el(`<div class="tscroll" style="margin-bottom:12px"><table class="t small"><tr><th>Metal</th><th>Lower charge (-ous)</th><th>Higher charge (-ic)</th></tr>${[['Cu', 1, 2], ['Co', 2, 3], ['Cr', 2, 3], ['Fe', 2, 3], ['Mn', 2, 3], ['Pb', 2, 4], ['Sn', 2, 4], ['Hg', 1, 2]].map(([s, l, h]) => `<tr><td>${MULTI[s][0]}</td><td>${s === 'Hg' ? 'Hg₂²⁺' : s + '<sup>' + chargeStr(l) + '</sup>'} ${TRAD[s + l]}</td><td>${s}<sup>${chargeStr(h)}</sup> ${TRAD[s + h]}</td></tr>`).join('')}</table></div>`));
  Drill(t, romanQ, U);
}
/* ---------- 5. practice generator ---------- */
function toolPractice(box) {
  const t = tool(box, 'Name ↔ formula practice', 'Random compounds from the class ion lists. Names aren’t case-sensitive, “copper (II)” and “copper(II)” both work, and subscripts can be typed as plain numbers (Ca(NO3)2).');
  const seg = el(`<div class="seg" style="margin-bottom:12px">${[['gauntlet', 'Naming Gauntlet (mixed)'], ['binary', 'Binary ionic'], ['poly', 'Polyatomic ions'], ['multi', 'Multi-charge metals'], ['molecular', 'Molecular prefixes'], ['acids', 'Acids']].map(([k, l], i) => `<button class="btn sm${i ? '' : ' on'}" type="button" data-g="${k}">${l}</button>`).join('')}</div>`);
  const area = el('<div></div>'); t.append(seg, area);
  const go = g => { area.innerHTML = ''; Drill(area, GEN[g], U); };
  seg.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; $$('[data-g]', seg).forEach(x => x.classList.toggle('on', x === b)); go(b.dataset.g); };
  go('gauntlet');
}
/* ---------- 6. prefix builder ---------- */
function toolPrefix(box) {
  const t = tool(box, 'Prefix builder', 'Pick two nonmetals and their atom counts, then build the name from tiles. Tap a word box to choose which word you’re building.');
  const firsts = ['C', 'N', 'S', 'P', 'Si', 'B', 'Cl', 'Br', 'I', 'Xe', 'Se', 'O'], seconds = ['O', 'F', 'Cl', 'Br', 'I', 'S', 'N', 'Se'];
  const ctl = el(`<div class="row" style="align-items:flex-end"><label class="fld">First element ${selectHTML('pbE1', firsts.map(s => [s, `${s} ${NM[s]}`]), 'N')}</label><label class="fld">×${selectHTML('pbN1', [1, 2, 3, 4], 2)}</label><label class="fld">Second element ${selectHTML('pbE2', seconds.map(s => [s, `${s} ${NM[s]}`]), 'O')}</label><label class="fld">×${selectHTML('pbN2', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5)}</label><button class="btn" type="button" data-rand>Random real compound</button></div>`);
  const body = el('<div class="stack" style="margin-top:12px"></div>'); t.append(ctl, body);
  let words = [[], []], act = 0;
  function setup() {
    const e1 = $('#pbE1', ctl).value, e2 = $('#pbE2', ctl).value, n1 = +$('#pbN1', ctl).value, n2 = +$('#pbN2', ctl).value;
    if (e1 === e2) { body.innerHTML = '<p class="small">Pick two different elements.</p>'; return; }
    words = [[], []]; act = 0;
    const tiles = [...PRE.slice(1), 'mon', 'tetr', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', NM[e1], NM[e2], IDE[e2], IDE[e1]].filter((v, i, a) => a.indexOf(v) === i);
    body.innerHTML = `<div class="card center"><span class="big">${chem(molFormula(e1, n1, e2, n2))}</span><div class="small muted">Practice naming. Not every combination is a real compound.</div></div>
      <div class="row"><div class="slot on" data-w="0" role="button" tabindex="0"></div><div class="slot" data-w="1" role="button" tabindex="0"></div></div>
      <div><div class="small muted">Prefixes</div><div class="row" style="gap:6px">${PRE.slice(1).map(p => `<button class="btn sm ptile" type="button" data-t="${p}">${p}</button>`).join('')}</div>
      <div class="small muted" style="margin-top:6px">Prefixes with the last vowel dropped</div><div class="row" style="gap:6px">${['mon', 'tetr', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'].map(p => `<button class="btn sm ptile" type="button" data-t="${p}">${p}-</button>`).join('')}</div>
      <div class="small muted" style="margin-top:6px">Element words</div><div class="row" style="gap:6px">${shuffle([NM[e1], NM[e2], IDE[e2], IDE[e1]].filter((v, i, a) => a.indexOf(v) === i)).map(p => `<button class="btn sm ptile" type="button" data-t="${p}">${p}</button>`).join('')}</div></div>
      <div class="row"><button class="btn primary" type="button" data-chk>Check name</button><button class="btn" type="button" data-back>⌫ Undo tile</button><button class="btn ghost" type="button" data-clr>Clear</button></div><div data-fb></div>`;
    const drawW = () => $$('.slot', body).forEach((s, i) => { s.classList.toggle('on', i === act); s.textContent = words[i].join('') || (i ? 'second word' : 'first word'); s.style.color = words[i].length ? '' : 'var(--muted)'; });
    drawW();
    body.onclick = e => {
      const s = e.target.closest('.slot'); if (s) { act = +s.dataset.w; drawW(); return; }
      const tl = e.target.closest('[data-t]'); if (tl) { words[act].push(tl.dataset.t); drawW(); return; }
      if (e.target.closest('[data-back]')) { words[act].pop(); drawW(); return; }
      if (e.target.closest('[data-clr]')) { words = [[], []]; act = 0; drawW(); $('[data-fb]', body).innerHTML = ''; return; }
      if (e.target.closest('[data-chk]')) {
        const w1 = words[0].join(''), w2 = words[1].join(''); const c1 = (n1 > 1 ? PRE[n1] : '') + NM[e1], c2 = prefixed(n2, IDE[e2]); const probs = [];
        if (w1.startsWith('mono')) probs.push('Never put “mono” on the first element: just “' + NM[e1] + '”.');
        else if (w1 !== c1) probs.push(n1 > 1 && w1 === NM[e1] ? `There are ${n1} ${NM[e1]} atoms, so the first word needs “${PRE[n1]}”.` : w1.endsWith('ide') ? 'The first element keeps its element name; only the second gets -ide.' : `First word should be “${c1}”.`);
        if (w2 !== c2) {
          if (w2.endsWith(NM[e2])) probs.push(`The second element ends in -ide: “${IDE[e2]}”, not “${NM[e2]}”.`);
          else if (w2 === PRE[n2] + IDE[e2]) probs.push(`Drop the vowel before “oxide”: “${c2}”, not “${w2}”.`);
          else if (w2 === IDE[e2]) probs.push(`The second element always gets a prefix, even when there’s one atom: “${c2}”.`);
          else probs.push(`There ${n2 > 1 ? 'are' : 'is'} ${n2} ${NM[e2]} atom${n2 > 1 ? 's' : ''}: “${c2}”.`);
        }
        const ok = !probs.length; Progress.rec(U, ok);
        $('[data-fb]', body).innerHTML = ok ? `<div class="qfb ok"><b>✓ ${c1} ${c2}</b></div>` : `<div class="qfb no"><b>Not yet:</b><ul class="why">${probs.map(p => `<li>${p}</li>`).join('')}</ul><p class="small">Answer: <b>${c1} ${c2}</b></p></div>`;
      }
    };
  }
  ctl.addEventListener('change', setup);
  $('[data-rand]', ctl).onclick = () => { const m = pick(MOLS.filter(x => firsts.includes(x.e1) && seconds.includes(x.e2) && x.n1 <= 4)); $('#pbE1', ctl).value = m.e1; $('#pbN1', ctl).value = m.n1; $('#pbE2', ctl).value = m.e2; $('#pbN2', ctl).value = m.n2; setup(); };
  setup();
}
/* ---------- 7. acid namer ---------- */
function acidConvQ() {
  const A = pick(ACIDS);
  return { type: 'fields', q: `Turn <b>${A.an}</b> (${ionHTML({ f: A.af, q: A.q })}) into its acid.`, fields: [{ label: 'Acid name', kind: 'text', w: 220, show: A.name, check: v => nameCheck(A.name, A.an === 'iodide' ? ['hydriodic acid'] : [])(v).ok }, { label: 'Acid formula', kind: 'text', w: 130, show: chem(A.f), check: v => formulaCheck(A.f)(v).ok }], explain: acidExplain(A) };
}
function toolAcids(box) {
  const t = tool(box, 'Acid namer', 'First sort the anions by ending, then convert each one to its acid.');
  t.appendChild(el(`<div class="card small" style="margin-bottom:12px">${Object.values(ACID_RULE).join('<br>')}<br>The number of H’s equals the anion’s charge (H⁺ + SO₄²⁻ → H₂SO₄).</div>`));
  const seg = el(`<div class="seg" style="margin-bottom:12px"><button class="btn sm on" type="button" data-m="sort">1 · Sort the anions</button><button class="btn sm" type="button" data-m="conv">2 · Convert to acids</button></div>`);
  const area = el('<div></div>'); t.append(seg, area);
  const go = m => { area.innerHTML = ''; if (m === 'sort') Sorter(area, { bins: [{ id: 'ide', label: '-ide → hydro___ic' }, { id: 'ate', label: '-ate → ___ic' }, { id: 'ite', label: '-ite → ___ous' }], uid: U, newRound: true, items: () => sample(ACIDS, 10).map(A => ({ text: `${A.an} ${ionHTML({ f: A.af, q: A.q })}`, bin: A.type, why: `${A.name} (${chem(A.f)})` })), hint: 'Look only at the ending. Per-…-ate still ends in -ate, and hypo-…-ite still ends in -ite. Cyanide is polyatomic but ends in -ide, so it becomes hydrocyanic acid.' }); else Drill(area, acidConvQ, U); };
  seg.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('[data-m]', seg).forEach(x => x.classList.toggle('on', x === b)); go(b.dataset.m); };
  go('sort');
}
/* ---------- 8. common-mistakes spotter ---------- */
const MISTAKES = [
  () => { const c = pick(FIXED.filter(x => x.q >= 2)), a = pick(MONO_AN.filter(x => x.q === -1 && x.f !== 'H')); const B = build(c, a); return { name: `${c.name} ${a.name}`, good: B.f, bad: c.f + a.f, fix: `${c.name[0].toUpperCase() + c.name.slice(1)} is ${signed(c.q)} and ${a.name} is ${signed(a.q)}, so it takes ${B.na} ${a.name} ions: <b>${chem(B.f)}</b>. Charges must add to zero.` }; },
  () => { const c = pick(MULTI_IONS.filter(x => x.f !== 'Hg2')), a = pick(MONO_AN.filter(x => ['Cl', 'O', 'S', 'Br'].includes(x.f))); const B = build(c, a); return { formula: B.f, good: `${c.name} ${a.name}`, bad: `${c.base} ${a.name}`, fix: `${c.base[0].toUpperCase() + c.base.slice(1)} can have more than one charge, so the name needs a Roman numeral: <b>${c.name} ${a.name}</b>.` }; },
  () => { const c = pick(FIXED.filter(x => ['Na', 'K', 'Ca', 'Mg', 'Al', 'Zn'].includes(x.f))), a = pick(MONO_AN.filter(x => ['Cl', 'O', 'Br', 'S'].includes(x.f))); const B = build(c, a); return { formula: B.f, good: `${c.name} ${a.name}`, bad: `${c.name}(${ROMAN[c.q]}) ${a.name}`, fix: `${c.name[0].toUpperCase() + c.name.slice(1)} has only one possible charge, so no Roman numeral: <b>${c.name} ${a.name}</b>.` }; },
  () => { const pr = pick([['P', 'phosphide', 'phosphate'], ['S', 'sulfide', 'sulfate'], ['N', 'nitride', 'nitrate'], ['Cl', 'chloride', 'chlorate'], ['Br', 'bromide', 'bromate']]); const c = pick(FIXED.filter(x => ['Na', 'K', 'Ca', 'Mg', 'Li'].includes(x.f))); const a = MONO_AN.find(x => x.f === pr[0]); const B = build(c, a); return { formula: B.f, good: `${c.name} ${pr[1]}`, bad: `${c.name} ${pr[2]}`, fix: `${chem(B.f)} has only ${a.f} as the anion (no oxygen), so it’s <b>${pr[1]}</b>. ${pr[2]} would be a polyatomic ion containing oxygen.` }; },
  () => { const pr = pick([['Ca', 'OH'], ['Ba', 'OH'], ['Mg', 'OH'], ['Sr', 'OH']]); const c = FIXED.find(x => x.f === pr[0]), a = POLY_AN.find(x => x.f === pr[1]); const B = build(c, a); return { name: `${c.name} ${a.name}`, good: B.f, bad: B.f.replace(/[()]/g, ''), fix: `Two hydroxide ions need parentheses: <b>${chem(B.f)}</b>. Without them, ${chem(B.f.replace(/[()]/g, ''))} would mean one OH group with two H atoms.` }; },
  () => { const pr = pick([['Mg', 'NO3'], ['Al', 'NO3'], ['Ca', 'C2H3O2'], ['Ba', 'NO3'], ['Zn', 'NO3']]); const c = FIXED.find(x => x.f === pr[0]), a = POLY_AN.find(x => x.f === pr[1]); const B = build(c, a); return { name: `${c.name} ${a.name}`, good: B.f, bad: c.f + a.f, fix: `${c.name[0].toUpperCase() + c.name.slice(1)} is ${signed(c.q)} and ${a.name} is ${signed(a.q)}, so it takes ${B.na} ${a.name} ions, in parentheses: <b>${chem(B.f)}</b>.` }; },
  () => { const a = pick(POLY_AN.filter(x => x.q <= -2 && x.f !== 'O2')); const B = build(NH4, a); return { name: `ammonium ${a.name}`, good: B.f, bad: 'NH4' + a.f, fix: `Ammonium is +1 and ${a.name} is ${signed(a.q)}, so it takes ${B.nc} ammonium ions, in parentheses: <b>${chem(B.f)}</b>.` }; },
  () => { const c = pick([multiIon('Cu', 2), multiIon('Fe', 3), multiIon('Pb', 4), multiIon('Sn', 2)]), a = pick(MONO_AN.filter(x => ['Cl', 'O'].includes(x.f))); const B = build(c, a); const w = c.metal === 'Cu' ? 1 : c.metal === 'Fe' ? 2 : c.metal === 'Pb' ? 2 : 4; return { formula: B.f, good: `${c.name} ${a.name}`, bad: `${c.base}(${ROMAN[w]}) ${a.name}`, fix: `Work backward: ${B.na} × (${signed(a.q)}) ÷ ${B.nc} = ${signed(c.mq)}, so it’s <b>${c.name} ${a.name}</b>.` }; },
  () => { const m = pick(MOLS.filter(x => x.n1 > 1 || x.n2 > 1)); const v = ri(1, 3); const bad = v === 1 ? `${NM[m.e1]} ${IDE[m.e2]}` : v === 2 && m.n1 === 1 ? `mono${m.name}` : m.e2 === 'O' && /[ao]$/.test(PRE[m.n2]) && m.n2 > 1 ? `${m.n1 > 1 ? PRE[m.n1] : ''}${NM[m.e1]} ${PRE[m.n2]}oxide` : `${NM[m.e1]} ${IDE[m.e2]}`; return { formula: m.f, good: m.name, bad, fix: `Molecular compounds use prefixes for both elements (but never “mono” first), and drop the vowel before “oxide”: <b>${m.name}</b>.` }; },
  () => { const pr = pick([['H2SO4', 'sulfuric acid', 'hydrosulfuric acid'], ['HCl', 'hydrochloric acid', 'chloric acid'], ['HNO2', 'nitrous acid', 'nitric acid'], ['H2S', 'hydrosulfuric acid', 'sulfuric acid'], ['H3PO4', 'phosphoric acid', 'phosphorous acid'], ['HClO', 'hypochlorous acid', 'chlorous acid']]); const A = ACIDS.find(x => x.f === pr[0]); return { formula: pr[0], good: pr[1], bad: pr[2], fix: acidExplain(A) }; },
  () => { const c = pick([multiIon('Sn', 4), multiIon('Pb', 4)]), a = MONO_AN.find(x => x.f === 'O'); const B = build(c, a); return { name: `${c.name} oxide`, good: B.f, bad: `${c.f}2O4`, fix: `Criss-cross gives ${c.f}₂O₄, but always reduce to the lowest whole-number ratio: <b>${chem(B.f)}</b>.` }; }
];
function mistakeQ() {
  const m = pick(MISTAKES)(); const right = Math.random() < 0.45;
  const nm = m.formula ? (right ? m.good : m.bad) : m.name, fm = m.formula ? m.formula : (right ? m.good : m.bad);
  return { type: 'mc', noShuffle: true, q: `Is this name–formula pair correct?<div class="fbox" style="font-size:1.15rem">${nm} &nbsp;↔&nbsp; ${chem(fm)}</div>`, choices: ['✓ Correct', '✗ Wrong'], answer: right ? 0 : 1, explain: right ? `Yes, this pair is correct. ${m.fix}` : `<b>The fix:</b> ${m.fix}` };
}
function toolMistakes(box) {
  const t = tool(box, 'Common-mistakes spotter', 'Each pair is either right or has one classic error. Decide, then read the fix.');
  Drill(t, mistakeQ, U);
}
/* ---------- quiz extras ---------- */
function typeQ() { const X = randCompound(); const cat = X.cat === 'acid' ? 'Acid' : X.cat === 'molecular' ? 'Molecular (covalent): use prefixes' : X.c.metal ? 'Ionic, metal needs a Roman numeral' : 'Ionic, no Roman numeral'; return MC(`How should <b>${chem(X.f)}</b> be named?`, [cat, ...['Acid', 'Molecular (covalent): use prefixes', 'Ionic, metal needs a Roman numeral', 'Ionic, no Roman numeral'].filter(x => x !== cat)], `${X.cat === 'acid' ? 'It starts with H, so it’s an acid.' : X.cat === 'molecular' ? 'It’s two nonmetals, so it’s molecular and uses prefixes.' : X.c.metal ? `${X.c.base} has more than one possible charge.` : 'The cation has only one possible charge.'} Name: <b>${X.name}</b>.`); }
function polyIonQ() { const x = pick(POLY_ALL); const others = sample(POLY_ALL.filter(y => y !== x && y.name !== x.name), 3); return Math.random() < 0.5 ? MC(`What is the formula of <b>${x.name}</b>?`, [ionHTML(x), ...others.map(ionHTML)], polyDef(x)) : MC(`What is <b>${ionHTML(x)}</b> called?`, [x.name, ...others.map(y => y.name)], polyDef(x)); }
function chargeMC() { const c = pick(MULTI_IONS), a = pick(MONO_AN.filter(x => ['Cl', 'O', 'S'].includes(x.f)).concat(POLY_AN.filter(x => ['SO4', 'NO3', 'PO4', 'OH'].includes(x.f)))); if (!pairOK(c, a)) return chargeMC(); const B = build(c, a); const opts = [...new Set([c.mq, 1, 2, 3, 4])].slice(0, 4); return MC(`What is the charge on each ${c.base} ion in <b>${chem(B.f)}</b>?`, opts.map(signed), `${B.na} × (${signed(a.q)}) = ${signed(B.na * a.q)} total negative, ÷ ${B.nc * c.atoms} ${c.base} atom${B.nc * c.atoms > 1 ? 's' : ''} = <b>${signed(c.mq)}</b> → ${c.name} ${a.name}.`); }
const ideas = `
<div class="idea"><h3>Chemical formulas</h3><ul><li>A formula shows the kinds and numbers of atoms or ions in the smallest representative unit of a substance.</li><li><b>Subscripts</b> give counts (H₂O: 2 H, 1 O).</li><li>Put <b>parentheses</b> around a polyatomic ion when there’s more than one of it: Ca(OH)₂, (NH₄)₂SO₄.</li></ul></div>
<div class="idea"><h3>Monatomic ions</h3><ul><li><b>Metals form cations</b>: group 1 → +1, group 2 → +2, Al → +3.</li><li><b>Nonmetals form anions</b> ending in <b>-ide</b>: F⁻ fluoride, O²⁻ oxide, N³⁻ nitride, P³⁻ phosphide, H⁻ hydride.</li><li>Class convention: carbide = <b>C⁴⁻</b> (barium carbide Ba₂C, iron(III) carbide Fe₄C₃). <span class="muted">Fun fact: real calcium carbide is CaC₂, which contains C₂²⁻.</span></li></ul></div>
<div class="idea"><h3>Ionic compounds</h3><ul><li>Name the <b>cation</b>, then the <b>anion</b>.</li><li><b>Criss-cross</b> the charge numbers into subscripts, then <b>reduce</b> to the lowest whole-number ratio: Sn₂O₂ → SnO, Sr₂(CO₃)₂ → SrCO₃.</li><li>Check: total positive + total negative = 0.</li></ul><div class="fbox">Al³⁺ + SO₄²⁻ → Al₂(SO₄)₃</div></div>
<div class="idea"><h3>Stock system (Roman numerals)</h3><ul><li>Metals with more than one charge need a Roman numeral: <b>Fe, Cu, Sn, Pb, Co, Cr, Mn, Ni, Hg, Au</b>.</li><li>Find it backward: <span class="formula wrap">metal charge = total anion charge ÷ # metal atoms</span>. Fe₂(SO₄)₃: 3(−2) = −6, ÷ 2 = +3 → iron(III) sulfate.</li><li>One-charge metals get no numeral: groups 1–2, Al, Zn, Ag, Cd.</li></ul></div>
<div class="idea"><h3>Traditional -ous / -ic names</h3><p>Lower charge = <b>-ous</b>, higher = <b>-ic</b>.</p><div class="tscroll"><table class="t small"><tr><th>-ous</th><th>-ic</th></tr><tr><td>Cu⁺ cuprous</td><td>Cu²⁺ cupric</td></tr><tr><td>Co²⁺ cobaltous</td><td>Co³⁺ cobaltic</td></tr><tr><td>Cr²⁺ chromous</td><td>Cr³⁺ chromic</td></tr><tr><td>Fe²⁺ ferrous</td><td>Fe³⁺ ferric</td></tr><tr><td>Mn²⁺ manganous</td><td>Mn³⁺ manganic</td></tr><tr><td>Pb²⁺ plumbous</td><td>Pb⁴⁺ plumbic</td></tr><tr><td>Sn²⁺ stannous</td><td>Sn⁴⁺ stannic</td></tr><tr><td>Hg₂²⁺ mercurous</td><td>Hg²⁺ mercuric</td></tr></table></div></div>
<div class="idea"><h3>Molecular (covalent) compounds</h3><ul><li>Two nonmetals → Greek prefixes: mono, di, tri, tetra, penta, hexa, hepta, octa, nona, deca.</li><li><b>Never “mono” on the first element.</b> The second element ends in <b>-ide</b>.</li><li>Drop the a/o before “oxide”: CO carbon <b>monoxide</b>, N₂O₄ dinitrogen <b>tetroxide</b>, P₂O₅ diphosphorus <b>pentoxide</b>.</li><li>Common names: H₂O water, NH₃ ammonia.</li></ul></div>
<div class="idea"><h3>Acids (formula starts with H)</h3><ul><li><b>-ide</b> → hydro___ic acid: HCl hydrochloric, H₂S hydrosulfuric.</li><li><b>-ate</b> → ___ic acid: H₂SO₄ sulfuric, HNO₃ nitric, H₃PO₄ phosphoric, HC₂H₃O₂ acetic, H₂CO₃ carbonic.</li><li><b>-ite</b> → ___ous acid: H₂SO₃ sulfurous, HNO₂ nitrous, H₃PO₃ phosphorous.</li></ul></div>
<div class="idea"><h3>Oxyanion series</h3><div class="fbox">ClO⁻ hypochlorite · ClO₂⁻ chlorite · ClO₃⁻ chlorate · ClO₄⁻ perchlorate</div><p>The same pattern works for bromine and iodine. The acids are hypochlorous, chlorous, chloric, and perchloric acid.</p></div>
<div class="idea"><h3>Polyatomic ions (class list)</h3><div class="tscroll"><table class="t small"><tr><th>Charge</th><th>Ions</th></tr>${[1, -1, -2, -3].map(q => `<tr><td>${signed(q)}</td><td>${POLY_ALL.filter(x => x.q === q).map(x => `${x.name} ${ionHTML(x)}`).join(', ')}</td></tr>`).join('')}</table></div><p class="small">Acetate is also written CH₃COO⁻. Bicarbonate is also called hydrogen carbonate.</p></div>
<div class="idea"><h3>Why molecular structure matters</h3><ul><li><b>Polymers</b> are long chains built from repeating <b>monomers</b>. Polyethylene (bags, bottles) is thousands of ethylene units joined together.</li><li>Chemists design materials by choosing the monomer and how the chains connect: flexible vs. rigid plastics, nylon fibers, absorbent polymers in diapers.</li><li><b>Organic</b> compounds are carbon-based (often hydrocarbons, made of only C and H). <b>Inorganic</b> compounds are most others: salts, metal oxides, acids like HCl.</li></ul></div>`;
const cards = [
  ['Chemical formula', 'Shows the kinds and numbers of atoms or ions in the smallest representative unit of a substance.'], ['Subscript', 'Small number after a symbol giving how many atoms or ions are in the formula.'],
  ['Polyatomic ion', 'A tightly bound group of atoms with an overall charge (SO₄²⁻, NH₄⁺).'], ['Molecule', 'Two or more atoms covalently bonded into a neutral unit.'], ['Cation', 'A positive ion. Metals form cations.'], ['Anion', 'A negative ion. Monatomic anions end in -ide.'],
  ['Oxidation number', 'The charge an atom has (or appears to have) in a compound. For a monatomic ion, it equals the ion’s charge.'], ['Binary compound', 'A compound made of exactly two elements (NaCl, CO₂).'], ['Ternary compound', 'A compound made of three elements, usually because it contains a polyatomic ion (Na₂SO₄).'],
  ['Stock system', 'Naming with a Roman numeral for the metal’s charge: iron(III) chloride.'], ['-ous / -ic', 'Traditional names: -ous = lower charge, -ic = higher charge (ferrous Fe²⁺, ferric Fe³⁺).'], ['Criss-cross method', 'Swap the ion charge numbers to become subscripts, then reduce to the lowest ratio.'],
  ['Greek prefixes', 'mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6, hepta 7, octa 8, nona 9, deca 10. Used for molecular compounds.'], ['Acid', 'A compound whose formula starts with H and that releases H⁺ in water.'],
  ['Oxyanion', 'A polyatomic anion containing oxygen (-ate / -ite forms).'], ['Organic compound', 'A carbon-based compound, typically containing C–H bonds.'], ['Inorganic compound', 'Generally, a compound not based on carbon chains (salts, metal oxides, most acids).'],
  ['Hydrocarbon', 'An organic compound made of only carbon and hydrogen (CH₄, C₂H₆).'], ['Monomer', 'A small molecule that links with others to form a polymer.'], ['Polymer', 'A large molecule made of many repeating monomer units (polyethylene, nylon).'],
  ['Ionic compound', 'A metal cation + anion held by ionic attraction. Named cation then anion.'], ['Molecular compound', 'Two or more nonmetals sharing electrons. Named with prefixes.']
];
const quiz = [() => ionicQ('binary'), () => ionicQ('binary'), () => ionicQ('poly'), () => ionicQ('poly'), () => ionicQ('multi'), () => ionicQ('multi'), () => molQ(), () => molQ(), () => acidQ(), () => acidQ(),
  mistakeQ, mistakeQ, oxyQ, polyIonQ, polyIonQ, chargeMC, typeQ,
  S('Which compound needs a Roman numeral in its name?', ['CuCl₂', 'CaCl₂', 'ZnCl₂', 'AlCl₃'], 'Copper can be +1 or +2, so CuCl₂ is copper(II) chloride. Ca, Zn and Al each have only one charge.'),
  S('A <b>polymer</b> is…', ['a large molecule built from many repeating monomer units', 'a compound of exactly two elements', 'an ion made of several atoms', 'a hydrocarbon with one carbon'], 'Poly = many. Polyethylene is made of thousands of ethylene monomers linked together.'),
  S('Which is a <b>ternary</b> compound?', ['Na₂SO₄', 'NaCl', 'CO₂', 'MgO'], 'Ternary means three elements (Na, S, O). It usually contains a polyatomic ion.'),
  S('Which name is correct for PCl₅?', ['phosphorus pentachloride', 'phosphorus pentoxide', 'monophosphorus pentachloride', 'phosphorus(V) chloride'], 'Two nonmetals: prefixes, no “mono” on the first element. P with five Cl: phosphorus pentachloride.'),
  S('Na₃P is…', ['sodium phosphide', 'sodium phosphate', 'trisodium phosphide', 'sodium(III) phosphide'], 'P alone (no oxygen) is phosphide, P³⁻. Ionic compounds don’t use prefixes, and sodium has only one charge.'),
  S('What is the formula of magnesium nitride?', ['Mg₃N₂', 'Mg(NO₃)₂', 'MgN', 'Mg₂N₃'], 'Mg²⁺ and N³⁻ (nitride, not nitrate). Criss-cross: Mg₃N₂. Check: 3(+2) + 2(−3) = 0.')
];
UNITS.push({ id: U, num: 7, sym: 'Nm', name: 'Nomenclature', blurb: 'Naming compounds and writing formulas: ionic, Stock and -ous/-ic, polyatomic ions, prefixes, acids.', ideas, cards, quiz,
  tools: [
    { id: 'tree', name: '“Which kind?” decision tree', desc: 'Click through the class flowchart', render: toolTree },
    { id: 'polyions', name: 'Polyatomic ion trainer', desc: 'Cards, recall drill, timed match, -ate/-ite', render: toolPolyIons },
    { id: 'cross', name: 'Criss-cross builder', desc: 'Balance ion chips, plus a grid worksheet', render: toolCross },
    { id: 'roman', name: 'Roman numeral detective', desc: 'Work backward to the metal’s charge', render: toolRoman },
    { id: 'practice', name: 'Name ↔ formula practice', desc: '5 modes plus the Naming Gauntlet', render: toolPractice },
    { id: 'prefix', name: 'Prefix builder', desc: 'Build molecular names from tiles', render: toolPrefix },
    { id: 'acids', name: 'Acid namer', desc: 'Sort -ide / -ate / -ite, then convert', render: toolAcids },
    { id: 'mistakes', name: 'Common-mistakes spotter', desc: 'Right or wrong? Then the fix', render: toolMistakes }
  ] });
/* exposed for automated answer-key checks */
window.__u7 = { build, ionicQ, molQ, acidQ, romanQ, mistakeQ, MOLS, ACIDS, GRID_CAT, GRID_AN, gridAnswer, POLY_ALL, normF, normName, nameCheck, formulaCheck, multiIon, FIXED, MONO_AN, POLY_AN, NH4, randCompound, elementCount };
})();

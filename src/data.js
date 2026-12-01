/* ================= element data ================= */
const ELEM_RAW = 'H,Hydrogen,1.008|He,Helium,4.0026|Li,Lithium,6.94|Be,Beryllium,9.0122|B,Boron,10.81|C,Carbon,12.011|N,Nitrogen,14.007|O,Oxygen,15.999|F,Fluorine,18.998|Ne,Neon,20.180|Na,Sodium,22.990|Mg,Magnesium,24.305|Al,Aluminum,26.982|Si,Silicon,28.085|P,Phosphorus,30.974|S,Sulfur,32.06|Cl,Chlorine,35.45|Ar,Argon,39.948|K,Potassium,39.098|Ca,Calcium,40.078|Sc,Scandium,44.956|Ti,Titanium,47.867|V,Vanadium,50.942|Cr,Chromium,51.996|Mn,Manganese,54.938|Fe,Iron,55.845|Co,Cobalt,58.933|Ni,Nickel,58.693|Cu,Copper,63.546|Zn,Zinc,65.38|Ga,Gallium,69.723|Ge,Germanium,72.630|As,Arsenic,74.922|Se,Selenium,78.971|Br,Bromine,79.904|Kr,Krypton,83.798|Rb,Rubidium,85.468|Sr,Strontium,87.62|Y,Yttrium,88.906|Zr,Zirconium,91.224|Nb,Niobium,92.906|Mo,Molybdenum,95.95|Tc,Technetium,(98)|Ru,Ruthenium,101.07|Rh,Rhodium,102.91|Pd,Palladium,106.42|Ag,Silver,107.87|Cd,Cadmium,112.41|In,Indium,114.82|Sn,Tin,118.71|Sb,Antimony,121.76|Te,Tellurium,127.60|I,Iodine,126.90|Xe,Xenon,131.29|Cs,Cesium,132.91|Ba,Barium,137.33|La,Lanthanum,138.91|Ce,Cerium,140.12|Pr,Praseodymium,140.91|Nd,Neodymium,144.24|Pm,Promethium,(145)|Sm,Samarium,150.36|Eu,Europium,151.96|Gd,Gadolinium,157.25|Tb,Terbium,158.93|Dy,Dysprosium,162.50|Ho,Holmium,164.93|Er,Erbium,167.26|Tm,Thulium,168.93|Yb,Ytterbium,173.05|Lu,Lutetium,174.97|Hf,Hafnium,178.49|Ta,Tantalum,180.95|W,Tungsten,183.84|Re,Rhenium,186.21|Os,Osmium,190.23|Ir,Iridium,192.22|Pt,Platinum,195.08|Au,Gold,196.97|Hg,Mercury,200.59|Tl,Thallium,204.38|Pb,Lead,207.2|Bi,Bismuth,208.98|Po,Polonium,(209)|At,Astatine,(210)|Rn,Radon,(222)|Fr,Francium,(223)|Ra,Radium,(226)|Ac,Actinium,(227)|Th,Thorium,232.04|Pa,Protactinium,231.04|U,Uranium,238.03|Np,Neptunium,(237)|Pu,Plutonium,(244)|Am,Americium,(243)|Cm,Curium,(247)|Bk,Berkelium,(247)|Cf,Californium,(251)|Es,Einsteinium,(252)|Fm,Fermium,(257)|Md,Mendelevium,(258)|No,Nobelium,(259)|Lr,Lawrencium,(266)|Rf,Rutherfordium,(267)|Db,Dubnium,(268)|Sg,Seaborgium,(269)|Bh,Bohrium,(270)|Hs,Hassium,(277)|Mt,Meitnerium,(278)|Ds,Darmstadtium,(281)|Rg,Roentgenium,(282)|Cn,Copernicium,(285)|Nh,Nihonium,(286)|Fl,Flerovium,(289)|Mc,Moscovium,(290)|Lv,Livermorium,(293)|Ts,Tennessine,(294)|Og,Oganesson,(294)';
const EN_RAW = [2.20, null, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null, 0.93, 1.31, 1.61, 1.90, 2.19, 2.58, 3.16, null, 0.82, 1.00, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88, 1.91, 1.90, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, 3.00, 0.82, 0.95, 1.22, 1.33, 1.6, 2.16, 1.9, 2.2, 2.28, 2.20, 1.93, 1.69, 1.78, 1.96, 2.05, 2.1, 2.66, 2.6, 0.79, 0.89, 1.10, 1.12, 1.13, 1.14, 1.13, 1.17, 1.2, 1.2, 1.1, 1.22, 1.23, 1.24, 1.25, 1.1, 1.27, 1.3, 1.5, 2.36, 1.9, 2.2, 2.20, 2.28, 2.54, 2.00, 1.62, 1.87, 2.02, 2.0, 2.2, 2.2, 0.79, 0.9, 1.1, 1.3, 1.5, 1.38, 1.36, 1.28, 1.13, 1.28, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3];
/* calculated atomic radii (pm), Clementi et al. 1967 — consistent set that follows textbook trends */
const RAD_RAW = [53, 31, 167, 112, 87, 67, 56, 48, 42, 38, 190, 145, 118, 111, 98, 88, 79, 71, 243, 194, 184, 176, 171, 166, 161, 156, 152, 149, 145, 142, 136, 125, 114, 103, 94, 88, 265, 219, 212, 206, 198, 190, 183, 178, 173, 169, 165, 161, 156, 145, 133, 123, 115, 108, 298, 253, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 208, 200, 193, 188, 185, 180, 177, 174, 171, 156, 154, 143, 135, 127, 120];
/* first ionization energy kJ/mol */
const IE_RAW = [1312, 2372, 520, 900, 801, 1086, 1402, 1314, 1681, 2081, 496, 738, 578, 787, 1012, 1000, 1251, 1521, 419, 590, 633, 659, 651, 653, 717, 763, 760, 737, 746, 906, 579, 762, 947, 941, 1140, 1351, 403, 550, 600, 640, 652, 684, 702, 710, 720, 804, 731, 868, 558, 709, 834, 869, 1008, 1170, 376, 503, 538, 534, 527, 533, 540, 545, 547, 593, 566, 573, 581, 589, 597, 603, 524, 659, 761, 770, 760, 840, 880, 870, 890, 1007, 589, 716, 703, 812, 899, 1037, 393, 509];
/* electron affinity, kJ/mol of energy RELEASED when a gaseous atom gains an electron; -1 = anion unstable (≈0 or negative) */
const EA_RAW = [73, -1, 60, -1, 27, 122, -1, 141, 328, -1, 53, -1, 42, 134, 72, 200, 349, -1, 48, 2, 18, 8, 51, 65, -1, 15, 64, 112, 119, -1, 41, 119, 78, 195, 325, -1, 47, 5, 30, 41, 88, 72, 53, 101, 110, 54, 126, -1, 37, 107, 101, 190, 295, -1, 46, 14, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 31, 79, 6, 104, 151, 205, 223, -1, 36, 35, 91, 136, 233, -1];
const NOBLE = [2, 10, 18, 36, 54, 86, 118];
const AUFBAU = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const LNUM = { s: 0, p: 1, d: 2, f: 3 };
const EXC = { 24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 }, 41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 }, 46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 }, 57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 }, 78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 }, 89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 }, 103: { '6d': 0, '7p': 1 } };
const METALLOIDS = new Set([5, 14, 32, 33, 51, 52]);
const NONMETALS = new Set([1, 2, 6, 7, 8, 9, 10, 15, 16, 17, 18, 34, 35, 36, 53, 54, 86, 85, 117, 118]);

const ELEMENTS = [null];
ELEM_RAW.split('|').forEach((s, i) => {
  const [sym, name, mass] = s.split(','); const Z = i + 1;
  ELEMENTS.push({ Z, sym, name, mass, massNum: parseFloat(mass.replace(/[()]/g, '')), en: EN_RAW[i] ?? null, rad: RAD_RAW[i] ?? null, ie: IE_RAW[i] ?? null, ea: EA_RAW[i] ?? null });
});
const BYSYM = {}; ELEMENTS.forEach(e => { if (e) BYSYM[e.sym] = e; });
/* position on the table: f-block row holds La–Lu and Ac–Lr */
ELEMENTS.forEach(e => {
  if (!e) return; const Z = e.Z;
  let p = 1; while (Z > NOBLE[p - 1]) p++;
  const start = p === 1 ? 1 : NOBLE[p - 2] + 1; const i = Z - start + 1;
  let g = null, frow = null, fcol = null;
  if (p === 1) g = Z === 1 ? 1 : 18;
  else if (p <= 3) g = i <= 2 ? i : i + 10;
  else if (p <= 5) g = i;
  else { if (i <= 2) g = i; else if (i <= 17) { frow = p; fcol = i - 3; } else g = i - 14; }
  e.period = p; e.group = g; e.frow = frow; e.fcol = fcol;
  e.block = frow ? 'f' : (g <= 2 || Z === 2) ? 's' : g >= 13 ? 'p' : 'd';
  e.kind = METALLOIDS.has(Z) ? 'metalloid' : NONMETALS.has(Z) ? 'nonmetal' : 'metal';
  e.cat = Z === 1 ? 'Nonmetal (hydrogen is unique)' : g === 1 ? 'Alkali metal' : g === 2 ? 'Alkaline earth metal' : g === 17 ? 'Halogen' : g === 18 ? 'Noble gas' : frow === 6 ? 'Lanthanide (inner transition metal)' : frow === 7 ? 'Actinide (inner transition metal)' : (g >= 3 && g <= 12) ? 'Transition metal' : g === 13 ? 'Boron group' : g === 14 ? 'Carbon group' : g === 15 ? 'Nitrogen group (pnictogens)' : 'Oxygen group (chalcogens)';
  e.catKey = Z === 1 ? 'other' : g === 1 ? 'alkali' : g === 2 ? 'alkearth' : g === 17 ? 'halogen' : g === 18 ? 'noble' : frow ? 'inner' : (g >= 3 && g <= 12) ? 'trans' : 'other';
});
/* ================= electron configurations ================= */
function configOf(Z) {
  let left = Z; const cfg = {};
  for (const s of AUFBAU) { if (left <= 0) break; const n = Math.min(CAP[s[1]], left); cfg[s] = n; left -= n; }
  if (EXC[Z]) Object.assign(cfg, EXC[Z]);
  return cleanCfg(cfg);
}
function cleanCfg(c) { const o = {}; AUFBAU.forEach(s => { if (c[s]) o[s] = c[s]; }); return o; }
function cfgCount(c) { return Object.values(c).reduce((a, b) => a + b, 0); }
function cfgEqual(a, b) { a = cleanCfg(a); b = cleanCfg(b); const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => a[k] === b[k]); }
function cfgText(c, sup = true, from = null) {
  return AUFBAU.filter(s => c[s] && (!from || !from[s] || from[s] !== c[s])).map(s => sup ? `${s}${supNum(c[s])}` : `${s}${c[s]}`).join(' ');
}
function cfgFull(c, sup = true) { return cfgText(c, sup); }
function nobleCoreFor(count) { let core = 0; for (const n of NOBLE) if (n < count) core = n; return core; }
function cfgShort(c, sup = true) {
  const total = cfgCount(c); const core = nobleCoreFor(total);
  if (!core) return cfgText(c, sup);
  const cc = configOf(core); const rest = {};
  AUFBAU.forEach(s => { const v = (c[s] || 0) - (cc[s] || 0); if (v > 0) rest[s] = v; });
  // if subtraction would be negative (ion with emptied core sublevels) fall back to full
  if (AUFBAU.some(s => (c[s] || 0) < (cc[s] || 0))) return cfgText(c, sup);
  const t = cfgText(rest, sup);
  return `[${ELEMENTS[core].sym}]${t ? ' ' + t : ''}`;
}
/* parse student input like "1s2 2s2 2p6" or "[Ne] 3s² 3p⁴". Returns {cfg, core, err} */
function parseCfg(str) {
  let s = String(str).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, ch => SUPD.indexOf(ch)).replace(/\^/g, '').replace(/[,;]/g, ' ').trim();
  const out = {}; let core = null;
  const m = s.match(/\[\s*(He|Ne|Ar|Kr|Xe|Rn)\s*\]/i);
  if (m) { core = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(); Object.assign(out, configOf(BYSYM[core].Z)); s = s.replace(m[0], ' '); }
  const re = /(\d)\s*([spdfSPDF])\s*(\d{1,2})(?![spdfSPDF])/g; let t, used = '';
  while ((t = re.exec(s))) {
    const k = t[1] + t[2].toLowerCase(); if (!AUFBAU.includes(k)) return { err: `${k} is not a real sublevel.` };
    out[k] = (out[k] || 0) + parseInt(t[3], 10); used += t[0];
  }
  const leftover = s.replace(re, '').replace(/\s+/g, '');
  if (leftover) return { err: `I couldn't read “${leftover}”. Write sublevels like 1s2 2s2 2p6.` };
  for (const k in out) if (out[k] > CAP[k[1]]) return { err: `${k} can hold at most ${CAP[k[1]]} electrons.` };
  return { cfg: cleanCfg(out), core };
}
/* ions: remove from highest n first (then highest l); add following Aufbau */
function ionConfig(Z, q) {
  const c = Object.assign({}, configOf(Z));
  if (q > 0) {
    for (let k = 0; k < q; k++) {
      const occ = Object.keys(c).filter(s => c[s] > 0).sort((a, b) => (+b[0] - +a[0]) || (LNUM[b[1]] - LNUM[a[1]]));
      c[occ[0]]--; if (!c[occ[0]]) delete c[occ[0]];
    }
  } else if (q < 0) {
    let add = -q;
    for (const s of AUFBAU) { if (!add) break; const room = CAP[s[1]] - (c[s] || 0); const n = Math.min(room, add); if (n > 0) { c[s] = (c[s] || 0) + n; add -= n; } }
  }
  return cleanCfg(c);
}
/* shorthand that writes a noble-gas-like ion as just [X] (Na⁺ = [Ne]) */
function ionShort(c) { const n = cfgCount(c); if (NOBLE.includes(n) && cfgEqual(c, configOf(n))) return `[${ELEMENTS[n].sym}]`; return cfgShort(c); }
function valenceE(e) {
  if (e.Z === 2) return 2;
  if (e.group && e.group <= 2) return e.group;
  if (e.group >= 13) return e.group - 10;
  return null;
}
function ionSym(sym, q) { return `${sym}${q ? `<sup>${chargeStr(q)}</sup>` : ''}`; }
const COMMON_IONS = { H: [1, -1], Li: [1], Na: [1], K: [1], Rb: [1], Cs: [1], Be: [2], Mg: [2], Ca: [2], Sr: [2], Ba: [2], Al: [3], Ga: [3], N: [-3], P: [-3], O: [-2], S: [-2], Se: [-2], F: [-1], Cl: [-1], Br: [-1], I: [-1], Fe: [2, 3], Cu: [1, 2], Zn: [2], Ag: [1], Ni: [2], Co: [2, 3], Mn: [2], Cr: [3], Sc: [3], Ti: [4], Sn: [2, 4], Pb: [2, 4] };
/* Lewis dot symbol SVG for an element with v valence dots (Hund-style: singles first) */
function lewisDotSVG(sym, v, size = 90, opts = {}) {
  const c = size / 2, r = size * 0.33, d = size * 0.07;
  const sides = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const counts = [0, 0, 0, 0];
  if (v === 2 && opts.pairFirst) counts[0] = 2;
  else for (let k = 0; k < v; k++) counts[k < 4 ? k : k - 4]++;
  let dots = '';
  sides.forEach(([sx, sy], i) => {
    const n = counts[i]; const px = c + sx * r, py = c + sy * r;
    const offs = n === 2 ? [-1, 1] : n === 1 ? [0] : [];
    offs.forEach(o => { const ox = sy !== 0 ? o * d * 1.4 : 0, oy = sx !== 0 ? o * d * 1.4 : 0; dots += `<circle cx="${px + ox}" cy="${py + oy}" r="${d * 0.7}" fill="${opts.dotColor || 'currentColor'}"/>`; });
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="color:var(--fg)"><text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="${size * 0.32}" font-weight="700" fill="currentColor" font-family="var(--f-display)">${sym}</text>${dots}</svg>`;
}
const UNITS = [];
/* quiz pool helper: static MCQ factory. First choice listed is the correct one. */
const S = (q, choices, explain) => () => MC(q, choices, explain);

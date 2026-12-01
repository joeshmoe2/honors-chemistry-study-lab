# Honors Chemistry Study Lab

An interactive, single-page study site for a high school honors chemistry class. Every unit has a Key Ideas summary, hands-on tools, a flashcard deck, and a randomized 10-question quiz with a worked explanation for every answer. A Mixed Review quiz pulls from all units.

The whole site is one self-contained HTML file: no login, no server, no build step needed to use it. It works offline and on phones.

**To use it:** open [`index.html`](index.html) in any browser.

## Units

| Unit | Topic | Tools |
|---|---|---|
| 1 | Matter and Change | classify matter, particle diagrams, physical vs. chemical, separation methods, endo/exo, element symbols, CER builder |
| 2 | Atomic Theory & Nuclear Chemistry | model timeline, gold foil sim, cathode ray tube, atom builder, notation drill, average atomic mass, radiation sim |
| 3 | Electrons and the Periodic Table | orbital filling, configuration practice, interactive periodic table, trend heat map, “which is bigger?”, rank game, isoelectronic finder, sublevel quiz |
| 4 | Phase Changes, Heat & Phase Diagrams | heating/cooling curve, multi-step heat calculator, specific heat demos, calorimetry lab, vapor pressure curves, particle sim, six transitions, water phase diagram, path tool, water vs. CO₂, random diagram quiz, concept questions |
| 5 | Chemical Bonding | valence electrons, Lewis structure builder, ionic transfer animation, electronegativity, ionic/covalent/both, 3D VSEPR viewer, polarity checker |
| 7 | Nomenclature | decision tree, polyatomic ion trainer, criss-cross builder, Roman numeral detective, name ↔ formula practice, prefix builder, acid namer, common-mistakes spotter |

Practice problems are generated with new numbers or compounds each time. Numeric answers are accepted within ±2%. Progress (questions tried and correct per unit) is saved in the student’s own browser.

## Sign-ins and teacher panel (optional)

The GitHub Pages site can have student sign-ins and a teacher panel, using a free Firebase project you own. Students need no approval; teacher accounts must be approved by the site owner. Setup steps: [SETUP-ACCOUNTS.md](SETUP-ACCOUNTS.md). Until `src/firebase-config.js` is filled in, the site works exactly as before, with no sign-ins. Access rules: [`firestore.rules`](firestore.rules). If you change the rules, re-run their tests (needs Node and Java): `npm --prefix tests install && npm --prefix tests test`.

## Editing

The site is built from the files in [`src/`](src):

| File | Contents |
|---|---|
| `style.css` | all styles and the color tokens (light and dark themes) |
| `core.js` | shared engine: quizzes, drills, flashcards, drag-and-sort, progress |
| `data.js` | element data, electron configurations, periodic trends |
| `u1.js` … `u7.js` | one file per unit (see note below) |
| `app.js` | dashboard, unit pages, Mixed Review, routing |
| `firebase-config.js` | Firebase settings (empty = sign-ins off) |
| `accounts.js` | sign-in, account page, teacher panel (GitHub Pages build only) |
| `build.py` | inlines everything into `index.html` |

After editing, rebuild:

```bash
python3 src/build.py
```

That rewrites `index.html` at the repo root. It needs only Python 3 and has no dependencies.

### Notes

- **File names vs. unit numbers.** `u4.js` is **Unit 5: Chemical Bonding** and `u5.js` (with `u6.js`, phase diagrams, merged into it) is **Unit 4: Phase Changes, Heat & Phase Diagrams**. The internal ids stayed fixed when the units were renumbered so that saved student progress and old links keep pointing at the right topic. The number shown on the site comes from `num:` at the bottom of each unit file.
- **Temporarily hidden topics.** In `src/u4.js`, `SHOW_HYB_SIGPI` (hybridization and σ/π bonds) and `SHOW_ANGLES` (bond angles) are set to `false`. Set either to `true` and rebuild to bring it back.
- **Unit 5 constants.** The heat tools default to the class packet values (c(water) 4.18, c(ice) 2.06, c(steam) 2.02 J/g·°C; ΔH_fus 334, ΔH_vap 2260 J/g). Students can switch presets in the ⚙ Constants panel.
- **Nomenclature conventions.** Carbide is treated as C⁴⁻ per the class packet. Polyatomic ions follow the class list exactly, plus phosphite in the acid tools only.

## Deep links

Add a hash to the page address to open a specific place, e.g. `index.html#u7-practice`. Use the internal ids: `#u1`…`#u7`, `#u7-quiz`, `#mixed`.

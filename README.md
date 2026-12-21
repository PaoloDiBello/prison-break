# Prison Break

[![Verify model and site](https://github.com/PaoloDiBello/prison-break/actions/workflows/verify.yml/badge.svg)](https://github.com/PaoloDiBello/prison-break/actions/workflows/verify.yml)
[![Publish to GitHub Pages](https://github.com/PaoloDiBello/prison-break/actions/workflows/pages.yml/badge.svg)](https://github.com/PaoloDiBello/prison-break/actions/workflows/pages.yml)

**How AI can actually shrink the prison population: a sourced, interactive strategy dossier with a Facility Simulation you can play, a Backcast that flips the question, a 50-state opportunity atlas, a 224-system World Prison Brief explorer, an honest ceiling for AI, and a one-page brief maker.**

**[Open the live dossier](https://paolodibello.github.io/prison-break/)** · **[Open the back office](https://paolodibello.github.io/prison-break/back-office.html)**

U.S.-focused, with global comparisons. Data current as of **December 21, 2026**. Version 1.2.

> ### Early prototype, built with AI. To be improved with stronger AI models.
>
> This project was produced in a few sessions with AI coding models. It is a real, working draft: sourced data, deterministic models, tests, and a static site that runs offline. It is not a finished product. The prose, the interface, and the code still have rough edges, and some model assumptions are untested. We publish it as-is so the work can be read, used, and challenged. We plan to rebuild and improve it with stronger AI models in the future. Do not treat it as a final authority.

![Prison Break cover](assets/og-card.png)

No build step. No dependencies. No trackers. No network calls. Serve the folder with any static server and it runs. (The page scripts are ES modules, so a browser needs HTTP; a double-click on `index.html` will not load them.)

**Contents:** [Why I started this](#why-i-started-this) · [What this is](#what-this-is) · [Screenshots](#screenshots) · [The answer in five lines](#the-answer-in-five-lines) · [What you can do](#what-you-can-do-on-the-site) · [Facility Simulation and Backcast](#the-950k-question-facility-simulation--backcast) · [Global prison systems](#global-prison-systems-world-prison-brief-section-06) · [Run it](#run-it-locally) · [Project layout](#project-layout) · [Verify it](#verify-it) · [Sources](#sources) · [Limits](#limits) · [Rough edges and what comes next](#status-rough-edges-and-what-comes-next) · [Contributing and license](#contributing-license-and-citing)

---

## Why I started this

> The working question: *Can AI help us get to a society with fewer prisoners and fewer prisons, where people are behaving well — and if so, what should we push on the AI front?*

I started this project because that question gets two loud answers, and neither one is useful. One side promises that AI will fix the prison system. The other side says AI will only make prisons stronger. I wanted a third answer: a sourced one that puts a number on what AI can and cannot do.

Three gaps made me build it:

- **No one put a ceiling on AI.** Most "AI for good" lists stop at a list of ideas. They do not say how many people the direct AI tools could actually free. So this project starts bottom-up from the levers that exist and counts them. The answer — under 7% — is smaller than the hype and more useful than opinion.
- **The argument needed to be playable, not only readable.** A static paper lets you nod or disagree. A board lets you argue with the math: drag the sliders, pick a target, see which policy step does the heavy lifting, and export the result with every assumption attached.
- **The view from inside a prison was missing.** People who work in a prison see the bottlenecks, the paperwork, and the exits that fail every day. Too little of that knowledge reaches the public debate. This project treats an insider who works in a prison as its rarest asset, used safely: ground truth about the system, never names, case files, or surveillance.

The test I set for everything is one question: **does it open an exit, or does it build a better cell?** That test sets what the project pushes (record clearance, education, reentry, public defense), what it pilots with care, and what it refuses outright (risk prediction, surveillance, autonomous liberty decisions).

---

## What this is

Most "AI for good" pages stop at a list of ideas. This dossier does four things instead:

- **It puts a number on the limit.** A bottom-up impact model counts the four direct AI levers and shows that they top out under 7% on their own. Then it shows the policy step that actually moves the number.
- **It lets you argue with the math, nationally or at home.** The Facility Simulation and Backcast turn "what would it take?" into a ten-year board you can drag, share as a URL, and export as a decision memo with every assumption attached. Pick the United States or any of the 50 states and D.C. from the jurisdiction menu; the same engine rescales to that state's PPI 2026 confined population. The 50-state opportunity atlas then puts every jurisdiction on one screen and exports the whole table as a CSV.
- **It ships a tool people can use today.** The brief builder ("Make the case") writes a tailored, sourced, print-ready one-page brief for a legislator, journalist, funder, or facility leader. A separate back-office case builder turns a local baseline into a costed package and a decision memo.
- **It draws red lines.** Eight things this project refuses to support (predicting "future criminals" from faces or voices, autonomous liberty decisions, AI-driven discipline, always-on cell surveillance, and more). Every tool is judged by one test: **does it open an exit, or does it build a better cell?**

Everything runs in your browser. Nothing you type or enter leaves your computer.

---

## Screenshots

All screenshots are taken from the live site by `node scripts/screenshots.mjs` (headless browser, no dependencies).

**The goal, in one screen (hero).** 1,900 dots, each = 1,000 people. The page plays Today → AI alone → Reform + AI → 2035 Goal by itself.

![Hero: the goal in one screen](docs/screenshots/hero.png)

| Facility Simulation + Backcast | Backcast: pick a target, get the policy ask |
|---|---|
| ![Facility Simulation board with the Transform preset](docs/screenshots/facility.png) | ![Backcast panel for a 950,000 target](docs/screenshots/backcast.png) |
| **50-state opportunity atlas** (a schematic grid, not a map) | **Global at scale: World Prison Brief** |
| ![50-state opportunity atlas](docs/screenshots/atlas.png) | ![World at a glance: 224 prison systems](docs/screenshots/global.png) |
| **Benchmark calculator** | **Explorer: search, filter, and sort 224 systems** |
| ![Benchmark the U.S. against Norway](docs/screenshots/benchmark.png) | ![World Prison Brief explorer table](docs/screenshots/explorer.png) |
| **Brief builder** ("Make the case") | **Back office: case builder and weekly tracker** |
| ![One-page brief builder](docs/screenshots/brief.png) | ![Back office case builder](docs/screenshots/back-office.png) |

---

## The answer in five lines

1. **AI alone has a ceiling under 7%.** Even at full reach and full effect, the four direct AI levers the model can count bottom-up (correctional education, reentry navigation, record clearance, pretrial reduction) reach roughly **17,000–129,000 fewer people confined** (about 1%–7% of nearly 2 million).
2. **Policy does the heavy lifting; AI makes it feasible and faster.** Adding 12% policy-driven decarceration to central AI levers reaches **≈289,000 fewer people (−15.2%)**; a 10-year transform path (30% policy + high AI) reaches **≈699,000 fewer (−36.8%)** (699,083 in the hero). AI's direct share is about a fifth.
3. **Push exits, refine pilots, refuse surveillance.** Eight initiatives to push now, five guarded pilots, eight bright red lines.
4. **The money is real but secondary.** Indicative annual corrections savings: **$17.6B** on the reform path, **$42.6B** on the transform path; direct AI levers account for **$3.7B–$7.9B** of that (gross averages, not net of program costs).
5. **An insider who works in a prison is the rarest asset in this project.** Use that access for ground truth about bottlenecks, programs, rules, and aggregate data, never for names, case files, or surveillance. The playbook is in [`docs/03-field-guide.md`](docs/03-field-guide.md).

All model outputs are **illustrative scenario arithmetic from stated assumptions, not forecasts**, and nothing here is legal advice.

---

## What you can do on the site

| Section | What it does |
|---|---|
| **The goal (hero)** | 1,900 dots, each = 1,000 people; auto-plays four scenarios; Play/Pause, or click a step. |
| **01 · 60-second version** | The whole case on one screen. |
| **02 · Facility Simulation + Backcast** | Ten-year stock-flow board: four presets, eight sliders plus a locked guardrail, 190-cell facility view, timeline, live math, Backcast solver with Apply, URL state, and an HTML/Markdown decision memo. The jurisdiction menu runs the same board for all 50 states and D.C. |
| **02 · 50-state opportunity atlas** | Schematic tile grid and a sortable table for 50 states and D.C. (not a geographic map). Click any tile, row, or insight to load that state's board; download 29 columns as CSV. |
| **04 · Numbers** | Population groups, money, recidivism, and a 15-country peer table from Section 06. |
| **06 · Global at scale** | World Prison Brief explorer: six stat tiles, six computed findings, benchmark calculator, search, region chips, sortable columns, bar colors, and links to all 224 WPB profiles. |
| **13 · Live impact model** | Bottom-up static model: move policy and lever sliders, see beds avoided, savings, and the bridge from 1.9M to your scenario. |
| **18 · 20-year future simulator** | Separate year-by-year model with five macro forces and a "Two lenses" panel that explains why the engines deliberately do not match one-for-one. |
| **C · One person's journey** | Toggle five levers and see days confined and odds of return change. |
| **D · Brief builder** | Audience and focus, optional local count, then print, copy, or download the one-page brief as Markdown. |
| **19 · Back office** ([`back-office.html`](back-office.html)) | A standalone adoption case builder. Start from U.S. national figures or any state's totals, load a dossier scenario, pick evidence-ranked levers, and see people freed, bed cost avoided, net return, break-even, and cost per person freed. The **Facility Operations Tracker** tab holds weekly operations: your own facility count and targets, one saved entry per day, a status, a net-change chart, a copyable week report, and a CSV export. |
| **20 · Sources** | Every claim, linked. |

Every board is shareable by URL, every number is one click from its arithmetic (**Show the math** and **Show the Backcast math**), and **Apply this policy package** writes the Backcast solution back onto the board. **Copy link** copies the scenario. **Download decision memo** saves a self-contained, print-ready HTML file and a Markdown twin with the verdict, assumptions, Backcast result, ten-year path, and sources. A state memo adds "The state starting point" section, the PPI 2026 state source, and the scaling caveats. A state URL looks like `?st=tx` (`&st=<id>` also works; full state names, `state`, `jur`, and `US`/`national` are accepted).

---

## The 950K question: Facility Simulation + Backcast

The flagship interactive is a ten-year stock-flow board with one question: **today 1,900,000 people are confined; what does it take to get to 950,000 by year 10?** It is calibrated so the all-off board holds flat: 456,000 admissions a year, 2.5-year average stay, 760,000 releases a year, and 304,000 returns at 40% recidivism. Each slider is **percent adoption** of one of eight solutions (plus a ninth guardrail locked at 0%). The engine is deterministic arithmetic; every number below is reproduced by `node scripts/verify-model.mjs`.

| Board | What is on | Confined after 10 years | Freed | Gross savings / yr | Goal (950,000) |
|---|---|---:|---:|---:|---|
| **Reset** | Nothing | 1,900,000 | 0 | $0 | Not solved |
| **Reform** | Bail 50% · Diversion 45% · Reentry 40% | 1,602,815 | 297,185 (15.6%) | $17.83B | Not solved |
| **Transform** | Broad package, 60%–80% across seven levers | 958,766 | 941,234 (49.5%) | $56.47B | Just misses (8,766 over) |
| **Max all** | Every non-guardrail lever at 100% | 707,784 | 1,192,216 (62.7%) | $71.53B | Solved in year 5 |

**Backcast flips the question.** Pick a year-10 target (700,000–1,900,000, step 10,000; default 950,000). The two AI-enabled levers (record clearance and AI tutoring) are held at 100%, post-labor economics stays where you left it on the board, surveillance AI stays refused, and the engine finds the smallest uniform whole-number adoption `p` for all five policy levers (bail, diversion, defense, sentencing, reentry) that lands at or below the target.

- **950,000 at post-labor 0%:** reachable at **p = 97%**, landing at **945,486** (954,514 freed, $57.27B/yr gross). AI-enabled levers alone land at **1,720,988**. At 96% the board is still 2,458 over.
- **950,000 at post-labor 60%:** reachable at **p = 75%**, landing at **948,172**, the same goal with a lower policy ask.
- **700,000 at post-labor 0%:** **not reachable** with this backdrop; the closest is **924,686** at 100% policy. Apply is disabled instead of pretending.
- **1,800,000 at post-labor 0%:** **already met** at p = 0%.

**Bring it home: all 50 states and D.C.** The jurisdiction menu runs the same ten-year engine for any state. Each state board starts from that state's confined count in PPI's *Punishment Beyond Prisons 2026* state appendix (April 2026): state prisons, federal prisons apportioned to the state, local jails, Indian Country jails, youth facilities, and involuntary commitment. It rescales admissions, the half goal, savings, the Backcast target grid, the memo, and the share link. A state brief shows the composition bar, share of the U.S. total, confined people per 100,000 residents, and probation/parole counts.

**What state mode does and does not do.** It is explicit scaling, not a state forecast. The starting confined count comes from PPI; annual admissions are scaled as `456,000 × confined ÷ 1,900,000`; and the national 2.5-year average stay, 40% recidivism rate, $0.60B-per-10,000-freed savings rate, and all eight lever effects are held constant. **State-specific sentencing, stay lengths, return rates, and costs are not modeled.** PPI's state appendix also mixes reference dates across systems (2023–2026), so a state total is a composite, not a single-day snapshot.

| State board | Confined (PPI 2026) | Half goal | Reform | Transform | Max all | Backcast at half goal |
|---|---:|---:|---:|---:|---:|---|
| **Texas** | 248,287 | 124,000 | 209,452 ($2.33B) | 125,289 ($7.38B; misses by 1,289) | 92,491 ($9.35B; year 5) | Reachable, p = 97% → 123,554; AI-only 224,894 |
| **California** | 167,622 | 84,000 | 141,404 ($1.57B) | 84,584 ($4.98B; misses by 584) | 62,442 ($6.31B; year 5) | Reachable, p = 97% → 83,413; AI-only 151,829 |
| **Florida** | 150,809 | 75,000 | 127,220 ($1.42B) | 76,100 ($4.48B; misses by 1,100) | 56,179 ($5.68B; year 5) | Reachable, p = 98% → 74,494; AI-only 136,600 |

**The 50-state opportunity atlas.** Below the board sits a schematic tile grid (one tile per state and D.C. in a fixed 11-column layout, **not a geographic map**) plus a sortable table, written insights, and a one-click CSV. Each tile runs all four board presets and the half-goal Backcast through `stateAtlas()` in `assets/model.js`, so every number is computed from PPI 2026 rows and the shared engine, never hardcoded.

- **Totals:** the 51 state half goals add up to **936,539 freed**, **98.6%** of the 950,000 national goal, worth **$56.19B** a year in illustrative gross savings. The five largest state prizes (Texas, California, Florida, Georgia, Ohio) account for **39.1%**.
- **Scale:** the state rows total **1,883,499** confined (PPI's national row is 1,884,871), with **5,495,425** people under correctional control when confined, probation, and parole are combined.
- **Presets:** the Transform package reaches the half goal in **18 of 51** jurisdictions; the Max board reaches every half goal by year 5. The Backcast half goal is reachable in all 51 boards (76% policy adoption in West Virginia up to 100% in Nevada and South Carolina).
- **CSV:** `prison-break-state-opportunity-atlas.csv` has **29 columns** and 51 rows (PPI components, population, rates, half goal, freed and savings at goal, preset and Backcast results, and a source note on every row), generated in the browser and never uploaded.
- The atlas is a scaled national model, not a state forecast. The tile grid is a schematic for scanning and keyboard access, not a map.

---

## Global prison systems (World Prison Brief, Section 06)

Section 06 (`#global`) is a computed explorer of the **224 prison systems** in the World Prison Brief "highest to lowest" table, accessed December 21, 2026. Every derived figure is calculated in the browser from the 224 rows in `assets/data.js` (`global`); nothing is precomputed in the data.

- **World at a glance.** Six stat tiles: 224 systems, **11,459,514** people in prison, the U.S. share of those prisoners (**16.0%**), the U.S. share of the implied population (**4.2%**), the U.S. rate (**542** per 100,000, 4th of 224), and the U.S. rate against the median of 15 rich democracies (**5.53×**). "World" means the systems WPB lists, not every country or territory; national population is implied from each system's reported prison population and rate.
- **Six computed findings.** U.S. position, small systems at the top of the rate table (El Salvador, 1,659 per 100,000), rich democracies (peer median 98; only New Zealand is above 200), crowding, pretrial detention, and regional shares. Each card is generated from the same rows.
- **Benchmark calculator.** Pick any of the 224 systems, or one of seven quick picks (Norway, Japan, Germany, Canada, England & Wales, Brazil, El Salvador). It holds the U.S. population constant and swaps in that system's rate: at Norway's 54 per 100,000 the U.S. would hold about **182,693** people instead of 1,833,700 (**1,651,007 fewer**, a 90.0% reduction). **Show the math** prints the arithmetic. The chosen benchmark is saved as `?wpb=<id>` in the URL.
- **Explorer.** Search by country or region, filter with region chips that show counts (Europe 57, Africa 55, Asia 31, Caribbean 23, Oceania 21, South America 13, Middle East 12, Central America 8, Northern America 4), sort any column (missing values sort last, `aria-sort` updates), recolor the bar column across five measures, and choose **Benchmark** on any row. System names link to their WPB country profiles in a new tab; the link icon is drawn in CSS, and screen readers hear "opens in new tab". The U.S. row is highlighted.
- **Section 04 peer table.** The compact table in Numbers compares the U.S. with 15 rich democracies (median 98; at that median the U.S. would hold **331,555** people, **1,502,145 fewer**, 81.9%) and links to Section 06.

**Caveats shown on the page.** WPB reference dates, definitions, and estimates vary by system, so the table is a compilation, **not a single-day world census**; ten rows are marked "est." because WPB publishes them as estimates; a dash means WPB does not list the value. Benchmark math is illustrative arithmetic, **not a forecast**.

The model functions behind these panels are `globalSummary`, `globalValue`, `globalMedian`, `globalRank`, `globalRanks`, `globalRegions`, `globalTop`, `globalPeers`, `globalBenchmark`, `globalNorm`, `globalFilter`, and `globalSort` in `assets/model.js`.

---

## Run it locally

All charts, filters, simulations, and memo downloads are local and need no network. Serve the folder (the page scripts are ES modules, which browsers load only over HTTP):

```bash
python -m http.server 8000
# then open http://localhost:8000/index.html (dossier) or /back-office.html
# useful deep links: /index.html#global  /index.html#brief  /index.html?st=tx#systemsim  /index.html?wpb=norway#global
```

---

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The dossier: 20 numbered sections and two lettered gates. |
| `back-office.html` | Standalone case builder and weekly operations tracker. |
| `assets/data.js` | **Single source of truth** (`window.PB_DATA`): every number, source, card, prediction, roadmap step, brief text, Facility lever/preset/jurisdiction, World Prison Brief row (`global`, plus the 15-system `globalPeers` set), and model default. Edit this and the page updates. |
| `assets/model.js` | **Pure deterministic math, no DOM or network.** UMD module: `window.PB_MODEL` in the browser, `module.exports` in Node. Facility Simulation (`runFacility`, `backcast`, `jurisdictionBoard`, `stateMetrics`, `stateAtlas`, …), static impact model (`staticImpact`), 20-year simulator (`simulateDynamics`, …), and WPB comparisons (`globalSummary`, `globalBenchmark`, …). |
| `assets/site-main.js` | Module entry for `index.html`. Loads after `data.js` and `model.js`, then starts each part in order. |
| `assets/site-util.js` | Shared browser helpers: `el`, `esc`, number formats. |
| `assets/site-dossier.js` | Dossier rendering: findings, numbers, peer table, portfolio, static impact model (Section 13), 20-year simulator (Section 18), predictions, roadmap, field kit, sources, scroll nav, print expansion, and the Section 06 World Prison Brief panels (`?wpb=` state). |
| `assets/site-facility.js` | Facility Simulation + Backcast UI (Section 02): jurisdiction selector, presets, sliders, facility cells, timeline SVG, math, Backcast, atlas, URL state, memos. |
| `assets/site-journey.js`, `assets/site-nav.js` | Person journey (Section C); sections menu with search. |
| `assets/hero.js`, `assets/hero.css` | Goal hero: dot animation, ticking counters, auto-play of four scenarios. |
| `assets/brief.js`, `assets/brief.css` | Brief builder: audience/focus logic, local scaling, copy, Markdown download, print. |
| `assets/styles.css` | Layout system, Facility (`fs-*`), World Prison Brief (`wpb-*`), Two lenses, CSS external-link icon, responsive rules (1080/880/640 px), reduced motion, print. No external fonts. |
| `assets/bo-*.js`, `assets/back-office.css` | Back-office modules: state, compute, render, store, entry, and styles. |
| `assets/og-card.png` | 1200×630 social preview card referenced by `og:image` (regenerated by the screenshot script). |
| `docs/01-executive-brief.md` | Two-page brief: findings, numbers, model results, what to push, predictions, 12-month plan. |
| `docs/02-impact-model.md` | Every formula, constant, assumption, preset result, state scaling rule, sensitivity check, and caveat behind the three engines, plus the world comparison and atlas methods. |
| `docs/03-field-guide.md` | Insider playbook: ethics and safety, question guide, data request menu, pilot menus, red flags, first month. |
| `docs/04-insider-one-pager.md` | Plain-language leave-behind for a first conversation. |
| `docs/05-demo-script.md` | Seven-minute walkthrough, 60-second version, recovery tips, likely questions. |
| `docs/screenshots/` | README screenshots, generated by `scripts/screenshots.mjs`. |
| `exports/` | Printable PDF editions: executive brief, impact model, field guide, insider one-pager, and dashboard. |
| `scripts/verify-model.mjs` | Dependency-free Node test suite (**219 checks**): Facility anchors, Backcast reference cases, state boards, 51 board invariants, atlas totals, WPB totals/peers/benchmarks/filters/sorts, static presets, 20-year scenarios, data integrity. |
| `scripts/audit.mjs` | Static integrity audit (**333 checks**): files, IDs and ARIA references, anchors, section numbering, Facility hooks, assets, no remote scripts or trackers, CSS balance, JS parsing/network bans, docs links, PDF headers, versions, CI wiring, glyph policy. |
| `scripts/browser-smoke.mjs` | Real-browser end-to-end check in headless Chrome/Edge/Chromium via the DevTools protocol (Node 22+, no dependencies, **108 checks**): presets, sliders, keyboard tabs, Backcast, Apply, URL restore, memos, state mode, atlas, WPB explorer, light/dark, 390 px layout, console cleanliness. Skips cleanly with exit 0 if no browser is installed. |
| `scripts/screenshots.mjs` | Regenerates `docs/screenshots/*.png` and `assets/og-card.png` from the running site. |
| `scripts/build-exports.ps1` | Regenerates the PDF exports from `docs/` and the dashboard sources (PowerShell 7, `pwsh`). |
| `.github/workflows/` | `verify.yml` runs the three checks on every push and pull request; `pages.yml` deploys the static site to GitHub Pages. |
| `prisons-ai-strategy.md` | Long-form background analysis: premise test, complexity map, portfolio, governance, metrics, 12-month agenda. |
| `CITATION.cff`, `CONTRIBUTING.md`, `LICENSE`, `LICENSE-CONTENT` | Citation metadata, contribution rules, MIT code license, CC BY 4.0 content license. |

Companion docs are Markdown; open them in any viewer or on GitHub.

### How the code works

- **One copy of each formula.** `assets/model.js` holds every calculation. Cards, tables, charts, memos, and the Node tests all call the same functions. The UI files hold no formulas of their own.
- **Data, not markup.** `assets/data.js` is the single data file. Adding a source means adding its `id` there and referencing it; the Sources section and every citation update.
- **No build, no backend.** Plain HTML, CSS, and ES modules. The only network requests are the user's own clicks on source links. State is kept in the URL (`?fs=…&bc=…&st=…&wpb=…`) and, for the tracker, in `localStorage`.
- **Tests guard the numbers.** `verify-model.mjs` fails if a stated anchor moves; `audit.mjs` fails if the HTML, docs, exports, or versions drift apart; `browser-smoke.mjs` drives a real browser through the main flows.
- **Glyph policy.** No emoji in the interface. External links use a CSS-drawn icon plus screen-reader text, not a text arrow. Arrows → ← ↑ ↓ are allowed in prose.

After editing, open `index.html` and confirm the cover, charts, Facility Simulation, and brief builder still render, then run the checks below. If you change a computed result, update the matching tables in `docs/01-executive-brief.md` and `docs/02-impact-model.md`, and rebuild the PDFs and screenshots.

**Never put interview notes, names, or anything identifying an insider or an incarcerated person in `data.js`.** It is a public file.

---

## Verify it

No `npm install` step. Every check uses Node built-ins (Node 22+ recommended; `browser-smoke.mjs` needs Node 22 for the global `WebSocket`).

```bash
node scripts/verify-model.mjs      # engine math, anchors, Backcast, state boards, atlas, World Prison Brief, 20-year forces, data
node scripts/audit.mjs             # static site integrity, links, assets, docs, versions, CI, PDFs
node scripts/browser-smoke.mjs     # real-browser end-to-end check (national + state + atlas + global explorer)
node scripts/screenshots.mjs       # refresh docs/screenshots/*.png and assets/og-card.png (optional)
```

Expected: **219** model checks, **333** audit checks, and **108** browser checks when a Chromium-based browser is available.

- `verify-model.mjs` and `audit.mjs` run anywhere Node runs.
- `browser-smoke.mjs` and `screenshots.mjs` look for Chrome, Edge, Chromium, or Brave (or set `PB_BROWSER` to an executable path). Pass `--verbose` for one line per check and `--shots` to save QA screenshots to the OS temp directory. If no browser is found, they print `SKIP` and exit 0.
- All three checks run on every push and pull request in [`.github/workflows/verify.yml`](.github/workflows/verify.yml) (Node 22; GitHub's Ubuntu runners include Chrome). The badge at the top shows the latest result.

---

## Sources

All figures are linked from the dashboard and listed in the Sources section. Primary references:

1. Prison Policy Initiative, *Mass Incarceration: The Whole Pie 2026*: https://www.prisonpolicy.org/reports/pie2026.html
2. Prison Policy Initiative, *Following the Money of Mass Incarceration 2026*: https://www.prisonpolicy.org/reports/money2026.html
3. Prison Policy Initiative, *Punishment Beyond Prisons 2026: Incarceration and Supervision by State* (April 2026): https://www.prisonpolicy.org/reports/correctionalcontrol2026.html
4. Prison Policy Initiative, *States of Incarceration: The Global Context 2024*: https://www.prisonpolicy.org/global/2024.html
5. Prison Policy Initiative, "Nevada's Prison Commissioners greenlight mail scanning despite lack of evidence as required by law" (Dec. 10, 2026): https://www.prisonpolicy.org/blog/2026/12/10/nevada-mail-scanning/
6. World Prison Brief, Institute for Crime & Justice Policy Research: https://www.prisonstudies.org/highest-lowest
7. RAND Corporation, *Evaluating the Effectiveness of Correctional Education: A Meta-Analysis of Programs That Provide Education to Incarcerated Adults* (RR-266, 2013): https://www.rand.org/pubs/research_reports/RR266.html
8. ProPublica, *Machine Bias* (May 23, 2016): https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing
9. EU Artificial Intelligence Act, Article 5 (prohibited practices): https://artificialintelligenceact.eu/article/5/
10. EU Artificial Intelligence Act, Annex III (high-risk systems): https://artificialintelligenceact.eu/annex/3/
11. NIST AI Risk Management Framework: https://www.nist.gov/itl/ai-risk-management-framework

---

## Limits

- **The Facility Simulation (Section 02) is deterministic scenario arithmetic, not a forecast.** It runs ten fixed annual steps with adoption held constant for the whole horizon (no phase-in, no ramp, no behavioral response), treats lever effects as additive on flow rates, and shades whole cells of 10,000 people so the facility view is rounded. Its 456,000 admissions, 760,000 releases, 304,000 returns, 2.5-year stay, and 40% recidivism are stated calibration assumptions so the all-off board holds flat; they are not independent estimates. Savings are gross system averages, not a marginal cost and not net of program costs.
- **State boards are scaled, not localized.** The jurisdiction menu replaces the national starting confined count with PPI's *Punishment Beyond Prisons 2026* state figure and scales admissions and the goal. Average stay, recidivism, lever effects, and the savings rate remain national assumptions. It does **not** model state-specific sentencing, time served, return rates, or costs. PPI's state appendix mixes reference dates by system (2023–2026), so a state total is a composite, not a single-day count. The 51 state rows sum to 1,883,499 confined, while the report's national total row is 1,884,871.
- **The static impact model (Section 13) is static, additive, and undiscounted.** It ignores phase-in, program costs, safety benefits, victim-repair value, and feedback loops; its constants are national aggregates.
- **The 20-year future simulator (Section 18) is still deterministic scenario arithmetic.** Forces ramp linearly to full adoption by year 20; effects are stated assumptions. **Three engines, three lenses: they do not reconcile one-for-one** (the Facility board calibrates 456,000 admissions and 40% recidivism, the static model uses 472,300 admissions and 465,000 held pretrial, and the simulator splits 1.2M prison and 700,000 jail with a 30% base return rate). The Two lenses panel explains this on the page; `docs/02-impact-model.md` lays out the differences.
- **World Prison Brief data is a compilation, not a single-day world census.** Reference dates, definitions, and estimates vary by system; ten rows are WPB estimates; national population is implied from reported prison population and rate. Benchmark math is illustrative arithmetic, not a forecast or a policy proposal.
- **The brief builder's local scaling assumes your jurisdiction looks like the national average.** It is proportional arithmetic, labeled as such, and meant to be replaced with local data.
- **Evidence is thin in places.** Only correctional education has a strong causal evidence base (and that is for in-person correctional education, not AI tutoring specifically). Most lever and macro effects are stated assumptions meant to be tested and replaced.
- **Predictions are labeled forecasts with confidence levels**, written so they can be falsified.
- **Facts are current as of December 21, 2026** and should be re-verified against the sources before reuse.
- Nothing here is legal advice.

---

## Status, rough edges, and what comes next

This is a **working prototype, not a finished product**. The data anchors and test suite are solid; the presentation and the assumptions still need work.

**What is solid**

- Public data is anchored to named sources, and `verify-model.mjs` fails if a stated anchor drifts.
- All calculations live in one pure module shared by the browser and the tests.
- The site runs offline with zero dependencies, zero trackers, and zero network calls.
- URL state, memos, CSV, Markdown, print, and PDF exports all work without a server.
- Basic accessibility is built in: skip link, labelled sections, keyboard tabs, `aria-sort`, reduced-motion support, 390 px layout check.

**What is rough**

- **The prose is AI-written.** It is long in places and needs a human editorial pass for tone, repetition, and nuance.
- **The models are simple.** Lever effects are additive assumptions; state boards use one scaling factor; costs are gross averages. Treat the numbers as a way to structure an argument, not as evidence of what will happen.
- **The code is hand-rolled and uneven.** Rendering is string-based DOM building in large files (`site-dossier.js` is about 112 KB; `styles.css` is 158 KB). There is duplication between the dossier and the back office, and no type checker or bundler.
- **The interface is dense.** It is designed for desktop reading; 390 px layouts fit without overflow, but some tables and controls are cramped.
- **Visual design has not been reviewed by a designer.** Screenshots are generated by script and checked by eye at 1440 px dark mode only.
- **The PDFs are basic.** They are printed from the HTML by a PowerShell script and are not typeset.
- **Accessibility has not been audited with assistive technology** or by users with disabilities.
- **There is no real-data pipeline.** Updating the World Prison Brief table or PPI state numbers is a manual edit to `assets/data.js`, followed by anchor updates in the tests.

**What we would improve next**

1. **Replace assumptions with evidence.** Set the lever effects and reach from published evaluations and sensitivity ranges, and show the uncertainty bands on the board.
2. **Localize the state boards.** Add state sentencing, length-of-stay, return-rate, and cost inputs so each state board is a model of that state, not a scaled national one.
3. **Rebuild it with stronger AI models.** Use better planning and code generation for a cleaner architecture: smaller modules, a typed data layer, shared components, and a human review pass on every paragraph.
4. **Human expert review.** Have a criminal-justice researcher check the claims, the assumptions, and the red lines.
5. **Accessibility and design review** with screen-reader users, plus light-mode and mobile polish.
6. **A data refresh guide and script** for the World Prison Brief and Prison Policy Initiative tables, so the dossier can stay current.
7. **Translations and a printable method note** for non-English audiences and for readers who want the math without the screen.

---

## Contributing, license, and citing

Corrections, better sources, and local data are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) first. The short version: cite a primary source, keep the red lines, never commit personal data, and run the three checks above before opening a pull request. For visual changes, `node scripts/screenshots.mjs` keeps the README images current.

- **Code:** MIT, see [`LICENSE`](LICENSE).
- **Text, data, and graphics:** Creative Commons Attribution 4.0 (CC BY 4.0), see [`LICENSE-CONTENT`](LICENSE-CONTENT).
- **Citation metadata:** [`CITATION.cff`](CITATION.cff).

In prose:

> *Prison Break: How AI Can Actually Shrink the Prison Population*, v1.2 (December 21, 2026). Interactive dossier, Facility Simulation and Backcast with state boards, 50-state opportunity atlas, World Prison Brief explorer, impact model, brief builder, back office, demo script, and insider field guide. https://paolodibello.github.io/prison-break/

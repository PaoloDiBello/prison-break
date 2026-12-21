# Demo Script — The 950K Question

*A 7-minute live walkthrough of `index.html` (8 minutes with the optional state-board segment), plus a 60-second version, a click-by-click fallback, and honest answers to the questions that always come up.*

---

## Before you start

1. **Open it offline.** Run `python -m http.server 8000` from the repository root and open `http://localhost:8000/` (the scripts are ES modules and need HTTP; a double-click on `index.html` will not load them). The page needs no network. If you are presenting from a checkout, open it once beforehand to confirm fonts and charts render.
2. **Start from a clean board.** Open the URL without a query string (or press refresh). The Facility Simulation starts on the **Reset** board: 1,900,000 confined, 0 freed, $0.
3. **Know the two numbers you are steering between.** Today: **1,900,000** people confined. Goal: **950,000** by year 10 — freeing half. Every figure on the page is scenario arithmetic from stated assumptions, not a forecast. Say that once out loud; it buys trust for everything that follows.
4. **Have these three URLs ready** if you want to jump around:
   - Default board: `index.html#systemsim`
   - Backcast on the Reset board: `index.html?view=backcast#systemsim`
   - A solved-package example: `index.html?fs=75-75-75-100-75-100-75-60-0#systemsim`
   - A state board: `index.html?st=tx&view=backcast&bc=124000#systemsim`
   - Global benchmark on El Salvador: `index.html?wpb=el-salvador#global`

> Any share link or URL you build is restored on load: the nine slider values (`fs`), the Backcast target (`bc`), the open tab (`view=backcast`), and the state (`st=tx`; `state`/`jur`, a full state name, or `US`/`national` also work). `fs` order is bail, diversion, defense, records, sentencing, tutoring, reentry, postlabor, surveillance.

---

## The 7-minute walkthrough

### 0:00 — Hook: the hero (30 seconds)

Open `index.html` at the top.

**Say:** "The claim I want to test is that AI can empty prisons. The page starts with 1,900 dots — one for every 1,000 people locked up today — and runs four futures by itself: today, AI alone, reform plus AI, and the 2035 goal."

Let the hero play once. Point at the two bars.

**Say:** "AI alone gets a sliver of the wall — under 7% at full reach. The goal takes half. That gap is the whole project."

*Optional:* click the hero steps manually to replay any of the four states.

### 0:30 — The Facility Simulation: move the board (1 minute 45 seconds)

Scroll to **Section 02 — The Facility Simulation**. It loads on **Reset**.

**Say:** "Ten years, eight solutions, one board. Today 1,900,000 people are confined. Each year 456,000 people come in, about 760,000 leave, and 304,000 of those released come back — 40% recidivism. That is calibrated so the all-off board holds flat."

1. **Click `Reform`.** Read the HUD: **1,602,815 confined**, **297,185 freed (15.6%)**, **$17.83B a year** gross, goal **31%**. The facility empties **30 of 190 cells**.
   **Say:** "Bail reform, diversion, and reentry support at moderate strength. A real dent — not half."

2. **Click `Transform`.** Read: **958,766 confined**, **941,234 freed (49.5%)**, **$56.47B a year**, goal **99%**, status pill **"Just missed · 8,766 over."**
   **Say:** "A broad package across every exit gets within 0.9% of the goal. It just misses. Remember that."

3. **Click `Max all`.** Read: **707,784 confined**, **1,192,216 freed (62.7%)**, **$71.53B a year**, banner **"Goal cleared — first crossed in year 5."**
   **Say:** "Everything at 100% — except one lever. Look at the bottom of the controls: *Refuse surveillance AI* is locked at 0% and cannot be moved. The model is built so the guardrail cannot be traded away."

4. **Drag one lever to explain the math.** Click `Reset`, then drag **Post-labor economics** to about **60%** (or use arrow keys once the slider has focus). The HUD updates live.
   **Say:** "Every slider is *percent adoption*. At 100%, a lever delivers its full stated effect. Post-labor economics cuts the admissions baseline itself, on top of the other inflow levers."

5. **Open `Show the math`.** Point at the four stat cards (admissions per year, release multiplier, effective recidivism, indicative savings) and the year-by-year table.
   **Say:** "Nothing is hidden in a black box. Admissions = 456,000 × (1 − inflow cut) × (1 − baseline cut). Releases = prior-year confined ÷ 2.5 × the release multiplier. Returns = releases × effective recidivism. Net = admissions + returns − releases. Eleven rows, year 0 to year 10. The engine uses unrounded values; the table rounds for reading."

*Optional:* click `Reset` again, then `Reform`, and open `Show the math` to show the rows change with the board. The readout under "Read the board" also names the **biggest remaining move** on the current board.

### 2:15 — Backcast: flip the question (1 minute 30 seconds)

Click the **`Backcast a target`** tab.

**Say:** "Forward mode asks what a package does. Backcast asks the inverse: pick a year-10 target, and see what policy package it would take. It holds the two AI-enabled levers — record clearance and AI tutoring — at 100%, keeps post-labor economics wherever you left it on the board, keeps surveillance refused, and searches whole-number adoption from 0% to 100% applied evenly to all five policy levers: bail, diversion, defense, sentencing, and reentry."

1. **Target 950,000, post-labor 0%** (the Reset board). Read the cards:
   - Status: **Reachable**
   - Uniform policy adoption: **97%**
   - Year 10 with package: **945,486** (4,514 under target)
   - AI-enabled only: **1,720,988** (770,988 over target)
   - People freed / savings: **954,514** / **$57.27B a year** gross.
   **Say:** "AI-enabled levers alone free 179,012 people — about 9.4% of today's population. They do not come close to half. To reach 950,000, every policy lever has to run at 97% adoption. At 96% the board lands at 952,458 — still 2,458 over."

2. **Show the edge: drag the target to 700,000.** Status flips to **Not reachable**. Policy tested **100%**, closest year 10 **924,686** (224,686 over target), and **Apply this policy package** is disabled.
   **Say:** "At 100% on every policy lever and both AI-enabled levers at full adoption, this fixed backdrop bottoms out at 924,686. 700,000 is off the table without changing post-labor economics or relaxing the AI assumptions. The model says so instead of pretending."

3. **Show "already met": drag the target to 1,800,000.** Status flips to **Already met**. Uniform policy adoption **0%**; AI-enabled only **1,720,988** already clears 1,800,000. The Apply button is enabled again.
   **Say:** "Up here, AI-enabled levers alone are enough. The 950,000 goal is the hard part."

4. **Make the 950,000 goal reachable with a better backdrop.** Click `Simulate forward`, click `Reset`, drag **Post-labor economics** to **60%**, then click `Backcast a target` and set the target back to **950,000**.
   Read: **Reachable**, uniform policy adoption **75%**, year 10 **948,172** (1,828 under), AI-enabled only **1,479,323**.
   **Say:** "Same target, different baseline. Move the economic baseline and the policy ask falls from 97% to 75%."

5. **Click `Apply this policy package`.** The page switches back to Simulate forward with **1,900,000 → 948,172**, **951,828 people freed**, **$57.11B a year**. A status line confirms: *Applied the Backcast package: 75% on all five policy levers, AI-enabled levers at 100%, post-labor at 60%.* The sliders show 75% on bail, diversion, defense, sentencing, and reentry; 100% on record clearance and AI tutoring; 60% post-labor; 0% and locked on surveillance. No preset card is highlighted — the readout calls it a custom mix.

*Optional:* open `Show the Backcast math` before applying to show the fixed backdrop, the "find smallest p ∈ [0, 100]…" line, and the probe rows for p = 74 and p = 75.

### 3:45 — Share the scenario and take the memo (45 seconds)

1. **Click `Copy link to this scenario`.** The status line confirms the link was copied (on `file://` or locked-down browsers it falls back to showing the URL to copy manually). Paste it into a new tab to show the board, target, and view come back.
   **Say:** "The whole state is in the URL — no account, no server, nothing leaves the browser."
2. **Click `Download decision memo`.** A single self-contained HTML file (`prison-break-decision-memo.html`) downloads: print-ready, with the verdict, four KPI cards, the assumptions behind every lever, the Backcast result, the ten-year path, what the model does not do, and the sources behind the levers.
3. **Click `Markdown`.** The same memo saves as `prison-break-decision-memo.md` for pasting into a doc or issue tracker.

**Say:** "This is the thing you can actually hand to a legislator or a funder: one static file, every assumption attached, no dashboard required."

### 4:30 — Optional: bring it home to a state (60 seconds)

Stay in Section 02. Open the **Choose a jurisdiction** menu and pick **Texas** (or click the Texas jump button on the national brief).

**Say:** "The national board is the flagship, but nobody is a constituent of the national board. The menu runs the same ten-year engine for all 50 states and D.C., starting from that state's confined count in PPI's *Punishment Beyond Prisons 2026* state appendix."

1. **Read the state brief:** **Texas: 248,287 people confined**, 13.2% of the U.S. total, 814 per 100,000 residents, with the six-category composition bar and probation/parole counts. The goal becomes **124,000**.
   **Say:** "Same eight levers, same equations. Admissions scale to 59,589 a year; the half goal scales to 124,000; the target grid is 1,000 people wide, from 62,000 to 249,000."
2. **Click `Transform`.** Read: **125,289 confined**, **122,998 freed**, **$7.38B a year**, status **"Just missed · 1,289 over."**
   **Say:** "Same story as the nation: a broad package comes within about 1% and just misses."
3. **Click `Max all`.** Read: **92,491 confined**, **155,796 freed**, **$9.35B a year**, solved in **year 5**.
4. **Click `Reset`, then `Backcast a target`.** Target **124,000**: **Reachable, p = 97%**, year 10 **123,554**, AI-only **224,894**, freed **124,733**, **$7.48B a year**.
5. **Drag the target down to 62,000.** Status **Not reachable**; closest **120,836** at p = 100%; **Apply is disabled**. Drag back up to **249,000** and it is **Already met** at p = 0%.
   **Say:** "Same honesty test. The low end of the slider is out of reach without changing post-labor economics, and the page says so instead of pretending."
6. **Download the memo** (optional). The state memo adds **"The state starting point"**, the PPI 2026 state source, and a one-line caveat. Read the caveat aloud:
   **Say:** "This is a scaled state board, not a state forecast. Starting population, admissions, goal, and savings scale to Texas; the 2.5-year stay, 40% return rate, cost per person, and lever effects are national assumptions held constant. State-specific sentencing, stay lengths, return rates, and costs are not modeled — and the state appendix mixes data years, so it is not a single-day count."

To return to the national board, pick **United States - national board** in the menu (the national anchors are untouched).

**Optional 30 seconds — the 50-state opportunity atlas.** Scroll just below the board details inside Section 02 to **"The 50-state opportunity atlas."**

1. **Point at the tile grid.** Say: "This is a schematic tile grid, not a geographic map — one tile per state and D.C., darkest where the selected measure is largest. Every tile is a button: click one and it loads that state's board."
2. **Read the summary line.** 51 jurisdictions, **1,883,499** confined in the state rows, **936,539** freed if every state cuts to half — **98.6%** of the 950,000 national goal, about **$56.19B a year** in illustrative gross savings. Texas, California, Florida, Georgia, and Ohio alone account for **39.1%** of that prize.
3. **Read the insights.** Transform reaches the half goal in **18 of 51** jurisdictions; Max reaches **all 51** by year 5 (West Virginia in year 3); the half-goal Backcast is reachable in **all 51**, from **76%** policy adoption in West Virginia to **100%** in Nevada and South Carolina.
4. *If asked "where do these numbers come from?"* Say: "Every tile, table cell, insight, and CSV row is computed live in the browser from the PPI 2026 rows and the same engine as the board. **Download state data (CSV)** gives all 29 columns for all 51 rows with the source note on every row."
5. **Click a tile** (for example West Virginia or Texas) to show it loads the board and writes `&st=` into the URL. Say: "Same caveat as state mode: scaled national model, mixed PPI data years, state-specific sentencing, stays, return rates, and costs not modeled."

### 5:30 — Two lenses: why the numbers do not match one-for-one (45 seconds)

Scroll to **Section 18 — The future, plainly** and stop at the panel **"Two dynamic lenses — and why they don't match one-for-one."**

**Say:** "There are three engines on this page and we keep them separate on purpose."

| Engine | Where | Question | Horizon | Result to quote |
|---|---|---|---|---|
| **Facility Simulation** | Section 02 | Which mix of eight solutions gets 1.9M to 950K? | 10 years | Reform 1,602,815; Transform 958,766; Max 707,784 |
| **Static impact model** | Section 13 | How much of the reduction is AI versus policy, bottom-up at steady state? | Steady state | Reform + AI: 288,815 fewer (−15.2%), 21% of it AI-direct |
| **Future dynamics** | Section 18 | How do five macro forces interact? | 20 years | Reform + AI: 1,599,727 after 20 years; doing nothing: 1,880,823 |

**Say:** "They use different horizons, baselines, and return rates. The Facility board calibrates 456,000 admissions and 40% recidivism so its all-off case holds flat at 1,900,000. The 20-year simulator splits 1.2 million prison and 700,000 jail, uses 472,300 admissions and a 30% base return rate, and ramps macro forces in. None of them silently replaces another. The static model is the third, static lens."

### 6:15 — The 20-year future simulator (45 seconds)

Scroll up slightly to the 20-year controls in **Section 18**.

1. **Click the `Status quo` and `Reform + AI (the agenda)` scenario chips.** The chart redraws; the readout below reports **1,599,727** under Reform + AI — **281,096 fewer** than doing nothing (**1,880,823**), a 14.9% reduction. `Transform (10-year)` lands at **1,130,766**; `Surveillance trap` at **1,821,555**.
2. **Point at "What moves the needle most."** The ranked bars are the punchline:
   - Policy reform at 30%: **−352,885**
   - Post-labor economics at 90%: **−268,728**
   - AI acceleration at 80%: **−122,694**
   - Surveillance expansion at 80%: **+52,884** (the one force that increases confinement)
   - Scientific progress at 50%: **−41,548**
   **Say:** "Policy and economics move the 20-year number several times more than AI acceleration on its own, and surveillance is the only force pushing the wrong way."

### 7:00 — The bottom-up ceiling and the brief (45 seconds)

1. **Scroll to Section 13 — The live impact model.** The default is Reform + AI: **1,611,185 confined**, **288,815 fewer (−15.2%)**, of which **60,815 (21%)** is attributable to the AI levers; indicative savings **$17.6B a year**, **$3.7B** from AI directly.
   **Say:** "This is the conservative accounting: four AI levers counted from the bottom up. Even at high reach, AI-direct stays under 7% of the confined population on its own. Policy does the heavy lifting; AI makes it stick."
2. **Scroll to Section D — Take it with you (the brief builder).** Pick an audience and a focus; the one-pager updates live. Mention it prints cleanly, copies to the clipboard, and downloads as Markdown. Nothing typed leaves the browser.
3. *Only if time:* mention **Section 19** (`back-office.html` — the back office). Show two things: (a) the case builder — pick a state from "Start from real numbers" (or load a dossier scenario), point to the goal bar (30% of the way to the goal under Reform + AI nationally; 70% under Transform), show the "Compare the scenarios" table, and note that **Copy link** opens the same case anywhere; the one-page memo adds the measures for each lever under "How we will know"; (b) the **Facility Operations Tracker** — use the top switch "Weekly tracker", enter your own facility count and four weekly targets, save one entry per day, and see the 7-day status, the net-change chart, the comparison with the week before, the week report you can copy or export, and the live check that carries into the memo.

### 7:45 — Close (15 seconds)

**Say:** "Two things to keep. One: AI alone cannot get from 1.9 million to 950,000 — with the two AI-enabled levers at full adoption it stalls at 1.72 million. Two: every number here is one click from its assumptions, every scenario is a URL, and every board can become a memo. If you want to argue with it, argue with a slider."

---

### Optional: the world at scale (Section 06, 60 seconds)

Scroll to **Global at scale** (`#global`). This section runs on the 224-system World Prison Brief table, accessed Dec. 21, 2026, and every figure is computed live from those rows.

**Say:** "The U.S. holds 16.0% of the 11.5 million people in this table with about 4.2% of the implied population. Its rate is 542 per 100,000. Compare it with 15 rich democracies: the median is 98, so the U.S. is 5.53 times the median."

1. **Look at the benchmark (default Norway).** Read: at Norway's 54 per 100,000, the U.S. would hold about **182,693** people instead of 1,833,700 - **1,651,007 fewer**, a 90.0% reduction. Open **Show the math** to show the formula.
2. **Click the El Salvador quick pick.** The bars flip direction: **5,612,746** people, **3,779,046 more** (+206.1%), rank 1 of 224. This is the honest counterpoint: the U.S. is not the highest-rate system in the table.
3. **Search `norway`, click Benchmark on the row.** The calculator jumps to Norway and the URL gains `?wpb=norway`. Then **Reset filters**.
4. **Point at the explorer.** 224 rows; region chips carry counts; click **Rate /100k** to flip the sort; pick **Occupancy** under **Color the bars by**. The U.S. row stays highlighted.

**Say:** "This is illustrative arithmetic, not a forecast. WPB dates and definitions differ by system, so it is a compilation, not a single-day census. 'World' means the systems WPB lists."

---

## The 60-second version

1. Open `index.html#systemsim`. "Today: 1,900,000 confined. Goal: 950,000 by year 10."
2. Click `Transform` — "958,766. Just misses by 8,766." Click `Max all` — "707,784, solved in year 5 — with surveillance locked at zero."
3. Click `Backcast a target` — "At 950,000 the model asks for 97% adoption on all five policy levers; AI-enabled levers alone reach 1,720,988. It takes policy to get to half."
4. Drag the target to 700,000 — "Not reachable at this backdrop; closest is 924,686. 1.8 million? Already met, zero policy needed."
5. Click `Download decision memo` — "One print-ready file with every assumption and source attached."
6. Scroll to the two-lenses panel — "Three engines, three questions, deliberately not merged."
7. *If they ask about their state:* choose it in the jurisdiction menu — "Same board, scaled to your state's PPI 2026 confined count; the caveat says exactly what is held constant." Or scroll to the **50-state opportunity atlas** — "All 51 jurisdictions on one schematic grid: 936,539 freed if every state hits half, Transform reaches it in 18, and the Backcast policy ask is reachable everywhere. Click a tile to load the board; download the CSV for all 29 columns."

---

## If something goes wrong

| Problem | Recovery |
|---|---|
| Page opens on a strange board | The query string is restoring a scenario. Open `index.html` with no `?` parameters. A `st=` value that is not recognized falls back to the national board. |
| You need a state board | Choose it in **Choose a jurisdiction** above the board, click any tile or row in the **50-state opportunity atlas** below the board, or add `&st=tx` to the URL. The state brief explains the scaling; pick **United States - national board** to return. |
| You want all states at once | Scroll to the **50-state opportunity atlas** in Section 02: schematic tile grid (color by five metrics), 11-way sortable table, computed insights, and **Download state data (CSV)** with all 29 columns and 51 rows. |
| Copy link says it failed | Some browsers block clipboard access on `file://`. The status line prints the full URL; copy it from there. |
| Memo download is blocked | The memo is generated in the browser as a Blob download. Check the browser's download prompt, or copy the URL and open it in a normal tab. |
| A slider will not move | It is the **Refuse surveillance AI** guardrail. It is disabled on purpose. |
| Presenting in a bright room | The page is dark-first by design. For handouts, use the PDFs in `exports/` or the memo's print-ready HTML. |
| Numbers in the room disagree with the page | Open `Show the math` and `Show the Backcast math`. All arithmetic is deterministic from `assets/data.js`; `node scripts/verify-model.mjs` reproduces and checks the anchors. |

---

## Likely questions, honest answers

**"Are these forecasts?"**
No. Every output is deterministic scenario arithmetic from stated assumptions. The data file and the model note say so. The anchors (Reform 1,602,815; Transform 958,766; Max 707,784) are calibration checks that the engine reproduces, not predictions.

**"Where do 456,000 admissions and 2.5 years come from?"**
They are assumptions calibrated so the all-off board holds flat at 1,900,000 with 40% of releases returning: at a 2.5-year average stay, 1,900,000 ÷ 2.5 = 760,000 releases a year, and 40% of those (304,000) return, so 760,000 − 304,000 = 456,000 new admissions a year keep the stock flat. They are stated on the page and in `docs/02-impact-model.md`; swap them and the whole board moves.

**"Why does the 20-year simulator say 1.60 million while the Facility board says 1.60 million for Reform?"**
Coincidence close to the starting values, not reconciliation. They are different engines: different horizons (10 vs 20 years), baselines (456,000 admissions and 40% recidivism vs 472,300 admissions, 30% base returns, and a 1.2M prison / 700,000 jail split), and mechanics (fixed adoption vs linear ramps). The two-lenses panel in Section 18 explains why they are kept separate.

**"Does AI alone reach the goal?"**
No. With record clearance and AI tutoring at 100% and nothing else, Backcast reaches 1,720,988 from today's baseline — 179,012 freed, 9.4% of today. The static model puts AI-direct below 7% of the confined population even at high reach. AI-enabled levers are held at 100% inside Backcast precisely so the remaining gap is honest.

**"Why does 'Max all' overshoot the goal?"**
Transform and Max are calibration presets. Max solves the 950,000 goal in year 5 and ends at 707,784, showing that the board can overshoot — the goal is a floor for decarceration, not a ceiling. Transform deliberately sits just short (8,766 over) so the "just missed" state is visible.

**"What about program costs, safety, victims, or phase-in?"**
Not modeled. Savings are gross averages using about $61,000 per person-year, not a marginal cost, and not net of program costs. The facility visual shades whole cells of 10,000 people, so cell counts are rounded. `docs/02-impact-model.md` lists every limit.

**"Can I use my state's numbers?"**
Start with the **Choose a jurisdiction** menu in Section 02. It runs the same ten-year Facility engine, Backcast, and memo for all 50 states and D.C. using PPI's *Punishment Beyond Prisons 2026* state appendix: the starting confined count, annual admissions (456,000 × state confined ÷ 1,900,000), half goal, savings, and Backcast grid scale to the state. The 2.5-year stay, 40% return rate, $61,000 average cost, and lever effects are national assumptions held constant — state-specific sentencing, stay lengths, return rates, and costs are not modeled, and the appendix's data years vary, so it is not a single-day count. For a fully local model of the static or dynamic sections, replace the constants in `assets/data.js` (`model`, `dynamics`). It is proportional scenario arithmetic, not a local forecast.

**"Why does Texas Transform land at 125,289 when the national Transform is 958,766?"**
Because the state board is the same equations with scaled inputs, not a share of the national result. Texas starts from 248,287 confined (13.2% of PPI's 1,884,871 national total), admissions of 59,589 a year, a half goal of 124,000, and a 1,000-person target grid. The national 8,766-person gap from the goal becomes a 1,289-person gap in Texas. The direction of the answer — a broad package just misses half, and Backcast at the half goal asks for about 97% uniform policy adoption — is similar by construction, because only the starting population and admissions are scaled.

**"Do you collect any data?"**
No. There is no analytics, no remote font, no CDN, no network request. The brief builder, tracker, simulation state, and memo generation all run locally. The tracker (in the back office) stores weekly numbers in your browser's `localStorage` only.

**"Is this legal advice?"**
No. Nothing here is legal advice.

---

## After the demo: 5-minute showcase checklist

If you are publishing the repo alongside the demo:

1. `node scripts/verify-model.mjs` — model, data, Backcast, state-board, atlas, and World Prison Brief anchors pass (219 checks).
2. `node scripts/audit.mjs` - anchors, IDs, section numbering, assets, trackers, docs links, versions, PDFs (333 checks).
3. `node scripts/browser-smoke.mjs` — real-browser check of presets, slider focus, Backcast, Apply, URL restore, memos, state switching (Texas and Vermont), atlas tiles/table/sorting/CSV and tile-to-board loading, World Prison Brief tiles/insights/benchmark/search/chips/sort/row-pick, light and dark modes, and 390px layout (108 checks; skips cleanly if no Chrome or Edge is installed).
4. Open `index.html` once in light and dark, at desktop and mobile width, on the national board, one state board, the atlas, and the global explorer.
5. Confirm the five PDFs in `exports/` open, and that GitHub Pages is serving the site (if published).

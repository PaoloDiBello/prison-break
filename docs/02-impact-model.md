# Impact Model — Methodology, Assumptions, and Sensitivity

*Companion to `index.html` (Sections 02, 13, and 18) and `docs/01-executive-brief.md`*
*Version 1.2 · December 21, 2026*

---

## 1. What this model is — and is not

It is a **transparent scenario calculator**: a way to make assumptions explicit and to test how large AI's contribution can plausibly be relative to policy reform. It is **not** a forecast, an econometric estimate, or a claim that any of these effects have been proven at scale.

The core question it answers:

> If a set of AI-enabled supports reached a certain share of people and reduced the probability of returning to prison or being held pretrial by a certain amount, how many fewer people would be confined at steady state — and how does that compare with policy-driven decarceration?

All figures on this page are generated from the same constants, defaults, and formulas used in the dashboard. The math lives in `assets/model.js` (`window.PB_MODEL` in the browser, `module.exports` in Node); `assets/site-dossier.js` and `assets/site-facility.js` call into it, and `scripts/verify-model.mjs` checks it.

### Three engines, three lenses

The dossier deliberately ships **three separate engines** for three different questions. They share the same 1,900,000 baseline population and national sources, but their horizons, baselines, and flow mechanics differ. **They do not reconcile one-for-one, and none of them silently replaces another.** The "Two lenses" explainer in Section 18 says the same thing on the page.

| Engine | Where | Question | Horizon | Function in `assets/model.js` |
|---|---|---|---|---|
| **Facility Simulation + Backcast** | Section 02 | Which mix of eight solutions gets 1.9M to 950K, and what uniform policy adoption would a target take? (National board, or a scaled board for any state or D.C.; the opportunity atlas repeats the state boards for all 51 jurisdictions) | 10 years, fixed adoption | `runFacility`, `backcast`, `jurisdictionBoard`, `stateMetrics`, `stateAtlas` |
| **Static impact model** | Section 13 | How much of a steady-state reduction is AI versus policy, counted bottom-up? | Steady state | `staticImpact` |
| **Future dynamics** | Section 18 | How do five macro forces interact over two decades? | 20 years, linear ramps | `simulateDynamics`, `forceImpactDynamics` |

Why the numbers differ: the Facility board calibrates 456,000 admissions and 40% recidivism so its all-off board holds flat at 1,900,000; the static model counts 472,300 admissions, 465,000 people held pretrial, and a 2.5-year stay bottom-up; the 20-year simulator splits 1.2M prison and 700,000 jail, uses 472,300 admissions with a 30% base return rate on prior-year exits, and ramps five macro forces in linearly.

---

## 2. Constants and where they come from

| Constant | Value | Source / status |
|---|---|---|
| Baseline confined population (P₀) | **1,900,000** | PPI, *Whole Pie 2026* (“nearly 2 million people”). Rounded to 1.9M. |
| Annual prison admissions (A) | **472,300** | PPI, *Whole Pie 2026*. Treated as the annual cohort entering/re-entering prison. |
| Average stay per admission (T) | **2.5 years** | **Assumption** calibrated so A × T ≈ state + federal prison population (~1.2M). Not a BJS estimate. |
| People held pretrial (J₀) | **465,000** | PPI, *Whole Pie 2026* (426,000 in local jails + 24,000 federal + 13,000 youth + 1,300 tribal). |
| Annual corrections spending | **$115.8B** | PPI, *Following the Money 2026*. |
| Cost per confined person-year | **$60,947** | Derived: $115.8B ÷ 1.9M. Indicative system average, **not** a marginal cost. Includes supervision system overhead. |
| Recidivism evidence anchor | **43% lower odds; −13 pp** | RAND RR-266 meta-analysis of correctional education. |

**Why 2.5 years?** At steady state, confined population ≈ admissions × average stay. With 472,300 admissions, 2.5 years implies ~1.18M people in state and federal prisons, which is roughly consistent with PPI's baseline. The exact value is an assumption; at 2.0 years, direct prison beds fall by 20%; at 3.0 years, they rise by 20%.

---

## 3. Formulas

For each prison lever *i*:

```
avoided_returns_i  = A × (reach_i / 100) × (effect_i / 100)
beds_avoided_i     = avoided_returns_i × T
```

For the pretrial lever:

```
beds_avoided_pretrial = J₀ × (reduction_pretrial / 100)
```

Totals:

```
AI_direct        = Σ beds_avoided_i (prison levers) + beds_avoided_pretrial
policy_beds      = P₀ × (policy_ambition / 100)
total_reduction  = AI_direct + policy_beds
remaining        = P₀ − total_reduction
AI_share         = AI_direct / total_reduction
savings_total    = total_reduction × cost_per_confined_person_year
savings_AI       = AI_direct × cost_per_confined_person_year
```

**Design choices:**

- **Additive and non-overlapping.** Policy reduces the baseline first; direct AI beds are subtracted after. In reality, if policy shrinks the prison system, the cohort touched by AI also shrinks — so the additive form slightly overstates AI beds in high-policy scenarios. It is simple and transparent rather than precise.
- **Steady state, not a 10-year transition.** Beds avoided = flow × duration. A 2.5-year average stay means it takes roughly that long for a reduction in returns to show up fully in the confined population.
- **Pretrial beds are counted as jail beds, not prison beds.** The pretrial lever is not multiplied by T. Any downstream effect of pretrial detention on future prison admissions is excluded (conservative).
- **No discounting, no phase-in, no program costs.** Savings are gross averages over a full steady-state year. The model does not net out the cost of devices, teachers, lawyers, engineers, or evaluations.

---

## 4. Lever assumptions and rationale

### 4.1 Correctional education (AI tutoring)

- **Mechanism:** AI tutoring expands access to literacy, math, GED, English, and vocational instruction where teachers are scarce; complements rather than replaces teachers.
- **Central:** 30% of annual prison admissions receive sustained AI-enabled instruction; 3.0 percentage-point reduction in the probability of a new prison admission within ~3 years.
- **High:** 45% reach, 5.0 pp. **Low:** 10% reach, 1.0 pp.
- **Why central is conservative:** RAND's meta-analysis found participants had 43% lower odds of recidivating and a 13-percentage-point reduction in recidivism risk. If 30% of the cohort received a full 13 pp effect, the population effect would be ~3.9 pp before any dosage discount. The central 3.0 pp applies a ~25% dosage discount. RAND also found 13% higher odds of post-release employment and slightly-to-substantially better learning with computer-assisted instruction.
- **What could shrink it:** teacher resistance, device/connectivity limits, low dosage, short program duration, evaluation that fails to show learning gains.

### 4.2 Reentry and benefits navigation

- **Mechanism:** Voice/text navigator helps secure state ID, Social Security, Medicaid, food assistance, housing, jobs, and appointments at release; human caseworker backup.
- **Central:** 30% reach, 2.0 pp. **High:** 45% reach, 3.5 pp. **Low:** 10% reach, 0.5 pp.
- **Rationale:** Most rearrests happen in the first three years; reentry failure is frequently administrative (missing ID, medication gap, missed appointment, no housing), which can become a technical violation or new offense. 2 pp is a judgment, not an RCT estimate. This lever has a weaker causal evidence base than education and should be piloted with a pre-registered evaluation.

### 4.3 Record clearance at scale

- **Mechanism:** AI screens eligibility against state law, produces a source-linked report, and drafts filings; a lawyer or trained advocate verifies and files.
- **Central:** 25% reach, 2.0 pp. **High:** 40% reach, 3.0 pp. **Low:** 10% reach, 1.0 pp.
- **Rationale:** Clearing an old record removes a barrier to employment, housing, and licensing. The effect on recidivism is indirect and likely modest per person; 2 pp population-level effect assumes a substantial share of the release cohort both gets cleared and benefits. Clear My Record-style tools demonstrate eligibility review can be automated at scale; direct causal effects on recidivism are less established than for education. **Watch for a possible short-term increase in rearrest** among people newly active in the labor market — not modeled here.

### 4.4 Pretrial reduction (defense capacity + jail-use data)

- **Mechanism:** Defense-side AI capacity (drafting, discovery, client communication) plus open jail-use data help reduce unnecessary pretrial detention of people who cannot afford bail.
- **Central:** 8% reduction in the 465,000 held pretrial → 37,200 fewer jail beds. **High:** 15% (69,750). **Low:** 3% (13,950).
- **Rationale:** 426,000 people are held pretrial in local jails; the median felony bail bond is about $10,000 — roughly eight months' income for the typical person in jail. Better representation and public visibility of jail use can move both individual outcomes and local policy. Note: this lever is half AI, half policy/data reform — it overlaps conceptually with the policy lever and is therefore a candidate for partial double counting. It is included separately because it has its own mechanism and is directly measurable at the jail level.

### 4.5 Policy and system reform (the backdrop slider)

- **Meaning:** Sentencing, parole, diversion, and bail reform *beyond* the pretrial lever — the main driver of decarceration. Range 0%–40%.
- **Central preset:** 12%. **Transform preset:** 30%. **AI-only preset:** 0%.
- **Rationale:** Policy is not an AI effect; the slider exists to show the relative scale. For calibration, state prisons reduced their populations by about 17% in 2020–2021 during the pandemic and added about 22% of that back by 2026; a 12% sustained reduction is ambitious but within recent historical range, while 30% is a transformational 10-year change.

---

## 5. Preset results (exact outputs)

Computed with `assets/data.js` v1.2. Display rounding in the dashboard may differ by a few people.

| Preset | Policy | AI levers | AI direct beds | Total reduction | Remaining confined | % fewer | AI share of reduction | Savings / yr | AI-direct savings / yr |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| Status quo + AI as usual | 0% | Low | 16,902 | 16,902 | 1,883,098 | −0.9% | 100% | $1.03B | $1.03B |
| AI without reform | 0% | Central | 60,815 | 60,815 | 1,839,185 | −3.2% | 100% | $3.71B | $3.71B |
| **Reform + AI (the agenda)** | 12% | Central | 60,815 | 288,815 | 1,611,185 | −15.2% | 21.1% | $17.60B | $3.71B |
| Transform (10-year) | 30% | High | 129,083 | 699,083 | 1,200,917 | −36.8% | 18.5% | $42.61B | $7.87B |

**Reference bars in the dashboard** (fixed, for comparison):

- Today: 1,900,000.
- Status-quo trajectory (2030): **1,938,000** — illustrative +2%, based on recent state prison add-backs, jail population trends, and immigration detention growth (+58% in the last year). Not a projection from a fitted model.
- AI at full power, no reform: 1,770,917 — high levers, 0% policy.
- Transform (2035): 1,200,917 — high levers, 30% policy.

**Central lever detail (Reform + AI):**

| Lever | Calculation | Returns avoided / yr | Beds avoided |
|---|---|---:|---:|
| Correctional education | 472,300 × 30% × 3.0 pp = 4,250.7/yr × 2.5 | 4,251 | 10,627 |
| Reentry navigation | 472,300 × 30% × 2.0 pp = 2,833.8/yr × 2.5 | 2,834 | 7,085 |
| Record clearance | 472,300 × 25% × 2.0 pp = 2,361.5/yr × 2.5 | 2,362 | 5,904 |
| Pretrial reduction | 465,000 × 8% | — | 37,200 |
| **AI direct total** | | **9,446** | **60,815** |
| Policy reform | 1,900,000 × 12% | — | 228,000 |
| **Grand total** | | | **288,815** |

---

## 6. Sensitivity: what actually moves the result

1. **Policy is the dominant variable.** Every 10 percentage points of policy reform moves the confined population by **190,000** — larger than the entire high-end direct AI effect (129,083). At 0% policy, even high AI leaves the population at 1.77M (−6.8%). At 30% policy, even zero AI reaches 1.33M (−30%).
2. **Effect size and reach multiply.** Because the prison-lever formula is multiplicative, halving either reach or effect halves the prison-lever impact. If effects are halved while reach and pretrial reduction stay at central values, AI direct beds fall from 60,815 to about **49,008** (prison beds drop from 23,615 to 11,808; pretrial stays at 37,200). If reach, effect, *and* pretrial reduction are all halved, AI direct beds fall to about **30,408** (11,808 prison beds + 18,600 jail beds). The lever ranking stays the same in the central case: pretrial reduction is the largest single direct lever, followed by education.
3. **The 2.5-year stay assumption** scales all prison beds proportionally (not pretrial). At T = 2.0 years, central prison beds fall from 23,615 to 18,892; at T = 3.0 years they rise to 28,338.
4. **Cost per bed-year is an average, not a marginal cost.** If the true marginal saving of closing a prison unit is lower (e.g., fixed staff and building costs), dollar savings are overstated. If avoided incarceration also avoids public benefits, Medicaid, and child-welfare costs, they are understated.
5. **Crowding-out and additionality.** If AI tutoring replaces existing teachers or if eligibility automation only speeds up filings that legal aid would have filed anyway, the incremental effect is smaller. The model assumes AI expands capacity rather than substituting for it.
6. **Feedback loops ignored.** Reduced incarceration may affect crime, policing, or jail use in ways not modeled; pretrial detention may causally increase recidivism, which would make the pretrial lever understated; record clearance may temporarily increase rearrest visibility, overstating the records lever.
7. **No safety or victim benefits included.** Fewer people confined and better reentry may reduce victimization and improve community safety. RAND's finding on education and employment is one channel; the model assigns zero value to it.

---

## 7. Why a bottom-up model at all?

Because top-down claims (“AI will cut prisons by X%”) are unfalsifiable. This model forces every assumption into the open:

- **Reach** — what share of the 472,300 annual admissions can AI-enabled programs actually touch given facility rules, device access, staff, and trust?
- **Effect** — how much does each support reduce the probability of returning to prison?
- **Translation** — how does an avoided return become a bed, and how does a bed become dollars?
- **Attribution** — of any reduction, how much is AI versus policy?

Anyone can change the sliders and see which assumptions matter. That is the point: the conversation should be about reach, effect, and policy — not about the supposed magic of AI.

---

## 8. The 20-year future simulator (dashboard Section 18)

The dashboard also includes a separate, annual stock-flow calculator that asks a different question: *starting from today's 1.9 million people confined, how does the population move over 20 years under different mixes of policy reform, AI acceleration, post-labor economics, scientific progress, and surveillance expansion?* It is **not** a version of the static model above and its totals do not reconcile with the static results one-for-one. Every constant lives in `assets/data.js` → `dynamics`; the named scenarios live in `macroScenarios`.

### 8.1 Constants and stocks

| Constant | Value | Note |
|---|---|---|
| Prison stock at year 0 | 1,200,000 | State + federal prison proxy (`prisonStock0`). |
| Jail stock at year 0 | 700,000 | Proxy so the starting total equals 1.9M (`jailStock0`). This is **not** the 465,000 pretrial figure used in Section 2 — jail includes unconvicted and short-sentence populations. |
| Annual admissions (A) | 472,300 | Same admissions anchor as the static model. |
| Share of admissions that are new commitments | 70% | 30% of admissions return to the same equation through `returns`. |
| Average stay (T) | 2.5 years | Same assumption as the static model. |
| Base return rate | 30% | Applied to the prior year's exits. |
| AI acceleration multiplier | up to 1.6× at 100% | Scales AI lever reach and effect, clamped to lever bounds. |
| Post-labor ceiling | −30% new commitments | At 100% adoption and full ramp. |
| Scientific progress ceiling | −20% return rate | At 100% and full ramp. |
| Surveillance ceiling | +15% return rate | At 100% and full ramp. |

Year 0 is today: 1,900,000 confined. The model then runs 20 annual steps (y = 0 … 19), producing years 1 through 20.

### 8.2 Flow equations

For each annual step, with `ramp = y / 19` (linear phase-in from 0 at today to 1 at year 19):

```
aiScale       = 1 + aiAcceleration × ramp × 0.6          (1.0× → 1.6×)
aiAvoided     = A × Σ_prison levers (reach_i × aiScale / 100) × (effect_i × aiScale / 100)
                (reach and effect clamped to each lever's bounds)
postCut       = postLaborAdoption × ramp × 0.30
sciCut        = scientificProgress × ramp × 0.20
surveilAdd    = surveillanceExpansion × ramp × 0.15
effReturnRate = 0.30 × (1 − sciCut) × (1 + surveilAdd)

newCommit     = A × 0.70 × (1 − policy/100) × (1 − postCut)
returns       = max(0, prior-year exits × effReturnRate − aiAvoided)
exits         = prisonStock / T
nextPrison    = max(0, prisonStock + newCommit + returns − exits)

jailStock     = 700,000 × (1 − pretrialReduction/100)
total         = prisonStock + jailStock
```

**Doing nothing** means zero AI levers, zero policy reform, and zero macro shifts. That path ends at **1,880,823** confined after 20 years (1,180,823 prison + 700,000 jail): the prison stock drifts down slightly from 1.2M because 70% of admissions as new commitments plus 30% return flow is below the initial exit rate.

### 8.3 Named scenarios (year-20 totals)

| Scenario | AI levers | Policy | AI accel. | Post-labor | Scientific | Surveillance | Confined at year 20 | vs doing nothing (1,880,823) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Status quo | Low | 0% | 0% | 0% | 0% | 25% | 1,871,727 | −9,096 (−0.5%) |
| **Reform + AI (the agenda)** | Central | 12% | 40% | 10% | 20% | 10% | 1,599,727 | −281,096 (−14.9%) |
| Transform (10-year) | High | 30% | 80% | 50% | 50% | 5% | 1,130,766 | −750,056 (−39.9%) |
| Post-labor breakthrough | Central | 10% | 20% | 90% | 30% | 10% | 1,410,703 | −470,120 (−25.0%) |
| Surveillance trap | Central | 0% | 30% | 0% | 10% | 80% | 1,821,555 | −59,268 (−3.2%) |

The dashboard's initial live state is the Reform + AI scenario. Loading a named scenario sets its AI levers, policy reform, and macro shares; policy reform and AI levers are shared with Section 13, and editing either section syncs the other.

### 8.4 Single-force sensitivity (each force alone, vs doing nothing)

| Force (alone, strong adoption) | Setting | Change at year 20 | Confined at year 20 |
|---|---|---:|---:|
| Policy reform | 30% reform | −352,885 (−18.8%) | 1,527,938 |
| Post-labor economics | 90% adoption | −268,728 (−14.3%) | 1,612,095 |
| AI acceleration | 80% on central AI levers | −122,694 (−6.5%) | 1,758,129 |
| Surveillance expansion | 80% expansion | **+52,884 (+2.8%)** | 1,933,707 |
| Scientific progress | 50% progress | −41,548 (−2.2%) | 1,839,275 |

These are the bars in Section 18's "What moves the needle most" chart. Policy reform and post-labor adoption move the 20-year number far more than AI acceleration does on its own, and surveillance expansion is the one force that increases confinement. The state of the live sliders does not change this chart — it always compares each force alone against doing nothing.

### 8.5 What the simulator does not model

- **Linear ramp, not adoption curves.** Each force scales linearly from zero today to its stated level at year 20; there is no S-curve, lag, or capacity constraint.
- **AI acceleration multiplies reach and effect together.** It doubles the implied effect of a lever's reach × effect when at 100%, rather than modeling adoption and efficacy separately.
- **No economics inside the loop.** Returns and exits do not respond to labor markets, prices, or incarceration's own effects on crime and employment; post-labor and scientific progress enter only as stated rate cuts.
- **Jail stock is a constant proxy.** Only the pretrial lever moves jail stock, immediately and in full each year.
- **No costs.** Savings are not computed in this section; dollar figures remain in the static model (Section 5 of this document).
- **Not a forecast.** All values are scenario arithmetic from stated assumptions, designed to show relative scale and direction.

---

## 9. The Facility Simulation and Backcast (dashboard Section 02)

The flagship interactive asks a different question from the static model: *starting from 1,900,000 people confined today, how does the population move over ten years as each of eight solutions is adopted from 0% to 100% — and what would it take to reach 950,000?* Every constant lives in `assets/data.js` → `systemSim`; the engine is `runFacility` (forward) and `backcast` (inverse) in `assets/model.js`. Section 9.7 adds the jurisdiction boards for all 50 states and D.C., which reuse those same equations with a scaled starting population, admissions, and goal.

### 9.1 Constants and calibration

| Constant | Value | Note |
|---|---|---|
| Confined at year 0 | 1,900,000 | `stock0`, the same 1.9M baseline used everywhere in the dossier. |
| Annual admissions at all-off | 456,000 | `inflow0`. Calibrated not as an independent measurement but so the all-off board holds flat. |
| Average stay | 2.5 years | `avgStay`, the same average-stay assumption style as the static model. |
| Recidivism rate | 40% | `recidivismRate`, applied to annual releases. |
| Derived annual releases (all-off) | 760,000 | 1,900,000 ÷ 2.5. |
| Derived annual returns (all-off) | 304,000 | 760,000 × 40%. |
| Flat-board check | 456,000 + 304,000 − 760,000 = 0 | So 1,900,000 stays 1,900,000 with every lever at 0%. |
| Horizon | 10 annual steps | `years`, timeline years 0 through 10. |
| Goal | 950,000 | `targetStock`, half of today's confined population. |
| Facility visual | 190 cells of 10,000 | `cellSize`; cell shading is rounded to whole cells. |
| Savings rate | $0.6B per 10,000 freed a year | `costPerTenThousandBillions`, i.e. about $60,000 per person-year freed; gross average, not a marginal cost, not net of program costs. |

### 9.2 Forward equations

Each lever *i* at adoption `a_i` (0–100) contributes `(a_i / 100) × effect_i` to its channel. Effects are summed by channel and capped at 100%:

```
inflowReduction     = Σ inflow levers       (bail 18, diversion 12, defense 5, records 7)
outflowAdd          = Σ outflow levers      (sentencing 12)
recidivismReduction = Σ recidivism levers   (tutoring 5, reentry 10, in percentage points of the 40% base)
baselineCut         = Σ baseline levers     (postlabor 25)
guardrail (surveillance) is locked at 0% and contributes nothing

releaseMultiplier   = 1 + outflowAdd / 100
adjustedInflow      = 456,000 × (1 − inflowReduction / 100) × (1 − baselineCut / 100)
effectiveRecidivism = 0.40 × (1 − recidivismReduction / 100)

For each year y → y + 1:
  releases_y       = confined_y / 2.5 × releaseMultiplier
  returns_y        = releases_y × effectiveRecidivism
  confined_{y+1}   = max(0, confined_y + adjustedInflow + returns_y − releases_y)
```

Results are rounded to whole people only for display; the engine carries unrounded values through the ten steps. `savingsB = freed / 10,000 × 0.6` (about $60,000 per freed person-year). A board "solves" the goal when the rounded year-10 confined population is at or below 950,000; `solvedYear` is the first year (0–10) in which the rounded stock is at or below the goal.

### 9.3 Levers (at 100% adoption)

| Lever | Category | Channel | Full-adoption effect | Kind | Source tag |
|---|---|---|---|---:|---|
| Bail reform | Front end – fewer admissions | inflow | −18% admissions | policy | `pie2026` |
| Diversion | Front end – fewer admissions | inflow | −12% admissions | policy | `pie2026` |
| Public defense expansion | Front end – fewer admissions | inflow | −5% admissions | policy | `money2026` |
| Record clearance | Front end – fewer admissions | inflow | −7% admissions | AI-enabled | `pie2026` |
| Sentencing reform | Inside – faster releases | outflow | ×1.12 release multiplier | policy | `pie2026` |
| Teacher-led AI tutoring | Inside – fewer returns | recidivism | −5 pp of the 40% base (40% → 38% at full) | AI-enabled | `rand` |
| Reentry support | Back end – fewer returns | recidivism | −10 pp of the 40% base (40% → 36% at full) | policy | `pie2026` |
| Post-labor economics | Economics – move the baseline | baseline | −25% on remaining inflow | economics | `model` (assumption) |
| Refuse surveillance AI | Guardrails | guardrail | locked at 0% adoption | guardrail | `model` (assumption) |

The `model` source tag marks a lever that is an assumption of the model rather than an external citation; the memo's source list skips those tags, and the page labels them accordingly.

### 9.4 Board presets (exact outputs)

| Preset | Adoption map | Confined year 10 | Freed | % freed | Gross savings / yr | Goal status |
|---|---|---:|---:|---:|---:|---|
| **Reset** | All levers 0% | 1,900,000 | 0 | 0.0% | $0 | Not solved; year-10 flows 456,000 in / 760,000 releases / 304,000 returns / net 0; recidivism 40.0%. |
| **Reform** | Bail 50, diversion 45, reentry 40 | 1,602,815 | 297,185 | 15.6% | $17.83B | Not solved; 30 of 190 cells freed. |
| **Transform** | Bail 80, diversion 75, defense 70, records 80, sentencing 80, tutoring 70, reentry 80, postlabor 60 | 958,766 | 941,234 | 49.5% | $56.47B | Just misses by 8,766; year-10 flows 261,630 in / 426,377 releases / 150,938 returns / net −13,810; recidivism 35.4%. |
| **Max all** | Every non-guardrail lever at 100%; surveillance 0% | 707,784 | 1,192,216 | 62.7% | $71.53B | Solved in year 5; effective recidivism 34.0%. |

### 9.5 Backcast: inverting the question

Backcast (`systemSim.backcast`) asks what policy package a fixed year-10 target would require:

- **Target range:** 700,000 to 1,900,000 in steps of 10,000; default 950,000. Targets snap to the grid.
- **Fixed backdrop:** the two AI-enabled levers (`records` and `tutoring`) are held at **100% adoption**; post-labor economics (`postlabor`, type `baseline`) is held at **whatever value is currently on the board**; surveillance is held at **0%**; the five policy levers (`bail`, `diversion`, `defense`, `sentencing`, `reentry`) are set to the same uniform integer adoption `p`.
- **Search:** `p = 0` is evaluated first. If it already lands at or below target, the status is `already-met` and no policy is required. Otherwise `p = 100` is evaluated; if that still misses, the status is `unreachable` (the UI shows the closest result and disables Apply). Otherwise a binary search over whole numbers 0–100 finds the smallest `p` that meets the target.
- **Apply:** writes the Backcast adoption map onto the board (uniform `p` on the five policy levers, 100% on the two AI-enabled levers, the held post-labor value, 0% on surveillance). The result is a custom mix, not a preset.
- **Savings and AI-only comparison:** the AI-enabled-only line is the same fixed backdrop with all five policy levers at 0% (`p = 0`); savings use the same $0.6B-per-10,000-freed arithmetic.

**Reference values** (checked by `scripts/verify-model.mjs`; all start from the Reset board, with post-labor varied where shown):

| Target | Post-labor held at | Status | Uniform policy adoption | Year 10 with package | AI-enabled levers only | Notes |
|---:|---:|---|---:|---:|---:|---|
| 950,000 | 0% | Reachable | 97% | 945,486 | 1,720,988 | 4,514 under target; freed 954,514, $57.27B/yr gross. At 96% the board is 952,458 (2,458 over). |
| 950,000 | 60% | Reachable | 75% | 948,172 | 1,479,323 | 1,828 under target; freed 951,828, $57.11B/yr. At 74% the board is 954,547. |
| 950,000 | 100% | Reachable | 57% | 949,349 | 1,318,212 | Higher baseline cuts lower the required policy adoption further. |
| 700,000 | 0% | Not reachable | — (tested 100%) | 924,686 | 1,720,988 | Closest is 224,686 over target; lowest reachable grid point at this backdrop is 930,000. |
| 710,000 | 100% | Reachable | 100% | — | — | Shows that the edge of the reachable grid depends on the backdrop. |
| 1,800,000 | 0% | Already met | 0% | 1,720,988 | 1,720,988 | AI-enabled levers alone clear the target. |

At post-labor 0%, the AI-enabled levers alone free 179,012 people (about 9.4% of today's population) and land at 1,720,988 — less than a fifth of the way from 1,900,000 to 950,000. That is the Facility board's version of the static model's "AI alone has a ceiling" finding; the exact percentages differ because the engines differ.

### 9.6 Sharing, memo, and what the board does not model

- **URL state:** `?fs=bail-diversion-defense-records-sentencing-tutoring-reentry-postlabor-surveillance&bc=<target>&view=backcast` (values 0–100, joined by hyphens), with `&st=<id>` for a state board (lowercase postal code, e.g. `st=tx`; `state`/`jur`, full state names, and `US`/`national` aliases are also accepted, and an unrecognized value falls back to the national board). `fs` also accepts a preset id, and legacy `target`/`tab`/`mode` parameters are read as aliases. State is restored on load; the page writes the current state back with `history.replaceState` (guarded so `file://` and locked-down browsers fail quietly).
- **Decision memo:** downloads a self-contained HTML file (`prison-break-decision-memo.html`) with the verdict, board inputs, Backcast measures, the eleven-row ten-year path (years 0–10), model limits, and sources behind the levers, plus a Markdown twin (`prison-break-decision-memo.md`). On a state board the title and heading name the state, a **"The state starting point"** section gives the PPI 2026 confined count and its six components, and the source list adds PPI's state report and the scaling caveats.
- **What it does not model:** individual people, sentence lengths, offense types, racial disparities, policing, or whether a released person stays free for life; phase-in or adoption ramps; program costs; marginal (as opposed to average) savings; or any behavioral feedback between releases, crime, and admissions. Lever effects are stated assumptions applied to population-level flow rates, and the 10,000-person cell shading rounds the facility view.

### 9.7 State and jurisdiction boards (50 states + D.C.)

The **Choose a jurisdiction** menu above the board runs the same ten-year Facility engine for any of the 50 states or the District of Columbia. It is a **scaled state board**, not a state forecast: the starting confined count comes from a state source, and the national flow assumptions and lever effects are held constant.

**Starting data.** `systemSim.jurisdictions` in `assets/data.js` holds 51 rows from Prison Policy Initiative, *Punishment Beyond Prisons 2026: Incarceration and Supervision by State* (April 2026), source id `pbp2026`. Each state's `confined` count is the sum of six PPI categories:

| Category | Reference date / note |
|---|---|
| State prisons | December 31, 2023 |
| Federal prisons | Apportioned to state of origin; January 22, 2026 plus a FY2025 U.S. Marshals projection |
| Local jails | Spring 2024 |
| Indian Country jails | June 30, 2024 |
| Youth facilities | October 25, 2023; state counts rounded to the nearest 3 |
| Involuntary commitment | Latest available, 2018–2026 |

Because those reference dates differ by system, a state total is a composite, **not a single-day count**. The 51 state rows sum to **1,883,499** confined; PPI's national total row is **1,884,871**, and the page uses that national row for the "share of the U.S. total" line and state resident population for the "per 100,000 residents" rate. Each row also carries probation and parole counts (2021) for context only; neither enters the simulation.

**Scaling equations.** `jurisdictionBoard(systemSim, profile)` in `assets/model.js` builds each state's configuration without mutating the national data:

```
stock0_state             = confined_state
inflow0_state            = 456,000 × confined_state ÷ 1,900,000
avgStay                  = 2.5 years          (national, held constant)
recidivismRate           = 40%                (national, held constant)
costPerTenThousandBillions = 0.6              (national, held constant; ≈ $61,000/person-year)
lever effects            = unchanged national values
```

Everything else in Section 9.2 applies verbatim, including the $0.6B-per-10,000-freed savings arithmetic, the 10-year horizon, and the `solved` / `solvedYear` rules. Target grid and range adapt to the state's size:

```
step        = 1,000 if confined >= 10,000; 100 if confined >= 2,000; else 10
targetMax   = ceil(stock0 / step) × step
targetMin   = max(step, min(targetMax, round(stock0 × 0.25 / step) × step))
goal        = clamp(round((stock0 / 2) / step) × step, step, targetMax)
if goal < targetMin: goal = targetMin
while goal < targetMax and Backcast(goal from an all-off board) is unreachable:
    goal += step
```

The last loop is a guard for states just above a grid threshold (for example 10,000–17,000 confined with a 1,000-person grid), where rounding half down can land below what full policy adoption can reach. It nudges five states up one step: **Idaho 8,000; Iowa 9,000; New Mexico 7,000; Utah 7,000; West Virginia 6,000**. The national board returns its constants unchanged (`national: true`).

**Backcast on a state board.** The backdrop, search, Apply behavior, and statuses are identical to Section 9.5 — AI-enabled levers at 100%, post-labor held at the board value, surveillance at 0%, and the smallest uniform whole-number policy adoption `p` — but the target snaps to the state grid, clamps to the state range, and defaults to the state half goal. In the UI the Backcast scale labels, slider bounds, explainer, and goal label update to the state; a status with `unreachable` still disables Apply.

**State reference values** (checked by `scripts/verify-model.mjs` and `scripts/audit.mjs`; Backcast rows start from the Reset board with post-labor 0%):

| State | Confined | Half goal | Step / range | Reform (yr 10, $/yr) | Transform (yr 10, $/yr) | Max all (yr 10, $/yr, solved) | Backcast at half goal | AI-only at backdrop |
|---|---:|---:|---|---|---|---|---|---:|
| Texas | 248,287 | 124,000 | 1,000 / 62,000–249,000 | 209,452, $2.33B | 125,289, $7.38B (misses by 1,289) | 92,491, $9.35B, year 5 | p = 97%, 123,554 ($7.48B) | 224,894 |
| California | 167,622 | 84,000 | 1,000 / 42,000–168,000 | 141,404, $1.57B | 84,584, $4.98B (misses by 584) | 62,442, $6.31B, year 5 | p = 97%, 83,413 | 151,829 |
| Florida | 150,809 | 75,000 | 1,000 / 38,000–151,000 | 127,220, $1.42B | 76,100, $4.48B (misses by 1,100) | 56,179, $5.68B, year 5 | p = 98%, 74,494 | 136,600 |
| Alabama | 44,179 | 22,000 | 1,000 / 11,000–45,000 | 37,269, $0.41B | 22,293, $1.31B (misses by 293) | 16,457, $1.66B, year 5 | p = 97%, 21,985 | 40,017 |
| D.C. | 5,069 | 2,500 | 100 / 1,300–5,100 | 4,276, $0.05B | 2,558, $0.15B (misses by 58) | 1,888, $0.19B, year 5 | p = 99%, 2,485 | 4,591 |
| Vermont | 1,525 | 760 | 10 / 380–1,530 | 1,286, $0.01B | 770, $0.05B (misses by 10) | 568, $0.06B, year 5 | p = 97%, 759 ($46.0M) | 1,381 |

Texas shows all three Backcast states on one board: its **half goal 124,000 is reachable at p = 97%** (123,554, 124,733 freed, $7.48B/yr gross); **62,000 is not reachable** — the closest is 120,836 at p = 100%, the lowest reachable grid point is 121,000, and Apply is disabled; **249,000 is already met** at p = 0% because the AI-enabled levers alone reach 224,894. Its Transform preset lands 1,289 over the goal, the state-scale echo of the national 8,766 gap. (At post-labor 60%, Texas's 124,000 goal falls to p = 75%, landing at 123,905 — the same direction as the national board.)

**What the UI and memo add for states.** The state brief shows the six-category composition bar, each category count, share of PPI's national total, confined people per 100,000 residents, probation and parole counts, the source link, and the caveats. The facility visual keeps its 190 cells but each cell represents `stock0 ÷ 190` people, rounded for display; the timeline y-axis ticks and the HUD's savings format (millions below $1B) adapt; the page title, kicker, lede, math note, and Backcast copy all name the state. Print output hides the jurisdiction picker and state jump buttons. The downloaded HTML and Markdown memos add a state title, a **"The state starting point"** section, the `pbp2026` source, and the scaling caveats.

**What state boards do not model.** State-specific sentencing and release rules, average time served, return-to-prison rates, pretrial/jail dynamics, and state cost per person-year are all held at national values. State boards also do not model federal vs. state vs. local splits separately, program costs, or phase-in. They are a way to ask "if this state looked like the national model, what would the arithmetic say?" — not a claim about that state's actual system. Replacing the held-constant values with state data is the obvious next step (see Section 10).

### 9.8 The 50-state opportunity atlas (Section 02, below the board)

The atlas answers a different question from the board: **not "what would this state's board say?" but "where are the biggest state-level prizes, and which levers reach them?"** It sits under the Facility board in Section 02 (`#fsAtlas`) and is entirely computed — no atlas statistic is hardcoded in HTML or data. Two pure functions in `assets/model.js` build it:

- **`stateMetrics(systemSim, profile)`** calls `jurisdictionBoard` for one state, then runs the same shared functions the board uses: `runFacility` with the Reform, Transform, and Max presets (`presetAdoption`), and `backcast` at the state's half goal with AI-enabled levers at 100%, post-labor at 0%, and surveillance at 0%. It returns the board, the PPI components and context counts, `underControl` (`confined + probation + parole`), `halfGoal`, `freedAtGoal` (`confined − halfGoal`), `savingsAtGoal` (`freedAtGoal ÷ 10,000 × 0.6`), the Transform year-10 stock, gap, and `solved` flag, the Max year-10 stock and `solvedYear`, the half-goal Backcast status, adoption, and final stock, and the AI-only final stock.
- **`stateAtlas(systemSim)`** maps `stateMetrics` over all 51 rows (sorted by name), adds `share` (share of PPI's 1,884,871 national row), `controlShare`, `confinedRate` (per 100,000 residents), and `controlRate`, and sums `stateConfinedSum`, `nationalControlTotal`, `nationalFreedAtGoal`, and `nationalSavingsAtGoal`.

**Computed totals and findings** (checked by `scripts/verify-model.mjs` and `scripts/audit.mjs`):

| Quantity | Value | How it is computed |
|---|---:|---|
| Jurisdictions | 51 | 50 states + D.C. in `systemSim.jurisdictions` |
| Confined in state rows | 1,883,499 | Sum of `confined` across the 51 PPI rows (PPI national row: 1,884,871) |
| Under correctional control | 5,495,425 | Sum of `confined + probation + parole` (probation/parole are 2021; a composite, not a single-day count) |
| Freed if every state hits its half goal | 936,539 | Sum of `confined − halfGoal`; equals **98.6%** of the 950,000 national goal |
| Illustrative gross savings at all half goals | $56.19B / yr | `936,539 ÷ 10,000 × $0.6B` |
| Top five states' share of that prize | 39.1% | Texas, California, Florida, Georgia, Ohio |
| Transform reaches the half goal | 18 of 51 | `transformSolved`; the other 33 miss (Delaware, Montana, Vermont, and Wyoming especially close, but still short) |
| Max reaches the half goal | 51 of 51 | 11 boards by year 4, West Virginia alone in year 3, all by year 5 |
| Backcast half goal reachable | 51 of 51 | Uniform policy adoption `p` ranges from 76% (West Virginia) to 100% (Nevada, South Carolina) |
| Highest confinement rate | Louisiana, 1,147 per 100,000 | `confinedRate` |
| Highest under-control rate | Georgia, 4,259 per 100,000 | `controlRate` |

**How the atlas is presented.** The tile grid is a fixed 11-column **schematic**, not a geographic map (the controls say "Color the tiles by," and the group label says "Schematic U.S. state tile grid"); positions live in `ATLAS_GRID` in `assets/site-facility.js` and exist only for layout. Every tile is a real `<button>` with an `aria-label`, reachable by keyboard, with a visible focus outline, and each table row and insight button does the same job. The **Color the tiles by** `<select>` switches tile shading among five metrics (confined, freed at half goal, confined rate per 100,000 residents, under control, under-control rate); tile shading is `alpha = 0.07 + 0.49 × √t`, where `t` is the state's normalized position within the metric's min–max range, with the value printed as text so color is never the only carrier of information. The **Sort the table** `<select>` re-sorts the 51-row table 11 ways: confined high-to-low and low-to-high, state name A–Z, confinement rate high-to-low, freed at half goal high-to-low, savings at half goal high-to-low, Transform gap closest-to-goal first, Max solved earliest year first, Backcast policy adoption lowest first, under-control count high-to-low, and under-control rate high-to-low. Clicking a tile, row, or insight loads that state's board, updates the URL (`&st=<id>`), scrolls to the board, and highlights the source tile. Dark mode adjusts the empty-tile color for contrast; mobile hides tile values (the `<span class="sr-only">` label keeps them), lets the table scroll horizontally inside a focusable region, and lets the controls wrap; print hides the controls and tile grid and compacts the summary, insights, and table.

**CSV export.** `prison-break-state-opportunity-atlas.csv` (generated in the browser from `ATLAS.rows`, 51 data rows, 29 columns, CRLF line endings, RFC-4180 quoting): `State`, `Abbrev`, `Confined`, `State prisons`, `Local jails`, `Federal prisons`, `Indian Country jails`, `Youth facilities`, `Involuntary commitment`, `Probation (2021)`, `Parole (2021)`, `Under correctional control`, `Resident population`, `Confined per 100,000`, `Under control per 100,000`, `Half goal`, `Freed at half goal`, `Savings at half goal ($B/yr)`, `Transform year-10 confined`, `Transform gap to half goal`, `Transform reaches goal` (`yes`/`no`), `Max year-10 confined`, `Max solved year`, `Backcast target`, `Backcast status`, `Backcast policy adoption (%)`, `Backcast year-10 confined`, `AI-only year-10 confined`, and `Source` (`PPI, Punishment Beyond Prisons 2026 (April 2026) state appendix; PB Facility engine (scaled national constants)`). Values are plain numbers (no currency symbols or thousands separators), so the file opens cleanly in any spreadsheet; rates are rounded to whole people per 100,000 and savings to two decimals of $B/yr.

**What the atlas does not claim.** It inherits every state-board caveat above: national stay, return rate, cost, and lever effects are held constant, PPI's categories mix data years (2023–2026), probation and parole are 2021 counts included only in the composite "under control" metric, and "savings at goal" is the same illustrative gross average used on the board — `freed ÷ 10,000 × $0.6B` per year, not a budget forecast and not net of program costs. The tile grid is a schematic for scanning, not a map, and tile positions carry no meaning. The atlas is a way to rank where the arithmetic points and to jump into a state board, not a claim about any state's actual system or politics.

### 9.9 Global prison systems (Section 06, World Prison Brief)

Section 06 (`#global`) and the compact peer table in Section 04 are descriptive arithmetic over the **224 prison systems** in the World Prison Brief "highest to lowest" table, accessed 2026-12-21. The rows live in `assets/data.js` (`global`) exactly as published (`pop`, `rate`, `pretrial`, `occupancy`, `female`, with `null` where WPB lists no value and `estimated: true` for the ten WPB estimates); `id` is the WPB country-profile slug, so the profile link is `https://www.prisonstudies.org/country/<id>`. `globalPeers.ids` lists the 15 rich democracies used for comparison. No share, rank, median, or benchmark result is stored in the data; all are computed at runtime by pure functions in `assets/model.js`:

- **`globalSummary(rows, usId)`** — systems, total prisoners, implied population (`Σ pop ÷ rate × 100,000`), table-wide rate, median rate, U.S. row, implied U.S. population, U.S. shares of prisoners and implied population, rate ranks, pretrial/occupancy/female reporting counts, medians, U.S. ranks, threshold counts, and `globalRegions`.
- **`globalRank(rows, id, key)` / `globalRanks(rows, id)` / `globalRegions(rows)` / `globalMedian(values)`** — competition ranking (1 + rows strictly above), per-region totals and medians, and a median that skips `null`.
- **`globalPeers(rows, peerIds, usId)`** — the 15-system comparison set plus the U.S., sorted by rate; median rate, the U.S. multiple of that median, the U.S. population scaled to the peer median, and the difference.
- **`globalBenchmark(rows, benchId, usId)`** — illustrative arithmetic that holds the U.S. population constant and swaps in one system's rate: `scaled = round(1,833,700 × benchmarkRate ÷ 542)`, change in people, percent change, rate multiple, and the benchmark's own rate rank. Returns `null` for an unknown id.
- **`globalFilter(rows, { region, query })` / `globalSort(rows, key, dir)` / `globalNorm(value)`** — the explorer's search (name, region, slug), region chip filter, and column sort. Sorts return a new array, break ties by name, and put missing values last in both directions.

**Computed reference values** (checked by `scripts/verify-model.mjs` and `scripts/audit.mjs`):

| Quantity | Value | How it is computed |
|---|---:|---|
| Systems listed by WPB | 224 | Rows in `global` |
| Total prison population | 11,459,514 | Sum of `pop` across the 224 rows |
| Implied population | 8,030,057,187 | Sum of `pop ÷ rate × 100,000` |
| Table-wide rate | 142.71 per 100,000 | `11,459,514 ÷ implied population × 100,000` |
| Median rate | 145 per 100,000 | Median of the 224 reported rates |
| U.S. share of prisoners | 16.0% | `1,833,700 ÷ 11,459,514` |
| U.S. share of implied population | 4.2% | Implied U.S. population 338,321,033 ÷ 8,030,057,187 |
| U.S. rate rank / population rank | 4th / 1st of 224 | `globalRank` |
| Highest-rate systems | El Salvador 1,659; Cuba 794; Turkmenistan 576 (est.); United States 542; American Samoa (USA) 538 | `globalTop` by `rate` |
| Pretrial | 218 systems report; median 29.95%; U.S. 25.5% (136th); 11 systems at 70% or more | `globalSummary.pretrial` |
| Occupancy | 209 systems report; median 116.9%; U.S. 86.1% (159th); 133 above 100%, 62 above 150% | `globalSummary.occupancy` |
| 15 rich democracies | Median 98 per 100,000; U.S. rate 5.53× the median; 331,555 people at the median; 1,502,145 fewer (81.9%) | `globalPeers` |
| Benchmark examples | Norway (54): 182,693, −1,651,007 (−90.0%); Japan (33): 111,646, −1,722,054 (−93.9%); Canada (98): 331,555; El Salvador (1,659): 5,612,746, +3,779,046 (+206.1%, more) | `globalBenchmark` |

**How Section 06 is presented.** Six stat tiles, six computed finding cards, a benchmark calculator (all 224 systems in the `<select>` plus seven quick picks, default Norway, two comparison bars, rate ratio and both rate ranks, a **Show the math** block, and the winner `?wpb=<id>` in URL state), and the explorer: search, region chips with system counts, a metric `<select>` for the bar column (rate, population, pretrial, occupancy, female), sortable headers with `aria-sort`, a sticky header, a highlighted U.S. row, per-row **Benchmark** buttons, a live status line, and an empty state with reset. System names link to WPB profiles in a new tab; the link icon is a CSS mask (no glyph characters) and the new-tab hint is screen-reader text.

**What Section 06 does not claim.** WPB definitions, reference dates, and estimates vary by system, so totals are a compilation, not a single-day world census. "World" means the systems WPB lists, not every country or territory. National population is implied from each system's reported prison population and rate. `estimated: true` marks the ten systems whose figures WPB publishes as estimates. The benchmark is illustrative arithmetic, not a forecast, a causal claim, or a policy proposal.

---

## 10. Known limits and what we would do with better access

| Limitation | What would fix it |
|---|---|
| No causal estimate for most levers | Start with record clearance and tutoring pilots; pre-register outcomes; publish null results. |
| Aggregate national constants | Use the Section 02 state boards for PPI's 2026 confined counts, then replace the held-constant 2.5-year stay, 40% return rate, lever effects, and $61,000 cost with state data from insider access and state agencies (admissions, releases, returns, pretrial days, program capacity). |
| Constant average stay | Use state-specific time-served data; model by offense type and admission type. |
| No phase-in or dynamics in the static model | The Section 18 simulator adds a linear ramp and annual stock-flow, but not estimated lags or behavioral feedback. Calibrate lagged returns and capacity responses with local release cohorts. |
| Facility board holds adoption fixed for ten years | Add adoption ramps, phase-in, and capacity constraints; calibrate against observed take-up. |
| Facility baseline is calibrated to hold flat, not independently estimated | Replace 456,000 admissions, 760,000 releases, 40% recidivism, and the 2.5-year stay with jurisdiction admissions, releases, returns, and time-served data. |
| Backcast holds AI levers at 100% and post-labor at the board value | Treat AI adoption and post-labor as search variables or ranges, and show how sensitive the required policy adoption is to each. |
| State boards scale one national model | Fit state-specific average stay, recidivism, admissions, and cost per person; replace the uniform policy-adoption Backcast with state lever-by-lever feasibility. |
| Average savings, not net of costs, in all three engines | Add marginal cost and program-cost estimates per participant and per bed closed. |
| No cost of AI implementation | Add cost per participant for devices, staff, attorneys, evaluation, and infrastructure. |
| Overlap between policy and pretrial lever | Estimate direct AI capacity effect separately from bail-policy effect using local variation. |
| Baseline "nearly 2 million" | Localize P₀, A, J₀, and the simulator's stocks to the jurisdiction being studied. |

---

## 11. Reproducibility

- Constants, levers, bounds, presets, jurisdiction rows, and reference scenarios live in `assets/data.js`; the Facility Simulation lives in `systemSim` (including `systemSim.jurisdictions` from PPI's 2026 state appendix), and the 20-year simulator's `dynamics` and `macroScenarios` live there too.
- Computation lives in `assets/model.js` (`runFacility`, `backcast`, `jurisdictionBoard`, `stateMetrics`, `stateAtlas`, `globalSummary`, `globalPeers`, `globalBenchmark`, `globalFilter`, `globalSort`, `staticImpact`, `simulateDynamics`, `forceImpactDynamics`), exposed as `window.PB_MODEL` in the browser and `module.exports` in Node. `assets/site-dossier.js` and `assets/site-facility.js` call into it rather than duplicating formulas.
- The dashboard recomputes live on every slider change; the labels and formulas above match its code.
- `node scripts/verify-model.mjs` checks 219 anchors and invariants across all three engines, the 51 state boards, the atlas totals, rows, insights, and CSV source, and the World Prison Brief totals, peers, benchmarks, filters, and sorts; `node scripts/audit.mjs` checks the static site, data shape, atlas and global-explorer wiring, and docs; `node scripts/browser-smoke.mjs --verbose` drives the Facility UI and the global explorer end to end in a real browser, national, state, atlas, and WPB.
- To check a scenario by hand, use sections 3 and 5 for the static model, section 8 for the 20-year simulator, and sections 9, 9.7, 9.8, and 9.9 for the Facility Simulation, Backcast, state boards, opportunity atlas, and World Prison Brief comparisons.

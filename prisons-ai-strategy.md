# Prisons, Complexity, and AI: A Strategy Brief

**Prepared:** December 21, 2026
**Working question:** Can AI help us get to a society with fewer prisoners and fewer prisons, where people are behaving well — and if so, what should we push on the AI front?

---

## 0. The short version

1. **The premise is half-right, and the half that's wrong matters.** Crime in the U.S. is at or near historic lows, and incarceration is far below its peak — but nearly 2 million people are still confined on any given day, state prisons have added back about 56,000 people since 2022, and immigration detention grew 58% in the last year. "Fewer prisoners and prisons" is a direction of travel, not a description of the present.
2. **Prisons are not one system; they are thousands of systems.** 1,566 state prisons, 98 federal prisons, 3,116 local jails, 1,277 juvenile facilities, 220 immigration detention facilities, 77 tribal jails, plus military and civil-commitment beds — costing at least **$445 billion a year**.
3. **AI's highest-value role is not "smarter prisons." It is shrinking the system's footprint and repairing its exits:** record clearance, public-defense and legal-aid capacity, correctional education, reentry navigation, family contact, independent oversight, and public budget transparency.
4. **AI's worst role is the one the market is already selling: risk prediction and surveillance.** Risk scores have documented racial bias and legitimacy problems; emotion and "future criminal" prediction are prohibited or high-risk under the EU AI Act; and mail-scanning AI in Nevada was approved on a study with 18 identified methodological weaknesses and false-positive rates as high as 80% elsewhere.
5. **The right success metric is not "prisons run better."** It is: *fewer people confined, less harm to victims and communities, better outcomes after release, and no expansion of surveillance.* Every AI project should be judged by whether it moves those numbers — and killed if it doesn't.
6. **Push now:** eight Tier 1 initiatives (Section 4). **Pilot carefully:** five Tier 2 uses with evaluation and safeguards. **Refuse:** a short list of red lines (Section 4.3).

---

## 1. First, test the premise: "fewer prisoners and prisons — people are behaving well"

### What's true

- **Crime is genuinely low.** Preliminary 2025 FBI data show the nationwide Index crime rate hit its lowest point since 1960 ([Prison Policy Initiative, *Mass Incarceration: The Whole Pie 2026*](https://www.prisonpolicy.org/reports/pie2026.html)).
- **Incarceration is well below its peak.** State prisons hold about 15% fewer people than at the end of 2019, and average daily jail populations are about 12% smaller than in 2019.
- **Incarceration is not what's producing safety.** Reviews of the evidence find long prison sentences do little to deter future crime, and incarceration can have no effect or a mildly criminogenic effect ([PPI, summarizing NIJ](https://www.prisonpolicy.org/reports/pie2026.html)).
- **Victims themselves prefer alternatives.** In a 2022 survey of violent-crime victims, **75%** preferred accountability through options beyond imprisonment, **80%** preferred investing in mental health treatment over prisons and jails, **72%** preferred rehabilitation incentives over full sentences, and **71%** preferred reducing jail populations through pretrial release, diversion, or treatment ([PPI](https://www.prisonpolicy.org/reports/pie2026.html)).

### What's not true — or is only partly true

| Claim | Reality |
|---|---|
| "We have fewer prisoners now." | Nearly **2 million** people are confined in the U.S. on any given day. State prisons added back ~56,000 people since 2022 — undoing about a quarter of pandemic-era decarceration. ICE detention rose **58%** (25,200 people) between 2025 and 2026 and accounts for virtually all growth in mass incarceration since the prior report ([PPI 2026](https://www.prisonpolicy.org/reports/pie2026.html)). |
| "We have fewer prisons." | The physical plant is enormous and fragmented: 1,566 state prisons, 98 federal prisons, 3,116 local jails, 1,277 juvenile correctional facilities, 220 immigration detention facilities, and 77 Indian country jails ([PPI 2026](https://www.prisonpolicy.org/reports/pie2026.html)). |
| "People are behaving well, so we don't need prisons." | Crime is low, but the system is still doing a great deal of confining for things that are not serious violence: **4 out of 5** people in prison or jail are held for offenses other than drug offenses; about **362,000** are held for drug offenses; only about **120,000** people on any given day are convicted and serving misdemeanor sentences under a year ([PPI 2026](https://www.prisonpolicy.org/reports/pie2026.html)). Pretrial detention still holds about **465,000** people (426,000 in local jails), and many are there because they are too poor to make bail. |
| "It's a U.S. problem only." | The U.S. has the highest prison rate among comparable democracies — **1,833,700** people imprisoned, a rate of **542 per 100,000** ([World Prison Brief](https://www.prisonstudies.org/)). But El Salvador's rate is **1,659 per 100,000**; Brazil holds **964,668** people at **439 per 100,000** and 143.8% occupancy; the Philippines holds **171,247** people at 362% of capacity; and India's prisons are 72.6% pretrial detainees with 112.7% occupancy ([World Prison Brief](https://www.prisonstudies.org/highest-lowest)). The U.S. is an outlier among rich democracies, not an outlier among all nations. |
| "Prisons are basically free / just a government line item." | At least **$445 billion/year** all-in, including **$203.2 billion** on policing, **$115.8 billion** on corrections, **$54.3 billion** on immigration/border policing and detention, and **$43.8 billion** on judicial and legal services. Families and individuals pay **$27.7 billion+** more in fines, fees, bail premiums, commissary, and communications ([PPI, *Following the Money 2026*](https://www.prisonpolicy.org/reports/money2026.html)). |

### The better north star

So the goal is not "zero prisons tomorrow." It is:

> **Fewer people confined, for shorter periods, under humane conditions, with less crime and more repair — and an AI agenda that is measured against that, not against how efficiently the carceral system runs.**

That framing is both honest about violence and sexual offenses (about **47%** of people in prison and jail are held for legally "violent" offenses, so reforms that exempt them cannot produce international-norm incarceration levels) and clear that most incarceration is not about people who pose an ongoing lethal threat.

---

## 2. Why this system is so hard to change: a complexity map

Prisons are a "wicked problem" not because one thing is broken, but because ten things reinforce each other.

| Layer | What's going on | Why it blocks AI or simple reform |
|---|---|---|
| **Fragmentation** | Thousands of independent agencies: municipal police, county jails and sheriffs, state prison systems, federal BOP, immigration detention, juvenile systems, tribal jails, private operators. | No single owner, no shared identifiers, no common data model, no unified procurement. |
| **Churn** | About **472,300** prison admissions a year, **7.6 million** jail bookings a year, and people cycling in days or hours. | Snapshot data misses the churn; interventions have to work at the speed of booking and release, not annual budgets. |
| **Population mix** | Most people in jails are pretrial or serving short sentences; state and federal prisons hold longer sentences; only ~120,000 jail detainees are convicted misdemeanor sentence-servers. | A "prison" product often misses jails; a "jail" product often misses prisons; pretrial and sentenced populations need different rights and tools. |
| **Money and incentives** | In 2025: policing $203.2B, corrections $115.8B, immigration/border $54.3B, judicial/legal $43.8B. Families pay $27.7B+ in fees, commissary, and phone/video charges. County jails can "rent" beds to federal agencies. | Budgets reward heads on beds, staff counts, and expansion. Efficiency without a decarceration frame can entrench the system. |
| **Conditions** | Overcrowding, solitary, untreated mental illness and substance use, violence, deaths by suicide and overdose, restricted family contact. Globally, Philippines (362%) and Brazil (144%) show extreme overcrowding. | Conditions are where surveillance AI is most eagerly sold — and where it can do the most harm. |
| **Recidivism is measured badly** | The most recent BJS 10-year study found **82%** of people released from state prisons were arrested at some point within 10 years — more than half of those within the first year. For people imprisoned for a violent offense, **69%** were rearrested within five years, but only **33%** were rearrested for another violent offense. States typically publish only one recidivism measure, and few publish probation recidivism at all ([PPI 2026](https://www.prisonpolicy.org/reports/pie2026.html)). | Rearrest ≠ conviction ≠ reincarceration. AI built on "risk of arrest" will reproduce policing patterns rather than predict harm. |
| **Victims and repair** | Victims want accountability, safety, and mental health investment — not necessarily long prison terms (75%/80%/72%/71% in the 2022 survey above). | A decarceration agenda must have a serious answer on victim safety and repair; AI doesn't resolve the politics of violence. |
| **Data infrastructure** | Agencies report different things, on different timelines, with different definitions; contracts and vendor algorithms are often secret; few states publish real-time recidivism or jail-use data. | Any AI built on this data inherits its gaps and biases. Data infrastructure is itself a high-impact intervention. |
| **Law and rights** | Due process, equal protection, right to counsel, Eighth Amendment conditions, discovery, privacy, public records, and (in Europe) the EU AI Act. | Criminal-justice AI is high-stakes: legal errors deprive people of liberty. Human review and contestability are not optional. |
| **Political economy** | Prison building, private prisons (small financially but symbolic), prison labor, commissary/telecom commissions, jail-bed rentals, police budgets, and tough-on-crime electoral incentives. | The entities that would buy AI often benefit from more incarceration, not less. Procurement is a political act. |

**Implication:** The highest-leverage AI is not a single "prison AI." It's a portfolio that attacks the bottlenecks where information asymmetry keeps people locked up or locked out — eligibility, records, hearings, reentry, oversight, and budgets.

---

## 3. What AI actually changes — and what it doesn't

### Where AI is genuinely strong

Modern AI is excellent at **language and pattern work at scale**:

- Reading and summarizing messy case files, statutes, and eligibility rules.
- Extracting structured data from scanned documents, forms, incident reports, and contracts.
- Translating, drafting, and simplifying text for people with low literacy or limited English.
- Tutoring and practicing skills adaptively.
- Flagging anomalies in large logs (use-of-force reports, grievance files, death reviews, mail-scan flags, budgets).

Those strengths map precisely onto the bottlenecks that keep people confined unnecessarily and make reentry fail.

### Where AI is weak or dangerous

- **Predicting future crime or "dangerousness."** Risk tools have a documented bias problem: ProPublica's 2016 *Machine Bias* investigation found a widely used risk assessment was more likely to falsely flag Black defendants as high risk and to miss white defendants who reoffended ([ProPublica](https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing)). And the underlying label is usually "rearrest," which measures policing, not harm.
- **Emotion or "deception" detection.** The science is contested and the law is moving against it. The EU AI Act prohibits emotion recognition in the workplace and education (with narrow medical/safety exceptions) and bans social scoring by public authorities ([EU AI Act, Article 5](https://artificialintelligenceact.eu/article/5/)).
- **Predictive scoring from personality traits.** Article 5 bans AI risk assessments of natural persons to predict criminal offending based solely on profiling or personality traits — with a narrow exception for supporting human assessment based on objective, verifiable facts directly linked to criminal activity ([Article 5](https://artificialintelligenceact.eu/article/5/)).
- **Autonomous decisions.** Sentencing, bail, parole, discipline, and release are legitimacy-bound decisions. They require reasons, contestability, and a human who can be wrong and be held accountable.

### The efficiency trap

Most "prison tech" sold today makes the institution better at observing and managing confined people: scanning mail, monitoring calls, flagging contraband, predicting "incidents," scheduling staff. Some of it may be legitimate safety work. But **optimizing the carceral system without shrinking it makes mass incarceration more durable.** Every AI project should have to answer: *If this works perfectly, does it reduce confinement and harm, or does it just make confinement cheaper and harder to see?*

### A concrete caution: Nevada's mail-scanning vote

In December 2026, Nevada's Board of Prison Commissioners greenlit mail scanning based on a "gap analysis" that advocates found had **18 methodological weaknesses**: it extrapolated from one maximum-security prison to the whole state, counted "flags" without confirming drugs, ignored drugs entering through staff and other channels, and didn't compare mail to other sources. Automated drug detectors used in other states have shown **false-positive rates as high as 80%**. Meanwhile, places that adopted mail scanning — Pennsylvania, Missouri, Illinois — saw drug use or overdoses worsen, not improve. The same analysis notes Nevada recorded at least 9 overdose deaths but at least 13 suicides in 2025, pointing to untreated conditions over contraband ([PPI, Dec. 10, 2026](https://www.prisonpolicy.org/blog/2026/12/10/nevada-mail-scanning/)). This is the pattern to watch: **a technology sold as safety, adopted on weak evidence, cutting off family contact, and ignoring the underlying causes.**

---

## 4. Where to push on the AI front: a tiered portfolio

### 4.1 Tier 1 — Push now (high impact, acceptable risk, human-in-the-loop)

These are the projects where AI's language and data strengths produce outsized public value, and where failure is recoverable by a human review step.

#### 1. Record clearance, expungement, and resentencing screening

- **What AI does:** Parses a person's criminal history, matches it against current state eligibility rules, generates a plain-language eligibility report with citations, drafts the filing, and routes it to legal aid or a public defender for verification and filing.
- **Why it matters:** Millions of people carry old records that block jobs, housing, and licenses. Clear My Record and similar tools have shown that automating eligibility review can move far more people through the process than human-only review — while keeping attorneys in the loop for accuracy and representation.
- **Guardrails:** Never auto-file; every output must be source-linked and verified by a human; multilingual; handles sealed and diversely disposed cases; logs every decision for audit and appeal; built open-source and reusable across states.
- **Why it's the flagship:** It is the clearest "prison break" use case: it directly creates exits and reduces the carceral footprint without adding surveillance.

#### 2. Jail-use and decarceration data commons

- **What AI does:** Helps under-resourced counties and nonprofits extract, clean, and standardize jail rosters, pretrial populations, admissions, lengths of stay, and budgets; turns them into public dashboards and anomaly alerts (e.g., a spike in people held more than X days for misdemeanors).
- **Why it matters:** The U.S. has no real-time national picture of jail use. 7.6 million bookings a year and 465,000 people in pretrial detention are governed by scattered county data. Better data lets advocates and officials see where decarceration is possible and hold systems accountable.
- **Guardrails:** Open data standards; no personally identifying data in public dashboards; privacy-preserving aggregation; community review before publication.

#### 3. Public defense and legal aid capacity

- **What AI does:** Drafts routine motions, summarizes discovery, helps identify missing discovery, translates client interviews, explains court notices to clients, and supports deadline and hearing management. It does *not* replace counsel.
- **Why it matters:** Indigent defense is chronically underfunded — PPI's budget analysis notes the government spends only about **$7.9 billion** on the constitutional right to counsel ([PPI, *Following the Money 2026*](https://www.prisonpolicy.org/reports/money2026.html)). AI leverage here expands the capacity of the side that protects liberty, rather than the side that predicts and punishes.
- **Guardrails:** Defense-side tools must be privileged and confidential; no data sharing with prosecutors or vendors; human attorney review required; rigorous validation against hallucinated citations; state bar guidance.

#### 4. Correctional education and instruction

- **What AI does:** Adaptive tutoring for literacy, math, GED, English, and vocational skills, delivered on secure tablets or offline classroom devices. It complements teachers; it does not replace them.
- **Why it matters:** RAND's meta-analysis of correctional education found participants had **43% lower odds of recidivating**, a **13 percentage-point reduction in recidivism risk**, and **13% higher odds of employment after release** ([RAND RR-266](https://www.rand.org/pubs/research_reports/RR266.html)). It may be cost-effective compared with reincarceration. AI tutoring is one plausible way to expand access inside facilities that face teacher shortages.
- **Guardrails:** No content learned from incarcerated users for other purposes; no surveillance creep; teacher oversight; offline functionality; accessible for literacy and disability needs; evaluate learning outcomes, not just usage.

#### 5. Reentry and benefits navigation

- **What AI does:** Voice- and text-based assistance to get state ID, Social Security and Medicaid benefits, food assistance, housing referrals, job applications, court-date reminders, and expungement follow-ups. Plain language, multilingual, works on basic phones and kiosks.
- **Why it matters:** Reentry failure is often administrative failure — a missing ID or missed appointment can mean a new technical violation or incarceration. A navigator that reduces those failure points directly reduces recidivism and system contact.
- **Guardrails:** Human caseworker backup; strict privacy; no sharing of reentry data with parole/probation for enforcement; transparent referrals with no paid placement kickbacks; accessible design.

#### 6. Family contact and communication

- **What AI does:** Translation for letters, phone calls, and visits; scheduling assistance; reading support for children or low-literacy family members; low-cost transcription/translation of documents. It does **not** replace physical mail or in-person contact with scan-only systems.
- **Why it matters:** Family contact improves in-prison safety and post-release success ([PPI](https://www.prisonpolicy.org/blog/2026/12/10/nevada-mail-scanning/)). Families already pay $27.7 billion+ in fees, commissary, and communications ([PPI](https://www.prisonpolicy.org/reports/money2026.html)); AI can lower language and logistics barriers without adding fees.
- **Guardrails:** No scanning/filtering that treats family contact as contraband; privacy against third-party vendors; preserve physical mail; no use of family conversations for investigations.

#### 7. Independent oversight and conditions monitoring

- **What AI does:** Classifies and summarizes grievances, use-of-force reports, death reviews, solitary-confinement logs, and inspection findings; flags patterns for independent auditors, journalists, and public defenders.
- **Why it matters:** Conditions are portioned out of sight. AI can help a small oversight body read thousands of pages it could never read manually, and spot patterns (e.g., deaths by suicide outnumbering overdoses in Nevada) that official narratives miss.
- **Guardrails:** Built for **independent** monitors, not the facility's own risk-management; source documents preserved; no automated discipline; whistleblower protections; human investigation of every flag.

#### 8. Budget and contract transparency

- **What AI does:** Extracts line items from state and county budgets, contracts, commission accounts, and vendor reports; compares cost-per-person, staffing, commissary revenue, and phone rates across jurisdictions.
- **Why it matters:** PPI's budget work shows where money actually goes — including policing growth, immigration enforcement, and family-paid fees. AI can make public budgets legible to journalists and local officials.
- **Guardrails:** Accuracy checks against official documents; public methodology; no speculative numbers; clear separation of AI extraction from analysis.

**Portfolio view of Tier 1:**

| Initiative | Impact on confinement | Feasibility | Risk | Time to value |
|---|---|---|---|---|
| Record clearance | Very high | High (existing models) | Medium (legal accuracy) | 6–12 months |
| Jail-use data commons | High | Medium | Low | 6–18 months |
| Public defense / legal aid | High | Medium–high | Medium (privilege, accuracy) | 6–12 months |
| Correctional education | High (long-term) | Medium | Low–medium | 12–24 months |
| Reentry navigation | Medium–high | High | Low–medium | 6–12 months |
| Family contact | Medium | High | Low | 3–9 months |
| Oversight analytics | Medium–high | Medium | Medium (data access) | 6–18 months |
| Budget transparency | Medium | High | Low | 3–6 months |

### 4.2 Tier 2 — Careful pilots only (evidence, safeguards, sunset)

These can help, but only with strong evaluation, community oversight, and an honest willingness to stop.

1. **Risk and needs assessment as decision *support* — never as sentencing or release automation.**
   - Use validated, locally recalibrated instruments; exclude race proxies; document every override; publish validation and subgroup accuracy; require a human decision-maker and an appealable explanation. Under the EU AI Act, law-enforcement risk assessment and administration of justice are high-risk uses ([Annex III](https://artificialintelligenceact.eu/annex/3/)).
   - The core question is not "is the model accurate?" but "does using it reduce incarceration and disparities, or does it launder old biases with math?" ProPublica's *Machine Bias* is the cautionary baseline ([ProPublica](https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing)).

2. **911/emergency triage and pre-arrest deflection.**
   - Use AI to route non-emergency calls to mental-health or social services, translate in real time, and surface prior contacts — with clinician-led response and no autonomous dispatch of police or coercive action. Measure arrests avoided and harm not escalated; watch for racial and disability disparities.

3. **Clinician and administrative documentation in jails/prisons.**
   - AI scribing and scheduling can reduce the paperwork burden that keeps clinicians from treating people, and can help identify untreated mental illness and suicide risk earlier. Guardrails: no use of notes for discipline; no data sharing with prosecution; clinician sign-off; suicide-risk output must route to a clinician, never to custody staff alone.

4. **Contraband detection (X-ray, mail scanning, phone/content analysis).**
   - If piloted, require: published false-positive rates, confirmation by a human before any consequence, no cutting off physical mail, data on how drugs actually enter, independent audit, and an evaluation of whether overdoses or violence actually fall. Nevada's experience is the benchmark for what not to accept ([PPI](https://www.prisonpolicy.org/blog/2026/12/10/nevada-mail-scanning/)).

5. **Legal research and brief analysis for courts or counsel.**
   - Useful for summarizing precedent and checking filings, but only with source citations, disclosure of use, confidentiality, and human verification. Courts should not adopt autonomous "AI judges" or unreviewable risk outputs.

### 4.3 Tier 3 — Red lines: do not build, do not buy, do not allow

These are mission-inverting or rights-violating. They should be named explicitly in any AI policy or procurement standard.

1. **Predicting "future criminality" from biometrics, emotion, voice stress, personality, or "character" traits.** Article 5 of the EU AI Act bans profiling/personality-based criminal risk prediction, and bans emotion recognition in workplace and education contexts ([Article 5](https://artificialintelligenceact.eu/article/5/)).
2. **Autonomous decisions about arrest, bail, charges, sentences, parole, or solitary confinement.** AI may support research and drafting; it may not decide.
3. **Always-on surveillance in cells, showers, or toilets; continuous audio; biometric tracking of visitors, staff, or family; facial recognition over scraping.** These are disproportionate, chilling, and often illegal.
4. **AI-driven punishment or discipline** — using behavior data, scores, or "risk" to assign solitary, restrict visits, or revoke privileges without due process.
5. **Social scoring by public authorities** — using AI to score residents or benefit recipients in unrelated contexts, which the EU AI Act prohibits ([Article 5](https://artificialintelligenceact.eu/article/5/)).
6. **Carceral optimization without a decarceration frame** — tools that maximize bed capacity, predict "incident" risk for staffing cuts, or expand detention capacity (including immigration detention, which grew 58% last year) while claiming to be "evidence-based."
7. **Replacing counsel, clinicians, interpreters, or judges with unreviewed models** — especially in high-stakes, language- and trauma-heavy encounters.
8. **Exporting surveillance AI from wealthy jurisdictions to overcrowded LMIC systems** (Philippines at 362% occupancy, Brazil at 144%, India at 72.6% pretrial) as a substitute for reducing pretrial detention and overcrowding.

---

## 5. Governance: ten rules of the road

Grounded in NIST's AI Risk Management Framework ([NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework)) and the EU AI Act's prohibitions ([Art. 5](https://artificialintelligenceact.eu/article/5/)) and high-risk classifications ([Annex III](https://artificialintelligenceact.eu/annex/3/)), any U.S. state, county, or city adopting justice AI should require:

1. **Human decision-maker and contestable output.** Every consequential decision has a named human, a written reason, and an appeal.
2. **Source-linked explanations.** Every AI output in a legal, medical, or eligibility context cites the document or rule it relied on.
3. **No expansion of surveillance.** Procurements must state what new data is collected, who can access it, and how it cannot be reused for enforcement.
4. **Data minimization and retention limits.** Collect only what the task needs; delete on a schedule; no vendor training on incarcerated people's data.
5. **Mandatory bias and accuracy testing — before deployment and ongoing.** Disaggregate by race, ethnicity, sex, age, disability, language, and ZIP code; publish false-positive and false-negative rates.
6. **Independent evaluation with pre-registration.** Third-party evaluators; published protocols; outcome measures defined in advance; results published whether positive or negative.
7. **Procurement transparency.** Public contracts, model cards, version numbers, change logs, and audit rights; no trade-secret shield over accuracy claims.
8. **Community and impacted-person oversight.** Formerly incarcerated people, families, victims/survivors, and public defenders sit on review boards with real veto power.
9. **Sunset and kill switches.** Every pilot expires; if harm metrics or disparity gaps worsen, it stops automatically.
10. **Data and privacy law alignment.** Comply with state privacy laws, records laws, and constitutional discovery; treat jail and prison data as sensitive; ban re-identification.

---

## 6. Metrics: how we know AI is actually helping

### North star

**Fewer people confined, shorter and more humane confinement, less victimization, better reentry — and no surveillance expansion.**

### Outcome dashboard (system level)

| Domain | Metric | Direction |
|---|---|---|
| Confinement | Total confined; incarceration rate per 100,000; prison admissions; jail bookings; average length of stay; jail bed days | Down |
| Pretrial | People held pretrial; share held on bail they cannot afford; median pretrial length | Down |
| Safety | Victimization rates (reported and surveyed); violent victimization; community violence; arrests for serious offenses | Down or stable |
| Recidivism | Rearrest, reconviction, reincarceration, and new prison sentence — reported separately, by offense type and time window | Down, especially serious reoffending |
| Conditions | Use of force; solitary confinement days; deaths by suicide/overdose; grievances; family visits and physical mail | Down harmful events; up contact |
| Reentry | Employment, housing stability, benefit enrollment, ID possession, program completion | Up |
| Education | Enrollment, hours taught, literacy/math gains, GED attainment | Up |
| Equity | Disparities in above by race, ethnicity, age, gender, disability, immigration status | Narrowed |
| Cost | Total spend; cost per person; family-paid fees and phone costs; overtime | Down or reallocated |
| Legitimacy | Public trust; victim satisfaction; staff injury rates | Up trust; down injury |

### AI-specific dashboard (project level)

- **Accuracy:** precision, recall, false-positive rate, false-negative rate, calibration.
- **Disparity:** subgroup error rates and decision-rate gaps.
- **Human factors:** override rate (and reasons); time saved per worker; training completed; staff trust.
- **Contestability:** appeals filed, success rate, time to resolution.
- **Safety:** incidents linked to AI use; errors harming people; breach incidents.
- **Legitimacy:** data access requests; community complaints; audit findings closed.
- **Net effect:** did the tool reduce confinement or reentry failure — or only speed up paperwork?

### Adversarial guardrails

Stop or redesign if: disparity gaps widen; false positives lead to wrongful confinement or discipline; family contact falls; data is shared with enforcement beyond the stated purpose; vendor refuses audit; or the tool's only demonstrated benefit is institutional efficiency.

---

## 7. What I'd push on the AI front: a 12-month agenda for "Prison Break"

If the goal is a society with fewer prisoners and prisons where people are behaving well, the initiative should brand itself around **exits, not containment**. "Prison Break" is a fitting name if it means breaking the cycle and the system's grip — not building better cells.

### Priority 1: Record clearance at scale (months 0–12)

- Partner with legal aid, public defenders, and a state with clear expungement law.
- Build an open-source eligibility screener + filing copilot: source-linked, human-verified, multilingual.
- Measure: applications filed, records cleared, time per case, accuracy, wrongful denials.
- **Why first:** direct exits, measurable, builds trust, creates reusable civic infrastructure.

### Priority 2: Jail-use transparency (months 0–9)

- Work with 2–3 counties and a university to open jail-use data (admissions, pretrial, length of stay, budget).
- Build a public dashboard and anomaly alerts; train local advocates to use it.
- Measure: data published, news coverage, policy changes, reductions in pretrial detention.

### Priority 3: Public-defense and legal-aid AI lab (months 3–12)

- Sector-specific, privileged tools for drafting, discovery, translation, and client communication.
- Bar-reviewed guidelines; evaluation on accuracy and time saved; no data leaving the defense ecosystem.
- Measure: cases handled, motions filed, hours saved, clients reached, error audits.

### Priority 4: Inside-out learning (months 6–18)

- Pilot AI tutoring for literacy/math/GED in one or two facilities, teacher-led.
- Independent evaluation of learning gains and post-release education outcomes.
- Measure: hours of instruction, learning gains, GED pass rates, recidivism over time.

### Priority 5: Reentry navigator (months 3–9)

- Voice-first, multilingual assistant for ID, benefits, housing, jobs, and expungement; human caseworker handoff.
- Measure: IDs obtained, benefits enrolled, housing placements, reincarceration within 12 months.

### Priority 6: Oversight lens (months 6–18)

- Text-analytics toolkit for independent prison monitors and journalists: grievances, use-of-force, deaths, solitary, mail-scan flags.
- Measure: patterns surfaced, investigations opened, policy changes, condition improvements.

### Enabling work (all year)

- **Evidence registry:** pre-register every pilot; publish results (including null results).
- **Model procurement standard:** adopt the ten rules in Section 5.
- **Legislative push:** ban criminal-risk prediction from personality/biometrics; require accuracy and bias reporting; bar surveillance expansion; require public contracts.
- **Convening:** formerly incarcerated leaders, victims/survivors, public defenders, county sheriffs, corrections officials, technologists, and civil liberties groups — equal voice, shared metrics.

### What "winning" looks like in 3–5 years

- Record clearing is automatic or near-automatic in several states, with AI doing eligibility and drafting and attorneys doing verification.
- Community-level jail and pretrial data is public and used in budget fights.
- Public defenders have AI leverage comparable to prosecutors, with privilege and evaluation guardrails.
- Correctional education includes effective AI tutoring where teachers are scarce.
- At least one state or county can show a measurable reduction in confined population and pretrial detention without a rise in serious crime — and points to AI-assisted reentry and record clearance as part of the story.
- A clear ban on predictive "future criminal" AI and carceral surveillance expansion in at least a few jurisdictions.

---

## 8. Limits, caveats, and what I'd verify next

- **U.S.-centric evidence.** The report leans on U.S. data; global comparisons come from the World Prison Brief and vary in vintage and definition. The dynamics of pretrial-heavy, overcrowded systems in Brazil, India, the Philippines, and elsewhere are different and deserve their own analysis.
- **Crime data are preliminary.** The "lowest since 1960" figure is based on preliminary 2025 FBI data; it can be revised and does not capture unreported crime or victimization surveys.
- **Recidivism is definition-dependent.** The 82%/69%/33% figures measure rearrest; conviction or reincarceration rates are lower. States' data infrastructure is weak.
- **No original evaluation.** The AI project ideas are grounded in documented precedents (RAND correctional education, Clear My Record-type record clearance, PPI budget/data work), but each requires local piloting and independent evaluation before scale.
- **The hardest problem is not technical.** Violence, victim safety, racial equity, and the political economy of punishment are political and moral questions. AI can make exits cheaper and oversight sharper; it cannot substitute for a political coalition that wants fewer prisoners and prisons.
- **The strongest counter-argument to "push AI now"** is that any criminal-justice AI accelerates surveillance and legitimizes risk scoring. That is a real risk, and the only credible answer is a portfolio that (a) refuses the surveillance uses outright and (b) demonstrates measurable decarceration wins. If the wins don't materialize, the skeptics are right.

---

## Sources

1. Prison Policy Initiative, *Mass Incarceration: The Whole Pie 2026* — https://www.prisonpolicy.org/reports/pie2026.html
2. Prison Policy Initiative, *Following the Money 2026* — https://www.prisonpolicy.org/reports/money2026.html
3. Prison Policy Initiative, *States of Incarceration: The Global Context 2024* — https://www.prisonpolicy.org/global/2024.html
4. Prison Policy Initiative, "Nevada's Prison Commissioners greenlight mail scanning despite lack of evidence as required by law" (Dec. 10, 2026) — https://www.prisonpolicy.org/blog/2026/12/10/nevada-mail-scanning/
5. World Prison Brief, highest to lowest prison population rates — https://www.prisonstudies.org/highest-lowest
6. World Prison Brief, country pages — https://www.prisonstudies.org/
7. RAND Corporation, *Evaluating the Effectiveness of Correctional Education: A Meta-Analysis* (RR-266, 2013) — https://www.rand.org/pubs/research_reports/RR266.html
8. ProPublica, *Machine Bias* (May 23, 2016) — https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing
9. EU Artificial Intelligence Act, Article 5 (prohibited practices) — https://artificialintelligenceact.eu/article/5/
10. EU Artificial Intelligence Act, Annex III (high-risk AI systems) — https://artificialintelligenceact.eu/annex/3/
11. NIST, AI Risk Management Framework — https://www.nist.gov/itl/ai-risk-management-framework

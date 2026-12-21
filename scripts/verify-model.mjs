#!/usr/bin/env node
/*
 * Verifies the pure model math in assets/model.js against assets/data.js.
 * Run: node scripts/verify-model.mjs
 *
 * These are calibration and regression checks for scenario arithmetic, not
 * predictions. If a constant or preset changes on purpose, update the
 * expected anchors here and in docs/02-impact-model.md together.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const MODEL = require(path.join(root, "assets", "model.js"));

// Load assets/data.js the way the browser does: as a script assigning to window.
function loadData() {
  const code = fs.readFileSync(path.join(root, "assets", "data.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: "assets/data.js" });
  return sandbox.window.PB_DATA;
}

const D = loadData();
const S = D.systemSim;

let passed = 0;
const failures = [];
const notes = [];

function check(name, condition, detail) {
  if (condition) {
    passed++;
  } else {
    failures.push(name + (detail ? " -- " + detail : ""));
  }
}

function near(name, actual, expected, tolerance = 0.01) {
  const ok = Math.abs(actual - expected) <= tolerance;
  check(name, ok, "expected " + expected + ", got " + actual);
}

function eq(name, actual, expected) {
  check(name, actual === expected, "expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
}

function section(title) {
  notes.push("\n" + title);
}

/* ---------- 1. Data shape ---------- */

section("Data");
const levers = MODEL.flattenLevers(S);
const active = levers.filter((l) => !l.locked && l.type !== "guardrail");
eq("8 active levers", active.length, 8);
eq("1 locked guardrail", levers.filter((l) => l.locked).length, 1);
const effects = Object.fromEntries(active.map((l) => [l.id, [l.type, l.effect]]));
const expectedEffects = {
  bail: ["inflow", 18],
  diversion: ["inflow", 12],
  defense: ["inflow", 5],
  records: ["inflow", 7],
  sentencing: ["outflow", 12],
  tutoring: ["recidivism", 5],
  reentry: ["recidivism", 10],
  postlabor: ["baseline", 25]
};
for (const [id, pair] of Object.entries(expectedEffects)) {
  check("lever " + id + " type/effect", effects[id] && effects[id][0] === pair[0] && effects[id][1] === pair[1], JSON.stringify(effects[id]));
}
const C = S.constants;
eq("stock0", C.stock0, 1900000);
eq("inflow0", C.inflow0, 456000);
eq("avgStay", C.avgStay, 2.5);
eq("recidivismRate", C.recidivismRate, 0.4);
eq("targetStock", C.targetStock, 950000);
eq("years", C.years, 10);

for (const id of ["reset", "reform", "transform", "max"]) {
  check("preset " + id + " exists", S.presets.some((p) => p.id === id));
  const a = MODEL.presetAdoption(S, id);
  check("preset " + id + " has every lever", levers.every((l) => a[l.id] !== undefined));
  eq("preset " + id + " matches itself", MODEL.matchesPreset(S, a), id);
}
eq("preset transform values", JSON.stringify(MODEL.presetAdoption(S, "transform")), JSON.stringify({
  bail: 80, diversion: 75, defense: 70, records: 80, sentencing: 80, tutoring: 70, reentry: 80, postlabor: 60, surveillance: 0
}));

/* ---------- 2. Facility Simulation anchors ---------- */

section("Facility Simulation presets");
const anchors = {
  reset: { finalStock: 1900000, freed: 0, pctFreed: 0, savingsB: 0, solved: false, solvedYear: null, flows: { inflow: 456000, releases: 760000, returns: 304000, net: 0 } },
  reform: { finalStock: 1602815, freed: 297185, pctFreed: 15.6, savingsB: 17.83, solved: false, solvedYear: null },
  transform: { finalStock: 958766, freed: 941234, pctFreed: 49.5, savingsB: 56.47, solved: false, solvedYear: null },
  max: { finalStock: 707784, freed: 1192216, pctFreed: 62.7, savingsB: 71.53, solved: true, solvedYear: 5 }
};
const presetRuns = {};
for (const [id, exp] of Object.entries(anchors)) {
  const r = MODEL.runFacility(S, MODEL.presetAdoption(S, id));
  presetRuns[id] = r;
  eq(id + " finalStock", r.finalStock, exp.finalStock);
  eq(id + " freed", r.freed, exp.freed);
  near(id + " pctFreed", r.pctFreed, exp.pctFreed, 0.06);
  near(id + " savingsB", r.savingsB, exp.savingsB, 0.006);
  eq(id + " solved", r.solved, exp.solved);
  eq(id + " solvedYear", r.solvedYear, exp.solvedYear);
  eq(id + " timeline points", r.timeline.length, 11);
  eq(id + " timeline starts at stock0", r.timeline[0].confined, 1900000);
}
near("reset flows inflow", presetRuns.reset.flows.inflow, 456000, 1e-6);
near("reset flows releases", presetRuns.reset.flows.releases, 760000, 1e-6);
near("reset flows returns", presetRuns.reset.flows.returns, 304000, 1e-6);
near("reset flows net", presetRuns.reset.flows.net, 0, 1e-6);
near("reset effectiveRecidivism", presetRuns.reset.effectiveRecidivism, 0.4, 1e-9);

// Timeline values for Transform (year-by-year path).
const transformPath = [1900000, 1623538, 1425372, 1283327, 1181511, 1108529, 1056217, 1018719, 991842, 972576, 958766];
eq("transform timeline matches", JSON.stringify(presetRuns.transform.timeline.map((d) => d.confined)), JSON.stringify(transformPath));

// Guardrail cannot be adopted, and is not in any preset above zero.
check("guardrail locked in runFacility", (() => {
  const a = MODEL.presetAdoption(S, "max");
  a.surveillance = 100;
  const r = MODEL.runFacility(S, a);
  return r.adoption.surveillance === 0 && r.finalStock === presetRuns.max.finalStock;
})());

// Lever effects behave as stated at full adoption.
const only = (id) => ({ [id]: 100 });
near("bail 100 cuts inflow 18%", MODEL.runFacility(S, only("bail")).adjustedInflow, 456000 * 0.82, 1e-6);
near("postlabor 100 cuts baseline 25%", MODEL.runFacility(S, only("postlabor")).adjustedInflow, 456000 * 0.75, 1e-6);
near("sentencing 100 raises releases x1.12", MODEL.runFacility(S, only("sentencing")).releaseMultiplier, 1.12, 1e-9);
near("tutoring+reentry cap recidivism reduction at 100", MODEL.runFacility(S, { tutoring: 100, reentry: 100 }).effectiveRecidivism, 0.4 * 0.85, 1e-9);
near("all eight active levers at 100% leave 58% of inflow x 75% baseline", MODEL.runFacility(S, { bail: 100, diversion: 100, defense: 100, records: 100, postlabor: 100 }).adjustedInflow, 456000 * 0.58 * 0.75, 1e-6);
const capProbe = {
  constants: { stock0: 1000, inflow0: 100, avgStay: 1, recidivismRate: 0.5, targetStock: 500, years: 2, costPerTenThousandBillions: 0.6 },
  categories: [{ id: "x", name: "x", color: "#000", levers: [{ id: "huge", name: "Huge", type: "inflow", effect: 150, kind: "policy" }] }],
  presets: []
};
near("inflow reduction caps at 100%", MODEL.runFacility(capProbe, { huge: 100 }).adjustedInflow, 0, 1e-9);
near("recidivism reduction caps at 100%", MODEL.runFacility({
  constants: { stock0: 1000, inflow0: 100, avgStay: 1, recidivismRate: 0.5, targetStock: 500, years: 2, costPerTenThousandBillions: 0.6 },
  categories: [{ id: "x", name: "x", color: "#000", levers: [{ id: "huge", name: "Huge", type: "recidivism", effect: 150, kind: "policy" }] }],
  presets: []
}, { huge: 100 }).effectiveRecidivism, 0, 1e-9);

/* ---------- 3. Backcast ---------- */

section("Backcast");
// Default 950,000 target, AI-enabled at 100%, post-labor wherever the board is.
const bcDefault = MODEL.backcast(S, 950000, MODEL.presetAdoption(S, "reset"));
eq("backcast default target", bcDefault.targetStock, 950000);
eq("backcast default status", bcDefault.status, "reachable");
check("backcast default required adoption is an integer 1..100", Number.isInteger(bcDefault.requiredAdoption) && bcDefault.requiredAdoption > 0 && bcDefault.requiredAdoption <= 100, String(bcDefault.requiredAdoption));
check("backcast default result reaches target", bcDefault.result.finalStock <= 950000, String(bcDefault.result.finalStock));
check("backcast default AI-only does not reach target", bcDefault.aiOnly.result.finalStock > 950000 && bcDefault.aiOnly.result.solved === false, String(bcDefault.aiOnly.result.finalStock));
const bcBelow = MODEL.backcast(S, 950000, MODEL.presetAdoption(S, "reset"));
const belowAdoption = {};
for (const id of S.backcast.policyLevers) belowAdoption[id] = bcBelow.requiredAdoption - 1;
for (const id of S.backcast.aiLevers) belowAdoption[id] = 100;
const belowRun = MODEL.runFacility(S, belowAdoption);
check("backcast default is minimal (p-1 misses)", belowRun.finalStock > 950000, "p-1 final " + belowRun.finalStock + ", p final " + bcDefault.result.finalStock);

// Fixed backdrop: AI-enabled = 100, non-policy non-AI held current, guardrail 0.
eq("backcast AI-only adoption records", bcDefault.aiOnly.adoption.records, 100);
eq("backcast AI-only adoption tutoring", bcDefault.aiOnly.adoption.tutoring, 100);
eq("backcast AI-only policy zero", bcDefault.aiOnly.adoption.bail + bcDefault.aiOnly.adoption.diversion + bcDefault.aiOnly.adoption.defense + bcDefault.aiOnly.adoption.sentencing + bcDefault.aiOnly.adoption.reentry, 0);
eq("backcast AI-only postlabor follows board (reset=0)", bcDefault.aiOnly.adoption.postlabor, 0);
eq("backcast guardrail stays refused", bcDefault.result.adoption.surveillance, 0);

// Post-labor current value changes the answer.
const bcWithPost = MODEL.backcast(S, 950000, { ...MODEL.presetAdoption(S, "reset"), postlabor: 60 });
check("backcast requires less policy at postlabor 60", bcWithPost.requiredAdoption !== null && bcWithPost.requiredAdoption < bcDefault.requiredAdoption, "60 postlabor p=" + bcWithPost.requiredAdoption + " vs " + bcDefault.requiredAdoption);
check("backcast keeps board postlabor in result", bcWithPost.result.adoption.postlabor === 60 && bcWithPost.aiOnly.adoption.postlabor === 60);

// Already met: target at or above stock0.
const bcAlready = MODEL.backcast(S, 1900000, MODEL.presetAdoption(S, "reset"));
eq("backcast already-met status", bcAlready.status, "already-met");
eq("backcast already-met required 0", bcAlready.requiredAdoption, 0);
check("backcast already-met at 1.9M", bcAlready.result.finalStock <= 1900000);

// Unreachable: lowest target with no post-labor.
const bcUnreachable = MODEL.backcast(S, 700000, MODEL.presetAdoption(S, "reset"));
eq("backcast 700k without postlabor is unreachable", bcUnreachable.status, "unreachable");
eq("backcast unreachable required is null", bcUnreachable.requiredAdoption, null);
eq("backcast unreachable shows 100% policy closest", bcUnreachable.closest.adoption.bail, 100);
check("backcast unreachable gap is positive", bcUnreachable.gap > 0 && bcUnreachable.closest.result.finalStock > 700000, "gap " + bcUnreachable.gap);
check("backcast unreachable closest is at or below AI-only", bcUnreachable.closest.result.finalStock < bcUnreachable.aiOnly.result.finalStock);

// 700k is below even the all-in ceiling (707,784), so it stays unreachable;
// stronger post-labor economics shrinks the gap without closing it.
const bc700Post = MODEL.backcast(S, 700000, { ...MODEL.presetAdoption(S, "reset"), postlabor: 100 });
eq("backcast 700k with postlabor 100 is still unreachable", bc700Post.status, "unreachable");
check("backcast postlabor shrinks the 700k gap", bc700Post.gap > 0 && bc700Post.gap < bcUnreachable.gap, bc700Post.gap + " vs " + bcUnreachable.gap);
eq("backcast 700k all-in closest equals Max anchor", bc700Post.closest.result.finalStock, 707784);

// 710k is reachable once post-labor economics is at 100%.
const bc710 = MODEL.backcast(S, 710000, { ...MODEL.presetAdoption(S, "reset"), postlabor: 100 });
eq("backcast 710k with postlabor 100 is reachable", bc710.status, "reachable");
check("backcast 710k result satisfies target", bc710.result.finalStock <= 710000, String(bc710.result.finalStock));
eq("backcast 710k needs full policy adoption", bc710.requiredAdoption, 100);

// Target snapping / clamping.
eq("backcast snaps target to step", MODEL.backcast(S, 953217, {})?.targetStock, 950000);
eq("backcast clamps target to max", MODEL.backcast(S, 5000000, {})?.targetStock, 1900000);
eq("backcast clamps target to min", MODEL.backcast(S, 1, {})?.targetStock, 700000);

// Applying the package reproduces Backcast result.
function applyBackcast(S, bc, board) {
  const next = { ...board };
  for (const id of S.backcast.policyLevers) next[id] = bc.requiredAdoption;
  for (const id of S.backcast.aiLevers) next[id] = 100;
  next.surveillance = 0;
  return next;
}
const applied = MODEL.runFacility(S, applyBackcast(S, bcDefault, MODEL.presetAdoption(S, "reset")));
eq("applying backcast package reproduces result", applied.finalStock, bcDefault.result.finalStock);


/* ---------- 3b. State / jurisdiction boards ---------- */

section("State jurisdiction boards");
const JURIS = S.jurisdictions;
const stateList = JURIS ? JURIS.list : [];
eq("jurisdiction source is PPI Punishment Beyond Prisons 2026", JURIS.source, "pbp2026");
const stateSrc = D.sources.find((s) => s.id === "pbp2026");
check("state source entry exists with report URL", !!stateSrc && stateSrc.org === "Prison Policy Initiative" && stateSrc.url === "https://www.prisonpolicy.org/reports/correctionalcontrol2026.html" && stateSrc.date === "April 2026", JSON.stringify(stateSrc));
eq("51 jurisdictions (50 states + D.C.)", stateList.length, 51);
eq("jurisdiction ids are unique", new Set(stateList.map((p) => p.id)).size, 51);
check("includes D.C. and no national row", stateList.some((p) => p.id === "DC" && p.name === "District of Columbia") && !stateList.some((p) => /national|united states/i.test(p.id + p.name)));
check("state rows sorted by name", stateList.every((p, i) => i === 0 || stateList[i - 1].name.localeCompare(p.name) <= 0));
eq("state confined rows sum to 1,883,499", stateList.reduce((sum, p) => sum + p.confined, 0), 1883499);
eq("national confined reference total", JURIS.nationalConfinedTotal, 1884871);
check("every state confined equals six confinement categories", stateList.every((p) => p.confined === p.statePrisons + p.federalPrisons + p.localJails + p.tribalJails + p.youth + p.involuntaryCommitment && p.confined > 0 && p.population > 0 && p.probation >= 0 && p.parole >= 0));
check("Texas anchor confined 248,287; Vermont 1,525; D.C. 5,069", stateList.find((p) => p.id === "TX").confined === 248287 && stateList.find((p) => p.id === "VT").confined === 1525 && stateList.find((p) => p.id === "DC").confined === 5069);

const natBoard = MODEL.jurisdictionBoard(S, null);
check("national board is flagged national and preserves constants", natBoard.national === true && natBoard.constants.stock0 === 1900000 && natBoard.constants.inflow0 === 456000 && natBoard.constants.targetStock === 950000);
eq("national backcast range", [natBoard.targetMin, natBoard.targetMax, natBoard.step, natBoard.targetStock].join(","), "700000,1900000,10000,950000");
check("national board keeps national backcast config", natBoard.backcast.targetMin === S.backcast.targetMin && natBoard.backcast.targetMax === S.backcast.targetMax && natBoard.backcast.targetStep === S.backcast.targetStep && natBoard.backcast.defaultTarget === S.backcast.defaultTarget && natBoard.backcast.policyLevers.length === 5 && natBoard.backcast.aiLevers.length === 2);

function stateBoard(id) {
  const p = stateList.find((x) => x.id === id);
  const built = MODEL.jurisdictionBoard(S, p);
  return { p, built, cfg: { constants: built.constants, backcast: built.backcast, categories: S.categories, presets: S.presets } };
}

// Scaling invariants across all 51 jurisdictions.
let scaleOk = true, gridOk = true, flatOk = true, bcOk = true;
for (const p of stateList) {
  const built = MODEL.jurisdictionBoard(S, p);
  const expectedStep = p.confined >= 10000 ? 1000 : p.confined >= 2000 ? 100 : 10;
  if (built.step !== expectedStep || built.targetMax % built.step !== 0 || built.targetMin % built.step !== 0 || built.targetStock % built.step !== 0) gridOk = false;
  if (Math.abs(built.constants.inflow0 - 456000 * p.confined / 1900000) > 1e-6 || built.constants.stock0 !== p.confined || built.constants.avgStay !== 2.5 || built.constants.recidivismRate !== 0.4 || built.constants.costPerTenThousandBillions !== 0.6) scaleOk = false;
  if (built.targetMax < p.confined || built.targetMin < built.step || built.targetMin > p.confined * 0.25 + built.step || built.targetStock < built.targetMin || built.targetStock > built.targetMax) gridOk = false;
  const cfg = { constants: built.constants, backcast: built.backcast, categories: S.categories };
  const flat = MODEL.runFacility(cfg, {});
  if (Math.abs(flat.finalStock - p.confined) > 1e-6) flatOk = false;
  const bcGoal = MODEL.backcast(cfg, built.targetStock, {});
  if (bcGoal.targetStock !== built.targetStock || bcGoal.status === "unreachable") bcOk = false;
  const bcTop = MODEL.backcast(cfg, built.targetMax, {});
  if (bcTop.status !== "already-met" || bcTop.requiredAdoption !== 0) bcOk = false;
}
check("all 51 state boards scale stock0 and inflow0 linearly", scaleOk);
check("all 51 target grids valid (step, min, goal, max >= baseline)", gridOk);
check("all 51 all-off baselines hold flat at the state confined count", flatOk);
check("all 51 default half goals are reachable and max target is already-met", bcOk);
check("state boards do not mutate national data", S.constants.stock0 === 1900000 && S.constants.inflow0 === 456000 && S.constants.targetStock === 950000 && S.presets.length === 4);

// Texas anchors.
const tx = stateBoard("TX");
eq("TX board: step 1,000; goal 124,000; min 62,000; max 249,000", [tx.built.step, tx.built.targetStock, tx.built.targetMin, tx.built.targetMax].join(","), "1000,124000,62000,249000");
near("TX board inflow0 scaled", tx.built.constants.inflow0, 456000 * 248287 / 1900000, 1e-6);
const txBoard = {
  reset: MODEL.runFacility(tx.cfg, MODEL.presetAdoption(S, "reset")),
  reform: MODEL.runFacility(tx.cfg, MODEL.presetAdoption(S, "reform")),
  transform: MODEL.runFacility(tx.cfg, MODEL.presetAdoption(S, "transform")),
  max: MODEL.runFacility(tx.cfg, MODEL.presetAdoption(S, "max"))
};
eq("TX Reset stays at 248,287", txBoard.reset.finalStock, 248287);
eq("TX Reform anchor 209,452 (freed 38,835; $2.33B)", [txBoard.reform.finalStock, txBoard.reform.freed, txBoard.reform.savingsB.toFixed(2)].join(","), "209452,38835,2.33");
eq("TX Transform anchor 125,289 (freed 122,998; $7.38B; misses half goal by 1,289)", [txBoard.transform.finalStock, txBoard.transform.freed, txBoard.transform.savingsB.toFixed(2), txBoard.transform.solved, txBoard.transform.finalStock - txBoard.transform.targetStock].join(","), "125289,122998,7.38,false,1289");
eq("TX Max anchor 92,491 (freed 155,796; $9.35B; solved year 5)", [txBoard.max.finalStock, txBoard.max.freed, txBoard.max.savingsB.toFixed(2), txBoard.max.solved, txBoard.max.solvedYear].join(","), "92491,155796,9.35,true,5");
const txBc = MODEL.backcast(tx.cfg, 124000, {});
eq("TX Backcast goal 124,000: reachable p=97, result 123,554, $7.48B, AI-only 224,894", [txBc.status, txBc.requiredAdoption, txBc.result.finalStock, txBc.result.savingsB.toFixed(2), txBc.aiOnly.result.finalStock].join(","), "reachable,97,123554,7.48,224894");
const txBcTop = MODEL.backcast(tx.cfg, 249000, {});
eq("TX Backcast at 249,000: already-met, AI-only 224,894", [txBcTop.status, txBcTop.requiredAdoption, txBcTop.aiOnly.result.finalStock].join(","), "already-met,0,224894");
const txUnreach = MODEL.backcast(tx.cfg, 62000, {});
check("TX Backcast 62,000 is unreachable; closest 120,836 at p=100", txUnreach.status === "unreachable" && txUnreach.requiredAdoption === null && txUnreach.closest.result.finalStock === 120836, JSON.stringify([txUnreach.status, txUnreach.requiredAdoption, txUnreach.closest.result.finalStock]));
check("TX lowest reachable grid point is 121,000", MODEL.backcast(tx.cfg, 121000, {}).status === "reachable" && MODEL.backcast(tx.cfg, 120000, {}).status === "unreachable", JSON.stringify({ at121000: MODEL.backcast(tx.cfg, 121000, {}).status, at120000: MODEL.backcast(tx.cfg, 120000, {}).status }));
check("nudged half-way goals stay reachable (ID 8,000; IA 9,000; NM 7,000; UT 7,000; WV 6,000)", [MODEL.jurisdictionBoard(S, stateList.find((p) => p.id === "ID")).targetStock, MODEL.jurisdictionBoard(S, stateList.find((p) => p.id === "IA")).targetStock, MODEL.jurisdictionBoard(S, stateList.find((p) => p.id === "NM")).targetStock, MODEL.jurisdictionBoard(S, stateList.find((p) => p.id === "UT")).targetStock, MODEL.jurisdictionBoard(S, stateList.find((p) => p.id === "WV")).targetStock].join(","), "8000,9000,7000,7000,6000");
eq("TX target grid clamps and snaps (1 -> 62,000; 9,999,999 -> 249,000; 123,456 -> 123,000)", [MODEL.backcast(tx.cfg, 1, {}).targetStock, MODEL.backcast(tx.cfg, 9999999, {}).targetStock, MODEL.backcast(tx.cfg, 123456, {}).targetStock].join(","), "62000,249000,123000");

// California, Florida, Alabama, Vermont, Alaska, D.C. anchors.
const ca = stateBoard("CA");
eq("CA board: goal 84,000; Transform 84,584 (misses by 584); Backcast p=97, 83,413, AI-only 151,829", [ca.built.targetStock, MODEL.runFacility(ca.cfg, MODEL.presetAdoption(S, "transform")).finalStock, MODEL.backcast(ca.cfg, 84000, {}).requiredAdoption, MODEL.backcast(ca.cfg, 84000, {}).result.finalStock, MODEL.backcast(ca.cfg, 84000, {}).aiOnly.result.finalStock].join(","), "84000,84584,97,83413,151829");
const fl = stateBoard("FL");
eq("FL board: goal 75,000; Backcast p=98, 74,494, AI-only 136,600", [fl.built.targetStock, MODEL.backcast(fl.cfg, 75000, {}).requiredAdoption, MODEL.backcast(fl.cfg, 75000, {}).result.finalStock, MODEL.backcast(fl.cfg, 75000, {}).aiOnly.result.finalStock].join(","), "75000,98,74494,136600");
const al = stateBoard("AL");
const alReform = MODEL.runFacility(al.cfg, MODEL.presetAdoption(S, "reform"));
const alTransform = MODEL.runFacility(al.cfg, MODEL.presetAdoption(S, "transform"));
const alMax = MODEL.runFacility(al.cfg, MODEL.presetAdoption(S, "max"));
const alBc = MODEL.backcast(al.cfg, 22000, {});
eq("AL board: goal 22,000; Reform $0.41B; Transform 22,293 ($1.31B, misses by 293); Max 16,457", [al.built.targetStock, alReform.savingsB.toFixed(2), alTransform.finalStock, alTransform.savingsB.toFixed(2), alTransform.finalStock - alTransform.targetStock, alMax.finalStock, alMax.solvedYear].join(","), "22000,0.41,22293,1.31,293,16457,5");
eq("AL Backcast goal: p=97, 21,985, $1.33B, AI-only 40,017", [alBc.status, alBc.requiredAdoption, alBc.result.finalStock, alBc.result.savingsB.toFixed(2), alBc.aiOnly.result.finalStock].join(","), "reachable,97,21985,1.33,40017");
const vt = stateBoard("VT");
const vtMax = MODEL.runFacility(vt.cfg, MODEL.presetAdoption(S, "max"));
const vtBc = MODEL.backcast(vt.cfg, 760, {});
eq("VT board: step 10; goal 760; min 380; max 1,530; inflow 366", [vt.built.step, vt.built.targetStock, vt.built.targetMin, vt.built.targetMax].join(","), "10,760,380,1530");
near("VT inflow0 scaled", vt.built.constants.inflow0, 366, 1e-6);
eq("VT Max: 568 confined, freed 957, $0.06B, solved year 5", [vtMax.finalStock, vtMax.freed, vtMax.savingsB.toFixed(2), vtMax.solvedYear].join(","), "568,957,0.06,5");
eq("VT Backcast goal: p=97, 759, $0.05B, AI-only 1,381", [vtBc.status, vtBc.requiredAdoption, vtBc.result.finalStock, vtBc.result.savingsB.toFixed(2), vtBc.aiOnly.result.finalStock].join(","), "reachable,97,759,0.05,1381");
eq("VT target snaps to step 10 (764 -> 760)", MODEL.backcast(vt.cfg, 764, {}).targetStock, 760);
const ak = stateBoard("AK");
eq("AK board: step 100; goal 2,500; Backcast p=98, 2,489, AI-only 4,563", [ak.built.step, ak.built.targetStock, MODEL.backcast(ak.cfg, 2500, {}).requiredAdoption, MODEL.backcast(ak.cfg, 2500, {}).result.finalStock, MODEL.backcast(ak.cfg, 2500, {}).aiOnly.result.finalStock].join(","), "100,2500,98,2489,4563");
const dc = stateBoard("DC");
eq("DC board: step 100; goal 2,500; inflow 1,217; Backcast p=99, 2,485, AI-only 4,591", [dc.built.step, dc.built.targetStock, Math.round(dc.built.constants.inflow0), MODEL.backcast(dc.cfg, 2500, {}).requiredAdoption, MODEL.backcast(dc.cfg, 2500, {}).result.finalStock, MODEL.backcast(dc.cfg, 2500, {}).aiOnly.result.finalStock].join(","), "100,2500,1217,99,2485,4591");

/* ---------- 3c. State opportunity atlas ---------- */

section("State opportunity atlas");
check("PB_MODEL exports stateMetrics and stateAtlas", typeof MODEL.stateMetrics === "function" && typeof MODEL.stateAtlas === "function");
const atlas = MODEL.stateAtlas(S);
check("atlas covers all 51 boards in list order", atlas.rows.length === 51 && atlas.rows.every((r, i) => r.id === stateList[i].id));
eq("atlas totals: confined 1,883,499; national total 1,884,871; population 334,914,896", [atlas.stateConfinedSum, atlas.nationalConfinedTotal, atlas.nationalPopulation].join(","), "1883499,1884871,334914896");
eq("atlas totals: under control 5,495,425; freed at half goals 936,539", [atlas.nationalControlTotal, atlas.nationalFreedAtGoal].join(","), "5495425,936539");
near("atlas savings at half goals $56.19B", atlas.nationalSavingsAtGoal, 56.19234, 1e-4);
check("atlas shares sum to state share of national total", Math.abs(atlas.rows.reduce((a, r) => a + r.share, 0) - (atlas.stateConfinedSum / atlas.nationalConfinedTotal * 100)) < 1e-9);
check("atlas control shares sum to 100%", Math.abs(atlas.rows.reduce((a, r) => a + r.controlShare, 0) - 100) < 1e-9);
check("atlas rows: under control = confined + probation + parole; freed = confined - half goal; savings scaled", atlas.rows.every((r) =>
  r.underControl === r.confined + r.probation + r.parole &&
  r.freedAtGoal === r.confined - r.halfGoal &&
  Math.abs(r.savingsAtGoal - (r.freedAtGoal / 10000) * 0.6) < 1e-9 &&
  r.halfGoal === r.board.targetStock &&
  Math.abs(r.confinedRate - (r.confined / r.population) * 100000) < 1e-9 &&
  Math.abs(r.controlRate - (r.underControl / r.population) * 100000) < 1e-9
));
check("atlas rows: Transform gap matches final, solved iff final <= goal", atlas.rows.every((r) =>
  r.transformGap === r.transformFinal - r.halfGoal && r.transformSolved === (r.transformFinal <= r.halfGoal) &&
  (r.transformSolved ? r.transformGap <= 0 : r.transformGap > 0)
));
check("atlas rows: every Max board solves by year 5", atlas.rows.every((r) => r.maxFinal <= r.halfGoal && r.maxSolvedYear >= 3 && r.maxSolvedYear <= 5));
check("atlas rows: every Backcast goal reachable and AI-only is above goal", atlas.rows.every((r) =>
  r.backcastStatus === "reachable" && r.backcastFinal <= r.halfGoal && r.aiOnlyFinal > r.halfGoal
));
eq("atlas preset outcomes: 18 Transform solves; 11 Max by year 4; WV alone in year 3", [atlas.rows.filter((r) => r.transformSolved).length, atlas.rows.filter((r) => r.maxSolvedYear <= 4).length, atlas.rows.filter((r) => r.maxSolvedYear === 3).map((r) => r.id).join(",")].join(","), "18,11,WV");
eq("atlas Backcast adoption range: WV 76% low; NV + SC 100% high", [
  Math.min(...atlas.rows.map((r) => r.backcastAdoption)),
  Math.max(...atlas.rows.map((r) => r.backcastAdoption)),
  atlas.rows.filter((r) => r.backcastAdoption === 76).map((r) => r.id).join(","),
  atlas.rows.filter((r) => r.backcastAdoption === 100).map((r) => r.id).sort().join(",")
].join(","), "76,100,WV,NV,SC");
const txAtlas = atlas.rows.find((r) => r.id === "TX");
check("atlas TX row: 248,287 / goal 124,000 / freed 124,287 / $7.46B / under control 709,056", txAtlas.confined === 248287 && txAtlas.halfGoal === 124000 && txAtlas.freedAtGoal === 124287 && Math.abs(txAtlas.savingsAtGoal - 7.45722) < 1e-6 && txAtlas.underControl === 709056 && txAtlas.probation === 367156 && txAtlas.parole === 93613);
check("atlas TX row: Transform 125,289 miss 1,289; Max 92,491 yr 5; Backcast p=97 123,554; AI-only 224,894", txAtlas.transformFinal === 125289 && txAtlas.transformGap === 1289 && txAtlas.transformSolved === false && txAtlas.maxFinal === 92491 && txAtlas.maxSolvedYear === 5 && txAtlas.backcastStatus === "reachable" && txAtlas.backcastAdoption === 97 && txAtlas.backcastFinal === 123554 && txAtlas.aiOnlyFinal === 224894);
near("atlas TX share of national total 13.17%", txAtlas.share, 13.1726256, 1e-5);
near("atlas TX confinement rate 814 per 100k", txAtlas.confinedRate, 813.9676, 1e-3);
near("atlas TX under-control rate 2,325 per 100k", txAtlas.controlRate, 2324.5222, 1e-3);
const txMetrics = MODEL.stateMetrics(S, stateList.find((p) => p.id === "TX"));
check("atlas TX row derives from stateMetrics", txMetrics.id === "TX" && txMetrics.halfGoal === txAtlas.halfGoal && txMetrics.transformFinal === txAtlas.transformFinal && txMetrics.maxFinal === txAtlas.maxFinal && txMetrics.backcastAdoption === txAtlas.backcastAdoption && txMetrics.underControl === txAtlas.underControl);
check("stateAtlas leaves the source jurisdiction rows untouched", stateList.find((p) => p.id === "TX").confined === 248287 && stateList.find((p) => p.id === "VT").confined === 1525);

/* ---------- 4. Steady-state impact model anchors ---------- */

section("Static impact model");
function runStaticPreset(id) {
  const p = D.presets.find((x) => x.id === id);
  return MODEL.staticImpact(
    { model: D.model, levers: D.levers },
    { policy: p.policy, levers: MODEL.leversForMode(D.levers, p.use) }
  );
}
const staticAnchors = {
  statusquo: { remaining: 1883098, reduction: 16902 },
  aionly: { remaining: 1839185, reduction: 60815 },
  reform: { remaining: 1611185, reduction: 288815 },
  transform: { remaining: 1200917, reduction: 699083 }
};
for (const [id, exp] of Object.entries(staticAnchors)) {
  const r = runStaticPreset(id);
  near(id + " remaining", r.remaining, exp.remaining, 0.5);
  near(id + " reduction", r.totalReduction, exp.reduction, 0.5);
  near(id + " policyBeds", r.policyBeds, D.model.baselineConfined * (D.presets.find((x) => x.id === id).policy / 100), 1e-6);
}
const reformStatic = runStaticPreset("reform");
near("reform pct reduction", (reformStatic.totalReduction / D.model.baselineConfined) * 100, 15.2, 0.05);
near("reform savings total", reformStatic.savingsTotal, 288815 * (115.8e9 / 1900000), 1e6);
// AI at full power, no reform = 1,770,917
const highAI = MODEL.staticImpact({ model: D.model, levers: D.levers }, { policy: 0, levers: MODEL.leversForMode(D.levers, "high") });
near("AI high no reform remaining", highAI.remaining, 1770917, 1);

/* ---------- 5. 20-year dynamics anchors ---------- */

section("20-year dynamics");
const dynConfig = { dynamics: D.dynamics, levers: D.levers };
const DEFAULT_MACRO = { aiAcceleration: 0.4, postLaborAdoption: 0.1, scientificProgress: 0.2, surveillanceExpansion: 0.1 };
const zero = MODEL.zeroLevers(D.levers);
const baseRows = MODEL.simulateDynamics(dynConfig, { macro: {}, policy: 0, levers: zero });
eq("baseline rows count", baseRows.length, 21);
near("baseline year-20 total", baseRows[20].total, 1880823, 1);
const liveRows = MODEL.simulateDynamics(dynConfig, { macro: DEFAULT_MACRO, policy: 12, levers: MODEL.leversForMode(D.levers, "central") });
near("live initial (Reform+AI) year-20 total", liveRows[20].total, 1599727, 1);

for (const sc of D.macroScenarios) {
  const rows = MODEL.simulateDynamics(dynConfig, {
    macro: {
      aiAcceleration: sc.aiAcceleration,
      postLaborAdoption: sc.postLaborAdoption,
      scientificProgress: sc.scientificProgress,
      surveillanceExpansion: sc.surveillanceExpansion
    },
    policy: sc.policy,
    levers: MODEL.leversForMode(D.levers, sc.use)
  });
  notes.push("  scenario " + sc.id.padEnd(12) + " " + Math.round(rows[20].total).toLocaleString("en-US"));
}
const scenarioExpected = { statusquo: 1871727, reform: 1599727, transform: 1130766, postlabor: 1410703, surveillance: 1821555 };
for (const sc of D.macroScenarios) {
  const rows = MODEL.simulateDynamics(dynConfig, {
    macro: {
      aiAcceleration: sc.aiAcceleration,
      postLaborAdoption: sc.postLaborAdoption,
      scientificProgress: sc.scientificProgress,
      surveillanceExpansion: sc.surveillanceExpansion
    },
    policy: sc.policy,
    levers: MODEL.leversForMode(D.levers, sc.use)
  });
  near("scenario " + sc.id + " year-20", rows[20].total, scenarioExpected[sc.id], 1);
}
const fi = MODEL.forceImpactDynamics(dynConfig, zero);
near("force baseline end", fi.baseEnd, 1880823, 1);
const forceExpected = {
  policy: 352885,
  postlabor: 268728,
  ai: 122694,
  surveillance: -52884,
  science: 41548
};
for (const item of fi.items) {
  near("force " + item.id + " effect", item.effect, forceExpected[item.id], 1);
  notes.push("  force " + item.id.padEnd(12) + " " + Math.round(item.effect).toLocaleString("en-US"));
}
const orderExpected = ["policy", "postlabor", "ai", "surveillance", "science"];
eq("force ranking order", JSON.stringify(fi.items.map((x) => x.id)), JSON.stringify(orderExpected));

/* ---------- 6. Report Backcast numbers for docs ---------- */

section("Backcast reference values (for docs/memo)");
for (const post of [0, 60, 100]) {
  const b = MODEL.backcast(S, 950000, { ...MODEL.presetAdoption(S, "reset"), postlabor: post });
  notes.push(
    "  950k target, postlabor " + String(post).padStart(3) + "% -> status " + b.status +
    ", policy p=" + b.requiredAdoption +
    ", AI-only " + b.aiOnly.result.finalStock.toLocaleString("en-US") +
    ", result " + b.result.finalStock.toLocaleString("en-US") +
    " (freed " + b.result.freed.toLocaleString("en-US") + ", $" + b.result.savingsB.toFixed(2) + "B/yr)"
  );
}
const u = MODEL.backcast(S, 700000, {});
notes.push("  700k target, postlabor 0% -> status " + u.status + ", closest " + u.closest.result.finalStock.toLocaleString("en-US") + ", gap " + Math.round(u.gap).toLocaleString("en-US"));
const t = MODEL.backcast(S, 950000, { postlabor: 60 });
notes.push("  950k target, postlabor 60% -> status " + t.status + ", policy p=" + t.requiredAdoption + ", result " + t.result.finalStock.toLocaleString("en-US") + ", AI-only " + t.aiOnly.result.finalStock.toLocaleString("en-US"));
const r = MODEL.runFacility(S, MODEL.presetAdoption(S, "reform"));
notes.push("  reform 10-year: " + r.timeline.map((d) => d.confined).join(", "));
notes.push("  transform 10-year: " + presetRuns.transform.timeline.map((d) => d.confined).join(", "));
notes.push("  max 10-year: " + presetRuns.max.timeline.map((d) => d.confined).join(", "));

section("State board reference values (for docs/memo)");
for (const id of ["TX", "CA", "FL", "AL", "VT", "DC"]) {
  const p = stateList.find((x) => x.id === id);
  const b = MODEL.jurisdictionBoard(S, p);
  const cfg = { constants: b.constants, backcast: b.backcast, categories: S.categories };
  const bcS = MODEL.backcast(cfg, b.targetStock, {});
  const maxS = MODEL.runFacility(cfg, MODEL.presetAdoption(S, "max"));
  notes.push(
    "  " + id + " " + p.name + ": confined " + p.confined + ", goal " + b.targetStock + " (step " + b.step + ", range " + b.targetMin + "-" + b.targetMax + ")" +
    ", inflow0 " + Math.round(b.constants.inflow0) + ", Max " + maxS.finalStock + " ($" + maxS.savingsB.toFixed(2) + "B/yr, solved yr " + maxS.solvedYear + ")" +
    ", Backcast p=" + bcS.requiredAdoption + " -> " + bcS.result.finalStock + " (AI-only " + bcS.aiOnly.result.finalStock + ")"
  );
}

/* ---------- 7. Global prison-system comparisons (World Prison Brief) ---------- */

section("Global prison-system comparisons");
const G = D.global || [];
check("WPB data: 224 rows, unique ids and names, U.S. row present, 10 estimated rows",
  G.length === 224 && new Set(G.map((r) => r.id)).size === 224 && new Set(G.map((r) => r.name)).size === 224 &&
  G.some((r) => r.id === "united-states-america") && D.globalPeers && D.globalPeers.ids.length === 15 &&
  G.filter((r) => r.estimated).length === 10);
check("WPB data: every row has region, positive pop and rate, and valid optional percentages",
  G.every((r) => typeof r.region === "string" && r.region.length > 0 && r.pop > 0 && r.rate > 0 &&
    ["pretrial", "occupancy", "female"].every((k) => r[k] === null || (typeof r[k] === "number" && r[k] >= 0 && r[k] <= 1000)) &&
    D.globalPeers.ids.every((id) => G.some((r) => r.id === id))));
const gs = MODEL.globalSummary(G);
check("WPB summary: 224 systems, 11,459,514 prisoners, implied population 8,030,057,187",
  gs.systems === 224 && gs.prisonPopulation === 11459514 && Math.abs(gs.impliedPopulation - 8030057187.440926) < 1 && gs.medianRate === 145);
near("WPB summary: world-table rate 142.71", gs.worldRate, 142.70775, 0.001);
near("WPB summary: U.S. holds 16.00% of prisoners and 4.21% of implied population", gs.usShareOfPrisoners, 16.00155, 0.001);
near("WPB summary: U.S. implied population share 4.21%", gs.usShareOfPopulation, 4.21318, 0.001);
check("WPB summary: U.S. ranks 4 by rate and 1 by population; implied U.S. population ~338.3M",
  gs.usRank.rate === 4 && gs.usRank.pop === 1 && gs.usRank.of === 224 && Math.round(gs.usImpliedPopulation) === 338321033);
check("WPB summary: top rates El Salvador, Cuba, Turkmenistan, United States, American Samoa",
  gs.topRate.map((x) => x.name + ":" + x.value).join("|") === "El Salvador:1659|Cuba:794|Turkmenistan:576|United States:542|American Samoa (USA):538");
check("WPB summary: pretrial 218 reporting / median 29.95 / U.S. 136th; occupancy 209 / median 116.9 / 133 over 100%",
  gs.pretrial.reported === 218 && Math.abs(gs.pretrial.median - 29.95) < 0.01 && gs.pretrial.usRank === 136 && gs.pretrial.atLeast70 === 11 &&
  gs.occupancy.reported === 209 && Math.abs(gs.occupancy.median - 116.9) < 0.01 && gs.occupancy.above100 === 133 && gs.occupancy.above150 === 62 &&
  gs.occupancy.highest.name === "Republic of the Congo");
check("WPB summary: 9 regions; Asia largest by prisoners, Northern America has median 279.5",
  gs.regions.length === 9 && gs.regions.find((r) => r.name === "Asia").prisonPopulation === 4187292 &&
  gs.regions.find((r) => r.name === "Northern America").medianRate === 279.5);
const gp = MODEL.globalPeers(G, D.globalPeers.ids);
check("WPB peers: 15 systems, no missing ids, median 98, U.S. 5.53x the median",
  gp.count === 15 && gp.missing.length === 0 && gp.medianRate === 98 && Math.abs(gp.usMultipleOfMedian - 5.530612244897959) < 1e-9 && gp.usRank === 1);
check("WPB peers: scaled to median 331,555; 1,502,145 fewer (81.92%); New Zealand highest 211, Japan lowest 33",
  gp.scaledAtMedian === 331555 && gp.fewerAtMedian === 1502145 && Math.abs(gp.pctFewerAtMedian - 81.9187980585701) < 1e-6 &&
  gp.above200 === 1 && gp.highest.id === "new-zealand" && gp.lowest.id === "japan" && gp.table.length === 16 && gp.peerPrisonPopulation === 544492);
const bmN = MODEL.globalBenchmark(G, "norway"), bmJ = MODEL.globalBenchmark(G, "japan"), bmG = MODEL.globalBenchmark(G, "germany");
const bmC = MODEL.globalBenchmark(G, "canada"), bmU = MODEL.globalBenchmark(G, "united-kingdom-england-wales");
check("WPB benchmark Norway: 54/100k, 10.04x, 182,693, -1,651,007 (-90.04%), rank 197",
  bmN.benchmark.rate === 54 && Math.abs(bmN.rateMultiple - 10.037037037037036) < 1e-9 && bmN.scaledPopulation === 182693 && bmN.changePeople === -1651007 &&
  Math.abs(bmN.changePct - (-90.0365)) < 0.001 && bmN.benchRateRank === 197 && bmN.direction === "fewer");
check("WPB benchmark Japan: 33/100k, 16.42x, 111,646, -1,722,054 (-93.91%), rank 217",
  bmJ.scaledPopulation === 111646 && bmJ.changePeople === -1722054 && bmJ.benchRateRank === 217 && Math.abs(bmJ.rateMultiple - 16.424242424242426) < 1e-9);
check("WPB benchmark Germany 233,442; Canada 331,555; England & Wales 470,266",
  bmG.scaledPopulation === 233442 && bmC.scaledPopulation === 331555 && bmU.scaledPopulation === 470266 && bmU.benchRateRank === 121);
const bmE = MODEL.globalBenchmark(G, "el-salvador"), bmB = MODEL.globalBenchmark(G, "brazil"), bmUS = MODEL.globalBenchmark(G, "united-states-america");
check("WPB benchmark El Salvador: 1,659/100k, 5,612,746, +3,779,046 (+206.09%), rank 1, direction more",
  bmE.scaledPopulation === 5612746 && bmE.changePeople === 3779046 && bmE.benchRateRank === 1 && bmE.direction === "more" && Math.abs(bmE.changePct - 206.08856410536075) < 0.001);
check("WPB benchmark Brazil 1,485,229 (-19.00%); U.S. vs itself unchanged; unknown id returns null",
  bmB.scaledPopulation === 1485229 && Math.abs(bmB.changePct - (-19.0)) < 0.01 && bmUS.sameSystem === true && bmUS.changePeople === 0 && bmUS.direction === "same" && MODEL.globalBenchmark(G, "not-a-system") === null);
eq("globalMedian odd, even, null and empty", JSON.stringify([MODEL.globalMedian([5, null, 1, 3]), MODEL.globalMedian([2, 4]), MODEL.globalMedian([])]), JSON.stringify([3, 3, null]));
check("globalRank: U.S. pretrial 136 of 218; missing value ranks null",
  MODEL.globalRank(G, "united-states-america", "pretrial").rank === 136 && MODEL.globalRank(G, "united-states-america", "pretrial").of === 218 &&
  MODEL.globalRank(G, "china", "pretrial").rank === null && MODEL.globalRank(G, "nope", "rate") === null &&
  MODEL.globalRanks(G, "united-states-america").occupancy === 159);
const gf = MODEL.globalFilter(G, { query: "norway" }), gfo = MODEL.globalFilter(G, { region: "Oceania", query: "new" });
check("globalFilter: query 'norway' returns 1 row; Oceania + 'new' returns 4; region filter counts add up",
  gf.length === 1 && gf[0].id === "norway" && gfo.length === 4 &&
  MODEL.globalFilter(G, { region: "Europe" }).length === 57 && MODEL.globalFilter(G, { region: "all" }).length === 224);
const gAsc = MODEL.globalSort(G, "pretrial", "asc"), gDesc = MODEL.globalSort(G, "pretrial", "desc");
check("globalSort: missing values last in both directions; ties by name; input not mutated",
  gAsc[0].name === "Tuvalu" && gAsc[gAsc.length - 1].pretrial === null && gDesc[0].name === "San Marino" && gDesc[gDesc.length - 1].pretrial === null &&
  G[0].id === "united-states-america" && MODEL.globalSort(G, "rate", "desc")[0].name === "El Salvador");
check("globalPeers: missing peer ids are reported, not invented; data covers all 15 ids",
  JSON.stringify(MODEL.globalPeers(G, ["norway", "nope"]).missing) === JSON.stringify(["nope"]) && D.globalPeers.ids.length === 15);

/* ---------- Report ---------- */

console.log("PB_MODEL verification");
console.log(notes.join("\n"));
console.log("\n" + passed + " checks passed, " + failures.length + " failed.");
if (failures.length) {
  for (const f of failures) console.error("  FAIL: " + f);
  process.exit(1);
}

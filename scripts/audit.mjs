#!/usr/bin/env node
/*
 * Prison Break - static integrity audit.
 *
 * No dependencies. Runs in CI next to scripts/verify-model.mjs:
 *   node scripts/audit.mjs
 *
 * It checks the things a math test cannot: broken anchors, duplicate IDs,
 * section numbering, missing assets, remote resources or trackers, data
 * integrity, stale section references, PDF exports, and unbalanced HTML.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const size = (rel) => fs.statSync(path.join(ROOT, rel)).size;

let passed = 0;
const failures = [];
const warnings = [];

function check(name, condition, detail) {
  if (condition) {
    passed++;
  } else {
    failures.push(name + (detail ? " :: " + detail : ""));
  }
}
function group(title) {
  process.stdout.write("\n" + title + "\n");
}
function warn(text) {
  warnings.push(text);
}

/* ------------------------------------------------------------------ */
/* 1. Expected files                                                   */
/* ------------------------------------------------------------------ */

group("1. Files and deliverables");

const REQUIRED_FILES = [
  "index.html",
  "back-office.html",
  "README.md",
  "CONTRIBUTING.md",
  "LICENSE",
  "LICENSE-CONTENT",
  "CITATION.cff",
  ".nojekyll",
  "assets/data.js",
  "assets/model.js",
  "assets/site-main.js",
  "assets/site-util.js",
  "assets/site-dossier.js",
  "assets/site-journey.js",
  "assets/site-facility.js",
  "assets/site-nav.js",
  "assets/styles.css",
  "assets/brief.js",
  "assets/brief.css",
  "assets/hero.js",
  "assets/hero.css",
  "assets/bo-main.js",
  "assets/bo-state.js",
  "assets/bo-compute.js",
  "assets/bo-render.js",
  "assets/bo-store.js",
  "assets/back-office.css",
  "assets/og-card.png",
  "docs/01-executive-brief.md",
  "docs/02-impact-model.md",
  "docs/03-field-guide.md",
  "docs/04-insider-one-pager.md",
  "docs/05-demo-script.md",
  "scripts/verify-model.mjs",
  "scripts/audit.mjs",
  "scripts/browser-smoke.mjs",
  "scripts/build-exports.ps1",
  ".github/workflows/pages.yml",
  ".github/workflows/verify.yml",
  "exports/Prison-Break-01-Executive-Brief.pdf",
  "exports/Prison-Break-02-Impact-Model.pdf",
  "exports/Prison-Break-03-Field-Guide.pdf",
  "exports/Prison-Break-04-Insider-One-Pager.pdf",
  "exports/Prison-Break-Dashboard.pdf"
];
// .nojekyll is a zero-byte marker; every other deliverable must be non-empty.
REQUIRED_FILES.forEach((rel) => check("file exists: " + rel, exists(rel) && (rel === ".nojekyll" || size(rel) > 0)));

/* ------------------------------------------------------------------ */
/* 2. Data integrity                                                   */
/* ------------------------------------------------------------------ */

group("2. Data integrity (assets/data.js)");

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(read("assets/data.js"), sandbox, { filename: "assets/data.js" });
const D = sandbox.window.PB_DATA;

check("window.PB_DATA is defined", !!D && typeof D === "object");
check("meta version + updated present", !!(D.meta && D.meta.version && D.meta.updated));

const sourceIds = (D.sources || []).map((s) => s.id);
check("sources: >= 8 entries", sourceIds.length >= 8, String(sourceIds.length));
check("sources: ids unique", new Set(sourceIds).size === sourceIds.length);
check("sources: every URL is https", (D.sources || []).every((s) => /^https:\/\//.test(s.url || "")));
check("sources: every entry has title, org, date", (D.sources || []).every((s) => s.title && s.org && s.date));

/* ------------------------------------------------------------------ */
/* 3. index.html structure, anchors, and accessibility hooks           */
/* ------------------------------------------------------------------ */

group("3. index.html structure, anchors, accessibility hooks");

const html = read("index.html");

check("doctype + html lang", /^<!DOCTYPE html>/i.test(html) && /<html lang="en">/.test(html));
check("skip link target #main exists", /<main id="main">/.test(html));
check("meta description + og/twitter cards", /name="description"/.test(html) && /property="og:title"/.test(html) && /property="og:image"/.test(html) && /name="twitter:card"/.test(html));
check("og:image points at assets/og-card.png", /property="og:image" content="[^"]*assets\/og-card\.png"/.test(html));

/* IDs */
const idRe = /\bid="([^"]+)"/g;
const idList = [];
let m;
while ((m = idRe.exec(html))) idList.push(m[1]);
const idCounts = new Map();
idList.forEach((id) => idCounts.set(id, (idCounts.get(id) || 0) + 1));
const dupIds = [...idCounts.entries()].filter(([, n]) => n > 1).map(([id]) => id);
check("no duplicate element ids in index.html", dupIds.length === 0, dupIds.join(", "));
const idSet = new Set(idList);

/* Hash links */
const hashLinks = [...html.matchAll(/href="#([^"]+)"/g)].map((x) => x[1]).filter((h) => h !== "");
const brokenLinks = [...new Set(hashLinks)].filter((h) => !idSet.has(h));
check("every in-page href=\"#...\" resolves to an id", brokenLinks.length === 0, brokenLinks.join(", "));

/* ARIA + label references */
const refAttrs = ["aria-labelledby", "aria-describedby", "aria-controls", "for"];
const brokenRefs = [];
refAttrs.forEach((attr) => {
  const re = new RegExp("\\b" + attr + '="([^"]+)"', "g");
  let mm;
  while ((mm = re.exec(html))) {
    mm[1].split(/\s+/).filter(Boolean).forEach((ref) => {
      // <output for="x"> and labels must resolve; all current refs are ids
      if (!idSet.has(ref)) brokenRefs.push(attr + '="' + ref + '"');
    });
  }
});
check("aria-labelledby / aria-describedby / aria-controls / for all resolve", brokenRefs.length === 0, [...new Set(brokenRefs)].join(", "));

/* Sections with aria-labelledby */
const sections = [...html.matchAll(/<section\b([^>]*)>/g)];
check("every <section> is labelled (aria-labelledby)", sections.every((s) => /aria-labelledby="[^"]+"/.test(s[1])), String(sections.length) + " sections");

/* Section numbering */
const EXPECTED_SECTIONS = [
  ["findings", "01"], ["systemsim", "02"], ["mentalmodel", "03"], ["numbers", "04"],
  ["system", "05"], ["global", "06"], ["international", "07"], ["rootcauses", "08"],
  ["prevention", "09"], ["results", "10"], ["equity", "11"], ["portfolio", "12"],
  ["journey", "C"], ["model", "13"], ["predictions", "14"], ["roadmap", "15"],
  ["fieldkit", "16"], ["brief", "D"], ["future", "17"], ["future-dynamic", "18"],
  ["back-office-link", "19"], ["sources", "20"]
];
const foundSections = [];
const secRe = /<section\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<span class="sec-num"[^>]*>([^<]+)<\/span>/g;
while ((m = secRe.exec(html))) foundSections.push([m[1], m[2].replace(/&nbsp;/g, " ").trim()]);
check("section count = 22", foundSections.length === EXPECTED_SECTIONS.length, String(foundSections.length));
const sectionMismatches = [];
EXPECTED_SECTIONS.forEach(([id, num], i) => {
  const got = foundSections[i] || [];
  if (got[0] !== id || got[1] !== num) sectionMismatches.push("#" + id + " expected " + num + " got #" + got[0] + " " + got[1]);
});
check("section numbers run 01-12, C, 13-16, D, 17-20 in DOM order", sectionMismatches.length === 0, sectionMismatches.join("; "));
EXPECTED_SECTIONS.forEach(([id, num]) => {
  const got = foundSections.find((s) => s[0] === id);
  check("section #" + id + " is " + num, !!got && got[1] === num, got ? got[1] : "missing");
});

/* Flagship + explainer hooks */
check("#systemsim sits immediately after #findings", (() => {
  const fi = html.indexOf('<section id="findings"');
  const si = html.indexOf('<section id="systemsim"');
  const mi = html.indexOf('<section id="mentalmodel"');
  return fi > -1 && si > fi && mi > si;
})());

const FS_HOOKS = [
  "fsApp", "fsTabSimulate", "fsTabBackcast", "fsPanelSimulate", "fsPanelBackcast", "fsModeNote",
  "systemsimKicker", "fsScopeSelect", "fsScopeHelp", "fsScopeBrief", "fsGoalLabel",
  "fsConfined", "fsConfinedSub", "fsFreed", "fsFreedSub", "fsMoney", "fsGoalPct", "fsGoalBar", "fsGoalFill", "fsGoalText",
  "fsFlowInflow", "fsFlowOutflow", "fsFlowReturns", "fsFlowNet", "fsFlowRecid",
  "fsFacilityTitle", "fsFacilitySub", "fsFacilityBadge", "fsFacilityVisual", "fsFacilityConfined", "fsFacilityFreed", "fsScore", "fsSolvedBanner", "fsSolvedText",
  "fsPresetGrid", "fsCategories", "fsTimelineSub", "fsTimelineStatus", "fsTimelineChart", "fsLegendGoal", "fsMessage", "fsCompare",
  "fsCopyLink", "fsDownloadMemo", "fsDownloadMemoMd", "fsShareStatus", "fsMath", "fsMathBody",
  "fsBackcastExplainer", "fsTargetSlider", "fsTargetOut", "fsBcPostLabor", "fsBcScopeNote", "fsBcScaleMin", "fsBcScaleMid", "fsBcScaleMax", "fsBackcastResult", "fsApplyBackcast",
  "fsBackcastStatus", "fsBackcastMathDetails", "fsBackcastMath", "fsModelNote",
  "fsNoteStock", "fsNoteStock2", "fsNoteSource", "fsNoteInflow", "fsNoteInflowEq", "fsNoteScale",
  "fsAtlas", "fsAtlasTitle", "fsAtlasCsv", "fsAtlasStatus", "fsAtlasMetric", "fsAtlasSort", "fsAtlasLegend",
  "fsAtlasMap", "fsAtlasMapNote", "fsAtlasSummary", "fsAtlasInsights", "fsAtlasTable", "fsAtlasBody"
];
const missingHooks = FS_HOOKS.filter((id) => !idSet.has(id));
check("Facility Simulation: all " + FS_HOOKS.length + " interactive hooks exist", missingHooks.length === 0, missingHooks.join(", "));
check("Facility Simulation: Show the math <details>", /<details class="fs-math" id="fsMath">\s*<summary>Show the math<\/summary>/.test(html));
check("Facility Simulation: Backcast math <details>", /<details class="fs-math" id="fsBackcastMathDetails">\s*<summary>Show the Backcast math<\/summary>/.test(html));
check("Facility Simulation: Backcast tab has role=tab + aria-controls", /id="fsTabBackcast"[^>]*role="tab"[^>]*aria-controls="fsPanelBackcast"/.test(html));
check("Facility Simulation: panels are tabpanels", /id="fsPanelSimulate"[^>]*role="tabpanel"/.test(html) && /id="fsPanelBackcast"[^>]*role="tabpanel"[^>]*hidden/.test(html));
check("Facility Simulation: jurisdiction selector + context brief present", /<select id="fsScopeSelect"/.test(html) && /id="fsScopeBrief"/.test(html) && /<label class="fs-scope-label" for="fsScopeSelect">/.test(html) && /National board or any state and D\.C\./.test(html));
/* 50-state opportunity atlas: inside #systemsim, below the board */
const atlasHtml = html.slice(html.indexOf('<div class="fs-atlas" id="fsAtlas">'), html.indexOf('<section id="mentalmodel"'));
check("Atlas: sits inside #systemsim after the board, before #mentalmodel", html.indexOf('id="fsAtlas"') > html.indexOf('id="fsApp"') && atlasHtml.length > 1500 && html.indexOf('id="fsAtlas"') < html.indexOf('<section id="mentalmodel"') && atlasHtml.includes("</section>"));
check("Atlas: heading + schematic-not-a-map + scaling caveat copy", /id="fsAtlasTitle">Where the people are/.test(atlasHtml) && /schematic tile grid, not to scale/i.test(atlasHtml) && /not a geographic map/i.test(atlasHtml) && /state-specific stays, return rates, and costs are not modeled/i.test(atlasHtml));
check("Atlas: tile-grid group is labelled and not an <svg>/<canvas> map", /id="fsAtlasMap"[^>]*role="group"[^>]*aria-label="Schematic U\.S\. state tile grid[^"]*"/.test(atlasHtml) && !/<(?:svg|canvas)[^>]*id="fsAtlasMap"/.test(atlasHtml));
check("Atlas: discoverable from the hero, the sections menu, and the national scope brief", /class="hero-cta-note"[\s\S]{0,220}href="#fsAtlas"/.test(html) && /href="#systemsim"[^\n]*50-state atlas/.test(html) && /href="#fsAtlas"/.test(read("assets/site-facility.js")));
check("Atlas: metric select has 5 labelled options; sort select has 11 labelled options", (() => {
  const metric = atlasHtml.match(/<select id="fsAtlasMetric">([\s\S]*?)<\/select>/);
  const sort = atlasHtml.match(/<select id="fsAtlasSort">([\s\S]*?)<\/select>/);
  const mOpts = metric ? [...metric[1].matchAll(/<option value="([^"]+)"/g)].map((x) => x[1]) : [];
  const sOpts = sort ? [...sort[1].matchAll(/<option value="([^"]+)"/g)].map((x) => x[1]) : [];
  return /<label for="fsAtlasMetric">Color the tiles by<\/label>/.test(atlasHtml) && /<label for="fsAtlasSort">Sort the table<\/label>/.test(atlasHtml) &&
    mOpts.join(",") === "confined,freed,rate,control,controlrate" && sOpts.length === 11 && sOpts[0] === "confined-desc" && sOpts.includes("transform-asc") && sOpts.includes("backcast-asc");
})());
check("Atlas: CSV button, live status, summary, insights, legend containers", /id="fsAtlasCsv"[^>]*>Download state data \(CSV\)<\/button>/.test(atlasHtml) && /id="fsAtlasStatus"[^>]*role="status"[^>]*aria-live="polite"/.test(atlasHtml) && /id="fsAtlasSummary"/.test(atlasHtml) && /id="fsAtlasInsights"/.test(atlasHtml) && /id="fsAtlasLegend"/.test(atlasHtml));
check("Atlas: table has 9 columns, caption, scrollable labelled region, and <tbody id=fsAtlasBody>", (() => {
  const table = atlasHtml.match(/<table class="fs-atlas-table" id="fsAtlasTable">([\s\S]*?)<\/table>/);
  if (!table) return false;
  const ths = [...table[1].matchAll(/<th scope="col">([^<]+)<\/th>/g)].map((x) => x[1]);
  return ths.join("|") === "State|Confined|Rate /100k|Half goal|Savings at half goal|Transform|Max|Backcast at half goal|Under control" &&
    /<caption class="sr-only">State opportunity atlas/.test(table[1]) && /<tbody id="fsAtlasBody">/.test(table[1]) &&
    /class="fs-atlas-table-wrap"[^>]*tabindex="0"[^>]*role="region"[^>]*aria-label="State opportunity table, scrollable"/.test(atlasHtml) && /id="fsAtlasMapNote"/.test(atlasHtml);
})());
check("Atlas: no hardcoded atlas totals in index.html (all computed in JS)", !/1,883,499|1,884,871|936,539|5,495,425|\$56\.19|18 of 51|39\.1%/.test(atlasHtml));
check("Two lenses explainer present in #future-dynamic", html.indexOf('id="twoLenses"') > html.indexOf('id="future-dynamic"') && html.indexOf('id="twoLenses"') < html.indexOf('id="back-office-link"'));
check("Two lenses links to #model", /href="#model"/.test(html.slice(html.indexOf('id="twoLenses"'), html.indexOf('id="back-office-link"'))));
check("Two lenses names the three engines", /Facility Simulation/.test(html.slice(html.indexOf('id="twoLenses"'), html.indexOf('id="back-office-link"'))) && /Future dynamics/.test(html.slice(html.indexOf('id="twoLenses"'), html.indexOf('id="back-office-link"'))));
const boPage = read("back-office.html");
const boMain = read("assets/bo-main.js");
const boRender = read("assets/bo-render.js");
const boCompute = read("assets/bo-compute.js");
const boState = read("assets/bo-state.js");
const boStore = read("assets/bo-store.js");
const boCss = read("assets/back-office.css");
check("back-office.html: loads data.js, then the back-office module", /<script src="assets\/data\.js"><\/script>\s*<script type="module" src="assets\/bo-main\.js"><\/script>/.test(boPage));
check("index.html: tracker no longer lives on the main page", !/facility-tracker|trackSaveBtn|facilityInfo/.test(html));
check("back-office.html: case builder hooks (baseline, levers, presets, package, target)", ["bo-view-case", "boJurisdiction", "boPlace", "boConfined", "boAdmissions", "boBedCost", "boPresets", "boLevers", "boPkgFreed", "boPkgCost", "boPkgSaved", "boPkgNet", "boTargetFreed", "boTargetStatus", "boPrintBtn", "boCopyMemoBtn"].every((id) => boPage.includes('id="' + id + '"')));
check("back-office.html: weekly tracker hooks (setup, targets, dated entry, results, history, actions)", ["bo-view-tracker", "trackName", "trackStartPop", "trackTAdmissions", "trackTReleases", "trackTReturns", "trackTCompletion", "trackSetupBtn", "trackDate", "trackAdmissions", "trackReleases", "trackReturns", "trackPrograms", "trackCompletions", "trackSaveBtn", "kpiPopulation", "kpiNetChange", "kpiReturnsRate", "kpiCompletionRate", "kpiStatus", "kpiStatusDetail", "trackChart", "trackHistoryBody", "trackCopyBtn", "trackExportBtn", "trackClearBtn", "trackChecklist"].every((id) => boPage.includes('id="' + id + '"')));
check("back-office.html: icon sprite defines every icon; buttons use <use> only", /<symbol id="i-print"/.test(boPage) && (() => {
  const ids = new Set([...boPage.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  const uses = [...boPage.matchAll(/<use href="#([^"]+)"/g)].map((m) => m[1]);
  return uses.length >= 10 && uses.every((u) => ids.has(u));
})() && !/<button[^>]*>\s*<svg[^>]*>\s*<(?:path|line|polyline|circle|rect)\b/.test(boPage));
check("back-office.html: memo overlay starts hidden", /id="boMemoOverlay"[^>]*\bhidden\b/.test(boPage));
check("bo-main.js: jurisdiction list from PB_DATA.systemSim.jurisdictions; init runs", /systemSim\.jurisdictions/.test(boMain) && !/PB_DATA\.jurisdictions\b/.test(boMain) && /init\(\);\s*$/.test(boMain.trim()));
check("bo-compute.js: package arithmetic from PB_DATA levers + memo builder", /function computePackage\(/.test(boCompute) && /function buildMemoHtml\(/.test(boCompute) && /PB_DATA\.levers/.test(boCompute) && /not a forecast/i.test(boCompute));
check("bo-render.js: levers, presets, package, memo, tracker + responsive SVG chart", ["renderLevers", "renderPresets", "renderPackage", "openMemo", "renderTracker", "renderChart"].every((fn) => new RegExp("function " + fn + "\\(").test(boRender)) && /bo-chart-svg/.test(boRender) && /ResizeObserver/.test(boRender));
check("bo-compute.js: reach helpers cover pretrial 'reduction' keys", /function centralReach\(/.test(boCompute) && /function reachRange\(/.test(boCompute) && /lev\.central\.reduction/.test(boCompute));
check("bo-state.js + bo-store.js: no invented baselines or targets; localStorage key", /pb_tracker_/.test(boStore) && /localStorage/.test(boStore) && /bedCostPerYear:\s*61000/.test(boState) && /indicative/.test(boState) && !/700000|1200000/.test(boState + boMain + boRender));
check("back-office.css: sprite, icon, chart and table-scroll styles", /\.bo-sprite\b/.test(boCss) && /\.bo-ico\b/.test(boCss) && /\.bo-chart-svg\b/.test(boCss) && /\.bo-table-scroll\b/.test(boCss) && /overflow-x:\s*auto/.test(boCss));

/* Scripts and styles */
const scriptSrcs = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)].map((x) => x[1]);
const styleHrefs = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map((x) => x[1]);
check("all external script files are local and exist", scriptSrcs.every((s) => !/^https?:|^\/\//.test(s) && exists(s)), scriptSrcs.filter((s) => !exists(s)).join(", "));
check("all stylesheets are local and exist", styleHrefs.every((s) => !/^https?:|^\/\//.test(s) && exists(s)) && styleHrefs.length >= 3, styleHrefs.join(", "));
const idxData = scriptSrcs.indexOf("assets/data.js"), idxModel = scriptSrcs.indexOf("assets/model.js"), idxMain = scriptSrcs.indexOf("assets/site-main.js");
check("index.html: loads data.js, model.js, then one module entry", idxData > -1 && idxModel > idxData && idxMain > idxModel && scriptSrcs.length === 3, scriptSrcs.join(", "));
check("index.html: no inline scripts (the sections menu lives in assets/site-nav.js)", !/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/.test(html));
check("stylesheets include hero.css + brief.css + styles.css", ["assets/styles.css", "assets/brief.css", "assets/hero.css"].every((s) => styleHrefs.includes(s)));

/* Images */
const imgTags = [...html.matchAll(/<img\b[^>]*>/g)].map((x) => x[0]);
check("every <img> in index.html has alt text", imgTags.every((t) => /\balt="[^"]*"/.test(t)), String(imgTags.length) + " images");

/* Remote resources / trackers */
const TRACKER_PATTERNS = [
  /google-analytics/i, /googletagmanager/i, /analytics\.js/i, /plausible\.io/i, /mixpanel/i, /segment\.(io|com)/i,
  /hotjar/i, /fullstory/i, /clarity\.ms/i, /fbq\(/i, /facebook\.net/i, /sentry/i, /cdn\.jsdelivr/i, /unpkg\.com/i,
  /cdnjs\.cloudflare/i, /fonts\.googleapis/i, /fonts\.gstatic/i, /ajax\.googleapis/i, /bootstrapcdn/i, /jquery/i
];
const remoteMatchers = [];
const htmlNoComments = html.replace(/<!--[\s\S]*?-->/g, "");
TRACKER_PATTERNS.forEach((re) => { if (re.test(htmlNoComments)) remoteMatchers.push(String(re)); });
check("index.html: no trackers or third-party scripts/fonts", remoteMatchers.length === 0, remoteMatchers.join(", "));
// Any src=/href= pointing off-origin is suspicious (outbound <a href> links are fine).
const remoteAttrs = [...htmlNoComments.matchAll(/<(?:script|link|img|iframe|source|video|audio)\b[^>]*\b(?:src|href)="(https?:\/\/[^"]+)"/g)].map((x) => x[1]);
check("index.html: no remote script/link/img/iframe sources", remoteAttrs.length === 0, remoteAttrs.join(", "));

/* Tag balance */
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
function htmlBalance(source) {
  const cleaned = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "<script></script>")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "<style></style>");
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const stack = [];
  let mm;
  while ((mm = re.exec(cleaned))) {
    const closing = mm[1] === "/";
    const tag = mm[2].toLowerCase();
    const rest = mm[3] || "";
    if (VOID.has(tag)) continue;
    if (!closing && /\/\s*$/.test(rest)) continue;
    if (!closing) stack.push(tag);
    else {
      const top = stack.pop();
      if (top !== tag) return { ok: false, error: "unexpected </" + tag + ">" + (top ? " (open: <" + top + ">)" : "") };
    }
  }
  return stack.length ? { ok: false, error: "unclosed <" + stack.join(">, <") + ">" } : { ok: true };
}
const bal = htmlBalance(html);
check("index.html: markup tags are balanced", bal.ok, bal.error || "");
const balBo = htmlBalance(read("back-office.html"));
check("back-office.html: markup tags are balanced", balBo.ok, balBo.error || "");

/* ------------------------------------------------------------------ */
/* 4. Model + data coherence (mirrors the Node test suite)             */
/* ------------------------------------------------------------------ */

group("4. Model + data coherence");

const PB = (await import("../assets/model.js")).default;
const S = D.systemSim;
const levers = PB.flattenLevers(S);
check("systemSim: 5 categories, 9 levers", S.categories.length === 5 && levers.length === 9, S.categories.length + "/" + levers.length);
check("systemSim: preset ids reset/reform/transform/max", S.presets.map((p) => p.id).join(",") === "reset,reform,transform,max");
check("systemSim: constants anchor", S.constants.stock0 === 1900000 && S.constants.targetStock === 950000 && S.constants.inflow0 === 456000 && S.constants.avgStay === 2.5 && S.constants.recidivismRate === 0.4 && S.constants.years === 10 && S.constants.cellSize === 10000);
check("systemSim: guardrail locked", levers.filter((l) => l.type === "guardrail" || l.locked).map((l) => l.id).join(",") === "surveillance");
// Lever sources are either a real source id from data.js or the built-in "model" tag
// (an assumption of the model itself, not an external citation).
const badLeverSources = levers.filter((l) => l.source !== "model" && !sourceIds.includes(l.source)).map((l) => l.id + ":" + l.source);
check("systemSim: every lever cites an existing source id (or the model-assumption tag)", badLeverSources.length === 0, badLeverSources.join(", "));
check("systemSim: model-assumption levers are tagged 'model' (postlabor, surveillance)", levers.filter((l) => l.source === "model").map((l) => l.id).sort().join(",") === "postlabor,surveillance");
check("systemSim: backcast config complete", S.backcast && S.backcast.defaultTarget === 950000 && S.backcast.policyLevers.length === 5 && S.backcast.aiLevers.join(",") === "records,tutoring");
check("systemSim: explainer + notModeled copy present", typeof S.explainer === "string" && S.explainer.length > 60 && typeof S.notModeled === "string" && /not model/i.test(S.notModeled));

const anchorExpect = {
  reset: { finalStock: 1900000, freed: 0, savingsB: 0, solved: false, flows: { inflow: 456000, releases: 760000, returns: 304000 } },
  reform: { finalStock: 1602815, freed: 297185, solved: false },
  transform: { finalStock: 958766, freed: 941234, solved: false },
  max: { finalStock: 707784, freed: 1192216, solved: true, solvedYear: 5 }
};
Object.keys(anchorExpect).forEach((id) => {
  const r = PB.runFacility(S, PB.presetAdoption(S, id));
  const e = anchorExpect[id];
  const ok = r.finalStock === e.finalStock && r.freed === e.freed && r.solved === e.solved && (e.solvedYear == null || r.solvedYear === e.solvedYear) && (!e.flows || (r.flows.inflow === e.flows.inflow && r.flows.releases === e.flows.releases && r.flows.returns === e.flows.returns));
  check("Facility anchor: " + id + " -> " + e.finalStock.toLocaleString("en-US") + " confined", ok, r.finalStock + " / " + r.freed + " / solved=" + r.solved + "@" + r.solvedYear);
});
check("Facility anchor: Transform savings $56.47B, Max $71.53B", +PB.runFacility(S, PB.presetAdoption(S, "transform")).savingsB.toFixed(2) === 56.47 && +PB.runFacility(S, PB.presetAdoption(S, "max")).savingsB.toFixed(2) === 71.53);
const bcRef = PB.backcast(S, 950000, PB.presetAdoption(S, "reset"));
check("Backcast reference: 950k / post-labor 0 -> reachable p=97, 945,486", bcRef.status === "reachable" && bcRef.requiredAdoption === 97 && bcRef.result.finalStock === 945486, bcRef.status + " p=" + bcRef.requiredAdoption + " " + bcRef.result.finalStock);
const bcHigh = PB.backcast(S, 950000, { postlabor: 60 });
check("Backcast reference: 950k / post-labor 60 -> reachable p=75, 948,172", bcHigh.status === "reachable" && bcHigh.requiredAdoption === 75 && bcHigh.result.finalStock === 948172, bcHigh.status + " p=" + bcHigh.requiredAdoption + " " + bcHigh.result.finalStock);
const bcLow = PB.backcast(S, 700000, PB.presetAdoption(S, "reset"));
check("Backcast reference: 700k -> unreachable, closest 924,686", bcLow.status === "unreachable" && bcLow.result.finalStock === 924686, bcLow.status + " " + bcLow.result.finalStock);
const bcMet = PB.backcast(S, 1800000, PB.presetAdoption(S, "reset"));
check("Backcast reference: 1.8M -> already-met", bcMet.status === "already-met" && bcMet.requiredAdoption === 0, bcMet.status);

/* State / jurisdiction mode (PPI Punishment Beyond Prisons 2026) */
const J = S.jurisdictions || { list: [] };
const stateRows = J.list || [];
check("state mode: PPI Punishment Beyond Prisons 2026 source entry",
  (D.sources || []).some((s) => s.id === "pbp2026" && /Punishment Beyond Prisons 2026/.test(s.title) && s.org === "Prison Policy Initiative" && /^https:\/\/www\.prisonpolicy\.org\/reports\/correctionalcontrol2026\.html$/.test(s.url) && /2026/.test(s.date)));
check("state mode: 51 jurisdictions, unique ids, D.C. included, source pbp2026",
  stateRows.length === 51 && new Set(stateRows.map((p) => p.id)).size === 51 && stateRows.some((p) => p.id === "DC" && p.name === "District of Columbia") && J.source === "pbp2026");
check("state mode: confined = sum of six categories; rows total 1,883,499; national 1,884,871",
  stateRows.every((p) => p.confined === p.statePrisons + p.federalPrisons + p.localJails + p.tribalJails + p.youth + p.involuntaryCommitment && p.confined > 0 && p.population > 0) &&
  stateRows.reduce((sum, p) => sum + p.confined, 0) === 1883499 && J.nationalConfinedTotal === 1884871);
check("state mode: mixed-vintage caveat + scaling limits in data note", /vary|not a single-day/i.test(J.note || "") && /not modeled/i.test(J.note || ""));
const txRow = stateRows.find((p) => p.id === "TX");
const txB = PB.jurisdictionBoard(S, txRow);
const txCfg = { constants: txB.constants, backcast: txB.backcast, categories: S.categories, presets: S.presets };
const txMaxR = PB.runFacility(txCfg, PB.presetAdoption(S, "max"));
const txBcR = PB.backcast(txCfg, 124000, PB.presetAdoption(S, "reset"));
const txLowR = PB.backcast(txCfg, 62000, {});
check("state anchor TX: 248,287 -> goal 124,000 (step 1,000); Max 92,491 / $9.35B / year 5",
  txRow.confined === 248287 && txB.targetStock === 124000 && txB.step === 1000 && txB.targetMin === 62000 && txB.targetMax === 249000 && txMaxR.finalStock === 92491 && +txMaxR.savingsB.toFixed(2) === 9.35 && txMaxR.solvedYear === 5,
  [txRow && txRow.confined, txB.targetStock, txMaxR.finalStock, txMaxR.savingsB, txMaxR.solvedYear].join(" / "));
check("state anchor TX Backcast: goal p=97 -> 123,554 (AI-only 224,894); 62k unreachable closest 120,836",
  txBcR.status === "reachable" && txBcR.requiredAdoption === 97 && txBcR.result.finalStock === 123554 && txBcR.aiOnly.result.finalStock === 224894 && txLowR.status === "unreachable" && txLowR.result.finalStock === 120836,
  [txBcR.status, txBcR.requiredAdoption, txBcR.result.finalStock, txLowR.status, txLowR.result.finalStock].join(" / "));
const vtRow = stateRows.find((p) => p.id === "VT");
const vtB = PB.jurisdictionBoard(S, vtRow);
const vtCfg = { constants: vtB.constants, backcast: vtB.backcast, categories: S.categories, presets: S.presets };
const vtBcR = PB.backcast(vtCfg, 760, {});
check("state anchor VT: 1,525 -> goal 760 (step 10, range 380-1,530); Backcast p=97 -> 759",
  vtRow.confined === 1525 && vtB.targetStock === 760 && vtB.step === 10 && vtB.targetMin === 380 && vtB.targetMax === 1530 && vtBcR.status === "reachable" && vtBcR.requiredAdoption === 97 && vtBcR.result.finalStock === 759 && vtBcR.aiOnly.result.finalStock === 1381,
  [vtRow && vtRow.confined, vtB.targetStock, vtB.step, vtBcR.requiredAdoption, vtBcR.result.finalStock].join(" / "));
check("state boards: all 51 baselines hold flat and half-way goals are reachable",
  stateRows.every((p) => {
    const b = PB.jurisdictionBoard(S, p);
    const cfg = { constants: b.constants, backcast: b.backcast, categories: S.categories, presets: S.presets };
    return Math.abs(PB.runFacility(cfg, {}).finalStock - p.confined) < 1e-6 && PB.backcast(cfg, b.targetStock, {}).status !== "unreachable";
  }));
check("national board unchanged after state scaling helpers", S.constants.stock0 === 1900000 && S.constants.inflow0 === 456000 && S.constants.targetStock === 950000 && PB.jurisdictionBoard(S, null).national === true);

/* 50-state opportunity atlas (computed from PPI 2026 rows + the shared engine) */
const atlas = PB.stateAtlas(S);
const atlasById = Object.fromEntries(atlas.rows.map((r) => [r.id, r]));
const atlasTx = atlasById.TX;
const atlasLa = atlasById.LA;
const atlasGa = atlasById.GA;
const atlasWv = atlasById.WV;
check("atlas: 51 rows sorted by name; each row mirrors stateMetrics and confined = six PPI categories",
  atlas.rows.length === 51 && atlas.rows.every((r, i) => i === 0 || atlas.rows[i - 1].name.localeCompare(r.name) <= 0) &&
  atlas.rows.every((r) => r.confined === r.profile.confined && r.halfGoal === r.board.targetStock && r.freedAtGoal === r.confined - r.halfGoal && r.underControl === r.confined + r.probation + r.parole && r.population === r.profile.population));
check("atlas totals: 1,883,499 confined (PPI 1,884,871), 5,495,425 under control, 936,539 freed at half goals, $56.19B/yr",
  atlas.stateConfinedSum === 1883499 && atlas.nationalConfinedTotal === 1884871 && atlas.nationalControlTotal === 5495425 && atlas.nationalFreedAtGoal === 936539 && +atlas.nationalSavingsAtGoal.toFixed(2) === 56.19,
  [atlas.stateConfinedSum, atlas.nationalConfinedTotal, atlas.nationalControlTotal, atlas.nationalFreedAtGoal, atlas.nationalSavingsAtGoal].join(" / "));
check("atlas: share sums to ~100% of PPI national and control shares sum to 100%", Math.abs(atlas.rows.reduce((s, r) => s + r.share, 0) - 99.9272) < 0.01 && Math.abs(atlas.rows.reduce((s, r) => s + r.controlShare, 0) - 100) < 0.001);
check("atlas: savings at goal = freed / 10,000 * $0.6B for every row", atlas.rows.every((r) => Math.abs(r.savingsAtGoal - (r.freedAtGoal / 10000) * 0.6) < 1e-9));
check("atlas outcomes: Transform solves 18/51; Max solves 51/51, 11 by year 4, WV alone year 3, all by year 5",
  atlas.rows.filter((r) => r.transformSolved).length === 18 && atlas.rows.every((r) => r.maxFinal <= r.halfGoal && r.maxSolvedYear <= 5) &&
  atlas.rows.filter((r) => r.maxSolvedYear <= 4).length === 11 && atlas.rows.filter((r) => r.maxSolvedYear === 3).map((r) => r.id).join(",") === "WV" && atlas.rows.filter((r) => r.maxSolvedYear === 5).length === 40);
check("atlas Backcast: half goal reachable in all 51; policy adoption 76% (WV) to 100% (NV, SC)",
  atlas.rows.every((r) => r.backcastStatus === "reachable" && r.backcastFinal <= r.halfGoal && r.backcastAdoption >= 0 && r.backcastAdoption <= 100) &&
  Math.min(...atlas.rows.map((r) => r.backcastAdoption)) === 76 && atlasWv.backcastAdoption === 76 &&
  atlas.rows.filter((r) => r.backcastAdoption === 100).map((r) => r.id).sort().join(",") === "NV,SC");
check("atlas anchors TX: share 13.17%, rate 814, control rate 2,325, half goal 124,000, freed 124,287, $7.46B, Transform misses by 1,289, Max 92,491 yr 5, Backcast p=97 -> 123,554",
  +atlasTx.share.toFixed(2) === 13.17 && Math.round(atlasTx.confinedRate) === 814 && Math.round(atlasTx.controlRate) === 2325 && atlasTx.halfGoal === 124000 && atlasTx.freedAtGoal === 124287 && +atlasTx.savingsAtGoal.toFixed(2) === 7.46 &&
  atlasTx.transformFinal === 125289 && atlasTx.transformGap === 1289 && atlasTx.transformSolved === false && atlasTx.maxFinal === 92491 && atlasTx.maxSolvedYear === 5 && atlasTx.backcastAdoption === 97 && atlasTx.backcastFinal === 123554 && atlasTx.aiOnlyFinal === 224894,
  [atlasTx.share, atlasTx.confinedRate, atlasTx.controlRate, atlasTx.savingsAtGoal].join(" / "));
const atlasTop5 = atlas.rows.slice().sort((a, b) => b.freedAtGoal - a.freedAtGoal).slice(0, 5);
check("atlas extremes: highest confinement rate LA 1,147; highest under-control rate GA 4,259; top five freed TX,CA,FL,GA,OH = 39.1%",
  atlas.rows.slice().sort((a, b) => b.confinedRate - a.confinedRate)[0].id === "LA" && Math.round(atlasLa.confinedRate) === 1147 &&
  atlas.rows.slice().sort((a, b) => b.controlRate - a.controlRate)[0].id === "GA" && Math.round(atlasGa.controlRate) === 4259 &&
  atlasTop5.map((r) => r.id).join(",") === "TX,CA,FL,GA,OH" &&
  +(atlasTop5.reduce((s, r) => s + r.freedAtGoal, 0) / atlas.nationalFreedAtGoal * 100).toFixed(1) === 39.1 &&
  +(atlas.nationalFreedAtGoal / 950000 * 100).toFixed(1) === 98.6);
check("atlas: does not mutate systemSim or state rows", S.constants.stock0 === 1900000 && S.constants.targetStock === 950000 && !("share" in stateRows[0]) && !("halfGoal" in stateRows[0]));

/* World Prison Brief global comparisons (Section 06 + Section 04 panel) */
const wpbRows = D.global || [];
check("WPB data: 224 rows, unique ids and names, 10 estimated rows, 15 peer ids all present",
  wpbRows.length === 224 && new Set(wpbRows.map((r) => r.id)).size === 224 && new Set(wpbRows.map((r) => r.name)).size === 224 &&
  wpbRows.filter((r) => r.estimated).length === 10 && D.globalPeers.ids.length === 15 && D.globalPeers.ids.every((id) => wpbRows.some((r) => r.id === id)) &&
  wpbRows.every((r) => r.region && r.pop > 0 && r.rate > 0 && ["pretrial", "occupancy", "female"].every((k) => r[k] === null || (typeof r[k] === "number" && r[k] >= 0 && r[k] <= 1000))));
const wpbSum = PB.globalSummary(wpbRows);
check("WPB computed summary: 224 systems / 11,459,514 prisoners / implied 8.03B / world rate 142.71 / U.S. 16.0% of prisoners and 4.2% of population / ranks 4 and 1",
  wpbSum.systems === 224 && wpbSum.prisonPopulation === 11459514 && Math.abs(wpbSum.impliedPopulation - 8030057187.440926) < 1 && Math.abs(wpbSum.worldRate - 142.70775) < 0.001 &&
  Math.abs(wpbSum.usShareOfPrisoners - 16.00155) < 0.001 && Math.abs(wpbSum.usShareOfPopulation - 4.21318) < 0.001 && wpbSum.usRank.rate === 4 && wpbSum.usRank.pop === 1 &&
  wpbSum.medianRate === 145 && wpbSum.pretrial.reported === 218 && wpbSum.pretrial.atLeast70 === 11 && wpbSum.occupancy.reported === 209 && wpbSum.occupancy.above100 === 133 && wpbSum.regions.length === 9);
const wpbPeers = PB.globalPeers(wpbRows, D.globalPeers.ids);
check("WPB peers: 15 systems, median 98, U.S. 5.53x, 331,555 at median, 1,502,145 fewer (81.9%)",
  wpbPeers.count === 15 && wpbPeers.missing.length === 0 && wpbPeers.medianRate === 98 && Math.abs(wpbPeers.usMultipleOfMedian - 5.530612244897959) < 1e-9 &&
  wpbPeers.scaledAtMedian === 331555 && wpbPeers.fewerAtMedian === 1502145 && Math.abs(wpbPeers.pctFewerAtMedian - 81.9187980585701) < 1e-6);
const wpbNor = PB.globalBenchmark(wpbRows, "norway"), wpbJpn = PB.globalBenchmark(wpbRows, "japan"), wpbSlv = PB.globalBenchmark(wpbRows, "el-salvador"), wpbUs = PB.globalBenchmark(wpbRows, "united-states-america");
check("WPB benchmark anchors: Norway 182,693 / Japan 111,646 / El Salvador 5,612,746 (+3,779,046, more) / U.S. vs itself unchanged",
  wpbNor.scaledPopulation === 182693 && wpbNor.changePeople === -1651007 && wpbJpn.scaledPopulation === 111646 && wpbJpn.changePeople === -1722054 &&
  wpbSlv.scaledPopulation === 5612746 && wpbSlv.changePeople === 3779046 && wpbSlv.direction === "more" && wpbUs.sameSystem === true && wpbUs.changePeople === 0 && PB.globalBenchmark(wpbRows, "nope") === null);
check("WPB filter/sort: query norway -> 1, Oceania -> 21, Europe -> 57; null values sort last in both directions",
  PB.globalFilter(wpbRows, { query: "norway" }).length === 1 && PB.globalFilter(wpbRows, { region: "Oceania" }).length === 21 && PB.globalFilter(wpbRows, { region: "Europe" }).length === 57 &&
  PB.globalSort(wpbRows, "pretrial", "asc").slice(-1)[0].pretrial === null && PB.globalSort(wpbRows, "pretrial", "desc").slice(-1)[0].pretrial === null && wpbRows[0].id === "united-states-america");
check("data.js: WPB rows carry no precomputed shares/ranks, old 25%-of-world claim removed, wpb source accessed 2026-12-21",
  wpbRows.every((r) => !("share" in r) && !("rank" in r) && !("implied" in r)) && !/25% of the world|quarter of the world|roughly a quarter/i.test(read("assets/data.js")) &&
  (D.sources || []).some((x) => x.id === "wpb" && x.date === "accessed 2026-12-21") && /wpb-live|highest to lowest/i.test(D.sources.find((x) => x.id === "wpb").title));
check("index.html Section 06: WPB hooks present, old expanded-table hook removed",
  ["wpbStatGrid", "wpbInsights", "wpbBench", "wpbBenchSelect", "wpbQuickPicks", "wpbBenchOut", "wpbBenchMath", "wpbBenchMathBody", "wpbExplorer", "wpbSearch", "wpbMetric", "wpbReset", "wpbRegionChips", "wpbStatus", "wpbHead", "wpbBody", "wpbEmpty", "wpbSourceNote", "wpbLede"].every((id) => html.includes('id="' + id + '"')) &&
  !html.includes("globalTableExpanded") && /role="status" aria-live="polite"[^>]*id="wpbStatus"|id="wpbStatus"[^>]*role="status"/.test(html) && /id="wpbTable"/.test(html) && /caption class="sr-only"/.test(html));
check("index.html: no old 'roughly a quarter' / '6x richer democracies' claims; WPB copy names WPB limits and per-system dates",
  !/roughly a quarter|about 6×|six times the rate/i.test(html) && /not every country or territory/i.test(html) && /differ by system/i.test(html) && /not a single-day world census/i.test(html));

const zero = PB.zeroLevers(D.levers);
const base20 = PB.simulateDynamics(D, { macro: {}, policy: 0, levers: zero });
check("20-year doing-nothing end = 1,880,823", Math.round(base20[20].total) === 1880823, String(base20[20].total));
const fi = PB.forceImpactDynamics(D, zero);
const expectedForce = { policy: 352885, postlabor: 268728, ai: 122694, surveillance: -52884, science: 41548 };
check("20-year single-force effects match anchors", Math.round(fi.baseEnd) === 1880823 && fi.items.length === 5 && fi.items.every((f) => Math.abs(Math.round(f.effect) - expectedForce[f.id]) === 0), JSON.stringify(fi.items.map((f) => [f.id, Math.round(f.effect)])));
check("20-year force ranking: policy, postlabor, ai, surveillance, science", fi.items.map((f) => f.id).join(",") === "policy,postlabor,ai,surveillance,science");

/* ------------------------------------------------------------------ */
/* 5. CSS checks                                                       */
/* ------------------------------------------------------------------ */

group("5. CSS checks");

function cssBalance(css) {
  let depth = 0;
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])*'/g, "''");
  for (const ch of stripped) {
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth < 0) return false; }
  }
  return depth === 0;
}
const CSS_FILES = ["assets/styles.css", "assets/brief.css", "assets/hero.css", "assets/back-office.css"];
CSS_FILES.forEach((f) => {
  const css = read(f);
  check(f + ": balanced braces", cssBalance(css));
  check(f + ": no remote imports/fonts/trackers", !/@import\s+(?:url\()?["']?https?:/i.test(css) && !/url\(\s*["']?https?:/i.test(css) && !/fonts\.googleapis|fonts\.gstatic|cdn\./i.test(css));
});
const styles = read("assets/styles.css");
check("styles.css: has @media print and prefers-reduced-motion", /@media print\s*\{/.test(styles) && /@media \(prefers-reduced-motion: reduce\)/.test(styles));
check("styles.css: Facility Simulation mobile rules present", /Facility Simulation responsive rules/.test(styles) && /\.fs-board\s*\{\s*grid-template-columns:\s*1fr/.test(styles));
check("styles.css: fs-* styles exist", (styles.match(/\.fs-[a-z0-9-]+/g) || []).length > 100, String((styles.match(/\.fs-[a-z0-9-]+/g) || []).length));
check("styles.css: ghost buttons reset UA background for dark mode", /\.fs-app \.btn \{[^}]*background:\s*transparent/.test(styles));
check("styles.css: state scope styles exist (desktop, mobile, print)", /\.fs-scope-brief/.test(styles) && /\.fs-scope-select/.test(styles) && /\.fs-scope-legend/.test(styles) && /\.fs-scope-picker,\s*\.fs-scope-jumps\s*\{\s*display:\s*none/.test(styles));
check("styles.css: atlas styles + sr-only utility exist", /\.fs-atlas\s*\{/.test(styles) && /\.fs-atlas-map\s*\{/.test(styles) && /\.fs-atlas-tile\s*\{/.test(styles) && /\.fs-atlas-table\s*\{/.test(styles) && /\.fs-atlas-keyline\s*\{/.test(styles) && /\.sr-only\s*\{/.test(styles));
check("styles.css: atlas has mobile, dark-mode, and print rules", (() => {
  const mobile = styles.slice(styles.indexOf("Facility Simulation responsive rules"));
  const print = styles.slice(styles.indexOf("@media print"));
  const dark = styles.slice(styles.indexOf("body.dark") > -1 ? 0 : 0);
  return /\.fs-atlas-(?:map-wrap|controls|summary|table-wrap|insights)\b/.test(mobile) && /\.fs-atlas-tile-val\s*\{\s*display:\s*none/.test(mobile) && /\.fs-atlas-actions,\s*\.fs-atlas-controls,\s*\.fs-atlas-map-wrap,\s*\.fs-atlas-open\s*\{\s*display:\s*none/.test(print) && /\.fs-atlas-keyline/.test(print) && /body\.dark\s+\.fs-atlas/.test(dark);
})());

/* ------------------------------------------------------------------ */
/* 6. JavaScript checks                                                */
/* ------------------------------------------------------------------ */

group("6. JavaScript checks");

const SITE_JS = ["assets/site-main.js", "assets/site-util.js", "assets/site-dossier.js", "assets/site-journey.js", "assets/site-facility.js", "assets/site-nav.js", "assets/brief.js", "assets/hero.js"];
const JS_FILES = ["assets/data.js", "assets/model.js", ...SITE_JS, "assets/bo-state.js", "assets/bo-compute.js", "assets/bo-store.js", "assets/bo-render.js", "assets/bo-main.js"];
JS_FILES.forEach((f) => {
  const src = read(f);
  // ES module files: strip import/export keywords so vm.Script can parse the rest.
  const plain = src
    .replace(/^\s*import\b[^\n]*$/gm, "")
    .replace(/^\s*export\s+(?=(?:async\s+)?function\b|const\b|let\b|var\b|class\b)/gm, "");
  let ok = true, err = "";
  try { new vm.Script(plain, { filename: f }); } catch (e) { ok = false; err = e.message; }
  check(f + ": parses", ok, err);
  check(f + ": no network calls (fetch/XHR/WebSocket/sendBeacon)", !/\bfetch\s*\(|XMLHttpRequest|new WebSocket|sendBeacon/.test(src));
  check(f + ": no remote URLs loaded as code", !/https?:\/\/[^"'\s]+\.js\b/.test(src));
});
const siteMain = read("assets/site-main.js"), siteUtil = read("assets/site-util.js"), siteDossier = read("assets/site-dossier.js"), siteJourney = read("assets/site-journey.js"), siteFacility = read("assets/site-facility.js"), siteNav = read("assets/site-nav.js");
const app = SITE_JS.map((f) => read(f)).join("\n");
check("site-main.js: one module entry; starts every part once", ["initDossier();", "initJourney();", "initFacility();", "initBrief();", "initHero();", "initNav();"].every((c) => siteMain.includes(c)) && /export function initBrief\(/.test(read("assets/brief.js")) && /export function initHero\(/.test(read("assets/hero.js")));
check("site-util.js: shared el/esc/fmtInt helpers, defined once", /export function el\(/.test(siteUtil) && /export function esc\(/.test(siteUtil) && /export function fmtInt\(/.test(siteUtil) && (app.match(/function el\(/g) || []).length === 1);
check("site modules: export init functions and import the shared helpers", /export function initDossier\(/.test(siteDossier) && /export function initJourney\(/.test(siteJourney) && /export function initFacility\(/.test(siteFacility) && /export function initNav\(/.test(siteNav) && /\.\/site-util\.js/.test(siteDossier) && /\.\/site-util\.js/.test(siteFacility));
check("site-nav.js: sections menu (toggle, filter, keyboard)", /menuToggle/.test(siteNav) && /siteNav/.test(siteNav) && /function filter\(/.test(siteNav) && /ArrowDown/.test(siteNav));
check("site modules: no eval / new Function / document.write", !/\beval\s*\(|new Function\s*\(|document\.write\s*\(/.test(app));
check("site modules: legacy static compute() delegates to PB.staticImpact", /function compute\(\)\s*\{\s*return PB\.staticImpact\(/.test(app));
check("site modules: 20-year simulate() delegates to PB.simulateDynamics", /function simulate\(params\)\s*\{[\s\S]{0,500}?return PB\.simulateDynamics\(/.test(app));
check("site modules: Facility engine uses PB.runFacility + PB.backcast", /PB\.runFacility\(/.test(app) && /PB\.backcast\(/.test(app));
check("site modules: state mode uses PB.jurisdictionBoard + st/full-name URL params", /PB\.jurisdictionBoard\(S,/.test(app) && /get\("st"\)/.test(app) && /set\("st"/.test(app) && /function renderScopeBrief\(/.test(app));
check("site modules: state memo builders + sub-$1B savings formatting", /function memoStateLine\(/.test(app) && /function memoStateScaling\(/.test(app) && /m >= 100/.test(app));
// A few elements are static hooks (native <details>, the model note, static atlas title/table); everything else must be fetched by id.
const FS_STATIC_HOOKS = new Set(["fsMath", "fsBackcastMathDetails", "fsModelNote", "fsAtlasTitle", "fsAtlasTable"]);
const unwiredHooks = FS_HOOKS.filter((id) => !FS_STATIC_HOOKS.has(id) && !app.includes('el("' + id + '")'));
check("site modules: Facility hooks wired via getElementById", unwiredHooks.length === 0, unwiredHooks.join(", "));
check("site modules: atlas uses computed PB.stateAtlas + render/build/load functions", /PB\.stateAtlas\(S\)/.test(siteFacility) && /function renderAtlas\(/.test(siteFacility) && /function buildAtlasCsv\(/.test(siteFacility) && /function openAtlasState\(/.test(siteFacility) && /data-atlas-state=/.test(siteFacility) && /data-scope-jump=/.test(siteFacility));
check("site modules: atlas CSV filename, schema and source note", /prison-break-state-opportunity-atlas\.csv/.test(siteFacility) && /"State", "Abbrev", "Confined", "State prisons"/.test(siteFacility) && /"Backcast policy adoption \(%\)"/.test(siteFacility) && /"Source"/.test(siteFacility) && /PPI, Punishment Beyond Prisons 2026 \(April 2026\) state appendix; PB Facility engine \(scaled national constants\)/.test(siteFacility) && /"\\r\\n"/.test(siteFacility));
check("site modules: atlas schematic grid covers 51 jurisdictions on an 11-column fixed layout (not geographic)", (() => {
  const g = siteFacility.match(/var ATLAS_GRID = \{([\s\S]*?)\n  \};/);
  if (!g) return false;
  // ATLAS_GRID entries are [grid-row, grid-column]; the CSS fixes 11 columns.
  const entries = [...g[1].matchAll(/\b([A-Z]{2}):\s*\[(\d+),\s*(\d+)\]/g)];
  const rows = entries.map((e) => +e[2]);
  const cols = entries.map((e) => +e[3]);
  const cells = new Set(entries.map((e) => e[2] + "," + e[3]));
  return entries.length === 51 && cells.size === 51 && Math.min(...cols) === 1 && Math.max(...cols) === 11 && Math.min(...rows) === 1 && Math.max(...rows) === 8 &&
    entries.map((e) => e[1]).sort().join(",") === stateRows.map((p) => p.id).sort().join(",") &&
    /grid-template-columns:\s*repeat\(11,/.test(styles.slice(styles.indexOf(".fs-atlas-map {"), styles.indexOf(".fs-atlas-map {") + 400)) &&
    /grid-row:' \+ pos\[0\] \+ ";grid-column:" \+ pos\[1\]/.test(siteFacility);
})());
const atlasRender = siteFacility.slice(siteFacility.indexOf("function renderAtlasSummary"), siteFacility.indexOf("function openAtlasState"));
check("site modules: atlas national comparison + goal are computed from the engine (NAT_TRANSFORM_GAP / NAT_GOAL), not hardcoded", /PB\.runFacility\(S, PB\.presetAdoption\(S, "transform"\)\)/.test(siteFacility) && /var NAT_GOAL = S\.constants\.targetStock/.test(siteFacility) && /NAT_TRANSFORM_GAP/.test(atlasRender) && /NAT_GOAL/.test(atlasRender) && !/8,766|8766/.test(siteFacility) && !/of the 950,000 national goal/.test(siteFacility));
check("site modules: atlas keeps the scaling/not-a-forecast caveat visible", /not a geographic map|schematic/i.test(siteFacility) && /state-specific/i.test(siteFacility) && /not modeled/i.test(siteFacility) && /not a single-day/i.test(siteFacility) && /illustrative/i.test(siteFacility));
check("site modules: state brief shows composite under-control, 51-board averages, and links to the atlas", /Under control \(composite\)/.test(siteFacility) && /51-board average:/.test(siteFacility) && /51-board " \+ fmtInt\(natControlRate\)/.test(siteFacility) && /href="#fsAtlas"/.test(siteFacility));
check("site modules: exactly one renderDecisionReadout definition", (app.match(/function renderDecisionReadout\s*\(/g) || []).length === 1);
check("site modules: no broken 'sim-progress-status.on-track' class strings", !/sim-progress-status\.(on|off)-track/.test(app) && /"sim-progress-status on-track"/.test(app));
check("site modules: no stale Section 12 references", !/Section 12/.test(app));
check("site modules: URL state via URLSearchParams + guarded replaceState", /new URLSearchParams\(/.test(app) && /history\.replaceState/.test(app));
check("site modules: memo exports HTML + Markdown", /prison-break-decision-memo\.html/.test(app) && /prison-break-decision-memo\.md/.test(app));
check("site modules: site is local-only (no remote API calls)", !/https?:\/\/(?!www\.w3\.org)/.test(app.replace(/https?:\/\/[^"'\s]*(?:prisonpolicy|rand\.org|propublica|prisonstudies|artificialintelligenceact|nist\.gov)[^"'\s]*/g, "")));

const modelSrc = read("assets/model.js");
check("model.js: UMD exposes window.PB_MODEL + module.exports", /root\.PB_MODEL\s*=\s*api/.test(modelSrc) && /module\.exports\s*=\s*api/.test(modelSrc));
check("model.js: no DOM / network access", !/document\.|window\.location|fetch\(|XMLHttpRequest/.test(modelSrc.replace(/\(typeof window !== "undefined" \? window :[^)]*\)/, "")));
check("model.js: section comments updated (Section 13, Section 18)", /dashboard Section 13/.test(modelSrc) && /dashboard Section 18/.test(modelSrc));

/* World Prison Brief site modules + glyph policy */
check("site modules: WPB totals, insights, benchmark, and explorer are computed via PB.global* (no hardcoded shares)",
  /PB\.globalSummary\(wpbRows\)/.test(siteDossier) && /PB\.globalPeers\(wpbRows/.test(siteDossier) && /PB\.globalBenchmark\(wpbRows/.test(siteDossier) &&
  /PB\.globalFilter\(wpbRows/.test(siteDossier) && /PB\.globalSort\(/.test(siteDossier) && !/16\.0%|4\.2%|11,459,514|5\.53/.test(siteDossier.replace(/The World Prison Brief lists[^"]*"/g, "")));
check("site modules: WPB profile links use the WPB base, target _blank, and sr-only new-tab text; wpb= URL state guarded",
  /var WPB_COUNTRY_BASE = "https:\/\/www\.prisonstudies\.org\/country\/"/.test(siteDossier) && /WPB_COUNTRY_BASE \+ r\.id/.test(siteDossier) &&
  /target="_blank" rel="noopener">' \+ esc\(r\.name\) \+ '<span class="sr-only"> \(World Prison Brief profile, opens in new tab\)/.test(siteDossier) &&
  /get\("wpb"\)/.test(siteDossier) && /set\(\"wpb\"/.test(siteDossier) && /replaceState/.test(siteDossier));
check("site modules: WPB explorer wires aria-sort, aria-pressed chips, live status, empty state, and row Benchmark buttons",
  /aria-sort=/.test(siteDossier) && /aria-pressed=/.test(siteDossier) && /el\("wpbStatus"\)/.test(siteDossier) && /el\("wpbEmpty"\)/.test(siteDossier) && /data-wpb-pick=/.test(siteDossier) && /data-region=/.test(siteDossier));
check("styles.css: WPB styles, sticky table header, mobile grid, print hide, and external-link mask icon",
  /\.wpb-stat-grid\s*\{/.test(styles) && /\.wpb-bench-out\s*\{/.test(styles) && /\.wpb-insight\s*\{/.test(styles) && /position:\s*sticky/.test(styles.slice(styles.indexOf(".wpb-table"), styles.indexOf(".wpb-table") + 900)) &&
  /\.wpb-stat-grid\s*\{[^}]*grid-template-columns:\s*repeat\(3/.test(styles) && /a\[target="_blank"\]::after\s*\{[^}]*mask:/.test(styles) && /@media print[\s\S]*\.wpb-/.test(styles));
const UI_GLYPH_FILES = ["index.html", "back-office.html", ...SITE_JS, "assets/bo-state.js", "assets/bo-compute.js", "assets/bo-store.js", "assets/bo-render.js", "assets/bo-main.js", ...CSS_FILES];
const glyphBad = UI_GLYPH_FILES.filter((f) => /[\u2197\u25A0-\u27BF\u2B00-\u2BFF\u{1F000}-\u{1FAFF}\uFE0F]/u.test(read(f)));
check("UI files: no emoji or emoji-style glyphs (U+2197 arrows, geometric shapes U+25A0-U+27BF, pictographs)", glyphBad.length === 0, glyphBad.join(", "));
const docGlyphBad = ["README.md", "docs/01-executive-brief.md", "docs/02-impact-model.md", "docs/03-field-guide.md", "docs/04-insider-one-pager.md", "docs/05-demo-script.md"].filter((f) => /\u2197/.test(read(f)));
check("docs: no U+2197 external-link arrow glyph", docGlyphBad.length === 0, docGlyphBad.join(", "));
check("back-office.js: checklist uses a CSS dot, not a glyph", /\.bo-dot\s*\{/.test(read("assets/back-office.css")) && /class='bo-dot'/.test(read("assets/bo-render.js")));

/* back-office.html local assets */
const boHtml = read("back-office.html");
const boRefs = [...boHtml.matchAll(/(?:src|href)="([^"#][^"]*)"/g)].map((x) => x[1]).filter((u) => !/^(https?:|mailto:|data:)/.test(u));
const boMissing = boRefs.filter((u) => !exists(u.split("#")[0].split("?")[0]));
check("back-office.html: local asset references exist", boMissing.length === 0, boMissing.join(", "));
const boIds = [...boHtml.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]);
check("back-office.html: no duplicate ids", new Set(boIds).size === boIds.length);

/* ------------------------------------------------------------------ */
/* 7. Docs, README, stale references, links                            */
/* ------------------------------------------------------------------ */

group("7. Docs, README, links");

const README = read("README.md");
const DOC_MODEL = read("docs/02-impact-model.md");
const DOC_NAMES = ["01-executive-brief.md", "02-impact-model.md", "03-field-guide.md", "04-insider-one-pager.md", "05-demo-script.md"];
DOC_NAMES.forEach((f) => check("docs/" + f + " exists and is substantive", exists("docs/" + f) && size("docs/" + f) > 1500, String(exists("docs/" + f) ? size("docs/" + f) : 0)));

check("README: no stale Section 12/17 references", !/Section (12|17)\b/.test(README), (README.match(/Section (12|17)\b/g) || []).join(", "));
check("README: references Sections 02, 13, 18 correctly", /Section 02/.test(README) && /Section 13/.test(README) && /Section 18/.test(README));
check("README: covers the Facility Simulation + Backcast", /Facility Simulation/.test(README) && /Backcast/.test(README) && /950/.test(README));
check("README: covers Share link / Show the math / memo", /Show the math/i.test(README) && /memo/i.test(README) && /(share|copy) link/i.test(README));
check("README: documents window.PB_MODEL and test commands", /PB_MODEL/.test(README) && /verify-model\.mjs/.test(README) && /scripts\/audit\.mjs/.test(README));
check("README: mentions CI workflow, demo script, social card, CITATION", /verify\.yml/.test(README) && /05-demo-script\.md/.test(README) && /og-card\.png/.test(README) && /CITATION\.cff/.test(README));
check("README: still lists hero, brief builder, tracker, back office", /hero/i.test(README) && /brief builder/i.test(README) && /Facility Operations Tracker/.test(README) && /back-office\.html/.test(README));
check("README: documents state / jurisdiction mode, source, URL, and caveats", /50 states and D\.C\./.test(README) && /Punishment Beyond Prisons 2026/.test(README) && /jurisdiction/i.test(README) && /not modeled/i.test(README) && /st=tx|st=<id>/.test(README) && /1,884,871/.test(README) && /248,287/.test(README));
check("README: documents the 50-state opportunity atlas (computed totals, CSV, schematic caveat, 219/333/108 checks)",
  /50-state opportunity atlas/i.test(README) && /schematic/i.test(README) && /not a geographic map/i.test(README) && /936,539/.test(README) && /98\.6%/.test(README) && /\$56\.19B/.test(README) && /5,495,425/.test(README) && /18 of 51/.test(README) && /39\.1%/.test(README) && /prison-break-state-opportunity-atlas\.csv/.test(README) && /29 columns/.test(README) && /219/.test(README) && /333/.test(README) && /108/.test(README) && /stateAtlas/.test(README));
check("README: atlas counts match the computed model (no drift)", (() => {
  const n = (s) => Number(String(s).replace(/,/g, ""));
  return README.includes(n(atlas.stateConfinedSum).toLocaleString("en-US")) && README.includes(n(atlas.nationalFreedAtGoal).toLocaleString("en-US")) && README.includes("$" + atlas.nationalSavingsAtGoal.toFixed(2) + "B") && README.includes(n(atlas.nationalControlTotal).toLocaleString("en-US"));
})());

check("docs/02: no stale Section 12/17 references", !/Section (12|17)\b/.test(DOC_MODEL), (DOC_MODEL.match(/Section (12|17)\b/g) || []).join(", "));
check("docs/02: documents the Facility Simulation engine", /Facility Simulation/.test(DOC_MODEL) && /456,000/.test(DOC_MODEL) && /1,602,815/.test(DOC_MODEL) && /958,766/.test(DOC_MODEL) && /707,784/.test(DOC_MODEL));
check("docs/02: documents Backcast reference values", /97%/.test(DOC_MODEL) && /945,486/.test(DOC_MODEL) && /924,686/.test(DOC_MODEL) && /already-met|Already met/.test(DOC_MODEL));
check("docs/02: documents the three engines / two lenses", /three/i.test(DOC_MODEL) && /Backcast/.test(DOC_MODEL) && /do not reconcile|separate engine|mirrors|separate/i.test(DOC_MODEL));
check("docs/02: documents state boards, scaling, PPI 2026, mixed vintages, and caveats", /Punishment Beyond Prisons 2026/.test(DOC_MODEL) && /248,287/.test(DOC_MODEL) && /jurisdictionBoard/.test(DOC_MODEL) && /State and jurisdiction boards/.test(DOC_MODEL) && /not a single-day count/i.test(DOC_MODEL) && /not modeled/i.test(DOC_MODEL) && /st=tx|st=<id>/.test(DOC_MODEL) && /1,883,499/.test(DOC_MODEL) && /1,884,871/.test(DOC_MODEL));
check("docs/02: documents the opportunity atlas (stateMetrics/stateAtlas, totals, findings, CSV, caveats, check count)",
  /50-state opportunity atlas/i.test(DOC_MODEL) && /stateMetrics\(/.test(DOC_MODEL) && /stateAtlas\(/.test(DOC_MODEL) && /5,495,425/.test(DOC_MODEL) && /936,539/.test(DOC_MODEL) && /\$56\.19B/.test(DOC_MODEL) && /39\.1%/.test(DOC_MODEL) && /18 of 51/.test(DOC_MODEL) && /prison-break-state-opportunity-atlas\.csv/.test(DOC_MODEL) && /not a geographic map/i.test(DOC_MODEL) && /schematic/i.test(DOC_MODEL) && /ATLAS_GRID/.test(DOC_MODEL) && /219 anchors/.test(DOC_MODEL) && /9\.8/.test(DOC_MODEL));
check("docs/02: Atlas CSV column list matches buildAtlasCsv header (29 columns)", (() => {
  const h = siteFacility.match(/var header = \[([\s\S]*?)\];/);
  if (!h) return false;
  const cols = [...h[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  const section = DOC_MODEL.slice(DOC_MODEL.indexOf("### 9.8"), DOC_MODEL.indexOf("## 10."));
  return cols.length === 29 && cols.every((c) => section.includes("`" + c + "`"));
})());
const DOC_DEMO = read("docs/05-demo-script.md");
check("docs/05: demo script includes state-board segment, URLs, and caveats", /Punishment Beyond Prisons 2026/.test(DOC_DEMO) && /248,287/.test(DOC_DEMO) && /st=tx/.test(DOC_DEMO) && /not a state forecast/i.test(DOC_DEMO));
check("docs/05: demo script includes the opportunity atlas segment (totals, CSV, tile-to-board, caveat)", /50-state opportunity atlas/i.test(DOC_DEMO) && /schematic tile grid, not a geographic map/i.test(DOC_DEMO) && /936,539/.test(DOC_DEMO) && /98\.6%/.test(DOC_DEMO) && /18 of 51/.test(DOC_DEMO) && /Download state data \(CSV\)/.test(DOC_DEMO) && /29 columns/.test(DOC_DEMO) && /219 checks/.test(DOC_DEMO) && /333 checks/.test(DOC_DEMO) && /108 checks/.test(DOC_DEMO));
check("README: documents the World Prison Brief explorer (224 systems, 16.0%/4.2%, 5.53x, 331,555, 1,502,145, benchmarks, wpb= URL, caveats, counts)",
  /World Prison Brief/i.test(README) && /224/.test(README) && /11,459,514/.test(README) && /16\.0%/.test(README) && /4\.2%/.test(README) && /5\.53×/.test(README) && /331,555/.test(README) && /1,502,145/.test(README) && /182,693/.test(README) && /El Salvador/.test(README) && /\?wpb=<id>/.test(README) && /not a single-day world census/i.test(README) && /not a forecast/i.test(README) && /globalSummary/.test(README) && /219/.test(README) && /333/.test(README) && /108/.test(README));
check("docs/02: documents global helpers, WPB reference values, presentation, caveats, and 9.9",
  /### 9\.9 Global prison systems/.test(DOC_MODEL) && /globalSummary\(/.test(DOC_MODEL) && /globalPeers\(/.test(DOC_MODEL) && /globalBenchmark\(/.test(DOC_MODEL) && /globalFilter\(/.test(DOC_MODEL) && /globalSort\(/.test(DOC_MODEL) && /224/.test(DOC_MODEL) && /11,459,514/.test(DOC_MODEL) && /16\.0%/.test(DOC_MODEL) && /4\.2%/.test(DOC_MODEL) && /5\.53×/.test(DOC_MODEL) && /331,555/.test(DOC_MODEL) && /1,502,145/.test(DOC_MODEL) && /182,693/.test(DOC_MODEL) && /206\.1%/.test(DOC_MODEL) && /not a single-day world census/i.test(DOC_MODEL) && /not a forecast/i.test(DOC_MODEL) && /\?wpb=<id>/.test(DOC_MODEL) && /219 anchors/.test(DOC_MODEL));
check("docs/05: demo script includes the WPB segment (benchmark, El Salvador flip, row pick, explorer, caveat)",
  /Section 06, 60 seconds/.test(DOC_DEMO) && /224-system World Prison Brief table/.test(DOC_DEMO) && /16\.0%/.test(DOC_DEMO) && /5\.53/.test(DOC_DEMO) && /182,693/.test(DOC_DEMO) && /5,612,746/.test(DOC_DEMO) && /3,779,046 more/.test(DOC_DEMO) && /\?wpb=norway/.test(DOC_DEMO) && /not a single-day census/i.test(DOC_DEMO) && /wpb=el-salvador#global/.test(DOC_DEMO));
check("docs/01 + docs/03 + docs/04 + prisons-ai-strategy: dates moved to December 21, 2026; brief carries WPB shares and peer multiple",
  /December 21, 2026/.test(read("docs/01-executive-brief.md")) && /16\.0%/.test(read("docs/01-executive-brief.md")) && /4\.2%/.test(read("docs/01-executive-brief.md")) && /5\.53×/.test(read("docs/01-executive-brief.md")) && /224 systems/.test(read("docs/01-executive-brief.md")) &&
  /December 21, 2026/.test(read("docs/03-field-guide.md")) && /December 21, 2026/.test(read("docs/04-insider-one-pager.md")) && /December 21, 2026/.test(read("prisons-ai-strategy.md")) &&
  !/December 19, 2026/.test(README) && !/Version 1\.1/.test(README) && !/v1\.1 \(/.test(README) && !/Version 1\.1/.test(DOC_MODEL));
const DOC_BRIEF = read("docs/01-executive-brief.md");
check("docs/01: executive brief mentions state boards + PPI 2026 state source + atlas with computed totals", /50 states and D\.C\./.test(DOC_BRIEF) && /Punishment Beyond Prisons 2026/.test(DOC_BRIEF) && /not a state forecast/i.test(DOC_BRIEF) && /50-state opportunity atlas/i.test(DOC_BRIEF) && /936,539/.test(DOC_BRIEF) && /18 of 51/.test(DOC_BRIEF) && /not a geographic map/i.test(DOC_BRIEF));
check("docs/03: field guide points to the state board and the opportunity atlas", /50-state opportunity atlas/.test(read("docs/03-field-guide.md")) && /CSV download/.test(read("docs/03-field-guide.md")));
check("versions agree across data.js, model.js, CITATION.cff, and index.html", D.meta.version === "1.2" && /version:\s*"1\.2\.0"/.test(read("assets/model.js")) && /version:\s*"1\.2\.0"/.test(read("CITATION.cff")) && /date-released:\s*"2026-12-21"/.test(read("CITATION.cff")) && /id="coverUpdated">December 21, 2026</.test(html) && /v1\.2\s*·\s*December 21, 2026/.test(html) && /December 21, 2026/.test(D.meta.updated));

["docs/01-executive-brief.md", "docs/03-field-guide.md", "docs/04-insider-one-pager.md", "docs/05-demo-script.md"].forEach((f) => {
  const s = read(f);
  check(f + ": no stale Section 17 reference", !/Section 17\b/.test(s));
  check(f + ": no stale Section 12 reference to the impact model", !/Section 12\b/.test(s));
});

check("CITATION.cff: valid-looking CFF header + fields", (() => {
  const c = read("CITATION.cff");
  return /^cff-version:\s*1\.2\.0/m.test(c) && /^title:/m.test(c) && /^authors:/m.test(c) && /^version:/m.test(c) && /^date-released:/m.test(c) && /^license:/m.test(c);
})());

/* Markdown local links */
function checkMarkdownLinks(rel) {
  const src = read(rel);
  const dir = path.dirname(path.join(ROOT, rel));
  const broken = [];
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let mm;
  while ((mm = re.exec(src))) {
    const target = mm[1];
    if (/^(https?:|mailto:|tel:|data:)/i.test(target) || target.startsWith("#")) continue;
    const clean = target.split("#")[0].split("?")[0];
    if (!clean) continue;
    let decoded = clean;
    try { decoded = decodeURIComponent(clean); } catch (e) {}
    if (!fs.existsSync(path.resolve(dir, decoded))) broken.push(target);
  }
  return [...new Set(broken)];
}
["README.md", "CONTRIBUTING.md", ...DOC_NAMES.map((d) => "docs/" + d)].forEach((f) => {
  const broken = checkMarkdownLinks(f);
  check(f + ": local Markdown links resolve", broken.length === 0, broken.slice(0, 6).join(", "));
});

/* HTML local links (docs, assets) */
const htmlLocalLinks = [...htmlNoComments.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((x) => x[1]).filter((u) => !/^(https?:|mailto:|tel:|data:|javascript:)/i.test(u));
const htmlBrokenLocal = [...new Set(htmlLocalLinks)].filter((u) => !exists(u.split("#")[0].split("?")[0]));
check("index.html: local href/src files exist", htmlBrokenLocal.length === 0, htmlBrokenLocal.join(", "));

/* Section references printed from data.js must use the locked 01-21 numbering. */
const validSectionNumbers = new Set(EXPECTED_SECTIONS.map(([, num]) => num));
const dataSectionRefs = [...read("assets/data.js").matchAll(/Section (\d+(?:\.\d+)?)/g)].map((x) => x[1]);
check("data.js: every 'Section NN' reference uses the locked section numbering", dataSectionRefs.length > 0 && dataSectionRefs.every((n) => validSectionNumbers.has(n)), [...new Set(dataSectionRefs)].join(", "));

/* ------------------------------------------------------------------ */
/* 8. Exports, workflows                                               */
/* ------------------------------------------------------------------ */

group("8. Exports and CI workflows");

const PDFS = ["exports/Prison-Break-01-Executive-Brief.pdf", "exports/Prison-Break-02-Impact-Model.pdf", "exports/Prison-Break-03-Field-Guide.pdf", "exports/Prison-Break-04-Insider-One-Pager.pdf", "exports/Prison-Break-Dashboard.pdf"];
PDFS.forEach((p) => {
  if (!exists(p)) { check(p + " exists", false); return; }
  const head = fs.readFileSync(path.join(ROOT, p)).subarray(0, 5).toString("latin1");
  check(p + ": valid PDF header + > 50 KB", head === "%PDF-" && size(p) > 50000, head + " / " + size(p));
});
const ogHead = fs.readFileSync(path.join(ROOT, "assets/og-card.png")).subarray(0, 8).toString("hex");
check("assets/og-card.png: valid PNG signature", ogHead === "89504e470d0a1a0a");
check("exports/Prison-Break-Dashboard.pdf: live-rendered (large enough to include module-rendered atlas/state content)", exists("exports/Prison-Break-Dashboard.pdf") && size("exports/Prison-Break-Dashboard.pdf") > 1500000, String(exists("exports/Prison-Break-Dashboard.pdf") ? size("exports/Prison-Break-Dashboard.pdf") : 0));
const buildExports = read("scripts/build-exports.ps1");
check("build-exports.ps1: prints the dashboard from a loopback server so ES modules run", /function Start-LocalServer/.test(buildExports) && /Start-LocalServer \$root/.test(buildExports) && /http:\/\/127\.0\.0\.1:/.test(buildExports) && /Stop-LocalServer \$server/.test(buildExports) && /Invoke-PrintToPdf \$dashUrl \$dashPdf/.test(buildExports));

const verifyYml = exists(".github/workflows/verify.yml") ? read(".github/workflows/verify.yml") : "";
check("verify.yml: runs on push + pull_request", /on:[\s\S]*push:/.test(verifyYml) && /pull_request:/.test(verifyYml));
check("verify.yml: sets up Node 22 (needed for global WebSocket in the smoke test)", /node-version:\s*['"]?22/.test(verifyYml));
check("verify.yml: runs verify-model.mjs + audit.mjs", /scripts\/verify-model\.mjs/.test(verifyYml) && /scripts\/audit\.mjs/.test(verifyYml));
check("verify.yml: runs the browser smoke check", /scripts\/browser-smoke\.mjs/.test(verifyYml));
const pagesYml = read(".github/workflows/pages.yml");
check("pages.yml: still deploys the static site", /upload-pages-artifact/.test(pagesYml) && /deploy-pages/.test(pagesYml));

/* Placeholder / lorem checks */
["index.html", "README.md", "assets/data.js", "assets/site-facility.js", "assets/site-dossier.js", "assets/model.js", "docs/05-demo-script.md", "CITATION.cff"].forEach((f) => {
  const s = read(f);
  check(f + ": no TODO/TBD/lorem/placeholder markers", !/\b(TODO|TBD|lorem ipsum|FIXME|XXX)\b/i.test(s));
});
if (/YOUR-USERNAME/.test(README)) warn("README still contains the intentional 'YOUR-USERNAME' demo URL placeholder (replace after publishing).");

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

process.stdout.write("\n");
if (warnings.length) {
  process.stdout.write("Warnings (" + warnings.length + "):\n");
  warnings.forEach((w) => process.stdout.write("  - " + w + "\n"));
  process.stdout.write("\n");
}
if (failures.length) {
  process.stdout.write("FAILURES (" + failures.length + "):\n");
  failures.forEach((f) => process.stdout.write("  - " + f + "\n"));
  process.stdout.write("\n" + passed + " checks passed, " + failures.length + " failed.\n");
  process.exit(1);
}
process.stdout.write(passed + " checks passed, 0 failed.\n");

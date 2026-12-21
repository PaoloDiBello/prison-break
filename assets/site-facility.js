/* Prison Break — Facility Simulation + Backcast (Section 02 flagship).
   ES module. Reads window.PB_DATA (assets/data.js) and window.PB_MODEL (assets/model.js).
   All math is delegated to PB_MODEL; this module only builds the DOM and handles events. */

import { nf0, nf1, el, esc, fmtInt } from "./site-util.js";

export function initFacility() {
  "use strict";

  var D = window.PB_DATA;
  var PB = window.PB_MODEL;
  if (!D || !PB || !D.systemSim) return;

  var root = el("fsApp");
  if (!root) return;

  var S = D.systemSim;
  var JURIS = S.jurisdictions || { list: [] };
  var JURISDICTIONS = JURIS.list || [];
  var JURIS_BY_ID = {};
  JURISDICTIONS.forEach(function (p) { JURIS_BY_ID[String(p.id).toUpperCase()] = p; });
  var LEVERS = PB.flattenLevers(S);
  var LEVER_BY_ID = {};
  LEVERS.forEach(function (l) { LEVER_BY_ID[l.id] = l; });
  var BC_BASE = S.backcast || {};
  var POLICY_IDS = (BC_BASE.policyLevers || []).slice();
  var AI_IDS = (BC_BASE.aiLevers || []).slice();
  var ATLAS = PB.stateAtlas(S);
  // National reference values for the atlas copy, computed from the same engine (never hardcoded).
  var NAT_GOAL = S.constants.targetStock;
  var NAT_TRANSFORM = PB.runFacility(S, PB.presetAdoption(S, "transform"));
  var NAT_TRANSFORM_GAP = Math.max(0, NAT_TRANSFORM.finalStock - NAT_GOAL);

  // Schematic 11-column tile grid: row, column. Not a geographic map.
  var ATLAS_GRID = {
    AK: [1, 1], ME: [1, 11],
    VT: [2, 10], NH: [2, 11],
    WA: [3, 1], ID: [3, 2], MT: [3, 3], ND: [3, 4], MN: [3, 5], IL: [3, 6], WI: [3, 7], MI: [3, 8], NY: [3, 9], RI: [3, 10], MA: [3, 11],
    OR: [4, 1], NV: [4, 2], WY: [4, 3], SD: [4, 4], IA: [4, 5], IN: [4, 6], OH: [4, 7], PA: [4, 8], NJ: [4, 9], CT: [4, 10],
    CA: [5, 1], UT: [5, 2], CO: [5, 3], NE: [5, 4], MO: [5, 5], KY: [5, 6], WV: [5, 7], VA: [5, 8], MD: [5, 9], DE: [5, 10],
    AZ: [6, 2], NM: [6, 3], KS: [6, 4], AR: [6, 5], TN: [6, 6], NC: [6, 7], SC: [6, 8], DC: [6, 9],
    OK: [7, 4], LA: [7, 5], MS: [7, 6], AL: [7, 7], GA: [7, 8],
    HI: [8, 1], TX: [8, 4], FL: [8, 9]
  };

  // These change with the selected jurisdiction (United States by default).
  var scope = null;
  var CUR = null;
  var C = null;
  var BC = null;
  var STEP = 10000;
  var TARGET_MIN = 0;
  var TARGET_MAX = 0;
  var DEFAULT_TARGET = 0;

  var MINUS = "\u2212";

  function fmtSigned(n) {
    var r = Math.round(n);
    return (r > 0 ? "+" : r < 0 ? MINUS : "") + fmtInt(Math.abs(r));
  }
  function fmtMoneyB(b) {
    if (!isFinite(b) || b <= 0.0000001) return "$0";
    if (b >= 1) return "$" + b.toFixed(2) + "B";
    var m = b * 1000;
    if (m >= 100) return "$" + fmtInt(m) + "M";
    if (m >= 10) return "$" + (Math.round(m * 10) / 10).toFixed(1) + "M";
    return "$" + m.toFixed(1) + "M";
  }
  function fmtPctValue(n) {
    var r = Math.round(n * 10) / 10;
    return (r % 1 === 0 ? r.toFixed(0) : r.toFixed(1)) + "%";
  }
  function fmtCompact(n) {
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (Math.abs(n) >= 1e3) return Math.round(n / 1e3) + "K";
    return fmtInt(n);
  }
  function mdEsc(s) {
    return String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
  }
  function sourceById(id) {
    for (var i = 0; i < D.sources.length; i++) if (D.sources[i].id === id) return D.sources[i];
    return null;
  }
  function kindLabel(l) {
    if (l.locked || l.type === "guardrail") return "Guardrail";
    if (l.kind === "ai") return "AI";
    if (l.kind === "economics") return "Economics";
    return "Policy";
  }
  function leverEffectText(l) {
    if (l.locked || l.type === "guardrail") return "Guardrail: locked at 0% - cannot be adopted";
    if (l.type === "inflow") return "At 100%: " + MINUS + l.effect + "% new admissions";
    if (l.type === "outflow") return "At 100%: +" + l.effect + "% faster releases";
    if (l.type === "recidivism") return "At 100%: " + MINUS + l.effect + "% fewer returns";
    if (l.type === "baseline") return "At 100%: " + MINUS + l.effect + "% on remaining admissions";
    return "";
  }
  function snapTarget(value) {
    var n = Number(value);
    if (!isFinite(n)) n = C.targetStock;
    var snapped = Math.round(n / STEP) * STEP;
    return Math.max(TARGET_MIN, Math.min(TARGET_MAX, snapped));
  }
  function closeGap() {
    return scope && scope.national ? 50000 : Math.max(STEP, Math.round(C.targetStock * 0.05));
  }
  function copyAdoption(a) {
    var out = {};
    for (var k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
    return out;
  }
  function targetGapText(gap) {
    if (gap < 0) return fmtInt(-gap) + " under target";
    if (gap > 0) return fmtInt(gap) + " over target";
    return "exactly on target";
  }

  /* ---------- jurisdiction scope ---------- */

  function setScope(profile) {
    var built = PB.jurisdictionBoard(S, profile || null);
    scope = {
      id: profile ? String(profile.id).toUpperCase() : "US",
      profile: profile || null,
      national: !profile,
      name: profile ? profile.name : "United States",
      built: built,
      cellSize: profile ? built.constants.stock0 / 190 : built.constants.cellSize
    };
    CUR = {
      constants: built.constants,
      backcast: built.backcast,
      categories: S.categories,
      presets: S.presets
    };
    C = built.constants;
    BC = built.backcast;
    STEP = built.step;
    TARGET_MIN = built.targetMin;
    TARGET_MAX = built.targetMax;
    DEFAULT_TARGET = snapTarget(BC.defaultTarget != null ? BC.defaultTarget : C.targetStock);
    return scope;
  }
  function run(adoption, options) { return PB.runFacility(CUR, adoption, options); }
  function runBackcast(target, adoption) { return PB.backcast(CUR, target, adoption); }
  function findProfile(raw) {
    if (raw == null) return undefined;
    var key = String(raw).trim().toUpperCase();
    if (!key) return undefined;
    if (key === "US" || key === "USA" || key === "NATIONAL" || key === "ALL") return null;
    if (Object.prototype.hasOwnProperty.call(JURIS_BY_ID, key)) return JURIS_BY_ID[key];
    var norm = String(raw).trim().toLowerCase().replace(/[-_]+/g, " ");
    for (var i = 0; i < JURISDICTIONS.length; i++) {
      if (JURISDICTIONS[i].name.toLowerCase() === norm) return JURISDICTIONS[i];
    }
    return undefined;
  }

  /* ---------- state + URL ---------- */

  var initialParams = null;
  if (window.URLSearchParams) {
    try { initialParams = new URLSearchParams(window.location.search); } catch (e) { initialParams = null; }
  }
  var rawScope = initialParams ? (initialParams.get("st") || initialParams.get("state") || initialParams.get("jur")) : null;
  var parsedScope = findProfile(rawScope);
  if (parsedScope === undefined) parsedScope = null;
  setScope(parsedScope);

  var state = {
    adoption: PB.presetAdoption(S, "reset") || PB.normalizeAdoption(S, {}),
    target: DEFAULT_TARGET,
    mode: "simulate"
  };
  var lastBackcast = null;
  var lastForward = null;

  function parseScenarioParam(raw) {
    if (!raw) return null;
    raw = String(raw).trim();
    var i;
    for (i = 0; i < S.presets.length; i++) {
      if (S.presets[i].id === raw) return PB.presetAdoption(S, S.presets[i].id);
    }
    var parts = raw.split(/[-_,.]/);
    if (parts.length !== LEVERS.length) return null;
    var a = {};
    for (i = 0; i < LEVERS.length; i++) {
      var n = Number(parts[i]);
      if (!isFinite(n)) return null;
      a[LEVERS[i].id] = n;
    }
    return PB.normalizeAdoption(S, a);
  }

  (function restoreFromURL() {
    if (!initialParams) return;
    var params = initialParams;
    var rawFs = params.get("fs");
    var fromUrl = parseScenarioParam(rawFs);
    if (fromUrl) state.adoption = fromUrl;
    var rawTarget = params.get("bc") != null ? params.get("bc") : params.get("target");
    if (rawTarget != null) state.target = snapTarget(rawTarget);
    var view = params.get("view") || params.get("tab") || params.get("mode");
    if (view === "backcast" || view === "bc") state.mode = "backcast";
  })();

  function scenarioParams() {
    var p = new URLSearchParams();
    if (!scope.national) p.set("st", scope.id.toLowerCase());
    p.set("fs", LEVERS.map(function (l) { return state.adoption[l.id] || 0; }).join("-"));
    if (state.target !== DEFAULT_TARGET) p.set("bc", String(state.target));
    if (state.mode === "backcast") p.set("view", "backcast");
    // Keep the Section 06 benchmark choice (?wpb=<id>) intact when the Facility URL is rebuilt.
    try {
      var wpb = new URLSearchParams(window.location.search).get("wpb");
      if (wpb && /^[a-z0-9-]+$/.test(wpb)) p.set("wpb", wpb);
    } catch (e) { /* ignore */ }
    return p;
  }
  function buildURL(includeHash) {
    var base = window.location.href.split("#")[0].split("?")[0];
    var q = scenarioParams().toString();
    var hash = includeHash ? "#systemsim" : (window.location.hash || "");
    return base + (q ? "?" + q : "") + hash;
  }
  function updateURL() {
    try {
      var url = buildURL(false);
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", url);
    } catch (e) { /* file:// or sandboxed contexts may refuse; copy-link still works */ }
  }

  /* ---------- DOM refs ---------- */
  var ui = {
    scopeSelect: el("fsScopeSelect"),
    scopeHelp: el("fsScopeHelp"),
    scopeBrief: el("fsScopeBrief"),
    atlas: el("fsAtlas"),
    atlasMap: el("fsAtlasMap"),
    atlasBody: el("fsAtlasBody"),
    atlasMetric: el("fsAtlasMetric"),
    atlasSort: el("fsAtlasSort"),
    atlasLegend: el("fsAtlasLegend"),
    atlasMapNote: el("fsAtlasMapNote"),
    atlasSummary: el("fsAtlasSummary"),
    atlasInsights: el("fsAtlasInsights"),
    atlasCsv: el("fsAtlasCsv"),
    atlasStatus: el("fsAtlasStatus"),
    sectionKicker: el("systemsimKicker"),
    sectionTitle: el("systemsim-title"),
    sectionLede: el("systemsimLede"),
    goalLabel: el("fsGoalLabel"),
    facilityTitle: el("fsFacilityTitle"),
    facilitySub: el("fsFacilitySub"),
    timelineSub: el("fsTimelineSub"),
    legendGoal: el("fsLegendGoal"),
    bcScaleMin: el("fsBcScaleMin"),
    bcScaleMid: el("fsBcScaleMid"),
    bcScaleMax: el("fsBcScaleMax"),
    bcScopeNote: el("fsBcScopeNote"),
    noteStock: el("fsNoteStock"),
    noteStock2: el("fsNoteStock2"),
    noteSource: el("fsNoteSource"),
    noteInflow: el("fsNoteInflow"),
    noteInflowEq: el("fsNoteInflowEq"),
    noteScale: el("fsNoteScale"),
    tabSim: el("fsTabSimulate"),
    tabBc: el("fsTabBackcast"),
    panelSim: el("fsPanelSimulate"),
    panelBc: el("fsPanelBackcast"),
    modeNote: el("fsModeNote"),
    confined: el("fsConfined"),
    confinedSub: el("fsConfinedSub"),
    freed: el("fsFreed"),
    freedSub: el("fsFreedSub"),
    money: el("fsMoney"),
    goalPct: el("fsGoalPct"),
    goalBar: el("fsGoalBar"),
    goalFill: el("fsGoalFill"),
    goalText: el("fsGoalText"),
    flowInflow: el("fsFlowInflow"),
    flowOutflow: el("fsFlowOutflow"),
    flowReturns: el("fsFlowReturns"),
    flowNet: el("fsFlowNet"),
    flowRecid: el("fsFlowRecid"),
    facilityBadge: el("fsFacilityBadge"),
    facilityVisual: el("fsFacilityVisual"),
    facilityConfined: el("fsFacilityConfined"),
    facilityFreed: el("fsFacilityFreed"),
    score: el("fsScore"),
    solvedBanner: el("fsSolvedBanner"),
    solvedText: el("fsSolvedText"),
    presetGrid: el("fsPresetGrid"),
    categories: el("fsCategories"),
    timelineStatus: el("fsTimelineStatus"),
    timelineChart: el("fsTimelineChart"),
    message: el("fsMessage"),
    compare: el("fsCompare"),
    copyLink: el("fsCopyLink"),
    downloadMemo: el("fsDownloadMemo"),
    downloadMemoMd: el("fsDownloadMemoMd"),
    shareStatus: el("fsShareStatus"),
    mathBody: el("fsMathBody"),
    targetSlider: el("fsTargetSlider"),
    targetOut: el("fsTargetOut"),
    bcPostLabor: el("fsBcPostLabor"),
    bcExplainer: el("fsBackcastExplainer"),
    bcResult: el("fsBackcastResult"),
    bcMath: el("fsBackcastMath"),
    applyBc: el("fsApplyBackcast"),
    bcStatus: el("fsBackcastStatus")
  };

  /* ---------- build static interactive DOM once ---------- */

  var sliderRefs = {};
  var presetRefs = {};
  var cellEls = [];
  var wingRefs = [];
  var wingFreeEls = [];

  function presetDescription(p, r) {
    if (scope.national) return p.description;
    if (p.id === "reset") return "All solutions off. The board starts and stays at " + fmtInt(C.stock0) + " confined.";
    if (p.id === "transform") {
      return r.solved
        ? "A broad package across every exit. Clears the half goal in year " + r.solvedYear + "."
        : "A broad package across every exit. Misses the half goal by " + fmtInt(r.finalStock - r.targetStock) + " in year 10.";
    }
    if (p.id === "max") {
      return r.solved
        ? "Every non-guardrail solution at 100% adoption. Crosses the goal in year " + r.solvedYear + "."
        : "Every non-guardrail solution at 100% adoption. Ends at " + fmtInt(r.finalStock) + " in year 10.";
    }
    return p.description;
  }

  function buildPresets() {
    ui.presetGrid.innerHTML = S.presets.map(function (p) {
      var r = run(PB.presetAdoption(S, p.id));
      var impact;
      if (r.solved) impact = fmtCompact(r.finalStock) + " \u00b7 solves yr " + r.solvedYear;
      else if (p.id === "reset") impact = fmtCompact(r.finalStock) + " \u00b7 baseline";
      else {
        var gap = r.finalStock - r.targetStock;
        impact = fmtCompact(r.finalStock) + (gap > 0 && gap <= closeGap() ? " \u00b7 misses by " + fmtCompact(gap) : " \u00b7 " + r.pctFreed.toFixed(1) + "% freed");
      }
      return '<button type="button" class="fs-preset-card" data-preset="' + esc(p.id) + '" aria-pressed="false">' +
        '<span class="fs-preset-head"><span class="fs-preset-name">' + esc(p.name) + '</span>' +
        '<span class="fs-preset-impact">' + esc(impact) + '</span></span>' +
        '<span class="fs-preset-desc">' + esc(presetDescription(p, r)) + '</span>' +
      "</button>";
    }).join("");
    presetRefs = {};
    Array.prototype.forEach.call(ui.presetGrid.querySelectorAll("[data-preset]"), function (btn) {
      presetRefs[btn.getAttribute("data-preset")] = btn;
    });
  }

  function buildScopeSelect() {
    if (!ui.scopeSelect) return;
    var html = '<optgroup label="National"><option value="US">United States - national board</option></optgroup>';
    if (JURISDICTIONS.length) {
      html += '<optgroup label="States and District of Columbia">';
      JURISDICTIONS.forEach(function (p) {
        html += '<option value="' + esc(p.id) + '">' + esc(p.name) + " (" + esc(p.id) + ")</option>";
      });
      html += "</optgroup>";
    }
    ui.scopeSelect.innerHTML = html;
    ui.scopeSelect.value = scope.national ? "US" : scope.id;
  }

  function renderScopeBrief() {
    if (!ui.scopeBrief) return;
    if (scope.national) {
      var top = JURISDICTIONS.slice().sort(function (a, b) { return b.confined - a.confined; }).slice(0, 4);
      var jumps = top.map(function (p) {
        return '<button type="button" class="fs-scope-jump" data-scope-jump="' + esc(p.id) + '">' +
          esc(p.name) + " <span>" + fmtCompact(p.confined) + "</span></button>";
      }).join("");
      ui.scopeBrief.innerHTML = '<div class="fs-scope-intro">' +
        '<div class="fs-scope-copy">' +
          '<span class="fs-scope-kicker">National board</span>' +
          "<h3>1,900,000 people confined. Goal: 950,000 by year 10.</h3>" +
          "<p>Pick a state in the menu above - or the 50-state opportunity atlas below - to bring the same ten-year engine home. The starting population, half goal, savings, Backcast target grid, memo, and share link all rescale to that state's confined count.</p>" +
        "</div>" +
        '<div class="fs-scope-jumps"><span class="fs-scope-jumps-label">Jump to a state</span><div class="fs-scope-jump-row">' + jumps + "</div></div>" +
      "</div>" +
        '<p class="fs-scope-source">State boards use PPI, Punishment Beyond Prisons 2026 (April 2026), covering all 50 states and D.C. <a href="#fsAtlas">Open the 50-state opportunity atlas &darr;</a></p>';
      return;
    }

    var p = scope.profile;
    var src = sourceById(JURIS.source);
    var total = p.confined;
    var natTotal = JURIS.nationalConfinedTotal || 1884871;
    var share = total / natTotal * 100;
    var rate = p.population > 0 ? Math.round(total / p.population * 100000) : 0;
    var underControl = p.confined + p.probation + p.parole;
    var controlRate = p.population > 0 ? Math.round(underControl / p.population * 100000) : 0;
    var natRate = ATLAS.nationalPopulation > 0 ? Math.round(ATLAS.stateConfinedSum / ATLAS.nationalPopulation * 100000) : 0;
    var natControlRate = ATLAS.nationalPopulation > 0 ? Math.round(ATLAS.nationalControlTotal / ATLAS.nationalPopulation * 100000) : 0;
    var parts = [
      { key: "state-prisons", label: "State prisons", value: p.statePrisons },
      { key: "local-jails", label: "Local jails", value: p.localJails },
      { key: "federal-prisons", label: "Federal prisons", value: p.federalPrisons },
      { key: "youth", label: "Youth facilities", value: p.youth },
      { key: "involuntary", label: "Involuntary commitment", value: p.involuntaryCommitment },
      { key: "tribal", label: "Indian Country jails", value: p.tribalJails }
    ];
    var segments = "";
    var legend = "";
    parts.forEach(function (part) {
      if (part.value > 0) {
        var w = (part.value / total) * 100;
        segments += '<span class="fs-scope-seg is-' + part.key + '" style="width:' + w.toFixed(2) + '%" title="' + esc(part.label + ": " + fmtInt(part.value)) + '"></span>';
      }
      legend += '<li><i class="fs-scope-swatch is-' + part.key + '" aria-hidden="true"></i><span class="fs-scope-legend-label">' + esc(part.label) + '</span><strong>' + fmtInt(part.value) + "</strong></li>";
    });
    var barLabel = scope.name + " confined population by system: " + parts.map(function (part) {
      return part.label + " " + fmtInt(part.value);
    }).join(", ") + ".";
    var sourceHtml = src
      ? '<a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.short) + "</a>"
      : "PPI, Punishment Beyond Prisons 2026";
    ui.scopeBrief.innerHTML = '<div class="fs-scope-intro">' +
      '<div class="fs-scope-copy">' +
        '<span class="fs-scope-kicker">State brief</span>' +
        "<h3>" + esc(p.name) + ": <span class=\"fs-scope-total\">" + fmtInt(total) + "</span> people confined</h3>" +
        '<p class="fs-scope-meta"><strong>' + share.toFixed(1) + "%</strong> of the U.S. total in PPI's state appendix (" + fmtInt(natTotal) + ") &middot; <strong>" + fmtInt(rate) + "</strong> per 100,000 residents (51-board average: <strong>" + fmtInt(natRate) + "</strong>)</p>" +
      "</div>" +
      '<div class="fs-scope-supervision">' +
        '<div><span class="fs-scope-mini-label">On probation (2021)</span><strong>' + fmtInt(p.probation) + "</strong></div>" +
        '<div><span class="fs-scope-mini-label">On parole (2021)</span><strong>' + fmtInt(p.parole) + "</strong></div>" +
        '<div><span class="fs-scope-mini-label">Under control (composite)</span><strong>' + fmtInt(underControl) + '</strong><span class="fs-scope-mini-note">' + fmtInt(controlRate) + " per 100,000 &middot; 51-board " + fmtInt(natControlRate) + "</span></div>" +
      "</div>" +
    "</div>" +
    '<div class="fs-scope-bar-track" role="img" aria-label="' + esc(barLabel) + '">' + segments + "</div>" +
    '<ul class="fs-scope-legend">' + legend + "</ul>" +
    '<p class="fs-scope-source">Source: ' + sourceHtml + ". Six confinement categories; the appendix's data years vary by system (2023-2026), so this is not a single-day snapshot. " +
      "Under control adds confined + probation + parole; supervision counts are 2021, so it is a composite. " +
      "The simulation scales national admissions, target, and savings to this confined count; state-specific stays, return rates, and costs are not modeled.</p>";
  }

  function renderScopeUi() {
    var national = scope.national;
    if (ui.sectionKicker) {
      ui.sectionKicker.innerHTML = national
        ? "The 950K question &middot; play the system"
        : "The " + esc(scope.name) + " question &middot; play the system";
    }
    if (ui.sectionTitle) {
      ui.sectionTitle.textContent = national
        ? "The Facility Simulation: can you get 1.9 million down to 950,000?"
        : "The Facility Simulation: can " + scope.name + " get " + fmtInt(C.stock0) + " down to " + fmtInt(C.targetStock) + "?";
    }
    if (ui.sectionLede) {
      ui.sectionLede.innerHTML = national
        ? 'Ten years, eight solutions, one board. Pick the <strong>United States</strong> or your <strong>state</strong>, then move the levers to watch admissions, releases, and returns change the confined population - or switch to <strong>Backcast</strong> and pick a target to see what policy package it would take. <strong>Goal: free half - 950,000 people nationally.</strong>'
        : "Ten years, eight solutions, one board. This board is scaled to <strong>" + esc(scope.name) + "</strong>: <strong>" + fmtInt(C.stock0) + "</strong> people confined in PPI's 2026 state appendix, and a half goal of <strong>" + fmtInt(C.targetStock) + "</strong> by year 10. Move the levers to watch admissions, releases, and returns change - or switch to <strong>Backcast</strong> and pick a target to see what policy package it would take.";
    }
    if (ui.scopeSelect) ui.scopeSelect.value = national ? "US" : scope.id;
    if (ui.scopeHelp) {
      ui.scopeHelp.textContent = national
        ? "National board or any state and D.C. State boards rescale PPI's 2026 state confinement data through the same 10-year engine, holding national stay, return-rate, and cost assumptions constant."
        : "Scaled state board: " + fmtInt(C.stock0) + " confined from PPI's 2026 state appendix, run through the same 10-year engine. National stay, return-rate, and cost assumptions are held constant, so state-specific dynamics are not modeled.";
    }

    if (ui.goalLabel) ui.goalLabel.textContent = national ? "Goal progress: free 950,000" : "Goal progress: free half";
    if (ui.goalBar) ui.goalBar.setAttribute("aria-label", "Progress toward freeing " + fmtInt(C.stock0 - C.targetStock) + " people");

    if (ui.facilityTitle) {
      ui.facilityTitle.textContent = national
        ? "Facility: 190 cells, 10,000 people each"
        : "Facility: 190 cells, about " + fmtInt(Math.max(1, scope.cellSize)) + " people each";
    }
    if (ui.facilitySub) {
      ui.facilitySub.textContent = national
        ? "Wings A-T hold today's 1,900,000 people. Cells open and empty as the year-10 population falls."
        : "Wings A-T hold today's " + fmtInt(C.stock0) + " confined people, scaled to the state total. Cells open and empty as the year-10 population falls.";
    }
    if (ui.timelineSub) ui.timelineSub.textContent = "Confined population, year 0 to year 10. The dashed amber line is the " + fmtInt(C.targetStock) + " goal.";
    if (ui.legendGoal) ui.legendGoal.textContent = "Goal (" + fmtInt(C.targetStock) + ")";

    if (ui.bcExplainer) {
      var ex = BC.explainer || "";
      if (!national) {
        ex += " This board is scaled to " + scope.name + "'s " + fmtInt(C.stock0) + " confined population in PPI's 2026 state appendix; national average stay, return rate, and cost per person are held constant.";
      }
      ui.bcExplainer.textContent = ex;
    }
    if (ui.bcScopeNote) ui.bcScopeNote.textContent = national ? "" : " Target grid and goal are scaled to " + scope.name + "'s confined count.";
    if (ui.bcScaleMin) ui.bcScaleMin.textContent = fmtInt(TARGET_MIN);
    if (ui.bcScaleMid) ui.bcScaleMid.textContent = fmtInt(Math.round((TARGET_MIN + TARGET_MAX) / 2 / STEP) * STEP);
    if (ui.bcScaleMax) ui.bcScaleMax.textContent = fmtInt(TARGET_MAX);

    if (ui.noteStock) ui.noteStock.textContent = fmtInt(C.stock0);
    if (ui.noteStock2) ui.noteStock2.textContent = fmtInt(C.stock0);
    if (ui.noteSource) ui.noteSource.textContent = national ? "PPI, Whole Pie 2026" : "PPI, Punishment Beyond Prisons 2026 state appendix";
    if (ui.noteInflow) ui.noteInflow.textContent = fmtInt(C.inflow0);
    if (ui.noteInflowEq) ui.noteInflowEq.textContent = fmtInt(C.inflow0);
    if (ui.noteScale) {
      ui.noteScale.textContent = national
        ? "Savings use the system average cost per person-year (about $61,000), not a marginal cost, and not net of program costs."
        : "Admissions, goal, and savings are scaled to this state's confined count; the 2.5-year stay, 40% return rate, and $61,000 system-average cost are national assumptions held constant. State-specific dynamics and costs are not modeled.";
    }

    if (ui.targetSlider) {
      ui.targetSlider.min = String(TARGET_MIN);
      ui.targetSlider.max = String(TARGET_MAX);
      ui.targetSlider.step = String(STEP);
      ui.targetSlider.value = String(state.target);
    }
    renderScopeBrief();
    renderAtlas();
  }

  /* ---------- 50-state opportunity atlas ---------- */

  var ATLAS_SORTS = {
    "confined-desc": function (a, b) { return b.confined - a.confined; },
    "confined-asc": function (a, b) { return a.confined - b.confined; },
    "name-asc": function (a, b) { return a.name.localeCompare(b.name); },
    "rate-desc": function (a, b) { return b.confinedRate - a.confinedRate; },
    "freed-desc": function (a, b) { return b.freedAtGoal - a.freedAtGoal; },
    "savings-desc": function (a, b) { return b.savingsAtGoal - a.savingsAtGoal; },
    "transform-asc": function (a, b) { return Math.abs(a.transformGap) - Math.abs(b.transformGap); },
    "maxyear-asc": function (a, b) { return a.maxSolvedYear - b.maxSolvedYear || b.confined - a.confined; },
    "backcast-asc": function (a, b) { return a.backcastAdoption - b.backcastAdoption || b.confined - a.confined; },
    "control-desc": function (a, b) { return b.underControl - a.underControl; },
    "controlrate-desc": function (a, b) { return b.controlRate - a.controlRate; }
  };

  function atlasCompact(v) {
    return Math.abs(v) >= 10000 ? fmtCompact(v) : fmtInt(v);
  }

  function atlasMetric() {
    var key = ui.atlasMetric ? ui.atlasMetric.value : "confined";
    if (key === "freed") {
      return { key: key, label: "People freed at half goal", short: "people freed at half goal", get: function (r) { return r.freedAtGoal; }, fmt: fmtInt, compact: atlasCompact };
    }
    if (key === "rate") {
      return { key: key, label: "Confinement rate per 100,000 residents", short: "confinement rate", get: function (r) { return r.confinedRate; }, fmt: function (v) { return fmtInt(v); }, compact: function (v) { return fmtInt(v); } };
    }
    if (key === "control") {
      return { key: key, label: "People under correctional control", short: "people under control", get: function (r) { return r.underControl; }, fmt: fmtInt, compact: atlasCompact };
    }
    if (key === "controlrate") {
      return { key: key, label: "Under-control rate per 100,000 residents", short: "under-control rate", get: function (r) { return r.controlRate; }, fmt: function (v) { return fmtInt(v); }, compact: function (v) { return fmtInt(v); } };
    }
    return { key: "confined", label: "People confined", short: "people confined", get: function (r) { return r.confined; }, fmt: fmtInt, compact: atlasCompact };
  }

  function atlasRange(metric) {
    var min = Infinity;
    var max = -Infinity;
    ATLAS.rows.forEach(function (r) {
      var v = metric.get(r);
      if (v < min) min = v;
      if (v > max) max = v;
    });
    if (!isFinite(min) || !isFinite(max)) { min = 0; max = 1; }
    return { min: min, max: max };
  }

  function atlasAlpha(v, range) {
    if (!(range.max > range.min)) return 0.25;
    var t = (v - range.min) / (range.max - range.min);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return 0.07 + 0.49 * Math.sqrt(t);
  }

  function atlasStatusText(r) {
    if (r.backcastStatus === "unreachable") return "not reachable";
    if (r.backcastStatus === "already-met") return "already met";
    return "p=" + r.backcastAdoption + "%";
  }

  function buildAtlasCsv() {
    var header = [
      "State", "Abbrev", "Confined", "State prisons", "Local jails", "Federal prisons", "Indian Country jails",
      "Youth facilities", "Involuntary commitment", "Probation (2021)", "Parole (2021)", "Under correctional control",
      "Resident population", "Confined per 100,000", "Under control per 100,000", "Half goal", "Freed at half goal",
      "Savings at half goal ($B/yr)", "Transform year-10 confined", "Transform gap to half goal", "Transform reaches goal",
      "Max year-10 confined", "Max solved year", "Backcast target", "Backcast status", "Backcast policy adoption (%)",
      "Backcast year-10 confined", "AI-only year-10 confined", "Source"
    ];
    var source = "PPI, Punishment Beyond Prisons 2026 (April 2026) state appendix; PB Facility engine (scaled national constants)";
    function cell(v) {
      var text = String(v == null ? "" : v);
      return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }
    var lines = [header.map(cell).join(",")];
    ATLAS.rows.forEach(function (r) {
      lines.push([
        r.name, r.id, r.confined, r.profile.statePrisons, r.profile.localJails, r.profile.federalPrisons, r.profile.tribalJails,
        r.profile.youth, r.profile.involuntaryCommitment, r.probation, r.parole, r.underControl,
        r.population, Math.round(r.confinedRate), Math.round(r.controlRate), r.halfGoal, r.freedAtGoal,
        r.savingsAtGoal.toFixed(2), r.transformFinal, r.transformGap, r.transformSolved ? "yes" : "no",
        r.maxFinal, r.maxSolvedYear, r.halfGoal, r.backcastStatus, r.backcastAdoption,
        r.backcastFinal, r.aiOnlyFinal, source
      ].map(cell).join(","));
    });
    return lines.join("\r\n") + "\r\n";
  }

  function renderAtlasMap() {
    if (!ui.atlasMap) return;
    var metric = atlasMetric();
    var range = atlasRange(metric);
    var html = "";
    ATLAS.rows.forEach(function (r) {
      var pos = ATLAS_GRID[r.id];
      if (!pos) return;
      var value = metric.get(r);
      var active = !scope.national && scope.id === r.id;
      var label = r.name + ": " + fmtInt(r.confined) + " confined; half goal " + fmtInt(r.halfGoal) +
        "; " + metric.short + " " + metric.fmt(value) + ". Open this state board.";
      html += '<button type="button" class="fs-atlas-tile' + (active ? " is-active" : "") +
        '" data-atlas-state="' + esc(r.id) + '" aria-label="' + esc(label) + '" aria-pressed="' + (active ? "true" : "false") +
        '" title="' + esc(label) + '" style="grid-row:' + pos[0] + ";grid-column:" + pos[1] +
        ";--atlas-a:" + atlasAlpha(value, range).toFixed(3) + '">' +
        '<span class="fs-atlas-tile-id">' + esc(r.id) + "</span>" +
        '<span class="fs-atlas-tile-val">' + esc(metric.compact(value)) + "</span>" +
      "</button>";
    });
    ui.atlasMap.innerHTML = html;
    if (ui.atlasMapNote) {
      ui.atlasMapNote.textContent = "Darker tiles have more of the selected measure (" + metric.short +
        "). Schematic tile grid, not to scale. Click a state to load its Facility board.";
    }
  }

  function renderAtlasLegend() {
    if (!ui.atlasLegend) return;
    var metric = atlasMetric();
    var range = atlasRange(metric);
    var steps = "";
    for (var i = 0; i < 5; i++) {
      var a = 0.07 + 0.49 * Math.sqrt(i / 4);
      steps += '<i style="--atlas-a:' + a.toFixed(3) + '"></i>';
    }
    ui.atlasLegend.innerHTML = '<span class="fs-atlas-legend-title">Color: ' + esc(metric.label) + "</span>" +
      '<span class="fs-atlas-legend-scale"><span>' + esc(metric.fmt(range.min)) + "</span>" +
      '<span class="fs-atlas-legend-steps" aria-hidden="true">' + steps + "</span><span>" +
      esc(metric.fmt(range.max)) + "</span></span>";
  }

  function renderAtlasSummary() {
    if (!ui.atlasSummary) return;
    var n = ATLAS.rows.length;
    var topFive = ATLAS.rows.slice().sort(function (a, b) { return b.freedAtGoal - a.freedAtGoal; }).slice(0, 5);
    var topFiveFreed = topFive.reduce(function (sum, r) { return sum + r.freedAtGoal; }, 0);
    var topFiveShare = ATLAS.nationalFreedAtGoal > 0 ? topFiveFreed / ATLAS.nationalFreedAtGoal * 100 : 0;
    var nationalGoalShare = NAT_GOAL > 0 ? ATLAS.nationalFreedAtGoal / NAT_GOAL * 100 : 0;
    ui.atlasSummary.innerHTML =
      '<div class="fs-atlas-stat"><span class="fs-atlas-stat-label">Jurisdictions</span><strong>' + n + "</strong>" +
        '<span class="fs-atlas-stat-sub">50 states and D.C. in PPI\'s 2026 state appendix</span></div>' +
      '<div class="fs-atlas-stat"><span class="fs-atlas-stat-label">Confined in state rows</span><strong>' + fmtInt(ATLAS.stateConfinedSum) + "</strong>" +
        '<span class="fs-atlas-stat-sub">PPI national total row: ' + fmtInt(ATLAS.nationalConfinedTotal) + "</span></div>" +
      '<div class="fs-atlas-stat"><span class="fs-atlas-stat-label">Freed if all 51 hit half</span><strong>' + fmtInt(ATLAS.nationalFreedAtGoal) + "</strong>" +
        '<span class="fs-atlas-stat-sub">' + fmtMoneyB(ATLAS.nationalSavingsAtGoal) + " a year in illustrative gross savings</span></div>" +
      '<div class="fs-atlas-stat"><span class="fs-atlas-stat-label">Under correctional control</span><strong>' + fmtInt(ATLAS.nationalControlTotal) + "</strong>" +
        '<span class="fs-atlas-stat-sub">Confined + probation + parole; composite across mixed data years</span></div>' +
      '<p class="fs-atlas-keyline">The 51 half goals add up to <strong>' + fmtInt(ATLAS.nationalFreedAtGoal) + "</strong> freed - <strong>" +
        nationalGoalShare.toFixed(1) + "%</strong> of the " + fmtInt(NAT_GOAL) + " national goal. The five largest state prizes (" +
        topFive.map(function (r) { return esc(r.name); }).join(", ") + ") account for <strong>" + topFiveShare.toFixed(1) + "%</strong>.</p>";
  }

  function renderAtlasInsights() {
    if (!ui.atlasInsights) return;
    var rows = ATLAS.rows;
    if (!rows.length) { ui.atlasInsights.innerHTML = ""; return; }
    var byFreed = rows.slice().sort(function (a, b) { return b.freedAtGoal - a.freedAtGoal; });
    var byRate = rows.slice().sort(function (a, b) { return b.confinedRate - a.confinedRate; });
    var byControlRate = rows.slice().sort(function (a, b) { return b.controlRate - a.controlRate; });
    var byTransformGap = rows.filter(function (r) { return !r.transformSolved; }).sort(function (a, b) { return a.transformGap - b.transformGap; });
    var transformSolved = rows.filter(function (r) { return r.transformSolved; }).length;
    var byLowerAdoption = rows.slice().sort(function (a, b) { return a.backcastAdoption - b.backcastAdoption || a.name.localeCompare(b.name); });
    var byHigherAdoption = rows.slice().sort(function (a, b) { return b.backcastAdoption - a.backcastAdoption || a.name.localeCompare(b.name); });
    var allReachable = rows.every(function (r) { return r.backcastStatus === "reachable"; });
    var maxYear4 = rows.filter(function (r) { return r.maxSolvedYear <= 4; }).length;
    var fastest = rows.slice().sort(function (a, b) { return a.maxSolvedYear - b.maxSolvedYear || b.confined - a.confined; })[0];
    var slowest = rows.slice().sort(function (a, b) { return b.maxSolvedYear - a.maxSolvedYear; })[0];
    var natRate = ATLAS.nationalPopulation > 0 ? ATLAS.stateConfinedSum / ATLAS.nationalPopulation * 100000 : 0;
    var natControlRate = ATLAS.nationalPopulation > 0 ? ATLAS.nationalControlTotal / ATLAS.nationalPopulation * 100000 : 0;

    var topFreed = byFreed[0];
    var freedShare = ATLAS.nationalFreedAtGoal > 0 ? topFreed.freedAtGoal / ATLAS.nationalFreedAtGoal * 100 : 0;
    var topRate = byRate[0];
    var topControlRate = byControlRate[0];
    var lowAdopt = byLowerAdoption[0];
    var highAdopt = byHigherAdoption[0];
    var miss1 = byTransformGap[0];
    var miss2 = byTransformGap[1];
    var miss3 = byTransformGap[2];
    var miss4 = byTransformGap[3];

    var cards = [];
    cards.push({
      kicker: "Biggest half-goal prize",
      title: topFreed.name + ": " + fmtInt(topFreed.freedAtGoal) + " people at half",
      body: "At its " + fmtInt(topFreed.halfGoal) + " half goal, " + topFreed.name + "'s scaled board frees " +
        fmtInt(topFreed.freedAtGoal) + " people - " + freedShare.toFixed(1) + "% of the " + fmtInt(ATLAS.nationalFreedAtGoal) +
        " freed if all 51 boards hit half. Illustrative gross savings: " + fmtMoneyB(topFreed.savingsAtGoal) + " a year.",
      id: topFreed.id
    });
    cards.push({
      kicker: "Highest confinement rate",
      title: topRate.name + ": " + fmtInt(topRate.confinedRate) + " per 100,000",
      body: "That is " + (natRate > 0 ? (topRate.confinedRate / natRate).toFixed(1) : "0") +
        "x the " + fmtInt(natRate) + " per 100,000 across all 51 boards. Next highest: " +
        byRate[1].name + " (" + fmtInt(byRate[1].confinedRate) + ") and " + byRate[2].name + " (" + fmtInt(byRate[2].confinedRate) + ").",
      id: topRate.id
    });
    cards.push({
      kicker: "Highest under-control rate",
      title: topControlRate.name + ": " + fmtInt(topControlRate.controlRate) + " per 100,000",
      body: "Confined, on probation, or on parole - " + (natControlRate > 0 ? (topControlRate.controlRate / natControlRate).toFixed(1) : "0") +
        "x the " + fmtInt(natControlRate) + " per 100,000 across the 51 boards. Supervision counts are 2021 while confinement years vary, so this is a composite, not a single-day count.",
      id: topControlRate.id
    });
    cards.push({
      kicker: "Preset test: Transform",
      title: transformSolved + " of " + rows.length + " scaled boards reach half",
      body: "The closest misses are " + miss1.name + " (-" + fmtInt(miss1.transformGap) + "), " + miss2.name + " (-" + fmtInt(miss2.transformGap) +
        "), " + miss3.name + " (-" + fmtInt(miss3.transformGap) + "), and " + miss4.name + " (-" + fmtInt(miss4.transformGap) +
        "). Nationally, Transform stops " + fmtInt(NAT_TRANSFORM_GAP) + " short of " + fmtInt(NAT_GOAL) + " - the same near-miss pattern at state scale.",
      id: miss1.id
    });
    cards.push({
      kicker: "Backcast demand",
      title: allReachable ? "Every state half goal is reachable" : "Some state half goals stay out of reach",
      body: "With AI levers held at 100%, " + (allReachable ? "all 51 half goals are reachable on the scaled engine" : "not every half goal is reachable on the scaled engine") +
        ". " + lowAdopt.name + " needs the least uniform policy adoption (" + lowAdopt.backcastAdoption + "%); " +
        highAdopt.name + " and " + byHigherAdoption[1].name + " need the most (" + highAdopt.backcastAdoption + "%).",
      id: highAdopt.id
    });
    cards.push({
      kicker: "Preset test: Max",
      title: fastest.name + " reaches half in year " + fastest.maxSolvedYear,
      body: "Under Max, " + maxYear4 + " boards reach half by year 4 and all " + rows.length + " by year " + slowest.maxSolvedYear +
        ". That is the scaled arithmetic of the same national lever settings, not a state forecast.",
      id: fastest.id
    });

    ui.atlasInsights.innerHTML = cards.map(function (c) {
      return '<article class="fs-atlas-insight">' +
        '<span class="fs-atlas-insight-kicker">' + esc(c.kicker) + "</span>" +
        "<h4>" + esc(c.title) + "</h4>" +
        "<p>" + esc(c.body) + "</p>" +
        '<button type="button" class="fs-atlas-open" data-atlas-state="' + esc(c.id) + '" aria-label="Open ' + esc(c.id) + ' board">Open ' + esc(c.id) + " board &rarr;</button>" +
      "</article>";
    }).join("");
  }

  function renderAtlasTable() {
    if (!ui.atlasBody) return;
    var sortKey = ui.atlasSort ? ui.atlasSort.value : "confined-desc";
    var cmp = ATLAS_SORTS[sortKey] || ATLAS_SORTS["confined-desc"];
    var rows = ATLAS.rows.slice().sort(function (a, b) {
      var d = cmp(a, b);
      return d !== 0 ? d : a.name.localeCompare(b.name);
    });
    var html = "";
    rows.forEach(function (r) {
      var active = !scope.national && scope.id === r.id;
      var transformBadge = r.transformSolved
        ? '<span class="fs-atlas-badge is-ok">solved</span>'
        : '<span class="fs-atlas-badge is-miss">&minus;' + fmtInt(r.transformGap) + "</span>";
      var backcastBadge = r.backcastStatus === "unreachable"
        ? '<span class="fs-atlas-badge is-miss">not reachable</span>'
        : r.backcastStatus === "already-met"
          ? '<span class="fs-atlas-badge is-ok">already met</span>'
          : '<span class="fs-atlas-badge is-ok">p=' + r.backcastAdoption + "%</span>";
      html += '<tr' + (active ? ' class="is-active"' : "") + ">" +
        '<th scope="row"><button type="button" class="fs-atlas-state-btn" data-atlas-state="' + esc(r.id) +
          '" aria-label="Open ' + esc(r.name) + " board" + (active ? ", current board" : "") + '">' + esc(r.name) +
          ' <span>' + esc(r.id) + "</span></button></th>" +
        '<td class="num">' + fmtInt(r.confined) + "</td>" +
        '<td class="num">' + fmtInt(r.confinedRate) + "</td>" +
        '<td class="num">' + fmtInt(r.halfGoal) + "</td>" +
        '<td class="num">' + fmtMoneyB(r.savingsAtGoal) + "</td>" +
        '<td><span class="fs-atlas-result">' + fmtInt(r.transformFinal) + "</span> " + transformBadge + "</td>" +
        '<td><span class="fs-atlas-result">' + fmtInt(r.maxFinal) + "</span> " +
          '<span class="fs-atlas-badge is-neutral">yr ' + r.maxSolvedYear + "</span></td>" +
        '<td><span class="fs-atlas-result">' + fmtInt(r.backcastFinal) + "</span> " + backcastBadge + "</td>" +
        '<td class="num" title="' + fmtInt(r.controlRate) + ' per 100,000 residents">' + fmtInt(r.underControl) + "</td>" +
      "</tr>";
    });
    ui.atlasBody.innerHTML = html;
  }

  function openAtlasState(raw) {
    var picked = findProfile(raw);
    if (!picked || !picked.id) return;
    applyScope(picked);
    if (ui.atlasStatus) ui.atlasStatus.textContent = "Loaded " + picked.name + "'s board. Scroll up to adjust levers, Backcast, or download the memo.";
    if (ui.scopeSelect && ui.scopeSelect.scrollIntoView) {
      try {
        ui.scopeSelect.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (err) {
        ui.scopeSelect.scrollIntoView();
      }
    }
  }

  function onAtlasClick(e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-atlas-state]") : null;
    if (!btn) return;
    openAtlasState(btn.getAttribute("data-atlas-state"));
  }

  function renderAtlas() {
    if (!ui.atlas) return;
    renderAtlasLegend();
    renderAtlasMap();
    renderAtlasSummary();
    renderAtlasInsights();
    renderAtlasTable();
  }

  function buildCategories() {
    var html = "";
    S.categories.forEach(function (cat) {
      html += '<div class="fs-category" style="--cat:' + esc(cat.color) + '">' +
        '<div class="fs-category-head"><span class="fs-category-name">' + esc(cat.name) + "</span></div>" +
        '<p class="fs-category-desc">' + esc(cat.description) + "</p>";
      cat.levers.forEach(function (l) {
        var locked = l.locked || l.type === "guardrail";
        var kindClass = l.kind === "ai" ? " is-ai" : locked ? " is-locked" : l.kind === "economics" ? " is-econ" : "";
        html += '<div class="fs-lever' + (locked ? " is-locked" : "") + '" data-lever-row="' + esc(l.id) + '">' +
          '<div class="fs-lever-head">' +
            '<label class="fs-lever-name" for="fsLever-' + esc(l.id) + '">' + esc(l.name) +
              '<span class="fs-lever-kind' + kindClass + '">' + esc(kindLabel(l)) + "</span>" +
            "</label>" +
            '<span class="fs-lever-val" id="fsLeverVal-' + esc(l.id) + '">' + (locked ? "0% \u00b7 locked" : "0%") + "</span>" +
          "</div>" +
          '<p class="fs-lever-desc" id="fsLeverDesc-' + esc(l.id) + '">' + esc(l.description) + "</p>" +
          '<span class="fs-lever-effect" id="fsLeverEffect-' + esc(l.id) + '">' + esc(leverEffectText(l)) + "</span>" +
          '<input type="range" class="fs-lever-input" id="fsLever-' + esc(l.id) + '" data-fs-lever="' + esc(l.id) + '" ' +
            'min="0" max="100" step="1" value="0" ' + (locked ? "disabled " : "") +
            'aria-label="' + esc(l.name) + ' adoption, percent" ' +
            'aria-describedby="fsLeverDesc-' + esc(l.id) + " fsLeverEffect-" + esc(l.id) + '">' +
        "</div>";
      });
      html += "</div>";
    });
    ui.categories.innerHTML = html;
    LEVERS.forEach(function (l) {
      var input = el("fsLever-" + l.id);
      if (!input) return;
      sliderRefs[l.id] = { input: input, val: el("fsLeverVal-" + l.id) };
    });
  }

  function buildFacility() {
    var letters = "ABCDEFGHIJKLMNOPQRST";
    var html = "";
    var start = 0;
    var nextWingRefs = [];
    for (var w = 0; w < letters.length; w++) {
      // 20 wings, 190 cells: each row of four wings has 10 + 10 + 9 + 9 = 38 cells.
      var count = (w % 4 < 2) ? 10 : 9;
      var cells = "";
      for (var c = 0; c < count; c++) cells += '<span class="fs-cell" aria-hidden="true"></span>';
      html += '<div class="fs-wing">' +
        '<div class="fs-wing-head"><span class="fs-wing-name">Wing ' + letters.charAt(w) + "</span>" +
        '<span class="fs-wing-free is-zero">full</span></div>' +
        '<div class="fs-wing-cells">' + cells + "</div>" +
      "</div>";
      nextWingRefs.push({ start: start, count: count });
      start += count;
    }
    ui.facilityVisual.innerHTML = html;
    cellEls = ui.facilityVisual.querySelectorAll(".fs-cell");
    wingFreeEls = ui.facilityVisual.querySelectorAll(".fs-wing-free");
    wingRefs = nextWingRefs;
  }

  buildScopeSelect();
  buildPresets();
  buildCategories();
  buildFacility();

  /* ---------- backcast helpers ---------- */

  function adoptionAtPolicy(bc, p) {
    var a = copyAdoption(bc.aiOnly.adoption);
    for (var i = 0; i < POLICY_IDS.length; i++) a[POLICY_IDS[i]] = p;
    return PB.normalizeAdoption(S, a);
  }
  function backcastStatusMeta(bc) {
    if (bc.status === "already-met") return { cls: "is-already", label: "Already met" };
    if (bc.status === "reachable") return { cls: "is-reachable", label: "Reachable" };
    return { cls: "is-unreachable", label: "Not reachable" };
  }
  function backcastPlainSummary(bc) {
    if (bc.status === "already-met") {
      return "Already met: with AI-enabled levers at 100% and post-labor economics at " +
        fmtInt(bc.fixedPostLabor) + "%, the board reaches " + fmtInt(bc.result.finalStock) +
        " by year 10 without new policy adoption, clearing the " + fmtInt(bc.targetStock) + " target.";
    }
    if (bc.status === "reachable") {
      return "Reachable: uniform " + bc.requiredAdoption + "% adoption on all five policy levers (with AI-enabled levers at 100% and post-labor economics at " +
        fmtInt(bc.fixedPostLabor) + "%) reaches " + fmtInt(bc.result.finalStock) +
        " in year 10, clearing the " + fmtInt(bc.targetStock) + " target. AI-enabled levers alone reach " +
        fmtInt(bc.aiOnly.result.finalStock) + ".";
    }
    return "Not reachable at this baseline: even 100% adoption on all five policy levers lands at " +
      fmtInt(bc.result.finalStock) + " in year 10, " + fmtInt(bc.gap) + " above the " +
      fmtInt(bc.targetStock) + " target. AI-enabled levers alone reach " + fmtInt(bc.aiOnly.result.finalStock) + ".";
  }

  /* ---------- render: tabs, sliders, presets ---------- */

  function renderTabs() {
    var isSim = state.mode !== "backcast";
    ui.tabSim.classList.toggle("active", isSim);
    ui.tabBc.classList.toggle("active", !isSim);
    ui.tabSim.setAttribute("aria-selected", isSim ? "true" : "false");
    ui.tabBc.setAttribute("aria-selected", !isSim ? "true" : "false");
    ui.tabSim.tabIndex = isSim ? 0 : -1;
    ui.tabBc.tabIndex = isSim ? -1 : 0;
    ui.panelSim.hidden = !isSim;
    ui.panelBc.hidden = isSim;
    ui.modeNote.textContent = isSim
      ? (scope.national
        ? "Starting point: " + fmtInt(C.stock0) + " confined today. Goal: " + fmtInt(C.targetStock) + " by year 10."
        : scope.name + ": " + fmtInt(C.stock0) + " confined (PPI 2026 state data). Goal: " + fmtInt(C.targetStock) + " by year 10.")
      : "Backcast: target " + fmtInt(state.target) + " by year 10 - AI-enabled levers at full adoption, post-labor held at your board.";
  }

  function syncSliders() {
    LEVERS.forEach(function (l) {
      var ref = sliderRefs[l.id];
      if (!ref) return;
      var locked = l.locked || l.type === "guardrail";
      var v = locked ? 0 : Math.round(state.adoption[l.id] || 0);
      ref.input.value = String(v);
      ref.input.style.setProperty("--fill", v + "%");
      ref.input.setAttribute("aria-valuetext", locked ? "locked at 0 percent" : v + " percent adoption");
      if (ref.val) ref.val.textContent = locked ? "0% \u00b7 locked" : v + "%";
    });
  }

  function renderPresetState() {
    var active = PB.matchesPreset(S, state.adoption);
    S.presets.forEach(function (p) {
      var btn = presetRefs[p.id];
      if (!btn) return;
      btn.setAttribute("aria-pressed", active === p.id ? "true" : "false");
    });
  }

  /* ---------- render: forward simulation ---------- */

  function renderFacility(r) {
    var total = cellEls.length;
    var cellSize = scope.cellSize;
    var freedCells = Math.max(0, Math.min(total, Math.round(r.freed / cellSize)));
    var freedFrom = total - freedCells;
    for (var w = 0; w < wingRefs.length; w++) {
      var ref = wingRefs[w];
      var wingFreed = 0;
      for (var i = ref.start; i < ref.start + ref.count; i++) {
        var isFreed = i >= freedFrom;
        if (cellEls[i]) cellEls[i].classList.toggle("freed", isFreed);
        if (isFreed) wingFreed++;
      }
      if (wingFreeEls[w]) {
        wingFreeEls[w].textContent = wingFreed > 0
          ? (scope.national
            ? (wingFreed * (C.cellSize / 1000)) + "k free"
            : fmtCompact(wingFreed * cellSize) + " free")
          : "full";
        wingFreeEls[w].classList.toggle("is-zero", wingFreed === 0);
      }
    }
    var cellPeopleText = scope.national ? fmtInt(C.cellSize) : "about " + fmtInt(cellSize);
    ui.facilityBadge.textContent = fmtInt(r.finalStock) + " confined";
    ui.facilityConfined.textContent = fmtInt(r.finalStock);
    ui.facilityFreed.textContent = fmtInt(r.freed);
    ui.score.textContent = String(freedCells);
    ui.facilityVisual.setAttribute("aria-label",
      "Facility diagram: " + total + " cells, each holding " + cellPeopleText + " people. " +
      fmtInt(r.freed) + " people freed - about " + freedCells + " of " + total + " cells emptied; " +
      fmtInt(r.finalStock) + " people remain confined.");
    if (r.solved) {
      ui.solvedBanner.hidden = false;
      ui.solvedText.textContent = r.solvedYear === 0
        ? "The goal is already cleared at year 0."
        : "The " + fmtInt(r.targetStock) + " goal is cleared - first crossed in year " + r.solvedYear + ". Year 10 ends at " + fmtInt(r.finalStock) + " confined.";
    } else {
      ui.solvedBanner.hidden = true;
      ui.solvedText.textContent = "The year-10 population is below " + fmtInt(r.targetStock) + ".";
    }
  }

  function niceCeilStep(raw) {
    if (!(raw > 0)) return 1;
    var pow = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var frac = raw / pow;
    var nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
    return nice * pow;
  }
  function timelineScale(r) {
    if (scope.national) {
      var natMax = Math.max(C.stock0, r.finalStock, r.targetStock, 1);
      return { ticks: [0, 500000, 1000000, 1500000, 1900000], yMax: natMax };
    }
    var maxVal = Math.max(C.stock0, r.finalStock, r.targetStock, 1);
    var step = niceCeilStep(maxVal / 4);
    var top = Math.ceil(maxVal / step) * step;
    var ticks = [];
    for (var t = 0; t <= top + step / 2; t += step) ticks.push(t);
    return { ticks: ticks, yMax: top };
  }
  function fmtTick(t) {
    if (t === 0) return "0";
    if (t >= 1000000) return (t / 1000000).toFixed(1) + "M";
    if (t >= 1000) return (t / 1000 % 1 === 0 ? String(t / 1000) : (t / 1000).toFixed(1)) + "K";
    return fmtInt(t);
  }

  function renderTimeline(r) {
    var W = 560, H = 232;
    var padL = 50, padR = 20, padT = 22, padB = 30;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var years = r.years;
    var scale = timelineScale(r);
    var yMax = scale.yMax;
    var ticks = scale.ticks;
    if (yMax <= 0) yMax = 1;
    var bottom = H - padB;
    function x(year) { return padL + (year / years) * plotW; }
    function y(val) { return padT + (1 - val / yMax) * plotH; }
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">';
    ticks.forEach(function (t) {
      if (t > yMax) return;
      var py = y(t);
      svg += '<line class="fs-chart-grid" x1="' + padL + '" y1="' + py.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + py.toFixed(1) + '"></line>';
      svg += '<text class="fs-chart-axis-text" x="' + (padL - 8) + '" y="' + (py + 3).toFixed(1) + '" text-anchor="end">' + fmtTick(t) + "</text>";
    });
    for (var yr = 0; yr <= years; yr++) {
      svg += '<text class="fs-chart-axis-text" x="' + x(yr).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle">' + yr + "</text>";
    }
    svg += '<line class="fs-chart-axis" x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + bottom + '"></line>';
    var pts = r.timeline.map(function (d) { return { x: x(d.year), y: y(d.stock) }; });
    var area = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length; i++) area += " L" + pts[i].x.toFixed(1) + " " + pts[i].y.toFixed(1);
    area += " L" + pts[pts.length - 1].x.toFixed(1) + " " + bottom + " L" + pts[0].x.toFixed(1) + " " + bottom + " Z";
    svg += '<path class="fs-chart-area" d="' + area + '"></path>';
    var goalY = y(r.targetStock);
    svg += '<line class="fs-chart-goal" x1="' + padL + '" y1="' + goalY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + goalY.toFixed(1) + '"></line>';
    svg += '<text class="fs-chart-goal-text" x="' + (padL + 6) + '" y="' + (goalY - 6).toFixed(1) + '" text-anchor="start">Goal ' + fmtInt(r.targetStock) + "</text>";
    if (r.solved && r.solvedYear > 0 && r.solvedYear < years) {
      var sx = x(r.solvedYear);
      svg += '<line class="fs-chart-solved" x1="' + sx.toFixed(1) + '" y1="' + padT + '" x2="' + sx.toFixed(1) + '" y2="' + bottom + '"></line>';
      svg += '<text class="fs-chart-solved-label" x="' + (sx + 5).toFixed(1) + '" y="' + (padT + 10) + '">Year ' + r.solvedYear + "</text>";
    }
    var line = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var j = 1; j < pts.length; j++) line += " L" + pts[j].x.toFixed(1) + " " + pts[j].y.toFixed(1);
    svg += '<path class="fs-chart-line" d="' + line + '"></path>';
    for (var k = 0; k < pts.length; k++) {
      svg += '<circle class="fs-chart-dot" cx="' + pts[k].x.toFixed(1) + '" cy="' + pts[k].y.toFixed(1) + '" r="2.5"></circle>';
    }
    var last = pts[pts.length - 1];
    var endLabelY = Math.max(padT - 2, last.y - 12);
    svg += '<circle class="fs-chart-end" cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="4.5"></circle>';
    svg += '<text class="fs-chart-end-label" x="' + (last.x - 2).toFixed(1) + '" y="' + endLabelY.toFixed(1) + '" text-anchor="end">' + fmtInt(r.finalStock) + "</text>";
    svg += "</svg>";
    ui.timelineChart.innerHTML = svg;
    ui.timelineChart.setAttribute("aria-label",
      "Line chart of confined population from " + fmtInt(C.stock0) + " in year 0 to " + fmtInt(r.finalStock) +
      " in year 10. Goal is " + fmtInt(r.targetStock) + (r.solved ? ", first reached in year " + r.solvedYear + "." : ", not reached."));

    var gap = r.finalStock - r.targetStock;
    ui.timelineStatus.className = "fs-timeline-status";
    if (r.solved) {
      ui.timelineStatus.classList.add("is-solved");
      ui.timelineStatus.textContent = "Solved \u00b7 year " + r.solvedYear;
    } else if (gap <= closeGap()) {
      ui.timelineStatus.classList.add("is-close");
      ui.timelineStatus.textContent = "Just missed \u00b7 " + fmtInt(gap) + " over";
    } else {
      ui.timelineStatus.textContent = "Not solved in 10 years";
    }
  }

  function bestNextLever(r) {
    var best = null;
    LEVERS.forEach(function (l) {
      if (l.locked || l.type === "guardrail") return;
      var cur = r.adoption[l.id] || 0;
      if (cur >= 100) return;
      var a = copyAdoption(r.adoption);
      a[l.id] = 100;
      var r2 = run(a);
      var gain = r2.freed - r.freed;
      if (gain > 1 && (!best || gain > best.gain)) best = { lever: l, gain: gain, from: cur };
    });
    return best;
  }

  function renderMessage(r) {
    var gap = r.finalStock - r.targetStock;
    var cls = "";
    var lead, body;
    if (r.solved) {
      cls = "is-solved";
      lead = "Goal cleared";
      body = "By year 10, <strong>" + fmtInt(r.freed) + " people are free</strong> (" + r.pctFreed.toFixed(1) +
        "% of today's confined population) and <strong>" + fmtInt(r.finalStock) + " remain confined</strong> \u2014 " +
        fmtInt(-gap) + " below the " + fmtInt(r.targetStock) + " goal" +
        (r.solvedYear != null ? ", first crossed in year " + r.solvedYear : "") + ". Indicative gross savings: <strong>" +
        fmtMoneyB(r.savingsB) + " a year</strong>, before program costs.";
    } else if (r.finalStock > C.stock0) {
      cls = "is-stalled";
      lead = "Population rising";
      body = "The board ends at <strong>" + fmtInt(r.finalStock) + "</strong> in year 10, " + fmtInt(r.finalStock - C.stock0) +
        " above today's " + fmtInt(C.stock0) + ". Nothing here should increase the population \u2014 reset the board if this appears.";
    } else if (r.freed <= 0) {
      lead = "Starting line";
      body = "All solutions are off, so the board holds flat at <strong>" + fmtInt(C.stock0) + "</strong>: " +
        fmtInt(C.inflow0) + " admissions, " + fmtInt(r.flows.releases) + " releases, and " + fmtInt(r.flows.returns) +
        " returns a year. Pick a preset or move the levers to test a mix against the " + fmtInt(r.targetStock) + " goal.";
    } else {
      cls = gap <= closeGap() ? "is-close" : "";
      lead = gap <= closeGap() ? "Within reach" : "Not there yet";
      var next = bestNextLever(r);
      body = "This mix frees <strong>" + fmtInt(r.freed) + " people</strong> (" + r.pctFreed.toFixed(1) + "%) by year 10, leaving <strong>" +
        fmtInt(r.finalStock) + " confined</strong> \u2014 " + fmtInt(gap) + " above the " + fmtInt(r.targetStock) + " goal. Indicative gross savings: <strong>" +
        fmtMoneyB(r.savingsB) + " a year</strong>.";
      if (next) {
        body += " Biggest remaining move: take <strong>" + esc(next.lever.name) + "</strong> from " + next.from + "% to 100% \u2014 about " +
          fmtInt(next.gain) + " more people freed on this board.";
      }
    }
    ui.message.className = "fs-message" + (cls ? " " + cls : "");
    ui.message.innerHTML = '<span class="fs-msg-lead">' + esc(lead) + "</span>" + body;
  }

  function renderCompare(r) {
    var rows = [{ label: "Your board", value: r.finalStock, current: true }];
    S.presets.forEach(function (p) {
      rows.push({ label: p.name, value: run(PB.presetAdoption(S, p.id)).finalStock, current: false });
    });
    var html = '<p class="fs-compare-title">Year-10 confined: your board vs. presets</p>';
    rows.forEach(function (row) {
      var pct = Math.max(0, Math.min(100, (row.value / C.stock0) * 100));
      html += '<div class="fs-compare-row' + (row.current ? " is-current" : "") + '">' +
        '<span class="fs-compare-label">' + esc(row.label) + "</span>" +
        '<span class="fs-compare-track"><span class="fs-compare-fill" style="width:' + pct.toFixed(1) + '%"></span></span>' +
        '<span class="fs-compare-val">' + fmtInt(row.value) + "</span>" +
      "</div>";
    });
    ui.compare.innerHTML = html;
  }

  function pathRows(r) {
    var out = [{ year: 0, confined: r.timeline[0].confined, admissions: null, releases: null, returns: null, net: null }];
    for (var y = 1; y <= r.years; y++) {
      var prev = r.timeline[y - 1].stock;
      var releases = (prev / C.avgStay) * r.releaseMultiplier;
      var returns = releases * r.effectiveRecidivism;
      var next = r.timeline[y].stock;
      out.push({
        year: y,
        confined: r.timeline[y].confined,
        admissions: r.adjustedInflow,
        releases: releases,
        returns: returns,
        net: next - prev
      });
    }
    return out;
  }

  function mathStat(label, value, sub) {
    return '<div class="fs-math-stat"><span class="fs-math-stat-label">' + esc(label) +
      '</span><span class="fs-math-stat-value">' + esc(value) +
      '</span><span class="fs-math-stat-sub">' + esc(sub) + "</span></div>";
  }

  function renderMath(r) {
    var rows = pathRows(r);
    var html = '<div class="fs-math-grid">' +
      mathStat("Admissions / yr", fmtInt(r.adjustedInflow),
        fmtInt(C.inflow0) + " \u00d7 (1 \u2212 " + fmtPctValue(r.inflowReduction) + ") \u00d7 (1 \u2212 " + fmtPctValue(r.baselineCut) + ")") +
      mathStat("Release multiplier", r.releaseMultiplier.toFixed(2) + "\u00d7",
        "1 + " + fmtPctValue(r.outflowAdd) + " / 100") +
      mathStat("Effective recidivism", (r.effectiveRecidivism * 100).toFixed(1) + "%",
        (C.recidivismRate * 100).toFixed(1) + "% \u00d7 (1 \u2212 " + fmtPctValue(r.recidivismReduction) + ")") +
      mathStat("Indicative savings / yr", fmtMoneyB(r.savingsB),
        "(" + fmtInt(r.freed) + " \u00f7 10,000) \u00d7 $0.6B, gross average") +
    "</div>";
    html += '<p class="chart-note" style="margin-top:0">Current board: ' +
      fmtInt(r.timeline[0].confined) + " confined in year 0 \u2192 " + fmtInt(r.finalStock) + " in year 10. " +
      "Year-by-year arithmetic below; figures are rounded for display while the engine uses unrounded values.</p>";
    html += '<div class="fs-math-table-wrap"><table class="fs-year-table">' +
      '<thead><tr><th scope="col">Year</th><th scope="col">Admissions</th><th scope="col">Releases</th><th scope="col">Returns</th><th scope="col">Net</th><th scope="col">Confined</th></tr></thead><tbody>';
    rows.forEach(function (row) {
      var cls = [];
      if (row.year === r.years) cls.push("is-final");
      if (r.solved && row.year === r.solvedYear && row.year > 0) cls.push("is-solved");
      html += "<tr" + (cls.length ? ' class="' + cls.join(" ") + '"' : "") + ">" +
        "<td>" + row.year + "</td>" +
        "<td>" + (row.admissions == null ? "\u2014" : fmtInt(row.admissions)) + "</td>" +
        "<td>" + (row.releases == null ? "\u2014" : fmtInt(row.releases)) + "</td>" +
        "<td>" + (row.returns == null ? "\u2014" : fmtInt(row.returns)) + "</td>" +
        "<td>" + (row.net == null ? "\u2014" : fmtSigned(row.net)) + "</td>" +
        "<td>" + fmtInt(row.confined) + "</td></tr>";
    });
    html += "</tbody></table></div>" +
      '<p class="chart-note" style="margin:10px 0 0">Admissions = adjusted inflow. Releases = prior-year confined \u00f7 2.5 \u00d7 release multiplier. Returns = releases \u00d7 effective recidivism. Net = admissions + returns \u2212 releases. Year 10 confined is the rounded ending stock.</p>';
    ui.mathBody.innerHTML = html;
  }

  function renderForward(r) {
    lastForward = r;
    ui.confined.textContent = fmtInt(r.finalStock);
    var diff = r.finalStock - C.stock0;
    ui.confinedSub.textContent = diff < 0 ? fmtInt(-diff) + " fewer than today" : diff > 0 ? fmtInt(diff) + " more than today" : "No change from today";
    ui.freed.textContent = fmtInt(r.freed);
    ui.freedSub.textContent = r.pctFreed.toFixed(1) + "% of today's " + fmtInt(C.stock0);
    ui.money.textContent = fmtMoneyB(r.savingsB);

    var goalPeople = Math.max(1, C.stock0 - r.targetStock);
    var goalProgress = Math.max(0, Math.min(100, (r.freed / goalPeople) * 100));
    var goalInt = Math.round(goalProgress);
    ui.goalPct.textContent = goalInt + "%";
    ui.goalFill.style.width = goalProgress.toFixed(1) + "%";
    ui.goalBar.classList.toggle("is-complete", r.solved);
    ui.goalBar.setAttribute("aria-valuenow", String(goalInt));
    ui.goalBar.setAttribute("aria-valuetext", fmtInt(r.freed) + " of " + fmtInt(goalPeople) + " people freed from today's confined population");
    if (r.solved) {
      ui.goalText.textContent = "Goal cleared" + (r.solvedYear != null ? " in year " + r.solvedYear : "") + " \u2014 " + fmtInt(-diff) + " fewer than today";
    } else if (r.freed <= 0) {
      ui.goalText.textContent = fmtInt(goalPeople) + " people from the goal";
    } else {
      ui.goalText.textContent = fmtInt(goalPeople - r.freed) + " people from the goal";
    }

    ui.flowInflow.textContent = fmtInt(r.flows.inflow);
    ui.flowOutflow.textContent = fmtInt(r.flows.releases);
    ui.flowReturns.textContent = fmtInt(r.flows.returns);
    ui.flowNet.textContent = fmtSigned(r.flows.net);
    ui.flowNet.classList.toggle("is-down", r.flows.net < -0.5);
    ui.flowNet.classList.toggle("is-up", r.flows.net > 0.5);
    ui.flowRecid.textContent = (r.effectiveRecidivism * 100).toFixed(1) + "%";

    renderFacility(r);
    renderTimeline(r);
    renderMessage(r);
    renderCompare(r);
    renderMath(r);
  }

  /* ---------- render: Backcast ---------- */

  function renderBackcastMath(bc) {
    var meta = backcastStatusMeta(bc);
    var html = '<div class="fs-math-grid">' +
      mathStat("Target (year 10)", fmtInt(bc.targetStock), "set on the Backcast slider") +
      mathStat("Uniform policy p", bc.status === "unreachable" ? "none" : bc.requiredAdoption + "%", "applied to all five policy levers") +
      mathStat("Result at p", fmtInt(bc.result.finalStock), targetGapText(bc.result.finalStock - bc.targetStock)) +
      mathStat("AI-only result", fmtInt(bc.aiOnly.result.finalStock), bc.aiOnly.solved ? "already clears target" : fmtInt(bc.aiOnly.gap) + " over target") +
    "</div>";
    html += "<p><strong>Fixed backdrop:</strong> record clearance and AI tutoring held at 100%; post-labor economics held at " +
      fmtInt(bc.fixedPostLabor) + "% from your board; surveillance AI refused at 0%. The search tries integer p from 0% to 100% on " +
      esc(POLICY_IDS.join(", ")) + " and returns the smallest p whose year-10 confined population is at or below the target.</p>";
    html += "<p><code>find smallest p \u2208 [0, 100] such that runFacility(policy = p%, AI = 100%, post-labor = " +
      fmtInt(bc.fixedPostLabor) + "%, guardrail = 0).finalStock \u2264 " + fmtInt(bc.targetStock) + "</code></p>";

    var probes = [];
    if (bc.status === "unreachable") probes = [0, 100];
    else if (bc.status === "already-met") probes = [0];
    else probes = [Math.max(0, bc.requiredAdoption - 1), bc.requiredAdoption];
    html += '<div class="fs-math-table-wrap"><table class="fs-year-table">' +
      '<thead><tr><th scope="col">Policy p</th><th scope="col">Year-10 confined</th><th scope="col">Vs. target</th><th scope="col">Meets target?</th></tr></thead><tbody>';
    probes.forEach(function (p) {
      var probeRun = run(adoptionAtPolicy(bc, p), { targetStock: bc.targetStock });
      var gap = probeRun.finalStock - bc.targetStock;
      html += "<tr><td>" + p + "%</td><td>" + fmtInt(probeRun.finalStock) + "</td><td>" + fmtSigned(gap) + "</td><td>" +
        (probeRun.solved ? "Yes" : "No") + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += '<p class="chart-note" style="margin:10px 0 0">Status: <strong>' + esc(meta.label) + "</strong>. " +
      esc(backcastPlainSummary(bc)) + "</p>";
    ui.bcMath.innerHTML = html;
  }

  function renderBackcast() {
    var bc = runBackcast(state.target, state.adoption);
    lastBackcast = bc;
    state.target = bc.targetStock;
    ui.targetSlider.value = String(bc.targetStock);
    ui.targetSlider.style.setProperty("--fill", (((bc.targetStock - TARGET_MIN) / Math.max(1, TARGET_MAX - TARGET_MIN)) * 100).toFixed(1) + "%");
    ui.targetOut.textContent = fmtInt(bc.targetStock);
    if (ui.bcPostLabor) ui.bcPostLabor.textContent = fmtInt(bc.fixedPostLabor) + "%";

    var meta = backcastStatusMeta(bc);
    var gap = bc.result.finalStock - bc.targetStock;
    var a = bc.adoption;
    var policyLabel = bc.status === "unreachable" ? "100%" : bc.requiredAdoption + "%";
    var policySub = bc.status === "unreachable"
      ? "the maximum the search can apply"
      : bc.status === "already-met"
        ? "AI + baseline already clear the target"
        : "same rate on every policy lever";
    var cards = '<div class="fs-bc-cards">' +
      '<div class="fs-bc-card is-primary' + (bc.status === "unreachable" ? " is-miss" : "") + '">' +
        '<span class="fs-bc-label">' + (bc.status === "unreachable" ? "Policy tested" : "Uniform policy adoption") + "</span>" +
        '<span class="fs-bc-value">' + policyLabel + "</span>" +
        '<span class="fs-bc-sub">' + esc(policySub) + "</span></div>" +
      '<div class="fs-bc-card">' +
        '<span class="fs-bc-label">' + (bc.status === "unreachable" ? "Closest year 10" : "Year 10 with package") + "</span>" +
        '<span class="fs-bc-value">' + fmtInt(bc.result.finalStock) + "</span>" +
        '<span class="fs-bc-sub">' + esc(targetGapText(gap)) + "</span></div>" +
      '<div class="fs-bc-card">' +
        '<span class="fs-bc-label">AI-enabled only</span>' +
        '<span class="fs-bc-value">' + fmtInt(bc.aiOnly.result.finalStock) + "</span>" +
        '<span class="fs-bc-sub">' + esc(bc.aiOnly.solved ? "already clears the target" : fmtInt(bc.aiOnly.gap) + " over target") + "</span></div>" +
      '<div class="fs-bc-card">' +
        '<span class="fs-bc-label">People freed / savings</span>' +
        '<span class="fs-bc-value">' + fmtInt(bc.result.freed) + "</span>" +
        '<span class="fs-bc-sub">' + fmtMoneyB(bc.result.savingsB) + "/yr gross \u00b7 " + bc.result.pctFreed.toFixed(1) + "% of today</span></div>" +
    "</div>";

    var message = '<p class="fs-bc-message' + (bc.status === "unreachable" ? " is-miss" : "") + '">' + esc(backcastPlainSummary(bc));
    if (bc.status === "reachable" && bc.requiredAdoption > 0) {
      var below = run(adoptionAtPolicy(bc, bc.requiredAdoption - 1), { targetStock: bc.targetStock });
      message += " It is the minimum: at " + (bc.requiredAdoption - 1) + "%, year 10 lands at " + fmtInt(below.finalStock) +
        ", still " + fmtInt(below.finalStock - bc.targetStock) + " above target.";
    } else if (bc.status === "unreachable") {
      var minTarget = Math.min(TARGET_MAX, Math.ceil(bc.closest.result.finalStock / STEP) * STEP);
      message += " From this fixed backdrop, the lowest reachable target grid point is about " + fmtInt(minTarget) +
        ". To go lower, raise post-labor economics on the Simulate forward board or relax the AI assumptions.";
    } else if (bc.status === "already-met") {
      message += " AI-enabled levers do the work in this model; no new policy adoption is required to clear this particular target.";
    }
    message += "</p>";

    ui.bcResult.innerHTML = '<span class="fs-bc-status ' + meta.cls + '">' + esc(meta.label) + "</span>" + cards + message;
    ui.applyBc.disabled = bc.status === "unreachable";
    ui.applyBc.title = bc.status === "unreachable"
      ? "Even 100% uniform policy adoption misses this target at the current post-labor baseline."
      : "";
    renderBackcastMath(bc);
  }

  /* ---------- render all ---------- */

  function renderAll() {
    var r = run(state.adoption);
    lastForward = r;
    syncSliders();
    renderPresetState();
    renderForward(r);
    renderBackcast();
    renderTabs();
  }

  /* ---------- events ---------- */

  function onTabKey(e) {
    var key = e.key;
    if (key !== "ArrowRight" && key !== "ArrowLeft" && key !== "Home" && key !== "End") return;
    e.preventDefault();
    var next = state.mode === "simulate" ? "backcast" : "simulate";
    if (key === "Home") next = "simulate";
    if (key === "End") next = "backcast";
    state.mode = next;
    renderTabs();
    updateURL();
    (next === "simulate" ? ui.tabSim : ui.tabBc).focus();
  }

  ui.tabSim.addEventListener("click", function () { state.mode = "simulate"; renderTabs(); updateURL(); });
  ui.tabBc.addEventListener("click", function () { state.mode = "backcast"; renderTabs(); updateURL(); });
  ui.tabSim.addEventListener("keydown", onTabKey);
  ui.tabBc.addEventListener("keydown", onTabKey);

  function applyScope(profile) {
    setScope(profile);
    state.target = DEFAULT_TARGET;
    setShareStatus("", "");
    if (ui.bcStatus) ui.bcStatus.textContent = "";
    buildPresets();
    renderScopeUi();
    renderAll();
    updateURL();
  }

  if (ui.scopeSelect) {
    ui.scopeSelect.addEventListener("change", function () {
      var picked = findProfile(ui.scopeSelect.value);
      applyScope(picked && picked.id ? picked : null);
    });
  }
  if (ui.scopeBrief) {
    ui.scopeBrief.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-scope-jump]") : null;
      if (!btn) return;
      var picked = findProfile(btn.getAttribute("data-scope-jump"));
      if (picked) applyScope(picked);
    });
  }

  if (ui.atlasMetric) {
    ui.atlasMetric.addEventListener("change", function () {
      renderAtlasLegend();
      renderAtlasMap();
    });
  }
  if (ui.atlasSort) {
    ui.atlasSort.addEventListener("change", renderAtlasTable);
  }
  if (ui.atlasMap) ui.atlasMap.addEventListener("click", onAtlasClick);
  if (ui.atlasBody) ui.atlasBody.addEventListener("click", onAtlasClick);
  if (ui.atlasInsights) ui.atlasInsights.addEventListener("click", onAtlasClick);
  if (ui.atlasCsv) {
    ui.atlasCsv.addEventListener("click", function () {
      try {
        var csv = buildAtlasCsv();
        downloadText("prison-break-state-opportunity-atlas.csv", csv, "text/csv;charset=utf-8");
        if (ui.atlasStatus) ui.atlasStatus.textContent = "Downloaded state opportunity atlas CSV - 51 rows, 29 columns.";
      } catch (err) {
        if (ui.atlasStatus) ui.atlasStatus.textContent = "Could not build the CSV in this browser: " + err.message;
      }
    });
  }

  ui.categories.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute("data-fs-lever")) return;
    var id = t.getAttribute("data-fs-lever");
    var lever = LEVER_BY_ID[id];
    if (!lever || lever.locked || lever.type === "guardrail") return;
    state.adoption = copyAdoption(state.adoption);
    state.adoption[id] = PB.clamp(Math.round(Number(t.value)), 0, 100);
    renderAll();
    updateURL();
  });

  ui.presetGrid.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-preset]") : null;
    if (!btn) return;
    var next = PB.presetAdoption(S, btn.getAttribute("data-preset"));
    if (!next) return;
    state.adoption = next;
    renderAll();
    updateURL();
  });

  ui.targetSlider.addEventListener("input", function () {
    state.target = snapTarget(ui.targetSlider.value);
    ui.bcStatus.textContent = "";
    renderBackcast();
    renderTabs();
    updateURL();
  });

  ui.applyBc.addEventListener("click", function () {
    var bc = runBackcast(state.target, state.adoption);
    if (bc.status === "unreachable") return;
    state.adoption = PB.normalizeAdoption(S, bc.adoption);
    state.mode = "simulate";
    var appliedMsg = bc.status === "already-met"
      ? "Applied the Backcast package: AI-enabled levers at 100%, post-labor at " + fmtInt(bc.fixedPostLabor) + "%; no new policy adoption was needed."
      : "Applied the Backcast package: " + bc.requiredAdoption + "% on all five policy levers, AI-enabled levers at 100%, post-labor at " + fmtInt(bc.fixedPostLabor) + "%.";
    ui.bcStatus.textContent = "Applied to the board.";
    renderAll();
    updateURL();
    setShareStatus(appliedMsg, "is-ok");
    if (ui.tabSim && ui.tabSim.focus) ui.tabSim.focus();
  });

  /* ---------- share, clipboard, memo ---------- */

  function setShareStatus(text, kind) {
    if (!ui.shareStatus) return;
    ui.shareStatus.textContent = text || "";
    ui.shareStatus.className = "fs-share-status" + (kind ? " " + kind : "");
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    document.body.appendChild(ta);
    var prevFocus = document.activeElement;
    ta.focus();
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e2) {} }
    return ok;
  }

  function copyLink() {
    var url = buildURL(true);
    function ok() { setShareStatus("Link copied. It restores this board, Backcast target, and view when opened.", "is-ok"); }
    function fallback() {
      if (legacyCopy(url)) ok();
      else setShareStatus("Copy failed automatically. Select and copy this URL: " + url, "is-warn");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok, fallback);
    } else {
      fallback();
    }
  }

  function memoData() {
    var r = run(state.adoption);
    var bc = runBackcast(state.target, state.adoption);
    var presetId = PB.matchesPreset(S, state.adoption);
    var presetName = "Custom mix";
    for (var i = 0; i < S.presets.length; i++) if (S.presets[i].id === presetId) presetName = S.presets[i].name;
    return {
      r: r,
      bc: bc,
      presetId: presetId,
      presetName: presetName,
      rows: pathRows(r),
      link: buildURL(true),
      scope: scope,
      generated: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC"
    };
  }

  function memoSources() {
    var seen = {};
    var list = [];
    if (!scope.national && JURIS.source) {
      var stateSrc = sourceById(JURIS.source);
      if (stateSrc) { seen[JURIS.source] = true; list.push(stateSrc); }
    }
    LEVERS.forEach(function (l) {
      if (!l.source || seen[l.source]) return;
      var s = sourceById(l.source);
      if (!s) return;
      seen[l.source] = true;
      list.push(s);
    });
    return list;
  }

  function memoStateLine(m) {
    if (m.scope.national) return "";
    var p = m.scope.profile;
    return p.name + " confined population: " + fmtInt(p.confined) + " (state prisons " + fmtInt(p.statePrisons) +
      ", local jails " + fmtInt(p.localJails) + ", federal prisons " + fmtInt(p.federalPrisons) + ", youth facilities " + fmtInt(p.youth) +
      ", involuntary commitment " + fmtInt(p.involuntaryCommitment) + ", Indian Country jails " + fmtInt(p.tribalJails) + "). " +
      "Probation: " + fmtInt(p.probation) + "; parole: " + fmtInt(p.parole) + " (PPI 2026 state appendix; data years vary by system).";
  }

  function memoStateScaling() {
    if (scope.national) return "";
    return "State board: starting confined population, calibrated admissions (" + fmtInt(C.inflow0) + " a year), half goal (" + fmtInt(C.targetStock) +
      "), and savings are scaled to " + scope.name + "'s confined count from PPI's 2026 state appendix. The 2.5-year average stay, 40% return rate, $61,000 system-average cost, and lever effects are national assumptions held constant; state-specific dynamics and costs are not modeled.";
  }

  function memoInputRows(m) {
    var rows = [];
    S.categories.forEach(function (cat) {
      var shortCat = cat.name.split(" - ")[0];
      cat.levers.forEach(function (l) {
        rows.push({
          category: shortCat,
          lever: l.name,
          kind: kindLabel(l),
          adoption: (m.r.adoption[l.id] || 0) + "%",
          effect: leverEffectText(l)
        });
      });
    });
    return rows;
  }

  function memoBackcastRows(m) {
    var bc = m.bc;
    var meta = backcastStatusMeta(bc);
    var rows = [
      ["Target population (year 10)", fmtInt(bc.targetStock)],
      ["Backcast status", meta.label],
      ["Uniform policy adoption", bc.status === "unreachable" ? "Not enough at 100%" : bc.requiredAdoption + "%"],
      ["Year-10 confined with package", fmtInt(bc.result.finalStock) + " (" + targetGapText(bc.result.finalStock - bc.targetStock) + ")"],
      ["AI-enabled levers only (year 10)", fmtInt(bc.aiOnly.result.finalStock) + (bc.aiOnly.solved ? " (clears target)" : " (" + fmtInt(bc.aiOnly.gap) + " over target)")],
      ["Post-labor economics held at", fmtInt(bc.fixedPostLabor) + "%"]
    ];
    if (bc.status === "unreachable") {
      rows.push(["Closest result at 100% policy", fmtInt(bc.result.finalStock) + " (" + fmtInt(bc.gap) + " short of target)"]);
    }
    return rows;
  }

  function buildMemoHtml(m) {
    var r = m.r, bc = m.bc;
    var isState = !m.scope.national;
    var scopeName = isState ? m.scope.name : "the United States";
    var statusLine = r.solved
      ? "Goal cleared in year " + r.solvedYear + " (" + fmtInt(r.finalStock) + " confined in year 10, " + fmtInt(-(r.finalStock - r.targetStock)) + " below the " + fmtInt(r.targetStock) + " target)."
      : "Goal not cleared in 10 years (" + fmtInt(r.finalStock) + " confined in year 10, " + fmtInt(r.finalStock - r.targetStock) + " above the " + fmtInt(r.targetStock) + " target).";
    var heading = isState
      ? "Can " + m.scope.name + " cut its confined population by half? " + m.presetName + " board, " + m.generated
      : "The 950K question: " + m.presetName + " board, " + m.generated;
    var stateHtml = isState
      ? "<h2>The state starting point</h2><p>" + esc(memoStateLine(m)) + "</p><p>" + esc(memoStateScaling()) + "</p>"
      : "";

    var inputRowsHtml = memoInputRows(m).map(function (row) {
      return "<tr><td>" + esc(row.category) + "</td><td>" + esc(row.lever) + "</td><td>" + esc(row.kind) +
        '</td><td class="num">' + esc(row.adoption) + "</td><td>" + esc(row.effect) + "</td></tr>";
    }).join("");

    var backcastRowsHtml = memoBackcastRows(m).map(function (pair) {
      return "<tr><th scope=\"row\">" + esc(pair[0]) + '</th><td class="num">' + esc(pair[1]) + "</td></tr>";
    }).join("");

    var pathHtml = m.rows.map(function (row) {
      return "<tr><td>" + row.year + "</td>" +
        '<td class="num">' + (row.admissions == null ? "&mdash;" : fmtInt(row.admissions)) + "</td>" +
        '<td class="num">' + (row.releases == null ? "&mdash;" : fmtInt(row.releases)) + "</td>" +
        '<td class="num">' + (row.returns == null ? "&mdash;" : fmtInt(row.returns)) + "</td>" +
        '<td class="num">' + (row.net == null ? "&mdash;" : fmtSigned(row.net)) + "</td>" +
        '<td class="num"><strong>' + fmtInt(row.confined) + "</strong></td></tr>";
    }).join("");

    var sourcesHtml = memoSources().map(function (s) {
      return '<li><a href="' + esc(s.url) + '">' + esc(s.org) + " \u2014 " + esc(s.title) + "</a> (" + esc(s.date) + ")</li>";
    }).join("");

    var css = [
      "*{box-sizing:border-box}",
      "body{margin:0;background:#eee9df;color:#172026;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.52}",
      ".memo{max-width:880px;margin:0 auto;background:#fffdf9;padding:44px 52px 36px}",
      ".memo-kicker{font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0c6e63;margin:0 0 8px}",
      "h1{font-size:31px;line-height:1.08;letter-spacing:-.02em;margin:0 0 10px}",
      "h2{font-size:19px;line-height:1.2;margin:30px 0 10px;padding-top:16px;border-top:2px solid #172026}",
      "h3{font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5f6d77;margin:18px 0 7px}",
      "p{margin:0 0 10px}.meta{font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#5f6d77;margin-bottom:16px;overflow-wrap:anywhere}",
      ".meta a{color:#0c6e63}",
      ".cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:14px 0 18px}",
      ".card{border:1px solid #d8d0bf;border-radius:10px;padding:10px 12px;background:#f7f3ea;min-width:0}",
      ".card span{display:block}.card .lbl{font-family:Arial,Helvetica,sans-serif;font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5f6d77}",
      ".card .val{font-size:22px;font-weight:700;line-height:1.15;margin-top:2px}.card .sub{font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#5f6d77;margin-top:2px;line-height:1.35}",
      ".verdict{border-left:4px solid #0c6e63;background:#e6f2ef;padding:10px 13px;margin:0 0 14px;font-size:14px}",
      ".verdict.miss{border-left-color:#a85a06;background:#fbefdc}",
      "table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:11.5px}",
      "th,td{text-align:left;padding:6px 7px;border-bottom:1px solid #e4ddce;vertical-align:top}",
      "thead th{font-size:9px;letter-spacing:.07em;text-transform:uppercase;color:#5f6d77;border-bottom:1px solid #b9b1a0}",
      "td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
      "tbody th{font-weight:600;width:48%}",
      ".note{font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.5;color:#5f6d77}",
      "code{font-family:Consolas,monospace;font-size:11.5px;background:#f2eee5;padding:1px 4px;border-radius:3px}",
      ".foot{margin-top:28px;padding-top:12px;border-top:1px solid #d8d0bf;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;color:#5f6d77}",
      "@media print{body{background:#fff}.memo{max-width:none;padding:0}h2{break-after:avoid}tr{break-inside:avoid}.cards{grid-template-columns:repeat(4,1fr)}}",
      "@media (max-width:640px){.memo{padding:26px 20px}.cards{grid-template-columns:1fr 1fr}.memo{font-size:14px}}"
    ].join("");

    return "<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
      "<title>Prison Break \u2014 Facility Simulation decision memo</title><style>" + css + "</style></head><body><article class=\"memo\">" +
      '<p class="memo-kicker">' + (isState ? "Prison Break \u00b7 State decision memo" : "Prison Break \u00b7 Decision memo") + "</p>" +
      "<h1>" + esc(heading) + "</h1>" +
      '<p class="meta">Generated ' + esc(m.generated) + ' from the Facility Simulation in Section 02. Shareable scenario: <a href="' + esc(m.link) + '">' + esc(m.link) + "</a></p>" +
      '<div class="verdict' + (r.solved ? "" : " miss") + '"><strong>' + esc(statusLine) + "</strong> " +
        (isState ? "In " + esc(scopeName) + ", " : "") + esc(m.presetName) + " frees " + fmtInt(r.freed) + " people by year 10 (" + r.pctFreed.toFixed(1) + "% of today's " + fmtInt(C.stock0) +
        " confined) with indicative gross savings of " + fmtMoneyB(r.savingsB) + " a year. This is scenario arithmetic from stated assumptions, not a forecast.</div>" +
      '<div class="cards">' +
        '<div class="card"><span class="lbl">Confined in year 10</span><span class="val">' + fmtInt(r.finalStock) + '</span><span class="sub">' + esc(r.finalStock - C.stock0 <= 0 ? fmtInt(C.stock0 - r.finalStock) + " fewer than today" : fmtInt(r.finalStock - C.stock0) + " more than today") + "</span></div>" +
        '<div class="card"><span class="lbl">People freed</span><span class="val">' + fmtInt(r.freed) + '</span><span class="sub">' + r.pctFreed.toFixed(1) + "% of " + fmtInt(C.stock0) + "</span></div>" +
        '<div class="card"><span class="lbl">Savings / yr</span><span class="val">' + fmtMoneyB(r.savingsB) + '</span><span class="sub">gross average, not net of program costs</span></div>' +
        '<div class="card"><span class="lbl">Year-10 flows</span><span class="val">' + fmtSigned(r.flows.net) + '</span><span class="sub">' + fmtInt(r.flows.inflow) + " in \u00b7 " + fmtInt(r.flows.releases) + " out \u00b7 " + fmtInt(r.flows.returns) + " returns</span></div>" +
      "</div>" + stateHtml +
      "<h2>What the board assumes</h2>" +
      "<p>Baseline: " + fmtInt(C.stock0) + (isState ? " people confined in PPI's 2026 state appendix;" : " people confined today;") + " " + fmtInt(C.inflow0) + " new admissions a year, calibrated so the all-off board holds flat; " +
        C.avgStay + "-year average stay; " + Math.round(C.recidivismRate * 100) + "% of releases return. " +
        (isState ? memoStateScaling() + " " : "") + "Slider values below are adoption percentages; at 100% each solution delivers its full stated effect.</p>" +
      '<table><thead><tr><th scope="col">Category</th><th scope="col">Solution</th><th scope="col">Kind</th><th scope="col" class="num">Adoption</th><th scope="col">Effect at 100%</th></tr></thead><tbody>' + inputRowsHtml + "</tbody></table>" +
      "<h2>Backcast: what it would take</h2>" +
      '<p class="note">' + esc(backcastPlainSummary(bc)) + ' <a href="' + esc(m.link.replace(/#systemsim$/, "#systemsim")) + '">Open this board</a>.</p>' +
      '<table><tbody>' + backcastRowsHtml + "</tbody></table>" +
      "<h2>Ten-year path</h2>" +
      '<table><thead><tr><th scope="col">Year</th><th scope="col" class="num">Admissions</th><th scope="col" class="num">Releases</th><th scope="col" class="num">Returns</th><th scope="col" class="num">Net</th><th scope="col" class="num">Confined</th></tr></thead><tbody>' + pathHtml + "</tbody></table>" +
      '<p class="note">Releases = prior-year confined \u00f7 ' + C.avgStay + " \u00d7 release multiplier (" + r.releaseMultiplier.toFixed(2) + "). Returns = releases \u00d7 effective recidivism (" +
        (r.effectiveRecidivism * 100).toFixed(1) + "%). Admissions = " + fmtInt(r.adjustedInflow) + " a year. Net = admissions + returns \u2212 releases. Figures are rounded for display.</p>" +
      "<h2>What this does not model</h2>" +
      "<p>" + esc(S.notModeled.replace(/^What this does not model:\s*/i, "")) + " Savings use the system average cost per person-year (about " + fmtInt(C.costPerBedYear) +
        "), not a marginal cost, and are not net of program costs. Savings arithmetic applies $0.6B per 10,000 people freed; cell shading is rounded to the nearest cell. Not legal advice.</p>" +
      "<h2>" + (isState ? "Sources behind the levers and state data" : "Sources behind the levers") + "</h2><ul>" + (sourcesHtml || "<li>Assumptions in assets/data.js.</li>") + "</ul>" +
      '<p class="foot">Prison Break \u00b7 Facility Simulation decision memo \u00b7 Data current as of ' + esc(D.meta.updated) + '. Deterministic scenario arithmetic, not a forecast. Generated locally in the browser; no data left this device.</p>' +
      "</article></body></html>";
  }

  function buildMemoMarkdown(m) {
    var r = m.r, bc = m.bc;
    var isState = !m.scope.national;
    var scopeLabel = isState ? m.scope.name : "United States";
    var L = [];
    L.push(isState ? "# " + m.scope.name + " Facility Simulation decision memo" : "# Prison Break \u2014 Facility Simulation decision memo");
    L.push("");
    L.push("**Jurisdiction:** " + scopeLabel + "  ");
    L.push("**Scenario:** " + m.presetName + " board  ");
    L.push("**Generated:** " + m.generated + "  ");
    L.push("**Shareable link:** " + m.link);
    L.push("");
    L.push("> Scenario arithmetic from stated assumptions, not a forecast. Not legal advice.");
    L.push("");
    L.push("## Bottom line");
    L.push("");
    if (r.solved) {
      L.push("- **Goal cleared in year " + r.solvedYear + ".** Year-10 confined population: **" + fmtInt(r.finalStock) + "** (" + fmtInt(r.targetStock - r.finalStock) + " below the " + fmtInt(r.targetStock) + " target).");
    } else {
      L.push("- **Goal not cleared in 10 years.** Year-10 confined population: **" + fmtInt(r.finalStock) + "** (" + fmtInt(r.finalStock - r.targetStock) + " above the " + fmtInt(r.targetStock) + " target).");
    }
    L.push("- **People freed vs. today:** " + fmtInt(r.freed) + " (" + r.pctFreed.toFixed(1) + "% of " + fmtInt(C.stock0) + " confined).");
    L.push("- **Indicative savings:** " + fmtMoneyB(r.savingsB) + " per year, gross average before program costs.");
    L.push("- **Year-10 flows:** " + fmtInt(r.flows.inflow) + " admissions, " + fmtInt(r.flows.releases) + " releases, " + fmtInt(r.flows.returns) + " returns; net " + fmtSigned(r.flows.net) + ".");
    L.push("");
    if (isState) {
      L.push("## The state starting point");
      L.push("");
      L.push(memoStateLine(m));
      L.push("");
      L.push(memoStateScaling());
      L.push("");
    }
    L.push("## Board inputs");
    L.push("");
    L.push("| Category | Solution | Kind | Adoption | Effect at 100% |");
    L.push("|---|---|---|---:|---|");
    memoInputRows(m).forEach(function (row) {
      L.push("| " + mdEsc(row.category) + " | " + mdEsc(row.lever) + " | " + mdEsc(row.kind) + " | " + mdEsc(row.adoption) + " | " + mdEsc(row.effect) + " |");
    });
    L.push("");
    L.push("Baseline: " + fmtInt(C.stock0) + (isState ? " people confined (PPI 2026 state appendix); " : " confined today; ") + fmtInt(C.inflow0) + " admissions a year (calibrated so all-off holds flat); " +
      C.avgStay + "-year average stay; " + Math.round(C.recidivismRate * 100) + "% of releases return.");
    L.push("");
    L.push("## Backcast: what it would take");
    L.push("");
    L.push(backcastPlainSummary(bc));
    L.push("");
    L.push("| Backcast measure | Value |");
    L.push("|---|---:|");
    memoBackcastRows(m).forEach(function (pair) { L.push("| " + mdEsc(pair[0]) + " | " + mdEsc(pair[1]) + " |"); });
    L.push("");
    L.push("## Ten-year path");
    L.push("");
    L.push("| Year | Admissions | Releases | Returns | Net | Confined |");
    L.push("|---:|---:|---:|---:|---:|---:|");
    m.rows.forEach(function (row) {
      L.push("| " + row.year + " | " + (row.admissions == null ? "-" : fmtInt(row.admissions)) + " | " +
        (row.releases == null ? "-" : fmtInt(row.releases)) + " | " +
        (row.returns == null ? "-" : fmtInt(row.returns)) + " | " +
        (row.net == null ? "-" : fmtSigned(row.net)) + " | " + fmtInt(row.confined) + " |");
    });
    L.push("");
    L.push("Releases = prior-year confined / " + C.avgStay + " x release multiplier (" + r.releaseMultiplier.toFixed(2) + "). Returns = releases x effective recidivism (" +
      (r.effectiveRecidivism * 100).toFixed(1) + "%). Admissions = " + fmtInt(r.adjustedInflow) + " a year. Net = admissions + returns - releases. Rounded for display.");
    L.push("");
    L.push("## What this does not model");
    L.push("");
    L.push(S.notModeled.replace(/^What this does not model:\s*/i, ""));
    L.push("");
    L.push("Savings use the system average cost per person-year (about " + fmtInt(C.costPerBedYear) + "), not a marginal cost, and are not net of program costs. Savings arithmetic applies $0.6B per 10,000 people freed. Not legal advice.");
    L.push("");
    L.push(isState ? "## Sources behind the levers and state data" : "## Sources behind the levers");
    L.push("");
    memoSources().forEach(function (s) { L.push("- " + s.org + ", *" + s.title + "* (" + s.date + "). " + s.url); });
    L.push("");
    L.push("---");
    L.push("Prison Break - Facility Simulation decision memo. Data current as of " + D.meta.updated + ". Generated locally in the browser.");
    L.push("");
    return L.join("\n");
  }

  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  ui.copyLink.addEventListener("click", copyLink);
  ui.downloadMemo.addEventListener("click", function () {
    try {
      var m = memoData();
      downloadText("prison-break-decision-memo.html", buildMemoHtml(m), "text/html;charset=utf-8");
      setShareStatus("Decision memo downloaded as HTML (print-ready).", "is-ok");
    } catch (e) {
      setShareStatus("Could not build the memo in this browser: " + e.message, "is-warn");
    }
  });
  ui.downloadMemoMd.addEventListener("click", function () {
    try {
      var m = memoData();
      downloadText("prison-break-decision-memo.md", buildMemoMarkdown(m), "text/markdown;charset=utf-8");
      setShareStatus("Decision memo downloaded as Markdown.", "is-ok");
    } catch (e) {
      setShareStatus("Could not build the memo in this browser: " + e.message, "is-warn");
    }
  });

  /* ---------- initial render ---------- */

  if (ui.targetSlider) {
    ui.targetSlider.min = String(TARGET_MIN);
    ui.targetSlider.max = String(TARGET_MAX);
    ui.targetSlider.step = String(STEP);
    ui.targetSlider.value = String(state.target);
  }
  renderScopeUi();
  renderAll();
}

/*
 * Prison Break - pure model math.
 *
 * Loaded before site-main.js in the browser (exposes window.PB_MODEL) and imported
 * by Node tests through module.exports. No DOM, no network, no dependencies.
 *
 * Every function here is deterministic scenario arithmetic. It is not a
 * forecast, and none of it is legal advice.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PB_MODEL = api;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this), function () {
  "use strict";

  function clamp(value, lo, hi) {
    return Math.max(lo, Math.min(hi, value));
  }

  function toNumber(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : fallback;
  }

  /* ============================================================
   * Facility Simulation - 10-year stock-flow with 0-100% adoption
   * ============================================================ */

  function flattenLevers(systemSim) {
    var out = [];
    var categories = (systemSim && systemSim.categories) || [];
    for (var c = 0; c < categories.length; c++) {
      var cat = categories[c];
      var levers = cat.levers || [];
      for (var i = 0; i < levers.length; i++) {
        var copy = {};
        var src = levers[i];
        for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) copy[k] = src[k];
        copy.categoryId = cat.id;
        copy.categoryName = cat.name;
        copy.categoryColor = cat.color;
        out.push(copy);
      }
    }
    return out;
  }

  function normalizeAdoption(systemSim, adoption) {
    var out = {};
    var levers = flattenLevers(systemSim);
    var raw = adoption || {};
    for (var i = 0; i < levers.length; i++) {
      var l = levers[i];
      if (l.locked || l.type === "guardrail") {
        out[l.id] = 0;
      } else {
        out[l.id] = clamp(Math.round(toNumber(raw[l.id], 0)), 0, 100);
      }
    }
    return out;
  }

  function maxAdoption(systemSim) {
    var out = {};
    var levers = flattenLevers(systemSim);
    for (var i = 0; i < levers.length; i++) {
      var l = levers[i];
      out[l.id] = l.locked || l.type === "guardrail" ? 0 : 100;
    }
    return out;
  }

  function facilityConstants(systemSim) {
    return (systemSim && systemSim.constants) || systemSim || {};
  }

  /*
   * runFacility(systemSim, adoption[, options])
   *
   * adoption: { leverId: 0..100 } where 100 = full adoption of that lever.
   * Lever effects are the full-adoption percentage effects; a lever at
   * adoption a contributes (a / 100) * effect.
   *
   * Inflow levers cut annual admissions, capped at 100% combined.
   * Baseline levers cut the remaining inflow multiplicatively.
   * Outflow levers raise the annual release rate (effect 12 => x1.12 at full).
   * Recidivism levers lower the share of releases who return, capped at 100%.
   *
   * Each year y -> y+1:
   *   releases = stock / avgStay * releaseMultiplier
   *   returns  = releases * effectiveRecidivism
   *   next     = max(0, stock + adjustedInflow + returns - releases)
   */
  function runFacility(systemSim, adoption, options) {
    var C = facilityConstants(systemSim);
    var levers = flattenLevers(systemSim);
    var clean = normalizeAdoption(systemSim, adoption);
    var opts = options || {};
    var target = opts.targetStock != null ? Number(opts.targetStock) : Number(C.targetStock);
    var years = toNumber(C.years, 10);

    var inflowReduction = 0;
    var outflowAdd = 0;
    var recidivismReduction = 0;
    var baselineCut = 0;

    for (var i = 0; i < levers.length; i++) {
      var l = levers[i];
      if (l.locked || l.type === "guardrail") continue;
      var amount = (clean[l.id] / 100) * toNumber(l.effect, 0);
      if (l.type === "inflow") inflowReduction += amount;
      else if (l.type === "outflow") outflowAdd += amount;
      else if (l.type === "recidivism") recidivismReduction += amount;
      else if (l.type === "baseline") baselineCut += amount;
    }

    inflowReduction = clamp(inflowReduction, 0, 100);
    recidivismReduction = clamp(recidivismReduction, 0, 100);
    baselineCut = clamp(baselineCut, 0, 100);
    outflowAdd = clamp(outflowAdd, 0, 100);

    var releaseMultiplier = 1 + outflowAdd / 100;
    var adjustedInflow = C.inflow0 * (1 - inflowReduction / 100) * (1 - baselineCut / 100);
    var effectiveRecidivism = C.recidivismRate * (1 - recidivismReduction / 100);

    var stock = C.stock0;
    var timeline = [];
    var solvedYear = null;
    var flows = { inflow: adjustedInflow, releases: 0, returns: 0, net: 0 };

    for (var y = 0; y <= years; y++) {
      timeline.push({ year: y, stock: stock, confined: Math.round(stock) });
      if (solvedYear === null && Math.round(stock) <= target) solvedYear = y;
      if (y === years) break;

      var releases = (stock / C.avgStay) * releaseMultiplier;
      var returns = releases * effectiveRecidivism;
      var next = Math.max(0, stock + adjustedInflow + returns - releases);
      flows = {
        inflow: adjustedInflow,
        releases: releases,
        returns: returns,
        net: next - stock
      };
      stock = next;
    }

    var finalStock = Math.round(stock);
    var freed = Math.max(0, C.stock0 - finalStock);
    var pctFreed = C.stock0 > 0 ? (freed / C.stock0) * 100 : 0;
    var costPer10k = C.costPerTenThousandBillions != null ? C.costPerTenThousandBillions : 0.6;
    var savingsB = (freed / 10000) * costPer10k;
    var solved = finalStock <= target;

    return {
      adoption: clean,
      targetStock: target,
      years: years,
      inflowReduction: inflowReduction,
      outflowAdd: outflowAdd,
      releaseMultiplier: releaseMultiplier,
      recidivismReduction: recidivismReduction,
      baselineCut: baselineCut,
      adjustedInflow: adjustedInflow,
      effectiveRecidivism: effectiveRecidivism,
      timeline: timeline,
      rawFinalStock: stock,
      finalStock: finalStock,
      freed: freed,
      pctFreed: pctFreed,
      savingsB: savingsB,
      solved: solved,
      solvedYear: solved ? solvedYear : null,
      flows: flows
    };
  }

  function presetAdoption(systemSim, presetId) {
    var presets = (systemSim && systemSim.presets) || [];
    for (var i = 0; i < presets.length; i++) {
      if (presets[i].id !== presetId) continue;
      if (presets[i].adoption) return normalizeAdoption(systemSim, presets[i].adoption);
      if (presetId === "max") return maxAdoption(systemSim);
      // A preset without an explicit map is all-off.
      return normalizeAdoption(systemSim, {});
    }
    return null;
  }

  function matchesPreset(systemSim, adoption) {
    var presets = (systemSim && systemSim.presets) || [];
    var clean = normalizeAdoption(systemSim, adoption);
    for (var i = 0; i < presets.length; i++) {
      var p = presets[i];
      var values = p.adoption ? normalizeAdoption(systemSim, p.adoption)
        : (p.id === "max" ? maxAdoption(systemSim) : normalizeAdoption(systemSim, {}));
      var same = true;
      var levers = flattenLevers(systemSim);
      for (var j = 0; j < levers.length; j++) {
        var id = levers[j].id;
        if (Math.abs(clean[id] - values[id]) > 1e-9) { same = false; break; }
      }
      if (same) return p.id;
    }
    return null;
  }

  /*
   * backcast(systemSim, target, currentAdoption)
   *
   * "What would it take?" Holds AI-enabled levers at 100% adoption and every
   * other non-policy lever where it currently sits on the board (including
   * post-labor economics and the refused guardrail), then searches for the
   * smallest uniform adoption p (0..100%) of the policy levers that gets the
   * year-10 confined population to target or below.
   *
   * Status is one of:
   *   "already-met"  AI-enabled levers alone already reach the target
   *   "reachable"    some uniform policy adoption p in 1..100 reaches it
   *   "unreachable"  even 100% policy adoption misses; `closest` is the result
   */
  function backcast(systemSim, target, currentAdoption) {
    var C = facilityConstants(systemSim);
    var bc = (systemSim && systemSim.backcast) || {};
    var policyIds = bc.policyLevers || ["bail", "diversion", "sentencing", "reentry", "defense"];
    var aiIds = bc.aiLevers || ["records", "tutoring"];
    var levers = flattenLevers(systemSim);
    var current = normalizeAdoption(systemSim, currentAdoption || {});

    var step = toNumber(bc.targetStep, 10000);
    var minTarget = toNumber(bc.targetMin, 700000);
    var maxTarget = toNumber(bc.targetMax, C.stock0);
    var rawTarget = toNumber(target, C.targetStock);
    var targetStock = clamp(Math.round(rawTarget / step) * step, minTarget, maxTarget);

    // Fixed backdrop: AI-enabled levers at full adoption, everything that is
    // neither policy nor AI held at its current board value, guardrails refused.
    var base = {};
    for (var i = 0; i < levers.length; i++) {
      var l = levers[i];
      if (l.locked || l.type === "guardrail") base[l.id] = 0;
      else if (aiIds.indexOf(l.id) !== -1) base[l.id] = 100;
      else if (policyIds.indexOf(l.id) !== -1) base[l.id] = 0;
      else base[l.id] = current[l.id];
    }

    function withPolicy(p) {
      var a = {};
      for (var k in base) if (Object.prototype.hasOwnProperty.call(base, k)) a[k] = base[k];
      for (var j = 0; j < policyIds.length; j++) a[policyIds[j]] = p;
      return a;
    }

    function evaluate(p) {
      var a = withPolicy(p);
      var r = runFacility(systemSim, a, { targetStock: targetStock });
      return {
        adoption: a,
        result: r,
        gap: r.finalStock - targetStock,
        solved: r.finalStock <= targetStock
      };
    }

    var aiOnly = evaluate(0);
    aiOnly.fixedPolicyShare = 0;

    var fixedPostLabor = 0;
    for (var f = 0; f < levers.length; f++) {
      if (levers[f].type === "baseline" && !levers[f].locked) fixedPostLabor = current[levers[f].id] || 0;
    }

    if (aiOnly.solved) {
      return {
        status: "already-met",
        targetStock: targetStock,
        requiredAdoption: 0,
        result: aiOnly.result,
        adoption: aiOnly.adoption,
        gap: aiOnly.gap,
        aiOnly: aiOnly,
        closest: aiOnly,
        policyLevers: policyIds.slice(),
        aiLevers: aiIds.slice(),
        fixedPostLabor: fixedPostLabor
      };
    }

    var full = evaluate(100);
    if (!full.solved) {
      return {
        status: "unreachable",
        targetStock: targetStock,
        requiredAdoption: null,
        result: full.result,
        adoption: full.adoption,
        gap: full.gap,
        aiOnly: aiOnly,
        closest: full,
        policyLevers: policyIds.slice(),
        aiLevers: aiIds.slice(),
        fixedPostLabor: fixedPostLabor
      };
    }

    var lo = 0;
    var hi = 100;
    while (lo < hi) {
      var mid = Math.floor((lo + hi) / 2);
      var probe = evaluate(mid);
      if (probe.solved) hi = mid;
      else lo = mid + 1;
    }
    var chosen = evaluate(lo);
    return {
      status: lo === 0 ? "already-met" : "reachable",
      targetStock: targetStock,
      requiredAdoption: lo,
      result: chosen.result,
      adoption: chosen.adoption,
      gap: chosen.gap,
      aiOnly: aiOnly,
      closest: chosen,
      policyLevers: policyIds.slice(),
      aiLevers: aiIds.slice(),
      fixedPostLabor: fixedPostLabor
    };
  }

  /*
   * jurisdictionBoard(systemSim, profile)
   *
   * Returns the constants + Backcast range for the national board (profile
   * null) or a state/D.C. profile from PB_DATA.systemSim.jurisdictions.
   *
   * State boards keep every national behavioural assumption (2.5-year stay,
   * 40% return rate, $61k cost, lever effects) and scale only the starting
   * confined count, the calibrated admission flow, and the target:
   *   stock0      = profile.confined
   *   inflow0     = national inflow0 * (profile.confined / national stock0)
   *   targetStock = half of stock0, rounded to the state grid step
   * Grid step is 1,000 (>= 10,000 confined), 100 (>= 2,000), or 10 below that.
   * The target floor is 25% of baseline (rounded to the grid); the ceiling
   * is baseline rounded up to the next grid point so "do nothing" is always
   * selectable and reads as already-met.
   */
  function jurisdictionBoard(systemSim, profile) {
    var base = facilityConstants(systemSim);
    var baseBc = (systemSim && systemSim.backcast) || {};
    var out = {};
    var k;
    for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    var bc = {};
    for (k in baseBc) if (Object.prototype.hasOwnProperty.call(baseBc, k)) bc[k] = baseBc[k];

    if (!profile) {
      var natMax = toNumber(bc.targetMax, Number(out.stock0));
      return {
        national: true,
        constants: out,
        backcast: bc,
        targetStock: Number(out.targetStock),
        step: toNumber(bc.targetStep, 10000),
        targetMin: toNumber(bc.targetMin, 700000),
        targetMax: natMax
      };
    }

    var stock0 = Math.max(1, Math.round(toNumber(profile.confined, 0)));
    var step = stock0 >= 10000 ? 1000 : (stock0 >= 2000 ? 100 : 10);
    var maxTarget = Math.ceil(stock0 / step) * step;
    var minTarget = Math.max(step, Math.min(maxTarget, Math.round((stock0 * 0.25) / step) * step));
    var goal = clamp(Math.round((stock0 / 2) / step) * step, step, maxTarget);
    if (goal < minTarget) goal = minTarget;

    out.stock0 = stock0;
    out.inflow0 = toNumber(base.inflow0, 0) * (stock0 / toNumber(base.stock0, 1));
    out.targetStock = goal;
    bc.targetMin = minTarget;
    bc.targetMax = maxTarget;
    bc.targetStep = step;
    bc.defaultTarget = goal;

    // For states just above a grid threshold (for example 10k-17k confined
    // with a 1,000 grid), rounding half to the nearest grid point can land
    // below what full policy adoption can reach from an all-off board.
    // Nudge the half-way goal up one grid step until it is reachable on reset.
    var probeCfg = { constants: out, backcast: bc, categories: systemSim.categories, presets: systemSim.presets };
    while (goal < maxTarget && backcast(probeCfg, goal, {}).status === "unreachable") {
      goal += step;
      if (goal > maxTarget) goal = maxTarget;
    }
    out.targetStock = goal;
    bc.defaultTarget = goal;

    return {
      national: false,
      constants: out,
      backcast: bc,
      targetStock: goal,
      step: step,
      targetMin: minTarget,
      targetMax: maxTarget
    };
  }

  /* ============================================================
   * State opportunity atlas (dashboard Section 02)
   * ============================================================ */

  /*
   * Computes the decision metrics for one jurisdiction: the scaled board,
   * the half goal, what the Transform and Max presets do, what Backcast
   * requires at the half goal, and the composite correctional-control
   * footprint (confined + probation + parole).
   */
  function stateMetrics(systemSim, profile) {
    var board = jurisdictionBoard(systemSim, profile);
    var cfg = {
      constants: board.constants,
      backcast: board.backcast,
      categories: systemSim.categories,
      presets: systemSim.presets
    };
    var transform = runFacility(cfg, presetAdoption(systemSim, "transform"));
    var max = runFacility(cfg, presetAdoption(systemSim, "max"));
    var bc = backcast(cfg, board.targetStock, {});
    var confined = toNumber(profile.confined, 0);
    var probation = toNumber(profile.probation, 0);
    var parole = toNumber(profile.parole, 0);
    var underControl = confined + probation + parole;
    var freedAtGoal = confined - board.targetStock;

    return {
      id: profile.id,
      name: profile.name,
      profile: profile,
      board: board,
      confined: confined,
      probation: probation,
      parole: parole,
      population: toNumber(profile.population, 0),
      underControl: underControl,
      halfGoal: board.targetStock,
      freedAtGoal: freedAtGoal,
      savingsAtGoal: (freedAtGoal / 10000) * toNumber(board.constants.costPerTenThousandBillions, 0.6),
      transformFinal: transform.finalStock,
      transformGap: transform.finalStock - board.targetStock,
      transformSolved: transform.solved,
      maxFinal: max.finalStock,
      maxSolvedYear: max.solvedYear,
      backcastStatus: bc.status,
      backcastAdoption: bc.requiredAdoption,
      backcastFinal: bc.result.finalStock,
      aiOnlyFinal: bc.aiOnly.result.finalStock
    };
  }

  /*
   * Returns all jurisdiction rows with shares and rates attached, plus the
   * composite national totals used by the atlas summary. The rows are the
   * 51 state/D.C. rows; nationalConfinedTotal is PPI's national total row,
   * which is slightly larger than the sum of the state rows.
   */
  function stateAtlas(systemSim) {
    var J = (systemSim && systemSim.jurisdictions) || {};
    var list = J.list || [];
    var rows = [];
    var i;
    for (i = 0; i < list.length; i++) rows.push(stateMetrics(systemSim, list[i]));

    var stateConfinedSum = 0;
    var nationalControlTotal = 0;
    var nationalPopulation = 0;
    var nationalFreedAtGoal = 0;
    var nationalSavingsAtGoal = 0;
    for (i = 0; i < rows.length; i++) {
      stateConfinedSum += rows[i].confined;
      nationalControlTotal += rows[i].underControl;
      nationalPopulation += rows[i].population;
      nationalFreedAtGoal += rows[i].freedAtGoal;
      nationalSavingsAtGoal += rows[i].savingsAtGoal;
    }
    var nationalConfinedTotal = toNumber(J.nationalConfinedTotal, stateConfinedSum);

    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      r.share = nationalConfinedTotal > 0 ? (r.confined / nationalConfinedTotal) * 100 : 0;
      r.controlShare = nationalControlTotal > 0 ? (r.underControl / nationalControlTotal) * 100 : 0;
      r.confinedRate = r.population > 0 ? (r.confined / r.population) * 100000 : 0;
      r.controlRate = r.population > 0 ? (r.underControl / r.population) * 100000 : 0;
    }

    return {
      rows: rows,
      stateConfinedSum: stateConfinedSum,
      nationalConfinedTotal: nationalConfinedTotal,
      nationalControlTotal: nationalControlTotal,
      nationalPopulation: nationalPopulation,
      nationalFreedAtGoal: nationalFreedAtGoal,
      nationalSavingsAtGoal: nationalSavingsAtGoal
    };
  }

  /* ============================================================
   * Steady-state impact model (dashboard Section 13)
   * ============================================================ */

  /*
   * config: { model: PB_DATA.model, levers: PB_DATA.levers }
   * inputs: { policy: 0..40, levers: { id: {reach,effect} | {reduction} } }
   */
  function staticImpact(config, inputs) {
    var M = config.model;
    var leverDefs = config.levers;
    var inp = inputs || {};
    var policy = toNumber(inp.policy, 0);
    var leverState = inp.levers || {};
    var costPerBed = M.correctionsSpend / M.baselineConfined;

    var result = {
      totalConfined: 0,
      policyBeds: 0,
      aiDirectBeds: 0,
      totalReduction: 0,
      remaining: 0,
      aiShare: 0,
      savingsTotal: 0,
      savingsAI: 0,
      costPerBed: costPerBed,
      levers: []
    };

    result.policyBeds = M.baselineConfined * (policy / 100);

    for (var i = 0; i < leverDefs.length; i++) {
      var l = leverDefs[i];
      var s = leverState[l.id] || {};
      var beds = 0;
      var avoidedReturns = 0;
      if (l.kind === "prison") {
        var reach = s.reach != null ? s.reach : l.central.reach;
        var effect = s.effect != null ? s.effect : l.central.effect;
        avoidedReturns = M.prisonAdmissions * (reach / 100) * (effect / 100);
        beds = avoidedReturns * M.avgStayYears;
      } else {
        var reduction = s.reduction != null ? s.reduction : l.central.reduction;
        beds = M.pretrialDetained * (reduction / 100);
      }
      result.levers.push({ lever: l, state: s, avoidedReturns: avoidedReturns, beds: beds });
      result.aiDirectBeds += beds;
    }

    result.totalReduction = result.policyBeds + result.aiDirectBeds;
    result.remaining = M.baselineConfined - result.totalReduction;
    result.aiShare = result.totalReduction > 0 ? result.aiDirectBeds / result.totalReduction : 0;
    result.savingsTotal = result.totalReduction * costPerBed;
    result.savingsAI = result.aiDirectBeds * costPerBed;
    return result;
  }

  /* ============================================================
   * 20-year future dynamics (dashboard Section 18)
   * ============================================================ */

  function zeroLevers(leverDefs) {
    var o = {};
    for (var i = 0; i < leverDefs.length; i++) {
      var l = leverDefs[i];
      if (l.kind === "prison") o[l.id] = { reach: 0, effect: 0 };
      else o[l.id] = { reduction: 0 };
    }
    return o;
  }

  function leversForMode(leverDefs, mode) {
    var o = {};
    for (var i = 0; i < leverDefs.length; i++) {
      var l = leverDefs[i];
      if (l.kind === "prison") o[l.id] = { reach: l[mode].reach, effect: l[mode].effect };
      else o[l.id] = { reduction: l[mode].reduction };
    }
    return o;
  }

  /*
   * config: { dynamics: PB_DATA.dynamics, levers: PB_DATA.levers }
   * inputs: { macro: {aiAcceleration, postLaborAdoption, scientificProgress,
   *                   surveillanceExpansion}, policy: 0..40, levers: {...} }
   *
   * Year 0 = today (prison + jail stock). One annual step per year for simYears.
   */
  function simulateDynamics(config, inputs) {
    var Dy = config.dynamics;
    var leverDefs = config.levers;
    var inp = inputs || {};
    var macro = inp.macro || {};
    var policy = toNumber(inp.policy, 0);
    var levers = inp.levers || {};

    var years = Dy.simYears;
    var T = Dy.T;
    var A = Dy.A;
    var newShare = Dy.newShare;
    var baseRR = Dy.baseReturnRate;
    var S0 = Dy.prisonStock0;
    var J0 = Dy.jailStock0;
    var aiAccel = toNumber(macro.aiAcceleration, 0);
    var postLabor = toNumber(macro.postLaborAdoption, 0);
    var scientific = toNumber(macro.scientificProgress, 0);
    var surveillance = toNumber(macro.surveillanceExpansion, 0);
    var pretrialRed = levers.pretrial && levers.pretrial.reduction != null ? levers.pretrial.reduction : 0;

    var rows = [{ year: 0, prison: S0, jail: J0, total: S0 + J0 }];
    var S = S0;
    var prevExits = S0 / T;
    var jail = J0 * (1 - pretrialRed / 100);

    for (var y = 0; y < years; y++) {
      var ramp = years > 1 ? y / (years - 1) : 0;
      var aiScale = 1 + aiAccel * ramp * (Dy.aiMaxMultiplier - 1);
      if (aiScale < 1) aiScale = 1;
      if (aiScale > Dy.aiMaxMultiplier) aiScale = Dy.aiMaxMultiplier;

      var aiAvoided = 0;
      for (var i = 0; i < leverDefs.length; i++) {
        var l = leverDefs[i];
        if (l.kind !== "prison") continue;
        var s = levers[l.id] || {};
        var reach = (s.reach == null ? l.central.reach : s.reach) * aiScale;
        var effect = (s.effect == null ? l.central.effect : s.effect) * aiScale;
        if (reach < l.bounds.reach[0]) reach = l.bounds.reach[0];
        if (reach > l.bounds.reach[1]) reach = l.bounds.reach[1];
        if (effect < l.bounds.effect[0]) effect = l.bounds.effect[0];
        if (effect > l.bounds.effect[1]) effect = l.bounds.effect[1];
        aiAvoided += A * (reach / 100) * (effect / 100);
      }

      var postCut = postLabor * ramp * Dy.postLaborMaxNewCommitmentCut;
      var sciCut = scientific * ramp * Dy.scientificMaxReturnRateCut;
      var surveilAdd = surveillance * ramp * Dy.surveillanceMaxReturnRateAdd;
      var effRR = baseRR * (1 - sciCut) * (1 + surveilAdd);

      var newCommit = A * newShare * (1 - policy / 100) * (1 - postCut);
      var baselineReturns = prevExits * effRR;
      var actualReturns = Math.max(0, baselineReturns - aiAvoided);
      var exits = S / T;
      var nextS = Math.max(0, S + newCommit + actualReturns - exits);

      rows.push({ year: y + 1, prison: nextS, jail: jail, total: nextS + jail });
      S = nextS;
      prevExits = exits;
    }
    return rows;
  }

  var FORCE_DEFS = [
    { id: "postlabor", label: "Post-labor economics (money abundance)", detail: "at 90% adoption", macro: { postLaborAdoption: 0.9 }, policy: 0, use: "zero" },
    { id: "policy", label: "Policy reform (sentencing, bail, parole)", detail: "at 30% reform", macro: {}, policy: 30, use: "zero" },
    { id: "ai", label: "AI acceleration", detail: "at 80% acceleration on central AI levers", macro: { aiAcceleration: 0.8 }, policy: 0, use: "central" },
    { id: "science", label: "Scientific progress (health treatment)", detail: "at 50% progress", macro: { scientificProgress: 0.5 }, policy: 0, use: "zero" },
    { id: "surveillance", label: "Surveillance expansion (hardens system)", detail: "at 80% expansion", macro: { surveillanceExpansion: 0.8 }, policy: 0, use: "zero" }
  ];

  function forceImpactDynamics(config, zero) {
    var years = config.dynamics.simYears;
    var leverDefs = config.levers;
    var zeroState = zero || zeroLevers(leverDefs);
    var baseEnd = simulateDynamics(config, { macro: {}, policy: 0, levers: zeroState })[years].total;
    var items = [];

    for (var i = 0; i < FORCE_DEFS.length; i++) {
      var d = FORCE_DEFS[i];
      var macro = {
        aiAcceleration: d.macro.aiAcceleration || 0,
        postLaborAdoption: d.macro.postLaborAdoption || 0,
        scientificProgress: d.macro.scientificProgress || 0,
        surveillanceExpansion: d.macro.surveillanceExpansion || 0
      };
      var levers = d.use === "central" ? leversForMode(leverDefs, "central") : zeroState;
      var rows = simulateDynamics(config, { macro: macro, policy: d.policy, levers: levers });
      var end = rows[rows.length - 1].total;
      items.push({ id: d.id, label: d.label, detail: d.detail, effect: baseEnd - end, end: end });
    }
    items.sort(function (x, y) { return Math.abs(y.effect) - Math.abs(x.effect); });
    return { items: items, baseEnd: baseEnd };
  }

  /* ============================================================
   * Global prison-system comparisons (Section 06 / World Prison Brief table)
   *
   * Input rows come from PB_DATA.global: one row per prison system with
   * id, name, region, pop (prison population), rate (per 100,000 national
   * residents), and pretrial / occupancy / female percentages (null when
   * the Brief does not list a value). Everything below is descriptive
   * arithmetic over those rows - no forecasts, no imputation.
   * ============================================================ */

  var GLOBAL_KEYS = ["pop", "rate", "pretrial", "occupancy", "female"];

  function globalValue(row, key) {
    var v = row ? row[key] : null;
    if (v === null || v === undefined || v === "") return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  function globalMedian(values) {
    var a = [];
    for (var i = 0; i < values.length; i++) {
      var v = globalValue({ v: values[i] }, "v");
      if (v !== null) a.push(v);
    }
    if (!a.length) return null;
    a.sort(function (x, y) { return x - y; });
    var mid = Math.floor(a.length / 2);
    return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
  }

  /* Competition ranking: 1 + the number of rows with a strictly higher value. */
  function globalRank(rows, id, key) {
    var list = rows || [];
    var target = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { target = list[i]; break; }
    if (!target) return null;
    var tv = globalValue(target, key);
    var of = 0, above = 0;
    for (i = 0; i < list.length; i++) {
      var v = globalValue(list[i], key);
      if (v === null) continue;
      of++;
      if (tv !== null && v > tv) above++;
    }
    return { id: id, key: key, rank: tv === null ? null : above + 1, of: of };
  }

  function globalRanks(rows, id) {
    var out = { id: id, of: (rows || []).length };
    for (var i = 0; i < GLOBAL_KEYS.length; i++) {
      var k = GLOBAL_KEYS[i];
      var r = globalRank(rows, id, k);
      out[k] = r ? r.rank : null;
      out["of_" + k] = r ? r.of : 0;
    }
    return out;
  }

  function globalRegions(rows) {
    var list = rows || [];
    var totalPop = 0;
    var map = {}, order = [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var pop = globalValue(r, "pop");
      if (pop === null) pop = 0;
      totalPop += pop;
      var name = r.region || "Other";
      if (!map[name]) {
        map[name] = { name: name, systems: 0, prisonPopulation: 0, rates: [], top: null, largest: null };
        order.push(name);
      }
      var g = map[name];
      g.systems++;
      g.prisonPopulation += pop;
      var rate = globalValue(r, "rate");
      if (rate !== null) g.rates.push(rate);
      if (rate !== null && (!g.top || rate > g.top.rate)) g.top = { id: r.id, name: r.name, rate: rate };
      if (!g.largest || pop > g.largest.pop) g.largest = { id: r.id, name: r.name, pop: pop };
    }
    var out = [];
    for (i = 0; i < order.length; i++) {
      var region = map[order[i]];
      out.push({
        name: region.name,
        systems: region.systems,
        prisonPopulation: region.prisonPopulation,
        shareOfPrisoners: totalPop > 0 ? (region.prisonPopulation / totalPop) * 100 : 0,
        medianRate: globalMedian(region.rates),
        topRate: region.top,
        largest: region.largest
      });
    }
    out.sort(function (a, b) {
      return (b.prisonPopulation - a.prisonPopulation) || (b.systems - a.systems) || a.name.localeCompare(b.name);
    });
    return out;
  }

  function globalTop(rows, key, count) {
    var list = [];
    for (var i = 0; i < (rows || []).length; i++) {
      var r = rows[i];
      if (globalValue(r, key) === null) continue;
      list.push(r);
    }
    list.sort(function (a, b) {
      return (globalValue(b, key) - globalValue(a, key)) || a.name.localeCompare(b.name);
    });
    var out = [];
    for (i = 0; i < list.length && i < count; i++) {
      var row = list[i];
      out.push({
        id: row.id, name: row.name, region: row.region, rate: row.rate, pop: row.pop,
        value: globalValue(row, key), estimated: !!row.estimated
      });
    }
    return out;
  }

  function globalSummary(rows, usId) {
    var list = rows || [];
    var uid = usId || "united-states-america";
    var total = 0, implied = 0;
    var rates = [], pre = [], occ = [], fem = [];
    var us = null;
    var preMax = null, occMax = null;
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var pop = globalValue(r, "pop");
      var rate = globalValue(r, "rate");
      if (pop !== null) total += pop;
      if (pop !== null && rate !== null && rate > 0) implied += (pop / rate) * 100000;
      if (rate !== null) rates.push(rate);
      var pv = globalValue(r, "pretrial");
      if (pv !== null) { pre.push(pv); if (!preMax || pv > preMax.value) preMax = { id: r.id, name: r.name, value: pv }; }
      var ov = globalValue(r, "occupancy");
      if (ov !== null) { occ.push(ov); if (!occMax || ov > occMax.value) occMax = { id: r.id, name: r.name, value: ov }; }
      var fv = globalValue(r, "female");
      if (fv !== null) fem.push(fv);
      if (r.id === uid) us = r;
    }
    var usRate = us ? globalValue(us, "rate") : null;
    var usPop = us ? globalValue(us, "pop") : null;
    var usImplied = (usRate && usRate > 0 && usPop !== null) ? (usPop / usRate) * 100000 : null;
    var worldRate = implied > 0 ? (total / implied) * 100000 : null;
    var medianRate = globalMedian(rates);
    var occMedian = globalMedian(occ);
    var preMedian = globalMedian(pre);
    var femMedian = globalMedian(fem);

    function rankIn(values, value) {
      if (value === null) return null;
      var above = 0;
      for (var j = 0; j < values.length; j++) if (values[j] > value) above++;
      return above + 1;
    }
    function countAbove(values, cutoff) {
      var n = 0;
      for (var j = 0; j < values.length; j++) if (values[j] > cutoff) n++;
      return n;
    }
    function countAtLeast(values, cutoff) {
      var n = 0;
      for (var j = 0; j < values.length; j++) if (values[j] >= cutoff) n++;
      return n;
    }

    var usPre = us ? globalValue(us, "pretrial") : null;
    var usOcc = us ? globalValue(us, "occupancy") : null;
    var usFem = us ? globalValue(us, "female") : null;
    var popRank = globalRank(list, uid, "pop");
    var rateRank = globalRank(list, uid, "rate");

    return {
      systems: list.length,
      prisonPopulation: total,
      impliedPopulation: implied,
      worldRate: worldRate,
      medianRate: medianRate,
      us: us,
      usImpliedPopulation: usImplied,
      usRank: { pop: popRank ? popRank.rank : null, rate: rateRank ? rateRank.rank : null, of: list.length },
      usShareOfPrisoners: (usPop !== null && total > 0) ? (usPop / total) * 100 : null,
      usShareOfPopulation: (usImplied !== null && implied > 0) ? (usImplied / implied) * 100 : null,
      usRateVsWorldRate: (usRate && worldRate) ? usRate / worldRate : null,
      usRateVsMedian: (usRate && medianRate) ? usRate / medianRate : null,
      pretrial: {
        reported: pre.length,
        median: preMedian,
        us: usPre,
        usRank: rankIn(pre, usPre),
        atLeast70: countAtLeast(pre, 70),
        highest: preMax
      },
      occupancy: {
        reported: occ.length,
        median: occMedian,
        us: usOcc,
        usRank: rankIn(occ, usOcc),
        above100: countAbove(occ, 100),
        above150: countAbove(occ, 150),
        highest: occMax
      },
      female: {
        reported: fem.length,
        median: femMedian,
        us: usFem,
        usRank: rankIn(fem, usFem)
      },
      regions: globalRegions(list),
      topRate: globalTop(list, "rate", 5),
      topPopulation: globalTop(list, "pop", 5)
    };
  }

  /* Illustrative arithmetic: hold the U.S. population constant and swap in
     another system's imprisonment rate. Not a forecast. */
  function globalBenchmark(rows, benchId, usId) {
    var list = rows || [];
    var uid = usId || "united-states-america";
    var us = null, bench = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === uid) us = list[i];
      if (list[i].id === benchId) bench = list[i];
    }
    if (!us || !bench) return null;
    var usPop = globalValue(us, "pop"), usRate = globalValue(us, "rate");
    var benchRate = globalValue(bench, "rate"), benchPop = globalValue(bench, "pop");
    if (!(usPop > 0) || !(usRate > 0) || !(benchRate > 0)) return null;
    var scaled = Math.round(usPop * benchRate / usRate);
    var change = scaled - usPop;
    var usRank = globalRank(list, uid, "rate");
    var benchRank = globalRank(list, benchId, "rate");
    return {
      systems: list.length,
      sameSystem: us.id === bench.id,
      us: { id: us.id, name: us.name, pop: usPop, rate: usRate },
      benchmark: { id: bench.id, name: bench.name, region: bench.region, pop: benchPop, rate: benchRate, estimated: !!bench.estimated },
      rateMultiple: usRate / benchRate,
      scaledPopulation: scaled,
      changePeople: change,
      changePct: (change / usPop) * 100,
      fewerPeople: change < 0 ? -change : 0,
      morePeople: change > 0 ? change : 0,
      timesCurrent: scaled / usPop,
      direction: change < 0 ? "fewer" : (change > 0 ? "more" : "same"),
      usRateRank: usRank ? usRank.rank : null,
      benchRateRank: benchRank ? benchRank.rank : null,
      of: list.length
    };
  }

  /* Comparison set of 15 rich democracies plus the U.S. row, ranked by rate. */
  function globalPeers(rows, peerIds, usId) {
    var list = rows || [];
    var ids = peerIds || [];
    var uid = usId || "united-states-america";
    var byId = {};
    for (var i = 0; i < list.length; i++) byId[list[i].id] = list[i];
    var us = byId[uid] || null;
    var peers = [], missing = [];
    for (i = 0; i < ids.length; i++) {
      var r = byId[ids[i]];
      if (!r) { missing.push(ids[i]); continue; }
      peers.push({
        id: r.id, name: r.name, region: r.region, pop: r.pop, rate: r.rate,
        pretrial: r.pretrial, occupancy: r.occupancy, female: r.female, estimated: !!r.estimated
      });
    }
    peers.sort(function (a, b) { return (b.rate - a.rate) || a.name.localeCompare(b.name); });
    var rates = [];
    var above200 = 0;
    for (i = 0; i < peers.length; i++) {
      rates.push(peers[i].rate);
      if (peers[i].rate > 200) above200++;
    }
    var medianRate = globalMedian(rates);
    var usRate = us ? globalValue(us, "rate") : null;
    var usPop = us ? globalValue(us, "pop") : null;
    var aboveUs = 0;
    for (i = 0; i < peers.length; i++) if (usRate !== null && peers[i].rate > usRate) aboveUs++;
    var scaledAtMedian = (medianRate !== null && usRate) ? Math.round(usPop * medianRate / usRate) : null;
    var table = peers.slice();
    if (us) table.push({ id: us.id, name: us.name, region: us.region, pop: us.pop, rate: us.rate, pretrial: us.pretrial, occupancy: us.occupancy, female: us.female, estimated: !!us.estimated, isUS: true });
    table.sort(function (a, b) { return (b.rate - a.rate) || a.name.localeCompare(b.name); });
    return {
      count: peers.length,
      missing: missing,
      us: us,
      peers: peers,
      table: table,
      medianRate: medianRate,
      usRate: usRate,
      usPop: usPop,
      usMultipleOfMedian: (medianRate && usRate) ? usRate / medianRate : null,
      usRank: usRate !== null ? aboveUs + 1 : null,
      of: peers.length + (us ? 1 : 0),
      aboveUs: aboveUs,
      above200: above200,
      highest: peers.length ? peers[0] : null,
      lowest: peers.length ? peers[peers.length - 1] : null,
      scaledAtMedian: scaledAtMedian,
      fewerAtMedian: scaledAtMedian !== null ? usPop - scaledAtMedian : null,
      pctFewerAtMedian: scaledAtMedian !== null ? ((usPop - scaledAtMedian) / usPop) * 100 : null,
      peerPrisonPopulation: peers.reduce(function (s, p) { return s + (globalValue(p, "pop") || 0); }, 0)
    };
  }

  /* Case- and accent-insensitive search text, so "turkiye" finds "Türkiye". */
  function globalNorm(value) {
    var t = String(value == null ? "" : value);
    if (t.normalize) {
      try { t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    }
    return t.toLowerCase();
  }

  /* opts: { region: "all" | <region name>, query: string, ids: [allowed ids] } */
  function globalFilter(rows, opts) {
    var o = opts || {};
    var region = o.region && o.region !== "all" ? String(o.region) : "";
    var q = globalNorm(o.query == null ? "" : o.query).replace(/^\s+|\s+$/g, "");
    var ids = o.ids && o.ids.length ? o.ids : null;
    var out = [];
    for (var i = 0; i < (rows || []).length; i++) {
      var r = rows[i];
      if (region && r.region !== region) continue;
      if (ids && ids.indexOf(r.id) < 0) continue;
      if (q) {
        var hay = globalNorm(r.name + " " + r.region + " " + String(r.id).replace(/-/g, " "));
        if (hay.indexOf(q) < 0) continue;
      }
      out.push(r);
    }
    return out;
  }

  /* Returns a new array. Missing values (null) always sort last, in either
     direction; ties break by name. key: name | region | pop | rate | pretrial | occupancy | female */
  function globalSort(rows, key, dir) {
    var valid = { name: 1, region: 1, pop: 1, rate: 1, pretrial: 1, occupancy: 1, female: 1 };
    var k = valid[key] ? key : "rate";
    var sign = dir === "asc" ? 1 : -1;
    var textKey = k === "name" || k === "region";
    var out = (rows || []).slice();
    out.sort(function (a, b) {
      if (textKey) {
        var c = String(a[k] || "").localeCompare(String(b[k] || ""), "en");
        if (k === "region" && c === 0) c = String(a.name || "").localeCompare(String(b.name || ""), "en");
        if (c === 0) c = String(a.name || "").localeCompare(String(b.name || ""), "en");
        return c * sign;
      }
      var av = globalValue(a, k), bv = globalValue(b, k);
      if (av === null && bv === null) return String(a.name || "").localeCompare(String(b.name || ""), "en");
      if (av === null) return 1;
      if (bv === null) return -1;
      if (av === bv) return String(a.name || "").localeCompare(String(b.name || ""), "en");
      return (av - bv) * sign;
    });
    return out;
  }

  return {
    version: "1.2.0",
    clamp: clamp,
    flattenLevers: flattenLevers,
    normalizeAdoption: normalizeAdoption,
    maxAdoption: maxAdoption,
    runFacility: runFacility,
    presetAdoption: presetAdoption,
    matchesPreset: matchesPreset,
    backcast: backcast,
    jurisdictionBoard: jurisdictionBoard,
    stateMetrics: stateMetrics,
    stateAtlas: stateAtlas,
    staticImpact: staticImpact,
    zeroLevers: zeroLevers,
    leversForMode: leversForMode,
    simulateDynamics: simulateDynamics,
    forceImpactDynamics: forceImpactDynamics,
    FORCE_DEFS: FORCE_DEFS,
    globalMedian: globalMedian,
    globalRank: globalRank,
    globalRanks: globalRanks,
    globalRegions: globalRegions,
    globalSummary: globalSummary,
    globalBenchmark: globalBenchmark,
    globalPeers: globalPeers,
    globalFilter: globalFilter,
    globalSort: globalSort,
    globalNorm: globalNorm
  };
});

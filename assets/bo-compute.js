/* Prison Break — Back Office: compute module
   Pure functions. No DOM. All scenario arithmetic traces to PB_DATA (assets/data.js). */

import { state, LEVER_COST_PER_PERSON } from "./bo-state.js";

export function nf(num, dec = 0) {
  return Number(num || 0).toLocaleString(undefined, {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
}

export function usd(num, dec = 0) {
  return "$" + Number(num || 0).toLocaleString(undefined, {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
}

export function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function centralImpact(lev) {
  if (lev.central && lev.central.effect != null) return lev.central.effect;
  if (lev.central && lev.central.reduction != null) return lev.central.reduction;
  return 0;
}

/* Reach is a percent for three levers and a reduction percent for pretrial. */
export function centralReach(lev) {
  if (lev.central && lev.central.reach != null) return lev.central.reach;
  if (lev.central && lev.central.reduction != null) return lev.central.reduction;
  return 0;
}

export function highReach(lev) {
  const h = lev.high || {};
  if (h.reach != null) return h.reach;
  if (h.reduction != null) return h.reduction;
  return centralReach(lev);
}

export function reachRange(lev) {
  const b = lev.bounds || {};
  return b.reach || b.reduction || [0, 80];
}

export function freedPeople(lev, reach) {
  if (lev.id === "pretrial") {
    return state.confined * (reach / 100);
  }
  return state.confined * (reach / 100) * (lev.central.effect / 100);
}

export function computePackage() {
  let totalFreed = 0;
  let totalCost = 0;
  let totalSaved = 0;

  PB_DATA.levers.forEach((lev) => {
    const st = state.levers[lev.id];
    if (!st || !st.on) return;
    const costPer = LEVER_COST_PER_PERSON[lev.id] || 0;
    const freed = freedPeople(lev, st.reach);
    totalFreed += freed;
    totalCost += freed * costPer;
    totalSaved += freed * state.bedCost;
  });

  return { totalFreed, totalCost, totalSaved, net: totalSaved - totalCost };
}

export function buildMemoHtml() {
  const now = new Date();
  const dateStr = now.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const pkg = computePackage();

  const rows = [];
  PB_DATA.levers.forEach((lev) => {
    const st = state.levers[lev.id];
    if (!st || !st.on) return;
    const costPer = LEVER_COST_PER_PERSON[lev.id] || 0;
    const freed = Math.round(freedPeople(lev, st.reach));
    const cost = freed * costPer;
    const saved = freed * state.bedCost;
    const net = saved - cost;
    rows.push(
      "<tr>" +
      "<td class='bo-mono'>" + esc(lev.name) + "</td>" +
      "<td class='num'>" + nf(st.reach) + "%</td>" +
      "<td class='num'>" + nf(freed) + "</td>" +
      "<td class='num'>" + usd(cost) + "</td>" +
      "<td class='num'>" + usd(saved) + "</td>" +
      "<td class='num'>" + usd(net) + "</td>" +
      "</tr>"
    );
  });

  const netClass = pkg.net >= 0 ? "good" : "bad";
  const target = Number(state.targetFreed) || 0;
  const pct = target > 0 ? Math.min(100, Math.round((pkg.totalFreed / target) * 100)) : 0;

  return (
    "<h1>Decarceration case memo</h1>" +
    "<div class='bo-meta'>" +
    "<p><strong>Jurisdiction:</strong> " + esc(state.place || "Custom jurisdiction") + "</p>" +
    "<p><strong>People confined:</strong> " + nf(state.confined) + "</p>" +
    "<p><strong>Cost per bed-year:</strong> " + usd(state.bedCost) + "</p>" +
    "<p><strong>Date:</strong> " + esc(dateStr) + "</p>" +
    "</div>" +

    "<h2>Package summary</h2>" +
    "<p>This memo summarizes a funded decarceration package built from PB_DATA (Prison Policy Initiative sources: Whole Pie 2026, Punishment Beyond Prisons 2026, Following the Money 2026). All figures are scenario arithmetic from stated assumptions — not a forecast.</p>" +
    "<table>" +
    "<thead><tr><th></th><th class='num'>People freed / yr</th><th class='num'>Program cost / yr</th><th class='num'>Bed cost avoided / yr</th><th class='num'>Net after cost</th></tr></thead>" +
    "<tbody>" +
    "<tr><td><strong>Total</strong></td><td class='num'><strong>" + nf(pkg.totalFreed) + "</strong></td><td class='num'><strong>" + usd(pkg.totalCost) + "</strong></td><td class='num'><strong>" + usd(pkg.totalSaved) + "</strong></td><td class='num'><strong class='" + netClass + "'>" + usd(pkg.net) + "</strong></td></tr>" +
    "</tbody>" +
    "</table>" +

    (target > 0
      ? ("<p><strong>Target:</strong> " + nf(target) + " people freed per year — package reaches " + pct + "% of target.</p>")
      : "<p><em>No target set.</em></p>") +

    "<h2>Selected levers</h2>" +
    "<table>" +
    "<thead><tr><th>Lever</th><th class='num'>Reach</th><th class='num'>People freed / yr</th><th class='num'>Program cost / yr</th><th class='num'>Bed cost avoided / yr</th><th class='num'>Net</th></tr></thead>" +
    "<tbody>" +
    rows.join("") +
    "</tbody>" +
    "</table>" +

    "<h2>Evidence &amp; sources</h2>" +
    "<ul>" +
    "<li><strong>Baseline confined:</strong> " + nf(state.confined) + " — PPI, Punishment Beyond Prisons 2026 (" + esc(state.place || "national") + ").</li>" +
    "<li><strong>Cost per bed-year:</strong> " + usd(state.bedCost) + " — indicative system average ($115.8B corrections spending ÷ ~1.9M confined), not a marginal cost.</li>" +
    "<li><strong>Program costs:</strong> indicative per-person-per-year assumptions — education $2,500 · reentry $1,500 · records $300 · pretrial $500. Replace with your own program bids.</li>" +
    "<li><strong>Sources:</strong> " + PB_DATA.sources.map((s) => s.short + " (" + s.date + ")").join("; ") + ".</li>" +
    "</ul>" +

    "<p class='bo-note'><strong>Caveats:</strong> Figures are directional scenario arithmetic, not a forecast. Program costs are assumptions — insert real bids before presenting. Nothing here is legal advice. Track actual admissions, releases, and returns weekly once the package is funded.</p>"
  );
}

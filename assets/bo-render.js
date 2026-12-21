/* Prison Break — Back Office: render module
   DOM rendering only. No business logic. */

import { state, LEVER_COST_PER_PERSON } from "./bo-state.js";
import { nf, usd, esc, computePackage, buildMemoHtml, freedPeople, centralReach, highReach, reachRange } from "./bo-compute.js";
import { saveTracker } from "./bo-store.js";

const E = (id) => document.getElementById(id);

export function showView(id) {
  document.querySelectorAll(".bo-view").forEach((v) => {
    v.style.display = v.id === "bo-view-" + id ? "block" : "none";
  });
  document.querySelectorAll(".bo-switch-btn").forEach((b) => {
    const active = b.dataset.view === id;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  // The tracker view is hidden at first load, so its chart is drawn when it becomes visible.
  if (id === "tracker") renderTracker();
}

export function tierBadge(tier) {
  const map = { push: "bo-tier-push", pilot: "bo-tier-pilot", red: "bo-tier-red" };
  return '<span class="bo-lever-tier ' + (map[tier] || "") + '">' + esc(tier) + "</span>";
}

export function renderLevers() {
  // Rank by people freed per program dollar at central reach.
  const perDollar = (lev) => {
    const freed = freedPeople(lev, centralReach(lev));
    const cost = freed * (LEVER_COST_PER_PERSON[lev.id] || 1);
    return cost > 0 ? freed / cost : 0;
  };
  const levers = PB_DATA.levers.slice().sort((a, b) => perDollar(b) - perDollar(a));

  const container = E("boLevers");
  container.innerHTML = "";

  levers.forEach((lev) => {
    const costPer = LEVER_COST_PER_PERSON[lev.id] || 0;
    const st = state.levers[lev.id] || { on: false, reach: centralReach(lev) };
    const reach = st.reach;
    const bounds = reachRange(lev);
    const freed = freedPeople(lev, reach);
    const cost = freed * costPer;
    const saved = freed * state.bedCost;
    const net = saved - cost;

    const card = document.createElement("article");
    card.className = "bo-lever-card" + (st.on ? " selected" : "");
    card.dataset.id = lev.id;

    card.innerHTML =
      '<div class="bo-lever-head">' +
      '<div class="bo-lever-name">' + esc(lev.name) + "</div>" +
      '<div class="bo-lever-actions">' +
      '<button type="button" class="bo-lever-toggle' + (st.on ? " active" : "") + '" data-id="' + esc(lev.id) + '" aria-pressed="' + String(st.on) + '" title="Turn ' + esc(lev.name) + ' on/off">' +
      (st.on
        ? '<svg class="bo-ico" width="14" height="14" aria-hidden="true"><use href="#i-check"></use></svg>'
        : '<svg class="bo-ico" width="14" height="14" aria-hidden="true"><use href="#i-circle"></use></svg>') +
      "</button>" +
      "</div>" +
      "</div>" +
      '<p class="bo-lever-desc">' + esc(lev.ai) + "</p>" +
      '<div class="bo-lever-row">' +
      '<label for="bo-reach-' + esc(lev.id) + '">Reach (%)</label>' +
      '<input type="range" id="bo-reach-' + esc(lev.id) + '" min="' + bounds[0] + '" max="' + bounds[1] + '" step="5" value="' + reach + '" data-id="' + esc(lev.id) + '">' +
      '<span>' + nf(reach) + "%</span>" +
      "</div>" +
      '<div class="bo-lever-cost">' +
      "People freed / yr: <strong>" + nf(freed) + "</strong> · Cost / yr: <strong>" + usd(cost) + "</strong> · Bed cost avoided: <strong>" + usd(saved) + "</strong> · Net: <strong class='" + (net >= 0 ? "good" : "bad") + "'>" + usd(net) + "</strong>" +
      "</div>" +
      '<p class="bo-lever-evidence">' + esc(lev.evidence) + "</p>" +
      '<p class="bo-lever-evidence" style="font-style:normal"><strong>Needs:</strong> ' + (lev.needed || []).join(", ") + "</p>" +
      "</article>";

    container.appendChild(card);

    const toggle = card.querySelector(".bo-lever-toggle");
    const range = card.querySelector('input[type="range"]');
    const reachSpan = card.querySelector(".bo-lever-row span");

    toggle.addEventListener("click", () => {
      const id = toggle.dataset.id;
      const cur = state.levers[id] || { on: false, reach: centralReach(lev) };
      state.levers[id] = { on: !cur.on, reach: cur.reach };
      renderLevers();
      renderPackage();
    });

    range.addEventListener("input", (e) => {
      const id = range.dataset.id;
      const val = Number(e.target.value);
      reachSpan.textContent = nf(val) + "%";
      state.levers[id] = state.levers[id] || { on: false, reach: centralReach(lev) };
      state.levers[id].reach = val;
      renderLevers();
      renderPackage();
    });
  });
}

export function renderPackage() {
  const pkg = computePackage();
  const target = Number(state.targetFreed) || 0;
  const pct = target > 0 ? Math.min(100, Math.round((pkg.totalFreed / target) * 100)) : 0;

  E("boPkgFreed").textContent = nf(Math.round(pkg.totalFreed));
  E("boPkgCost").textContent = usd(pkg.totalCost);
  E("boPkgSaved").textContent = usd(pkg.totalSaved);
  E("boPkgNet").textContent = usd(pkg.net);
  E("boPkgNet").className = "bo-pkg-value " + (pkg.net >= 0 ? "good" : "bad");

  if (target <= 0) {
    E("boTargetStatus").textContent = "Set a target above to see progress.";
    E("boTargetStatus").className = "bo-hint";
  } else {
    E("boTargetStatus").textContent = pct + "% of your target (" + nf(Math.round(pkg.totalFreed)) + " of " + nf(target) + " people freed / yr).";
    E("boTargetStatus").className = "bo-hint" + (pct >= 100 ? " good" : "");
  }
}

export function renderPresets() {
  const container = E("boPresets");
  container.innerHTML = "";

  PB_DATA.presets.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bo-preset";
    btn.textContent = p.label;
    btn.title = p.description;

    btn.addEventListener("click", () => {
      document.querySelectorAll(".bo-preset").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      PB_DATA.levers.forEach((lev) => {
        let reach = 0;
        if (p.adoption && p.adoption[lev.id] != null) {
          reach = p.adoption[lev.id];
        } else if (p.use === "central") {
          reach = centralReach(lev);
        } else if (p.use === "high") {
          reach = highReach(lev);
        }
        state.levers[lev.id] = { on: reach > 0, reach: reach };
      });
      renderLevers();
      renderPackage();
      toast("Applied preset: " + p.label);
    });

    container.appendChild(btn);
  });
}

export function openMemo() {
  E("boMemo").innerHTML = buildMemoHtml();
  const overlay = E("boMemoOverlay");
  overlay.hidden = false;
  overlay.setAttribute("aria-hidden", "false");
}

export function closeMemo() {
  E("boMemoOverlay").hidden = true;
  E("boMemoOverlay").setAttribute("aria-hidden", "true");
}

export function toast(msg) {
  const t = E("boToast");
  t.textContent = msg;
  t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 3000);
}

/* ---------- Chart: net change per saved day (responsive SVG) ---------- */

let chartDays = [];
let lastChartW = 0;

function renderChart(days) {
  chartDays = days.slice();
  lastChartW = 0; // force a redraw even if the plot width is unchanged
  drawChart();
}

function niceMax(v) {
  if (!(v > 0)) return 1;
  const mag = Math.pow(10, Math.floor(Math.log(v) / Math.LN10));
  const f = v / mag;
  const nfStep = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nfStep * mag;
}

/* Rounded at the outer end (yTo), square where the bar meets the zero line (yFrom). */
function barPath(x, w, yFrom, yTo, r) {
  const h = Math.abs(yTo - yFrom);
  r = Math.min(r, h / 2, w / 2);
  const x2 = x + w;
  if (yTo < yFrom) {
    return "M" + x + "," + yFrom + "V" + (yTo + r) + "Q" + x + "," + yTo + " " + (x + r) + "," + yTo +
      "H" + (x2 - r) + "Q" + x2 + "," + yTo + " " + x2 + "," + (yTo + r) + "V" + yFrom + "Z";
  }
  return "M" + x + "," + yFrom + "V" + (yTo - r) + "Q" + x + "," + yTo + " " + (x + r) + "," + yTo +
    "H" + (x2 - r) + "Q" + x2 + "," + yTo + " " + x2 + "," + (yTo - r) + "V" + yFrom + "Z";
}

function shortDate(iso) {
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function drawChart() {
  const chart = E("trackChart");
  if (!chart) return;
  const days = chartDays;
  if (!days.length) {
    chart.innerHTML = '<p class="bo-chart-empty">No days saved yet. Save one day and the chart appears here.</p>';
    return;
  }
  const W = Math.round(chart.clientWidth);
  if (W < 40) return; // view is hidden: drawChart runs again when the view is shown
  lastChartW = W;
  const H = 224;
  const padL = 46, padR = 14, padT = 18, padB = 42;
  const plotL = padL, plotR = W - padR, plotT = padT, plotB = H - padB;

  const vals = days.map((d) => d.admissions + d.returns - d.releases);
  const rawMax = Math.max.apply(null, vals);
  const rawMin = Math.min.apply(null, vals);
  const vMax = rawMax > 0 ? niceMax(rawMax * 1.15) : 0;
  const vMin = rawMin < 0 ? -niceMax(-rawMin * 1.15) : 0;
  const span = (vMax - vMin) || 1;
  const y = (v) => plotB - ((v - vMin) / span) * (plotB - plotT);
  const y0 = y(0);
  const zy = Math.round(y0) + 0.5;

  const slot = (plotR - plotL) / days.length;
  const bw = Math.max(8, Math.min(44, Math.round(slot * 0.52)));
  const r = Math.min(5, Math.round(bw / 2));
  const first = shortDate(days[0].date);
  const last = shortDate(days[days.length - 1].date);
  const parts = [];

  parts.push('<svg class="bo-chart-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
    esc("Net change per saved day, " + first + " to " + last + ". Bars below the line mean fewer people confined.") + '">');

  // Value guides at the top and bottom of the scale.
  [vMax, vMin].forEach((v) => {
    if (v === 0) return;
    const gy = Math.round(y(v)) + 0.5;
    parts.push('<line class="bo-chart-grid" x1="' + plotL + '" y1="' + gy + '" x2="' + plotR + '" y2="' + gy + '"/>');
    parts.push('<text class="bo-chart-val" x="' + (plotL - 8) + '" y="' + (gy + 3.5) + '" text-anchor="end">' + (v > 0 ? "+" : "−") + nf(Math.abs(v)) + "</text>");
  });

  // Zero baseline.
  parts.push('<line class="bo-chart-zero" x1="' + plotL + '" y1="' + zy + '" x2="' + plotR + '" y2="' + zy + '"/>');
  parts.push('<text class="bo-chart-val" x="' + (plotL - 8) + '" y="' + (zy + 3.5) + '" text-anchor="end">0</text>');

  const labelMode = slot >= 58 ? "md" : slot >= 24 ? "d" : "ends";
  const signedText = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + nf(Math.abs(v));

  days.forEach((d, i) => {
    const v = vals[i];
    const cx = plotL + slot * (i + 0.5);
    const x = cx - bw / 2;
    const cls = v < 0 ? "bo-chart-bar bo-chart-down" : v > 0 ? "bo-chart-bar bo-chart-up" : "bo-chart-bar bo-chart-flat";
    const tip = ": net " + signedText(v);
    if (v !== 0) {
      parts.push('<path class="' + cls + (i === days.length - 1 ? " is-last" : "") + '" d="' + barPath(x, bw, y0, y(v), r) + '"><title>' + esc(d.date) + tip + "</title></path>");
    } else {
      parts.push('<rect class="' + cls + '" x="' + x.toFixed(1) + '" y="' + (y0 - 1).toFixed(1) + '" width="' + bw + '" height="2" rx="1"><title>' + esc(d.date) + tip + "</title></rect>");
    }
    // Full-height hover target so the tooltip is easy to reach.
    parts.push('<rect class="bo-chart-hit" x="' + (plotL + slot * i).toFixed(1) + '" y="' + plotT + '" width="' + slot.toFixed(1) + '" height="' + (plotB - plotT) + '"><title>' + esc(d.date) + tip + "</title></rect>");
    if (labelMode === "md") {
      parts.push('<text class="bo-chart-day" x="' + cx.toFixed(1) + '" y="' + (H - 20) + '" text-anchor="middle">' + esc(d.date.slice(5)) + "</text>");
    } else if (labelMode === "d") {
      parts.push('<text class="bo-chart-day" x="' + cx.toFixed(1) + '" y="' + (H - 20) + '" text-anchor="middle">' + esc(d.date.slice(8, 10)) + "</text>");
    }
  });
  if (labelMode === "ends") {
    parts.push('<text class="bo-chart-day" x="' + plotL + '" y="' + (H - 20) + '">' + esc(first) + "</text>");
    parts.push('<text class="bo-chart-day" x="' + plotR + '" y="' + (H - 20) + '" text-anchor="end">' + esc(last) + "</text>");
  }
  // Caption: keep it short so it never runs past the plot on a phone.
  const lastDay = days[days.length - 1].date.slice(8, 10);
  const capNote = "Below line = fewer confined";
  const capLeft = labelMode === "md" ? "Below the line = fewer people confined" : labelMode === "d" ? first + "–" + lastDay : capNote;
  parts.push('<text class="bo-chart-caption" x="' + plotL + '" y="' + (H - 5) + '">' + esc(capLeft) + "</text>");
  if (labelMode === "d") {
    parts.push('<text class="bo-chart-caption" x="' + plotR + '" y="' + (H - 5) + '" text-anchor="end">' + esc(capNote) + "</text>");
  }
  parts.push("</svg>");
  chart.innerHTML = parts.join("");
}

// Redraw when the chart box changes width (window resize, view switch, phone rotation).
const chartBox = document.getElementById("trackChart");
if (chartBox && typeof ResizeObserver !== "undefined") {
  new ResizeObserver(() => {
    if (Math.round(chartBox.clientWidth) !== lastChartW) drawChart();
  }).observe(chartBox);
} else {
  window.addEventListener("resize", () => {
    if (Math.round(chartBox ? chartBox.clientWidth : 0) !== lastChartW) drawChart();
  });
}

export function renderTracker() {
  const days = state.tracker.days.slice().sort((a, b) => a.date.localeCompare(b.date));
  const last7 = days.slice(-7);

  const last = days[days.length - 1];
  E("kpiPopulation").textContent = last ? nf(last.admissions - last.releases + last.returns + state.tracker.startPop) : "—";

  let netChange = 0, totalReturns = 0, totalReleases = 0, totalEnrolled = 0, totalCompleted = 0;
  last7.forEach((d) => {
    netChange += d.admissions + d.returns - d.releases;
    totalReturns += d.returns;
    totalReleases += d.releases;
    totalEnrolled += d.enrolled;
    totalCompleted += d.completed;
  });

  E("kpiNetChange").textContent = (netChange >= 0 ? "+" : "") + nf(netChange);
  E("kpiNetChange").className = "bo-kpi-value bo-kpi-net " + (netChange <= 0 ? "good" : "bad");

  const returnsRate = totalReleases > 0 ? (totalReturns / totalReleases) * 100 : 0;
  E("kpiReturnsRate").textContent = nf(returnsRate, 1) + "%";
  E("kpiReturnsRate").className = "bo-kpi-value " + (returnsRate <= (state.tracker.targets.returns || 50) ? "good" : "bad");

  const completionRate = totalEnrolled > 0 ? (totalCompleted / totalEnrolled) * 100 : 0;
  E("kpiCompletionRate").textContent = nf(completionRate, 1) + "%";
  E("kpiCompletionRate").className = "bo-kpi-value " + (completionRate >= (state.tracker.targets.completion || 0) ? "good" : "bad");

  const statusEl = E("kpiStatus");
  const detailEl = E("kpiStatusDetail");
  let ok = true;
  let msgs = [];
  if (last7.length < 7) { ok = false; msgs.push("Need 7 saved days for a weekly check. You have " + last7.length + "."); }
  if (netChange > 0) { ok = false; msgs.push("Population rose last 7 days (+" + nf(netChange) + ")."); }
  if (totalReleases > 0 && returnsRate > (state.tracker.targets.returns || 50)) { ok = false; msgs.push("Returns above target (" + nf(returnsRate, 1) + "% vs " + (state.tracker.targets.returns || 50) + "% max)."); }
  if (totalEnrolled > 0 && completionRate < (state.tracker.targets.completion || 0)) { ok = false; msgs.push("Program completion below target (" + nf(completionRate, 1) + "% vs " + (state.tracker.targets.completion || 0) + "% min)."); }

  if (!ok) {
    statusEl.textContent = "Off track";
    statusEl.className = "bo-kpi-status bad";
    detailEl.textContent = msgs.join(" ");
  } else if (last7.length >= 7) {
    statusEl.textContent = "On track";
    statusEl.className = "bo-kpi-status good";
    detailEl.textContent = "Admissions, releases, returns, and completion all within your targets over the last 7 saved days.";
  } else {
    statusEl.textContent = "—";
    statusEl.className = "bo-kpi-status neutral";
    detailEl.textContent = "";
  }

  renderChart(last7);

  const body = E("trackHistoryBody");
  body.innerHTML = "";
  days.slice().reverse().slice(0, 14).forEach((d) => {
    const net = d.admissions + d.returns - d.releases;
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td class='bo-mono'>" + esc(d.date) + "</td>" +
      "<td class='num'>" + nf(d.admissions) + "</td>" +
      "<td class='num'>" + nf(d.releases) + "</td>" +
      "<td class='num'>" + nf(d.returns) + "</td>" +
      "<td class='num'>" + nf(d.enrolled) + "</td>" +
      "<td class='num'>" + nf(d.completed) + "</td>" +
      "<td class='num " + (net <= 0 ? "good" : "bad") + "'>" + (net >= 0 ? "+" : "") + nf(net) + "</td>" +
      "<td><button type='button' class='bo-btn bo-btn-ghost bo-btn-sm' data-date='" + esc(d.date) + "' title='Remove day' aria-label='Remove " + esc(d.date) + "'><svg class='bo-ico' width='12' height='12' aria-hidden='true'><use href='#i-x'></use></svg></button></td>";
    body.appendChild(tr);
  });

  body.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tracker.days = state.tracker.days.filter((d) => d.date !== btn.dataset.date);
      saveTracker();
      renderTracker();
      toast("Day removed");
    });
  });

  const checklist = E("trackChecklist");
  const items = [];
  if (last7.length < 7) items.push({ text: "Save at least 7 days so the weekly check can run.", done: false });
  if (netChange > 0) items.push({ text: "Net change is positive — admissions + returns exceed releases. Review the highest-admission days.", done: false });
  if (totalReleases > 0 && returnsRate > (state.tracker.targets.returns || 50)) items.push({ text: "Returns are above target. Check whether technical violations or missed appointments are driving returns.", done: false });
  if (totalEnrolled > 0 && completionRate < (state.tracker.targets.completion || 0)) items.push({ text: "Program completion is below target. Confirm enrollment-to-completion hand-offs.", done: false });
  if (items.length === 0) items.push({ text: "No flags this week. Keep saving daily counts.", done: true });

  checklist.innerHTML = items.map((it) =>
    "<div style='display:flex;align-items:center;gap:8px;margin-bottom:6px'>" +
    "<span class='bo-dot' aria-hidden='true' style='background:" + (it.done ? "var(--bo-mint)" : "var(--bo-red)") + "'></span>" +
    "<span style='color:" + (it.done ? "var(--bo-muted)" : "var(--bo-text)") + "'>" + esc(it.text) + "</span>" +
    "</div>"
  ).join("");
}

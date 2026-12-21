/* Prison Break — dossier rendering and the two scenario calculators.
   ES module. Reads window.PB_DATA (assets/data.js) and window.PB_MODEL (assets/model.js).
   Covers the numbers, complexity, portfolio, static impact model, 20-year simulator,
   predictions, roadmap, field kit, sources, scroll nav, and print expansion. */

import { nf0, nf1, el, esc, fmtInt } from "./site-util.js";

export function initDossier() {
  "use strict";

  var D = window.PB_DATA;
  if (!D) return;
  var PB = window.PB_MODEL;
  if (!PB) return;

  /* ---------- formatting helpers (shared: site-util.js) ---------- */

  function fmtPct(n, digits) { return (n >= 0 ? "" : "−") + Math.abs(n).toFixed(digits == null ? 1 : digits) + "%"; }
  function fmtSigned(n) { return (n >= 0 ? "+" : "−") + fmtInt(Math.abs(n)); }
  function fmtMoneyB(n) {
    var b = n / 1e9;
    return "$" + (Math.abs(b) >= 100 ? nf0.format(b) : nf1.format(b)) + "B";
  }
  function fmtBeds(n) {
    if (n <= 0) return "0";
    return fmtInt(n);
  }
  function sourceById(id) {
    for (var i = 0; i < D.sources.length; i++) if (D.sources[i].id === id) return D.sources[i];
    return null;
  }
  function sourceLink(id, short) {
    var s = sourceById(id);
    if (!s) return "";
    return '<a class="src-link" href="' + s.url + '" target="_blank" rel="noopener">' + esc(short || s.short) + '<span class="sr-only"> (opens in new tab)</span></a>';
  }
  function tierName(t) { return t === "push" ? "Push now" : t === "pilot" ? "Careful pilot" : "Red line"; }

  /* ---------- hero ---------- */

  var coverUpd = el("coverUpdated");
  if (coverUpd) coverUpd.textContent = D.meta.updated;
  if (el("heroStats")) {
  el("heroStats").innerHTML = D.heroStats.map(function (s) {
    return (
      '<div class="ticker-item">' +
        '<span class="ticker-value">' + esc(s.value) + "</span>" +
        '<span class="ticker-label">' + esc(s.label) + "</span>" +
        sourceLink(s.source, "Source") +
      "</div>"
    );
  }).join("");
  }

  /* ---------- reusable horizontal bar ---------- */

  function hbar(opts) {
    // opts: label, valueText, pct (0-100), color (css), note, extraClass, meta
    return (
      '<div class="hbar ' + (opts.extraClass || "") + '">' +
        '<div class="hbar-head">' +
          '<span class="hbar-label">' + esc(opts.label) + "</span>" +
          '<span class="hbar-value">' + opts.valueText + (opts.meta ? '<span class="hbar-meta">' + opts.meta + "</span>" : "") + "</span>" +
        "</div>" +
        '<div class="hbar-track"><div class="hbar-fill" style="width:' + Math.max(0, Math.min(100, opts.pct)).toFixed(2) + "%;background:" + opts.color + '"></div></div>' +
        (opts.note ? '<p class="hbar-note">' + esc(opts.note) + "</p>" : "") +
      "</div>"
    );
  }

  /* ---------- numbers section ---------- */

  // Population groups (overlapping — not additive)
  (function renderPopulation() {
    var max = 0;
    D.populationGroups.forEach(function (g) { if (g.value > max) max = g.value; });
    var colors = ["#1e3a5f", "#0e6b62", "#a85a06", "#3f6ba3", "#a92c1f", "#0e6b62", "#3f6ba3"];
    el("populationChart").innerHTML = D.populationGroups.map(function (g, i) {
      return hbar({
        label: g.label,
        valueText: esc(g.display),
        pct: (g.value / max) * 100,
        color: colors[i % colors.length],
        note: g.note
      });
    }).join("");
  })();

  // Money
  (function renderMoney() {
    var max = 0;
    D.moneyParts.forEach(function (m) { if (m.value > max) max = m.value; });
    var colors = ["#1e3a5f", "#0e6b62", "#a85a06", "#3f6ba3", "#c9973a"];
    el("moneyChart").innerHTML = D.moneyParts.map(function (m, i) {
      return hbar({
        label: m.label,
        valueText: "$" + nf1.format(m.value) + "B",
        pct: (m.value / max) * 100,
        color: colors[i % colors.length],
        note: m.note
      });
    }).join("");

    el("moneyCallouts").innerHTML = D.moneyCallouts.map(function (c) {
      return (
        '<div class="callout">' +
          '<span class="callout-value">' + esc(c.value) + "</span>" +
          '<span class="callout-label">' + esc(c.label) + "</span>" +
          sourceLink(c.source, "Source") +
        "</div>"
      );
    }).join("");
  })();

  // Money stack (share of the $445B total)
  (function renderMoneyStack() {
    var host = el("moneyStack");
    if (!host) return;
    var total = 0;
    D.moneyParts.forEach(function (m) { total += m.value; });
    var colors = ["#1e3a5f", "#0c6e63", "#a85a06", "#3f6ba3", "#b7842c"];
    host.innerHTML =
      '<div class="mstack-bar" role="img" aria-label="Share of annual system cost by category">' +
        D.moneyParts.map(function (m, i) {
          var pct = (m.value / total) * 100;
          return '<span class="mstack-seg" style="width:' + pct.toFixed(2) + "%;background:" + colors[i % colors.length] + '" title="' + esc(m.label) + ": $" + nf1.format(m.value) + "B (" + pct.toFixed(1) + '%)"></span>';
        }).join("") +
      "</div>" +
      '<div class="mstack-legend">' +
        D.moneyParts.map(function (m, i) {
          var pct = (m.value / total) * 100;
          return '<span class="mstack-key"><i style="background:' + colors[i % colors.length] + '"></i>' + esc(m.label) + " <b>" + pct.toFixed(0) + "%</b></span>";
        }).join("") +
      "</div>";
  })();

  // Recidivism
  el("recidivismList").innerHTML = D.recidivism.map(function (r) {
    return (
      '<div class="stat-row">' +
        '<span class="stat-big">' + esc(r.stat) + "</span>" +
        '<span class="stat-text">' + esc(r.text) + "</span>" +
      "</div>"
    );
  }).join("");

  // Victims
  el("victimsList").innerHTML = D.victims.map(function (v) {
    return (
      '<div class="victim-tile">' +
        '<span class="victim-value">' + esc(v.value) + "</span>" +
        '<span class="victim-text">' + esc(v.text) + "</span>" +
      "</div>"
    );
  }).join("");

  /* ---------- global prison systems (World Prison Brief, Section 06 + Section 04 panel) ---------- */

  var WPB_COUNTRY_BASE = "https://www.prisonstudies.org/country/";
  var WPB_SOURCE_URL = "https://www.prisonstudies.org/highest-lowest";
  var wpbRows = (D.global || []).slice();
  var wpbById = {};
  wpbRows.forEach(function (r) { wpbById[r.id] = r; });
  var WPB_SUM = wpbRows.length ? PB.globalSummary(wpbRows) : null;
  var WPB_PEERS = wpbRows.length && D.globalPeers ? PB.globalPeers(wpbRows, D.globalPeers.ids) : null;
  var WPB_PEER_LABEL = (D.globalPeers && D.globalPeers.label) || "Rich democracies";

  function wpbFmtAccess(raw) {
    // "accessed 2026-12-21" -> "Dec. 21, 2026"
    var m = /(\d{4})-(\d{2})-(\d{2})/.exec(String(raw || ""));
    if (!m) return String(raw || "").replace(/^accessed\s+/i, "");
    var months = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.", "Jul.", "Aug.", "Sep.", "Oct.", "Nov.", "Dec."];
    return months[Number(m[2]) - 1] + " " + Number(m[3]) + ", " + m[1];
  }
  function wpbSourceDate() {
    var s = sourceById("wpb");
    return s ? wpbFmtAccess(s.date) : "";
  }
  function wpbExt(url, text, cls) {
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + '<span class="sr-only"> (opens in new tab)</span></a>';
  }
  function wpbTimes(x) {
    if (!(x > 0)) return "-";
    return x >= 10 ? nf1.format(x) + "\u00d7" : x.toFixed(2) + "\u00d7";
  }
  function wpbOrdinal(n) {
    var v = Math.round(Number(n));
    if (!isFinite(v)) return "-";
    var a = Math.abs(v) % 100, b = a % 10;
    var suffix = (a >= 11 && a <= 13) ? "th" : (b === 1 ? "st" : (b === 2 ? "nd" : (b === 3 ? "rd" : "th")));
    return v + suffix;
  }
  function wpbPct(v) {
    if (v === null || v === undefined || !isFinite(v)) return "-";
    return (Math.round(v) === v ? v.toFixed(0) : nf1.format(v)) + "%";
  }
  function wpbPctCell(v) {
    if (v === null || v === undefined || !isFinite(v)) return '<span class="wpb-na">-</span>';
    return wpbPct(v);
  }
  function wpbMillions(n) {
    return (n / 1e6 >= 100 ? nf0.format(n / 1e6) : nf1.format(n / 1e6)) + " million";
  }
  function wpbTieCount(key, value) {
    var n = 0;
    for (var i = 0; i < wpbRows.length; i++) if (wpbRows[i][key] === value) n++;
    return n;
  }

  /* Section 04 compact peer table + computed note */
  (function renderGlobalPeers() {
    var table = el("globalTable");
    if (!table || !WPB_PEERS) return;
    var tbody = table.querySelector("tbody");
    tbody.innerHTML = WPB_PEERS.table.map(function (r) {
      return (
        '<tr' + (r.isUS ? ' class="highlight"' : "") + ">" +
          "<td>" + esc(r.name) + (r.estimated ? ' <span class="wpb-est">est.</span>' : "") + "</td>" +
          '<td class="num">' + fmtInt(r.pop) + "</td>" +
          '<td class="num"><span class="rate-cell"><span class="rate-dot"></span>' + fmtInt(r.rate) + "</span></td>" +
          '<td class="num">' + wpbPctCell(r.pretrial) + "</td>" +
          '<td class="num">' + wpbPctCell(r.occupancy) + "</td>" +
        "</tr>"
      );
    }).join("");
    var note = el("globalTableNote");
    if (note) {
      note.innerHTML =
        "The U.S. rate of <strong>" + fmtInt(WPB_PEERS.usRate) + "</strong> per 100,000 is <strong>" + wpbTimes(WPB_PEERS.usMultipleOfMedian) + "</strong> the <strong>" + fmtInt(WPB_PEERS.medianRate) + "</strong> median of " + WPB_PEERS.count + " " + esc(WPB_PEER_LABEL.toLowerCase()) +
        " - at that median the U.S. would hold about <strong>" + fmtInt(WPB_PEERS.scaledAtMedian) + "</strong> people, <strong>" + fmtInt(WPB_PEERS.fewerAtMedian) + " fewer</strong> (" + nf1.format(WPB_PEERS.pctFewerAtMedian) + "%). " +
        "Source: " + wpbExt(WPB_SOURCE_URL, "World Prison Brief") + ", accessed " + esc(wpbSourceDate()) + ". " +
        '<a class="internal-link" href="#global">Explore all ' + fmtInt(WPB_SUM.systems) + " systems in Section 06</a>";
    }
  })();

  /* Section 06: lede, at-a-glance stats, and computed insights */
  (function renderWpbOverview() {
    if (!WPB_SUM || !WPB_PEERS) return;
    var lede = el("wpbLede");
    if (lede) {
      lede.innerHTML =
        "The World Prison Brief lists <strong>" + fmtInt(WPB_SUM.systems) + "</strong> prison systems holding <strong>" + fmtInt(WPB_SUM.prisonPopulation) + "</strong> people. The United States accounts for <strong>" + nf1.format(WPB_SUM.usShareOfPrisoners) + "%</strong> of them with about <strong>" + nf1.format(WPB_SUM.usShareOfPopulation) + "%</strong> of the implied population, and its rate - <strong>" + fmtInt(WPB_SUM.us.rate) + "</strong> per 100,000 - ranks <strong>" + wpbOrdinal(WPB_SUM.usRank.rate) + "</strong> in the table. Explore every system below, or test what the U.S. would look like at another country's rate.";
    }

    function stat(value, label, sub) {
      return (
        '<div class="wpb-stat">' +
          '<span class="wpb-stat-val">' + value + "</span>" +
          '<span class="wpb-stat-lab">' + label + "</span>" +
          '<span class="wpb-stat-sub">' + sub + "</span>" +
        "</div>"
      );
    }
    var grid = el("wpbStatGrid");
    if (grid) {
      grid.innerHTML = [
        stat(fmtInt(WPB_SUM.systems), "prison systems listed", "World Prison Brief, highest to lowest"),
        stat(fmtInt(WPB_SUM.prisonPopulation), "people in prison across those systems", "Sum of the " + fmtInt(WPB_SUM.systems) + " reported totals"),
        stat(nf1.format(WPB_SUM.usShareOfPrisoners) + "%", "of them are held in the United States", fmtInt(WPB_SUM.us.pop) + " people - " + wpbOrdinal(WPB_SUM.usRank.pop) + " of " + fmtInt(WPB_SUM.systems) + " by prison population"),
        stat(nf1.format(WPB_SUM.usShareOfPopulation) + "%", "of the implied population lives in the U.S.", nf1.format(WPB_SUM.usImpliedPopulation / 1e6) + " million of " + nf1.format(WPB_SUM.impliedPopulation / 1e9) + " billion, implied from reported rates"),
        stat(fmtInt(WPB_SUM.us.rate), "U.S. prisoners per 100,000 residents", wpbOrdinal(WPB_SUM.usRank.rate) + " of " + fmtInt(WPB_SUM.systems) + "; the table-wide rate is about " + fmtInt(WPB_SUM.worldRate)),
        stat(wpbTimes(WPB_PEERS.usMultipleOfMedian), "the U.S. rate vs. the median of " + WPB_PEERS.count + " " + esc(WPB_PEER_LABEL.toLowerCase()), "Peer median: " + fmtInt(WPB_PEERS.medianRate) + " per 100,000")
      ].join("");
    }

    var insights = [];
    function addInsight(title, html) {
      insights.push('<article class="wpb-insight"><h4>' + title + "</h4><p>" + html + "</p></article>");
    }

    function joinAnd(items) {
      if (items.length <= 1) return items.join("");
      if (items.length === 2) return items[0] + " and " + items[1];
      return items.slice(0, -1).join(", ") + (items.length === 2 ? " and " : ", and ") + items[items.length - 1];
    }

    // 1. U.S. position
    var us = WPB_SUM.us;
    var higher = [];
    for (var i = 0; i < wpbRows.length; i++) if (wpbRows[i].rate > us.rate) higher.push(wpbRows[i]);
    higher.sort(function (a, b) { return b.rate - a.rate; });
    var higherLabels = higher.map(function (h) {
      return "<strong>" + esc(h.name) + "</strong> (" + fmtInt(h.rate) + (h.estimated ? ", WPB estimate" : "") + ")";
    });
    var higherLead = higher.length === 1
      ? "Only " + higherLabels[0] + " reports a higher rate."
      : "Only " + joinAnd(higherLabels) + " report higher rates.";
    var higherBiggest = higher[0];
    for (i = 1; i < higher.length; i++) if (higher[i].pop > higherBiggest.pop) higherBiggest = higher[i];
    var higherWho = higher.length > 1 ? "The largest of those " + higher.length + " systems, <strong>" + esc(higherBiggest.name) + "</strong>, holds " + fmtInt(higherBiggest.pop) + " prisoners." : "It holds " + fmtInt(higherBiggest.pop) + " prisoners.";
    addInsight(
      wpbOrdinal(WPB_SUM.usRank.rate) + " by rate, " + wpbOrdinal(WPB_SUM.usRank.pop) + " by population.",
      "<strong>" + fmtInt(us.pop) + "</strong> people at <strong>" + fmtInt(us.rate) + "</strong> per 100,000 - <strong>" + nf1.format(WPB_SUM.usShareOfPrisoners) + "%</strong> of everyone in the table. " + higherLead + " " + higherWho
    );

    // 2. Small systems at the top of the rate table
    var top = WPB_SUM.topRate;
    var leader = top[0];
    var leaderImplied = (leader.pop / leader.rate) * 100000;
    var topOthers = [];
    for (i = 0; i < top.length; i++) {
      if (top[i].id === us.id) continue;
      topOthers.push({ name: top[i].name, implied: (top[i].pop / top[i].rate) * 100000 });
    }
    topOthers.sort(function (a, b) { return b.implied - a.implied; });
    var nextTop = topOthers[0];
    addInsight(
      "Small systems lead the rate table.",
      "<strong>" + esc(leader.name) + "</strong> tops all " + fmtInt(WPB_SUM.systems) + " systems at <strong>" + fmtInt(leader.rate) + "</strong> per 100,000 - " + wpbTimes(leader.rate / WPB_SUM.medianRate) + " the table's median rate of " + fmtInt(WPB_SUM.medianRate) + " - on an implied population of " + wpbMillions(leaderImplied) + ". Among the five highest-rate systems, the U.S. is by far the largest: the next-largest, <strong>" + esc(nextTop.name) + "</strong>, implies " + wpbMillions(nextTop.implied) + " residents, about " + nf1.format((nextTop.implied / WPB_SUM.usImpliedPopulation) * 100) + "% of the U.S. figure."
    );

    // 3. Rich democracies
    var above200Text = WPB_PEERS.above200 === 0
      ? "None of the " + WPB_PEERS.count + " is above 200 per 100,000."
      : (WPB_PEERS.above200 === 1
        ? "Only <strong>" + esc(WPB_PEERS.highest.name) + "</strong> (" + fmtInt(WPB_PEERS.highest.rate) + ") is above 200 per 100,000."
        : WPB_PEERS.above200 + " of the " + WPB_PEERS.count + " are above 200 per 100,000; the highest is <strong>" + esc(WPB_PEERS.highest.name) + "</strong> (" + fmtInt(WPB_PEERS.highest.rate) + ").");
    addInsight(
      "Rich democracies cluster far below the U.S.",
      "The median of " + WPB_PEERS.count + " " + esc(WPB_PEER_LABEL.toLowerCase()) + " is <strong>" + fmtInt(WPB_PEERS.medianRate) + "</strong> per 100,000, so the U.S. rate is <strong>" + wpbTimes(WPB_PEERS.usMultipleOfMedian) + "</strong> that median. " + above200Text +
      " At the peer median, the U.S. would hold about <strong>" + fmtInt(WPB_PEERS.scaledAtMedian) + "</strong> people instead of " + fmtInt(us.pop) + " - <strong>" + fmtInt(WPB_PEERS.fewerAtMedian) + " fewer</strong> (" + nf1.format(WPB_PEERS.pctFewerAtMedian) + "%)."
    );

    // 4. Occupancy and crowding
    var occ = WPB_SUM.occupancy;
    var occAboveUs = occ.usRank - 1;
    var occPct = (occ.above100 / occ.reported) * 100;
    addInsight(
      "Crowding is worse almost everywhere else.",
      "U.S. occupancy is <strong>" + wpbPct(occ.us) + "</strong> - below capacity, and lower than <strong>" + fmtInt(occAboveUs) + "</strong> of the " + fmtInt(occ.reported) + " systems that report occupancy. <strong>" + fmtInt(occ.above100) + "</strong> systems (" + nf1.format(occPct) + "%) hold more people than they are built for, and <strong>" + fmtInt(occ.above150) + "</strong> exceed 150%. <strong>" + esc(occ.highest.name) + "</strong> reports the highest at " + wpbPct(occ.highest.value) + "; the median is " + wpbPct(occ.median) + "."
    );

    // 5. Pretrial detention
    var pre = WPB_SUM.pretrial;
    addInsight(
      "Pretrial detention dominates in some systems.",
      "Pretrial detainees are <strong>" + wpbPct(pre.us) + "</strong> of the U.S. prison population - below the <strong>" + wpbPct(pre.median) + "</strong> median of the " + fmtInt(pre.reported) + " systems that report a figure. <strong>" + fmtInt(pre.atLeast70) + "</strong> of those " + fmtInt(pre.reported) + " hold at least 70% of prisoners awaiting trial, led by <strong>" + esc(pre.highest.name) + "</strong> (" + wpbPct(pre.highest.value) + ")."
    );

    // 6. Regional picture
    var regions = WPB_SUM.regions.slice();
    var biggest = regions[0];
    var mostSystems = regions.slice().sort(function (a, b) { return (b.systems - a.systems) || a.name.localeCompare(b.name); })[0];
    var highestMedian = regions.slice().sort(function (a, b) { return (b.medianRate - a.medianRate) || a.name.localeCompare(b.name); })[0];
    addInsight(
      "Where the prisoners are.",
      "<strong>" + esc(biggest.name) + "</strong> holds the largest share of prisoners in the table - <strong>" + fmtInt(biggest.prisonPopulation) + "</strong> people (" + nf1.format(biggest.shareOfPrisoners) + "%) across " + biggest.systems + " systems. <strong>" + esc(mostSystems.name) + "</strong> lists the most systems (" + mostSystems.systems + ") with a median rate of " + fmtInt(mostSystems.medianRate) + "; <strong>" + esc(highestMedian.name) + "</strong> has the highest regional median, " + fmtInt(highestMedian.medianRate) + " per 100,000."
    );

    var host = el("wpbInsights");
    if (host) host.innerHTML = insights.join("");
  })();

  /* Section 06: benchmark calculator ("If the U.S. had ... rate") */
  var WPB_QUICK = ["norway", "japan", "germany", "canada", "united-kingdom-england-wales", "brazil", "el-salvador"];
  var wpbBenchId = "norway";
  var wpbPaintBench = null;
  function wpbBenchValid(id) {
    var r = id ? wpbById[id] : null;
    return !!(r && r.rate > 0 && r.pop > 0);
  }
  (function initWpbBench() {
    var raw = null;
    try {
      if (window.URLSearchParams) raw = new URLSearchParams(window.location.search).get("wpb");
    } catch (e) { raw = null; }
    if (raw) {
      raw = String(raw).toLowerCase();
      if (wpbBenchValid(raw)) wpbBenchId = raw;
    }
    if (!wpbBenchValid(wpbBenchId)) {
      for (var i = 0; i < WPB_QUICK.length; i++) if (wpbBenchValid(WPB_QUICK[i])) { wpbBenchId = WPB_QUICK[i]; break; }
    }
  })();

  (function renderWpbBench() {
    var sel = el("wpbBenchSelect");
    var out = el("wpbBenchOut");
    var math = el("wpbBenchMathBody");
    var quick = el("wpbQuickPicks");
    if (!sel || !out || !wpbRows.length) return;
    var byName = PB.globalSort(wpbRows, "name", "asc");
    sel.innerHTML = byName.map(function (r) {
      return '<option value="' + esc(r.id) + '">' + esc(r.name) + " - " + fmtInt(r.rate) + " per 100k" + (r.estimated ? " (est.)" : "") + "</option>";
    }).join("");
    if (quick) {
      quick.innerHTML = WPB_QUICK.filter(wpbBenchValid).map(function (id) {
        var r = wpbById[id];
        var label = id === "united-kingdom-england-wales" ? "England &amp; Wales" : esc(r.name);
        return '<button type="button" class="wpb-chip wpb-chip-bench" data-bench="' + esc(id) + '" aria-pressed="false">' + label + ' <span class="wpb-chip-num">' + fmtInt(r.rate) + "</span></button>";
      }).join("");
    }

    function paint() {
      var b = PB.globalBenchmark(wpbRows, wpbBenchId);
      if (!b) return;
      sel.value = wpbBenchId;
      if (quick) {
        Array.prototype.forEach.call(quick.querySelectorAll("[data-bench]"), function (btn) {
          var on = btn.getAttribute("data-bench") === wpbBenchId;
          btn.classList.toggle("is-active", on);
          btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
      var bn = esc(b.benchmark.name);
      var benchRate = fmtInt(b.benchmark.rate);
      var usPop = fmtInt(b.us.pop);
      var delta = fmtInt(Math.abs(b.changePeople));
      var absPct = nf1.format(Math.abs(b.changePct));
      var lead;
      if (b.direction === "fewer") {
        lead = "At <strong>" + bn + "</strong>'s rate of <strong>" + benchRate + "</strong> per 100,000, the U.S. would hold about <strong>" + fmtInt(b.scaledPopulation) + "</strong> people instead of " + usPop + " - <strong>" + delta + " fewer</strong>, a " + absPct + "% reduction.";
      } else if (b.direction === "more") {
        lead = "At <strong>" + bn + "</strong>'s rate of <strong>" + benchRate + "</strong> per 100,000, the U.S. would hold about <strong>" + fmtInt(b.scaledPopulation) + "</strong> people instead of " + usPop + " - <strong>" + delta + " more</strong>, " + wpbTimes(b.timesCurrent) + " today's total (" + absPct + "% increase).";
      } else {
        lead = "<strong>" + bn + "</strong> reports the same rate as the United States (<strong>" + benchRate + "</strong> per 100,000), so the arithmetic leaves the population unchanged at " + usPop + ".";
      }
      var barMax = Math.max(b.us.pop, b.scaledPopulation, 1);
      var usWidth = (b.us.pop / barMax) * 100;
      var scWidth = (b.scaledPopulation / barMax) * 100;
      var scaledCls = b.direction === "more" ? "is-more" : (b.direction === "fewer" ? "is-fewer" : "is-same");
      var benchTie = wpbTieCount("rate", b.benchmark.rate);
      var rankText = wpbOrdinal(b.benchRateRank) + " of " + fmtInt(b.of) + (benchTie > 1 ? " (tied)" : "");
      var cmpLabel = "United States today: " + usPop + " people. At " + b.benchmark.name + "'s rate: " + fmtInt(b.scaledPopulation) + " people.";
      out.innerHTML =
        '<p class="wpb-bench-lead">' + lead + "</p>" +
        '<div class="wpb-cmp" role="img" aria-label="' + esc(cmpLabel) + '">' +
          '<div class="wpb-cmp-row">' +
            '<span class="wpb-cmp-label">United States today</span>' +
            '<div class="wpb-cmp-track"><div class="wpb-cmp-fill is-us" style="width:' + usWidth.toFixed(1) + '%"></div></div>' +
            '<span class="wpb-cmp-val">' + usPop + "</span>" +
          "</div>" +
          '<div class="wpb-cmp-row">' +
            '<span class="wpb-cmp-label">At ' + bn + "'s rate (" + benchRate + ")</span>" +
            '<div class="wpb-cmp-track"><div class="wpb-cmp-fill ' + scaledCls + '" style="width:' + scWidth.toFixed(1) + '%"></div></div>' +
            '<span class="wpb-cmp-val">' + fmtInt(b.scaledPopulation) + "</span>" +
          "</div>" +
        "</div>" +
        '<ul class="wpb-bench-facts">' +
          '<li><span>Rate ratio</span><strong>' + fmtInt(b.us.rate) + " \u00f7 " + benchRate + " = " + wpbTimes(b.rateMultiple) + "</strong></li>" +
          '<li><span>U.S. rate rank</span><strong>' + wpbOrdinal(b.usRateRank) + " of " + fmtInt(b.of) + "</strong></li>" +
          "<li><span>" + bn + " rate rank</span><strong>" + rankText + "</strong></li>" +
        "</ul>" +
        '<p class="wpb-bench-hint">Pick another system above, or choose "Benchmark" on any row in the explorer below.</p>';
      if (math) {
        var lines = [];
        lines.push("<span>Scaled population</span><code>" + usPop + " \u00d7 " + benchRate + " \u00f7 " + fmtInt(b.us.rate) + " = <b>" + fmtInt(b.scaledPopulation) + "</b> people</code>");
        if (b.direction === "same") {
          lines.push("<span>Change</span><code>" + fmtInt(b.scaledPopulation) + " \u2212 " + usPop + " = <b>0</b></code>");
        } else {
          lines.push("<span>Change</span><code>" + fmtInt(b.scaledPopulation) + " \u2212 " + usPop + " = <b>" + (b.changePeople > 0 ? "+" : "\u2212") + delta + "</b> (" + (b.changePct > 0 ? "+" : "\u2212") + absPct + "%)</code>");
        }
        lines.push("<span>Rate ratio</span><code>" + fmtInt(b.us.rate) + " \u00f7 " + benchRate + " = <b>" + wpbTimes(b.rateMultiple) + "</b> " + (b.rateMultiple >= 1 ? "the benchmark rate" : "of the benchmark rate") + "</code>");
        lines.push("<span>Rate rank</span><code>U.S. " + wpbOrdinal(b.usRateRank) + " of " + fmtInt(b.of) + " \u00b7 " + b.benchmark.name + " " + rankText + "</code>");
        lines.push("<span>Implied population check</span><code>" + fmtInt(b.us.pop) + " \u00f7 " + fmtInt(b.us.rate) + " \u00d7 100,000 = " + nf1.format((b.us.pop / b.us.rate) * 100000 / 1e6) + " million residents</code>");
        math.innerHTML = lines.map(function (l) { return '<div class="wpb-math-line">' + l + "</div>"; }).join("");
      }
    }
    wpbPaintBench = paint;
    paint();
    sel.addEventListener("change", function () {
      if (wpbBenchValid(sel.value)) pickWpbBenchmark(sel.value, false);
    });
    if (quick) {
      quick.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-bench]") : null;
        if (btn) pickWpbBenchmark(btn.getAttribute("data-bench"), false);
      });
    }
  })();

  function wpbWriteURL() {
    try {
      if (!window.history || !window.history.replaceState || !window.URLSearchParams) return;
      var p = new URLSearchParams(window.location.search);
      if (wpbBenchId === "norway") p["delete"]("wpb"); else p.set("wpb", wpbBenchId);
      var q = p.toString();
      var base = window.location.href.split("#")[0].split("?")[0];
      window.history.replaceState(null, "", base + (q ? "?" + q : "") + (window.location.hash || ""));
    } catch (e) { /* file:// or sandboxed contexts may refuse; the selector still works */ }
  }

  /* Section 06: explorer (search, region chips, metric bars, sortable table) */
  var wpbState = { region: "all", query: "", metric: "rate", sortKey: "rate", sortDir: "desc" };
  var WPB_REGION_CHIPS = (WPB_SUM ? WPB_SUM.regions.slice() : []).sort(function (a, b) { return a.name.localeCompare(b.name); });
  var WPB_COLS = [
    { key: "name", label: "System", cls: "wpb-col-name", sort: true },
    { key: "pop", label: "Prison pop.", cls: "num", sort: true },
    { key: "rate", label: "Rate /100k", cls: "num", sort: true },
    { key: "pretrial", label: "Pretrial", cls: "num", sort: true },
    { key: "occupancy", label: "Occupancy", cls: "num", sort: true },
    { key: "female", label: "Female", cls: "num", sort: true },
    { key: "actions", label: "Benchmark", cls: "wpb-col-act", sort: false }
  ];
  var WPB_MAX = {};
  ["pop", "rate", "pretrial", "occupancy", "female"].forEach(function (k) {
    var m = 0;
    wpbRows.forEach(function (r) { if (r[k] !== null && r[k] !== undefined && r[k] > m) m = r[k]; });
    WPB_MAX[k] = m || 1;
  });

  function wpbColLabel(key) { return WPB_COLS.filter(function (c) { return c.key === key; })[0] ? WPB_COLS.filter(function (c) { return c.key === key; })[0].label : key; }

  function wpbRenderChips() {
    var host = el("wpbRegionChips");
    if (!host) return;
    var chips = ['<button type="button" class="wpb-chip" data-region="all" aria-pressed="true">All systems <span class="wpb-chip-num">' + fmtInt(wpbRows.length) + "</span></button>"];
    WPB_REGION_CHIPS.forEach(function (g) {
      chips.push('<button type="button" class="wpb-chip" data-region="' + esc(g.name) + '" aria-pressed="false">' + esc(g.name) + ' <span class="wpb-chip-num">' + fmtInt(g.systems) + "</span></button>");
    });
    host.innerHTML = chips.join("");
  }

  function wpbCell(key, r) {
    var v = r[key];
    var missing = v === null || v === undefined || !isFinite(v);
    var active = wpbState.metric === key;
    var text = missing ? "-" : (key === "rate" ? (Math.round(v) === v ? fmtInt(v) : nf1.format(v)) : (key === "pop" ? fmtInt(v) : wpbPct(v)));
    var bar = "";
    if (active && !missing) {
      var pct = Math.max(1.5, Math.min(100, (v / (WPB_MAX[key] || 1)) * 100));
      bar = '<span class="wpb-cell-bar" style="width:' + pct.toFixed(1) + '%" aria-hidden="true"></span>';
    }
    return '<td class="num' + (active ? " wpb-bar-cell" : "") + '">' + bar + '<span class="wpb-cell-val' + (missing ? " wpb-na" : "") + '">' + text + "</span></td>";
  }

  function wpbRenderExplorer() {
    var body = el("wpbBody"), head = el("wpbHead"), status = el("wpbStatus"), empty = el("wpbEmpty");
    if (!body || !head) return;

    head.innerHTML = "<tr>" + WPB_COLS.map(function (c) {
      if (!c.sort) return '<th scope="col" class="' + c.cls + '">' + esc(c.label) + "</th>";
      var sorted = wpbState.sortKey === c.key;
      var ariaSort = sorted ? (wpbState.sortDir === "asc" ? "ascending" : "descending") : "none";
      var markCls = "wpb-sort-mark" + (sorted ? (wpbState.sortDir === "asc" ? " is-asc" : " is-desc") : "");
      return '<th scope="col" class="' + c.cls + '" aria-sort="' + ariaSort + '"><button type="button" class="wpb-sort" data-sort="' + c.key + '">' + esc(c.label) + '<span class="' + markCls + '" aria-hidden="true"></span></button></th>';
    }).join("") + "</tr>";

    var filtered = PB.globalFilter(wpbRows, { region: wpbState.region, query: wpbState.query });
    var sorted = PB.globalSort(filtered, wpbState.sortKey, wpbState.sortDir);
    body.innerHTML = sorted.map(function (r) {
      var cls = [];
      if (r.id === "united-states-america") cls.push("highlight");
      if (r.id === wpbBenchId) cls.push("is-picked");
      var picked = r.id === wpbBenchId;
      return (
        '<tr data-id="' + esc(r.id) + '"' + (cls.length ? ' class="' + cls.join(" ") + '"' : "") + ">" +
          '<td class="wpb-col-name">' +
            '<a class="wpb-country" href="' + esc(WPB_COUNTRY_BASE + r.id) + '" target="_blank" rel="noopener">' + esc(r.name) + '<span class="sr-only"> (World Prison Brief profile, opens in new tab)</span></a>' +
            '<span class="wpb-region">' + esc(r.region) + (r.estimated ? ' <span class="wpb-est" title="World Prison Brief estimate">est.</span>' : "") + "</span>" +
          "</td>" +
          wpbCell("pop", r) + wpbCell("rate", r) + wpbCell("pretrial", r) + wpbCell("occupancy", r) + wpbCell("female", r) +
          '<td class="wpb-col-act"><button type="button" class="wpb-pick' + (picked ? " is-active" : "") + '" data-wpb-pick="' + esc(r.id) + '" aria-pressed="' + (picked ? "true" : "false") + '" aria-label="Use ' + esc(r.name) + ' as the U.S. benchmark">Benchmark</button></td>' +
        "</tr>"
      );
    }).join("");
    if (empty) empty.hidden = sorted.length > 0;

    // Sync toolbar controls + chips with state.
    var search = el("wpbSearch");
    if (search && search.value !== wpbState.query) search.value = wpbState.query;
    var metric = el("wpbMetric");
    if (metric && metric.value !== wpbState.metric) metric.value = wpbState.metric;
    Array.prototype.forEach.call(document.querySelectorAll("#wpbRegionChips [data-region]"), function (btn) {
      var on = btn.getAttribute("data-region") === wpbState.region;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    if (status) {
      var textSort = wpbState.sortKey === "name" || wpbState.sortKey === "region";
      var dirWord = wpbState.sortDir === "asc" ? (textSort ? "A to Z" : "low to high") : (textSort ? "Z to A" : "high to low");
      var benchRow = wpbById[wpbBenchId];
      status.textContent =
        "Showing " + fmtInt(sorted.length) + " of " + fmtInt(wpbRows.length) + " systems" +
        (wpbState.region !== "all" ? " in " + wpbState.region : "") +
        (wpbState.query ? ' matching "' + wpbState.query + '"' : "") +
        " \u00b7 sorted by " + wpbColLabel(wpbState.sortKey) + ", " + dirWord +
        (benchRow ? " \u00b7 benchmark: " + benchRow.name : "");
    }
  }

  function wpbRefreshPickedRow() {
    Array.prototype.forEach.call(document.querySelectorAll("#wpbBody tr[data-id]"), function (tr) {
      var on = tr.getAttribute("data-id") === wpbBenchId;
      tr.classList.toggle("is-picked", on);
      var btn = tr.querySelector("[data-wpb-pick]");
      if (btn) {
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      }
    });
  }

  function pickWpbBenchmark(id, fromRow) {
    if (!wpbBenchValid(id)) return;
    wpbBenchId = id;
    var sel = el("wpbBenchSelect");
    if (sel) sel.value = wpbBenchId;
    var quick = el("wpbQuickPicks");
    if (quick) {
      Array.prototype.forEach.call(quick.querySelectorAll("[data-bench]"), function (btn) {
        var on = btn.getAttribute("data-bench") === wpbBenchId;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    if (wpbPaintBench) wpbPaintBench();
    wpbRefreshPickedRow();
    wpbRenderExplorer();
    wpbWriteURL();
    if (fromRow) {
      if (sel && sel.focus) { try { sel.focus({ preventScroll: true }); } catch (e) { try { sel.focus(); } catch (e2) {} } }
      var bench = el("wpbBench");
      if (bench && bench.scrollIntoView) {
        try { bench.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { bench.scrollIntoView(); }
      }
    }
  }

  (function wireWpbExplorer() {
    if (!wpbRows.length) return;
    wpbRenderChips();
    wpbRenderExplorer();
    var search = el("wpbSearch");
    if (search) {
      search.addEventListener("input", function () {
        wpbState.query = search.value;
        wpbRenderExplorer();
      });
    }
    var metric = el("wpbMetric");
    if (metric) {
      metric.addEventListener("change", function () {
        wpbState.metric = metric.value;
        wpbRenderExplorer();
      });
    }
    var chips = el("wpbRegionChips");
    if (chips) {
      chips.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-region]") : null;
        if (!btn) return;
        wpbState.region = btn.getAttribute("data-region") || "all";
        wpbRenderExplorer();
      });
    }
    var head = el("wpbHead");
    if (head) {
      head.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-sort]") : null;
        if (!btn) return;
        var key = btn.getAttribute("data-sort");
        if (wpbState.sortKey === key) {
          wpbState.sortDir = wpbState.sortDir === "asc" ? "desc" : "asc";
        } else {
          wpbState.sortKey = key;
          wpbState.sortDir = (key === "name" || key === "region") ? "asc" : "desc";
        }
        wpbRenderExplorer();
        try {
          var again = document.querySelector('#wpbHead [data-sort="' + key + '"]');
          if (again && again.focus) again.focus({ preventScroll: true });
        } catch (e) {}
      });
    }
    var body = el("wpbBody");
    if (body) {
      body.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var pick = t.closest("[data-wpb-pick]");
        if (pick) {
          pickWpbBenchmark(pick.getAttribute("data-wpb-pick"), true);
          return;
        }
        if (t.closest("a")) return;
        var tr = t.closest("tr[data-id]");
        if (tr) pickWpbBenchmark(tr.getAttribute("data-id"), true);
      });
    }
    var reset = el("wpbReset");
    if (reset) {
      reset.addEventListener("click", function () {
        wpbState.region = "all";
        wpbState.query = "";
        wpbState.metric = "rate";
        wpbState.sortKey = "rate";
        wpbState.sortDir = "desc";
        wpbRenderExplorer();
      });
    }
  })();

  // Mental health stats
  (function renderMentalHealth() {
    var host = el("mentalHealthGrid");
    if (!host) return;
    host.innerHTML = D.mentalHealth.map(function (m) {
      return (
        '<div class="stat-row">' +
          '<span class="stat-big">' + esc(m.stat) + "</span>" +
          '<span class="stat-text">' + esc(m.text) + "</span>" +
        "</div>"
      );
    }).join("");
  })();

  // International strategies
  (function renderInternational() {
    var host = el("internationalGrid");
    if (!host) return;
    host.innerHTML = D.internationalStrategies.map(function (s) {
      return (
        '<article class="intl-card">' +
          '<div class="intl-head">' +
            '<span class="intl-country">' + esc(s.country) + "</span>" +
            '<h3>' + esc(s.approach) + "</h3>" +
          "</div>" +
          '<p class="intl-outcome"><strong>Outcome.</strong> ' + esc(s.outcome) + "</p>" +
          '<p class="intl-ai"><strong>AI relevance.</strong> ' + esc(s.aiRelevance) + "</p>" +
          '<p class="intl-lesson"><strong>Lesson.</strong> ' + esc(s.lesson) + "</p>" +
        "</article>"
      );
    }).join("");
  })();

  // Root causes framework
  (function renderRootCauses() {
    var host = el("rootCausesGrid");
    if (!host) return;
    host.innerHTML = D.rootCauses.map(function (r) {
      var driversHtml = r.drivers.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
      return (
        '<article class="root-card">' +
          '<h3>' + esc(r.phase) + "</h3>" +
          '<ul class="root-drivers">' + driversHtml + "</ul>" +
          '<p class="root-ai"><strong>AI role.</strong> ' + esc(r.aiRole) + "</p>" +
          '<p class="root-focus"><strong>Focus.</strong> ' + esc(r.focus) + "</p>" +
        "</article>"
      );
    }).join("");
  })();

  // Prevention
  (function renderPrevention() {
    var P = D.prevention;
    if (!P) return;
    var levelLabel = { primary: "Primary", secondary: "Secondary", tertiary: "Tertiary" };

    var levelsHost = el("prevLevels");
    if (levelsHost) {
      levelsHost.innerHTML = P.levels.map(function (lv) {
        return (
          '<article class="prev-level-card">' +
            '<span class="prev-chip prev-chip-' + lv.id + '">' + esc(lv.name) + "</span>" +
            '<h4>' + esc(lv.crime) + "</h4>" +
            '<p class="prev-level-health"><strong>Health parallel:</strong> ' + esc(lv.health) + "</p>" +
            '<p class="prev-level-ex"><strong>Examples:</strong> ' + esc(lv.examples) + "</p>" +
            '<div class="prev-level-meta"><span><strong>When:</strong> ' + esc(lv.timing) + "</span><span>" + esc(lv.evidence) + "</span></div>" +
          "</article>"
        );
      }).join("");
    }

    var principlesHost = el("prevPrinciples");
    if (principlesHost) {
      principlesHost.innerHTML = P.principles.map(function (p) {
        return (
          '<div class="driver-item">' +
            '<strong>' + esc(p.title) + "</strong>" +
            "<span>" + esc(p.text) + "</span>" +
          "</div>"
        );
      }).join("");
    }

    var strategyHost = el("prevStrategyGrid");
    if (strategyHost) {
      strategyHost.innerHTML = P.strategies.map(function (s) {
        var evClass = String(s.evidence).toLowerCase().replace(/[^a-z]/g, "");
        return (
          '<article class="prev-card" data-level="' + s.level + '">' +
            '<div class="prev-card-top">' +
              '<span class="prev-chip prev-chip-' + s.level + '">' + esc(levelLabel[s.level] || s.level) + "</span>" +
              '<span class="prev-evidence prev-ev-' + evClass + '">' + esc(s.evidence) + " evidence</span>" +
            "</div>" +
            "<h3>" + esc(s.name) + "</h3>" +
            '<p class="prev-what">' + esc(s.what) + "</p>" +
            '<p class="prev-effect"><strong>Effect.</strong> ' + esc(s.effect) + "</p>" +
            '<div class="prev-meta">' +
              "<span><strong>Cost.</strong> " + esc(s.cost) + "</span>" +
              (s.bcrText ? "<span><strong>Return on $1.</strong> " + esc(s.bcrText) + "</span>" : "") +
            "</div>" +
            '<p class="prev-ai"><strong>AI role.</strong> ' + esc(s.aiRole) + "</p>" +
            '<p class="prev-risk"><strong>Watch out.</strong> ' + esc(s.risk) + "</p>" +
            '<p class="prev-source"><a href="' + s.sourceUrl + '" target="_blank" rel="noopener">' + esc(s.source) + '<span class="sr-only"> (opens in new tab)</span></a></p>' +
          "</article>"
        );
      }).join("");
    }

    var counts = { all: P.strategies.length, primary: 0, secondary: 0, tertiary: 0 };
    P.strategies.forEach(function (s) { counts[s.level] = (counts[s.level] || 0) + 1; });
    var countMap = { prevCountAll: counts.all, prevCountPrimary: counts.primary, prevCountSecondary: counts.secondary, prevCountTertiary: counts.tertiary };
    Object.keys(countMap).forEach(function (id) {
      var node = el(id);
      if (node) node.textContent = countMap[id];
    });

    var prevFilterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn[data-prev-filter]"));
    prevFilterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-prev-filter");
        prevFilterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        var cards = document.querySelectorAll("#prevStrategyGrid .prev-card");
        Array.prototype.forEach.call(cards, function (card) {
          card.hidden = filter !== "all" && card.getAttribute("data-level") !== filter;
        });
      });
    });

    var usesHost = el("prevAiUses");
    if (usesHost) {
      usesHost.innerHTML = P.aiUses.map(function (u) {
        return '<div class="driver-item"><strong>' + esc(u.title) + "</strong><span>" + esc(u.text) + "</span></div>";
      }).join("");
    }
    var limitsHost = el("prevAiLimits");
    if (limitsHost) {
      limitsHost.innerHTML = P.aiLimits.map(function (l) {
        return '<div class="driver-item"><strong>Never: </strong><span>' + esc(l) + "</span></div>";
      }).join("");
    }
    var guardHost = el("prevGuardrails");
    if (guardHost) {
      guardHost.innerHTML = P.guardrails.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("");
    }
    var playHost = el("prevPlaybook");
    if (playHost) {
      playHost.innerHTML = P.playbook.map(function (p) {
        return (
          '<article class="proposal-card">' +
            '<span class="priority-rank">Step ' + esc(p.step) + "</span>" +
            "<h3>" + esc(p.title) + "</h3>" +
            "<p>" + esc(p.text) + "</p>" +
          "</article>"
        );
      }).join("");
    }

    // Prevention return planner
    var plannerStrategies = P.strategies.filter(function (s) { return s.planner; });
    var budgetEl = el("prevBudget");
    var rowsHost = el("prevPlannerRows");
    var outHost = el("prevPlannerOut");
    var breakdownHost = el("prevPlannerBreakdown");
    if (!budgetEl || !rowsHost || !outHost || !plannerStrategies.length) return;

    var shares = plannerStrategies.map(function (s) { return s.planner.share; });
    var BED_COST = D.model && D.model.correctionsSpend && D.model.baselineConfined
      ? D.model.correctionsSpend / D.model.baselineConfined : 61000;

    function money(n) {
      var sign = n < 0 ? "−" : "";
      var a = Math.abs(n);
      if (a >= 1e9) return sign + "$" + (a / 1e9).toFixed(1) + "B";
      return sign + "$" + Math.round(a / 1e6) + "M";
    }

    rowsHost.innerHTML = plannerStrategies.map(function (s, i) {
      return (
        '<div class="planner-row">' +
          '<label for="prevShare' + i + '"><strong>' + esc(s.name) + '</strong>' +
            '<span class="planner-unit">~$' + fmtInt(s.planner.costPer) + " per " + esc(s.planner.unit) + "</span></label>" +
          '<input type="range" id="prevShare' + i + '" min="0" max="100" step="5" value="' + shares[i] + '" data-idx="' + i + '" aria-label="' + esc(s.name) + ' share">' +
          '<output class="planner-share-out" id="prevShareOut' + i + '">' + shares[i] + "%</output>" +
        "</div>"
      );
    }).join("");

    function updatePlanner() {
      var budgetM = Number(budgetEl.value) || 0;
      var budget = budgetM * 1e6;
      var budgetOut = el("prevBudgetOut");
      if (budgetOut) budgetOut.textContent = "$" + budgetM + "M";

      var totalShare = 0;
      shares.forEach(function (v) { totalShare += v; });
      if (totalShare <= 0) totalShare = 1;

      var reached = 0, low = 0, high = 0, lines = "";
      plannerStrategies.forEach(function (s, i) {
        var share = shares[i] / totalShare;
        var alloc = budget * share;
        var people = alloc / s.planner.costPer;
        var rLow = alloc * s.planner.low, rHigh = alloc * s.planner.high;
        reached += people; low += rLow; high += rHigh;
        var shareOut = el("prevShareOut" + i);
        if (shareOut) shareOut.textContent = Math.round(share * 100) + "%";
        lines += '<div class="planner-line"><span>' + esc(s.name) + " · " + Math.round(share * 100) + "%</span>" +
          "<span>" + money(alloc) + " → " + fmtInt(Math.round(people)) + " " + esc(s.planner.unit) + "</span></div>";
      });

      var beds = budget / BED_COST;
      outHost.innerHTML =
        '<div class="sim-kpi-card"><span class="sim-kpi-label">People reached per year</span><span class="sim-kpi-value">' + fmtInt(Math.round(reached)) + "</span></div>" +
        '<div class="sim-kpi-card"><span class="sim-kpi-label">Public return (long-run)</span><span class="sim-kpi-value">' + money(low) + "–" + money(high) + "</span></div>" +
        '<div class="sim-kpi-card"><span class="sim-kpi-label">Net public value</span><span class="sim-kpi-value">' + money(low - budget) + "–" + money(high - budget) + "</span></div>" +
        '<div class="sim-kpi-card"><span class="sim-kpi-label">Prison bed-years for the same money</span><span class="sim-kpi-value">' + fmtInt(Math.round(beds)) + "</span></div>";

      if (breakdownHost) breakdownHost.innerHTML = lines;
    }

    budgetEl.addEventListener("input", updatePlanner);
    plannerStrategies.forEach(function (s, i) {
      var input = el("prevShare" + i);
      if (input) {
        input.addEventListener("input", function () {
          shares[i] = Number(input.value) || 0;
          updatePlanner();
        });
      }
    });
    updatePlanner();
  })();

  // Results grid
  (function renderResults() {
    var grid = el("resultsGrid");
    if (!grid) return;
    var R = D.results;
    if (!R) return;
    grid.innerHTML = R.caseStudies.map(function (c) {
      var nums = (c.numbers || []).map(function (n) {
        return "<div class=\"result-num\"><span class=\"result-num-value\">" + esc(n.value) + "</span><span class=\"result-num-label\">" + esc(n.label) + "</span></div>";
      }).join("");
      return (
        "<article class=\"result-card\">" +
          "<div class=\"result-cat\">" + esc(c.category) + "</div>" +
          "<h3 class=\"result-title\">" + esc(c.title) + "</h3>" +
          "<p class=\"result-place\">" + esc(c.place) + "</p>" +
          "<p class=\"result-headline\">" + esc(c.headline) + "</p>" +
          "<div class=\"result-nums\">" + nums + "</div>" +
          "<p class=\"result-program\"><strong>Program:</strong> " + esc(c.program) + "</p>" +
          "<p class=\"result-detail\">" + esc(c.detail) + "</p>" +
          "<p class=\"result-source\"><a href=\"" + esc(c.url) + "\" target=\"_blank\" rel=\"noopener\">" + esc(c.source) + "</a></p>" +
        "</article>"
      );
    }).join("");
  })();

  // Equity table
  (function renderEquityTable() {
    var tbody = el("equityTable");
    if (!tbody) return;
    tbody.innerHTML = D.equityByRace.map(function (g) {
      var rateColor = g.incarcerationRate >= 500 ? "var(--red)" : (g.incarcerationRate >= 200 ? "var(--amber)" : "var(--teal)");
      return (
        '<tr>' +
          "<td>" + esc(g.group) + "</td>" +
          '<td class="num">' + esc(g.shareOfUSPopulation) + "</td>" +
          '<td class="num">' + esc(g.shareOfPrisonPopulation) + "</td>" +
          '<td class="num" style="color:' + rateColor + '"><span class="rate-cell"><span class="rate-dot"></span>' + fmtInt(g.incarcerationRate) + "</span></td>" +
          '<td class="num">' + esc(g.vsWhite) + "</td>" +
        "</tr>"
      );
    }).join("");
  })();

  // Equity by offense
  (function renderEquityOffense() {
    var host = el("equityOffenseGrid");
    if (!host) return;
    host.innerHTML = D.equityByOffense.map(function (o) {
      return (
        '<div class="stat-row">' +
          '<span class="stat-big">' + esc(o.offense) + "</span>" +
          '<span class="stat-text">' + esc(o.note) + "</span>" +
        "</div>"
      );
    }).join("");
  })();

  // Equity drivers
  (function renderEquityDrivers() {
    var host = el("equityDriverGrid");
    if (!host) return;
    host.innerHTML = D.equityDrivers.map(function (d) {
      return (
        '<div class="driver-item">' +
          '<strong>' + esc(d.driver) + "</strong>" +
          '<span>' + esc(d.explanation) + "</span>" +
        "</div>"
      );
    }).join("");
  })();

  // Mental model: framework phases
  (function renderMentalFramework() {
    var host = el("mentalFrameworkGrid");
    if (!host) return;
    host.innerHTML = D.mentalModel.framework.map(function (f) {
      var driversHtml = f.drivers.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
      var leversHtml = f.levers.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("");
      return (
        '<article class="framework-card">' +
          '<h3>' + esc(f.phase) + "</h3>" +
          '<p class="framework-summary">' + esc(f.summary) + "</p>" +
          '<div class="framework-cols">' +
            '<div class="framework-col drivers"><strong>Drivers:</strong><ul>' + driversHtml + "</ul></div>" +
            '<div class="framework-col levers"><strong>Levers:</strong><ul>' + leversHtml + "</ul></div>" +
            '<div class="framework-col ai"><strong>AI role:</strong><p>' + esc(f.aiRole) + "</p></div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  })();

  // Mental model: levers
  (function renderMentalLevers() {
    var host = el("mentalLeversGrid");
    if (!host) return;
    var impactColor = { high: "#0c6e63", "potentially large": "#a85a06", modest: "#5f6d77", uncertain: "#5f6d77" };
    host.innerHTML = D.mentalModel.levers.map(function (l) {
      return (
        '<article class="lever-card">' +
          '<h3>' + esc(l.name) + "</h3>" +
          '<p class="lever-desc">' + esc(l.description) + "</p>" +
          '<div class="lever-meta"><span class="impact impact-' + l.impact.replace(/\s+/g, '-') + '">' + esc(l.impact) + " impact</span><span class='evidence'>" + esc(l.evidence) + "</span></div>" +
        "</article>"
      );
    }).join("");
  })();

  // Mental model: priorities
  (function renderMentalPriorities() {
    var host = el("mentalPrioritiesGrid");
    if (!host) return;
    host.innerHTML = D.mentalModel.priorities.map(function (p) {
      return (
        '<article class="priority-card rank-' + p.rank + '">' +
          '<span class="priority-rank">#' + p.rank + "</span>" +
          '<h3>' + esc(p.title) + "</h3>" +
          '<p>' + esc(p.summary) + "</p>" +
        "</article>"
      );
    }).join("");
  })();

  // Mental model: metrics
  (function renderMentalMetrics() {
    var host = el("mentalMetricsGrid");
    if (!host) return;
    host.innerHTML = D.mentalModel.metrics.map(function (m) {
      var dirClass = m.direction === "Down" ? "dir-down" : (m.direction === "Up" ? "dir-up" : "dir-neutral");
      return (
        '<div class="metric-item">' +
          '<strong>' + esc(m.name) + "</strong>" +
          '<span class="metric-dir ' + dirClass + '">' + esc(m.direction) + "</span>" +
          '<span class="metric-why">' + esc(m.why) + "</span>" +
        "</div>"
      );
    }).join("");
  })();

  // Mental model: guardrails
  (function renderMentalGuardrails() {
    var host = el("mentalGuardrailsGrid");
    if (!host) return;
    host.innerHTML = D.mentalModel.guardrails.map(function (g) {
      return '<div class="guardrail-item">• ' + esc(g) + "</div>";
    }).join("");
  })();

  // Mental model: future forces
  (function renderMentalFuture() {
    var host = el("mentalFutureGrid");
    if (!host) return;
    host.innerHTML = D.mentalModel.futureForces.map(function (f) {
      var confColor = f.confidence === "Speculative" ? "#5f6d77" : "#0c6e63";
      return (
        '<article class="future-force-card">' +
          '<h3>' + esc(f.name) + "</h3>" +
          '<p class="future-effect"><strong>Effect:</strong> ' + esc(f.effect) + "</p>" +
          '<p class="future-confidence"><strong>Confidence:</strong> <span style="color:' + confColor + '">' + esc(f.confidence) + "</span></p>" +
          '<p class="future-verdict"><strong>Verdict:</strong> ' + esc(f.verdict) + "</p>" +
        "</article>"
      );
    }).join("");
  })();

  // Trends
  el("trendStrip").innerHTML = D.trends.map(function (t) {
    var mark = t.direction === "up" ? "is-up" : (t.direction === "down" ? "is-down" : "is-flat");
    return (
      '<article class="trend-card ' + t.direction + '">' +
        '<p class="trend-label"><span class="trend-arrow" aria-hidden="true"><span class="trend-mark ' + mark + '"></span></span>' + esc(t.label) + "</p>" +
        '<p class="trend-text">' + esc(t.text) + "</p>" +
      "</article>"
    );
  }).join("");

  /* ---------- complexity ---------- */

  el("complexityGrid").innerHTML = D.complexity.map(function (c) {
    return (
      '<article class="complexity-card">' +
        '<div class="complexity-stat">' + esc(c.stat) + "</div>" +
        '<div class="complexity-unit">' + esc(c.unit) + "</div>" +
        "<h3>" + esc(c.title) + "</h3>" +
        "<p>" + esc(c.text) + "</p>" +
      "</article>"
    );
  }).join("");

  /* ---------- portfolio ---------- */

  var tierCounts = { all: D.portfolio.length, push: 0, pilot: 0, red: 0 };
  D.portfolio.forEach(function (p) { tierCounts[p.tier]++; });
  el("countAll").textContent = tierCounts.all;
  el("countPush").textContent = tierCounts.push;
  el("countPilot").textContent = tierCounts.pilot;
  el("countRed").textContent = tierCounts.red;

  function pips(kind, score) {
    var out = "";
    for (var i = 1; i <= 5; i++) out += '<span class="pip' + (i <= score ? " on" : "") + '"></span>';
    return (
      '<div class="score-item ' + kind + '">' +
        '<span class="score-label">' + kind + " <b>" + score + "/5</b></span>" +
        '<div class="score-pips" role="img" aria-label="' + kind + ": " + score + ' out of 5">' + out + "</div>" +
      "</div>"
    );
  }

  function renderPortfolio() {
    el("portfolioGrid").innerHTML = D.portfolio.map(function (p) {
      var isRed = p.tier === "red";
      var head =
        '<div class="opp-head">' +
          '<span class="tier-chip">' + (isRed ? "Red line" : p.tier === "pilot" ? "Careful pilot" : "Push now") + "</span>" +
          '<span class="opp-kicker">' + esc(p.kicker) + "</span>" +
          '<span class="opp-time">' + (isRed ? "Never" : "Time to value: " + esc(p.time)) + "</span>" +
        "</div>";

      var body = "";
      if (isRed) {
        body =
          '<span class="refused-stamp">Refuse</span>' +
          "<h3>" + esc(p.name) + "</h3>" +
          '<p class="opp-what">' + esc(p.what) + "</p>" +
          '<p class="opp-why"><strong>Why the line is bright.</strong> ' + esc(p.why) + "</p>" +
          '<details class="opp-details">' +
            "<summary>How to hold the line</summary>" +
            '<div class="opp-detail-grid">' +
              '<div class="opp-detail-block"><h4>What it takes</h4><ul>' + p.needed.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>" +
              '<div class="opp-detail-block guardrails"><h4>Rule</h4><p>' + esc(p.guardrails) + "</p></div>" +
            "</div>" +
          "</details>";
      } else {
        body =
          "<h3>" + esc(p.name) + "</h3>" +
          '<p class="opp-what">' + esc(p.what) + "</p>" +
          '<div class="scores">' +
            pips("impact", p.impact) + pips("feasibility", p.feasibility) + pips("evidence", p.evidence) + pips("risk", p.risk) +
          "</div>" +
          '<p class="opp-why"><strong>Why it matters.</strong> ' + esc(p.why) + "</p>" +
          '<details class="opp-details">' +
            "<summary>Full brief, guardrails &amp; metrics</summary>" +
            '<div class="opp-detail-grid">' +
              '<div class="opp-detail-block"><h4>What it needs first</h4><ul>' + p.needed.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>" +
              '<div class="opp-detail-block"><h4>Metrics to track</h4><p>' + esc(p.metrics) + "</p></div>" +
              '<div class="opp-detail-block guardrails"><h4>Guardrails</h4><p>' + esc(p.guardrails) + "</p></div>" +
            "</div>" +
          "</details>";
      }

      return '<article class="opp tier-' + p.tier + '" data-tier="' + p.tier + '">' + head + body + "</article>";
    }).join("");
  }
  renderPortfolio();

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  filterButtons.forEach(function (btn) {
    btn.setAttribute("aria-pressed", btn.classList.contains("active") ? "true" : "false");
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var cards = document.querySelectorAll("#portfolioGrid .opp");
      Array.prototype.forEach.call(cards, function (card) {
        card.hidden = filter !== "all" && card.getAttribute("data-tier") !== filter;
      });
    });
  });

  /* ---------- impact model ---------- */

  var M = D.model;
  var COST_PER_BED = M.correctionsSpend / M.baselineConfined;

  var state = {
    policy: 12,
    levers: {}
  };
  var activePreset = "reform";

  function leversForMode(mode) {
    var o = {};
    D.levers.forEach(function (l) {
      if (l.kind === "prison") o[l.id] = { reach: l[mode].reach, effect: l[mode].effect };
      else o[l.id] = { reduction: l[mode].reduction };
    });
    return o;
  }

  function setLeversByMode(mode) {
    state.levers = leversForMode(mode);
  }

  function leversMatchMode(mode) {
    for (var j = 0; j < D.levers.length; j++) {
      var l = D.levers[j];
      var s = state.levers[l.id];
      if (!s) return false;
      if (l.kind === "prison") {
        if (Math.abs(s.reach - l[mode].reach) > 0.001 || Math.abs(s.effect - l[mode].effect) > 0.001) return false;
      } else if (Math.abs(s.reduction - l[mode].reduction) > 0.001) return false;
    }
    return true;
  }

  function applyPreset(preset) {
    activePreset = preset.id;
    state.policy = preset.policy;
    setLeversByMode(preset.use); // low | central | high
    syncControls();
    computeAndRender();
  }

  function currentMatchesPreset() {
    for (var i = 0; i < D.presets.length; i++) {
      var p = D.presets[i];
      if (p.policy !== state.policy) continue;
      if (leversMatchMode(p.use)) return p.id;
    }
    return null;
  }

  function buildSliderControls() {
    // policy slider
    var policy = el("policySlider");
    policy.value = state.policy;

    var html = "";
    D.levers.forEach(function (l) {
      var isPrison = l.kind === "prison";
      var venue = l.venue || "—";
      var venueLabel = venue === "inside" ? "Inside facility" :
        venue === "inside→community" ? "Inside → Community" :
        venue === "court→community" ? "Court → Community" :
        venue === "court→jail" ? "Court → Jail" : venue;
      var venueColor = venue === "inside" ? "#a85a06" :
        venue === "inside→community" ? "#0c6e63" :
        venue === "court→community" ? "#19a396" :
        venue === "court→jail" ? "#a92c1f" : "#5f6d77";
      html += '<div class="lever-control" data-lever="' + l.id + '">';
      html += '<div class="lever-title"><span class="lever-name">' + esc(l.name) + '</span>' +
        '<span class="lever-venue" style="color:' + venueColor + '">' + esc(venueLabel) + '</span>' +
        '<span class="lever-out" id="out-' + l.id + '"></span></div>';
      html += '<p class="lever-ai">' + esc(l.ai) + "</p>";
      if (isPrison) {
        html += '<div class="slider-pair">';
        html +=
          '<div><label class="lever-mini-label" for="reach-' + l.id + '">Share reached</label>' +
          '<input type="range" id="reach-' + l.id + '" data-lever="' + l.id + '" data-kind="reach" min="' + l.bounds.reach[0] + '" max="' + l.bounds.reach[1] + '" step="1" aria-label="' + esc(l.name) + ': share reached, percent"></div>';
        html +=
          '<div><label class="lever-mini-label" for="effect-' + l.id + '">Effect on returns</label>' +
          '<input type="range" id="effect-' + l.id + '" data-lever="' + l.id + '" data-kind="effect" min="' + l.bounds.effect[0] + '" max="' + l.bounds.effect[1] + '" step="0.5" aria-label="' + esc(l.name) + ': percentage-point effect on returns"></div>';
        html += "</div>";
      } else {
        html +=
          '<label class="lever-mini-label" for="reduction-' + l.id + '">Reduction in pretrial detention</label>' +
          '<input type="range" id="reduction-' + l.id + '" data-lever="' + l.id + '" data-kind="reduction" min="' + l.bounds.reduction[0] + '" max="' + l.bounds.reduction[1] + '" step="1" aria-label="' + esc(l.name) + ': reduction in pretrial detention, percent">';
      }
      html += "</div>";
    });
    el("leverControls").innerHTML = html;

    // listeners
    policy.addEventListener("input", function () {
      state.policy = Number(policy.value);
      activePreset = null;
      computeAndRender();
    });
    var ranges = el("leverControls").querySelectorAll('input[type="range"]');
    Array.prototype.forEach.call(ranges, function (r) {
      r.addEventListener("input", function () {
        var id = r.getAttribute("data-lever");
        var kind = r.getAttribute("data-kind");
        state.levers[id][kind] = Number(r.value);
        activePreset = null;
        computeAndRender();
      });
    });
  }

  function syncControls() {
    el("policySlider").value = state.policy;
    el("policyOut").textContent = state.policy + "%";
    D.levers.forEach(function (l) {
      var s = state.levers[l.id];
      var out = el("out-" + l.id);
      if (l.kind === "prison") {
        var r = el("reach-" + l.id);
        var e = el("effect-" + l.id);
        if (r) r.value = s.reach;
        if (e) e.value = s.effect;
        if (out) out.textContent = s.reach + "% reach · " + s.effect.toFixed(1) + " pp";
      } else {
        var red = el("reduction-" + l.id);
        if (red) red.value = s.reduction;
        if (out) out.textContent = s.reduction + "% fewer";
      }
    });
    // preset buttons
    Array.prototype.forEach.call(document.querySelectorAll(".preset-btn"), function (b) {
      var on = b.getAttribute("data-preset") === activePreset;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  // Thin wrapper over window.PB_MODEL.staticImpact so the browser, the Node tests,
  // and the Facility Simulation share one implementation of the static math.
  function compute() {
    return PB.staticImpact({ model: M, levers: D.levers }, { policy: state.policy, levers: state.levers });
  }

  function renderResults(r) {
    var fewer = r.totalReduction;
    var pctFewer = (fewer / M.baselineConfined) * 100;

    el("resultKpis").innerHTML =
      '<div class="kpi">' +
        '<span class="kpi-label">People still confined</span>' +
        '<span class="kpi-value">' + fmtInt(r.remaining) + "</span>" +
        '<span class="kpi-sub">vs. ' + fmtInt(M.baselineConfined) + " today (nearly 2 million)</span>" +
      "</div>" +
      '<div class="kpi light">' +
        '<span class="kpi-label">Fewer people confined</span>' +
        '<span class="kpi-value">' + fmtInt(fewer) + "</span>" +
        '<span class="kpi-sub">' + (fewer > 0 ? "−" + nf1.format(pctFewer) + "% from today" : "No reduction with these settings") + "</span>" +
      "</div>" +
      '<div class="kpi light">' +
        '<span class="kpi-label">AI-attributable reduction</span>' +
        '<span class="kpi-value">' + fmtInt(r.aiDirectBeds) + "</span>" +
        '<span class="kpi-sub">' + (r.totalReduction > 0 ? Math.round(r.aiShare * 100) + "% of the total reduction" : "—") + '</span>' +
      "</div>" +
      '<div class="kpi teal">' +
        '<span class="kpi-label">Indicative savings</span>' +
        '<span class="kpi-value">' + fmtMoneyB(r.savingsTotal) + "</span>" +
        '<span class="kpi-sub">per year · ' + fmtMoneyB(r.savingsAI) + " from AI levers directly · not net of costs</span>" +
      "</div>";
  }

  function renderScenarioChart(r) {
    var MAX = 2050000;
    var liveDelta = r.totalReduction;
    var livePct = (liveDelta / M.baselineConfined) * 100;
    var rows = [
      { label: "Today", value: M.baselineConfined, cls: "ref", meta: "baseline" },
      { label: "Status-quo trajectory (2030)", value: 1938000, cls: "warn", meta: "+38,000 (+2.0%)" },
      { label: "AI at full power, no reform", value: 1770917, cls: "ref", meta: "−129,083 (−6.8%)" },
      { label: "Your scenario", value: r.remaining, cls: "live", live: true, meta: (liveDelta > 0 ? "−" + fmtInt(liveDelta) + " (" + fmtPct(livePct) + ")" : "no change") },
      { label: "Transform (10-year, 2035)", value: 1200917, cls: "good", meta: "−699,083 (−36.8%)" }
    ];
    el("scenarioChart").innerHTML = rows.map(function (row) {
      return (
        '<div class="hbar' + (row.live ? " is-live" : "") + '">' +
          '<div class="hbar-head">' +
            '<span class="hbar-label">' + esc(row.label) + "</span>" +
            '<span class="hbar-value">' + fmtInt(row.value) + '<span class="hbar-meta">' + esc(row.meta) + "</span></span>" +
          "</div>" +
          '<div class="hbar-track"><div class="hbar-fill ' + row.cls + '" style="width:' + ((row.value / MAX) * 100).toFixed(2) + '%"></div></div>' +
        "</div>"
      );
    }).join("");
  }

  function renderLeverBreakdown(r) {
    var items = r.levers.slice().sort(function (a, b) { return b.beds - a.beds; });
    var max = 1;
    items.forEach(function (x) { if (x.beds > max) max = x.beds; });
    var colors = { education: "#0e6b62", reentry: "#19a396", records: "#3f6ba3", pretrial: "#a85a06" };

    el("leverBreakdown").innerHTML = items.map(function (x) {
      var l = x.lever;
      var detail;
      if (l.kind === "prison") {
        detail = x.state.reach + "% reached × " + x.state.effect.toFixed(1) + " pp = " + fmtInt(x.avoidedReturns) + " fewer returns/yr × " + M.avgStayYears + " yrs";
      } else {
        detail = x.state.reduction + "% of " + fmtInt(M.pretrialDetained) + " people held pretrial";
      }
      return hbar({
        label: l.name,
        valueText: fmtBeds(x.beds) + " beds",
        pct: (x.beds / max) * 100,
        color: colors[l.id] || "#0e6b62",
        note: detail
      });
    }).join("");

    el("modelSavingsNote").innerHTML =
      "At these settings, the total reduction is <strong>" + fmtInt(r.totalReduction) + " people</strong> " +
      "(" + fmtPct((r.totalReduction / M.baselineConfined) * 100) + " of today's confined population). " +
      "AI levers directly account for <strong>" + fmtInt(r.aiDirectBeds) + "</strong> of that " +
      "(" + (r.totalReduction > 0 ? Math.round(r.aiShare * 100) + "%" : "—") + "). " +
      "Indicative annual corrections savings: <strong>" + fmtMoneyB(r.savingsTotal) + "</strong>, of which " +
      fmtMoneyB(r.savingsAI) + " is attributable to the AI levers. Uses " + fmtInt(COST_PER_BED) +
      " per person-year (corrections spending ÷ confined population) — an average, not a marginal cost.";
  }

  function renderWaterfall(r) {
    var host = el("waterfallChart");
    if (!host) return;
    var W = 840, H = 350, padL = 10, padR = 10, padT = 42, padB = 62;
    var plotBottom = H - padB;
    var plotH = plotBottom - padT;
    var MAX = 2000000;
    var names = { education: "AI education", reentry: "Reentry navigator", records: "Record clearance", pretrial: "Pretrial reduction" };
    var colors = { education: "#19a396", reentry: "#3f6ba3", records: "#6b97d6", pretrial: "#d07a14" };

    function y(v) { return plotBottom - (v / MAX) * plotH; }
    function kfmt(v) {
      if (v >= 1000000) return (v / 1000000).toFixed(2) + "M";
      if (v >= 100000) return Math.round(v / 1000) + "k";
      if (v >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, "") + "k";
      return String(Math.round(v));
    }
    function full(v) { return Math.round(v).toLocaleString("en-US"); }

    var steps = [];
    steps.push({ label: "Today", tip: "Today \u2014 people confined", kind: "total", value: M.baselineConfined, color: "#161d24" });
    var cursor = M.baselineConfined;
    steps.push({ label: "Policy reform", tip: "Policy & system reform \u2014 " + full(r.policyBeds) + " fewer people", kind: "drop", from: cursor, to: cursor - r.policyBeds, delta: r.policyBeds, color: "#0c6e63" });
    cursor -= r.policyBeds;
    r.levers.forEach(function (x) {
      steps.push({
        label: names[x.lever.id] || x.lever.name,
        tip: x.lever.name + " \u2014 " + full(x.beds) + " fewer beds",
        kind: "drop", from: cursor, to: cursor - x.beds, delta: x.beds,
        color: colors[x.lever.id] || "#19a396"
      });
      cursor -= x.beds;
    });
    steps.push({ label: "Under this plan", tip: "Remaining confined population \u2014 " + full(cursor), kind: "total", value: cursor, color: "#0c6e63" });

    var n = steps.length, gap = 12;
    var barW = (W - padL - padR - gap * (n - 1)) / n;
    function x(i) { return padL + i * (barW + gap); }

    var out = [];
    out.push('<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Waterfall chart: ' + full(M.baselineConfined) + " people confined today; policy reform removes " + full(r.policyBeds) + "; the four AI levers remove " + full(r.aiDirectBeds) + "; " + full(r.remaining) + ' people remain confined.">');
    var yTop = y(M.baselineConfined);
    out.push('<line x1="' + padL + '" y1="' + yTop.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yTop.toFixed(1) + '" stroke="#cbc3b4" stroke-width="1" stroke-dasharray="4 4"/>');
    out.push('<line x1="' + padL + '" y1="' + plotBottom + '" x2="' + (W - padR) + '" y2="' + plotBottom + '" stroke="#9a9284" stroke-width="1"/>');
    out.push('<text x="' + (W - padR) + '" y="' + (yTop - 8).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#5f6d77" font-family="Consolas, monospace" letter-spacing="0.6">TODAY \u00b7 1,900,000 CONFINED</text>');

    var prevLevelEnd = null;
    steps.forEach(function (s, i) {
      var bx = x(i), cx = bx + barW / 2;
      var levelStart = s.kind === "total" ? y(s.value) : y(s.from);
      var levelEnd = s.kind === "total" ? y(s.value) : y(s.to);
      if (i > 0 && prevLevelEnd !== null) {
        out.push('<line x1="' + (x(i - 1) + barW).toFixed(1) + '" y1="' + prevLevelEnd.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + levelStart.toFixed(1) + '" stroke="#b6ae9f" stroke-width="1" stroke-dasharray="3 3"/>');
      }
      if (s.kind === "total") {
        out.push('<g><title>' + esc(s.tip) + "</title>");
        out.push('<rect x="' + bx.toFixed(1) + '" y="' + levelStart.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + (plotBottom - levelStart).toFixed(1) + '" rx="4" fill="' + s.color + '"/>');
        out.push('<text x="' + cx.toFixed(1) + '" y="' + (levelStart - 11).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#10161b" font-family="Palatino Linotype, Georgia, serif">' + kfmt(s.value) + "</text></g>");
      } else {
        var bottom = levelEnd;
        if (bottom - levelStart < 3) bottom = levelStart + 3;
        out.push('<g><title>' + esc(s.tip) + "</title>");
        out.push('<rect x="' + bx.toFixed(1) + '" y="' + levelStart.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + (bottom - levelStart).toFixed(1) + '" rx="3" fill="' + s.color + '"/>');
        out.push('<text x="' + cx.toFixed(1) + '" y="' + (levelStart - 9).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + s.color + '" font-family="Consolas, monospace">\u2212' + kfmt(s.delta) + "</text></g>");
      }
      out.push('<text x="' + cx.toFixed(1) + '" y="' + (plotBottom + 22).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#10161b" font-family="Segoe UI, system-ui, sans-serif">' + esc(s.label) + "</text>");
      prevLevelEnd = levelEnd;
    });
    out.push("</svg>");
    host.innerHTML = out.join("");

    var note = el("waterfallNote");
    if (note) {
      note.innerHTML =
        "Your settings: policy reform removes <strong>" + fmtInt(r.policyBeds) + "</strong> people; the four AI levers together remove <strong>" + fmtInt(r.aiDirectBeds) + "</strong>" +
        (r.totalReduction > 0 ? " \u2014 " + Math.round(r.aiShare * 100) + "% of the total reduction." : ".") +
        " Labels are rounded for legibility; exact figures are in the KPIs above.";
    }
  }

  function renderLeverTable(r) {
    var map = {};
    r.levers.forEach(function (x) { map[x.lever.id] = x; });
    var rows = D.levers.map(function (l) {
      var x = map[l.id];
      var scale = l.kind === "prison"
        ? x.state.reach + "% reach × " + x.state.effect.toFixed(1) + " pp"
        : x.state.reduction + "% pretrial reduction";
      return (
        "<tr>" +
          "<td>" + esc(l.name) + "</td>" +
          '<td class="num">' + esc(scale) + "</td>" +
          '<td class="num">' + fmtBeds(x.beds) + "</td>" +
          "<td>" + esc(l.evidence) + "</td>" +
        "</tr>"
      );
    }).join("");
    el("leverTable").innerHTML =
      '<div class="table-scroll"><table class="mini-table">' +
        '<thead><tr><th scope="col">Lever</th><th scope="col" class="num">Your scale</th><th scope="col" class="num">Beds</th><th scope="col">Evidence anchor</th></tr></thead>' +
        "<tbody>" + rows + "</tbody>" +
      "</table></div>";
  }

  function renderModelNotes() {
    var notes = D.model.notes.slice();
    notes.push("Policy reform ambition is subtracted from the baseline first; direct AI beds are then subtracted. Double counting is possible around the edges, but the direction (policy drives most of the reduction) is robust.");
    el("modelNotes").innerHTML = notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
  }

  function computeAndRender() {
    var r = compute();
    if (activePreset == null) {
      activePreset = currentMatchesPreset();
      // refresh preset highlight without rewriting slider values
      Array.prototype.forEach.call(document.querySelectorAll(".preset-btn"), function (b) {
        var on = b.getAttribute("data-preset") === activePreset;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    // sync outputs
    el("policyOut").textContent = state.policy + "%";
    D.levers.forEach(function (l) {
      var s = state.levers[l.id];
      var out = el("out-" + l.id);
      if (!out) return;
      if (l.kind === "prison") out.textContent = s.reach + "% reach · " + s.effect.toFixed(1) + " pp";
      else out.textContent = s.reduction + "% fewer";
    });
    renderResults(r);
    renderScenarioChart(r);
    renderLeverBreakdown(r);
    renderWaterfall(r);
    renderLeverTable(r);
  }

  // presets UI
  el("presetButtons").innerHTML = D.presets.map(function (p) {
    return '<button type="button" class="preset-btn" data-preset="' + p.id + '" title="' + esc(p.description) + '">' + esc(p.label) + "</button>";
  }).join("");

  buildSliderControls();
  el("presetButtons").addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".preset-btn") : null;
    if (!btn) return;
    var id = btn.getAttribute("data-preset");
    for (var i = 0; i < D.presets.length; i++) if (D.presets[i].id === id) applyPreset(D.presets[i]);
  });
  el("resetModel").addEventListener("click", function () {
    for (var i = 0; i < D.presets.length; i++) if (D.presets[i].id === "reform") applyPreset(D.presets[i]);
  });

  renderModelNotes();
  applyPreset(D.presets[2]); // Reform + AI (the agenda)

  /* ---------- Dynamic simulator: 20-year stock-flow model ---------- */

  var DEFAULT_MACRO = { aiAcceleration: 0.4, postLaborAdoption: 0.1, scientificProgress: 0.2, surveillanceExpansion: 0.1 };
  var ZERO_MACRO = { aiAcceleration: 0, postLaborAdoption: 0, scientificProgress: 0, surveillanceExpansion: 0 };
  state.macro = { aiAcceleration: 0.4, postLaborAdoption: 0.1, scientificProgress: 0.2, surveillanceExpansion: 0.1 };

  function zeroLevers() {
    var o = {};
    D.levers.forEach(function (l) {
      if (l.kind === "prison") o[l.id] = { reach: 0, effect: 0 };
      else o[l.id] = { reduction: 0 };
    });
    return o;
  }

  function presetById(id) {
    for (var i = 0; i < D.presets.length; i++) if (D.presets[i].id === id) return D.presets[i];
    return null;
  }

  function macroByScenario(id) {
    for (var i = 0; i < D.macroScenarios.length; i++) if (D.macroScenarios[i].id === id) return D.macroScenarios[i];
    return null;
  }

  function macroOfScenario(sc) {
    return {
      aiAcceleration: sc.aiAcceleration,
      postLaborAdoption: sc.postLaborAdoption,
      scientificProgress: sc.scientificProgress,
      surveillanceExpansion: sc.surveillanceExpansion
    };
  }

  // Year 0 is today's 1.9M confined; then one annual step per year for 20 years.
  // Thin wrapper over window.PB_MODEL.simulateDynamics (single source of truth).
  function simulate(params) {
    params = params || {};
    var macro = params.macro || state.macro || DEFAULT_MACRO;
    var policy = params.policy != null ? params.policy : state.policy;
    var levers = params.levers || state.levers;
    return PB.simulateDynamics({ dynamics: D.dynamics, levers: D.levers }, { macro: macro, policy: policy, levers: levers });
  }

  function baselineRows() {
    return simulate({ macro: ZERO_MACRO, policy: 0, levers: zeroLevers() });
  }

  // Each force is tested alone, at strong adoption, against the doing-nothing baseline.
  function forceImpact() {
    var years = D.dynamics.simYears;
    var baseEnd = baselineRows()[years].total;
    var defs = [
      { label: "Post-labor economics (money abundance)", detail: "at 90% adoption", macro: { postLaborAdoption: 0.9 }, levers: zeroLevers(), policy: 0 },
      { label: "Policy reform (sentencing, bail, parole)", detail: "at 30% reform", macro: ZERO_MACRO, levers: zeroLevers(), policy: 30 },
      { label: "AI acceleration", detail: "at 80% acceleration on central AI levers", macro: { aiAcceleration: 0.8 }, levers: leversForMode("central"), policy: 0 },
      { label: "Scientific progress (health treatment)", detail: "at 50% progress", macro: { scientificProgress: 0.5 }, levers: zeroLevers(), policy: 0 },
      { label: "Surveillance expansion (hardens system)", detail: "at 80% expansion", macro: { surveillanceExpansion: 0.8 }, levers: zeroLevers(), policy: 0 }
    ];
    var items = defs.map(function (d) {
      var macro = {
        aiAcceleration: d.macro.aiAcceleration || 0,
        postLaborAdoption: d.macro.postLaborAdoption || 0,
        scientificProgress: d.macro.scientificProgress || 0,
        surveillanceExpansion: d.macro.surveillanceExpansion || 0
      };
      var rows = simulate({ macro: macro, levers: d.levers, policy: d.policy });
      var end = rows[rows.length - 1].total;
      return { label: d.label, detail: d.detail, effect: baseEnd - end, end: end }; // positive effect = fewer people confined
    });
    items.sort(function (x, y) { return Math.abs(y.effect) - Math.abs(x.effect); });
    return { items: items, baseEnd: baseEnd };
  }

  function currentMacroScenario() {
    for (var i = 0; i < D.macroScenarios.length; i++) {
      var sc = D.macroScenarios[i];
      if (Math.abs(state.policy - sc.policy) > 0.001) continue;
      if (Math.abs(state.macro.aiAcceleration - sc.aiAcceleration) > 0.001) continue;
      if (Math.abs(state.macro.postLaborAdoption - sc.postLaborAdoption) > 0.001) continue;
      if (Math.abs(state.macro.scientificProgress - sc.scientificProgress) > 0.001) continue;
      if (Math.abs(state.macro.surveillanceExpansion - sc.surveillanceExpansion) > 0.001) continue;
      if (!leversMatchMode(sc.use)) continue;
      return sc.id;
    }
    return null;
  }

  var SIM_SLIDERS = [
    { key: "policy", name: "Policy reform", min: 0, max: 40, step: 1, fmt: function (v) { return Math.round(v) + "%"; },
      help: "Sentencing, parole, diversion, and bail reform. Shared with the policy slider in Section 13." },
    { key: "aiAcceleration", name: "AI acceleration", min: 0, max: 1, step: 0.1, fmt: function (v) { return Math.round(v * 100) + "%"; },
      help: "Scales up the AI levers from Section 13 over the horizon — up to 1.6× at 100%." },
    { key: "postLaborAdoption", name: "Post-labor economics", min: 0, max: 1, step: 0.1, fmt: function (v) { return Math.round(v * 100) + "%"; },
      help: "Money abundance decouples survival from wage labor, cutting economically driven admissions (up to −30%)." },
    { key: "scientificProgress", name: "Scientific progress", min: 0, max: 1, step: 0.1, fmt: function (v) { return Math.round(v * 100) + "%"; },
      help: "Better addiction and mental-health treatment reduce returns to prison (up to −20% return rate)." },
    { key: "surveillanceExpansion", name: "Surveillance expansion", min: 0, max: 1, step: 0.1, fmt: function (v) { return Math.round(v * 100) + "%"; },
      help: "Efficiency AI that hardens the system and raises returns (up to +15%). A red line, not a goal." }
  ];

  function simSliderValue(key) {
    return key === "policy" ? state.policy : state.macro[key];
  }

  function buildSimControls() {
    var host = el("simControls");
    if (!host) return;
    var html = '<div class="sim-presets"><span class="sim-presets-label">Load scenario</span>';
    D.macroScenarios.forEach(function (sc) {
      html += '<button type="button" class="sim-preset-btn" data-scenario="' + esc(sc.id) + '" title="' + esc(sc.description) + '" aria-pressed="false">' + esc(sc.label) + "</button>";
    });
    html += '</div><div class="sim-sliders">';
    SIM_SLIDERS.forEach(function (d) {
      html +=
        '<div class="sim-slider-block">' +
          '<div class="sim-slider-head"><label class="sim-slider-name" for="simslider-' + d.key + '">' + esc(d.name) + '</label><span class="sim-slider-val" id="simval-' + d.key + '"></span></div>' +
          '<input type="range" id="simslider-' + d.key + '" data-key="' + d.key + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" aria-label="' + esc(d.name) + '">' +
          '<p class="sim-slider-help">' + esc(d.help) + '</p>' +
        '</div>';
    });
    html += '</div><p class="sim-basis" id="simBasis"></p>';
    host.innerHTML = html;

    Array.prototype.forEach.call(host.querySelectorAll(".sim-preset-btn"), function (b) {
      b.addEventListener("click", function () { applyMacroScenario(b.getAttribute("data-scenario")); });
    });
    Array.prototype.forEach.call(host.querySelectorAll('input[type="range"]'), function (r) {
      r.addEventListener("input", function () {
        var key = r.getAttribute("data-key");
        var v = Number(r.value);
        if (key === "policy") {
          state.policy = v;
          activePreset = null;
          syncControls();
          computeAndRender();
        } else {
          state.macro[key] = v;
          renderSim();
        }
      });
    });
  }

  function applyMacroScenario(id) {
    var sc = macroByScenario(id);
    if (!sc) return;
    state.policy = sc.policy;
    setLeversByMode(sc.use);
    state.macro = macroOfScenario(sc);
    activePreset = currentMatchesPreset();
    syncControls();
    computeAndRender();
  }

  function syncSimControls() {
    SIM_SLIDERS.forEach(function (d) {
      var v = simSliderValue(d.key);
      var r = el("simslider-" + d.key);
      if (r) r.value = v;
      var o = el("simval-" + d.key);
      if (o) o.textContent = d.fmt(v);
    });
    var active = currentMacroScenario();
    Array.prototype.forEach.call(document.querySelectorAll("#simControls .sim-preset-btn"), function (b) {
      var on = b.getAttribute("data-scenario") === active;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var basis = el("simBasis");
    if (basis) {
      var p = activePreset ? presetById(activePreset) : null;
      var mode = p ? null : aiLeverStrength();
      var modeText = { low: "low-strength", central: "central", high: "high-strength" };
      var leverText = p ? "the “" + p.label + "” preset in Section 13"
        : mode ? "the " + modeText[mode] + " AI lever settings in Section 13"
        : "your custom AI lever settings in Section 13";
      basis.innerHTML = "<strong>AI levers in your scenario:</strong> " + esc(leverText) + " (correctional education, reentry navigation, record clearance, pretrial reduction). Policy reform slider is shared with Section 13.";
    }
  }

  // Which lever strength (low | central | high) state.levers matches, ignoring policy.
  function aiLeverStrength() {
    var modes = ["low", "central", "high"];
    for (var i = 0; i < modes.length; i++) if (leversMatchMode(modes[i])) return modes[i];
    return null;
  }

  function simLineColor(id) {
    var map = { live: "#0c6e63", statusquo: "#a92c1f", reform: "#3f6ba3", transform: "#19b3a4", postlabor: "#a85a06", surveillance: "#5f6d77" };
    return map[id] || "#5f6d77";
  }
  function simLineWidth(id) { return id === "live" ? 3 : 2; }

  function renderSimChart() {
    var host = el("simChart");
    if (!host) return;
    var Dy = D.dynamics;
    var years = Dy.simYears;

    var series = [];
    series.push({ id: "live", label: "Your scenario", rows: simulate() });
    D.macroScenarios.forEach(function (sc) {
      series.push({
        id: sc.id,
        label: sc.label,
        rows: simulate({ macro: macroOfScenario(sc), policy: sc.policy, levers: leversForMode(sc.use) })
      });
    });

    var maxPop = 0;
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.total > maxPop) maxPop = r.total; }); });
    var yStep = 500000;
    var YMAX = Math.ceil(maxPop / yStep) * yStep;
    if (YMAX < 500000) YMAX = 500000;

    var W = Math.max(300, host.clientWidth || 900);
    var H = 340;
    var padL = 52, padR = 22, padT = 28, padB = 46;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xp(year) { return padL + (year / years) * plotW; }
    function yp(val) { return padB + plotH - (val / YMAX) * plotH; }

    var out = [];
    out.push('<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true" focusable="false">');
    // y gridlines and labels
    for (var g = 0; g <= YMAX; g += yStep) {
      var yy = yp(g);
      out.push('<line x1="' + padL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yy.toFixed(1) + '" stroke="' + (g === 0 ? "#b6ae9f" : "#e6dfd0") + '" stroke-width="1"/>');
      out.push('<text x="' + (padL - 8) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#5f6d77" font-family="Consolas, monospace">' + (g === 0 ? "0" : (g / 1000000) + "M") + "</text>");
    }
    // x ticks and labels
    [0, 5, 10, 15, 20].forEach(function (g) {
      var xx = xp(g);
      out.push('<line x1="' + xx.toFixed(1) + '" y1="' + (yp(0) - 4).toFixed(1) + '" x2="' + xx.toFixed(1) + '" y2="' + yp(0).toFixed(1) + '" stroke="#b6ae9f" stroke-width="1"/>');
      out.push('<text x="' + xx.toFixed(1) + '" y="' + (yp(0) + 18).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#5f6d77" font-family="Consolas, monospace">' + (g === 0 ? "today" : "+" + g + "y") + "</text>");
    });

    // named scenarios first (dashed), live scenario last (solid, on top)
    var ordered = series.slice().sort(function (x, y2) { return (x.id === "live" ? 1 : 0) - (y2.id === "live" ? 1 : 0); });
    ordered.forEach(function (s) {
      var color = simLineColor(s.id);
      var width = simLineWidth(s.id);
      var pts = s.rows.map(function (r) { return xp(r.year).toFixed(1) + "," + yp(r.total).toFixed(1); }).join(" ");
      var isLive = s.id === "live";
      out.push('<polyline fill="none" stroke="' + color + '" stroke-width="' + width + '"' + (isLive ? "" : ' stroke-dasharray="5 4" stroke-opacity="0.8"') + ' points="' + pts + '"/>');
      if (isLive) {
        var last = s.rows[s.rows.length - 1];
        var lx = xp(last.year), ly = yp(last.total);
        out.push('<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="4" fill="' + color + '"/>');
        out.push('<text x="' + (lx - 8).toFixed(1) + '" y="' + (ly - 9).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="700" fill="' + color + '" stroke="var(--paper)" stroke-width="3" paint-order="stroke" font-family="Consolas, monospace">' + fmtInt(last.total) + "</text>");
      }
    });
    out.push("</svg>");
    host.innerHTML = out.join("");

    var leg = el("simLegend");
    if (leg) {
      leg.innerHTML = series.map(function (s) {
        var last = s.rows[s.rows.length - 1];
        var isLive = s.id === "live";
        var dash = isLive ? "" : ' stroke-dasharray="4 3"';
        return (
          '<span class="sim-legend-item' + (isLive ? " is-live" : "") + '">' +
            '<svg width="20" height="14" aria-hidden="true"><line x1="1" y1="7" x2="19" y2="7" stroke="' + simLineColor(s.id) + '" stroke-width="' + simLineWidth(s.id) + '"' + dash + ' stroke-linecap="round"/></svg>' +
            '<span class="sim-legend-label">' + esc(s.label) + '</span>' +
            '<span class="sim-legend-val">' + fmtInt(last.total) + '</span>' +
          "</span>"
        );
      }).join("");
    }
  }

  function renderForceImpactChart() {
    var host = el("forceImpactChart");
    var note = el("forceImpactNote");
    if (!host) return;
    var result = forceImpact();
    var effects = result.items;
    var maxAbs = 0;
    effects.forEach(function (e) { if (Math.abs(e.effect) > maxAbs) maxAbs = Math.abs(e.effect); });
    if (maxAbs < 1) maxAbs = 1;

    host.innerHTML = effects.map(function (e) {
      var reduces = e.effect > 0;
      var widthPct = Math.min(50, (Math.abs(e.effect) / maxAbs) * 50);
      var dir = reduces ? "down" : "up";
      return (
        '<div class="force-row">' +
          '<div class="force-head">' +
            '<span class="force-name">' + esc(e.label) + '</span>' +
            '<span class="force-value ' + dir + '">' + (reduces ? "−" : "+") + fmtInt(Math.abs(e.effect)) + ' <span class="force-unit">people</span></span>' +
          '</div>' +
          '<div class="force-track" title="' + esc(e.detail) + '">' +
            '<span class="force-zero" aria-hidden="true"></span>' +
            '<span class="force-bar ' + dir + '" style="' + (reduces ? "right:50%;" : "left:50%;") + 'width:' + widthPct.toFixed(2) + '%"></span>' +
          '</div>' +
          '<span class="force-detail">' + esc(e.detail) + '</span>' +
        '</div>'
      );
    }).join("") +
    '<div class="force-scale" aria-hidden="true"><span>← reduces confinement</span><span>no change</span><span>increases confinement →</span></div>';

    if (note) {
      var top = effects[0];
      var topDir = top.effect > 0 ? "reduces" : "increases";
      note.innerHTML = "<strong>Read it this way:</strong> " + esc(top.label) + " is the single biggest force — at strong adoption (" + esc(top.detail) + ") it " + topDir +
        " the 20-year confined population by about <strong>" + fmtInt(Math.abs(top.effect)) + "</strong> people compared with doing nothing. " +
        "Bars extending left reduce confinement; bars extending right increase it. Each force is tested alone against the same doing-nothing baseline (" + fmtInt(result.baseEnd) + " confined after 20 years).";
    }
  }

  function renderProposalGrid() {
    var host = el("proposalGrid");
    if (!host) return;
    var items = D.proposalPriorities.slice().sort(function (a, b) { return a.rank - b.rank; });
    host.innerHTML = items.map(function (p) {
      return (
        '<article class="proposal-card rank-' + p.rank + '">' +
          '<div class="proposal-head">' +
            '<span class="proposal-rank">#' + p.rank + "</span>" +
            '<h3>' + esc(p.title) + "</h3>" +
            '<span class="proposal-conf conf-' + p.confidence + '">' + esc(p.confidence) + " confidence</span>" +
          "</div>" +
          '<p class="proposal-what"><strong>What to do.</strong> ' + esc(p.what) + "</p>" +
          '<p class="proposal-metric"><strong>Metric to watch.</strong> ' + esc(p.metric) + "</p>" +
          '<p class="proposal-target"><strong>Target.</strong> ' + esc(p.target) + "</p>" +
          '<p class="proposal-why"><strong>Why this matters.</strong> ' + esc(p.why) + "</p>" +
        "</article>"
      );
    }).join("");
  }

  function renderGlossary() {
    var host = el("glossaryGrid");
    if (!host) return;
    host.innerHTML = D.glossary.map(function (g) {
      return (
        '<div class="glossary-item">' +
          '<strong>' + esc(g.term) + "</strong>" +
          "<span>" + esc(g.plain) + "</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderDecisionReadout() {
    var host = el("decisionReadout");
    if (!host) return;
    var years = D.dynamics.simYears;
    var baseEnd = baselineRows()[years].total;
    var liveEnd = simulate()[years].total;
    var delta = baseEnd - liveEnd; // positive = fewer people confined than doing nothing
    var pct = baseEnd > 0 ? (delta / baseEnd) * 100 : 0;
    var top = forceImpact().items[0];
    var macro = state.macro || DEFAULT_MACRO;
    var aiPreset = activePreset ? presetById(activePreset) : null;
    var leverStrength = aiPreset ? null : aiLeverStrength();
    var aiLabel = aiPreset ? aiPreset.label : leverStrength ? leverStrength + "-strength (Section 13)" : "custom";
    var deltaLabel = delta > 0 ? "fewer than doing nothing" : delta < 0 ? "more than doing nothing" : "same as doing nothing";

    var verdict, vclass;
    if (delta > 0) {
      verdict = "Your scenario reduces confinement by " + fmtInt(delta) + " people (" + pct.toFixed(1) + "%) after 20 years versus doing nothing.";
      vclass = "good";
    } else if (delta < 0) {
      verdict = "Your scenario leaves " + fmtInt(-delta) + " more people confined (" + pct.toFixed(1) + "%) after 20 years than doing nothing.";
      vclass = "bad";
    } else {
      verdict = "Your scenario holds the line versus doing nothing.";
      vclass = "neutral";
    }

    var html =
      '<div class="decision-stat"><span class="decision-value">' + fmtInt(liveEnd) + '</span><span class="decision-label">people confined after 20 years (your scenario)</span></div>' +
      '<div class="decision-stat"><span class="decision-value ' + (delta > 0 ? "good" : delta < 0 ? "bad" : "") + '">' + (delta > 0 ? "−" : delta < 0 ? "+" : "") + fmtInt(Math.abs(delta)) + '</span><span class="decision-label">' + deltaLabel + ' (' + fmtInt(baseEnd) + ')</span></div>' +
      '<div class="decision-stat"><span class="decision-value">' + Math.round(state.policy) + '%</span><span class="decision-label">policy reform · AI levers: ' + esc(aiLabel) + '</span></div>' +
      '<div class="decision-verdict ' + vclass + '">' + esc(verdict) + '</div>' +
      '<p class="decision-focus"><strong>Biggest force in the model:</strong> ' + esc(top.label) + ' — at strong adoption it moves the 20-year number by ' + (top.effect > 0 ? "−" : "+") + fmtInt(Math.abs(top.effect)) + ' people on its own. Your mix: policy ' + Math.round(state.policy) + '%, AI acceleration ' + Math.round(macro.aiAcceleration * 100) + '%, post-labor ' + Math.round(macro.postLaborAdoption * 100) + '%, scientific progress ' + Math.round(macro.scientificProgress * 100) + '%, surveillance expansion ' + Math.round(macro.surveillanceExpansion * 100) + '%.' +
      (macro.surveillanceExpansion > 0.3 ? ' <span class="warn-tag">Warning:</span> high surveillance expansion raises returns and can erase gains — consider lowering it.' : '') +
      '</p>';
    host.innerHTML = html;
  }

  function renderProgressTracker() {
    var host = el("projYear20");
    if (!host) return;
    var years = D.dynamics.simYears;
    var target = 950000; // half of 1.9M confined
    var rows = simulate();
    var last = rows[rows.length - 1];
    var baseEnd = baselineRows()[years].total;
    var liveEnd = last.total;
    var progressToGoal = target > 0 ? Math.round(((D.dynamics.prisonStock0 + D.dynamics.jailStock0) - liveEnd) / ((D.dynamics.prisonStock0 + D.dynamics.jailStock0) - target) * 100) : 0;
    if (progressToGoal > 100) progressToGoal = 100;
    if (progressToGoal < 0) progressToGoal = 0;

    // Year 20 flow metrics (from last year of simulation)
    var S = D.dynamics.prisonStock0;
    var macro = state.macro || DEFAULT_MACRO;
    var aiAccel = macro.aiAcceleration == null ? 0 : macro.aiAcceleration;
    var postLabor = macro.postLaborAdoption == null ? 0 : macro.postLaborAdoption;
    var scientific = macro.scientificProgress == null ? 0 : macro.scientificProgress;
    var surveillance = macro.surveillanceExpansion == null ? 0 : macro.surveillanceExpansion;
    var policy = state.policy != null ? state.policy : 0;
    var levers = state.levers;
    var T = D.dynamics.T, A = D.dynamics.A, newShare = D.dynamics.newShare, baseRR = D.dynamics.baseReturnRate;
    var aiScale = 1 + aiAccel * (years > 1 ? (years - 1) / (years - 1) : 0) * (D.dynamics.aiMaxMultiplier - 1);
    if (aiScale < 1) aiScale = 1;
    if (aiScale > D.dynamics.aiMaxMultiplier) aiScale = D.dynamics.aiMaxMultiplier;
    var postCut = postLabor * D.dynamics.postLaborMaxNewCommitmentCut;
    var sciCut = scientific * D.dynamics.scientificMaxReturnRateCut;
    var surveilAdd = surveillance * D.dynamics.surveillanceMaxReturnRateAdd;
    var effRR = baseRR * (1 - sciCut) * (1 + surveilAdd);
    var newCommit = A * newShare * (1 - policy / 100) * (1 - postCut);
    var aiAvoided = 0;
    D.levers.forEach(function (l) {
      if (l.kind !== "prison") return;
      var s = levers[l.id] || {};
      var reach = (s.reach == null ? l.central.reach : s.reach) * aiScale;
      var effect = (s.effect == null ? l.central.effect : s.effect) * aiScale;
      if (reach < l.bounds.reach[0]) reach = l.bounds.reach[0];
      if (reach > l.bounds.reach[1]) reach = l.bounds.reach[1];
      if (effect < l.bounds.effect[0]) effect = l.bounds.effect[0];
      if (effect > l.bounds.effect[1]) effect = l.bounds.effect[1];
      aiAvoided += A * (reach / 100) * (effect / 100);
    });
    var baselineReturns = (S / T) * effRR;
    var actualReturns = Math.max(0, baselineReturns - aiAvoided);
    var exits = S / T;
    var netChange = newCommit + actualReturns - exits;

    var year20Host = el("projYear20");
    var barHost = el("projBar");
    var noteHost = el("projNote");
    var statusHost = el("projStatus");
    var detailHost = el("projDetail");
    var netHost = el("projNet");
    var netNoteHost = el("projNetNote");
    var retRateHost = el("projReturnRate");
    var retNoteHost = el("projReturnNote");

    if (year20Host) year20Host.textContent = fmtInt(Math.round(liveEnd));
    if (barHost) barHost.style.width = progressToGoal + "%";
    if (noteHost) noteHost.textContent = progressToGoal + "% of the way to the goal (" + fmtInt(Math.round(target)) + " people)";

    var solved = liveEnd <= target;
    if (statusHost) {
      if (solved) {
        statusHost.textContent = "ON TRACK — goal reached";
        statusHost.className = "sim-progress-status on-track";
      } else if (netChange < 0) {
        statusHost.textContent = "MOVING RIGHT DIRECTION";
        statusHost.className = "sim-progress-status on-track";
      } else if (netChange === 0) {
        statusHost.textContent = "HOLDING THE LINE";
        statusHost.className = "sim-progress-status on-track";
      } else {
        statusHost.textContent = "OFF TRACK — population rising";
        statusHost.className = "sim-progress-status off-track";
      }
    }

    var detailText = "Starts at " + fmtInt(Math.round(D.dynamics.prisonStock0 + D.dynamics.jailStock0)) + ". Year 20: " + fmtInt(Math.round(liveEnd)) + ". Goal: " + fmtInt(Math.round(target)) + ".";
    if (!solved && netChange >= 0) detailText += " Population is not declining — increase policy reform or AI levers.";
    if (detailHost) detailHost.textContent = detailText;

    if (netHost) netHost.textContent = fmtInt(Math.round(netChange)) + "/yr";
    if (netNoteHost) {
      netNoteHost.textContent = netChange < 0 ? "Population declining" : netChange > 0 ? "Population growing" : "Population stable";
    }
    if (retRateHost) retRateHost.textContent = Math.round(effRR * 100) + "%";
    if (retNoteHost) retNoteHost.textContent = "of releases come back";

    // Lever impact breakdown
    var leverHost = el("projLeverImpact");
    if (leverHost) {
      var rowsHtml = '<div class="sim-lever-impact-head"><span class="sim-lever-impact-label">Per-lever impact</span></div>';
      var totalAiBeds = 0;
      D.levers.forEach(function (l) {
        var s = levers[l.id] || {};
        var beds = 0;
        if (l.kind === "prison") {
          var reach = (s.reach == null ? l.central.reach : s.reach) * aiScale;
          var effect = (s.effect == null ? l.central.effect : s.effect) * aiScale;
          if (reach < l.bounds.reach[0]) reach = l.bounds.reach[0];
          if (reach > l.bounds.reach[1]) reach = l.bounds.reach[1];
          if (effect < l.bounds.effect[0]) effect = l.bounds.effect[0];
          if (effect > l.bounds.effect[1]) effect = l.bounds.effect[1];
          beds = Math.round(A * (reach / 100) * (effect / 100));
        } else {
          var reduction = (s.reduction == null ? l.central.reduction : s.reduction);
          if (reduction < l.bounds.reduction[0]) reduction = l.bounds.reduction[0];
          if (reduction > l.bounds.reduction[1]) reduction = l.bounds.reduction[1];
          beds = Math.round(D.dynamics.jailStock0 * (reduction / 100));
        }
        totalAiBeds += beds;
        var venue = l.venue || "—";
        var venueLabel = venue === "inside" ? "Inside facility" :
          venue === "inside→community" ? "Inside → Community" :
          venue === "court→community" ? "Court → Community" :
          venue === "court→jail" ? "Court → Jail" : venue;
        rowsHtml += '<div class="sim-lever-row-proj">' +
          '<span class="sim-lever-name-proj"><strong>' + esc(l.name) + '</strong><br><span style="font-size:0.66rem;color:var(--muted);">' + esc(venueLabel) + '</span></span>' +
          '<span class="sim-lever-val-proj">−' + fmtInt(beds) + ' people</span>' +
          '</div>';
      });
      rowsHtml += '<div class="sim-lever-row-proj" style="border-top:2px solid var(--line);margin-top:6px;padding-top:6px;">' +
        '<span class="sim-lever-name-proj"><strong>All AI levers combined</strong></span>' +
        '<span class="sim-lever-val-proj">−' + fmtInt(totalAiBeds) + ' people/yr</span>' +
        '</div>';
      leverHost.innerHTML = rowsHtml;
    }

    // Message box
    var msgHost = el("projMessage");
    if (msgHost) {
      var msg = "";
      if (solved) {
        msg = '<strong>Goal within reach.</strong> Your scenario gets to ' + fmtInt(Math.round(liveEnd)) + ' people by year 20 — at or below the ' + fmtInt(Math.round(target)) + ' target. Keep the mix steady and watch returns.';
      } else if (netChange < 0) {
        msg = '<strong>Declining, but not fast enough.</strong> Population falls by ' + fmtInt(Math.round(-netChange)) + ' people/yr, but won\'t reach ' + fmtInt(Math.round(target)) + ' by year 20. Increase policy reform or AI lever reach.';
      } else if (netChange === 0) {
        msg = '<strong>Holding the line.</strong> Population is stable. Add more levers to start reducing it.';
      } else {
        msg = '<strong>Population rising.</strong> Net change is +' + fmtInt(Math.round(netChange)) + ' people/yr. Reduce surveillance expansion, add policy reform, or increase AI lever reach.';
      }
      msgHost.innerHTML = msg;
    }
  }

  function renderSim() {
    syncSimControls();
    renderSimChart();
    renderForceImpactChart();
    renderDecisionReadout();
    renderProgressTracker();
  }

  buildSimControls();
  renderProposalGrid();
  renderGlossary();

  // Recompute the dynamic simulator whenever the static impact model changes.
  var _computeAndRender = computeAndRender;
  computeAndRender = function () {
    _computeAndRender();
    try { renderSim(); } catch (e) { /* sim render non-fatal */ }
  };

  renderSim();

  var simResizeTimer = null;
  window.addEventListener("resize", function () {
    if (simResizeTimer) clearTimeout(simResizeTimer);
    simResizeTimer = setTimeout(function () {
      simResizeTimer = null;
      renderSimChart();
      renderForceImpactChart();
    }, 150);
  });

  /* ---------- predictions ---------- */

  el("predictionsGrid").innerHTML = D.predictions.map(function (p) {
    var conf = p.confidence.toLowerCase();
    return (
      '<article class="prediction">' +
        '<div class="pred-top">' +
          '<span class="pred-horizon">' + esc(p.horizon) + "</span>" +
          '<span class="conf ' + conf + '">' + esc(p.confidence) + " confidence</span>" +
        "</div>" +
        "<h3>" + esc(p.title) + "</h3>" +
        "<p>" + esc(p.text) + "</p>" +
      "</article>"
    );
  }).join("");

  /* ---------- future forces ---------- */

  el("futureGrid").innerHTML = D.futureFactors.map(function (f) {
    var dirClass = f.direction === "down" ? "dir-down" : "dir-up";
    var confClass = f.confidence === "speculative" ? "conf-spec" : "conf-high";
    return (
      '<article class="future-card' + (f.category === "economics" ? " heads-up" : "") + '">' +
        '<div class="meta-row">' +
          '<span class="meta-chip category">' + esc(f.category) + "</span>" +
          '<span class="meta-chip ' + dirClass + '"><span class="dir-mark dir-mark-' + (f.direction === "down" ? "down" : "up") + '" aria-hidden="true"></span>' + (f.direction === "down" ? "reduces confinement" : "hardens the system") + "</span>" +
          '<span class="meta-chip ' + confClass + '">' + esc(f.confidence) + " confidence</span>" +
        "</div>" +
        "<h3>" + esc(f.title) + "</h3>" +
        '<p class="mechanism"><strong>Mechanism.</strong> ' + esc(f.mechanism) + "</p>" +
        '<p class="impact"><strong>Impact on the statistics.</strong> ' + esc(f.impactOnStats) + "</p>" +
        '<p class="caveat"><strong>Caveat.</strong> ' + esc(f.caveat) + "</p>" +
      "</article>"
    );
  }).join("");

  /* ---------- roadmap ---------- */

  el("roadmapGrid").innerHTML = D.roadmap.map(function (p, i) {
    return (
      '<article class="phase">' +
        '<span class="phase-num">0' + (i + 1) + "</span>" +
        '<span class="phase-label">' + esc(p.phase) + "</span>" +
        "<h3>" + esc(p.title) + "</h3>" +
        "<ul>" + p.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") + "</ul>" +
      "</article>"
    );
  }).join("");

  /* ---------- field kit ---------- */

  el("fieldUnlock").innerHTML = D.fieldKit.unlock.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  el("fieldAsk").innerHTML = D.fieldKit.askFor.map(function (a) {
    return '<div class="ask-item"><strong>' + esc(a.item) + "</strong><span>" + esc(a.detail) + "</span></div>";
  }).join("");
  el("fieldDont").innerHTML = D.fieldKit.doNot.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  el("fieldEthics").innerHTML = D.fieldKit.ethics.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");

  /* ---------- sources ---------- */

  el("sourcesList").innerHTML = D.sources.map(function (s) {
    return (
      "<li>" +
        '<span class="src-org">' + esc(s.org) + " · " + esc(s.date) + "</span>" +
        '<span class="src-title">' + esc(s.title) + "</span>" +
        '<a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.url) + "</a>" +
      "</li>"
    );
  }).join("");

  /* ---------- nav: active section + scroll progress ---------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var sections = navLinks.map(function (a) {
    var id = a.getAttribute("href").slice(1);
    return { link: a, section: el(id) };
  }).filter(function (x) { return x.section; });
  var heroSection = document.querySelector("section.hero");
  if (heroSection) sections.push({ link: null, section: heroSection });
  var navCurrent = el("navCurrent");

  function setActive(id) {
    var isHero = id === "hero";
    navLinks.forEach(function (a) {
      var on = !isHero && a.getAttribute("href") === "#" + id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (navCurrent) {
      var title = isHero ? null : document.querySelector(".site-nav a.active .nav-title");
      navCurrent.textContent = title ? title.textContent : "The goal";
    }
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id || (entry.target === heroSection ? "hero" : ""));
      });
    }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });
    sections.forEach(function (x) { io.observe(x.section); });
  }

  var progress = el("scrollProgress");
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (progress) progress.style.width = pct.toFixed(2) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  /* ---------- print: expand every "full brief" panel so nothing is lost on paper ---------- */

  window.addEventListener("beforeprint", function () {
    Array.prototype.forEach.call(document.querySelectorAll("details"), function (d) {
      if (!d.open) { d.open = true; d.setAttribute("data-opened-for-print", "1"); }
    });
  });
  window.addEventListener("afterprint", function () {
    Array.prototype.forEach.call(document.querySelectorAll('details[data-opened-for-print="1"]'), function (d) {
      d.open = false;
      d.removeAttribute("data-opened-for-print");
    });
  });

}

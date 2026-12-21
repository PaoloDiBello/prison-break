/* Prison Break — "Make the case" brief builder.
   Turns the dossier data into a tailored, print-ready one-page brief.
   ES module. No dependencies. Nothing typed here leaves the browser. */

import { el, esc } from "./site-util.js";

export function initBrief() {
  function num(n) { return Math.round(n).toLocaleString("en-US"); }

  var host = el("briefPaper");
  var D = window.PB_DATA;
  if (!host || !D || !D.brief) return;

  var B = D.brief, M = D.model;
  var costPerBed = M.correctionsSpend / M.baselineConfined;

  // Same arithmetic as the impact model: AI levers first, then policy on the baseline.
  function reduction(use, policy) {
    var ai = 0;
    D.levers.forEach(function (l) {
      var s = l[use];
      if (l.kind === "prison") ai += M.prisonAdmissions * (s.reach / 100) * (s.effect / 100) * M.avgStayYears;
      else ai += M.pretrialDetained * (s.reduction / 100);
    });
    return { ai: ai, total: ai + M.baselineConfined * (policy / 100) };
  }
  var AI_ONLY = reduction("central", 0), REFORM = reduction("central", 12), TRANSFORM = reduction("high", 30);

  var srcMap = {};
  (D.sources || []).forEach(function (s) { srcMap[s.id] = s; });

  var state = { audId: B.audiences[0].id, focusId: B.focuses[0].id };

  function aud() { return B.audiences.filter(function (a) { return a.id === state.audId; })[0] || B.audiences[0]; }
  function focus() { return B.focuses.filter(function (f) { return f.id === state.focusId; })[0] || B.focuses[0]; }

  function localCount() {
    var input = el("briefLocal");
    if (!input) return 0;
    var digits = String(input.value || "").replace(/[^0-9]/g, "");
    var n = parseInt(digits, 10);
    if (!n || n <= 0) return 0;
    return Math.min(n, M.baselineConfined * 2);
  }

  function today() {
    try { return new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); }
    catch (e) { return D.meta.updated; }
  }

  function sourceHtml(id) {
    if (id === "model") return "Prison Break model";
    var s = srcMap[id];
    if (!s) return "";
    return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.short) + "</a>";
  }
  function sourceText(id) {
    if (id === "model") return "Prison Break model";
    return srcMap[id] ? srcMap[id].short : "";
  }

  function localNumbers() {
    var n = localCount();
    if (!n) return null;
    var scale = n / M.baselineConfined;
    return {
      n: n,
      aiOnly: AI_ONLY.ai * scale,
      reform: REFORM.total * scale,
      transform: TRANSFORM.total * scale,
      savings: REFORM.total * scale * costPerBed
    };
  }

  function fmtMoney(v) {
    if (v >= 1e9) return "$" + (v / 1e9).toFixed(1) + "B";
    if (v >= 1e6) return "$" + Math.round(v / 1e6) + "M";
    if (v >= 1e3) return "$" + Math.round(v / 1e3) + "K";
    return "$" + Math.round(v);
  }

  function signature() {
    var name = ((el("briefName") && el("briefName").value) || "").trim();
    var org = ((el("briefOrg") && el("briefOrg").value) || "").trim();
    if (!name && !org) return "";
    return [name, org].filter(Boolean).join(", ");
  }

  function renderOptions() {
    var audHost = el("briefAudiences"), focHost = el("briefFocuses");
    if (audHost) {
      audHost.innerHTML = B.audiences.map(function (a) {
        var on = a.id === state.audId;
        return '<button type="button" class="brief-opt' + (on ? " active" : "") + '" data-aud="' + esc(a.id) + '" aria-pressed="' + on + '">' + esc(a.label) + "</button>";
      }).join("");
    }
    if (focHost) {
      focHost.innerHTML = B.focuses.map(function (f) {
        var on = f.id === state.focusId;
        return '<button type="button" class="brief-opt' + (on ? " active" : "") + '" data-foc="' + esc(f.id) + '" aria-pressed="' + on + '">' + esc(f.label) + "</button>";
      }).join("");
    }
  }

  function renderPaper() {
    var a = aud(), f = focus(), loc = localNumbers(), sig = signature();

    var statsHtml = a.stats.map(function (id) {
      var fact = B.facts[id];
      if (!fact) return "";
      return '<li class="bp-stat"><span class="bp-stat-val">' + esc(fact.value) + "</span>" +
        '<span class="bp-stat-text">' + esc(fact.text) + "</span>" +
        '<span class="bp-stat-src">' + sourceHtml(fact.source) + "</span></li>";
    }).join("");

    var localHtml = loc ? (
      '<div class="bp-local">' +
        '<h4 class="bp-h">In your jurisdiction</h4>' +
        "<p>If <strong>" + num(loc.n) + "</strong> people are confined where you are, the same arithmetic points to about <strong>" +
        num(Math.round(loc.reform / 10) * 10) + " fewer people</strong> under Reform + AI, and about <strong>" +
        fmtMoney(loc.savings) + " a year</strong> in avoided corrections cost (at ≈ $" + num(costPerBed) + " per person-year). " +
        "AI alone at central assumptions would reach about " + num(Math.round(loc.aiOnly / 10) * 10) + " people — under 4%.</p>" +
        '<p class="bp-caveat">Proportional scaling of national arithmetic. Replace it with local data when you have it.</p>' +
      "</div>"
    ) : "";

    host.innerHTML =
      '<div class="bp-top">' +
        '<span class="bp-brand">Prison Break Brief</span>' +
        '<span class="bp-for">Prepared for ' + esc(a.forLine) + "</span>" +
        "<span>" + esc(today()) + "</span>" +
      "</div>" +
      '<h3 class="bp-headline">' + esc(a.headline) + "</h3>" +
      '<p class="bp-deck">' + esc(a.deck) + "</p>" +
      '<p class="bp-focus-line"><span class="bp-chip">Focus: ' + esc(f.label) + "</span> " + esc(f.note) + " <strong>" + esc(f.step) + "</strong></p>" +
      '<div class="bp-body">' +
        '<div class="bp-col-main">' +
          '<h4 class="bp-h">' + esc(a.askLabel) + "</h4>" +
          '<ol class="bp-asks">' + a.asks.map(function (x) {
            return "<li><strong>" + esc(x.title) + "</strong> " + esc(x.text) + "</li>";
          }).join("") + "</ol>" +
        "</div>" +
        '<aside class="bp-col-side">' +
          '<h4 class="bp-h">The numbers</h4>' +
          '<ul class="bp-stats">' + statsHtml + "</ul>" +
        "</aside>" +
      "</div>" +
      localHtml +
      '<blockquote class="bp-question"><span>One question to ask</span>' + esc(a.question) + "</blockquote>" +
      '<div class="bp-redlines"><strong>Red lines:</strong><ul>' + B.redLines.slice(0, 4).map(function (r) {
        return "<li>" + esc(r) + "</li>";
      }).join("") + "</ul></div>" +
      '<div class="bp-foot">' +
        (sig ? '<span class="bp-sig">' + esc(sig) + "</span>" : "") +
        "<span>Built from the Prison Break dossier · " + esc(D.meta.updated) + " · " + esc(B.disclaimer) + "</span>" +
      "</div>";
  }

  function buildText() {
    var a = aud(), f = focus(), loc = localNumbers(), sig = signature();
    var lines = [];
    lines.push("# Prison Break Brief");
    lines.push("");
    lines.push("**Prepared for** " + a.forLine + " · " + today());
    lines.push("");
    lines.push("## " + a.headline);
    lines.push("");
    lines.push(a.deck);
    lines.push("");
    lines.push("**Focus: " + f.label + "** — " + f.note + " " + f.step);
    lines.push("");
    lines.push("### " + a.askLabel);
    a.asks.forEach(function (x, i) { lines.push((i + 1) + ". **" + x.title + "** " + x.text); });
    lines.push("");
    lines.push("### The numbers");
    a.stats.forEach(function (id) {
      var fact = B.facts[id];
      if (fact) lines.push("- **" + fact.value + "** " + fact.text + " (" + sourceText(fact.source) + ")");
    });
    lines.push("");
    if (loc) {
      lines.push("### In your jurisdiction");
      lines.push("If " + num(loc.n) + " people are confined where you are: about " + num(Math.round(loc.reform / 10) * 10) +
        " fewer people under Reform + AI, and about " + fmtMoney(loc.savings) + " a year in avoided corrections cost (at ≈ $" +
        num(costPerBed) + " per person-year). AI alone at central assumptions would reach about " +
        num(Math.round(loc.aiOnly / 10) * 10) + " people — under 4%. Proportional scaling of national arithmetic; replace with local data.");
      lines.push("");
    }
    lines.push("### One question to ask");
    lines.push("> " + a.question);
    lines.push("");
    lines.push("### Red lines");
    B.redLines.slice(0, 4).forEach(function (r) { lines.push("- " + r); });
    lines.push("");
    if (sig) lines.push("Prepared by: " + sig);
    lines.push("Built from the Prison Break dossier (" + D.meta.updated + "). " + B.disclaimer);
    return lines.join("\n");
  }

  var statusTimer = null;
  function setStatus(msg) {
    var s = el("briefStatus");
    if (!s) return;
    s.textContent = msg;
    if (statusTimer) clearTimeout(statusTimer);
    if (msg) statusTimer = setTimeout(function () { s.textContent = ""; }, 3200);
  }

  // Option buttons (event delegation).
  var audHost = el("briefAudiences"), focHost = el("briefFocuses");
  if (audHost) audHost.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".brief-opt") : null;
    if (!b) return;
    state.audId = b.getAttribute("data-aud");
    renderOptions(); renderPaper(); setStatus("");
  });
  if (focHost) focHost.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".brief-opt") : null;
    if (!b) return;
    state.focusId = b.getAttribute("data-foc");
    renderOptions(); renderPaper(); setStatus("");
  });

  ["briefLocal", "briefName", "briefOrg"].forEach(function (id) {
    var input = el(id);
    if (!input) return;
    input.addEventListener("input", renderPaper);
  });

  var printBtn = el("briefPrint");
  if (printBtn) printBtn.addEventListener("click", function () {
    document.body.classList.add("printing-brief");
    setTimeout(function () {
      try { window.print(); } catch (e) {}
      document.body.classList.remove("printing-brief");
    }, 40);
  });

  var copyBtn = el("briefCopy");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var text = buildText();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      setStatus(ok ? "Copied. Paste it into an email or a document." : "Copy did not work. Select the brief text and copy it by hand.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setStatus("Copied. Paste it into an email or a document.");
      }, fallback);
    } else fallback();
  });

  var dlBtn = el("briefDownload");
  if (dlBtn) dlBtn.addEventListener("click", function () {
    var blob = new Blob([buildText()], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "prison-break-brief-" + state.audId + ".md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus("Brief downloaded.");
  });

  renderOptions();
  renderPaper();
}

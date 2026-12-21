/* Prison Break — the person journey (Section C).
   ES module. Reads window.PB_DATA. */

import { el, esc } from "./site-util.js";

export function initJourney() {
  var stagesEl = el("journeyStages");
  var leversEl = el("journeyLevers");
  var daysEl = el("journeyDays");
  var returnEl = el("journeyReturn");
  if (!stagesEl || !leversEl || !daysEl || !returnEl) return;

  var stageDefs = [
    { id: "booking", label: "Booking", base: 3, note: "jail" },
    { id: "pretrial", label: "Pretrial", base: 45, note: "jail" },
    { id: "sentence", label: "Sentence", base: 730, note: "prison" },
    { id: "incarcerated", label: "Served", base: 730, note: "80% of term" },
    { id: "reentry", label: "Supervision", base: 365, note: "probation" }
  ];

  var leverDefs = [
    { id: "diversion", label: "Pretrial diversion to community supervision", effect: function (s) { s.pretrial = 7; } },
    { id: "clearance", label: "Record clearance after sentence", effect: function (s) { s.sentence = 548; s.incarcerated = 548; } },
    { id: "education", label: "Education inside (GED / college)", effect: function (s) { s.returnDelta -= 0.15; } },
    { id: "reentrysup", label: "Reentry support (housing, jobs, counseling)", effect: function (s) { s.returnDelta -= 0.12; } },
    { id: "housing", label: "Housing-first on release", effect: function (s) { s.returnDelta -= 0.10; } }
  ];

  var state = { pretrial: 45, sentence: 730, incarcerated: 730, returnDelta: 0, booking: 3, reentry: 365 };
  var active = {};

  function renderStages() {
    stagesEl.innerHTML = stageDefs.map(function (sd) {
      var days = state[sd.id];
      return '<div class="journey-stage"><div class="journey-stage-label">' + esc(sd.label) + '</div>' +
        '<div class="journey-stage-days">' + days.toLocaleString() + '</div>' +
        '<div class="journey-stage-note">' + esc(sd.note) + '</div></div>';
    }).join("");
  }

  function compute() {
    state.booking = 3; state.pretrial = 45; state.sentence = 730; state.incarcerated = 730; state.reentry = 365; state.returnDelta = 0;
    Object.keys(active).forEach(function (k) { if (active[k]) {
      var lev = leverDefs.filter(function (l) { return l.id === k; })[0];
      if (lev) lev.effect(state);
    } });
    var totalDays = state.booking + state.pretrial + state.incarcerated;
    var returnProb = 0.65 + state.returnDelta;
    if (returnProb < 0.05) returnProb = 0.05;
    daysEl.textContent = totalDays.toLocaleString();
    returnEl.textContent = Math.round(returnProb * 100) + "%";
    renderStages();
  }

  leverDefs.forEach(function (lev) {
    var row = document.createElement("label");
    row.className = "journey-lever";
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.addEventListener("change", function () { active[lev.id] = cb.checked; compute(); });
    row.appendChild(cb);
    var span = document.createElement("span");
    span.className = "journey-lever-label";
    span.textContent = lev.label;
    row.appendChild(span);
    leversEl.appendChild(row);
  });

  compute();
}

/* Prison Break — Back Office: main module
   Wires DOM, event listeners, and init. Ties state, compute, render, and store together. */

import { state } from "./bo-state.js";
import { nf } from "./bo-compute.js";
import * as render from "./bo-render.js";
import * as store from "./bo-store.js";

const E = (id) => document.getElementById(id);

/* PPI state totals (Punishment Beyond Prisons 2026) live under PB_DATA.systemSim. */
const JURISDICTIONS = (PB_DATA.systemSim && PB_DATA.systemSim.jurisdictions && PB_DATA.systemSim.jurisdictions.list) || [];

/* ---------- Jurisdiction selector ---------- */

function loadJurisdictions() {
  const list = JURISDICTIONS;
  const frag = document.createDocumentFragment();

  const optCustom = document.createElement("option");
  optCustom.value = "";
  optCustom.textContent = "Custom jurisdiction (enter your own numbers)";
  optCustom.selected = true;
  frag.appendChild(optCustom);

  list.forEach((j) => {
    const opt = document.createElement("option");
    opt.value = j.id;
    opt.textContent = j.name + "  ·  " + nf(j.confined) + " confined";
    opt.dataset.confined = j.confined;
    frag.appendChild(opt);
  });

  E("boJurisdiction").appendChild(frag);
}

function setJurisdiction(id) {
  if (!id) {
    state.jurisdiction = null;
    E("boJurisHint").textContent = "Enter your own numbers below.";
    E("boPlace").value = state.place || "";
    return;
  }

  const j = JURISDICTIONS.find((x) => x.id === id);
  if (!j) return;

  state.jurisdiction = j;
  state.confined = j.confined;
  state.place = j.name;
  E("boPlace").value = j.name;
  // Number inputs need plain digits: thousands separators make the value invalid.
  E("boConfined").value = String(j.confined);
  E("boAdmissions").value = String(Math.round(j.confined * 0.4));
  E("boJurisHint").textContent =
    j.name + ": " + nf(j.confined) + " confined (PPI Punishment Beyond Prisons 2026: state prisons " +
    nf(j.statePrisons) + " · federal " + nf(j.federalPrisons) + " · local jails " + nf(j.localJails) +
    " · tribal " + nf(j.tribalJails) + " · youth " + nf(j.youth) + " · involuntary commitment " + nf(j.involuntaryCommitment) + ").";
}

/* ---------- Baseline wiring ---------- */

function wireBaseline() {
  E("boJurisdiction").addEventListener("change", (e) => {
    setJurisdiction(e.target.value);
    render.renderPackage();
  });

  E("boPlace").addEventListener("input", (e) => { state.place = e.target.value; });

  E("boConfined").addEventListener("input", (e) => {
    state.confined = Number(e.target.value) || 0;
    render.renderPackage();
  });

  E("boAdmissions").addEventListener("input", (e) => {
    state.admissions = Number(e.target.value) || 0;
  });

  E("boBedCost").addEventListener("input", (e) => {
    state.bedCost = Number(e.target.value) || 61000;
    render.renderPackage();
  });

  E("boTargetFreed").addEventListener("input", (e) => {
    state.targetFreed = Number(e.target.value) || 0;
    render.renderPackage();
  });
}

/* ---------- Memo ---------- */

function wireMemo() {
  E("boPrintBtn").addEventListener("click", printMemo);
  E("boPrintBtn2").addEventListener("click", printMemo);
  E("boCopyMemoBtn").addEventListener("click", copyMemo);
  E("boMemoClose").addEventListener("click", render.closeMemo);
  E("boMemoOverlay").addEventListener("click", (e) => { if (e.target === E("boMemoOverlay")) render.closeMemo(); });
}

function printMemo() {
  render.openMemo();
  setTimeout(() => { window.print(); }, 100);
}

function copyMemo() {
  const text = E("boMemo").textContent || "";
  navigator.clipboard.writeText(text).then(() => render.toast("Memo copied to clipboard")).catch(() => render.toast("Copy failed"));
}

/* ---------- View switching ---------- */

function wireViews() {
  document.querySelectorAll(".bo-switch-btn").forEach((b) => {
    b.addEventListener("click", () => render.showView(b.dataset.view));
  });
}

/* ---------- Weekly tracker ---------- */

function wireTracker() {
  const facBtns = document.querySelectorAll(".bo-facility-btn");
  facBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      facBtns.forEach((b) => b.classList.toggle("active", b === btn));
      state.tracker.facility = btn.dataset.facility;
      loadTrackerForCurrentFacility();
      render.renderTracker();
    });
  });

  E("trackDate").valueAsDate = new Date();

  E("trackSetupBtn").addEventListener("click", () => {
    state.tracker.name = E("trackName").value || "";
    state.tracker.startPop = Number(E("trackStartPop").value) || 0;
    state.tracker.targets = {
      admissions: Number(E("trackTAdmissions").value) || 0,
      releases: Number(E("trackTReleases").value) || 0,
      returns: Number(E("trackTReturns").value) || 0,
      completion: Number(E("trackTCompletion").value) || 0,
    };
    store.saveTracker();
    render.renderTracker();
    render.toast("Setup saved for " + (state.tracker.name || state.tracker.facility));
  });

  E("trackSaveBtn").addEventListener("click", () => {
    const date = E("trackDate").value;
    if (!date) { render.toast("Pick a day first."); return; }

    state.tracker.days = state.tracker.days.filter((d) => d.date !== date);
    state.tracker.days.push({
      date,
      admissions: Number(E("trackAdmissions").value) || 0,
      releases: Number(E("trackReleases").value) || 0,
      returns: Number(E("trackReturns").value) || 0,
      enrolled: Number(E("trackPrograms").value) || 0,
      completed: Number(E("trackCompletions").value) || 0,
    });
    state.tracker.days.sort((a, b) => (a.date < date ? -1 : a.date > date ? 1 : 0));
    store.saveTracker();
    render.renderTracker();
    render.toast("Saved " + date);
  });

  E("trackCopyBtn").addEventListener("click", () => {
    const lines = ["Day,Admissions,Releases,Returns,Enrolled,Completed,Net"];
    state.tracker.days.slice().reverse().forEach((d) => {
      const net = d.admissions + d.returns - d.releases;
      lines.push([d.date, d.admissions, d.releases, d.returns, d.enrolled, d.completed, net].join(","));
    });
    navigator.clipboard.writeText(lines.join("\n")).then(() => render.toast("Week report copied")).catch(() => render.toast("Copy failed"));
  });

  E("trackExportBtn").addEventListener("click", () => {
    const lines = ["Day,Admissions,Releases,Returns,Enrolled,Completed,Net"];
    state.tracker.days.slice().reverse().forEach((d) => {
      const net = d.admissions + d.returns - d.releases;
      lines.push([d.date, d.admissions, d.releases, d.returns, d.enrolled, d.completed, net].join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (state.tracker.name || "tracker") + "-week.csv";
    a.click();
    URL.revokeObjectURL(url);
    render.toast("CSV exported");
  });

  E("trackClearBtn").addEventListener("click", () => {
    if (!confirm("Clear all saved days for this facility?")) return;
    state.tracker.days = [];
    store.saveTracker();
    render.renderTracker();
    render.toast("Days cleared");
  });
}

function loadTrackerForCurrentFacility() {
  const loaded = store.loadTracker(state.tracker.facility);
  if (loaded) {
    state.tracker.name = loaded.name || "";
    state.tracker.startPop = loaded.startPop || 0;
    state.tracker.targets = loaded.targets || state.tracker.targets;
    state.tracker.days = loaded.days || [];

    E("trackName").value = state.tracker.name || "";
    E("trackStartPop").value = state.tracker.startPop || "";
    E("trackTAdmissions").value = state.tracker.targets.admissions || "";
    E("trackTReleases").value = state.tracker.targets.releases || "";
    E("trackTReturns").value = state.tracker.targets.returns || "";
    E("trackTCompletion").value = state.tracker.targets.completion || "";

    document.querySelectorAll(".bo-facility-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.facility === state.tracker.facility);
    });
  }
}

/* ---------- Init ---------- */

export function init() {
  loadJurisdictions();
  wireBaseline();
  render.renderPresets();
  render.renderLevers();
  render.renderPackage();
  loadTrackerForCurrentFacility();
  render.renderTracker();
  render.showView("case");

  E("boConfined").value = String(state.confined);
  E("boAdmissions").value = String(state.admissions);
  E("boBedCost").value = String(state.bedCost);

  wireViews();
  wireMemo();
  wireTracker();
}

// Module scripts run after the DOM is parsed, so it is safe to start here.
init();

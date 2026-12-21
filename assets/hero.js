/* Prison Break — the goal hero: freed dots leave the wall, counters tick up.
   ES module. No dependencies. Reads window.PB_DATA. */

import { el } from "./site-util.js";

export function initHero() {
  "use strict";

  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function fmtMoney(v) {
    if (v <= 0) return "$0";
    if (v >= 1e9) return "$" + (v / 1e9).toFixed(1) + "B";
    if (v >= 1e6) return "$" + Math.round(v / 1e6) + "M";
    return "$" + Math.round(v / 1e3) + "K";
  }

  var canvas = el("heroWall");
  var D = window.PB_DATA;
  if (!canvas || !canvas.getContext || !D || !D.model || !D.levers) return;

  var M = D.model;
  var BASE = M.baselineConfined;
  var COST = M.correctionsSpend / BASE;

  // Same arithmetic as the impact model: AI levers first, then policy on the baseline.
  function reduction(use, policy) {
    var ai = 0;
    D.levers.forEach(function (l) {
      var s = l[use];
      if (l.kind === "prison") ai += M.prisonAdmissions * (s.reach / 100) * (s.effect / 100) * M.avgStayYears;
      else ai += M.pretrialDetained * (s.reduction / 100);
    });
    return { ai: ai, total: ai + BASE * (policy / 100) };
  }
  var AI_HIGH = reduction("high", 0);
  var REFORM = reduction("central", 12);
  var GOAL = reduction("high", 30);

  function pct(freed) { return (freed / BASE) * 100; }

  // Left column: the goal and the contrast.
  function setText(id, text) { var n = el(id); if (n) n.textContent = text; }
  function setStyle(id, prop, val) { var n = el(id); if (n) n.style[prop] = val; }
  setText("heroGoalPeople", fmt(GOAL.total));
  setText("heroGoalMoney", fmtMoney(GOAL.total * COST));
  setText("heroValAi", fmt(AI_HIGH.total));
  setText("heroValGoal", fmt(GOAL.total));
  setStyle("heroBarAi", "width", pct(AI_HIGH.total).toFixed(2) + "%");
  setStyle("heroBarGoal", "width", pct(GOAL.total).toFixed(2) + "%");

  var SC = [
    { id: "today", label: "Today", delta: "Now", freed: 0,
      note: "Nearly 2 million people are locked up in the U.S. today. Each dot on the wall is 1,000 people." },
    { id: "ai", label: "AI alone, full power", delta: "−" + pct(AI_HIGH.total).toFixed(1) + "%", freed: AI_HIGH.total,
      note: "Even with every AI lever at high reach and high effect, AI alone frees " + fmt(AI_HIGH.total) + " people. Under 7%. It cannot empty the prisons." },
    { id: "reform", label: "Reform + AI", delta: "−" + pct(REFORM.total).toFixed(1) + "%", freed: REFORM.total,
      note: "Add 12% policy reform — sentencing, parole, diversion, bail — and the AI exits work at scale: " + fmt(REFORM.total) + " people free, " + fmtMoney(REFORM.total * COST) + " a year." },
    { id: "goal", label: "2035 Goal", delta: "−" + pct(GOAL.total).toFixed(1) + "%", freed: GOAL.total,
      note: "30% policy reform plus strong AI exits over ten years: " + fmt(GOAL.total) + " people free — one in three — and " + fmtMoney(GOAL.total * COST) + " a year not spent on cages." }
  ];

  /* ---------- canvas ---------- */

  var ctx = canvas.getContext("2d");
  var W = 780, H = 420;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  if (ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0); else ctx.scale(dpr, dpr);

  var COLS = 50, ROWS = 38, TOTAL = COLS * ROWS; // 1,900 dots, each = 1,000 people
  var WALL_X = 318, WALL_Y = 24, WALL_CX = 9.02, WALL_CY = 10.1;
  var FREE_X = 14, FREE_Y = 46, FREE_COLS = 26, FREE_CX = 11.2, FREE_CY = 10.2;

  // Deterministic shuffle: low rank leaves the wall first.
  var order = [], i, k, j, tmp;
  for (i = 0; i < TOTAL; i++) order.push(i);
  var seed = 20261219;
  function rnd() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    if (seed < 0) seed += 4294967296;
    return seed / 4294967296;
  }
  for (k = TOTAL - 1; k > 0; k--) {
    j = Math.floor(rnd() * (k + 1));
    tmp = order[k]; order[k] = order[j]; order[j] = tmp;
  }
  var rank = new Array(TOTAL);
  for (i = 0; i < TOTAL; i++) rank[order[i]] = i;

  var jx = new Float32Array(TOTAL), jy = new Float32Array(TOTAL);
  for (i = 0; i < TOTAL; i++) { jx[i] = (rnd() - 0.5) * 5; jy[i] = (rnd() - 0.5) * 5; }

  var progress = new Float32Array(TOTAL); // 0 = on the wall, 1 = free
  var targetFree = 0;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Soft divider between the free space and the wall.
    ctx.save();
    ctx.strokeStyle = "rgba(243, 234, 217, 0.12)";
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.moveTo(303, 12);
    ctx.lineTo(303, H - 8);
    ctx.stroke();
    ctx.restore();

    for (var d = 0; d < TOTAL; d++) {
      var r = rank[d];
      var p = progress[d];
      var wx = WALL_X + (d % COLS) * WALL_CX + WALL_CX * 0.5;
      var wy = WALL_Y + Math.floor(d / COLS) * WALL_CY + WALL_CY * 0.5;

      if (p <= 0.001) {
        ctx.fillStyle = "#e6dcc9";
        ctx.beginPath();
        ctx.arc(wx, wy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        var e = p * p * (3 - 2 * p);
        var col = r % FREE_COLS, row = Math.floor(r / FREE_COLS);
        var fx = FREE_X + col * FREE_CX + jx[d];
        var fy = FREE_Y + row * FREE_CY + jy[d];
        var cx = wx - 115, cy = wy - 46 - (d % 5) * 9;
        var mt = 1 - e;
        var x = mt * mt * wx + 2 * mt * e * cx + e * e * fx;
        var y = mt * mt * wy + 2 * mt * e * cy + e * e * fy;
        var alpha = 0.3 + 0.7 * Math.min(1, e * 2.4);
        ctx.fillStyle = "rgba(127, 224, 212, " + alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(x, y, 2.3 + 0.5 * e, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ---------- counters ---------- */

  var shown = { confined: BASE, freed: 0, money: 0 };
  var targetShown = { confined: BASE, freed: 0, money: 0 };
  var tweenFrom = { confined: BASE, freed: 0, money: 0 };
  var tweenStart = 0;
  var TWEEN_MS = 850;

  function paint() {
    setText("heroConfined", fmt(shown.confined));
    setText("heroFreed", fmt(shown.freed));
    setText("heroMoney", fmtMoney(shown.money));
  }
  paint();

  /* ---------- one timer drives dots and counters (works even if frames pause) ---------- */

  var timer = null, lastTick = 0;

  function settle() {
    for (var d = 0; d < TOTAL; d++) progress[d] = rank[d] < targetFree ? 1 : 0;
    shown.confined = targetShown.confined;
    shown.freed = targetShown.freed;
    shown.money = targetShown.money;
    paint();
    draw();
    if (timer) { clearInterval(timer); timer = null; }
  }

  function tick() {
    var now = Date.now();
    var dt = Math.min(0.12, Math.max(0.001, (now - lastTick) / 1000));
    lastTick = now;
    var moving = false;

    for (var d = 0; d < TOTAL; d++) {
      var want = rank[d] < targetFree ? 1 : 0;
      var p = progress[d];
      if (p !== want) {
        var speed = 0.8 + (rank[d] % 9) * 0.12;
        var step = speed * dt;
        if (p < want) p = Math.min(want, p + step);
        else p = Math.max(want, p - step);
        progress[d] = p;
        moving = true;
      }
    }

    var tp = Math.min(1, (now - tweenStart) / TWEEN_MS);
    var e = 1 - Math.pow(1 - tp, 3);
    shown.confined = tweenFrom.confined + (targetShown.confined - tweenFrom.confined) * e;
    shown.freed = tweenFrom.freed + (targetShown.freed - tweenFrom.freed) * e;
    shown.money = tweenFrom.money + (targetShown.money - tweenFrom.money) * e;
    paint();
    draw();

    if (!moving && tp >= 1) {
      shown.confined = targetShown.confined;
      shown.freed = targetShown.freed;
      shown.money = targetShown.money;
      paint();
      clearInterval(timer);
      timer = null;
    }
  }

  function start() {
    if (timer) return;
    lastTick = Date.now();
    timer = setInterval(tick, 16);
  }

  /* ---------- controls and auto-play ---------- */

  var stepsHost = el("heroSteps");
  var titleEl = el("heroScenarioTitle");
  var noteEl = el("heroNote");
  var playBtn = el("heroPlay");
  if (!stepsHost || !titleEl || !noteEl || !playBtn) return;

  var idx = 0, auto = !reduceMotion, autoTimer = null;

  function updatePlayBtn() {
    var label = auto ? "Pause" : (idx === SC.length - 1 ? "Replay" : "Play");
    playBtn.textContent = label;
    playBtn.setAttribute("aria-label", auto ? "Pause the scenario" : (idx === SC.length - 1 ? "Replay from today" : "Play the scenarios"));
  }

  function renderSteps() {
    stepsHost.innerHTML = SC.map(function (sc, n) {
      var on = n === idx;
      return '<button type="button" class="hero-step' + (on ? " active" : "") + '" data-i="' + n + '" aria-pressed="' + on + '">' +
        "<span>" + sc.label + "</span><b>" + sc.delta + "</b></button>";
    }).join("");
  }

  function schedule() {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    if (!auto) return;
    if (idx >= SC.length - 1) { auto = false; updatePlayBtn(); return; }
    autoTimer = setTimeout(function () {
      autoTimer = null;
      setScenario(idx + 1, false);
      schedule();
    }, idx === 0 ? 1500 : 3800);
  }

  function setScenario(n, instant) {
    idx = n;
    var sc = SC[n];
    titleEl.textContent = sc.label;
    noteEl.textContent = sc.note;
    targetFree = TOTAL * Math.min(1, sc.freed / BASE);
    targetShown = { confined: BASE - sc.freed, freed: sc.freed, money: sc.freed * COST };
    renderSteps();
    updatePlayBtn();

    if (instant || reduceMotion) {
      if (timer) { clearInterval(timer); timer = null; }
      settle();
      return;
    }
    tweenFrom = { confined: shown.confined, freed: shown.freed, money: shown.money };
    tweenStart = Date.now();
    if (lastTick === 0) lastTick = Date.now();
    start();
  }

  stepsHost.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".hero-step") : null;
    if (!b) return;
    auto = false;
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    setScenario(parseInt(b.getAttribute("data-i"), 10) || 0, false);
  });

  playBtn.addEventListener("click", function () {
    if (auto) {
      auto = false;
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      updatePlayBtn();
      return;
    }
    if (idx === SC.length - 1) {
      auto = true;
      setScenario(0, false);
      schedule();
      return;
    }
    auto = true;
    updatePlayBtn();
    schedule();
  });

  if (reduceMotion) {
    setScenario(SC.length - 1, true);
  } else {
    setScenario(0, true);
    schedule();
  }
}

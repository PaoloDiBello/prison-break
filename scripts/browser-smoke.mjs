#!/usr/bin/env node
/*
 * Prison Break - real-browser smoke test for the Facility Simulation.
 *
 * Drives a headless Chromium-based browser over the DevTools protocol with no
 * dependencies. Node 22+ (global WebSocket). Exits 0 with a SKIP line when no
 * Chrome / Edge / Chromium binary is installed, so local runs stay friendly;
 * set PB_BROWSER to force a specific executable.
 *
 *   node scripts/browser-smoke.mjs            # quiet: failures + summary
 *   node scripts/browser-smoke.mjs --verbose  # one line per check
 *   node scripts/browser-smoke.mjs --shots    # also save QA screenshots
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VERBOSE = process.argv.includes("--verbose");
const SHOTS = process.argv.includes("--shots");
const SHOT_DIR = process.env.PB_SMOKE_SHOTS
  ? path.resolve(process.env.PB_SMOKE_SHOTS)
  : path.join(os.tmpdir(), "prison-break-smoke-shots");
/* Pages load ES modules, which browsers block on file://. Serve the repo on
   a loopback HTTP port for the test and point the browser at it. */
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8", ".cff": "text/plain; charset=utf-8"
};
const server = http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname); } catch (e) { res.writeHead(400); res.end("bad request"); return; }
  if (rel === "/favicon.ico") { res.writeHead(204); res.end(); return; }
  const file = path.join(ROOT, rel === "/" ? "index.html" : rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
const BASE_URL = "http://127.0.0.1:" + server.address().port + "/index.html";

function findBrowser() {
  const forced = process.env.PB_BROWSER || process.env.CHROME_PATH;
  if (forced) return fs.existsSync(forced) ? forced : null;
  const candidates = [];
  if (process.platform === "win32") {
    const pf = process.env.PROGRAMFILES || "C:\\Program Files";
    const pf86 = process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)";
    const local = process.env.LOCALAPPDATA || "";
    candidates.push(
      path.join(pf, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(pf86, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(local, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
      path.join(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
      path.join(local, "Chromium", "Application", "chrome.exe")
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
    );
  } else {
    const names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable", "brave-browser"];
    for (const name of names) {
      const found = spawnSync("which", [name], { encoding: "utf8" });
      if (found.status === 0 && found.stdout.trim()) candidates.push(found.stdout.trim().split(/\r?\n/)[0]);
    }
    candidates.push("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium");
  }
  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

const browser = findBrowser();
if (!browser) {
  console.log("SKIP browser smoke: no Chrome, Edge, or Chromium binary found (set PB_BROWSER to override).");
  process.exit(0);
}
if (typeof WebSocket === "undefined") {
  console.error("browser-smoke requires Node.js 22+ (global WebSocket is not available in this runtime).");
  process.exit(1);
}

const runId = "pb-smoke-" + process.pid + "-" + Date.now();
const profile = path.join(os.tmpdir(), runId);
fs.mkdirSync(profile, { recursive: true });
if (SHOTS) fs.mkdirSync(SHOT_DIR, { recursive: true });

const chrome = spawn(browser, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
  "--disable-dev-shm-usage", "--no-sandbox", "--remote-debugging-port=0",
  "--user-data-dir=" + profile, "about:blank"
], { stdio: "ignore" });

const hardTimeout = setTimeout(() => {
  console.error("browser smoke timed out after 180s");
  cleanup(3);
}, 180000);

let ws = null;
function cleanup(code) {
  try { if (ws) ws.close(); } catch (e) {}
  try { chrome.kill(); } catch (e) {}
  try { server.close(); } catch (e) {}
  setTimeout(() => {
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
    process.exit(code);
  }, 250);
}

const getJson = (url) => new Promise((resolve, reject) => {
  http.get(url, (res) => {
    let body = "";
    res.on("data", (d) => (body += d));
    res.on("end", () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
  }).on("error", reject);
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail });
  if (VERBOSE) {
    console.log((cond ? "PASS " : "FAIL ") + name + (cond || detail === undefined ? "" : "  ::  " + JSON.stringify(detail)));
  }
}

(async () => {
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(150);
  if (!fs.existsSync(portFile)) throw new Error("Browser did not expose DevToolsActivePort");
  const [port] = fs.readFileSync(portFile, "utf8").trim().split(/\r?\n/);
  const targets = await getJson("http://127.0.0.1:" + port + "/json/list");
  const page = targets.find((t) => t.type === "page");
  if (!page) throw new Error("No page target");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let seq = 0;
  const pending = new Map();
  const listeners = [];
  const errors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
    } else {
      listeners.forEach((fn) => fn(msg));
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  listeners.push((msg) => {
    if (msg.method === "Runtime.exceptionThrown") {
      errors.push("EXCEPTION: " + ((msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description) || msg.params.exceptionDetails.text));
    } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      errors.push("CONSOLE: " + msg.params.args.map((a) => (a.value != null ? a.value : a.description)).join(" "));
    } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
      errors.push("LOG: " + msg.params.entry.text + " " + (msg.params.entry.url || ""));
    }
  });
  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails));
    return r.result.value;
  };
  const waitFor = async (expression, tries = 100) => {
    for (let i = 0; i < tries; i++) {
      try { if (await evalJs(expression)) return true; } catch (e) {}
      await sleep(120);
    }
    return false;
  };
  const READY = "document.readyState === 'complete' && document.querySelectorAll('#fsPresetGrid [data-preset]').length === 4";
  const navigate = async (url) => {
    await send("Page.navigate", { url });
    const ok = await waitFor(READY);
    await sleep(450);
    return ok;
  };
  const scrollTo = async (sel) => evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return -1; const y = el.getBoundingClientRect().top + window.scrollY - 8; window.scrollTo(0, y); return Math.round(window.scrollY); })()`);
  const shoot = async (name) => {
    if (!SHOTS) return "";
    const r = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const p = path.join(SHOT_DIR, name);
    fs.writeFileSync(p, Buffer.from(r.data, "base64"));
    return p;
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

  if (!(await navigate(BASE_URL))) throw new Error("Facility Simulation did not initialize" + (errors.length ? " :: " + errors.join(" | ") : ""));

  const snap = () => evalJs(`(() => ({
    confined: document.getElementById('fsConfined').textContent,
    freed: document.getElementById('fsFreed').textContent,
    money: document.getElementById('fsMoney').textContent,
    goalPct: document.getElementById('fsGoalPct').textContent,
    goalText: document.getElementById('fsGoalText').textContent,
    flowIn: document.getElementById('fsFlowInflow').textContent,
    flowOut: document.getElementById('fsFlowOutflow').textContent,
    flowRet: document.getElementById('fsFlowReturns').textContent,
    flowNet: document.getElementById('fsFlowNet').textContent,
    recid: document.getElementById('fsFlowRecid').textContent,
    badge: document.getElementById('fsFacilityBadge').textContent,
    score: document.getElementById('fsScore').textContent,
    freedCells: document.querySelectorAll('#fsFacilityVisual .fs-cell.freed').length,
    bannerHidden: document.getElementById('fsSolvedBanner').hidden,
    solvedText: document.getElementById('fsSolvedText').textContent,
    timelineStatus: document.getElementById('fsTimelineStatus').textContent,
    timelineClass: document.getElementById('fsTimelineStatus').className,
    messageLead: (document.querySelector('#fsMessage .fs-msg-lead') || {}).textContent,
    presetsPressed: Array.from(document.querySelectorAll('#fsPresetGrid [data-preset]')).filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-preset')),
    search: location.search,
    hash: location.hash,
    svgDots: document.querySelectorAll('#fsTimelineChart svg circle.fs-chart-dot').length,
    chartLabel: document.getElementById('fsTimelineChart').getAttribute('aria-label'),
    mathRows: document.querySelectorAll('#fsMathBody tbody tr').length,
    sliders: Object.fromEntries(Array.from(document.querySelectorAll('#fsCategories input[type=range]')).map(i => [i.getAttribute('data-fs-lever'), i.value]))
  }))()`);
  const setRange = (id, value) => evalJs(`(() => { const i = document.getElementById(${JSON.stringify(id)}); i.value = ${JSON.stringify(String(value))}; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  const clickPreset = (id) => evalJs(`document.querySelector('#fsPresetGrid [data-preset=${JSON.stringify(id)}]').click(); true`);

  /* ---------- initial Reset board ---------- */
  const initial = await snap();
  check("build: 190 cells", (await evalJs("document.querySelectorAll('#fsFacilityVisual .fs-cell').length")) === 190);
  check("build: 20 wings", (await evalJs("document.querySelectorAll('#fsFacilityVisual .fs-wing').length")) === 20);
  check("build: 9 levers, 1 disabled", await evalJs("(() => { const all = document.querySelectorAll('#fsCategories input[type=range]'); return all.length === 9 && Array.from(all).filter(i => i.disabled).length === 1 && document.querySelector('#fsLever-surveillance').disabled; })()"));
  check("initial: Reset board 1,900,000 / 0 freed / $0", initial.confined === "1,900,000" && initial.freed === "0" && initial.money === "$0" && initial.score === "0", [initial.confined, initial.freed, initial.money, initial.score]);
  check("initial: reset preset pressed", initial.presetsPressed.join(",") === "reset", initial.presetsPressed);
  check("initial: flows baseline 456k / 760k / 304k / net 0 / 40.0%", initial.flowIn === "456,000" && initial.flowOut === "760,000" && initial.flowRet === "304,000" && initial.flowNet === "0" && initial.recid === "40.0%", [initial.flowIn, initial.flowOut, initial.flowRet, initial.flowNet, initial.recid]);
  check("initial: message starting line", initial.messageLead === "Starting line", initial.messageLead);
  check("initial: 11 math rows + 11 chart dots", initial.mathRows === 11 && initial.svgDots === 11, [initial.mathRows, initial.svgDots]);
  check("initial: timeline not solved", initial.timelineStatus === "Not solved in 10 years", initial.timelineStatus);

  /* ---------- presets ---------- */
  await clickPreset("reform"); await sleep(160);
  const reform = await snap();
  check("Reform anchor 1,602,815 / 297,185 / $17.83B / 15.6%", reform.confined === "1,602,815" && reform.freed === "297,185" && reform.money === "$17.83B" && (await evalJs("document.getElementById('fsFreedSub').textContent")) === "15.6% of today's 1,900,000", [reform.confined, reform.freed, reform.money]);
  check("Reform: 30 cells freed, goal score 31%", reform.freedCells === 30 && reform.score === "30" && reform.goalPct === "31%", [reform.freedCells, reform.score, reform.goalPct]);
  check("Reform: preset pressed", reform.presetsPressed.join(",") === "reform");
  check("Reform: sliders 50/45/40 bail/diversion/reentry", reform.sliders.bail === "50" && reform.sliders.diversion === "45" && reform.sliders.reentry === "40" && reform.sliders.defense === "0", reform.sliders);

  await clickPreset("transform"); await sleep(160);
  const transform = await snap();
  check("Transform anchor 958,766 / 941,234 / $56.47B", transform.confined === "958,766" && transform.freed === "941,234" && transform.money === "$56.47B", [transform.confined, transform.freed, transform.money]);
  check("Transform: just missed by 8,766", transform.timelineStatus === "Just missed \u00b7 8,766 over" && /is-close/.test(transform.timelineClass), transform.timelineStatus);
  check("Transform: goal 99%", transform.goalPct === "99%", transform.goalPct);
  check("Transform: 11 math rows + 11 chart dots", transform.mathRows === 11 && transform.svgDots === 11);

  await clickPreset("max"); await sleep(160);
  const max = await snap();
  check("Max anchor 707,784 / 1,192,216 / $71.53B", max.confined === "707,784" && max.freed === "1,192,216" && max.money === "$71.53B", [max.confined, max.freed, max.money]);
  check("Max: solved in year 5 with banner", !max.bannerHidden && max.timelineStatus === "Solved \u00b7 year 5" && /year 5/.test(max.solvedText), [max.timelineStatus, max.solvedText]);
  check("Max: goal bar complete + 100%", max.goalPct === "100%" && (await evalJs("document.getElementById('fsGoalBar').classList.contains('is-complete')")));
  check("Max: surveillance slider locked at 0", max.sliders.surveillance === "0" && (await evalJs("document.getElementById('fsLever-surveillance').disabled")));
  check("Max: effective recidivism 34.0%", max.recid === "34.0%", max.recid);

  /* ---------- sliders ---------- */
  await setRange("fsLever-bail", 0); await sleep(160);
  const afterSlider = await snap();
  check("Slider: bail 0 leaves Max + clears preset", afterSlider.presetsPressed.length === 0 && afterSlider.confined !== "707,784" && afterSlider.sliders.bail === "0", [afterSlider.confined, afterSlider.presetsPressed]);
  check("Slider: aria-valuetext updated", (await evalJs("document.getElementById('fsLever-bail').getAttribute('aria-valuetext')")) === "0 percent adoption");
  await evalJs("(() => { const i = document.getElementById('fsLever-tutoring'); i.focus(); i.value = '55'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(120);
  const focusInfo = await evalJs("({ id: document.activeElement && document.activeElement.id, val: document.getElementById('fsLeverVal-tutoring').textContent })");
  check("Slider: keyboard focus preserved across re-render", focusInfo.id === "fsLever-tutoring" && focusInfo.val === "55%", focusInfo);
  await clickPreset("reset"); await sleep(140);

  /* ---------- tab keyboard navigation ---------- */
  await evalJs("document.getElementById('fsTabSimulate').focus(); true");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
  await sleep(150);
  const afterArrow = await evalJs("({ bcHidden: document.getElementById('fsPanelBackcast').hidden, focus: document.activeElement && document.activeElement.id })");
  check("Tabs: ArrowRight switches to Backcast tab", afterArrow.bcHidden === false && afterArrow.focus === "fsTabBackcast", afterArrow);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await sleep(150);
  const afterArrowBack = await evalJs("({ simHidden: document.getElementById('fsPanelSimulate').hidden, focus: document.activeElement && document.activeElement.id })");
  check("Tabs: ArrowLeft returns to Simulate tab", afterArrowBack.simHidden === false && afterArrowBack.focus === "fsTabSimulate", afterArrowBack);

  /* ---------- Backcast ---------- */
  await evalJs("document.getElementById('fsTabBackcast').click(); true"); await sleep(180);
  const bcSnap = () => evalJs(`(() => ({
    simHidden: document.getElementById('fsPanelSimulate').hidden,
    bcHidden: document.getElementById('fsPanelBackcast').hidden,
    tabSimSel: document.getElementById('fsTabSimulate').getAttribute('aria-selected'),
    tabBcSel: document.getElementById('fsTabBackcast').getAttribute('aria-selected'),
    target: document.getElementById('fsTargetOut').textContent,
    postLabor: document.getElementById('fsBcPostLabor').textContent,
    status: (document.querySelector('#fsBackcastResult .fs-bc-status') || {}).textContent,
    statusCls: (document.querySelector('#fsBackcastResult .fs-bc-status') || {}).className,
    cards: Array.from(document.querySelectorAll('#fsBackcastResult .fs-bc-card')).map(c => c.querySelector('.fs-bc-label').textContent + '=' + c.querySelector('.fs-bc-value').textContent + ' (' + c.querySelector('.fs-bc-sub').textContent + ')'),
    message: (document.querySelector('#fsBackcastResult .fs-bc-message') || {}).textContent,
    applyDisabled: document.getElementById('fsApplyBackcast').disabled,
    mathRows: document.querySelectorAll('#fsBackcastMath tbody tr').length,
    modeNote: document.getElementById('fsModeNote').textContent,
    active: (document.querySelector('#fsBackcastResult .fs-bc-required, #fsBackcastResult [aria-current]') || {}).textContent || '',
    search: location.search
  }))()`);
  const bc0 = await bcSnap();
  check("Backcast: tab toggles panels", bc0.simHidden === true && bc0.bcHidden === false && bc0.tabBcSel === "true" && bc0.tabSimSel === "false");
  check("Backcast 950k / post-labor 0: reachable, p=97, 945,486", bc0.status === "Reachable" && /is-reachable/.test(bc0.statusCls) && bc0.cards[0].startsWith("Uniform policy adoption=97%") && bc0.cards[1].startsWith("Year 10 with package=945,486") && bc0.cards[2].includes("1,720,988"), bc0.cards);
  check("Backcast: Apply enabled + 2 math rows", bc0.applyDisabled === false && bc0.mathRows === 2, [bc0.applyDisabled, bc0.mathRows]);

  await setRange("fsTargetSlider", 700000); await sleep(180);
  const bc700 = await bcSnap();
  check("Backcast 700k: unreachable + Apply disabled", bc700.target === "700,000" && bc700.status === "Not reachable" && /is-unreachable/.test(bc700.statusCls) && bc700.applyDisabled === true, [bc700.target, bc700.status, bc700.applyDisabled]);
  check("Backcast 700k: closest 924,686", bc700.cards[1].includes("924,686"), bc700.cards[1]);
  check("Backcast 700k: math probes 0 and 100", bc700.mathRows === 2, bc700.mathRows);

  await setRange("fsTargetSlider", 1800000); await sleep(180);
  const bc18 = await bcSnap();
  check("Backcast 1.8M: already met, p=0, Apply enabled", bc18.target === "1,800,000" && bc18.status === "Already met" && /is-already/.test(bc18.statusCls) && bc18.applyDisabled === false && bc18.cards[0].startsWith("Uniform policy adoption=0%"), [bc18.status, bc18.cards[0]]);

  /* ---------- post-labor baseline changes the Backcast ---------- */
  await evalJs("document.getElementById('fsTabSimulate').click(); true"); await sleep(120);
  await clickPreset("reset"); await sleep(100);
  await setRange("fsLever-postlabor", 60); await sleep(140);
  const post60 = await snap();
  check("Board: Reset + post-labor 60 matches engine", post60.confined === (await evalJs("window.PB_MODEL.runFacility(window.PB_DATA.systemSim, {postlabor:60}).finalStock.toLocaleString('en-US')")), post60.confined);
  await evalJs("document.getElementById('fsTabBackcast').click(); true"); await sleep(120);
  await setRange("fsTargetSlider", 950000); await sleep(180);
  const bc60 = await bcSnap();
  check("Backcast 950k / post-labor 60: p=75, 948,172", bc60.status === "Reachable" && bc60.postLabor === "60%" && bc60.cards[0].startsWith("Uniform policy adoption=75%") && bc60.cards[1].startsWith("Year 10 with package=948,172"), bc60.cards);

  /* ---------- Apply ---------- */
  await evalJs("document.getElementById('fsApplyBackcast').click(); true"); await sleep(220);
  const applied = await snap();
  const appliedState = await evalJs(`(() => ({
    simHidden: document.getElementById('fsPanelSimulate').hidden,
    tabSimSel: document.getElementById('fsTabSimulate').getAttribute('aria-selected'),
    share: document.getElementById('fsShareStatus').textContent,
    applyStatus: document.getElementById('fsBackcastStatus').textContent,
    focus: document.activeElement && document.activeElement.id
  }))()`);
  check("Apply: switches to Simulate and lands on 948,172 / 951,828 freed", appliedState.simHidden === false && appliedState.tabSimSel === "true" && applied.confined === "948,172" && applied.freed === "951,828", [applied.confined, applied.freed]);
  check("Apply: 75% on five policy levers, AI 100%, post-labor 60%, guardrail 0",
    applied.sliders.bail === "75" && applied.sliders.diversion === "75" && applied.sliders.defense === "75" && applied.sliders.sentencing === "75" && applied.sliders.reentry === "75" && applied.sliders.records === "100" && applied.sliders.tutoring === "100" && applied.sliders.postlabor === "60" && applied.sliders.surveillance === "0", applied.sliders);
  check("Apply: no preset pressed (custom mix)", applied.presetsPressed.length === 0, applied.presetsPressed);
  check("Apply: status announced + focus on Simulate tab", /Applied the Backcast package: 75% on all five policy levers/.test(appliedState.share) && appliedState.focus === "fsTabSimulate", appliedState.share);

  /* ---------- URL state restore ---------- */
  await navigate(BASE_URL + "?fs=50-45-0-0-0-0-40-0-0&bc=950000&view=backcast#systemsim");
  const restored = await evalJs(`(() => ({
    confined: document.getElementById('fsConfined').textContent,
    freed: document.getElementById('fsFreed').textContent,
    pressed: Array.from(document.querySelectorAll('#fsPresetGrid [data-preset]')).filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-preset')),
    simHidden: document.getElementById('fsPanelSimulate').hidden,
    bcHidden: document.getElementById('fsPanelBackcast').hidden,
    sliders: Object.fromEntries(Array.from(document.querySelectorAll('#fsCategories input[type=range]')).map(i => [i.getAttribute('data-fs-lever'), i.value])),
    target: document.getElementById('fsTargetOut').textContent
  }))()`);
  check("URL restore: Reform board + Backcast view", restored.confined === "1,602,815" && restored.pressed.join(",") === "reform" && restored.simHidden === true && restored.bcHidden === false && restored.target === "950,000", restored);

  await navigate(BASE_URL + "?fs=80-75-70-80-80-70-80-60-0&bc=700000#systemsim");
  const restored2 = await evalJs(`(() => ({
    confined: document.getElementById('fsConfined').textContent,
    pressed: Array.from(document.querySelectorAll('#fsPresetGrid [data-preset]')).filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-preset')).join(','),
    simHidden: document.getElementById('fsPanelSimulate').hidden,
    bcHidden: document.getElementById('fsPanelBackcast').hidden,
    target: document.getElementById('fsTargetOut').textContent,
    bcStatus: (document.querySelector('#fsBackcastResult .fs-bc-status') || {}).textContent,
    bcApplyDisabled: document.getElementById('fsApplyBackcast').disabled
  }))()`);
  check("URL restore: Transform + 700k target", restored2.confined === "958,766" && restored2.pressed === "transform" && restored2.simHidden === false && restored2.bcHidden === true && restored2.target === "700,000", restored2);

  /* ---------- memo downloads + copy link ---------- */
  await evalJs(`(() => {
    window.__dl = [];
    URL.createObjectURL = function (blob) { window.__lastBlob = blob; return 'blob:stub'; };
    HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl.push({ name: this.download, href: this.getAttribute('href') }); return; } return true; };
    return true;
  })()`);
  await evalJs("document.getElementById('fsDownloadMemo').click(); true"); await sleep(300);
  const htmlMemo = await evalJs("(async () => { const t = await window.__lastBlob.text(); return { name: window.__dl[0] && window.__dl[0].name, len: t.length, head: t.slice(0, 120), hasTitle: t.includes('Facility Simulation decision memo'), hasCard: t.includes('958,766'), hasBackcast: t.includes('Backcast: what it would take'), hasPath: t.includes('Ten-year path'), hasSources: t.includes('Sources behind the levers'), tables: (t.match(/<table/g) || []).length, status: document.getElementById('fsShareStatus').textContent }; })()");
  check("Memo HTML: self-contained with board, Backcast, path, sources, 3 tables", htmlMemo.name === "prison-break-decision-memo.html" && htmlMemo.hasTitle && htmlMemo.hasCard && htmlMemo.hasBackcast && htmlMemo.hasPath && htmlMemo.hasSources && htmlMemo.tables === 3 && htmlMemo.head.startsWith("<!DOCTYPE html>"), { name: htmlMemo.name, tables: htmlMemo.tables, len: htmlMemo.len });

  await evalJs("document.getElementById('fsDownloadMemoMd').click(); true"); await sleep(300);
  const mdMemo = await evalJs("(async () => { const t = await window.__lastBlob.text(); return { name: window.__dl[1] && window.__dl[1].name, len: t.length, head: t.slice(0, 90), hasTable: t.includes('| Year | Admissions | Releases | Returns | Net | Confined |'), hasBc: t.includes('## Backcast: what it would take'), rows: t.split('\\n').filter(l => l.startsWith('| ') && l.charAt(2) >= '0' && l.charAt(2) <= '9').length }; })()");
  check("Memo Markdown: heading, table, Backcast section, 11 path rows", mdMemo.name === "prison-break-decision-memo.md" && mdMemo.head.startsWith("# Prison Break") && mdMemo.hasTable && mdMemo.hasBc && mdMemo.rows === 11, { name: mdMemo.name, rows: mdMemo.rows, len: mdMemo.len });

  await evalJs("document.getElementById('fsCopyLink').click(); true"); await sleep(300);
  const copyStatus = await evalJs("document.getElementById('fsShareStatus').textContent");
  check("Copy link: confirms copy or shows fallback URL", copyStatus.length > 10 && /copied|Select and copy/.test(copyStatus), copyStatus);

  /* ---------- state / jurisdiction mode ---------- */
  await evalJs("(() => { const s = document.getElementById('fsScopeSelect'); s.value = 'TX'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
  await sleep(260);
  const txTransform = await snap();
  const txInfo = await evalJs('(() => ({ kicker: document.getElementById("systemsimKicker").textContent, title: document.getElementById("systemsim-title").textContent, facilityTitle: document.getElementById("fsFacilityTitle").textContent, facilitySub: document.getElementById("fsFacilitySub").textContent, brief: document.getElementById("fsScopeBrief").textContent, modeNote: document.getElementById("fsModeNote").textContent, select: document.getElementById("fsScopeSelect").value, noteSource: document.getElementById("fsNoteSource").textContent, noteStock: document.getElementById("fsNoteStock").textContent, noteInflow: document.getElementById("fsNoteInflow").textContent, legend: document.getElementById("fsLegendGoal").textContent, timelineSub: document.getElementById("fsTimelineSub").textContent, options: document.querySelectorAll("#fsScopeSelect option").length, groups: Array.from(document.querySelectorAll("#fsScopeSelect optgroup")).map(g => g.label) }))()');
  check("State select: 52 options (US + 50 states + D.C.) in 2 groups", txInfo.options === 52 && txInfo.groups.length === 2, [txInfo.options, txInfo.groups]);
  check("State TX + Transform: 125,289 / freed 122,998 / $7.38B / 99%", txTransform.confined === "125,289" && txTransform.freed === "122,998" && txTransform.money === "$7.38B" && txTransform.goalPct === "99%", [txTransform.confined, txTransform.freed, txTransform.money, txTransform.goalPct]);
  check("State TX: just missed half goal by 1,289", txTransform.timelineStatus === "Just missed \u00b7 1,289 over" && /is-close/.test(txTransform.timelineClass), txTransform.timelineStatus);
  check("State TX: 94 cells freed, badge + URL carry state", txTransform.freedCells === 94 && txTransform.score === "94" && txTransform.badge === "125,289 confined" && /(^|[?&])st=tx(&|$)/.test(txTransform.search) && /fs=80-75-70-80-80-70-80-60-0/.test(txTransform.search), [txTransform.freedCells, txTransform.score, txTransform.search]);
  check("State TX: facility + title + math scale to state", txInfo.kicker === "The Texas question \u00b7 play the system" && /about 1,307 people each/.test(txInfo.facilityTitle) && /248,287/.test(txInfo.title) && /124,000/.test(txInfo.title) && /248,287/.test(txInfo.facilitySub) && /124,000/.test(txInfo.timelineSub) && txInfo.noteStock === "248,287" && txInfo.noteInflow === "59,589" && txInfo.legend === "Goal (124,000)" && /Punishment Beyond Prisons 2026/.test(txInfo.noteSource) && /Texas: 248,287/.test(txInfo.modeNote), txInfo);
  check("State TX brief: share, rate, composition, probation/parole, composite control, caveat", /Texas/.test(txInfo.brief) && /248,287/.test(txInfo.brief) && /13\.2%/.test(txInfo.brief) && /814/.test(txInfo.brief) && /51-board average: 562/.test(txInfo.brief) && /367,156/.test(txInfo.brief) && /93,613/.test(txInfo.brief) && /709,056/.test(txInfo.brief) && /2,325 per 100,000/.test(txInfo.brief) && /51-board 1,641/.test(txInfo.brief) && /Punishment Beyond Prisons 2026/.test(txInfo.brief) && /not a single-day snapshot/.test(txInfo.brief) && /state-specific stays, return rates, and costs are not modeled/.test(txInfo.brief), txInfo.brief.slice(0, 520));

  await clickPreset("max"); await sleep(220);
  const txMax = await snap();
  check("State TX Max: 92,491 / freed 155,796 / $9.35B / solved year 5", txMax.confined === "92,491" && txMax.freed === "155,796" && txMax.money === "$9.35B" && !txMax.bannerHidden && txMax.timelineStatus === "Solved \u00b7 year 5" && txMax.goalPct === "100%", [txMax.confined, txMax.freed, txMax.money, txMax.timelineStatus]);
  check("State TX Max: 119 cells freed, goal bar complete", txMax.freedCells === 119 && txMax.score === "119" && (await evalJs("document.getElementById('fsGoalBar').classList.contains('is-complete')")), [txMax.freedCells, txMax.score]);
  await scrollTo("#systemsim"); await sleep(150); await shoot("desktop-state-top.png");
  await scrollTo(".fs-board"); await sleep(150); await shoot("desktop-state-board.png");

  await clickPreset("reset"); await sleep(160);
  await evalJs("document.getElementById('fsTabBackcast').click(); true"); await sleep(220);
  const txBc = await bcSnap();
  const txBcInfo = await evalJs('(() => ({ sliderMin: document.getElementById("fsTargetSlider").min, sliderMax: document.getElementById("fsTargetSlider").max, sliderStep: document.getElementById("fsTargetSlider").step, scaleMin: document.getElementById("fsBcScaleMin").textContent, scaleMid: document.getElementById("fsBcScaleMid").textContent, scaleMax: document.getElementById("fsBcScaleMax").textContent, scopeNote: document.getElementById("fsBcScopeNote").textContent, explainer: document.getElementById("fsBackcastExplainer").textContent }))()');
  check("State TX Backcast: target 124,000, Reachable p=97, year 10 123,554, AI-only 224,894", txBc.target === "124,000" && txBc.status === "Reachable" && /is-reachable/.test(txBc.statusCls) && txBc.cards[0].startsWith("Uniform policy adoption=97%") && txBc.cards[1].startsWith("Year 10 with package=123,554") && txBc.cards[2].includes("224,894") && txBc.cards[3].includes("124,733") && txBc.cards[3].includes("$7.48B"), txBc.cards);
  check("State TX Backcast: Apply enabled, 2 math rows, dynamic slider grid", txBc.applyDisabled === false && txBc.mathRows === 2 && txBcInfo.sliderMin === "62000" && txBcInfo.sliderMax === "249000" && txBcInfo.sliderStep === "1000" && txBcInfo.scaleMin === "62,000" && txBcInfo.scaleMid === "156,000" && txBcInfo.scaleMax === "249,000", [txBc.applyDisabled, txBc.mathRows, txBcInfo]);
  check("State TX Backcast: scope note + explainer + URL", /scaled to Texas/.test(txBcInfo.scopeNote) && /scaled to Texas/.test(txBcInfo.explainer) && /2026 state appendix/.test(txBcInfo.explainer) && /(^|[?&])st=tx(&|$)/.test(txBc.search) && /view=backcast/.test(txBc.search), [txBcInfo.scopeNote, txBc.search]);
  await scrollTo("#fsPanelBackcast"); await sleep(150); await shoot("desktop-state-backcast.png");

  await setRange("fsTargetSlider", 62000); await sleep(220);
  const txLow = await bcSnap();
  check("State TX Backcast 62,000: unreachable + Apply disabled + closest 120,836", txLow.target === "62,000" && txLow.status === "Not reachable" && /is-unreachable/.test(txLow.statusCls) && txLow.applyDisabled === true && txLow.cards[1].includes("120,836") && /121,000/.test(txLow.message), [txLow.target, txLow.status, txLow.cards[1], txLow.message]);
  await setRange("fsTargetSlider", 249000); await sleep(220);
  const txTop = await bcSnap();
  check("State TX Backcast 249,000: Already met p=0, AI-only 224,894", txTop.target === "249,000" && txTop.status === "Already met" && /is-already/.test(txTop.statusCls) && txTop.applyDisabled === false && txTop.cards[0].startsWith("Uniform policy adoption=0%") && txTop.cards[2].includes("224,894"), [txTop.target, txTop.status, txTop.cards[0]]);
  await setRange("fsTargetSlider", 124000); await sleep(220);

  /* ---------- state memo downloads ---------- */
  await evalJs("document.getElementById('fsDownloadMemo').click(); true"); await sleep(300);
  const txMemoHtml = await evalJs('(async () => { const t = await window.__lastBlob.text(); return { name: window.__dl[window.__dl.length - 1].name, len: t.length, hasHeading: t.includes("Can Texas cut its confined population by half?"), hasStateSection: t.includes("The state starting point"), hasConfined: t.includes("248,287"), hasTarget: t.includes("124,000"), hasSource: t.includes("Punishment Beyond Prisons 2026"), hasBackcast: t.includes("Backcast: what it would take"), hasPath: t.includes("Ten-year path"), hasScaling: t.includes("scaled to Texas") && t.includes("state-specific dynamics and costs are not modeled"), hasDataCaveat: t.includes("data years vary by system"), tables: (t.match(/<table/g) || []).length, title: t.includes("Facility Simulation decision memo"), hasLink: t.includes("st=tx") }; })()');
  check("State TX memo HTML: state heading, starting point, source, link, 3 tables", txMemoHtml.name === "prison-break-decision-memo.html" && txMemoHtml.hasHeading && txMemoHtml.hasStateSection && txMemoHtml.hasConfined && txMemoHtml.hasTarget && txMemoHtml.hasSource && txMemoHtml.hasBackcast && txMemoHtml.hasPath && txMemoHtml.hasScaling && txMemoHtml.hasDataCaveat && txMemoHtml.title && txMemoHtml.hasLink && txMemoHtml.tables === 3, txMemoHtml);
  await evalJs("document.getElementById('fsDownloadMemoMd').click(); true"); await sleep(300);
  const txMemoMd = await evalJs('(async () => { const t = await window.__lastBlob.text(); return { name: window.__dl[window.__dl.length - 1].name, head: t.slice(0, 70), hasJurisdiction: t.includes("**Jurisdiction:** Texas"), hasStateSection: t.includes("## The state starting point"), hasConfined: t.includes("248,287"), hasScaling: t.includes("state-specific dynamics and costs are not modeled"), hasSource: t.includes("Punishment Beyond Prisons 2026"), rows: t.split("\\n").filter(l => l.startsWith("| ") && l.charAt(2) >= "0" && l.charAt(2) <= "9").length }; })()');
  check("State TX memo Markdown: state heading, starting point, source, 11 path rows", txMemoMd.name === "prison-break-decision-memo.md" && txMemoMd.head.startsWith("# Texas Facility Simulation decision memo") && txMemoMd.hasJurisdiction && txMemoMd.hasStateSection && txMemoMd.hasConfined && txMemoMd.hasScaling && txMemoMd.hasSource && txMemoMd.rows === 11, txMemoMd);

  /* ---------- state switch keeps board, rescales everything (VT small-state grid) ---------- */
  await evalJs("(() => { const s = document.getElementById('fsScopeSelect'); s.value = 'VT'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
  await sleep(260);
  const vtInfo = await evalJs('(() => ({ confined: document.getElementById("fsConfined").textContent, freed: document.getElementById("fsFreed").textContent, money: document.getElementById("fsMoney").textContent, target: document.getElementById("fsTargetOut").textContent, sliderMin: document.getElementById("fsTargetSlider").min, sliderMax: document.getElementById("fsTargetSlider").max, sliderStep: document.getElementById("fsTargetSlider").step, scaleMin: document.getElementById("fsBcScaleMin").textContent, scaleMax: document.getElementById("fsBcScaleMax").textContent, facilityTitle: document.getElementById("fsFacilityTitle").textContent, title: document.getElementById("systemsim-title").textContent, brief: document.getElementById("fsScopeBrief").textContent, selected: document.getElementById("fsScopeSelect").value, status: (document.querySelector("#fsBackcastResult .fs-bc-status") || {}).textContent, cards: Array.from(document.querySelectorAll("#fsBackcastResult .fs-bc-card")).map(c => c.querySelector(".fs-bc-label").textContent + "=" + c.querySelector(".fs-bc-value").textContent + " (" + c.querySelector(".fs-bc-sub").textContent + ")"), search: location.search, modeNote: document.getElementById("fsModeNote").textContent }))()');
  check("State switch VT keeps Reset board, rescales to 1,525 and goal 760 (step 10)", vtInfo.selected === "VT" && vtInfo.confined === "1,525" && vtInfo.freed === "0" && vtInfo.money === "$0" && vtInfo.target === "760" && vtInfo.sliderMin === "380" && vtInfo.sliderMax === "1530" && vtInfo.sliderStep === "10" && vtInfo.scaleMin === "380" && vtInfo.scaleMax === "1,530" && /about 8 people each/.test(vtInfo.facilityTitle) && /Vermont/.test(vtInfo.title) && /1,525/.test(vtInfo.title) && /760/.test(vtInfo.title) && /target 760/.test(vtInfo.modeNote) && vtInfo.brief.includes("236") && vtInfo.brief.includes("236 per 100,000") && /(^|[?&])st=vt(&|$)/.test(vtInfo.search), vtInfo);
  check("VT Backcast at 760: Reachable p=97, year 10 759, AI-only 1,381, freed 766, $46.0M", vtInfo.status === "Reachable" && vtInfo.cards[0].startsWith("Uniform policy adoption=97%") && vtInfo.cards[1].startsWith("Year 10 with package=759") && vtInfo.cards[2].includes("1,381") && vtInfo.cards[3].includes("766") && vtInfo.cards[3].includes("$46.0M"), vtInfo.cards);
  const stateOverflow = await evalJs('(() => { const de = document.documentElement; const bad = []; for (const el of document.querySelectorAll("#systemsim *")) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.right > de.clientWidth + 0.5) { let scrollable = false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === "auto" || ox === "scroll" || ox === "hidden") { scrollable = true; break; } } if (scrollable) continue; if (getComputedStyle(el).position === "fixed") continue; bad.push(el.tagName + "." + el.className + "#" + el.id + " right=" + Math.round(r.right)); if (bad.length >= 8) break; } } return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, bad }; })()');
  check("Desktop 1280 state mode: no horizontal overflow", stateOverflow.scrollWidth <= stateOverflow.clientWidth + 1 && stateOverflow.bad.length === 0, stateOverflow);

  await evalJs("document.getElementById('fsTabSimulate').click(); true"); await sleep(120);
  await clickPreset("max"); await sleep(220);
  const vtMax = await snap();
  check("State VT Max: 568 confined / 957 freed / $57.4M (sub-$1B formatting) / solved year 5", vtMax.confined === "568" && vtMax.freed === "957" && vtMax.money === "$57.4M" && !vtMax.bannerHidden && vtMax.timelineStatus === "Solved \u00b7 year 5" && vtMax.freedCells === 119, [vtMax.confined, vtMax.freed, vtMax.money, vtMax.timelineStatus, vtMax.freedCells]);
  await scrollTo("#systemsim"); await sleep(150); await shoot("desktop-state-vt.png");

  /* ---------- state URL restore + invalid state fallback ---------- */
  await navigate(BASE_URL + "?st=tx&fs=80-75-70-80-80-70-80-60-0&bc=124000&view=backcast#systemsim");
  const txRestored = await evalJs('(() => ({ selected: document.getElementById("fsScopeSelect").value, title: document.getElementById("systemsim-title").textContent, confined: document.getElementById("fsConfined").textContent, target: document.getElementById("fsTargetOut").textContent, status: (document.querySelector("#fsBackcastResult .fs-bc-status") || {}).textContent, cards: Array.from(document.querySelectorAll("#fsBackcastResult .fs-bc-card")).map(c => c.querySelector(".fs-bc-label").textContent + "=" + c.querySelector(".fs-bc-value").textContent), simHidden: document.getElementById("fsPanelSimulate").hidden, bcHidden: document.getElementById("fsPanelBackcast").hidden, pressed: Array.from(document.querySelectorAll("#fsPresetGrid [data-preset]")).filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.getAttribute("data-preset")).join(",") }))()');
  check("State URL restore: st=tx + Transform + Backcast 124,000 (post-labor 60, p=75, 123,905)", txRestored.selected === "TX" && /Texas/.test(txRestored.title) && txRestored.confined === "125,289" && txRestored.target === "124,000" && txRestored.pressed === "transform" && txRestored.simHidden === true && txRestored.bcHidden === false && txRestored.status === "Reachable" && txRestored.cards[0].startsWith("Uniform policy adoption=75%") && txRestored.cards[1] === "Year 10 with package=123,905", txRestored);

  await navigate(BASE_URL + "?state=texas&fs=50-45-0-0-0-0-40-0-0#systemsim");
  const aliasRestored = await evalJs('(() => ({ selected: document.getElementById("fsScopeSelect").value, confined: document.getElementById("fsConfined").textContent, pressed: Array.from(document.querySelectorAll("#fsPresetGrid [data-preset]")).filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.getAttribute("data-preset")).join(",") }))()');
  check("State URL alias: state=texas + Reform -> 209,452", aliasRestored.selected === "TX" && aliasRestored.confined === "209,452" && aliasRestored.pressed === "reform", aliasRestored);

  await navigate(BASE_URL + "?st=ZZ#systemsim");
  const badState = await evalJs('(() => ({ selected: document.getElementById("fsScopeSelect").value, confined: document.getElementById("fsConfined").textContent, title: document.getElementById("systemsim-title").textContent, kicker: document.getElementById("systemsimKicker").textContent }))()');
  check("State URL invalid falls back to national board", badState.selected === "US" && badState.confined === "1,900,000" && /950,000/.test(badState.title) && /950K question/.test(badState.kicker), badState);




  /* ---------- 50-state opportunity atlas ---------- */
  await navigate(BASE_URL + "#systemsim");
  const atlas = await evalJs(`(() => {
    const q = s => document.querySelector(s);
    const tiles = Array.from(document.querySelectorAll("#fsAtlasMap .fs-atlas-tile"));
    const rows = Array.from(document.querySelectorAll("#fsAtlasBody tr"));
    const txTile = q('#fsAtlasMap [data-atlas-state="TX"]');
    return {
      tiles: tiles.length,
      rows: rows.length,
      insights: document.querySelectorAll("#fsAtlasInsights .fs-atlas-insight").length,
      stats: Array.from(document.querySelectorAll("#fsAtlasSummary .fs-atlas-stat")).map(x => x.textContent),
      txTile: txTile ? txTile.textContent : "",
      txAria: txTile ? txTile.getAttribute("aria-label") : "",
      legend: document.getElementById("fsAtlasLegend").textContent,
      insightText: document.getElementById("fsAtlasInsights").textContent,
      keyline: (document.querySelector(".fs-atlas-keyline") || {}).textContent || "",
      firstRow: rows[0] ? rows[0].textContent : "",
      header: Array.from(document.querySelectorAll("#fsAtlasTable thead th")).map(x => x.textContent),
      sectionTitle: document.getElementById("fsAtlasTitle").textContent
    };
  })()`);
  check("Atlas: 51 tiles + 51 table rows + 6 insights + 4 summary stats", atlas.tiles === 51 && atlas.rows === 51 && atlas.insights === 6 && atlas.stats.length === 4, [atlas.tiles, atlas.rows, atlas.insights, atlas.stats.length]);
  check("Atlas summary: 1,883,499 confined / 936,539 freed / $56.19B / 5,495,425 under control", /1,883,499/.test(atlas.stats[1]) && /1,884,871/.test(atlas.stats[1]) && /936,539/.test(atlas.stats[2]) && /\$56\.19B/.test(atlas.stats[2]) && /5,495,425/.test(atlas.stats[3]), atlas.stats);
  check("Atlas keyline: 51 goals = 98.6% of 950K; top five = 39.1%", /936,539/.test(atlas.keyline) && /98\.6%/.test(atlas.keyline) && /Texas, California, Florida, Georgia, Ohio/.test(atlas.keyline) && /39\.1%/.test(atlas.keyline), atlas.keyline);
  check("Atlas map default: confined shading, TX tile 248K, full aria label", atlas.txTile === "TX248K" && /Texas: 248,287 confined; half goal 124,000; people confined 248,287/.test(atlas.txAria) && /Color: People confined/.test(atlas.legend) && /1,525/.test(atlas.legend) && /248,287/.test(atlas.legend), [atlas.txTile, atlas.txAria, atlas.legend]);
  check("Atlas insights: computed extremes, Transform near-miss, Backcast 76%, Max year 3", /Texas: 124,287 people at half/.test(atlas.insightText) && /Louisiana: 1,147 per 100,000/.test(atlas.insightText) && /Georgia: 4,259 per 100,000/.test(atlas.insightText) && /18 of 51 scaled boards reach half/.test(atlas.insightText) && /Delaware \(-6\), Montana \(-6\)/.test(atlas.insightText) && /Every state half goal is reachable/.test(atlas.insightText) && /West Virginia needs the least uniform policy adoption \(76%\)/.test(atlas.insightText) && /West Virginia reaches half in year 3/.test(atlas.insightText), atlas.insightText.slice(0, 900));
  check("Atlas table default: Texas first; 9 columns; rate 814; Transform miss, Max yr, Backcast p=97%", atlas.firstRow.indexOf("Texas") === 0 && /248,287/.test(atlas.firstRow) && /814/.test(atlas.firstRow) && /124,000/.test(atlas.firstRow) && /\$7\.46B/.test(atlas.firstRow) && /125,289/.test(atlas.firstRow) && /1,289/.test(atlas.firstRow) && /92,491/.test(atlas.firstRow) && /123,554/.test(atlas.firstRow) && /p=97%/.test(atlas.firstRow) && /709,056/.test(atlas.firstRow) && atlas.header.length === 9 && atlas.header.indexOf("Rate /100k") >= 0, [atlas.firstRow, atlas.header]);

  const setAtlasSelect = async (id, value) => { await evalJs(`(() => { const s = document.getElementById(${JSON.stringify(id)}); s.value = ${JSON.stringify(value)}; s.dispatchEvent(new Event("change", { bubbles: true })); return true; })()`); await sleep(160); };
  await setAtlasSelect("fsAtlasMetric", "rate");
  const atlasRate = await evalJs(`(() => { const tx = document.querySelector('#fsAtlasMap [data-atlas-state="TX"]'); const la = document.querySelector('#fsAtlasMap [data-atlas-state="LA"]'); return { legend: document.getElementById("fsAtlasLegend").textContent, tx: tx.textContent, laAria: la.getAttribute("aria-label"), note: document.getElementById("fsAtlasMapNote").textContent }; })()`);
  check("Atlas metric rate: legend 188-1,147, TX 814, LA aria 1,147, note updates", /Confinement rate per 100,000 residents/.test(atlasRate.legend) && /188/.test(atlasRate.legend) && /1,147/.test(atlasRate.legend) && atlasRate.tx === "TX814" && /confinement rate 1,147/.test(atlasRate.laAria) && /confinement rate/.test(atlasRate.note), atlasRate);
  await setAtlasSelect("fsAtlasMetric", "controlrate");
  const atlasCr = await evalJs(`(() => { const ga = document.querySelector('#fsAtlasMap [data-atlas-state="GA"]'); return { legend: document.getElementById("fsAtlasLegend").textContent, ga: ga.textContent, gaAria: ga.getAttribute("aria-label") }; })()`);
  check("Atlas metric under-control rate: GA 4,259 tile + aria + legend", /Under-control rate per 100,000 residents/.test(atlasCr.legend) && atlasCr.ga === "GA4,259" && /under-control rate 4,259/.test(atlasCr.gaAria) && /4,259/.test(atlasCr.legend), atlasCr);
  await setAtlasSelect("fsAtlasMetric", "confined");

  const sortAtlas = async (value) => {
    await setAtlasSelect("fsAtlasSort", value);
    return evalJs(`(() => { const row = document.querySelector("#fsAtlasBody tr"); return { first: row.querySelector(".fs-atlas-state-btn").textContent, text: row.textContent }; })()`);
  };
  const sortFreed = await sortAtlas("freed-desc");
  const sortRate = await sortAtlas("rate-desc");
  const sortMax = await sortAtlas("maxyear-asc");
  const sortTrans = await sortAtlas("transform-asc");
  const sortBack = await sortAtlas("backcast-asc");
  check("Atlas sort: freed TX, rate LA, maxyear WV yr 3, transform NH, backcast WV p=76%", sortFreed.first.indexOf("Texas") === 0 && sortRate.first.indexOf("Louisiana") === 0 && sortMax.first.indexOf("West Virginia") === 0 && /yr 3/.test(sortMax.text) && sortTrans.first.indexOf("New Hampshire") === 0 && /solved/.test(sortTrans.text) && sortBack.first.indexOf("West Virginia") === 0 && /p=76%/.test(sortBack.text), [sortFreed.first, sortRate.first, sortMax.first, sortTrans.first, sortBack.first]);
  await setAtlasSelect("fsAtlasSort", "confined-desc");

  await evalJs(`(() => {
    window.__dl = [];
    URL.createObjectURL = function (blob) { window.__lastBlob = blob; return 'blob:stub'; };
    HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl.push({ name: this.download, href: this.getAttribute('href') }); return; } return true; };
    return true;
  })()`);
  await evalJs("document.getElementById('fsAtlasCsv').click(); true"); await sleep(320);
  const atlasCsv = await evalJs(`(async () => {
    const t = await window.__lastBlob.text();
    const dl = window.__dl[window.__dl.length - 1];
    const lines = t.trim().split(/\\r?\\n/);
    const parse = line => { const out = []; let cur = "", q = false; for (let i = 0; i < line.length; i++) { const c = line[i]; if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') { q = false; } else { cur += c; } } else if (c === '"') { q = true; } else if (c === ",") { out.push(cur); cur = ""; } else { cur += c; } } out.push(cur); return out; };
    const head = parse(lines[0]);
    return { name: dl && dl.name, status: document.getElementById("fsAtlasStatus").textContent, lines: lines.length, cols: head.length, head: lines[0], headerNames: head, tx: lines.find(l => l.indexOf("Texas,TX,") === 0) || "" };
  })()`);
  check("Atlas CSV: 52 lines, 29 columns, Texas row, status", atlasCsv.name === "prison-break-state-opportunity-atlas.csv" && /Downloaded state opportunity atlas CSV - 51 rows, 29 columns/.test(atlasCsv.status) && atlasCsv.lines === 52 && atlasCsv.cols === 29 && atlasCsv.headerNames.indexOf("Half goal") >= 0 && atlasCsv.headerNames.indexOf("Backcast policy adoption (%)") >= 0 && /^Texas,TX,248287,149264,71331,22848,0,2955,1889,367156,93613,709056,30503301,814,2325,124000,124287,7\.46,125289,1289,no,92491,5,124000,reachable,97,123554,224894,/.test(atlasCsv.tx), atlasCsv);

  await scrollTo("#fsAtlas"); await sleep(650); await shoot("desktop-atlas.png");
  await scrollTo("#fsAtlasInsights"); await sleep(650); await shoot("desktop-atlas-insights.png");
  await scrollTo("#fsAtlasTable"); await sleep(650); await shoot("desktop-atlas-table.png");
  await scrollTo("#fsAtlas"); await sleep(650);
  await evalJs('document.querySelector(\'#fsAtlasMap [data-atlas-state="TX"]\').click(); true'); await sleep(420);
  const atlasTx = await evalJs(`(() => { const tile = document.querySelector("#fsAtlasMap .fs-atlas-tile.is-active"); const row = document.querySelector("#fsAtlasBody tr.is-active .fs-atlas-state-btn"); return { selected: document.getElementById("fsScopeSelect").value, confined: document.getElementById("fsConfined").textContent, search: location.search, activeTiles: document.querySelectorAll("#fsAtlasMap .fs-atlas-tile.is-active").length, activeTile: tile ? tile.getAttribute("data-atlas-state") : "", activeRows: document.querySelectorAll("#fsAtlasBody tr.is-active").length, activeRow: row ? row.textContent : "", status: document.getElementById("fsAtlasStatus").textContent }; })()`);
  check("Atlas map click TX: loads Texas board, URL st=tx, highlights tile + table row", atlasTx.selected === "TX" && atlasTx.confined === "248,287" && /(^|[?&])st=tx(&|$)/.test(atlasTx.search) && atlasTx.activeTiles === 1 && atlasTx.activeTile === "TX" && atlasTx.activeRows === 1 && /Texas/.test(atlasTx.activeRow) && /Loaded Texas/.test(atlasTx.status), atlasTx);

  await evalJs('document.querySelector(\'#fsAtlasBody [data-atlas-state="CA"]\').click(); true'); await sleep(420);
  const atlasCa = await evalJs('(() => { const tile = document.querySelector("#fsAtlasMap .fs-atlas-tile.is-active"); return { selected: document.getElementById("fsScopeSelect").value, confined: document.getElementById("fsConfined").textContent, target: document.getElementById("fsTargetOut").textContent, activeTile: tile ? tile.getAttribute("data-atlas-state") : "", search: location.search }; })()');
  check("Atlas table click CA: 167,622 board, half goal 84,000, URL st=ca", atlasCa.selected === "CA" && atlasCa.confined === "167,622" && atlasCa.target === "84,000" && atlasCa.activeTile === "CA" && /(^|[?&])st=ca(&|$)/.test(atlasCa.search), atlasCa);

  await evalJs('document.querySelector(\'#fsAtlasInsights [data-atlas-state="WV"]\').click(); true'); await sleep(420);
  const atlasWv = await evalJs('(() => { const tile = document.querySelector("#fsAtlasMap .fs-atlas-tile.is-active"); return { selected: document.getElementById("fsScopeSelect").value, confined: document.getElementById("fsConfined").textContent, target: document.getElementById("fsTargetOut").textContent, activeTile: tile ? tile.getAttribute("data-atlas-state") : "", search: location.search, status: document.getElementById("fsAtlasStatus").textContent }; })()');
  check("Atlas insight click WV: 10,341 board, nudged half goal 6,000, URL st=wv", atlasWv.selected === "WV" && atlasWv.confined === "10,341" && atlasWv.target === "6,000" && atlasWv.activeTile === "WV" && /(^|[?&])st=wv(&|$)/.test(atlasWv.search) && /Loaded West Virginia/.test(atlasWv.status), atlasWv);

  /* ---------- World Prison Brief global explorer (Section 06) ---------- */
  await navigate(BASE_URL + "?wpb=canada#global");
  const wpb0 = await evalJs(`(() => {
    const q = s => document.querySelector(s);
    const stats = Array.from(document.querySelectorAll("#wpbStatGrid .wpb-stat")).map(x => x.textContent);
    const sel = document.getElementById("wpbBenchSelect");
    const quick = Array.from(document.querySelectorAll("#wpbQuickPicks [data-bench]"));
    const rows = Array.from(document.querySelectorAll("#wpbBody tr"));
    const us = q('#wpbBody tr[data-id="united-states-america"]');
    const link = q('#wpbBody tr[data-id="norway"] a.wpb-country');
    const after = link ? getComputedStyle(link, "::after") : null;
    const peers = Array.from(document.querySelectorAll("#globalTable tbody tr"));
    return {
      stats: stats.length, statText: stats.join(" | "),
      insights: document.querySelectorAll("#wpbInsights .wpb-insight").length,
      insightText: document.getElementById("wpbInsights").textContent,
      lede: document.getElementById("wpbLede").textContent,
      sel: sel.value, selOptions: sel.options.length,
      quick: quick.map(b => b.getAttribute("data-bench")),
      bench: document.getElementById("wpbBenchOut").textContent,
      math: document.getElementById("wpbBenchMathBody").textContent,
      rows: rows.length, first: rows[0] ? rows[0].getAttribute("data-id") : "",
      usHighlighted: !!(us && us.classList.contains("highlight")),
      linkHref: link ? link.getAttribute("href") : "", linkTarget: link ? link.getAttribute("target") : "",
      linkSr: link ? link.textContent : "",
      afterMask: after ? (after.maskImage || after.webkitMaskImage || "none") : "none",
      peers: peers.length, peersNote: document.getElementById("globalTableNote").textContent,
      peerTableNote: peers.some(r => /Canada/.test(r.textContent) && /98/.test(r.textContent)),
      status: document.getElementById("wpbStatus").textContent,
      glyph: document.getElementById("global").innerHTML.indexOf("\u2197") >= 0,
      externalGlyphs: /[\u25A0-\u27BF\u{1F000}-\u{1FAFF}]/u.test(document.getElementById("global").textContent)
    };
  })()`);
  check("WPB glance: 6 computed stat tiles (224 / 11,459,514 / 16.0% / 4.2% / 542 / 5.53x)", wpb0.stats === 6 && /224/.test(wpb0.statText) && /11,459,514/.test(wpb0.statText) && /16\.0%/.test(wpb0.statText) && /4\.2%/.test(wpb0.statText) && /542/.test(wpb0.statText) && /5\.53/.test(wpb0.statText), wpb0.statText);
  check("WPB lede + 6 insights computed from rows", /224/.test(wpb0.lede) && /11,459,514/.test(wpb0.lede) && /16\.0%/.test(wpb0.lede) && /ranks 4th/.test(wpb0.lede) && wpb0.insights === 6 && /El Salvador/.test(wpb0.insightText) && /1,659/.test(wpb0.insightText) && /Rich democracies cluster far below/.test(wpb0.insightText) && /331,555/.test(wpb0.insightText), [wpb0.insights, wpb0.insightText.slice(0, 800)]);
  check("WPB benchmark: wpb=canada URL restores Canada (98/100k, 331,555, 1,502,145 fewer, 5.53x)", wpb0.sel === "canada" && wpb0.selOptions === 224 && /331,555/.test(wpb0.bench) && /1,502,145 fewer/.test(wpb0.bench) && /98/.test(wpb0.bench) && /5\.53/.test(wpb0.bench) && /331,555/.test(wpb0.math) && /98/.test(wpb0.math), [wpb0.sel, wpb0.bench.slice(0, 300)]);
  check("WPB explorer: 224 rows, sorted by rate desc, U.S. row highlighted, 7 quick picks", wpb0.rows === 224 && wpb0.first === "el-salvador" && wpb0.usHighlighted && wpb0.quick.length === 7 && wpb0.quick[0] === "norway" && wpb0.quick[6] === "el-salvador", [wpb0.rows, wpb0.first, wpb0.quick]);
  check("Section 04 peer table: 16 rows, computed note with 5.53x / 98 / 331,555 / 1,502,145", wpb0.peers === 16 && wpb0.peerTableNote && /5\.53/.test(wpb0.peersNote) && /98/.test(wpb0.peersNote) && /331,555/.test(wpb0.peersNote) && /1,502,145/.test(wpb0.peersNote) && /Explore all 224 systems/.test(wpb0.peersNote), wpb0.peersNote);
  check("External links: WPB profile URL, new tab, sr-only text, CSS mask icon (no arrow glyph)", wpb0.linkHref === "https://www.prisonstudies.org/country/norway" && wpb0.linkTarget === "_blank" && /opens in new tab/.test(wpb0.linkSr) && wpb0.afterMask !== "none" && /url\(/.test(wpb0.afterMask) && !wpb0.glyph && !wpb0.externalGlyphs && /sorted by Rate \/100k/.test(wpb0.status), [wpb0.linkHref, wpb0.afterMask]);

  await evalJs('document.querySelector(\'#wpbQuickPicks [data-bench="el-salvador"]\').click(); true'); await sleep(220);
  const wpbEs = await evalJs(`(() => ({ sel: document.getElementById("wpbBenchSelect").value, bench: document.getElementById("wpbBenchOut").textContent, math: document.getElementById("wpbBenchMathBody").textContent, pressed: document.querySelector('#wpbQuickPicks [data-bench="el-salvador"]').getAttribute("aria-pressed"), search: location.search }))()`);
  check("WPB quick pick El Salvador: 1,659/100k, 5,612,746, 3,779,046 more, rank 1, URL wpb=el-salvador", wpbEs.sel === "el-salvador" && /5,612,746/.test(wpbEs.bench) && /3,779,046 more/.test(wpbEs.bench) && /1,659/.test(wpbEs.bench) && /1st of 224/.test(wpbEs.bench) && /5,612,746/.test(wpbEs.math) && wpbEs.pressed === "true" && /(^|[?&])wpb=el-salvador(&|$)/.test(wpbEs.search), [wpbEs.sel, wpbEs.bench.slice(0, 240), wpbEs.search]);

  await evalJs('(() => { const m = document.getElementById("wpbBenchMath"); m.open = true; return true; })()');
  await scrollTo("#global"); await sleep(500); await shoot("desktop-wpb-top.png");
  await scrollTo("#wpbStatGrid"); await sleep(250); await shoot("desktop-wpb-stats.png");
  await scrollTo("#wpbBench"); await sleep(450); await shoot("desktop-wpb-bench.png");
  await scrollTo("#wpbExplorer"); await sleep(450); await shoot("desktop-wpb-explorer.png");

  const typeSearch = async (v) => { await evalJs(`(() => { const s = document.getElementById("wpbSearch"); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`); await sleep(160); };
  await typeSearch("norway");
  const wpbSearch = await evalJs('(() => { const rows = Array.from(document.querySelectorAll("#wpbBody tr")); return { n: rows.length, id: rows[0] ? rows[0].getAttribute("data-id") : "", status: document.getElementById("wpbStatus").textContent, empty: document.getElementById("wpbEmpty").hidden }; })()');
  check("WPB search norway: 1 row, status names query, empty state hidden", wpbSearch.n === 1 && wpbSearch.id === "norway" && /Showing 1 of 224/.test(wpbSearch.status) && /matching "norway"/.test(wpbSearch.status) && wpbSearch.empty === true, wpbSearch);
  await typeSearch("zzzz");
  const wpbEmpty = await evalJs('(() => ({ n: document.querySelectorAll("#wpbBody tr").length, hidden: document.getElementById("wpbEmpty").hidden, status: document.getElementById("wpbStatus").textContent }))()');
  check("WPB search no match: 0 rows, empty state shown, status says 0 of 224", wpbEmpty.n === 0 && wpbEmpty.hidden === false && /Showing 0 of 224/.test(wpbEmpty.status), wpbEmpty);
  await typeSearch("");
  await evalJs('document.querySelector(\'#wpbRegionChips [data-region="Oceania"]\').click(); true'); await sleep(200);
  const wpbOc = await evalJs('(() => ({ n: document.querySelectorAll("#wpbBody tr").length, status: document.getElementById("wpbStatus").textContent, pressed: document.querySelector(\'#wpbRegionChips [data-region="Oceania"]\').getAttribute("aria-pressed"), first: document.querySelector("#wpbBody tr").getAttribute("data-id") }))()');
  check("WPB region chip Oceania: 21 rows, aria-pressed, status names region", wpbOc.n === 21 && wpbOc.pressed === "true" && /in Oceania/.test(wpbOc.status) && wpbOc.first === "american-samoa-usa", wpbOc);
  await evalJs('document.getElementById("wpbReset").click(); true'); await sleep(200);
  const wpbReset = await evalJs('(() => ({ n: document.querySelectorAll("#wpbBody tr").length, region: document.querySelector("#wpbRegionChips .is-active").getAttribute("data-region"), metric: document.getElementById("wpbMetric").value, search: document.getElementById("wpbSearch").value }))()');
  check("WPB reset filters: back to 224 rows, All regions, rate metric, empty search", wpbReset.n === 224 && wpbReset.region === "all" && wpbReset.metric === "rate" && wpbReset.search === "", wpbReset);
  await evalJs('(() => { const s = document.getElementById("wpbMetric"); s.value = "occupancy"; s.dispatchEvent(new Event("change", { bubbles: true })); return true; })()'); await sleep(220);
  const wpbMetric = await evalJs('(() => { const td = document.querySelector("#wpbBody tr td.wpb-bar-cell"); const bar = td ? td.querySelector(".wpb-cell-bar") : null; return { hasCell: !!td, barWidth: bar ? bar.style.width : "", cells: document.querySelectorAll("#wpbBody td.wpb-bar-cell").length }; })()');
  check("WPB metric occupancy: bar cells render for rows with values", wpbMetric.hasCell && wpbMetric.cells > 180 && /%$/.test(wpbMetric.barWidth), wpbMetric);
  await evalJs('document.querySelector(\'#wpbHead [data-sort="rate"]\').click(); true'); await sleep(220);
  const wpbSort = await evalJs('(() => { const th = document.querySelector(\'#wpbHead [data-sort="rate"]\').closest("th"); const rows = document.querySelectorAll("#wpbBody tr"); return { aria: th.getAttribute("aria-sort"), first: rows[0].getAttribute("data-id"), last: rows[rows.length - 1].getAttribute("data-id"), status: document.getElementById("wpbStatus").textContent }; })()');
  check("WPB sort click rate: toggles from desc to asc (Yemen first, El Salvador last), aria-sort updated", wpbSort.aria === "ascending" && wpbSort.first === "yemen" && wpbSort.last === "el-salvador" && /low to high/.test(wpbSort.status), wpbSort);
  await typeSearch("japan");
  await evalJs('document.querySelector(\'#wpbBody [data-wpb-pick="japan"]\').click(); true'); await sleep(450);
  const wpbPick = await evalJs('(() => ({ sel: document.getElementById("wpbBenchSelect").value, bench: document.getElementById("wpbBenchOut").textContent, pressed: document.querySelector(\'#wpbBody [data-wpb-pick="japan"]\').getAttribute("aria-pressed"), picked: document.querySelector(\'#wpbBody tr[data-id="japan"]\').classList.contains("is-picked"), search: location.search, status: document.getElementById("wpbStatus").textContent }))()');
  check("WPB row Benchmark button (Japan): 33/100k, 111,646, 1,722,054 fewer, row + URL wpb=japan updated", wpbPick.sel === "japan" && /111,646/.test(wpbPick.bench) && /1,722,054 fewer/.test(wpbPick.bench) && /93\.9%/.test(wpbPick.bench) && wpbPick.pressed === "true" && wpbPick.picked && /(^|[?&])wpb=japan(&|$)/.test(wpbPick.search) && /benchmark: Japan/.test(wpbPick.status), [wpbPick.sel, wpbPick.bench.slice(0, 240), wpbPick.search]);

  /* ---------- visual/layout probes on the Transform board ---------- */
  await navigate(BASE_URL + "#systemsim");
  await clickPreset("transform"); await sleep(200);
  await scrollTo("#systemsim"); await sleep(150);
  await shoot("desktop-top.png");
  await scrollTo(".fs-board"); await sleep(150);
  await shoot("desktop-board.png");
  await scrollTo(".fs-below-grid"); await sleep(150);
  await shoot("desktop-below.png");
  // Open the math details and capture the table too.
  await evalJs("(() => { const d = document.getElementById('fsMath'); if (d) d.open = true; return true; })()");
  await scrollTo(".fs-math"); await sleep(150);
  await shoot("desktop-math-open.png");

  const chartBoxes = await evalJs(`(() => {
    const a = document.querySelector('#fsTimelineChart .fs-chart-goal-text').getBoundingClientRect();
    const b = document.querySelector('#fsTimelineChart .fs-chart-end-label').getBoundingClientRect();
    const overlap = !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    return { goal: [Math.round(a.left), Math.round(a.top)], end: [Math.round(b.left), Math.round(b.top)], overlap };
  })()`);
  check("Chart: goal and end labels do not overlap", !chartBoxes.overlap, chartBoxes);
  const ghostBg = await evalJs("getComputedStyle(document.getElementById('fsDownloadMemo')).backgroundColor");
  check("Buttons: ghost button transparent on dark panel", ghostBg === "rgba(0, 0, 0, 0)", ghostBg);

  const deskOverflow = await evalJs(`(() => {
    const de = document.documentElement; const bad = [];
    for (const el of document.querySelectorAll('#systemsim *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > de.clientWidth + 0.5) {
        let scrollable = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          const ox = getComputedStyle(p).overflowX;
          if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') { scrollable = true; break; }
        }
        if (scrollable) continue;
        if (getComputedStyle(el).position === 'fixed') continue;
        bad.push(el.tagName + '.' + el.className + '#' + el.id + ' right=' + Math.round(r.right));
        if (bad.length >= 10) break;
      }
    }
    return { innerWidth: innerWidth, scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, bad };
  })()`);
  check("Desktop 1280: no horizontal overflow", deskOverflow.scrollWidth <= deskOverflow.clientWidth + 1 && deskOverflow.bad.length === 0, deskOverflow);

  /* ---------- the other two engines still work ---------- */
  const otherSims = await evalJs(`(() => {
    const sim = document.getElementById('simChart');
    const force = document.getElementById('forceImpactChart');
    return {
      simSvg: sim ? sim.querySelectorAll('svg').length : 0,
      simRows: force ? force.querySelectorAll('.force-row').length : 0,
      staticRows: document.querySelectorAll('#resultKpis .kpi').length,
      twoLenses: !!document.getElementById('twoLenses'),
      progressBad: document.querySelectorAll('[class*="sim-progress-status."]').length
    };
  })()`);
  check("20-year simulator: chart, 5 force rows, clean status classes", otherSims.simSvg > 0 && otherSims.simRows === 5 && otherSims.progressBad === 0 && otherSims.twoLenses === true, otherSims);
  check("Static model: KPI cards rendered", otherSims.staticRows >= 3, otherSims.staticRows);

  /* ---------- light mode + Backcast desktop screenshot ---------- */
  await evalJs("document.body.classList.remove('dark'); true"); await sleep(250);
  await scrollTo(".fs-hud"); await sleep(150);
  await shoot("desktop-light-top.png");
  await scrollTo(".fs-below-grid"); await sleep(150);
  await shoot("desktop-light-below.png");
  const lightContrast = await evalJs("(() => { const b = getComputedStyle(document.getElementById('fsDownloadMemo')); return { color: b.color, bg: b.backgroundColor }; })()");
  check("Light mode: ghost button readable (not white-on-white)", !/rgb\(255,\s*255,\s*255\)|rgba\(0,\s*0,\s*0,\s*0\)/.test(lightContrast.color), lightContrast);
  await scrollTo("#fsAtlas"); await sleep(650);
  await shoot("desktop-light-atlas.png");
  const lightAtlas = await evalJs("(() => { const cs = s => getComputedStyle(document.querySelector(s)); return { tileColor: cs('#fsAtlasMap .fs-atlas-tile-id').color, statColor: cs('#fsAtlasSummary .fs-atlas-stat strong').color, keylineColor: cs('.fs-atlas-keyline').color, bg: cs('#fsAtlas').backgroundColor, tileBg: cs('#fsAtlasMap .fs-atlas-tile').backgroundColor, csvColor: cs('#fsAtlasCsv').color }; })()");
  const lum = (c) => { const m = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  check("Light mode atlas: tile, stat, keyline, CSV text dark enough on the light card", lum(lightAtlas.tileColor) < 150 && lum(lightAtlas.statColor) < 110 && lum(lightAtlas.keylineColor) < 130 && lum(lightAtlas.csvColor) < 150 && lum(lightAtlas.bg) > 200, lightAtlas);
  await scrollTo("#wpbStatGrid"); await sleep(450);
  await shoot("desktop-light-wpb.png");
  const lightWpb = await evalJs("(() => { const cs = s => getComputedStyle(document.querySelector(s)); return { statColor: cs('#wpbStatGrid .wpb-stat-val').color, labColor: cs('#wpbStatGrid .wpb-stat-lab').color, insightColor: cs('#wpbInsights .wpb-insight p').color, benchColor: cs('#wpbBenchOut .wpb-bench-lead').color, countryColor: cs('#wpbBody .wpb-country').color, bg: cs('#global').backgroundColor, panelBg: cs('#wpbStatGrid .wpb-stat').backgroundColor }; })()");
  check("Light mode WPB: stat, insight, benchmark and link text dark enough on light cards", lum(lightWpb.statColor) < 110 && lum(lightWpb.labColor) < 150 && lum(lightWpb.insightColor) < 150 && lum(lightWpb.benchColor) < 150 && lum(lightWpb.countryColor) < 150 && lum(lightWpb.panelBg) > 200, lightWpb);
  await evalJs("document.body.classList.add('dark'); true"); await sleep(200);
  await scrollTo(".fs-tabs"); await sleep(100);
  await evalJs("document.getElementById('fsTabBackcast').click(); true"); await sleep(200);
  await scrollTo("#fsPanelBackcast"); await sleep(150);
  await shoot("desktop-backcast.png");

  /* ---------- 390px mobile ---------- */
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await navigate(BASE_URL + "?mobile=1#systemsim");
  await evalJs("document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('#fsPresetGrid [data-preset=\"max\"]').click(); true");
  await sleep(250);
  const mob = await evalJs(`(() => {
    const de = document.documentElement; const bad = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.right > de.clientWidth + 0.5)) continue;
      let scrollable = false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') { scrollable = true; break; }
      }
      if (scrollable) continue;
      if (getComputedStyle(el).position === 'fixed') continue;
      bad.push((el.tagName + '.' + (typeof el.className === 'string' ? el.className : '') + '#' + el.id).slice(0, 80) + ' right=' + Math.round(r.right) + ' w=' + Math.round(r.width));
      if (bad.length >= 15) break;
    }
    return { innerWidth: innerWidth, scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, bodyScrollWidth: document.body.scrollWidth, bad };
  })()`);
  check("Mobile 390: no horizontal overflow", mob.scrollWidth <= mob.clientWidth + 1 && mob.bodyScrollWidth <= mob.clientWidth + 1 && mob.bad.length === 0, mob);
  await scrollTo("#systemsim"); await sleep(150); await shoot("mobile-top.png");
  await scrollTo(".fs-facility-panel"); await sleep(150); await shoot("mobile-facility.png");
  await scrollTo(".fs-control-panel"); await sleep(150); await shoot("mobile-controls.png");
  await scrollTo(".fs-below-grid"); await sleep(150); await shoot("mobile-below.png");
  await evalJs("document.getElementById('fsTabBackcast').click(); true"); await sleep(200);
  await scrollTo("#fsPanelBackcast"); await sleep(150); await shoot("mobile-backcast.png");
  const mobBc = await evalJs(`(() => { const de = document.documentElement; const q = s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) }; }; return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, target: q('#fsTargetSlider'), result: q('#fsBackcastResult'), apply: q('#fsApplyBackcast') }; })()`);
  check("Mobile 390 Backcast: no overflow, controls fit", mobBc.scrollWidth <= mobBc.clientWidth + 1 && mobBc.target.r <= 390 && mobBc.apply.r <= 390, mobBc);

  /* ---------- 390px mobile: state mode ---------- */
  await navigate(BASE_URL + "?st=tx&fs=100-100-100-100-100-100-100-100-0&view=backcast#systemsim");
  await sleep(250);
  const mobState = await evalJs('(() => { const de = document.documentElement; const bad = []; for (const el of document.querySelectorAll("#systemsim *")) { const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.right > de.clientWidth + 0.5)) continue; let scrollable = false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === "auto" || ox === "scroll" || ox === "hidden") { scrollable = true; break; } } if (scrollable) continue; if (getComputedStyle(el).position === "fixed") continue; bad.push((el.tagName + "." + (typeof el.className === "string" ? el.className : "") + "#" + el.id).slice(0, 80) + " right=" + Math.round(r.right)); if (bad.length >= 12) break; } const q = s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) }; }; return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, bodyScrollWidth: document.body.scrollWidth, bad, select: q("#fsScopeSelect"), brief: q("#fsScopeBrief"), target: q("#fsTargetSlider"), apply: q("#fsApplyBackcast"), selected: document.getElementById("fsScopeSelect").value, targetOut: document.getElementById("fsTargetOut").textContent }; })()');
  check("Mobile 390 state mode: no overflow, selector/brief/Backcast fit", mobState.scrollWidth <= mobState.clientWidth + 1 && mobState.bodyScrollWidth <= mobState.clientWidth + 1 && mobState.bad.length === 0 && mobState.select.l >= 0 && mobState.select.r <= 390 && mobState.brief.r <= 390 && mobState.target.r <= 390 && mobState.apply.r <= 390 && mobState.selected === "TX" && mobState.targetOut === "124,000", mobState);
  await scrollTo("#systemsim"); await sleep(150); await shoot("mobile-state-top.png");
  await scrollTo("#fsScopeBrief"); await sleep(150); await shoot("mobile-state-brief.png");
  await scrollTo("#fsPanelBackcast"); await sleep(150); await shoot("mobile-state-backcast.png");

  const mobAtlas = await evalJs(`(() => {
    const de = document.documentElement;
    const atlas = document.getElementById("fsAtlas").getBoundingClientRect();
    const map = document.getElementById("fsAtlasMap").getBoundingClientRect();
    const controls = document.querySelector(".fs-atlas-controls").getBoundingClientRect();
    const bad = [];
    for (const el of document.querySelectorAll("#fsAtlas *")) {
      const r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.right > de.clientWidth + 0.5)) continue;
      let scrollable = false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === "auto" || ox === "scroll" || ox === "hidden") { scrollable = true; break; }
      }
      if (scrollable) continue;
      bad.push((el.tagName + "." + (typeof el.className === "string" ? el.className : "") + "#" + el.id).slice(0, 70) + " right=" + Math.round(r.right));
      if (bad.length >= 10) break;
    }
    return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, atlasL: Math.round(atlas.left), atlasR: Math.round(atlas.right), mapR: Math.round(map.right), controlsR: Math.round(controls.right), tiles: document.querySelectorAll("#fsAtlasMap .fs-atlas-tile").length, active: (document.querySelector("#fsAtlasMap .fs-atlas-tile.is-active") || {}).getAttribute ? document.querySelector("#fsAtlasMap .fs-atlas-tile.is-active").getAttribute("data-atlas-state") : "", valDisplay: getComputedStyle(document.querySelector("#fsAtlasMap .fs-atlas-tile-val")).display, bad };
  })()`);
  check("Mobile 390 atlas: fits without overflow, 51 tiles, TX active, compact map hides values", mobAtlas.scrollWidth <= mobAtlas.clientWidth + 1 && mobAtlas.bad.length === 0 && mobAtlas.atlasL >= 0 && mobAtlas.atlasR <= 390 && mobAtlas.mapR <= 390 && mobAtlas.controlsR <= 390 && mobAtlas.tiles === 51 && mobAtlas.active === "TX" && mobAtlas.valDisplay === "none", mobAtlas);
  await scrollTo("#fsAtlas"); await sleep(650); await shoot("mobile-atlas.png");

  /* ---------- 390px mobile: World Prison Brief section ---------- */
  await navigate(BASE_URL + "#global");
  await evalJs("document.body.classList.add('dark'); true"); await sleep(200);
  const mobWpb = await evalJs(`(() => {
    const de = document.documentElement; const bad = [];
    for (const el of document.querySelectorAll("#global *")) {
      const r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.right > de.clientWidth + 0.5)) continue;
      let scrollable = false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === "auto" || ox === "scroll" || ox === "hidden") { scrollable = true; break; }
      }
      if (scrollable) continue;
      bad.push((el.tagName + "." + (typeof el.className === "string" ? el.className : "") + "#" + el.id).slice(0, 70) + " right=" + Math.round(r.right));
      if (bad.length >= 10) break;
    }
    const g = s => document.querySelector(s).getBoundingClientRect();
    return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, bad, stats: document.querySelectorAll("#wpbStatGrid .wpb-stat").length, cols: getComputedStyle(document.getElementById("wpbStatGrid")).gridTemplateColumns.split(" ").length, benchR: Math.round(g("#wpbBenchOut").right), explorerR: Math.round(g("#wpbExplorer").right), rows: document.querySelectorAll("#wpbBody tr").length };
  })()`);
  check("Mobile 390 WPB: no horizontal overflow, 6 stats, benchmark + explorer fit, 224 rows", mobWpb.scrollWidth <= mobWpb.clientWidth + 1 && mobWpb.bad.length === 0 && mobWpb.stats === 6 && mobWpb.cols >= 1 && mobWpb.cols <= 2 && mobWpb.benchR <= 390 && mobWpb.explorerR <= 390 && mobWpb.rows === 224, mobWpb);
  await scrollTo("#wpbStatGrid"); await sleep(350); await shoot("mobile-wpb-stats.png");
  await scrollTo("#wpbBench"); await sleep(450); await shoot("mobile-wpb-bench.png");
  await scrollTo("#wpbExplorer"); await sleep(450); await shoot("mobile-wpb-explorer.png");


  /* ---------- console cleanliness ---------- */
  const hardErrors = errors.filter((e) => !/favicon|ERR_FILE_NOT_FOUND/i.test(e));
  check("No console errors or uncaught exceptions", hardErrors.length === 0, hardErrors);

  const failed = results.filter((r) => !r.ok);
  if (SHOTS) console.log("Screenshots saved to " + SHOT_DIR);
  if (VERBOSE) {
    for (const f of failed) console.log("FAIL " + f.name + (f.detail !== undefined ? "  ::  " + JSON.stringify(f.detail) : ""));
  }
  console.log("\n" + (results.length - failed.length) + " passed, " + failed.length + " failed");
  clearTimeout(hardTimeout);
  cleanup(failed.length ? 1 : 0);
})().catch((e) => {
  console.error("browser smoke error:", e);
  clearTimeout(hardTimeout);
  cleanup(2);
});

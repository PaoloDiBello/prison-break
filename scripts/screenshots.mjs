#!/usr/bin/env node
/*
 * Prison Break - regenerate the README screenshots and the social card.
 *
 * Serves the repository on a loopback port, drives a headless Chromium-based
 * browser over the DevTools protocol (no dependencies, Node 22+), and writes:
 *   docs/screenshots/*.png   - README gallery (1440x900, dark theme)
 *   assets/og-card.png       - 1200x630 social preview (hero at the 2035 Goal step)
 *
 *   node scripts/screenshots.mjs           # regenerate everything
 *   node scripts/screenshots.mjs --only hero,global   # subset of the gallery
 *
 * Set PB_BROWSER to force a browser executable. Exits 0 with SKIP when no
 * Chrome, Edge, Chromium, or Brave install is found.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "docs", "screenshots");
const OG_PATH = path.join(ROOT, "assets", "og-card.png");
const onlyArg = process.argv.indexOf("--only");
const ONLY = onlyArg > -1 && process.argv[onlyArg + 1] ? new Set(process.argv[onlyArg + 1].split(",").map((s) => s.trim())) : null;
const want = (name) => !ONLY || ONLY.has(name);

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".md": "text/markdown; charset=utf-8"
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
const BASE = "http://127.0.0.1:" + server.address().port + "/";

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
      path.join(local, "Chromium", "Application", "chrome.exe"),
      path.join(pf, "BraveSoftware", "Brave-Browser", "Application", "brave.exe")
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
    );
  } else {
    for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable", "brave-browser"]) {
      const found = spawnSync("which", [name], { encoding: "utf8" });
      if (found.status === 0 && found.stdout.trim()) candidates.push(found.stdout.trim().split(/\r?\n/)[0]);
    }
    candidates.push("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium");
  }
  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

const browser = findBrowser();
if (!browser) {
  console.log("SKIP screenshots: no Chrome, Edge, Chromium, or Brave binary found (set PB_BROWSER to override).");
  process.exit(0);
}
if (typeof WebSocket === "undefined") {
  console.error("screenshots requires Node.js 22+ (global WebSocket is not available in this runtime).");
  process.exit(1);
}

const profile = path.join(os.tmpdir(), "pb-shots-" + process.pid + "-" + Date.now());
fs.mkdirSync(profile, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const chrome = spawn(browser, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
  "--disable-dev-shm-usage", "--no-sandbox", "--remote-debugging-port=0",
  "--user-data-dir=" + profile, "about:blank"
], { stdio: "ignore" });

const hardTimeout = setTimeout(() => { console.error("screenshots timed out after 180s"); cleanup(3); }, 180000);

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

(async () => {
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(150);
  if (!fs.existsSync(portFile)) throw new Error("Browser did not expose DevToolsActivePort");
  const [port] = fs.readFileSync(portFile, "utf8").trim().split(/\r?\n/);
  const targets = await getJson("http://127.0.0.1:" + port + "/json/list");
  const page = targets.find((t) => t.type === "page");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let seq = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") {
      errors.push((msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description) || msg.params.exceptionDetails.text);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails));
    return r.result.value;
  };
  const waitFor = async (expression, tries = 120) => {
    for (let i = 0; i < tries; i++) {
      try { if (await evalJs(expression)) return true; } catch (e) {}
      await sleep(120);
    }
    return false;
  };
  const READY = "document.readyState === 'complete' && document.querySelectorAll('#fsPresetGrid [data-preset]').length === 4 && document.querySelectorAll('#wpbBody tr').length === 224";
  const viewport = (width, height, scale = 1) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
  const navigate = async (url, ready = READY) => {
    await send("Page.navigate", { url });
    const ok = await waitFor(ready);
    await evalJs("document.documentElement.style.scrollBehavior = 'auto'; true");
    await sleep(600);
    return ok;
  };
  /* Scroll an element to just below the sticky header. */
  const scrollTo = async (sel, offset = 84) => evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return -1; window.scrollTo(0, Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - ${offset}))); return Math.round(window.scrollY); })()`);
  const shoot = async (file, clip) => {
    const params = { format: "png", fromSurface: true };
    if (clip) params.clip = { ...clip, scale: 1 };
    const r = await send("Page.captureScreenshot", params);
    fs.writeFileSync(file, Buffer.from(r.data, "base64"));
    console.log("saved " + path.relative(ROOT, file).replace(/\\/g, "/") + " (" + Math.round(fs.statSync(file).size / 1024) + " KB)");
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await viewport(1440, 900);

  if (want("hero") || want("og-card")) {
    await viewport(1440, 900);
    await navigate(BASE + "index.html");
    /* Choose the 2035 Goal step and wait for the dot animation and counters to settle. */
    await evalJs("(() => { const s = document.querySelectorAll('#heroSteps .hero-step'); if (s[3]) s[3].click(); return s.length; })()");
    await sleep(3200);
    if (want("hero")) {
      await evalJs("window.scrollTo(0, 0); true");
      await sleep(250);
      const heroH = await evalJs("Math.round(document.querySelector('.hero').getBoundingClientRect().height + window.scrollY)");
      await shoot(path.join(OUT_DIR, "hero.png"), { x: 0, y: 0, width: 1440, height: Math.min(900, heroH) });
    }

    if (want("og-card")) {
      /* 1200x630 is shorter than the hero at full size, so render the page at
         0.8 zoom to fit the whole hero (headline, bars, buttons, dot wall) in
         the card without cropping. */
      await viewport(1200, 630);
      await evalJs("document.body.style.zoom = '0.8'; window.scrollTo(0, 0); true");
      await sleep(500);
      await shoot(OG_PATH);
      await evalJs("document.body.style.zoom = ''; true");
      await viewport(1440, 900);
      await sleep(300);
    }
  }

  if (want("facility") || want("backcast") || want("atlas")) {
    if (!(await navigate(BASE + "index.html"))) throw new Error("Dossier did not initialize");
    if (want("facility")) {
      await evalJs("document.querySelector('#fsPresetGrid [data-preset=\"transform\"]').click(); true");
      await sleep(600);
      await scrollTo("#fsPanelSimulate", 84);
      await sleep(450);
      await shoot(path.join(OUT_DIR, "facility.png"));
    }
    if (want("backcast")) {
      await evalJs("document.getElementById('fsTabBackcast').click(); true");
      await sleep(500);
      await scrollTo("#fsPanelBackcast", 84);
      await sleep(450);
      await shoot(path.join(OUT_DIR, "backcast.png"));
    }
    if (want("atlas")) {
      await evalJs("document.getElementById('fsTabSimulate').click(); true");
      await sleep(300);
      await scrollTo("#fsAtlas", 76);
      await sleep(900);
      await shoot(path.join(OUT_DIR, "atlas.png"));
    }
  }

  if (want("global") || want("benchmark") || want("explorer")) {
    if (!(await navigate(BASE + "index.html"))) throw new Error("Dossier did not initialize");
    if (want("global")) {
      await scrollTo("#global", 12);
      await sleep(500);
      await shoot(path.join(OUT_DIR, "global.png"));
    }
    if (want("benchmark")) {
      await evalJs("document.querySelector('#wpbQuickPicks [data-bench=\"norway\"]').click(); true");
      await sleep(500);
      await scrollTo("#wpbBench", 84);
      await sleep(500);
      await shoot(path.join(OUT_DIR, "benchmark.png"));
    }
    if (want("explorer")) {
      await scrollTo("#wpbExplorer", 84);
      await sleep(600);
      await shoot(path.join(OUT_DIR, "explorer.png"));
    }
  }

  if (want("brief")) {
    if (!(await navigate(BASE + "index.html"))) throw new Error("Dossier did not initialize");
    await scrollTo("#brief", 12);
    await sleep(600);
    await shoot(path.join(OUT_DIR, "brief.png"));
  }

  if (want("back-office")) {
    const ok = await navigate(BASE + "back-office.html", "document.readyState === 'complete' && document.querySelectorAll('#boLevers .bo-lever-card').length > 0");
    if (!ok) throw new Error("Back office did not initialize");
    await sleep(500);
    await evalJs("window.scrollTo(0, 0); true");
    await sleep(300);
    await shoot(path.join(OUT_DIR, "back-office.png"));
  }

  if (errors.length) {
    console.error("Page errors while taking screenshots:\n  " + errors.join("\n  "));
    clearTimeout(hardTimeout);
    cleanup(1);
    return;
  }
  clearTimeout(hardTimeout);
  cleanup(0);
})().catch((e) => {
  console.error("screenshots error:", e);
  clearTimeout(hardTimeout);
  cleanup(2);
});

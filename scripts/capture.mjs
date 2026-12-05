/*
 * capture — records one studio scene from the site as a run of pictures.
 *
 * What: opens the site's studio page for a scene in a headless Chrome at
 *       1920 x 1080, asks it for each frame in turn, and saves a picture of
 *       each to public/scenes/<scene>/f0000.jpg and up. Writes meta.json
 *       beside them (frame count and rate) for the video to read.
 * Why:  the clip is then the site's own component, frame for frame, on a
 *       clock this script owns: frame 37 is the same picture on every run,
 *       however slow the machine.
 *
 * Usage:  node scripts/capture.mjs <scene> <seconds> [fps=60]
 * Needs:  the site's dev server running (the site repo),
 *         at STUDIO_URL or http://localhost:5199.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [scene, secondsArg, fpsArg = "60"] = process.argv.slice(2);
if (!scene || !secondsArg) {
  console.error("usage: node scripts/capture.mjs <scene> <seconds> [fps]");
  process.exit(1);
}
const fps = Number(fpsArg);
const frames = Math.round(Number(secondsArg) * fps);
const base = process.env.STUDIO_URL ?? "http://localhost:5199";
const outDir = path.resolve("public/scenes", scene);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const PORT = 9377;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "studio-capture-"));
const chrome = spawn(
  process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, "--window-size=1920,1080", "--hide-scrollbars", `--user-data-dir=${profile}`, "about:blank"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// The profile folder is temporary. If it cannot be removed yet (Chrome is still letting go of it), leave it for the system to clear.
const stop = () => { chrome.kill(); try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* left for the system */ } };

try {
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ }
  }
  if (!target) throw new Error("Chrome did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, (d) => (d.error ? reject(new Error(`${method}: ${d.error.message}`)) : resolve(d.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${base}/studio.html?scene=${encodeURIComponent(scene)}&capture` });

  let ready = false;
  for (let i = 0; i < 120 && !ready; i++) {
    await sleep(250);
    ready = await evaluate("!!(window.__studio && window.__studio.ready)").catch(() => false);
  }
  if (!ready) throw new Error(`the studio never became ready for scene "${scene}" at ${base} (is the site's dev server running, and is the scene in src/studio/scenes.tsx?)`);

  for (let f = 0; f < frames; f++) {
    await evaluate(`window.__studio.frame(${f}, ${fps})`);
    // JPEG at high quality: a tenth the size of PNG, and the clip is encoded to video afterwards anyway.
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
    fs.writeFileSync(path.join(outDir, `f${String(f).padStart(4, "0")}.jpg`), Buffer.from(shot.data, "base64"));
    if (f % 30 === 0) console.log(`${scene}: frame ${f} of ${frames}`);
  }
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify({ scene, frames, fps, width: 1920, height: 1080 }, null, 2));
  console.log(`${scene}: ${frames} frames written to ${outDir}`);
  ws.close();
} finally {
  stop();
}

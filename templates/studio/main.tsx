import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "../index.css";
import "../features/feature-page.css";
import "./studio.css";
import { SCENES, type Scene } from "./scenes";

/*
 * The studio page (see /studio.html): one scene, alone, on a 1920 x 1080
 * stage, played by a clock.
 *
 * Framing: the scene is laid out at the width its page gives it, measured
 * in its finished state, and then enlarged whole (CSS zoom) until it fills
 * the frame with a margin, centered. So every scene comes out as large as
 * it can be, whatever its own shape.
 *
 * Two clocks:
 *   watching   (no &capture) the scene plays in real time, and R replays it.
 *   recording  (&capture) nothing moves by itself. The capture script calls
 *              window.__studio.frame(n, fps) for each frame in turn, and
 *              takes a picture after each call.
 *
 * Recording has to own EVERY moving thing, or the clip would depend on how
 * long each picture took to take. A scene moves in two ways:
 *   by its progress number, which is simply set from the frame; and
 *   by CSS animations and transitions that run on the browser's clock (the
 *     wind, the floating tiles, the throw when our tile lands). Each of
 *     those is paused the first time it is seen and from then on is moved
 *     by hand to "frame time, less the time it first appeared".
 */

declare global {
  interface Window {
    __studio?: {
      /** True once the scene is drawn, framed, and its fonts and images are in. */
      ready: boolean;
      /** Draw frame `n` of a clip at `fps`. Resolves when the frame is on screen. Frames must be asked for in order. */
      frame: (n: number, fps: number) => Promise<void>;
    };
  }
}

const FRAME = { width: 1920, height: 1080 };
/** The share of the frame a scene may fill: the rest is margin. */
const FILL = { width: 0.9, height: 0.86 };

const params = new URLSearchParams(window.location.search);
const name = params.get("scene") ?? "";
const capture = params.has("capture");
const scene: Scene | undefined = SCENES[name];

/** When each clock-driven animation was first seen, in clip time (ms). */
const born = new WeakMap<Animation, number>();

/** Move every CSS animation and transition on the page to clip time `ms`. */
function seek(ms: number) {
  for (const a of document.getAnimations()) {
    if (!born.has(a)) born.set(a, ms);
    a.pause();
    a.currentTime = ms - (born.get(a) ?? 0);
  }
}

const twoFrames = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

let setProgress: (p: number) => void = () => {};
/** Resolves when the scene has been measured and enlarged to fit the frame. */
let framed: Promise<void> = Promise.resolve();

function Stage({ scene }: { scene: Scene }) {
  const [p, set] = useState(1); // drawn finished first, to be measured
  const [zoom, setZoom] = useState(1);
  const [fitted, setFitted] = useState(false);
  /** The scene's full width once measured: wider than `scene.width` when its content overflows that column. */
  const [wide, setWide] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  setProgress = set;

  /* Measure the finished scene at its own size, then enlarge it to fill the
     frame. Fonts first: they change the size of everything. */
  useLayoutEffect(() => {
    let off = false;
    framed = document.fonts.ready.then(twoFrames).then(() => {
      const el = box.current;
      if (off || !el) return;
      /* scrollWidth, not offsetWidth: a scene whose pieces have fixed sizes
         can be wider than the column it was given, and it is the whole
         picture that has to fit in the frame (two of the drive scenes ran
         off the right edge when only the column was measured). The wrapper
         is then made as wide as the picture, so it is centered as a whole. */
      const w = Math.max(el.offsetWidth, el.scrollWidth);
      const z = Math.min((FRAME.width * FILL.width) / w, (FRAME.height * FILL.height) / el.offsetHeight);
      flushSync(() => setWide(w));
      flushSync(() => { setZoom(z); setFitted(true); set(0); });
    });
    return () => { off = true; };
  }, [scene]);

  // Watching: play in real time once framed, and replay on R.
  useEffect(() => {
    if (capture || !fitted) return;
    let raf = 0;
    let t0 = performance.now();
    const tick = (now: number) => {
      set(Math.min(1, (now - t0) / (scene.seconds * 1000)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "r") { set(0); t0 = performance.now(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
  }, [scene, fitted]);

  return (
    <div style={{ ...FRAME, overflow: "hidden", display: "grid", placeItems: "center", background: scene.background }}>
      {/* The same wrapper classes a feature page has, so the scene's styles apply as they do there. */}
      <div
        ref={box}
        className="light redesign-light feature-root studio-scene"
        data-scene={name}
        style={{ zoom, width: wide || scene.width, visibility: fitted ? "visible" : "hidden" }}
      >
        {scene.render(p)}
      </div>
    </div>
  );
}

function List() {
  return (
    <div style={{ padding: 48, fontSize: 20 }}>
      <h1 style={{ fontSize: 32, marginBottom: 16 }}>Studio scenes</h1>
      <ul>
        {Object.entries(SCENES).map(([key, s]) => (
          <li key={key}><a href={`?scene=${key}`} style={{ textDecoration: "underline" }}>{s.title}</a> <code>{key}</code></li>
        ))}
      </ul>
      <p style={{ marginTop: 16, opacity: 0.7 }}>While a scene is playing, press R to replay it.</p>
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(scene ? <Stage scene={scene} /> : <List />);

if (scene && capture) {
  const api = {
    ready: false,
    frame: async (n: number, fps: number) => {
      const ms = (n / fps) * 1000;
      flushSync(() => setProgress(Math.min(1, ms / (scene.seconds * 1000))));
      /* Twice: the first pass meets the transitions this frame's change of
         state has just started, and the second places anything that was
         started in turn by those. */
      seek(ms);
      seek(ms);
      await twoFrames();
    },
  };
  window.__studio = api;
  /* Ready when the scene is framed and every image has been fetched and
     decoded. Images marked lazy would otherwise wait to be scrolled to. */
  const images = () => Promise.all(Array.from(document.images).map((img) => {
    img.loading = "eager";
    return img.decode().catch(() => {});
  }));
  twoFrames().then(() => framed).then(images).then(twoFrames).then(() => {
    /* Whatever ran while the scene was being measured in its finished state
       is thrown away: the clip's clock starts here, at zero. */
    for (const a of document.getAnimations()) a.cancel();
    seek(0);
    api.ready = true;
  });
}

import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground } from "./Ground";
import { FONT, Headline } from "./Title";

/*
 * SceneClip — one recorded studio scene, played frame for frame, with a
 * camera on it.
 *
 * What: shows picture `frame` of public/scenes/<scene>/ (written by
 *       scripts/capture.mjs), and moves the picture the way a camera would:
 *         it arrives (flies up and tilts flat, or pulls back from close in);
 *         it keeps pushing in slowly for as long as it is on screen;
 *         it can be shaken at one moment (a hit);
 *         it leaves by rushing toward the viewer and fading.
 *       A headline can come in OVER the scene part-way through: the scene
 *       steps back and up to make room, and the words rise in under it.
 * Why:  the recordings are exact but, cut in as they are, they only appear:
 *       nothing brings them in and nothing moves between the scene's own
 *       beats, which reads as a slideshow (the client's note on the first
 *       cut). The camera is what makes a recorded scene feel filmed.
 *
 * Two looks:
 *   "full"  the picture fills the frame. For scenes recorded on the dark
 *           ground (the falling tile).
 *   "card"  the picture is a rounded card floating over the dark ground,
 *           with a shadow. For scenes recorded on the site's light page, so
 *           a light scene does not flash white between two dark shots.
 */

export type Caption = { text: string; accent?: number; at: number };

/** Fades a full picture out over the last few percent at each of its four edges (two masks, intersected). */
const EDGE_FEATHER =
  "linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 4%, #000 93%, transparent 100%)";

export function SceneClip({
  scene,
  look = "card",
  shakeAt,
  caption,
  heading,
  speed = 1,
}: {
  /** A line over the top of the scene for as long as it is on screen, saying what it shows. */
  heading?: { text: string; accent?: number; size?: number };
  scene: string;
  look?: "full" | "card";
  /** Seconds into the clip at which the camera is hit. */
  shakeAt?: number;
  /** A headline that comes in over the scene, `at` seconds into the clip. */
  caption?: Caption;
  /** How fast the recording plays: 2 is double speed. `shakeAt` and the caption's `at` are in seconds ON SCREEN, after this is applied. */
  speed?: number;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

  // Arriving: 0 to 1, fast then settling, with no bounce.
  const arrive = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(fps * 0.7) });
  // Leaving: 0 to 1 over the last quarter second.
  const leave = interpolate(frame, [durationInFrames - fps * 0.25, durationInFrames], [0, 1], clamp);
  // The slow push-in, all the way through.
  const push = interpolate(frame, [0, durationInFrames], [0, 0.05]);

  // The hit: a quick jolt that dies away, and a punch toward the viewer.
  const since = shakeAt === undefined ? -1 : frame - shakeAt * fps;
  const hit = since >= 0 ? Math.exp(-since / (fps * 0.11)) : 0;
  const shakeX = hit * Math.sin(since * 1.7) * 26;
  const shakeY = hit * Math.cos(since * 2.3) * 20;

  // The headline's arrival, and how far the scene steps back for it.
  const cap = caption ? spring({ frame: frame - caption.at * fps, fps, config: { damping: 200 }, durationInFrames: Math.round(fps * 0.6) }) : 0;

  // The recording is 60 pictures a second. Played faster, pictures are skipped.
  const src = staticFile(`scenes/${scene}/f${String(Math.round(frame * speed)).padStart(4, "0")}.jpg`);

  /* A full picture starts only a little close in (1.06): any closer and its
     top is outside the frame while the tile is still falling through it. */
  const base = look === "full" ? 1.06 - arrive * 0.06 : 0.8 + arrive * 0.1;
  // For a headline the scene steps back far enough that all of it, top tiles included, stays in the frame above the words.
  const scale = (base + push * (look === "full" ? 0.4 : 1) + hit * 0.04 + leave * 0.14) * (1 - cap * 0.3);
  const rise = look === "card" ? (1 - arrive) * 180 : 0;
  /* The heading: in from above a moment after the scene lands, then fading
     away before the scene leaves. It is sized to stay on one line. */
  const headIn = heading ? spring({ frame: frame - fps * 0.2, fps, config: { damping: 200 }, durationInFrames: Math.round(fps * 0.4) }) : 0;
  const headOut = interpolate(frame, [durationInFrames - fps * 0.7, durationInFrames - fps * 0.3], [1, 0], clamp);
  const headSize = heading ? Math.min(64, 1640 / (heading.text.length * 0.66)) : 0;
  const headWords = heading ? heading.text.split(" ") : [];
  const tilt = look === "card" ? (1 - arrive) * 16 : 0;
  const opacity = interpolate(frame, [0, fps * 0.18], [0, 1], clamp) * (1 - leave);

  return (
    <AbsoluteFill>
      <Ground />
      <style>{FONT}</style>
      <AbsoluteFill style={{ perspective: 1800, alignItems: "center", justifyContent: "center", opacity }}>
        <div
          style={{
            width: 1920,
            height: 1080,
            flexShrink: 0,
            transform: `translate(${shakeX}px, ${rise + shakeY - cap * 120}px) rotateX(${tilt}deg) scale(${scale})`,
            ...(look === "card"
              ? { borderRadius: 34, overflow: "hidden", boxShadow: "0 70px 140px -40px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.08)" }
              : /* A full picture has no edge of its own: it is feathered
                   into the ground, so when it steps back for a headline no
                   rectangle shows where the recording ends. */
                /* Feathered at the edges only, a few percent in from each
                   side. An oval feather reached well into the picture and
                   faded the top of it, where the tile falls in and the
                   upper tiles sit: the slam looked cut off at the top. */
                {
                  WebkitMaskImage: EDGE_FEATHER,
                  maskImage: EDGE_FEATHER,
                  WebkitMaskComposite: "source-in",
                  maskComposite: "intersect",
                }),
          }}
        >
          <Img src={src} style={{ display: "block", width: "100%", height: "100%" }} />
          {heading ? (
            /* What the scene is, in a few words. It floats INSIDE the scene's
               card, across its top margin, on one line, in dark type with
               the brand gradient on its last words: the placement the client
               drew. The scene itself is not moved or resized for it (a first
               version shrank the scene and set the line above the card, in
               two lines of white, which he rejected). The scenes go by
               faster than they can be read, and this line is what tells a
               viewer what they are looking at. */
            <p
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 20,
                margin: 0,
                textAlign: "center",
                whiteSpace: "nowrap",
                fontFamily: "Hecativas, sans-serif",
                fontWeight: 700,
                fontSize: headSize,
                lineHeight: 1,
                color: "#1c1c1e",
                opacity: headIn * headOut,
                transform: `translateY(${(1 - headIn) * -34}px)`,
              }}
            >
              {headWords.map((word, i) => (
                <span
                  key={i}
                  style={{
                    marginRight: i < headWords.length - 1 ? "0.28em" : 0,
                    ...(i >= headWords.length - (heading.accent ?? 0)
                      ? { backgroundImage: "linear-gradient(90deg, #e5643a, #c44b6c 50%, #8b3fa0)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
                      : {}),
                  }}
                >
                  {word}
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </AbsoluteFill>
      {caption ? (
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 70, opacity: 1 - leave }}>
          <Headline text={caption.text} accent={caption.accent} size={92} startAt={caption.at * fps} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
}

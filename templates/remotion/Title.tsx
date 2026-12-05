import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground } from "./Ground";

/*
 * Title and Headline — the video's words.
 *
 *   Headline  one line of large type in the site's heading face, whose
 *             words rise in one after another. Used over a scene.
 *   Title     a line alone on the dark ground: a card. It comes in one of
 *             five ways (`variant`), so that a dozen cards in one video do
 *             not all move alike, and it leaves by rushing toward the viewer
 *             and fading, so the scene after it seems to come from behind.
 *
 * `accent` words, counted from the end of the line, take the brand
 * gradient, the way the site's headlines do.
 *
 * The five ways in:
 *   rise    each word comes up from below, one after another
 *   slam    the whole line drops in from close to the camera and lands
 *           with a jolt
 *   wipe    a bar of the brand gradient crosses the line and uncovers it
 *   split   the plain words come in from the left and the accent words
 *           from the right, on two lines, and meet
 *   flash   each word alone, very large, a few frames apiece; then the
 *           whole line
 *
 * Why: on the site each animation sits under its heading and a paragraph.
 *      In a wide video that is too much to read at once, so a heading is
 *      shown by itself, in large type, and the animation gets the whole
 *      frame to itself (the client's direction for the video). He then asked
 *      for the cards to vary: one movement, repeated, reads as a template.
 */

export type TitleVariant = "rise" | "slam" | "wipe" | "split" | "flash";

export const FONT = `@font-face { font-family: "Hecativas"; font-weight: 700; src: url("${staticFile("fonts/hecativas-bold.woff2")}") format("woff2"); }`;
/* The accent on the title cards: warm orange into gold. Not the brand's own
   orange-to-purple gradient, which was here first: over the dark purple
   ground its purple end sank into the background and its magenta fought
   with it (the client: "the colors are clashing"). Orange and gold are the
   brand's warm end, and stand clear of purple. */
const GRADIENT = "linear-gradient(90deg, #ff8a4c, #ffc56e)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LIT: CSSProperties = { backgroundImage: GRADIENT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textShadow: "none" };

const line = (size: number): CSSProperties => ({
  margin: 0,
  maxWidth: 1620,
  textAlign: "center",
  fontFamily: "Hecativas, sans-serif",
  fontWeight: 700,
  fontSize: size,
  lineHeight: 1.08,
  color: "#fff",
  textShadow: "0 6px 40px rgba(0, 0, 0, 0.55)",
});

/** The words of a line, the last `accent` of them in the gradient. `each` adds a style per word. */
function words(text: string, accent: number, each?: (i: number) => CSSProperties): ReactNode {
  const all = text.split(" ");
  return all.map((word, i) => (
    <span key={i} style={{ display: "inline-block", marginRight: "0.28em", ...(i >= all.length - accent ? LIT : {}), ...each?.(i) }}>
      {word}
    </span>
  ));
}

export function Headline({ text, accent = 0, size = 118, startAt = 0 }: { text: string; accent?: number; size?: number; startAt?: number }) {
  const frame = useCurrentFrame() - startAt;
  const { fps } = useVideoConfig();
  return (
    <>
      <style>{FONT}</style>
      <h1 style={line(size)}>
        {words(text, accent, (i) => {
          // Each word starts three frames after the one before it.
          const t = interpolate(frame - i * 3, [0, fps * 0.32], [0, 1], clamp);
          const eased = 1 - Math.pow(1 - t, 3);
          return { opacity: eased, transform: `translateY(${(1 - eased) * 60}px) scale(${0.9 + eased * 0.1})` };
        })}
      </h1>
    </>
  );
}

/** The whole line drops in from close to the camera and lands with a jolt. */
function Slam({ text, accent, size }: { text: string; accent: number; size: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = spring({ frame, fps, config: { damping: 15, stiffness: 220, mass: 0.7 } });
  const since = frame - fps * 0.14;
  const jolt = since >= 0 ? Math.exp(-since / (fps * 0.08)) : 0;
  return (
    <h1
      style={{
        ...line(size),
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
        transform: `translate(${jolt * Math.sin(since * 2.1) * 18}px, ${jolt * Math.cos(since * 2.7) * 14}px) scale(${interpolate(land, [0, 1], [2.8, 1])})`,
      }}
    >
      {words(text, accent)}
    </h1>
  );
}

/** A bar of the brand gradient crosses the line and uncovers it. */
function Wipe({ text, accent, size }: { text: string; accent: number; size: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [0, fps * 0.42], [0, 1], clamp);
  const across = 1 - Math.pow(1 - t, 3);
  return (
    <div style={{ position: "relative" }}>
      <h1 style={{ ...line(size), clipPath: `inset(-20% ${(1 - across) * 100}% -20% 0)` }}>{words(text, accent)}</h1>
      <span
        style={{
          position: "absolute",
          top: "-6%",
          bottom: "-6%",
          left: `${across * 100}%`,
          width: 16,
          borderRadius: 8,
          background: "linear-gradient(#e5643a, #8b3fa0)",
          boxShadow: "0 0 40px rgba(229, 100, 58, 0.8)",
          opacity: interpolate(t, [0, 0.1, 0.9, 1], [0, 1, 1, 0], clamp),
        }}
      />
    </div>
  );
}

/** The plain words from the left, the accent words from the right, on two lines. */
function Split({ text, accent, size }: { text: string; accent: number; size: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const all = text.split(" ");
  const cut = accent > 0 && accent < all.length ? all.length - accent : Math.ceil(all.length / 2);
  const meet = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(fps * 0.45) });
  const side = (from: number): CSSProperties => ({ ...line(size), opacity: meet, transform: `translateX(${(1 - meet) * from}px)` });
  return (
    <div>
      <h1 style={side(-520)}>{all.slice(0, cut).join(" ")}</h1>
      <h1 style={{ ...side(520), ...LIT, display: "block" }}>{all.slice(cut).join(" ")}</h1>
    </div>
  );
}

/** Each word alone, very large, a few frames apiece; then the whole line. */
function Flash({ text, accent, size }: { text: string; accent: number; size: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const all = text.split(" ");
  const per = Math.max(3, Math.round((fps * 0.5) / all.length));
  const index = Math.floor(frame / per);
  if (index < all.length) {
    const within = (frame % per) / per;
    return (
      <h1 style={{ ...line(size * 1.9), transform: `scale(${1.15 - within * 0.15})`, ...(index >= all.length - accent ? LIT : {}) }}>{all[index]}</h1>
    );
  }
  const pop = spring({ frame: frame - all.length * per, fps, config: { damping: 14, stiffness: 240, mass: 0.6 } });
  return <h1 style={{ ...line(size), transform: `scale(${interpolate(pop, [0, 1], [1.25, 1])})` }}>{words(text, accent)}</h1>;
}

export function Title({ text, accent = 0, size = 118, small, variant = "rise" }: { text: string; accent?: number; size?: number; small?: string; variant?: TitleVariant }) {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  // Leaving: the card rushes at the viewer and fades.
  const leave = interpolate(frame, [durationInFrames - fps * 0.2, durationInFrames], [0, 1], clamp);
  // While it holds, it drifts toward the viewer a little, so it is never still.
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.04]);

  return (
    <AbsoluteFill>
      <Ground />
      <style>{FONT}</style>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - leave, transform: `scale(${drift + leave * 0.35})` }}>
        {variant === "slam" ? (
          <Slam text={text} accent={accent} size={size} />
        ) : variant === "wipe" ? (
          <Wipe text={text} accent={accent} size={size} />
        ) : variant === "split" ? (
          <Split text={text} accent={accent} size={size} />
        ) : variant === "flash" ? (
          <Flash text={text} accent={accent} size={size} />
        ) : (
          <Headline text={text} accent={accent} size={size} />
        )}
        {small ? (
          <p style={{ margin: "36px 0 0", fontFamily: "Outfit, -apple-system, Helvetica, sans-serif", fontSize: 40, color: "#cfc6da", opacity: interpolate(frame, [fps * 0.5, fps * 0.8], [0, 1], clamp) }}>
            {small}
          </p>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

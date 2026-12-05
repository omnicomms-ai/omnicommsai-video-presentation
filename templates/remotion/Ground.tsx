import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/*
 * Ground — the dark brand background every shot sits on, never quite still.
 *
 * What: the dark ground with two soft glows in the brand colors that drift
 *       slowly, each on its own slow circle.
 * Why:  a flat background makes a title card or a held scene look frozen.
 *       A little movement behind everything keeps the whole video alive, and
 *       one shared ground makes the dark shots and the light ones belong to
 *       the same film.
 */
export function Ground() {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const a = { x: 30 + Math.sin(t * 0.5) * 9, y: 38 + Math.cos(t * 0.4) * 8 };
  const b = { x: 72 + Math.cos(t * 0.45) * 10, y: 66 + Math.sin(t * 0.35) * 9 };
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(38% 46% at ${a.x}% ${a.y}%, rgba(229, 100, 58, 0.22), transparent 70%)`,
          `radial-gradient(42% 50% at ${b.x}% ${b.y}%, rgba(139, 63, 160, 0.3), transparent 70%)`,
          "linear-gradient(150deg, #1f1a26, #121016)",
        ].join(", "),
      }}
    />
  );
}

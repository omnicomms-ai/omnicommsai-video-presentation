import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground } from "./Ground";

/*
 * Logo — the closing card: the logo in white, and one line.
 *
 * What: the horizontal logo lands in the middle of the dark ground, from
 *       close to the camera, and the line under it comes up after.
 * Why:  the video ended on the name set in type. The client asked for the
 *       real logo, in white.
 *
 * The logo file (public/logo-horizontal.png, the site's own) is one flat
 * color on a clear background, so it is turned white here by a filter
 * (brightness to nothing, then inverted) and not kept as a second file.
 */
export function Logo({ small }: { small: string }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const land = spring({ frame, fps, config: { damping: 16, stiffness: 180, mass: 0.8 } });
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  return (
    <AbsoluteFill>
      <Ground />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Img
          src={staticFile("logo-horizontal.png")}
          style={{
            width: 1180,
            filter: "brightness(0) invert(1)",
            opacity: interpolate(frame, [0, 6], [0, 1], clamp),
            transform: `scale(${interpolate(land, [0, 1], [1.9, 1]) * drift})`,
          }}
        />
        <p
          style={{
            margin: "54px 0 0",
            fontFamily: "Outfit, -apple-system, Helvetica, sans-serif",
            fontSize: 44,
            color: "#e6dfee",
            opacity: interpolate(frame, [fps * 0.6, fps * 1.0], [0, 1], clamp),
            transform: `translateY(${interpolate(frame, [fps * 0.6, fps * 1.0], [24, 0], clamp)}px)`,
          }}
        >
          {small}
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/*
 * Footage — filmed footage, full frame, with its own sound.
 *
 * What: plays a video file from public/ for the length of the shot. It fades
 *       up from black, drifts toward the viewer very slowly for as long as it
 *       is on (so a locked-off shot is not perfectly still beside the moving
 *       shots round it), and leaves the way every shot here does: a quick
 *       push toward the viewer and a fade.
 * Why:  the video opens with the speaker'speaking to camera. Everything
 *       after him is animation, and his shot has to hand over to it without
 *       a hard cut.
 */
export function Footage({ file }: { file: string }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const up = interpolate(frame, [0, fps * 0.5], [0, 1], clamp);
  const leave = interpolate(frame, [durationInFrames - fps * 0.3, durationInFrames], [0, 1], clamp);
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile(file)}
        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: up * (1 - leave), transform: `scale(${drift + leave * 0.12})` }}
      />
    </AbsoluteFill>
  );
}

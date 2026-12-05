import { Fragment } from "react";
import { AbsoluteFill, Audio, Sequence, Series, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Footage } from "./Footage";
import { Logo } from "./Logo";
import { SceneClip } from "./SceneClip";
import { Title } from "./Title";
import { FPS, SHOTS, SHOW_HEADINGS, TOTAL_FRAMES, shotFrames, speedOf } from "./shots";

/*
 * RoughCut — the whole video, in order, from the shot list, with its
 * sound.
 *
 * A rough cut: the scenes and the title cards at their planned lengths, with
 * a slate standing in for the speaker's footage. It exists to judge the
 * order, the pace, the framing, the motion and the sound before the voice
 * and the final grade go in.
 *
 * Sound:
 *   music    one track under everything (public/music.mp3), started so that
 *            its drop lands on the tile's slam;
 *   effects  wind as the tile falls and a slam with an echo when it lands; a
 *            soft boom each time a title card slams in; a breath of air as
 *            each scene's card flies up. Motion with no sound under it reads
 *            as unfinished: the client asked where the impacts were as soon
 *            as the music went in, and then for the fall to sound like wind
 *            before the slam and for the effects to have air and room round
 *            them (a first pair of dry hits did not).
 */

/**
 * Where in the music TRACK its beat drops, in seconds. Measured from the
 * file, not assumed: the track is quiet until this point and at full level
 * from it.
 */
const MUSIC_DROP = 8.0;

/** How far into a slam title the line lands (see Slam in Title.tsx), in seconds. */
const TITLE_LANDS = 0.1;
/** How long before the tile lands its wind starts, in frames. */
const WIND_LEAD = Math.round(0.45 * FPS);

/** The frame each shot starts on. */
const STARTS: number[] = [];
SHOTS.reduce((at, shot) => { STARTS.push(at); return at + shotFrames(shot); }, 0);

/** Every hit in the video: the frame it lands on, and which sound. */
const IMPACTS = SHOTS.flatMap((shot, i): { at: number; heavy: boolean }[] => {
  if (shot.kind === "scene" && shot.shakeAt !== undefined) return [{ at: STARTS[i] + Math.round((shot.shakeAt / speedOf(shot)) * FPS), heavy: true }];
  if (shot.kind === "title" && shot.variant === "slam") return [{ at: STARTS[i] + Math.round(TITLE_LANDS * FPS), heavy: false }];
  if (shot.kind === "logo") return [{ at: STARTS[i] + Math.round(TITLE_LANDS * FPS), heavy: false }];
  return [];
});

/** The frame the tile hits the ground: the one moment the music has to land on. */
const SLAM = IMPACTS.find((h) => h.heavy)?.at ?? 0;

export function RoughCut() {
  const frame = useCurrentFrame();
  /* The track is started late by however much puts its drop on the slam,
     so re-timing the shots before the slam keeps the two together. It fades
     out over the video's last second and a half. */
  const musicFrom = Math.max(0, SLAM - Math.round(MUSIC_DROP * FPS));
  const fade = interpolate(frame, [TOTAL_FRAMES - FPS * 1.5, TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#121016" }}>
      {/* Under the speaker's intro, from the first frame: the track's own
          groove, muffled and low (public/music-bed.mp3 is that section with
          the top end filtered off), so there is music while he talks without
          it covering his voice. It fades up over the first second and gives
          way as the track itself comes in with its build. The client asked
          for this: the first version of the intro had him speaking over
          silence until the build began. */}
      {musicFrom > 0 ? (
        <Sequence from={0} durationInFrames={musicFrom + FPS * 2}>
          <Audio
            src={staticFile("music-bed.mp3")}
            volume={(f) =>
              0.4 *
              interpolate(f, [0, FPS], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
              interpolate(f, [musicFrom - FPS, musicFrom + FPS * 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
            }
          />
        </Sequence>
      ) : null}
      <Sequence from={musicFrom}>
        <Audio src={staticFile("music.mp3")} volume={0.8 * fade} />
      </Sequence>
      {/* The tile: wind rushing past as it falls, cut off by the slam; then
          the slam itself, with the floor breaking and a long echo. The wind's
          loudest moment is about a third of a second into its file, so it
          starts that much, and a little more, before the hit. */}
      {IMPACTS.filter((hit) => hit.heavy).map((hit, i) => (
        <Fragment key={`slam-${i}`}>
          <Sequence from={Math.max(0, hit.at - WIND_LEAD)} durationInFrames={WIND_LEAD + 4}>
            <Audio src={staticFile("sfx2-wind-fall.mp3")} volume={0.9} />
          </Sequence>
          <Sequence from={hit.at}>
            <Audio src={staticFile("sfx2-ground-slam.mp3")} volume={1} />
          </Sequence>
        </Fragment>
      ))}
      {/* A title that slams in, and the logo: a soft, deep boom with a long airy tail. */}
      {IMPACTS.filter((hit) => !hit.heavy).map((hit, i) => (
        <Sequence key={`boom-${i}`} from={hit.at}>
          <Audio src={staticFile("sfx2-title-boom.mp3")} volume={0.55} />
        </Sequence>
      ))}
      {/* Every scene arrives with a breath of air under it, as its card flies up. */}
      {SHOTS.map((shot, i) =>
        shot.kind === "scene" && shot.shakeAt === undefined ? (
          <Sequence key={`swoosh-${i}`} from={STARTS[i]}>
            <Audio src={staticFile("sfx2-swoosh.mp3")} volume={0.6} />
          </Sequence>
        ) : null,
      )}
      <Series>
        {SHOTS.map((shot, i) => (
          <Series.Sequence key={i} durationInFrames={shotFrames(shot)}>
            {shot.kind === "scene" ? (
              /* The shot list gives a scene's moments in the recording's own
                 seconds; on screen they come sooner by the pace. */
              <SceneClip
                scene={shot.scene}
                look={shot.look}
                speed={speedOf(shot)}
                shakeAt={shot.shakeAt === undefined ? undefined : shot.shakeAt / speedOf(shot)}
                caption={shot.caption ? { ...shot.caption, at: shot.caption.at / speedOf(shot) } : undefined}
                heading={SHOW_HEADINGS ? shot.heading : undefined}
              />
            ) : shot.kind === "title" ? (
              <Title text={shot.text} accent={shot.accent} small={shot.small} size={shot.size} variant={shot.variant} />
            ) : shot.kind === "logo" ? (
              <Logo small={shot.small} />
            ) : shot.kind === "footage" ? (
              <Footage file={shot.file} />
            ) : (
              <Title text={shot.text} small={shot.small} size={90} />
            )}
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
}

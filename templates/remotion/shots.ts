import type { TitleVariant } from "./Title";

/*
 * shots — the video's timeline, as data.
 *
 * What: the shots in order. Each is a title card, a recorded scene, filmed
 *       footage, a logo card, or a placeholder for something not in yet.
 *       Lengths are in seconds.
 * Why:  the order, the lengths, the speeds and the wording are what gets
 *       argued about and changed, many times. Kept as one list, the video is
 *       re-timed and re-worded by editing this file, and nothing else has to
 *       be touched.
 *
 * A scene's `seconds` is how much of its RECORDING is played, and cannot be
 * longer than the recording. How long that takes on screen is `seconds`
 * divided by its speed: see SPEED and `pace`.
 */

export type Shot =
  | {
      kind: "title";
      seconds: number;
      text: string;
      /** How many words, counted from the end, take the accent color. */
      accent?: number;
      small?: string;
      size?: number;
      /** How the card comes in: see Title.tsx. Give neighboring cards different ones. */
      variant?: TitleVariant;
    }
  | {
      kind: "scene";
      seconds: number;
      scene: string;
      /** "full" fills the frame (a scene recorded on the dark ground); "card" floats the scene over it. */
      look?: "full" | "card";
      /** Seconds into the recording at which the camera is hit. */
      shakeAt?: number;
      /** A headline that comes in over the scene, `at` seconds into the recording. */
      caption?: { text: string; accent?: number; at: number };
      /** A line held inside the top of the scene's card, saying what it shows. */
      heading?: { text: string; accent?: number; size?: number };
      /** This scene's own speed, on top of the video's pace: 2 plays it twice as fast as the rest. */
      pace?: number;
    }
  | { kind: "slate"; seconds: number; text: string; small: string }
  /** Filmed footage, with its own sound: a file in public/. Real time, never sped up. */
  | { kind: "footage"; seconds: number; file: string }
  /** The closing card: the logo, with one line under it. */
  | { kind: "logo"; seconds: number; small: string };

export const FPS = 60;

/**
 * The pace of the whole video: every recorded scene plays this many times
 * faster than it was recorded (by skipping frames), and every title card is
 * up for its length divided by this, but never less than SHORTEST_TITLE,
 * because a line has to be up long enough to be read. Footage, slates and
 * the logo are real time.
 */
export const SPEED = 1;
export const SHORTEST_TITLE = 1.05;

/** Whether a scene's `heading` is drawn over it. */
export const SHOW_HEADINGS = true;

/*
 * A line of more than five words is not one card: break it into a run of
 * short cards, one after another.
 */
export const SHOTS: Shot[] = [
  // The opening: footage, or a slate until the footage exists.
  { kind: "slate", seconds: 6, text: "Intro", small: "Footage to come" },
  // The problem, in short cards.
  { kind: "title", seconds: 1.5, text: "The problem.", size: 160, variant: "slam" },
  { kind: "title", seconds: 1.5, text: "In a few words.", accent: 2, size: 140, variant: "split" },
  // The hero moment: the action first, with nothing said, then the line under it.
  // { kind: "scene", seconds: 6, scene: "your-hero-scene", look: "full", shakeAt: 1, caption: { text: "The line", accent: 1, at: 2.5 } },
  // A feature: a card, then its scene.
  // { kind: "title", seconds: 1.5, text: "What it does", accent: 1, variant: "wipe" },
  // { kind: "scene", seconds: 6, scene: "your-scene" },
  // The close.
  { kind: "logo", seconds: 4.5, small: "Where to go next" },
];

export const frames = (seconds: number) => Math.round(seconds * FPS);
/** How fast a scene's recording plays: the video's pace times the scene's own. */
export const speedOf = (shot: Shot) => SPEED * (shot.kind === "scene" ? shot.pace ?? 1 : 1);
/** How long a shot is on screen, in frames, with the pace applied. */
export const shotFrames = (shot: Shot) =>
  frames(
    shot.kind === "slate" || shot.kind === "logo" || shot.kind === "footage"
      ? shot.seconds
      : shot.kind === "title"
        ? Math.max(SHORTEST_TITLE, shot.seconds / SPEED)
        : shot.seconds / speedOf(shot),
  );
export const TOTAL_FRAMES = SHOTS.reduce((sum, s) => sum + shotFrames(s), 0);

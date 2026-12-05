import type { ReactNode } from "react";
// import YourScene from "../features/your-feature/YourScene";

/*
 * scenes — the sections of the site that can be opened alone in the studio
 * (see /studio.html), and so recorded for a video.
 *
 * What: one entry per scene: the component, drawn from a progress of 0 to 1,
 *       and how it is framed for a wide video.
 * Why:  an animated section usually already plays from one number (a scroll
 *       position, a timer). Here that number comes from a clock the recorder
 *       owns, so the same component plays as a clip.
 *
 * A scene is NOT shown as it is on the site: the animation alone, in the
 * middle of the frame, as large as it will go. The section's heading and
 * paragraph are left out here and set as a title card in the video project.
 * Anything else a scene needs changed for the wide frame goes in studio.css,
 * under the scene's name. The site's own styles are not touched.
 */

export type Scene = {
  /** What the scene is, for the studio's list. */
  title: string;
  /** The scene at a progress of 0 to 1: the animation only, no heading. */
  render: (progress: number) => ReactNode;
  /** How many seconds the progress takes to run from 0 to 1. After that it holds at 1 while the scene's own loops carry on. */
  seconds: number;
  /** The width the scene is laid out at before it is enlarged to fill the frame: about the width of the column the site draws it in. */
  width: number;
  /** The frame's color behind the scene. */
  background: string;
};

export const SCENES: Record<string, Scene> = {
  /* Add one entry per scene. Example:

  "your-scene": {
    title: "What it shows (which page it is from)",
    render: (p) => <YourScene progress={p} />,
    seconds: 6,
    width: 1100,
    background: "#f6f7f9",
  },

  A scene with no progress number (a pure CSS loop) is still recorded:
  render: () => <YourLoop />, and `seconds` is only how long to hold it. */
};

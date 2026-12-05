import { Composition } from "remotion";
import { RoughCut } from "./RoughCut";
import { FPS, TOTAL_FRAMES } from "./shots";

/*
 * The video's compositions.
 *
 *   RoughCut   the whole video from the shot list (src/shots.ts)
 */
export function Root() {
  return (
    <>
      <Composition id="RoughCut" component={RoughCut} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    </>
  );
}

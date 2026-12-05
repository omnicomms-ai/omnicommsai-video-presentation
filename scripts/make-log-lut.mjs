/*
 * make-log-lut — writes the color table that turns Apple Log footage into a
 * normal picture.
 *
 * What: writes footage/apple-log-to-rec709.cube, a 3D lookup table. For every
 *       color the camera can record in Apple Log, it holds the color to show
 *       on an ordinary (Rec. 709) screen.
 * Why:  the speaker's intro was shot on an iPhone in Apple Log, which keeps
 *       the highlights and shadows by recording a flat, gray picture meant
 *       to be converted afterwards. ffmpeg has no Apple Log setting, so the
 *       conversion is done here, from Apple's published curve, and handed to
 *       ffmpeg as a table.
 *
 * The steps, for each color:
 *   1. undo Apple Log, to get the light the sensor saw (Apple's formula and
 *      constants, from the Apple Log Profile White Paper);
 *   2. move from the camera's wide color space (Rec. 2020) to the screen's
 *      (Rec. 709), a fixed matrix;
 *   3. EXPOSURE, then roll the highlights off so bright windows and lamps
 *      do not clip to flat white;
 *   4. encode for the screen (gamma), then a little CONTRAST and SATURATION.
 * Steps 1 and 2 are fixed. The three numbers in capitals are the grade: a
 * matter of taste, set below, and the only things to change.
 *
 * Usage: node scripts/make-log-lut.mjs [exposure] [contrast] [saturation]
 */
import fs from "node:fs";

const EXPOSURE = Number(process.argv[2] ?? 1.25);
const CONTRAST = Number(process.argv[3] ?? 1.12);
const SATURATION = Number(process.argv[4] ?? 1.12);
const SIZE = 33;

// Apple Log to scene light.
const R0 = -0.05641088, RT = 0.01, C = 47.28711236, BETA = 0.00964052, GAMMA = 0.08550479, DELTA = 0.69336945;
const PT = C * (RT - R0) ** 2;
const unlog = (p) => (p >= PT ? 2 ** ((p - DELTA) / GAMMA) - BETA : p >= 0 ? Math.sqrt(p / C) + R0 : R0);

// Rec. 2020 to Rec. 709, on linear light.
const M = [
  [1.6605, -0.5876, -0.0728],
  [-0.1246, 1.1329, -0.0083],
  [-0.0182, -0.1006, 1.1187],
];

// Highlights roll off toward white instead of clipping: anything up to WHITE times mid-level light still has detail.
const WHITE = 8;
const rolloff = (x) => (x <= 0 ? 0 : (x * (1 + x / (WHITE * WHITE))) / (1 + x));
const encode = (x) => Math.max(0, Math.min(1, x)) ** (1 / 2.2);
// Contrast pivots on middle gray, so it deepens the shadows and lifts the highlights about the same.
const contrast = (v) => Math.max(0, Math.min(1, (v - 0.45) * CONTRAST + 0.45));

const lines = [`TITLE "Apple Log to Rec.709 (exposure ${EXPOSURE}, contrast ${CONTRAST}, saturation ${SATURATION})"`, `LUT_3D_SIZE ${SIZE}`];
for (let b = 0; b < SIZE; b++) {
  for (let g = 0; g < SIZE; g++) {
    for (let r = 0; r < SIZE; r++) {
      const lin = [r, g, b].map((v) => unlog(v / (SIZE - 1)));
      let rgb = M.map((row) => row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]);
      rgb = rgb.map((v) => contrast(encode(rolloff(v * EXPOSURE))));
      const luma = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      rgb = rgb.map((v) => Math.max(0, Math.min(1, luma + (v - luma) * SATURATION)));
      lines.push(rgb.map((v) => v.toFixed(6)).join(" "));
    }
  }
}
fs.mkdirSync("footage", { recursive: true });
fs.writeFileSync("footage/apple-log-to-rec709.cube", lines.join("\n") + "\n");
console.log(`wrote footage/apple-log-to-rec709.cube (exposure ${EXPOSURE}, contrast ${CONTRAST}, saturation ${SATURATION})`);

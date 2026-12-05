/*
 * sfx — asks ElevenLabs for one sound effect.
 *
 * What: sends a written description and a length, and saves the sound as an
 *       mp3.
 * Why:  the video's hits (the tile slamming into the ground, a title landing)
 *       had motion and no sound, which the client noticed at once. These are
 *       made to order, at the length each hit needs.
 *
 * The API key is read from the environment (see apiKey below).
 * Usage: node scripts/sfx.mjs <out.mp3> <seconds> "<description>"
 */
import fs from "node:fs";
import path from "node:path";

/* The key comes from the environment, never from a command line:
 *   ELEVENLABS_API_KEY        the key itself, already in the shell; or
 *   ELEVENLABS_ENV_FILE       the path of an env file holding a line
 *                             ELEVENLABS_API_KEY=...
 * It is sent only as a request header and is never printed or written. */
function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const file = process.env.ELEVENLABS_ENV_FILE;
  if (!file) throw new Error("set ELEVENLABS_API_KEY, or ELEVENLABS_ENV_FILE to an env file that holds it");
  const line = fs.readFileSync(file, "utf8").split("\n").find((l) => l.startsWith("ELEVENLABS_API_KEY="));
  const key = line?.slice("ELEVENLABS_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
  if (!key) throw new Error("no ELEVENLABS_API_KEY in " + file);
  return key;
}

const [out, seconds, text] = process.argv.slice(2);
if (!out || !seconds || !text) {
  console.error('usage: node scripts/sfx.mjs <out.mp3> <seconds> "<description>"');
  process.exit(1);
}

const res = await fetch("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192", {
  method: "POST",
  headers: { "xi-api-key": apiKey(), "content-type": "application/json" },
  body: JSON.stringify({ text, duration_seconds: Number(seconds), prompt_influence: 0.6 }),
});
if (!res.ok) {
  console.error(`sfx failed: HTTP ${res.status} ${(await res.text()).slice(0, 500)}`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
console.log(`wrote ${out}`);

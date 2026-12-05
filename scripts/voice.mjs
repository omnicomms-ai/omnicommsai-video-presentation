/*
 * voice — the narrator's voice on ElevenLabs: make it, and speak with it.
 *
 * What: two commands.
 *         clone   uploads the speaker's recorded voice and creates an
 *                 "instant" clone of it; the new voice's id is saved to
 *                 footage/voice.json.
 *         say     speaks a line in that voice and saves it as an mp3.
 * Why:  the video is narrated in the speaker's own voice, made from
 *       the audio of his intro footage, so the title lines can be spoken
 *       without a recording session for every change of wording.
 *
 * The API key is read from the environment (see apiKey below).
 *
 * Usage:
 *   node scripts/voice.mjs clone <audio file>
 *   node scripts/voice.mjs say <out.mp3> "<the line>"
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

/** A failed call's reason, without echoing anything we sent. */
async function fail(what, res) {
  const body = await res.text();
  throw new Error(`${what} failed: HTTP ${res.status} ${body.slice(0, 400)}`);
}

const [command, a, b] = process.argv.slice(2);

if (command === "clone") {
  const form = new FormData();
  form.append("name", "Launch video narrator");
  form.append("description", "Cloned from the speaker's own intro recording, for the video narration.");
  form.append("remove_background_noise", "true");
  form.append("files", new Blob([fs.readFileSync(a)], { type: "audio/mpeg" }), path.basename(a));
  const res = await fetch(`${API}/voices/add`, { method: "POST", headers: { "xi-api-key": apiKey() }, body: form });
  if (!res.ok) await fail("clone", res);
  const { voice_id } = await res.json();
  fs.writeFileSync(VOICE_FILE, JSON.stringify({ voice_id, from: path.basename(a), created: new Date().toISOString() }, null, 2));
  console.log(`voice created: ${voice_id} (saved to ${VOICE_FILE})`);
} else if (command === "say") {
  const { voice_id } = JSON.parse(fs.readFileSync(VOICE_FILE, "utf8"));
  const res = await fetch(`${API}/text-to-speech/${voice_id}?output_format=mp3_44100_192`, {
    method: "POST",
    headers: { "xi-api-key": apiKey(), "content-type": "application/json" },
    body: JSON.stringify({ text: b, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.85, style: 0.25, use_speaker_boost: true } }),
  });
  if (!res.ok) await fail("say", res);
  fs.mkdirSync(path.dirname(a), { recursive: true });
  fs.writeFileSync(a, Buffer.from(await res.arrayBuffer()));
  console.log(`wrote ${a}`);
} else {
  console.error('usage: node scripts/voice.mjs clone <audio file> | say <out.mp3> "<line>"');
  process.exit(1);
}

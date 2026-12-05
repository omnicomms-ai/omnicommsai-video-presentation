# omnicommsai-video-presentation

A skill for AI agents: how to make a launch video, product video or explainer from a website's own animated sections. The site's real components are recorded frame by frame and assembled in [Remotion](https://www.remotion.dev) with title cards, filmed footage, music and sound effects.

Published by [OmniCommsAI](https://omnicomms.ai), free under the MIT license. It works with any agent that reads skills, and OmniCommsAI AI Teammates follow it directly. It is part of [omnicommsai-skills](https://github.com/omnicomms-ai/omnicommsai-skills).

## What is in it

| File | What it is |
|---|---|
| `SKILL.md` | The workflow and the eleven techniques, each with the reason behind it |
| `titles.md` | Every title treatment by name (Rise, Slam, Wipe, Split, Flash and more), with numbers and frame-by-frame storyboards |
| `templates/studio/` | A page for the site's repository that shows one animated scene alone on a fixed 1920 x 1080 stage |
| `templates/remotion/` | The video project: a shot list, title cards, a camera for each scene, footage, a logo close |
| `scripts/capture.mjs` | Records one scene, one frame at a time, with every clock under the recorder's control |
| `scripts/make-log-lut.mjs` | Builds a lookup table that turns Apple Log footage into normal color |
| `scripts/voice.mjs` | A cloned narrator voice through ElevenLabs |

Sound effects and music are in their own skill, [omnicommsai-video-sound](https://github.com/omnicomms-ai/omnicommsai-video-sound): making them, measuring where they hit, and matching an edit's feel.

## The idea in one picture

```
the website                         the video project
┌──────────────────┐   capture    ┌──────────────────────────────┐
│ animated section │ ───────────► │ frames ─► a clip with a camera│
│ (the real one)   │  60 frames   │                              │
└──────────────────┘   a second   │ shot list: title, scene,     │
                                  │ footage, logo  ─►  the video │
                                  └──────────────────────────────┘
```

Record the real component. Do not rebuild it. The video then cannot drift from the site.

## For a person: what to ask for

- "Make a 60 second product video from the animated sections on our features page."
- "Add a title after the drive scene: Slam, 'No more.', accent on the last word."
- "This line is too long. Make it a Short-Card Run."
- "Give me three 15 second music samples, upbeat, before composing the full track."
- "Grade this Apple Log clip and cut it in as the intro."
- "Make a poster frame from the finished video at 0:27."
- "Give me a contact sheet of the current cut."

## For the agent that just downloaded this

Read this section before doing anything else.

### 1. Know what you can and cannot judge

You can read still frames and measure loudness. You cannot watch motion or hear sound. So render small previews, say plainly what you did not watch or hear, and never render the whole video to test one change.

### 2. Check the machine and ask before installing

```bash
node --version       # Node 20 or newer
ffmpeg -version      # footage, audio measurement, posters
```

- The video project needs Remotion and a browser for recording. Ask the person before installing anything.
- Remotion is free for individuals and for companies of up to three people. Larger companies need a license. Tell the person this before starting.
- The voice script needs an ElevenLabs key. It reads it from `ELEVENLABS_API_KEY`, or from the env file named in `ELEVENLABS_ENV_FILE`. Never put a key in a command line, and never print it.

### 3. Follow the workflow in `SKILL.md`, in order

1. **Agree the story first:** a shot chart (time, picture, on-screen words, sound) before any code.
2. **Add the studio page** from `templates/studio/` to the site's repository, with one entry per scene. It is served by the dev server only and never ships.
3. **Look at one still of every scene** and fix its framing before recording.
4. **Record** each scene: `node scripts/capture.mjs <scene> <seconds>`.
5. **Build the cut** in the shot list (`templates/remotion/shots.ts`). Check stills, then a short excerpt.
6. **Add sound:** effects, then short music samples for the person to choose from, then the full track.
7. **Add footage,** graded, and check its color inside the rendered video.
8. **Final render** only once the cut is approved.

### 4. Rules you must not skip

- Give the person a contact sheet of frames before any final render, and wait for approval.
- Let them hear a short sample before generating a full track. Each generation costs money.
- Five words at most on a title card. A longer line is a run of short cards.
- Never resize or move an approved scene to fit something new.
- Ask before uploading anyone's voice to an outside service.
- Only the owner's own footage and media. Never a placeholder.

### 5. Named eases and the shared library

For eases beyond Remotion's own springs (GSAP's by name, `throw.out(3)` for a controlled overshoot, `overlap` so two parts of a move do not stop together), use [omnicommsai-video-motion](https://github.com/omnicomms-ai/omnicommsai-video-motion): copy its `easing.mjs` into the video project's `src/`.

## Related

[omnicommsai-video-content](https://github.com/omnicomms-ai/omnicommsai-video-content) is the editing layer above this one: the rules for openings, the contact sheet, and cutting vertical clips from wide footage.

## With OmniCommsAI

An AI Teammate with this skill can build the video on their own cloud computer and save every render to the [Shared AI Drive](https://omnicomms.ai/features/shared-ai-drive), where you can open it from your phone or laptop. Read [Why OmniCommsAI](https://omnicomms.ai/features/why-omnicommsai).

## License

[MIT](LICENSE). Use, copy and adapt freely.

---
name: omnicommsai-video-presentation
description: Use when making a launch video, product video, promo, explainer or presentation video from a website's own animated sections or components, or when asked to use Remotion, render site animations to video, record HTML/CSS animations frame by frame, add title cards, background music, sound effects, an AI voice-over or cloned narrator voice (ElevenLabs), color grade Apple Log or ProRes footage with ffmpeg, cut a filmed intro into an animated video, make a video poster or thumbnail, or put the finished video on a site.
---

# Video Presentation From A Site's Own Animations

## Overview

A video assembled from a website's animated sections, filmed footage, title cards, music and sound effects.

**Core principle: record the real component, do not rebuild it.** Each animated section is opened alone on a fixed stage and photographed one frame at a time, with every clock under the recorder's control. A video tool (Remotion) then assembles the clips with titles, footage and sound from ONE list of shots. The video cannot drift from the site, and adding a scene costs minutes.

**Second principle: the person judges with eyes and ears; you cannot.** You can read still frames and measure loudness. You cannot watch motion or hear sound. Render small previews, say what you did not watch or hear, and never render the whole video to test one change.

## What is in this folder

| Need | File |
|---|---|
| A page that shows one scene alone, for the site repo | `templates/studio/` |
| The video project | `templates/remotion/` |
| Record a scene | `node scripts/capture.mjs <scene> <seconds> [fps=60]` |
| Turn Apple Log footage into normal color | `node scripts/make-log-lut.mjs [exposure] [contrast] [saturation]` |
| Clone a voice, speak a line | `node scripts/voice.mjs clone <audio>` / `say <out.mp3> "<line>"` |

**Sound effects and music are their own skill: `omnicommsai-video-sound`,** in the sibling folder. It makes them (`scripts/sound.mjs sfx|music`), measures where each one hits (`scripts/measure.mjs`), holds the descriptions that worked (`recipes.md`), and takes a reference edit apart into its pacing (`scripts/dissect.mjs`). The two scripts that used to be here moved there. Technique 7 below is the short version of what that skill says in full.

For title cards, read `titles.md`: every title treatment by name (Rise, Slam, Wipe, Split, Flash, Short-Card Run, Caption After Action and the rest), with the numbers to rebuild each and the rules for the words.

For named eases beyond Remotion's springs (GSAP's by name, `throw.out(3)` for a controlled overshoot, `overlap` so two parts of a move do not stop together), use the shared library in the sibling folder `omnicommsai-video-motion`: copy its `easing.mjs` into the project's `src/`. Its README has the names. The same names shape the camera moves in `omnicommsai-video-content`.

The templates are generic and type-check as a set. Copy them, then fill in the scenes and the shots. Each file's header says what it does and why. The voice script takes its ElevenLabs key from `ELEVENLABS_API_KEY`, or from the env file named in `ELEVENLABS_ENV_FILE`.

## Workflow

1. **Agree the story.** A shot chart (time, picture, on-screen words, sound) and a script, before any code.
2. **Add the studio page to the site** and one entry per scene.
3. **Look at one frame of every scene** before recording, and fix its framing.
4. **Record** every scene.
5. **Build the cut** in the shot list. Check stills, then a short excerpt.
6. **Add sound:** effects, then music samples to choose from, then the full track.
7. **Add footage:** grade it, cut it in, check its color inside the video.
8. **Final:** re-record at double resolution and render at 4K, once the cut is locked.

## The techniques

### 1. The studio: one scene, alone, on a fixed stage

A second HTML entry in the site's repo that only the dev server serves (it is not one of the build's inputs, so it never ships). It mounts ONE component by name, inside the same wrapper classes its page uses, on a 1920 x 1080 box.

*Why:* a page has a nav, a scroll position, neighbors and lazy loading. A stage has none of them, so a scene looks the same on every run.

**Auto-fit.** The scene is laid out at the width its page gives it, drawn in its FINISHED state, measured, then enlarged whole with CSS `zoom` until it fills the frame with a margin. Measure `scrollWidth`, not `offsetWidth`: content with fixed sizes overflows its column and would run off the frame edge.

*Why zoom and not a transform:* zoom changes layout size, so the scene is re-laid out crisp at the larger size. A transform would enlarge a small rendering.

### 2. Deterministic capture: the recorder owns every clock

A scene moves in two ways, and both must be driven by the frame number:

- **By a progress number** (0 to 1) the component already takes from scrolling or a timer. Set it from the frame: `progress = frame / fps / seconds`.
- **By CSS animations and transitions** on the browser's clock. On every frame, walk `document.getAnimations()`. The first time an animation is seen, pause it and note the clip time. From then on set `currentTime = clipTime - timeFirstSeen`.

*Why:* a screenshot takes a variable time. If anything runs on the real clock, frame 37 differs between runs and motion stutters. With both owned, a clip is identical every time.

Details that matter:
- Frames are asked for **in order**. A transition is born when a state flips, and its age counts from that frame.
- Seek twice per frame: the second pass catches animations started by the first.
- Before frame 0, cancel whatever ran while the scene was being measured, and force lazy images to load and decode.
- Record at **60 frames a second**. At 30, fast motion and short loops alias into stutter.
- Save frames as high-quality JPEG while iterating (a tenth the size of PNG); lossless for the final.

### 3. A video treatment for each scene

A site section is not shown as it is on the site. One stylesheet, loaded only by the studio, changes a scene under its own name.

- The **animation alone**, centered, as large as it goes. Headings and paragraphs come out and become title cards.
- A card's background, border and rounding are removed so the scene fills the frame.
- A part that does not read at video speed is replaced by something simpler driven by the same progress variable.
- Selectors name the wrapper twice (`.studio-scene[data-scene="x"] .thing`) so they outrank the site's rule whichever stylesheet loads last.

*Why a separate stylesheet:* the site stays untouched, and every difference between site and video is in one place.

### 4. The timeline as data

One file lists the shots: kind (title, scene, footage, logo), length, wording, and options. The composition is a loop over that list.

*Why:* order, length, speed and wording change dozens of times. Editing numbers and strings in one list is the only thing that keeps up.

**Pace.** One number speeds the whole video; each scene has its own multiplier on top. A recorded scene plays faster by skipping frames (`recordedFrame = frame * speed`). Title cards divide their length by the pace but never go below a floor, because a line must be up long enough to read. Filmed footage is never sped up.

### 5. A camera on every recorded clip

A recording cut in as it is simply appears. Each clip is wrapped in motion computed from the frame number:

- **Arrival:** a spring from offset, tilted and small to flat and full size.
- **Drift:** a slow push-in for as long as the shot is up, so nothing is ever still.
- **Impact:** at a named moment, a jolt that decays exponentially (`exp(-t / k) * sin(...)`) plus a punch toward the viewer.
- **Exit:** a quick push toward the viewer with a fade, so the next shot seems to come from behind.

Scenes recorded on a light page are shown as a **rounded card floating over a dark ground**, so the video does not flash white between dark shots. A scene recorded on the dark ground fills the frame with its edges feathered by a mask, so no rectangle shows if it steps back. The ground itself has two soft glows on slow circles.

### 6. Title cards

- **Five words at most per card.** A longer line becomes a run of short cards.
- **Several ways in** (words rising, a slam with a jolt, a wipe behind a bar, two halves meeting, single words flashing). Give neighbors different ones; one movement repeated reads as a template.
- **Accent words** take a color checked against the background. A gradient that ends in the background's own hue disappears; use the end of the brand's range that contrasts.
- For the hero moment, **the action first with nothing said, then the words** over or under it.

### 7. Sound, measured not guessed

- **Find where things happen in an audio file** with ffmpeg: `-af asetnsamples=<n>,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level`. This gives loudness per slice. A music track's drop is where the level jumps; an effect's hit is its peak.
- **Align by arithmetic.** Start the track at `momentInVideo - dropInTrack`, computed from the shot list, so re-timing the shots keeps the two together.
- **Extend a short track** by joining a repeat of its main section with a crossfade on a bar line. Say where the join is.
- **Under speech**, play the track's own groove low-passed and quiet from the first frame, then hand over to the real track. Silence under a talking head reads as a mistake.
- **Effects are layered and roomy:** a fall is wind first, cut off by the hit; a hit has a crack and a long echo; scene arrivals get a soft swoosh. A single dry thump is rejected.
- **Samples before full length.** Each generation costs credits. Offer three short samples in different styles, then compose the chosen one at the video's length.

### 8. A cloned narrator voice

Extract the speaker's audio from their own footage with ffmpeg, mono. Clone from the **longest clean take**, not a short clip. Generate one test line and have the person listen before writing or generating the full narration. Generate narration as a few longer passages, not one line per card, so it sounds like one person talking.

**Ask before uploading a voice recording.** It is a person's voice going to an outside service.

### 9. Grading Log footage with a lookup table

Footage shot in a Log profile is flat and gray by design. The conversion is done once per color, in a 3D lookup table, and ffmpeg applies the table.

1. Undo the Log curve to get scene light (the camera maker publishes the formula).
2. Convert from the camera's wide color space to the screen's (a fixed matrix).
3. Exposure, then roll the highlights off so bright areas do not clip.
4. Encode for the screen, then contrast and saturation.

Steps 1 and 2 are fixed. Exposure, contrast and saturation are the grade: the only numbers to argue about. Add light noise reduction before the table and a little sharpening after.

**Tag the result on every color field** (`setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709`). A clip still labeled with the camera's color space is misread by the video tool and comes out visibly darker. Check by comparing the mean brightness of the same frame in the clip and in the rendered video.

Read huge source files in place with ffprobe; never copy them to look. Soft focus and flat light are in the recording; say so, because grading cannot fix them.

### 10. Previews, posters and the final

- **Stills** of single frames to check framing and wording.
- **Excerpts** (`--frames=a-b`) to check a sound or a transition.
- **A poster** is a frame taken from the finished video at a chosen second.
- **The final** is a re-record at double device scale with lossless frames, rendered at 4K. Nothing about the scenes changes.

### 11. Putting it on a site

- A video file does not go in the site's repository. Host it (a video platform, a CDN, a player widget) and keep any local-file preview mode switched off before pushing.
- A player key restricted to certain addresses refuses a local preview: test on staging or allow the local address.
- A CDN that blocks direct access refuses requests with no referring page: test it with a `Referer` header.
- Muted autoplay and a floating mini player are often attributes on the player element, not settings from an app. Read the player's script.
- A floating (`position: fixed`) player inside an ancestor with ANY transform is placed against that ancestor and lands off-screen. Remove the transform, and raise the wrapper above the page.
- A phone's browser may only allow full screen on the `<video>` itself.

## Checking your own work

| Claim | How to check it |
|---|---|
| A scene is framed right | Read a still of a late frame |
| A clip is deterministic | Consecutive frame hashes differ through the motion |
| The drop lands on the hit | Loudness per half second of the rendered file |
| Sound runs to the end | Loudness of the last seconds |
| Footage color is right | Mean brightness, video frame against clip frame |
| The site still builds | Its build and tests; the studio page is not in the output |
| A player plays | A trusted click, not a scripted one |

After every render, report what you checked and what you could not: "I checked stills; I have not watched it through."

## Common mistakes

| Mistake | Instead |
|---|---|
| Porting components into the video tool | Record them from the site |
| Showing a section as it is on the site | Animation only, centered, enlarged |
| Letting CSS animations run on the real clock | Pause and seek each one per frame |
| Resizing an approved scene to fit something new | Ask where it goes; float it inside |
| One long title card | Short cards in sequence |
| Rendering the full video to test a sound | An excerpt |
| Composing full tracks on a guess | Short samples first |
| Trusting a graded clip's color in the video | Compare brightness after the render |
| A loop variable named `path` in zsh | It replaces PATH; name it anything else |
| `cmd $s` with "name seconds" in one variable | zsh passes one argument; write the commands out |

Remotion is free for individuals and companies of up to three people; larger companies need a license.

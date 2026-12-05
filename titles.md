# Title Edits: A Named Catalog

Every title treatment used in the launch video, by name, with the numbers needed to rebuild it and the feedback that shaped it. A request such as "use Slam for the first card and a Short-Card Run for the long line" should be reproducible from this file alone. Working code for all of it is in `templates/remotion/Title.tsx`, `SceneClip.tsx` and `Logo.tsx`.

Frame counts assume 60 frames a second. Sizes are for a 1920 x 1080 frame.

## How to ask for one

Name the edit, give the words, and say which words take the accent:

```
Slam: "Until now." accent 2
Short-Card Run: "Today your information is trapped" / "in scattered documents and messages."
Caption After Action on the hero scene: "We are not married to a model" accent 2, at 2.5 s
```

## The five ways a card arrives

| Name | What the viewer sees | Numbers |
|---|---|---|
| **Rise** | Words come up from below, one after another | Each word starts 3 frames after the one before. Over 0.32 s it moves up 60 px, fades in, and grows from 90% to 100%. Ease-out cubic. |
| **Slam** | The whole line drops in from close to the camera and lands with a jolt | Spring (damping 15, stiffness 220, mass 0.7) scales the line from 2.8 to 1. Opacity in over 4 frames. At 0.14 s a jolt begins: offset of up to 18 px across and 14 px down, shaking as sine and cosine, dying away with a 0.08 s decay. |
| **Wipe** | A glowing bar crosses the line and uncovers it | The line is clipped from the right; the clip opens over 0.42 s, ease-out cubic. A 16 px bar in the accent colors with a soft glow rides the opening edge, fading in over the first tenth and out over the last. |
| **Split** | Plain words from the left, accent words from the right, on two lines, meeting | The line is cut where the accent begins (or in half if there is none). Each half travels 520 px on a spring (damping 200) lasting 0.45 s, fading in as it comes. The second half is in the accent color. |
| **Flash** | Each word alone, very large, a few frames each; then the whole line | Each word shows for `max(3, 0.5 s / word count)` frames at 1.9 times the line's size, shrinking from 115% to 100%. Then the full line pops in on a spring (damping 14, stiffness 240, mass 0.6) from 125%. |

### Storyboards

Each strip is one card read left to right: four moments of the same frame. Times are from the card's first frame. `░` is a word still faint, `▒` is the accent color.

**Rise** (words come up one after another)

```
   0.00 s             0.10 s             0.25 s             0.45 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│              │   │              │   │              │   │              │
│              │   │  Your        │   │  Your  team  │   │  Your  team  │
│  ░░░░        │   │        ░░░░  │   │              │   │  ▒remembers▒ │
│   ↑          │   │         ↑    │   │  ░░░░░░░░░   │   │              │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 first word starts   it lands; the      third word on     all up; the card
 60 px low, faint    next one starts    its way up        now drifts 100→104%
```

**Slam** (the line drops from the camera and jolts)

```
   0.00 s             0.07 s             0.14 s             0.35 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ U N T I      │   │              │   │ ╲            │   │              │
│              │   │  UNTIL NOW.  │   │   Until now. │   │  Until now.  │
│ L   N O      │   │              │   │            ╱ │   │              │
│              │   │              │   │              │   │              │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 2.8 times size,    shrinking fast     lands; the frame   shake has died
 past the edges     on a spring        jolts 18 px        away; boom's tail
                                       BOOM starts 0.10
```

**Wipe** (a glowing bar uncovers the line)

```
   0.00 s             0.14 s             0.28 s             0.42 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│              │   │              │   │              │   │              │
│ ▌            │   │ Any m▌       │   │ Any model,▌  │   │ Any model,   │
│              │   │              │   │              │   │ ▒any app▒    │
│              │   │              │   │              │   │              │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 bar fades in at    bar rides the      nearly across;     bar gone; whole
 the left edge      opening edge  →    slowing (ease-out) line readable
```

**Split** (two halves meet from opposite sides)

```
   0.00 s             0.15 s             0.30 s             0.45 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│              │   │              │   │              │   │              │
│░░░         → │   │  ░Tokens░ →  │   │ Tokens are   │   │ Tokens are   │
│ ←        ▒▒▒ │   │  ← ▒Your▒    │   │   expensive. │   │  expensive.  │
│              │   │              │   │ ▒Your own▒   │   │▒Your own is▒ │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 plain half 520 px  both travelling,   almost met        settled on two
 left, accent half  fading in                            lines, accent
 520 px right                                            below
```

**Flash** (one word at a time, huge, then the whole line)

```
   0.00 s             0.17 s             0.33 s             0.50 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│              │   │              │   │              │   │              │
│    A S K     │   │   O N C E    │   │   ▒D O N E▒  │   │  Ask once.   │
│              │   │              │   │              │   │   ▒Done.▒    │
│              │   │              │   │              │   │              │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 word 1 alone at    word 2 replaces    word 3            full line pops in
 1.9 times size     it (a hard cut)                      from 125%
```

**Short-Card Run** (a long line as cards in a row, each arriving a different way)

```
   card 1 (Wipe)       card 2 (Split)      card 3 (Slam)
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│              │   │              │   │              │
│ Any external │ ⇒ │ can fire     │ ⇒ │ ▒into ours.▒ │
│ system       │   │ ▒a signal▒   │   │              │
│              │   │              │   │              │
└──────────────┘   └──────────────┘   └──────────────┘
   about 1.2 s         about 1.2 s         about 1.2 s
 ⇒ = Zoom-Through Exit: the card rushes at the viewer and fades over its last 0.2 s
```

**Caption After Action** (the scene plays, steps back, the line rises under it)

```
   0.0 s              2.5 s              2.8 s              3.2 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ ┌──────────┐ │   │ ┌──────────┐ │   │  ┌────────┐  │   │  ┌────────┐  │
│ │  scene   │ │   │ │  scene   │ │   │  │ scene  │↑ │   │  │ scene  │  │
│ │  full    │ │   │ │  (hit)   │ │   │  └────────┘  │   │  └────────┘  │
│ └──────────┘ │   │ └──────────┘ │   │   ░░░░░░ ↑   │   │ We are not   │
│              │   │              │   │              │   │ ▒married▒ …  │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 nothing said        the action has     scene shrinks 30%  line is up (a Rise),
                     happened           and lifts 120 px   70 px above the edge
```

**Logo Close** (the last shot)

```
   0.00 s             0.30 s             0.60 s             1.00 s
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ O m n i C o  │   │              │   │              │   │              │
│              │   │ OmniCommsAI  │   │ OmniCommsAI  │   │ OmniCommsAI  │
│ m m s A I    │   │              │   │    ░░░░░░    │   │ omnicomms.ai │
│              │   │              │   │      ↑       │   │              │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
 white logo at      landed at 100%;    the line under    line in; the logo
 190%, past edges   BOOM at 0.10       it rises 24 px    keeps drifting to 105%
```

**When to use which**

- **Slam** for short, heavy lines: a number, a turn ("Until now."), a product name. Pair it with an impact sound.
- **Split** for a line that is a contrast or has a punch word at the end.
- **Wipe** and **Rise** for lines that must be read whole. Use these for anything long.
- **Flash** only for short lines of short words. On a long line the full sentence is on screen too briefly to read; it was replaced on two long cards for exactly that reason.

## What every card does

| Name | What it is | Numbers |
|---|---|---|
| **Drift** | A card is never still while it holds | The whole card scales from 100% to 104% across its time on screen. |
| **Zoom-Through Exit** | A card leaves by rushing at the viewer | Over the last 0.2 s it scales up by a further 35% and fades to nothing. The next shot seems to come from behind it. |
| **Living Ground** | The background moves | Dark ground with two soft glows (one warm, one purple), each on its own slow circle, about 9% of the frame in radius, taking 12 to 18 s per loop. |

## Rules for the words

| Name | Rule | Where it came from |
|---|---|---|
| **Five-Word Rule** | No card carries more than five words. | "Any title text with more than 5 words needs to be broken up into a sequence. It's hard to read." |
| **Short-Card Run** | A longer line becomes cards in a row, split where a speaker would pause. Each is up about 1.2 s. | Same feedback. Example: "Any external system" / "can fire a signal" / "into ours." |
| **Neighbor Variety** | Two cards in a row never arrive the same way. | "I want more dynamic title sequence variations." |
| **Reading Floor** | No card is on screen for less than about 1.05 s, whatever the video's pace. A line the owner says went by too fast gets about three times that. | Titles "disappearing too fast" after the video was sped up. |
| **Accent Tail** | The accent color goes on the LAST words of the line, counted from the end: the words that carry the point. | The site's own headline style. |
| **Accent Contrast** | The accent must stand clear of the background. On a dark purple ground, use warm orange into gold (`#ff8a4c` to `#ffc56e`), not a gradient that ends in purple. | "I don't like that gradient color on top of purple. The colors are clashing." |
| **Size By Length** | Fewer words, bigger type. | Roughly: 2 words 170 to 190 px; 3 words 140 to 150; 4 words 112 to 130; 5 long words 96 to 108. Maximum line width 1620 px, centered, line height 1.08. |
| **Heading Face** | The brand's heading typeface, bold. White on dark. | Matches the site. |

## Titles that share the frame with a scene

| Name | What the viewer sees | Numbers | Status |
|---|---|---|---|
| **Caption After Action** | The scene plays with nothing said. Then it steps back and up, and the line rises in underneath. | At the chosen second, a spring (damping 200, 0.6 s) shrinks the scene by 30% and lifts it 120 px. The line is a Rise, 92 px, 70 px above the bottom edge. A full-frame scene has its edges feathered so no rectangle shows when it steps back. | In use, for the hero moment. "I would show the slam animation first then display the text." |
| **Floating Heading** | One line inside the top of a scene's card, held while the scene plays | 20 px inside the card's top, one line, never wrapping, sized to fit (at most 64 px), dark type with the accent on the last words. In from 34 px above at 0.2 s on a spring; fades out 0.7 to 0.3 s before the scene leaves. The scene is NOT resized or moved for it. | Built, switched off. The owner asked for it, then removed it after seeing it. Keep it available; do not turn it on unasked. |
| **Logo Close** | The logo lands in the middle, then one line appears under it | Logo 1180 px wide, made white by a filter, scales from 190% to 100% on a spring (damping 16, stiffness 180, mass 0.8) and drifts to 105%. The line under it, 44 px, rises 24 px and fades in between 0.6 and 1.0 s. Real time, not sped up. | In use, as the last shot. |

## Sound that belongs to a title

| Name | Rule |
|---|---|
| **Slam Boom** | Every Slam and the Logo Close get a soft, deep boom with a long airy tail, starting 0.1 s into the card, at about 55% volume. Not a dry thump: that was rejected. |
| **Scene Swoosh** | Every scene that arrives as a card gets a soft airy swoosh on its first frame, at about 60% volume. |

## Two mistakes not to repeat

- **A heading that shrinks the scene.** A first version made room for a heading by scaling the scene down and setting the heading above the card in two lines of white. The owner: "I did not want you to resize what was there already." A heading goes inside the card or it does not go in.
- **Speeding titles with the video.** When the whole video was doubled in speed, the titles were excluded: "Not the text titles. The actual animations."

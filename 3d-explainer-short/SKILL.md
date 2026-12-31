---
name: 3d-explainer-short
description: >
  Makes a vertical 3D explainer short from code: one three.js set seen from the same side, a voiceover, a picture
  change on every spoken fact, short captions and synthesized sounds. The example is 43 s about a snowman in a
  winter coat. Local Bun + headless Chrome + ffmpeg, no credits (a new voiceover costs a few cents). Use when the
  user wants a 3D explainer short, a "how does it work" or "what if" short, a faceless 3D story video, or something
  in the style of 3D animation channels such as Zack D. Films. NOT for talking heads or AI footage (use varg-ai).
license: MIT
metadata:
  version: "1.0.0"
  varg.cost.typical: "0 credits for the example; about $0.07 for a new 43 s voiceover"
  varg.runtime.typical: "45 s for 43 s of 1080x1920 video on an Apple Silicon Mac"
  varg.models: "none for the picture; ElevenLabs v3 for the voice"
  varg.outputs: "mp4 9:16"
  varg.engine: "three.js + headless Chrome + ffmpeg"
---

# 3D explainer short

Everything lives in `3d-explainer-short/` in [vargHQ/code2video-templates](https://github.com/vargHQ/code2video-templates).
If the folder is missing: `git clone --depth 1 https://github.com/vargHQ/code2video-templates && cd code2video-templates/3d-explainer-short && bun install`.

| file | what it holds |
|---|---|
| `script.txt` | the spoken words, one caption per line, `\|` breaks a caption into two lines |
| `words.json` | `[word, start, end]` in seconds, for the same words in the same order |
| `page/index.html` | the set, the characters, the camera list and `draw(t)`, which draws any second on its own |
| `sounds.ts` | the sound cues, `[second, sound, volume]` |
| `render.ts` | frames, sound mix, MP4; you rarely change it |

## Make a new one

1. **Check the fact.** Find two sources for the claim before you write a word. If they disagree, pick another topic.
2. **Write the script.** 110 to 240 words. Start with "If you ..., you have a ...". Then a chain: but something goes
   wrong, so you fix it, and the fix brings the next problem. One sentence of science that starts with "You see, ...",
   with a comparison to a thing everybody owns. End on "Congratulations, you have built a ...". Show the user the
   text and wait for a yes.
3. **Make the voice**, then get word times (any tool that returns them, for example Whisper with word timestamps).
   Save them in `words.json`. `bun render.ts --times` checks that both files match and prints the speed:
   aim for 170 to 205 words a minute.
4. **Plan the pictures.** One line per spoken fact: second, what changes, where the camera is. The set stays the
   same, only weather, light and objects change.
5. **Write the scene** in `page/index.html`. Keep the helpers (`mesh`, `mat`, `pop`, `ss`, the camera list) and
   replace the set. No `Math.random()` and no clock inside `draw(t)`, or frames will flicker.
6. **Look before you render.** `bun render.ts --still 1,5,9,14` writes pictures to `out/`. Open them. Check: can a
   person name the subject in one second? Is the subject above the caption? Is anything cut off or inside
   something else?
7. **Render** with `bun render.ts --voice voice.mp3`, then watch the film once with sound and once without.

## Rules

- Own set, own characters, own voice. Do not copy a channel's name, logo, characters or narrator.
- Do not state a number the sources do not have.
- Label the film as made with AI where the platform asks for it.

The guide with the format explained: https://varg.ai/how-to/make-3d-explainer-shorts-with-ai

# 3D explainer short

<img src="https://s3.varg.ai/files/194b94d0-58ff-4e8b-91de-4f1959d04013/file_860dfe4ce46f.webp" width="270" alt="3D explainer short: a winter coat drops onto a snowman under an umbrella and the neighbor yells">

A 43 s vertical 3D short about a question: what happens to a snowman in a winter coat? One three.js set, a voiceover,
a new picture on every spoken fact, short captions, synthesized sounds. Everything on screen is code.
[Watch the example](https://s3.varg.ai/files/194b94d0-58ff-4e8b-91de-4f1959d04013/file_25a34214180b.mp4).

```bash
cd 3d-explainer-short && bun install
bun render.ts                    # out/short.mp4, 1080x1920, 30 fps
bun render.ts --still 3,18,27    # only these seconds, as pictures
bun render.ts --times            # when each word is spoken
bun render.ts --serve            # play it in the browser, without sound
```

Needs [Bun](https://bun.sh), Google Chrome and ffmpeg. The example voice is downloaded on the first render.
On an Apple Silicon Mac the whole film took about 45 s.

## Make your own

Write the words in `script.txt`, record or generate a voice, put the word times in `words.json`, then change the set
in `page/index.html`. An agent can do all of it: point it at [`SKILL.md`](SKILL.md). Why the format works, with
numbers measured on popular films: [How to make 3D explainer shorts with AI](https://varg.ai/how-to/make-3d-explainer-shorts-with-ai).

The fact in the example comes from classroom experiments: [Tes](https://www.tes.com/news/snowman-science),
[NZ Maths](https://nzmaths.co.nz/node/8424). They are informal, so the film gives no melting times.

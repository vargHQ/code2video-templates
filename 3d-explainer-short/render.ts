#!/usr/bin/env bun
// 3D explainer short: a three.js scene timed to a voiceover -> 1080x1920 MP4 with captions and sounds.
// page/index.html exposes draw(seconds); headless Chrome draws every frame, ffmpeg joins them with the sound.
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import puppeteer from "puppeteer-core";
import { captions, report, type Word } from "./captions";
import { wav } from "./sounds";

const DIR = import.meta.dir;
const VOICE = "https://s3.varg.ai/files/194b94d0-58ff-4e8b-91de-4f1959d04013/file_f1e6e2a87a23.mp3";
const { values: cli } = parseArgs({
  options: {
    out: { type: "string", default: join(DIR, "out/short.mp4") },
    voice: { type: "string", default: VOICE },
    fps: { type: "string", default: "30" },
    still: { type: "string" },
    times: { type: "boolean" },
    serve: { type: "boolean" },
    chrome: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});
if (cli.help) {
  console.log(`bun render.ts                 render out/short.mp4
  --still 3,8,14             save those seconds as JPEG pictures in out/ and stop
  --times                    print when each word is spoken and stop
  --serve                    play the scene in a browser, without sound
  --voice FILE_OR_URL        the voiceover (default: the example)
  --out FILE  --fps 30  --chrome PATH`);
  process.exit(0);
}

const script = await Bun.file(join(DIR, "script.txt")).text();
const words: Word[] = await Bun.file(join(DIR, "words.json")).json();
console.log(report(script, words));
if (cli.times) {
  for (const [w, a] of words) console.log(a.toFixed(2).padStart(7), w);
  process.exit(0);
}

const frames = join(DIR, "out/frames");
const types: Record<string, string> = { js: "text/javascript", html: "text/html", json: "application/json" };
let duration = words.at(-1)![2] + 1;
const server = Bun.serve({
  port: 0,
  maxRequestBodySize: 50_000_000,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path.includes("..")) return new Response("no", { status: 400 });
    if (req.method === "POST") {
      await Bun.write(join(DIR, "out", path), await req.arrayBuffer());
      return new Response("ok");
    }
    if (path === "/captions.json") return Response.json(captions(script, words, duration));
    const file = path === "/" ? join(DIR, "page/index.html") : path.startsWith("/three/") ? join(DIR, "node_modules", path) : join(DIR, "page", path);
    if (!existsSync(file)) return new Response("not found", { status: 404 });
    return new Response(Bun.file(file), { headers: { "content-type": types[file.split(".").pop()!] ?? "application/octet-stream" } });
  },
});
const url = `http://localhost:${server.port}/`;
if (cli.serve) {
  console.log(`open ${url}#play  (Ctrl+C stops)`);
  await new Promise(() => {});
}

const chrome = [
  cli.chrome, process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome not found: install Google Chrome or pass --chrome PATH");
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--hide-scrollbars"] });
try {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url);
  await page.waitForFunction("window.ready", { timeout: 60_000 }).catch(() => {
    throw new Error(`the scene did not start: ${errors.join("; ") || "no error text"}`);
  });
  duration = Number(await page.evaluate("window.DUR"));
  const fps = Number(cli.fps);
  const at = cli.still ? cli.still.split(",").map(Number) : Array.from({ length: Math.round(duration * fps) }, (_, i) => i / fps);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const t0 = performance.now();
  await page.evaluate(async (at: number[], still: boolean) => {
    const canvas = document.querySelector("canvas")!;
    for (const [i, t] of at.entries()) {
      (window as any).draw(t);
      const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), "image/jpeg", 0.94));
      await fetch(still ? `/still-${t}.jpg` : `/frames/${String(i).padStart(5, "0")}.jpg`, { method: "POST", body: blob });
    }
  }, at, !!cli.still);
  if (errors.length) throw new Error(errors.join("; "));
  console.log(`${at.length} frames in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
} finally {
  await browser.close();
  server.stop(true);
}
if (cli.still) {
  rmSync(frames, { recursive: true, force: true });
  console.log(`pictures: ${join(DIR, "out")}`);
  process.exit(0);
}

let voice = cli.voice!;
if (/^https?:/.test(voice)) {
  const file = join(DIR, "assets", voice.split("/").pop()!);
  if (!existsSync(file)) {
    const r = await fetch(voice);
    if (!r.ok) throw new Error(`voice: ${r.status} ${voice}`);
    await Bun.write(file, r);
  }
  voice = file;
}
const sounds = join(DIR, "out/sounds.wav");
await Bun.write(sounds, wav(duration));
await Bun.$`ffmpeg -v error -y -framerate ${cli.fps} -i ${frames}/%05d.jpg -i ${voice} -i ${sounds} -filter_complex "[1:a]aresample=48000[v];[v][2:a]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-15:TP=-2:LRA=9[a]" -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 -movflags +faststart -t ${duration} ${cli.out}`;
rmSync(frames, { recursive: true, force: true });
rmSync(sounds);
console.log(`done: ${cli.out}`);

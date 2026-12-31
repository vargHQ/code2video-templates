// script.txt (one caption per line, "|" breaks it into two lines) + words.json (when each word is spoken) -> captions.
export type Word = [text: string, start: number, end: number];
export type Caption = { a: number; b: number; l: string[] };

export function captions(script: string, words: Word[], duration: number): Caption[] {
  const lines = script.split("\n").map((s) => s.trim()).filter(Boolean);
  let i = 0;
  const out = lines.map((line) => {
    const l = line.split("|");
    const n = l.join(" ").split(/\s+/).length;
    const first = words[i];
    const last = words[i + n - 1];
    if (!first || !last) throw new Error(`script.txt has more words than words.json, stopped at "${line}"`);
    i += n;
    return { a: first[1], b: last[2] + 0.55, l };
  });
  if (i !== words.length) throw new Error(`script.txt has ${i} words, words.json has ${words.length}: they must match`);
  out.forEach((c, k) => (c.b = Math.min(c.b, out[k + 1]?.a ?? duration)));
  return out;
}

export function report(script: string, words: Word[]): string {
  const seconds = words.at(-1)![2] - words[0]![1];
  const longest = Math.max(...script.split(/[\n|]/).map((s) => s.trim().split(/\s+/).length));
  return `${words.length} words in ${seconds.toFixed(1)} s = ${Math.round((words.length / seconds) * 60)} words a minute, longest caption line ${longest} words`;
}

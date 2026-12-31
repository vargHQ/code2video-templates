// Small synthesized sounds, no files to license. Each cue is [second, sound, volume].
const SR = 48000;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = () => rnd() * 2 - 1;
type Sound = (t: number, i: number) => number;
const S: Record<string, [seconds: number, make: () => Sound]> = {
  thud: [0.35, () => (t) => Math.sin(2 * Math.PI * (75 * t + 1.1 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 15) + 0.3 * noise() * Math.exp(-t * 60)],
  pop: [0.13, () => { let p = 0; return (t) => Math.sin((p += (2 * Math.PI * 520 * (1 + 1.6 * Math.exp(-t * 45))) / SR)) * Math.exp(-t * 34); }],
  drip: [0.16, () => { let p = 0; const f = 800 + rnd() * 500; return (t) => Math.sin((p += (2 * Math.PI * f * (0.8 + (1.1 * t) / 0.16)) / SR)) * Math.exp(-t * 30); }],
  whoosh: [0.45, () => { let y = 0; return (t) => (y += (noise() - y) * 0.09) * Math.sin((Math.PI * t) / 0.45) ** 2 * 3; }],
  ding: [1.1, () => (t) => (Math.sin(2 * Math.PI * 1320 * t) + 0.5 * Math.sin(2 * Math.PI * 1980 * t)) * Math.exp(-t * 4.5)],
};

export const cues: [number, keyof typeof S, number][] = [
  [0.5, "thud", 0.34], [0.88, "thud", 0.34], [1.4, "thud", 0.34], // three balls of snow
  [1.78, "pop", 0.16], [2.05, "pop", 0.16], [2.17, "pop", 0.16], // face, arms
  [4.4, "ding", 0.07], // sun
  ...[5.9, 6.35, 6.8, 7.2, 11.25, 11.7, 12.2, 12.7, 14.8, 15.9].map((t) => [t, "drip", 0.09] as [number, string, number]),
  [7.75, "whoosh", 0.3], [8.25, "thud", 0.2], // umbrella
  [17.6, "whoosh", 0.3], [18.15, "thud", 0.34], // coat
  [19.4, "pop", 0.2], [24, "whoosh", 0.3], [29.8, "whoosh", 0.25], [31.95, "whoosh", 0.2], [34, "whoosh", 0.25],
  [41.64, "pop", 0.26], [41.8, "pop", 0.26], [41.96, "pop", 0.26], // cans
];

export function wav(duration: number): Uint8Array {
  const n = Math.round(duration * SR);
  const mix = new Float32Array(n);
  for (const [at, name, volume] of cues) {
    const [seconds, make] = S[name]!;
    const sound = make();
    const from = Math.round(at * SR);
    for (let i = 0; i < seconds * SR && from + i < n; i++) mix[from + i]! += sound(i / SR, i) * volume;
  }
  let wind = 0;
  const out = new DataView(new ArrayBuffer(44 + n * 2));
  const tag = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  tag(0, "RIFF"); out.setUint32(4, 36 + n * 2, true); tag(8, "WAVEfmt "); out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, SR, true); out.setUint32(28, SR * 2, true);
  out.setUint16(32, 2, true); out.setUint16(34, 16, true); tag(36, "data"); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    wind += (noise() - wind) * 0.02;
    out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, mix[i]! + wind * 0.09)) * 32767, true);
  }
  return new Uint8Array(out.buffer);
}

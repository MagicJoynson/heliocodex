import { dayText } from '../day';
// What the harbour scene shows at one moment, worked out the same way at build time and in the reader's browser.
// Hours are counted from midnight in Maine on 1 September 2025.
export type Tides = { first: number; cm: number[]; turns: { h: number; cm: number; high: boolean }[]; transits: number[]; moon: number[][]; sun: number[] };

const when = (h: number) => new Date(Date.UTC(2025, 8, 1) + Math.round(h * 60) * 60000);
export const clock = (h: number) => when(h).toISOString().slice(11, 16);
const date = (h: number) => dayText(when(h), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const span = (hours: number) => { const m = Math.round(hours * 60); return `${Math.floor(m / 60)} h ${m % 60} min`; };

/** Down the scene, in per cent: the sky is the top 30, and 7 per cent is one metre of harbour. */
export const down = (metres: number) => +(30 + (8.5 - metres) * 7).toFixed(2);
const blend = (list: number[], i: number) => { const a = Math.floor(i); return list[a] + ((list[a + 1] ?? list[a]) - list[a]) * (i - a); };
export const level = (t: Tides, h: number) => blend(t.cm, (h - t.first) * 10) / 100;
export const moonAt = (t: Tides, h: number) => {
  const i = Math.max(0, Math.min(t.moon.length - 1.001, (h - t.first) * 2));
  const alt = blend(t.moon.map((m) => m[0]), i), az = blend(t.moon.map((m) => m[1]), i);
  return { alt, x: +Math.max(4, Math.min(96, (az - 60) / 2.4)).toFixed(2), y: +(27 - alt * 0.3).toFixed(2) };
};

// the colour overhead and at the horizon, by how high the Sun stands, in degrees
const SKIES: [number, number[], number[]][] = [
  [-18, [3, 5, 12], [6, 9, 18]], [-10, [8, 14, 34], [22, 30, 56]], [-4, [22, 40, 80], [120, 82, 92]], [0, [48, 78, 128], [214, 138, 98]],
  [6, [62, 110, 166], [176, 174, 176]], [20, [66, 124, 186], [142, 180, 212]], [60, [50, 108, 178], [128, 172, 212]],
];
export function skyAt(t: Tides, h: number) {
  const i = Math.max(0, Math.min(t.sun.length - 1.001, (h - t.first) * 2)), sun = blend(t.sun, i);
  const k = Math.max(1, SKIES.findIndex((s) => s[0] >= sun) < 0 ? SKIES.length - 1 : SKIES.findIndex((s) => s[0] >= sun));
  const [a, b] = [SKIES[k - 1], SKIES[k]], f = Math.max(0, Math.min(1, (sun - a[0]) / (b[0] - a[0])));
  const mix = (p: number[], q: number[]) => `rgb(${p.map((v, j) => Math.round(v + (q[j] - v) * f)).join(' ')})`;
  return { sun, top: mix(a[1], b[1]), low: mix(a[2], b[2]), stars: +Math.max(0, Math.min(1, (-sun - 4) / 8)).toFixed(2) };
}

/** The high waters of the month, each with the Moon's last passing before it: at its highest, or lowest underfoot. */
export function tideList(t: Tides) {
  const passes = t.transits.flatMap((h, i) => [{ h, over: true }, { h: (h + (t.transits[i + 1] ?? h + 24.84)) / 2, over: false }]);
  return t.turns.filter((u) => u.high && u.h >= 0 && u.h < 720).map((u) => ({ ...u, moon: passes.filter((p) => p.h <= u.h).pop()! }));
}
export type Tide = ReturnType<typeof tideList>[number];

export function scene(t: Tides, tide: Tide, h: number) {
  const metres = level(t, h), moon = moonAt(t, h), since = h - tide.moon.h;
  const sea = metres < -0.05 ? `${(-metres).toFixed(1)} m below 0 m` : `${Math.max(0, metres).toFixed(1)} m`;
  const passed = tide.moon.over ? 'the Moon’s highest' : 'the Moon’s lowest, under your feet';
  const say = Math.abs(h - tide.h) < 0.06
    ? `High water: ${(tide.cm / 100).toFixed(1)} m, ${span(tide.h - tide.moon.h)} after ${passed}.`
    : Math.abs(since) < 0.06
      ? `The Moon is at its ${tide.moon.over ? 'highest' : 'lowest, under your feet'}. The sea is at ${sea}.`
      : since < 0 ? `${span(-since)} before ${passed}. The sea is at ${sea}.` : `${span(since)} after ${passed}. The sea is at ${sea}.`;
  const gone = moon.alt > 0 ? '' : moonAt(t, h - 1.5).alt > 0 ? ' The Moon has set.' : ' The Moon is below the horizon.';
  // the words on the high water line fade out before the boat reaches them
  const label = (cm: number) => +Math.max(0, Math.min(1, (cm / 100 - metres - 2) / 0.6)).toFixed(2);
  return { metres, label, water: down(metres), moon, sky: skyAt(t, h), time: `${date(h)}, ${clock(h)}`, say: say + gone };
}

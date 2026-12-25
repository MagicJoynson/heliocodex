// The eight scale landmarks, the same on every page that shows the rail (HR-036).
export const LY_KM = 9.4607e12;
export const LANDMARKS: { name: string; value: string; km: number; href: string; of: string }[] = [
  { name: 'Earth, across', value: '12,742 km', km: 12742, href: '/earth', of: 'the Earth’s width' },
  { name: 'Earth to Moon', value: '384,400 km', km: 384400, href: '/worlds/moon', of: 'the distance from the Earth to the Moon' },
  { name: 'Earth to Sun', value: '150 million km', km: 1.496e8, href: '/sun', of: 'the distance from the Earth to the Sun' },
  { name: 'Sun to Neptune', value: '4.5 billion km', km: 4.5e9, href: '/neptune', of: 'the distance from the Sun to Neptune' },
  { name: 'One light year', value: '9.5 trillion km', km: LY_KM, href: '/glossary/light-year', of: 'a light year' },
  { name: 'Nearest star', value: '4.25 light years', km: 4.25 * LY_KM, href: '/stars/proxima-centauri', of: 'the distance to the nearest star' },
  { name: 'Milky Way, across', value: '100,000 light years', km: 1e5 * LY_KM, href: '/learn/the-milky-way', of: 'the width of the Milky Way' },
  { name: 'To Andromeda', value: '2.5 million light years', km: 2.5e6 * LY_KM, href: '/deep-sky/andromeda-galaxy', of: 'the distance to the Andromeda Galaxy' },
];
// The rule usually runs from 1,000 km to 10^20 km, each tenfold the same length. It starts further left for
// something small and runs further right for something larger than the distance to Andromeda.
export function rule(km: number) {
  const lo = km >= 2000 ? 3 : Math.floor(Math.log10(km)) - 1;
  const hi = Math.max(20, Math.ceil(Math.log10(km)));
  const at = (x: number) => Math.min(100, Math.max(0, ((Math.log10(x) - lo) / (hi - lo)) * 100));
  return { at, ticks: Array.from({ length: hi - lo + 1 }, (_, i) => (i / (hi - lo)) * 100) };
}

// a million and above is written in words everywhere on the rail
export function words(x: number, digits = 2): string {
  const v = Number(x.toPrecision(digits));
  const [by, word] = v >= 1e9 ? [1e9, ' billion'] : v >= 1e6 ? [1e6, ' million'] : [1, ''];
  return `${(v / by).toLocaleString('en-GB', { maximumFractionDigits: 2 })}${word}`;
}
const n = (x: number) => words(x);
export const kmAcross = (km: number) => `about ${words(km)} km across`;

/** A record's distance cell as a length ("About 31", "million light years"), or nothing when it is not in light years. */
export function lightYearsAway(value: string, unit = ''): { size: string; km: number } | null {
  if (!/light years/.test(unit)) return null;
  // the million can be in the figure or in the unit
  const by = /billion/.test(value + unit) ? 1e9 : /million/.test(value + unit) ? 1e6 : 1;
  const found = [...value.matchAll(/\d[\d,]*(\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
  if (!found.length) return null;
  const ly = /\d to \d/.test(value) ? Math.sqrt(found[0] * found[1]) : found[0];
  return { size: `${value.charAt(0).toLowerCase()}${value.slice(1)} ${unit.replace(/ away$/, '')} away`, km: ly * by * LY_KM };
}

/** A deep-sky record's size cell as a length, or nothing when it does not give one in light years. */
export function lightYearSize(value: string, unit = ''): { size: string; km: number } | null {
  if (!/light year/.test(unit)) return null;
  const found = [...value.matchAll(/\d[\d,]*(\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
  const ly = found.length ? (/ to /.test(value) ? Math.sqrt(found[0] * found[1]) : found[0]) : /dozen/i.test(value) ? 12 : /twenty/i.test(value) ? 20 : 0;
  if (!ly) return null;
  return { size: `${value.charAt(0).toLowerCase()}${value.slice(1)} light years across`, km: ly * LY_KM };
}
const tenths = ['', 'a tenth', 'a fifth', 'three tenths', 'two fifths', 'half', 'three fifths', 'seven tenths', 'four fifths', 'nine tenths'];
/** The comparison in words: a share of the next landmark up when it is near it, otherwise so many of the one below. */
export function compare(km: number): string {
  const up = LANDMARKS.findIndex((l) => l.km >= km);
  const next = LANDMARKS[up], below = LANDMARKS[(up === -1 ? LANDMARKS.length : up) - 1];
  if (!below) {
    const f = km / next.km;
    if (f >= 0.95) return 'About as wide as the Earth.';
    return f >= 0.15 ? `About ${tenths[Math.round(f * 10)]} of the Earth’s width.` : `The Earth is about ${n(1 / f)} times as wide.`;
  }
  const share = next ? km / next.km : 0;
  if (share >= 0.95) return `About the same as ${next.of}.`;
  if (share >= 0.4) {
    const t = Math.round(share * 10);
    return t === 5 ? `About half ${next.of}.` : `About ${tenths[t]} of ${next.of}.`;
  }
  const times = km / below.km;
  if (below.of === 'a light year' && times >= 1.05) return `About ${n(times)} light years.`;
  return times < 1.05 ? `About the same as ${below.of}.` : n(times) === '2' ? `About twice ${below.of}.` : `About ${n(times)} times ${below.of}.`;
}

// Where each name goes. Worked out at build time for the narrowest screen each layout serves, so that no name
// touches another and no line runs through one. Text keeps its size as the rule grows, so a name that sits clear of a line
// on a phone can meet it on a tablet: each layout is tried at every width given, and the first is the narrowest.
export interface Place { row: number; flip: boolean }
const textWidth = (name: string, value: string) => Math.max(name.length * 7.4, value.length * 7.9) + 18;
const span = (x: number, len: number, flip: boolean): [number, number] => (flip ? [x - len, x] : [x, x + len]);
/** Rows 0 to 2 are above the line (2 nearest it), rows 3 to 5 below (3 nearest it). */
export function place(km: number, name: string, shown: number[], widths: number[]): { me: Place; marks: (Place | null)[]; cost: number } {
  const { at } = rule(km);
  const width = widths[0], grow = widths.map((w) => w / width);
  const items = shown.map((i) => ({ i, x: (at(LANDMARKS[i].km) / 100) * width, len: textWidth(LANDMARKS[i].name, LANDMARKS[i].value),
    rows: i === 7 ? [1, 0] : i === 6 ? [4, 3] : i % 2 ? [2, 1] : [3, 4] }));
  const mx = (at(km) / 100) * width, mlen = name.length * 9.1 + 12;
  // the rows a line from the rule to `row` passes through or ends in
  const between = (row: number, other: number) => (row < 3 ? other >= row && other < 3 : other <= row && other >= 3);
  let best: { cost: number; me: Place; marks: Place[] } | null = null;
  const marks: Place[] = [];
  const cost = (a: Place, ax: number, alen: number, b: Place, bx: number, blen: number) => {
    let c = 0;
    for (const g of grow) {
      const ap = ax * g, bp = bx * g, [a0, a1] = span(ap, alen, a.flip), [b0, b1] = span(bp, blen, b.flip);
      if (a.row === b.row && a0 < b1 && b0 < a1) c += 100;
      if (ap > b0 + 2 && ap < b1 - 2 && between(a.row, b.row)) c += a.row === b.row ? 0 : 100;
      if (bp > a0 + 2 && bp < a1 - 2 && between(b.row, a.row)) c += a.row === b.row ? 0 : 100;
    }
    return c;
  };
  const outside = (x: number, len: number, flip: boolean) => { const [a, b] = span(x, len, flip); return (a < -2 || b > width + 2 ? 1000 : 0); };
  const walk = (k: number, me: Place, sum: number) => {
    if (best && sum >= best.cost) return;
    if (k === items.length) { best = { cost: sum, me, marks: [...marks] }; return; }
    const it = items[k];
    for (const [ri, row] of it.rows.entries()) for (const flip of it.x > width * 0.7 ? [true, false] : [false, true]) {
      const p = { row, flip };
      let c = sum + ri + (flip === it.x > width * 0.7 ? 0 : 0.3) + outside(it.x, it.len, flip) + cost(me, mx, mlen, p, it.x, it.len);
      for (let j = 0; j < k; j++) c += cost(marks[j], items[j].x, items[j].len, p, it.x, it.len);
      marks[k] = p;
      walk(k + 1, me, c);
    }
  };
  // the thing's own name is highest by choice; it drops a row, or goes under the rule, only to stay clear
  for (const [ri, row] of [0, 1, 5, 2, 4, 3].entries()) for (const flip of mx > width * 0.6 ? [true, false] : [false, true]) {
    walk(0, { row, flip }, ri * 2 + outside(mx, mlen, flip));
  }
  const found = best!;
  const out: (Place | null)[] = LANDMARKS.map(() => null);
  items.forEach((it, k) => { out[it.i] = found.marks[k]; });
  return { me: found.me, marks: out, cost: found.cost };
}

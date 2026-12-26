/** Where a line drawn from north to south on Jupiter has got to. `winds` holds one speed in m/s for every half degree from 60 south to 60 north. */
const WIDE = 71492, TALL = 66854;
/** How far one row goes in a day, in degrees of longitude, east first. The same sum is in public/let-go.js. */
export function degreesADay(speed: number, lat: number): number {
  const l = (lat * Math.PI) / 180;
  const out = (WIDE * TALL * Math.cos(l)) / Math.hypot(TALL * Math.cos(l), WIDE * Math.sin(l));
  return ((speed * 86.4) / out) * (180 / Math.PI);
}
/** The line as an SVG path on a map 360 wide and 120 tall. */
export function lineAfter(winds: number[], days: number, start: number): string {
  return 'M' + winds.map((v, i) => `${(start + degreesADay(v, i / 2 - 60) * days).toFixed(1)} ${120 - i / 2}`).join('L');
}
/** The furthest any row has been carried, in km, to the nearest thousand. */
export const goneIn = (winds: number[], days: number): string => (Math.round((Math.max(...winds) * 86.4 * days) / 1000) * 1000).toLocaleString('en-GB');

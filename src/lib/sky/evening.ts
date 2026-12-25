// The moment the stars page opens on: tonight at 21:00 for the reader's place, or the first properly dark time after it.
import { moment, sunFromEarth, toSky } from './place';

export interface Evening {
  at: Date;
  /** 'nine': dark at 21:00. 'later': dark only after it. 'darkest': never properly dark tonight. 'light': the Sun does not set. */
  kind: 'nine' | 'later' | 'darkest' | 'light';
  /** the place is far from the device's clock, so the hour is the place's own, by the Sun */
  there: boolean;
}

export function evening(now: Date, latDeg: number, lonDeg: number): Evening {
  const sunAlt = (d: Date) => { const m = moment(d, latDeg, lonDeg); return toSky(sunFromEarth(m.T), m).altDeg; };
  let nine = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21);
  // a saved place on the other side of the world keeps another evening than this clock does
  const clockLon = (-nine.getTimezoneOffset() / 60) * 15, off = ((((lonDeg - clockLon) % 360) + 540) % 360) - 180;
  const there = Math.abs(off) > 37.5;
  if (there) nine = new Date(nine.getTime() - (off / 15) * 3_600_000);
  let low = nine, lowAlt = sunAlt(nine);
  if (lowAlt < -12) return { at: nine, kind: 'nine', there };
  // up to six in the morning
  for (let mins = 5; mins <= 9 * 60; mins += 5) {
    const d = new Date(nine.getTime() + mins * 60_000), a = sunAlt(d);
    if (a < -12) return { at: d, kind: 'later', there };
    if (a < lowAlt) { low = d; lowAlt = a; }
  }
  return { at: low, kind: lowAlt > -0.8 ? 'light' : 'darkest', there };
}

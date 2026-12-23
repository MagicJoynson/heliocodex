// A small Earth drawn from the site's own day map (Solar System Scope, CC BY 4.0), for the "Try it" controls (HR-034).
// Orthographic, worked dot by dot on a 2D canvas: nothing to load but the map, and no 3D engine.
type V = [number, number, number];
const RAD = Math.PI / 180;
const unit = ([x, y, z]: V): V => { const n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; };
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Sunlight comes from the left, a little from the reader's side so that more of the day half shows. */
export const SUN: V = unit([-1, 0, 0.45]);

export type Map = { data: Uint8ClampedArray; w: number; h: number };
export function loadMap(src = '/textures/2k_earth_day.webp'): Promise<Map> {
  return new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, c.width, c.height);
      done({ data: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height });
    };
    img.onerror = fail;
    img.src = src;
  });
}

// Fill a square canvas with the globe. axis: the north pole's direction; centre: the longitude facing the reader;
// sun: null lights it evenly.
function ball(canvas: HTMLCanvasElement, map: Map, axis: V, centre: number, sun: V | null, fill: number, airless = false, flat = false) {
  const S = canvas.width, R = (S / 2) * fill, g = canvas.getContext('2d')!;
  const out = g.createImageData(S, S), px = out.data;
  const toward: V = Math.abs(axis[2]) > 0.99 ? [0, -1, 0] : [0, 0, 1];
  const e1 = unit([toward[0] - axis[0] * dot(toward, axis), toward[1] - axis[1] * dot(toward, axis), toward[2] - axis[2] * dot(toward, axis)]);
  const e2 = cross(axis, e1);
  for (let j = 0; j < S; j++) {
    const y = (S / 2 - j - 0.5) / R;
    for (let i = 0; i < S; i++) {
      const x = (i + 0.5 - S / 2) / R, rr = x * x + y * y;
      const edge = Math.min(1, Math.max(0, (1 - Math.sqrt(rr)) * R + 0.5));
      if (!edge) continue;
      const n: V = [x, y, Math.sqrt(Math.max(0, 1 - rr))];
      const lat = Math.asin(Math.max(-1, Math.min(1, dot(n, axis))));
      const lon = Math.atan2(dot(n, e2), dot(n, e1)) / RAD + centre;
      const u = ((((lon + 180) % 360) + 360) % 360) / 360;
      const o = (Math.min(map.h - 1, ((0.5 - lat / Math.PI) * map.h) | 0) * map.w + Math.min(map.w - 1, (u * map.w) | 0)) * 4;
      const t = sun ? Math.min(1, Math.max(0, (dot(n, sun) + 0.08) / 0.22)) : 1;
      const light = flat ? 1 : sun ? 0.16 + 0.95 * t : 0.62 + 0.45 * n[2];
      const air = airless ? 0 : (1 - n[2]) ** 3 * (sun ? t : 1); // a soft blue at the edge
      const k = (j * S + i) * 4;
      px[k] = map.data[o] * light * (1 - air) + 110 * air;
      px[k + 1] = map.data[o + 1] * light * (1 - air) + 165 * air;
      px[k + 2] = map.data[o + 2] * light * (1 - air) + 240 * air + (sun && !airless ? 14 * (1 - t) : 0);
      px[k + 3] = 255 * edge;
    }
  }
  g.putImageData(out, 0, 0);
  return { R, e1, e2 };
}

/** The Earth on 21 June, leaning `tilt` degrees towards the Sun, with the ring a place is carried round in a day. */
export function tilted(canvas: HTMLCanvasElement, map: Map, tilt: number, lat: number, lon: number) {
  const s = Math.sin(tilt * RAD), axis: V = [SUN[0] * s, Math.cos(tilt * RAD), SUN[2] * s];
  const AHEAD = -38; // the place is shown this far west of the middle, on the day side
  const { R, e1, e2 } = ball(canvas, map, axis, lon - AHEAD, SUN, 0.8);
  const S = canvas.width, g = canvas.getContext('2d')!, dpr = S / Math.max(1, canvas.clientWidth);
  const at = (L: number): V => {
    const c = Math.cos(lat * RAD), a = Math.sin(lat * RAD), p = Math.cos(L * RAD) * c, q = Math.sin(L * RAD) * c;
    return [e1[0] * p + e2[0] * q + axis[0] * a, e1[1] * p + e2[1] * q + axis[1] * a, e1[2] * p + e2[2] * q + axis[2] * a];
  };
  const xy = (v: V): [number, number] => [S / 2 + v[0] * R, S / 2 - v[1] * R];
  // the axis, out of both poles
  g.strokeStyle = 'rgba(235,230,219,.75)'; g.lineWidth = 1.5 * dpr;
  for (const way of [1, -1]) {
    const from: V = [axis[0] * way, axis[1] * way, axis[2] * way];
    if (from[2] < -0.05) continue;
    g.beginPath(); g.moveTo(...xy(from)); g.lineTo(...xy([from[0] * 1.14, from[1] * 1.14, from[2] * 1.14])); g.stroke();
  }
  g.fillStyle = 'rgba(235,230,219,.9)'; g.font = `${13 * dpr}px "IBM Plex Mono", monospace`; g.textAlign = 'center';
  g.fillText('N', ...xy([axis[0] * 1.14 + 0.07, axis[1] * 1.14, 0]));
  for (let L = -180; L < 180; L += 3) {
    const a = at(L), b = at(L + 3);
    if (a[2] < 0 || b[2] < 0) continue;
    const day = dot(a, SUN) > 0;
    g.strokeStyle = day ? '#ffc36b' : 'rgba(150,170,215,.75)'; g.lineWidth = (day ? 2.6 : 1.4) * dpr;
    g.beginPath(); g.moveTo(...xy(a)); g.lineTo(...xy(b)); g.stroke();
  }
  const here = at(AHEAD);
  if (here[2] > 0) {
    g.beginPath(); g.arc(...xy(here), 5 * dpr, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#07080d'; g.lineWidth = 2 * dpr; g.stroke();
  }
}

/** The Earth seen from above the North Pole, evenly lit, as a picture to set into a drawing. */
export function fromAbove(map: Map, size = 640, sunlit = false, airless = false): string {
  const c = document.createElement('canvas'); c.width = c.height = size;
  ball(c, map, [0, 0, 1], 10, sunlit ? [-1, 0, 0] : null, 1, airless);
  return c.toDataURL('image/png');
}

/** The Sun's face, seen from over its equator and lit evenly to the rim: dimming the rim would turn the map's pale
 *  patches grey. */
export function sunFace(map: Map, size = 480): string {
  const c = document.createElement('canvas'); c.width = c.height = size;
  ball(c, map, [0, 1, 0], 0, null, 1, true, true);
  return c.toDataURL('image/png');
}

/** The Moon's face as we see it, `angle` degrees ahead of the Sun: the right side lights first, seen from the north. */
export function moonFace(canvas: HTMLCanvasElement, map: Map, angle: number, eclipse: 'sun' | 'moon' | 'moon-part' | null) {
  const a = angle * RAD, sun: V = [Math.sin(a), 0, -Math.cos(a)];
  const S = canvas.width, g = canvas.getContext('2d')!;
  ball(canvas, map, [0, 1, 0], 0, eclipse === 'moon' ? [0, 0, 1] : sun, 0.8, true);
  if (eclipse === 'moon' || eclipse === 'moon-part') {
    g.globalCompositeOperation = 'multiply';
    g.beginPath(); g.arc(eclipse === 'moon' ? S / 2 : S * 0.86, S / 2, eclipse === 'moon' ? S : S * 0.5, 0, 7);
    g.fillStyle = '#b0503a'; g.fill();
    g.globalCompositeOperation = 'destination-in';
    g.beginPath(); g.arc(S / 2, S / 2, S * 0.4, 0, 7); g.fillStyle = '#000'; g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  if (eclipse === 'sun') {
    // the Sun's faint outer air, seen only then, round a black disc
    g.clearRect(0, 0, S, S);
    const glow = g.createRadialGradient(S / 2, S / 2, S * 0.39, S / 2, S / 2, S * 0.5);
    glow.addColorStop(0, 'rgba(240,244,255,.95)'); glow.addColorStop(0.25, 'rgba(220,230,255,.4)'); glow.addColorStop(1, 'rgba(220,230,255,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, 7); g.fill();
    g.fillStyle = '#05060a'; g.beginPath(); g.arc(S / 2, S / 2, S * 0.4, 0, 7); g.fill();
  }
}

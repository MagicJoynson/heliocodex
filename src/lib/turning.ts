// A world drawn to its three measured lengths, turning, with its ring: the drawing at the top of a page whose world has a known shape but no
// photograph (src/components/TurningWorld.astro). The same sums make the still at build time and move it in the browser.
export interface Shape {
  /** half its length, width and thickness, in km; it turns round the shortest */
  a: number; b: number; c: number;
  ring?: { km: number; wide: number };
  /** how far we look down on its equator, in degrees */
  above: number;
}
export interface Drawn { rx: number; ry: number; turn: number; lines: string }

const RAD = Math.PI / 180;

/** The outline and the lines drawn on it, `k` units to a kilometre, when it has turned by `spin` radians. */
export function drawShape(s: Shape, k: number, spin: number): Drawn {
  const S = Math.sin(s.above * RAD), C = Math.cos(s.above * RAD), cs = Math.cos(spin), sn = Math.sin(spin);
  // x to the right, y up, z towards us: the long axis, the middle one, and the axis it turns round
  const u = [cs, sn * S, -sn * C], v = [-sn, cs * S, -cs * C], p = [0, C, S];
  const { a, b, c } = s;
  // what we see of an egg shape is always an ellipse: its axes are those of M times M transposed
  const xx = (a * u[0]) ** 2 + (b * v[0]) ** 2, yy = (a * u[1]) ** 2 + (b * v[1]) ** 2 + (c * p[1]) ** 2, xy = a * a * u[0] * u[1] + b * b * v[0] * v[1];
  const mid = (xx + yy) / 2, off = Math.hypot((xx - yy) / 2, xy);
  const at = (lat: number, lon: number): [number, number, boolean] => {
    const x = Math.cos(lat) * Math.cos(lon), y = Math.cos(lat) * Math.sin(lon), z = Math.sin(lat);
    return [a * x * u[0] + b * y * v[0], a * x * u[1] + b * y * v[1] + c * z * p[1], (x / a) * u[2] + (y / b) * v[2] + (z / c) * p[2] > 0];
  };
  let lines = '';
  const run = (f: (t: number) => [number, number, boolean], n: number) => {
    let pen = false;
    for (let i = 0; i <= n; i++) {
      const [x, y, seen] = f(i / n);
      if (seen) lines += `${pen ? 'L' : 'M'}${(x * k).toFixed(1)} ${(-y * k).toFixed(1)}`;
      pen = seen;
    }
  };
  for (let m = 0; m < 12; m++) run((t) => at((t * 160 - 80) * RAD, m * 30 * RAD), 32);
  for (const lat of [-60, -30, 0, 30, 60]) run((t) => at(lat * RAD, t * 2 * Math.PI), 72);
  return { rx: Math.sqrt(mid + off) * k, ry: Math.sqrt(mid - off) * k, turn: (-Math.atan2(2 * xy, xx - yy) / 2) / RAD, lines };
}

/** Starts every such drawing on the page. It stands still for a reader who has asked for less motion. */
export function startTurning(root: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const s = JSON.parse(root.dataset.turning!) as Shape, secs = Number(root.dataset.secs);
  const parts = [...root.querySelectorAll<SVGGElement>('[data-body]')].map((g) => ({ k: Number(g.dataset.body), svg: g.ownerSVGElement!, disc: g.querySelector('ellipse')!, lines: g.querySelector('path')! }));
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'op-open op-pause'; btn.textContent = 'Pause';
  root.closest('.op-fig')!.append(btn);
  let playing = true, visible = false, last = 0, spin = Number(root.dataset.spin);
  const frame = (t: number) => {
    if (!playing || !visible) { last = 0; return; }
    if (last && !document.hidden) {
      spin = (spin + (Math.min(t - last, 100) / 1000 / secs) * 2 * Math.PI) % (2 * Math.PI);
      for (const q of parts) {
        if (!q.svg.getClientRects().length) continue; // the one drawn for the other size of window
        const d = drawShape(s, q.k, spin);
        q.disc.setAttribute('rx', d.rx.toFixed(1)); q.disc.setAttribute('ry', d.ry.toFixed(1)); q.disc.setAttribute('transform', `rotate(${d.turn.toFixed(2)})`);
        q.lines.setAttribute('d', d.lines);
      }
    }
    last = t;
    requestAnimationFrame(frame);
  };
  btn.addEventListener('click', () => { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; if (playing) requestAnimationFrame(frame); });
  new IntersectionObserver((seen) => { const was = visible; visible = seen[0].isIntersecting; if (visible && !was && playing) requestAnimationFrame(frame); }, { threshold: 0.1 }).observe(root);
}

/** The colour a star of this colour index looks, as red, green, blue. */
export function tint(bv: number): [number, number, number] {
  const t = Math.max(-0.3, Math.min(1.8, bv));
  if (t < 0.3) { const k = (t + 0.3) / 0.6; return [Math.round(185 + 55 * k), Math.round(205 + 35 * k), 255]; }
  if (t < 0.8) { const k = (t - 0.3) / 0.5; return [255, Math.round(244 - 14 * k), Math.round(236 - 46 * k)]; }
  const k = t - 0.8; return [255, Math.round(230 - 50 * k), Math.round(190 - 80 * k)];
}

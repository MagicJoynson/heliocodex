/** The number a planet's markings are drawn from. It follows from the name where there is one, so that no two planets can be handed the same pattern by accident. */
export function seedOf(name: string | undefined, seed: number) {
  if (!name) return Math.floor(seed * 1000) >>> 0;
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** numbers from 0 to 1 that follow only from the seed */
export function chance(seed: number) {
  let a = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

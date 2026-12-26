// Sharper maps for close up, on computers only. A world starts with its usual map; when it is drawn large enough for
// that to look soft, the 4096 map takes its place in the same texture, so nothing else about the globe changes. It is
// let go again when the world is small on screen, and the usual map goes back.
import type * as THREE from 'three/webgpu';

/** How many screen pixels one pixel of the 2048 map covers on the ground straight below: soft past the first, and the
 *  large map is kept until the second, so that hovering at the edge does not swap back and forth. */
export const HI_FROM = 1.6, HI_UNTIL = 1;

export const texelPx = (radius: number, height: number, pxPerRad: number) => ((2 * Math.PI * radius) / 2048) * (pxPerRad / Math.max(height, 1));

type Load = (url: string) => Promise<THREE.Texture>;
interface Held { tex: THREE.Texture; low: unknown; wanted: boolean; state: 'loading' | 'high' | 'failed' }

export function createHiMaps(maps: Record<string, string>, on: boolean, load: Load, changed: () => void = () => {}) {
  const held = new Map<string, Held>();
  const wear = (tex: THREE.Texture, image: unknown) => { tex.dispose(); (tex as { image: unknown }).image = image; tex.needsUpdate = true; changed(); };
  return {
    /** Called every frame for a world: `tex` is the texture its usual map is in, `across` how large its map's pixels are on screen. */
    offer(id: string, tex: THREE.Texture, size: number): void {
      if (!on || !maps[id]) return;
      const h = held.get(id);
      if (!h) {
        // never before the usual map is in: the large one only ever takes over from the same picture
        const width = (tex.image as { width?: number } | null)?.width ?? 0;
        if (size < HI_FROM || width < 2048) return;
        const next: Held = { tex, low: tex.image, wanted: true, state: 'loading' };
        held.set(id, next);
        load(maps[id]).then((t) => {
          if (!next.wanted) { held.delete(id); return; }
          next.state = 'high';
          wear(next.tex, t.image);
        }).catch((e) => { next.state = 'failed'; console.error(`the sharper map of ${id} did not load`, e); });
        return;
      }
      h.wanted = size > HI_UNTIL;
      if (!h.wanted && h.state === 'high') { wear(h.tex, h.low); held.delete(id); }
    },
    /** which worlds wear their large map now */
    worn: () => [...held].filter(([, h]) => h.state === 'high').map(([id]) => id),
  };
}

// Everything one Atlas drawing needs, worked out when the site is built: which worlds have a picture, how large each is
// drawn, where the names go, and what the page's script needs to place the worlds again for the moment it is opened.
import { smallPicture } from '../../../data/small-pictures';
import { canPlace, dotAt, topView, type Plate, type ViewFrom } from './chart';
import type { Figure, PlateSpec } from './plates';
import { settle, twinsOf, type Disc, type Spot } from './settle';
import type { KeplerOrbit, Seen } from './types';

export interface World { id: string; name: string; orbit: KeplerOrbit; seen: Seen; meanRadiusKm?: number; tilt: number; line?: 'solid' | 'dashed'; placed?: boolean }
export type Kind = 'wide' | 'small';
/** Width of one letter in drawing units, and how much larger the worlds are drawn, on a computer and on a phone. */
export const LETTER = { wide: 12, small: 17 }, GROW = { wide: 1, small: 1.55 };

export interface SheetData { id: string; spanKm: number; view?: ViewFrom; centreKm?: [number, number]; ids: string[]; names: Record<Kind, Spot[]>; r: Record<string, number>; dot: number; crowd?: boolean; adrift?: boolean }
export interface Sheet { figure: Figure; plate: Plate; crowd: boolean; worlds: World[]; dots: { w: World; r: number; pic?: string; own: boolean }[]; at: Record<Kind, ReturnType<typeof settle>>; data: SheetData }

const GIANTS = new Set(['jupiter', 'saturn', 'uranus', 'neptune', 'titan']);
const PLAIN = 4.6, SMALL = 2.6;

/** `listed` are the worlds in the list beside this drawing; the rest belong to another drawing and are drawn small. */
export function sheetOf(spec: PlateSpec, figure: Figure, worlds: World[], listed: Set<string>, jd: number): Sheet {
  const plate = topView(spec.parent, figure.spanKm, 440, figure.view, figure.centreKm), crowd = worlds.length > 40;
  const dots = worlds.filter((w) => w.placed ?? canPlace(w.orbit)).map((w) => {
    const own = listed.has(w.id), pic = own ? smallPicture(w.id)?.src : undefined;
    const r = pic ? (GIANTS.has(w.id) ? 17 : (w.meanRadiusKm ?? 0) > 100 ? 13 : 10) : crowd || !own ? SMALL : PLAIN;
    return { w, r, pic, own };
  });
  const spotsOf = (names: Record<string, number>, leaders: Figure['leaders'] = {}): Spot[] => [
    ...Object.entries(leaders).map(([id, l]) => ({ id, name: nameOf(id), at: l.at, to: l.to })),
    ...Object.entries(names).map(([id, at]) => ({ id, name: nameOf(id), at })),
  ];
  const nameOf = (id: string) => worlds.find((w) => w.id === id)!.name;
  const names: Record<Kind, Spot[]> = { wide: spotsOf(figure.names, figure.leaders), small: figure.phone ? spotsOf(figure.phone.names ?? {}, figure.phone.leaders) : spotsOf(figure.names, figure.leaders) };
  const orbits = Object.fromEntries(worlds.map((w) => [w.id, w.orbit]));
  const discs: Disc[] = dots.map(({ w, r }) => { const [x, y] = dotAt(plate, w.orbit, jd); return { x, y, r, id: w.id }; });
  const twins = crowd ? {} : twinsOf(plate, orbits, jd);
  for (const s of [...names.wide, ...names.small]) if (twins[s.id]?.length && !s.to) s.twins = twins[s.id];
  const at = { wide: settle(plate, orbits, jd, names.wide, discs, LETTER.wide, GROW.wide), small: settle(plate, orbits, jd, names.small, discs, LETTER.small, crowd ? 1 : GROW.small) };
  const dot = crowd ? SMALL : PLAIN;
  return {
    figure, plate, crowd, worlds, dots, at,
    data: {
      id: figure.id, spanKm: figure.spanKm, view: figure.view, centreKm: figure.centreKm, ids: worlds.map((w) => w.id), names, dot, crowd: crowd || undefined,
      r: Object.fromEntries(dots.filter((d) => d.r !== dot).map((d) => [d.w.id, d.r])),
    },
  };
}

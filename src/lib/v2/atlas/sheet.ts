// Everything one Atlas drawing needs, worked out when the site is built: which worlds have a picture, how large each is
// drawn, where the names go, and what the page's script needs to place the worlds again for the moment it is opened.
import { smallPicture } from '../../../data/small-pictures';
import { canPlace, topView, type Plate, type ViewFrom } from './chart';
import type { Figure, PlateSpec } from './plates';
import { linesOn, placesOn, writeNames, SIZE, type Kind, type Place, type Spot } from './settle';
import type { KeplerOrbit, Seen } from './types';

export interface World { id: string; name: string; orbit: KeplerOrbit; seen: Seen; meanRadiusKm?: number; tilt: number; line?: 'solid' | 'dashed'; placed?: boolean }
export interface SheetData { id: string; spanKm: number; view?: ViewFrom; centreKm?: [number, number]; ids: string[]; names: Record<Kind, Spot[]>; r: Record<string, number>; dot: number; crowd?: boolean; adrift?: boolean; planet: number; square?: [number, number, number] }
export interface Sheet { figure: Figure; plate: Plate; crowd: boolean; worlds: World[]; dots: { w: World; r: number; pic?: string; own: boolean }[]; places: Record<string, [number, number]>; at: Record<Kind, Record<string, Place>>; data: SheetData }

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
  const nameOf = (id: string) => worlds.find((w) => w.id === id)!.name;
  const names: Record<Kind, Spot[]> = { wide: figure.names.map((id) => ({ id, name: nameOf(id) })), small: (figure.phone ?? figure.names).map((id) => ({ id, name: nameOf(id) })) };
  const dot = crowd ? SMALL : PLAIN, other = figure.marks ? spec.figures.find((f) => f.id === figure.marks) : undefined, half = other ? other.spanKm / plate.kmPerUnit : 0;
  const data: SheetData = {
    id: figure.id, spanKm: figure.spanKm, view: figure.view, centreKm: figure.centreKm, ids: worlds.map((w) => w.id), names, dot, crowd: crowd || undefined,
    r: Object.fromEntries(dots.filter((d) => d.r !== dot).map((d) => [d.w.id, d.r])),
    planet: +Math.max(3, spec.equatorKm / plate.kmPerUnit).toFixed(1),
    // the other drawing marked on this one, which may itself be off-centre
    square: other && half > 3 ? [plate.origin[0] + (other.centreKm?.[0] ?? 0) / plate.kmPerUnit, plate.origin[1] + (other.centreKm?.[1] ?? 0) / plate.kmPerUnit, half].map((v) => +v.toFixed(1)) as [number, number, number] : undefined,
  };
  // among many small rings, a world shown as a picture is named before the rest
  if (crowd) for (const n of [...names.wide, ...names.small]) if (dots.some((d) => d.pic && d.w.id === n.id)) n.marked = 'seen';
  const places = placesOn(plate, data, Object.fromEntries(worlds.map((w) => [w.id, w.orbit])), dots.map(({ w }) => w.id), jd), lines = linesOn(plate, data, worlds.map((w) => w.orbit), jd);
  const at = Object.fromEntries((['wide', 'small'] as const).map((kind) => [kind, writeNames(plate, data, kind, SIZE[kind], places, lines)])) as Sheet['at'];
  return { figure, plate, crowd, worlds, dots, places, at, data };
}

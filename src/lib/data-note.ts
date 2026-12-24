// What a world's record may honestly say about where its orbit and size came from, and when they were downloaded.
// A download is not a check, so the words "last checked" never appear here.
import moonFile from '../data/bodies/moons.json';
import dwarfFile from '../data/bodies/dwarfs.json';
import smallFile from '../data/bodies/small.json';

type Row = { id: string; parent?: string; meanRadiusKm?: number; radiusSource?: unknown; orbitSource?: { label: string } };
const moonDate = moonFile._sources.fetched;
// the moons of the far dwarf planets were downloaded on their own day, before the rest
const farMoonDate = moonFile._sources.dwarfPlanetMoons.fetched;
const dwarfs = dwarfFile.dwarfs as Row[];
const farDwarfs = new Set(dwarfs.map((d) => d.id).filter((id) => id !== 'pluto'));

const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The line under a world's data sheet, or '' where its orbit is not from a NASA/JPL download. */
export function dataNote(id: string): string {
  const moon = (moonFile.moons as unknown as Row[]).find((m) => m.id === id);
  const row = moon ?? dwarfs.find((d) => d.id === id) ?? (smallFile.bodies as unknown as Row[]).find((b) => b.id === id);
  if (!row || (row.orbitSource && !row.orbitSource.label.startsWith('NASA/JPL'))) return '';
  const fetched = moon ? (farDwarfs.has(moon.parent ?? '') ? farMoonDate : moonDate) : dwarfs.includes(row) ? dwarfFile._sources.fetched : smallFile._sources.fetched;
  // a size taken from a paper is not part of the download, so the line does not cover it
  const radius = row.radiusSource as { label: string } | undefined;
  const sized = row.meanRadiusKm && (!radius || radius.label.startsWith('NASA/JPL'));
  return `${sized ? 'Orbit and size' : 'Orbit'} data from NASA/JPL, downloaded ${longDate(fetched)}.`;
}

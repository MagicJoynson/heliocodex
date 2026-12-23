// What each thing in the 3D view is drawn from. One line each, shown under the scale ribbon for the place you are at.
// Every claim below is one the sources page (src/pages/sources.astro) or the code already makes; where the site does not
// record what a picture is built from, it is called illustrative until it does. Kinds:
//   measured      the picture is a map of real spacecraft or satellite pictures
//   reconstructed real pictures, with gaps filled or colour changed by us
//   illustrative  drawn for the view; it gives the look, not a measured surface
// Positions, sizes and orbits of all the bodies are measured (JPL); this line is about the surface that is drawn.
export type DrawnKind = 'measured' | 'reconstructed' | 'illustrative';
export interface Drawn { kind: DrawnKind; /** a few words for the quiet line */ short: string; line: string }

const SSS = 'as put together by Solar System Scope';
export const DRAWN: Record<string, Drawn> = {
  earth: { kind: 'measured', short: 'NASA satellite pictures', line: `The surface is built from NASA satellite pictures (Blue Marble), ${SSS}` },
  mercury: { kind: 'measured', short: 'MESSENGER pictures', line: `The surface is built from MESSENGER pictures, ${SSS}` },
  mars: { kind: 'measured', short: 'Viking and orbiter pictures', line: `The surface is built from Viking and later orbiter pictures, ${SSS}` },
  jupiter: { kind: 'measured', short: 'Cassini pictures', line: `The cloud tops are built from Cassini pictures, ${SSS}` },
  saturn: { kind: 'measured', short: 'Cassini pictures', line: `The cloud tops are built from Cassini pictures, ${SSS}` },
  io: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS). The poles, where there is no picture, are filled in' },
  europa: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  ganymede: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  callisto: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  titan: { kind: 'reconstructed', short: 'Cassini (NASA, USGS)', line: 'A map from Cassini pictures (NASA, USGS), in the grey they were taken in. The poles are filled in' },
  enceladus: { kind: 'reconstructed', short: 'Cassini (NASA)', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps' },
  dione: { kind: 'reconstructed', short: 'Cassini (NASA)', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps' },
  rhea: { kind: 'reconstructed', short: 'Cassini (NASA)', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps' },
  moon: { kind: 'measured', short: 'NASA mission pictures', line: `The surface is built from NASA mission pictures, ${SSS}` },
  sun: { kind: 'illustrative', short: 'a texture picture', line: 'A texture picture from Solar System Scope. The real surface boils and changes; this does not' },
  venus: { kind: 'illustrative', short: 'a picture of the clouds', line: 'A picture of the clouds, as put together by Solar System Scope, its colour set paler, as the eye would see it. A camera in visible light cannot see the surface beneath them' },
  uranus: { kind: 'measured', short: 'NASA mission pictures', line: `The cloud tops are built from NASA mission pictures, ${SSS}` },
  neptune: { kind: 'reconstructed', short: 'NASA pictures, colour as the eye would see it', line: `The cloud tops are built from NASA mission pictures, ${SSS}. We changed the colour to show it as the eye would see it, a paler blue` },
};
/** the same for anything without its own entry: a star, or a body drawn as a plain globe */
export const DRAWN_STAR: Drawn = { kind: 'measured', short: 'Hipparcos, a point of light', line: 'Hipparcos (by way of the HYG catalogue) measured its position and brightness. It is drawn as a point of light, with no surface' };
export const DRAWN_PLAIN: Drawn = { kind: 'illustrative', short: 'a plain globe, no map', line: 'Its path and mean size are measured. Its surface has no map here, so it is drawn as a plain globe' };
/** a body whose size is not on record: the engine can only show where it is */
export const DRAWN_POINT: Drawn = { kind: 'illustrative', short: 'a point of light', line: 'Its path is measured. Its size is not recorded here, so it is shown as a point of light' };
export const KIND_LABEL: Record<DrawnKind, string> = { measured: 'Measured', reconstructed: 'Reconstructed', illustrative: 'Illustrative' };

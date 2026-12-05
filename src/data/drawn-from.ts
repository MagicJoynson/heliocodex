// What each thing in the 3D view is drawn from. One line each, shown under the scale ribbon for the place you are at.
// Every claim below is one the sources page (src/pages/sources.astro) or the code already makes; where the site does not
// record what a picture is built from, it is called illustrative until it does. Kinds:
//   measured      the picture is a map of real spacecraft or satellite pictures
//   reconstructed real pictures, with gaps filled or colour changed by us
//   illustrative  drawn for the view; it gives the look, not a measured surface
// Positions, sizes and orbits of all the bodies are measured (JPL); this line is about the surface that is drawn.
export type DrawnKind = 'measured' | 'reconstructed' | 'illustrative';
export interface Drawn { kind: DrawnKind; line: string }

const SSS = 'as put together by Solar System Scope';
export const DRAWN: Record<string, Drawn> = {
  earth: { kind: 'measured', line: `The surface is built from NASA satellite pictures (Blue Marble), ${SSS}` },
  mercury: { kind: 'measured', line: `The surface is built from MESSENGER pictures, ${SSS}` },
  mars: { kind: 'measured', line: `The surface is built from Viking and later orbiter pictures, ${SSS}` },
  jupiter: { kind: 'measured', line: `The cloud tops are built from Cassini pictures, ${SSS}` },
  saturn: { kind: 'measured', line: `The cloud tops are built from Cassini pictures, ${SSS}` },
  io: { kind: 'reconstructed', line: 'A mosaic of Galileo and Voyager pictures (USGS). The poles, where there is no picture, are filled in' },
  europa: { kind: 'reconstructed', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  ganymede: { kind: 'reconstructed', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  callisto: { kind: 'reconstructed', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  titan: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA, USGS), in the grey they were taken in. The poles are filled in' },
  enceladus: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps' },
  dione: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps' },
  rhea: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps' },
  moon: { kind: 'measured', line: `The surface is built from NASA mission pictures, ${SSS}` },
  sun: { kind: 'illustrative', line: 'A texture picture from Solar System Scope. The real surface boils and changes; this does not' },
  venus: { kind: 'illustrative', line: 'A picture of the clouds, as put together by Solar System Scope. A camera in visible light cannot see the surface beneath them' },
  uranus: { kind: 'measured', line: `The cloud tops are built from NASA mission pictures, ${SSS}` },
  neptune: { kind: 'measured', line: `The cloud tops are built from NASA mission pictures, ${SSS}` },
};
/** the same for anything without its own entry: a star, or a body drawn as a plain globe */
export const DRAWN_STAR: Drawn = { kind: 'measured', line: 'Hipparcos (by way of the HYG catalogue) measured its position and brightness. It is drawn as a point of light, with no surface' };
export const DRAWN_PLAIN: Drawn = { kind: 'illustrative', line: 'Its path and mean size are measured. Its surface has no map here, so it is drawn as a plain globe' };
/** a body whose size is not on record: the engine can only show where it is */
export const DRAWN_POINT: Drawn = { kind: 'illustrative', line: 'Its path is measured. Its size is not recorded here, so it is shown as a point of light' };
export const KIND_LABEL: Record<DrawnKind, string> = { measured: 'Measured', reconstructed: 'Reconstructed', illustrative: 'Illustrative' };

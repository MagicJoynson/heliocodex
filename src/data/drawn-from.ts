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
  enceladus: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA). We turned its exaggerated colour down and filled the gaps' },
  dione: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA). We turned its exaggerated colour down and filled the gaps' },
  rhea: { kind: 'reconstructed', line: 'A map from Cassini pictures (NASA). We turned its exaggerated colour down and filled the gaps' },
  moon: { kind: 'illustrative', line: 'A colour picture of the surface from Solar System Scope. It gives the look; this site does not record what it is built from' },
  sun: { kind: 'illustrative', line: 'A texture picture from Solar System Scope. The real surface boils and changes; this does not' },
  venus: { kind: 'illustrative', line: 'A picture of the clouds from Solar System Scope. The surface beneath them cannot be seen by a camera' },
  uranus: { kind: 'illustrative', line: 'A colour picture from Solar System Scope. It gives the look; this site does not record what it is built from' },
  neptune: { kind: 'illustrative', line: 'A colour picture from Solar System Scope. It gives the look; this site does not record what it is built from' },
};
/** the same for anything without its own entry: a star, or a body drawn as a plain globe */
export const DRAWN_STAR: Drawn = { kind: 'measured', line: 'Position and brightness are measured (Hipparcos, by way of the HYG catalogue). The star is drawn as a point of light, with no surface' };
export const DRAWN_PLAIN: Drawn = { kind: 'illustrative', line: 'Its path and size are measured. Its surface has no map here, so it is drawn as a plain globe' };
export const KIND_LABEL: Record<DrawnKind, string> = { measured: 'Measured', reconstructed: 'Reconstructed', illustrative: 'Illustrative' };

// What each thing in the 3D view is drawn from. One line each, shown under the scale ribbon for the place you are at.
// Every claim below is one the sources page (src/pages/sources.astro) or the code already makes; where the site does not
// record what a picture is built from, it is called illustrative until it does. Kinds:
//   measured      the picture is a map of real spacecraft or satellite pictures
//   reconstructed real pictures, with gaps filled or colour changed by us
//   illustrative  drawn for the view; it gives the look, not a measured surface
// Positions, sizes and orbits of all the bodies are measured (JPL); this line is about the surface that is drawn.
export type DrawnKind = 'measured' | 'reconstructed' | 'illustrative';
export interface Drawn { kind: DrawnKind; /** a few words for the quiet line */ short: string; line: string; /** said on a phone's top line, where the rest does not show */ tag?: string }

const SSS = 'as put together by Solar System Scope';
export const DRAWN: Record<string, Drawn> = {
  earth: { kind: 'measured', tag: 'Auroras drawn', short: 'NASA pictures, not live; auroras drawn', line: `The ground, the night lights and the clouds are built from NASA satellite pictures, ${SSS}. The clouds are one still picture, not today’s weather, and their height and the Sun’s glint on the sea are drawn for effect. The northern and southern lights are drawn: a typical quiet to moderate night, not tonight’s` },
  mercury: { kind: 'measured', short: 'MESSENGER pictures', line: `The surface is built from MESSENGER pictures, ${SSS}. The shading is from heights measured by MESSENGER; long shadows are not cast` },
  mars: { kind: 'measured', short: 'Viking and orbiter pictures', line: `The surface is built from Viking and later orbiter pictures, ${SSS}. The shading is from heights measured by laser; long shadows are not cast` },
  jupiter: { kind: 'measured', short: 'Cassini pictures', line: `The cloud tops are built from Cassini pictures, ${SSS}` },
  saturn: { kind: 'measured', short: 'Cassini pictures', line: `The cloud tops are built from Cassini pictures, ${SSS}` },
  io: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS). The poles, where there is no picture, are filled in' },
  europa: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  ganymede: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  callisto: { kind: 'reconstructed', short: 'Galileo and Voyager (USGS)', line: 'A mosaic of Galileo and Voyager pictures (USGS), in the grey they were taken in. The poles are filled in' },
  titan: { kind: 'reconstructed', short: 'Cassini (NASA, USGS)', line: 'A map by the Cassini imaging team from its own pictures, published by USGS, in the grey they were taken in. The poles are filled in' },
  enceladus: { kind: 'reconstructed', short: 'Cassini (USGS)', line: 'A mosaic of pictures from the Cassini spacecraft, published by USGS, in grey. The gaps are filled in. Shown a little darker than it is, so that its ice can be seen' },
  dione: { kind: 'reconstructed', short: 'Cassini (NASA)', line: 'A map from Cassini pictures (NASA). We turned NASA’s exaggerated colour down and filled the gaps. Shown a little darker than it is, so that its ice can be seen' },
  rhea: { kind: 'reconstructed', short: 'Cassini and Voyager (USGS)', line: 'A mosaic of Cassini and Voyager pictures, published by USGS, in grey. The gaps are filled in. Shown a little darker than it is, so that its ice can be seen' },
  mimas: { kind: 'reconstructed', short: 'Cassini (NASA)', line: 'A map by the Cassini imaging team from its own pictures, from NASA’s archive, in grey. The gaps are filled in. Shown a little darker than it is, so that its ice can be seen' },
  tethys: { kind: 'reconstructed', short: 'Cassini (USGS)', line: 'A mosaic of pictures from the Cassini spacecraft, published by USGS, in grey. The gaps are filled in. Shown a little darker than it is, so that its ice can be seen' },
  iapetus: { kind: 'reconstructed', short: 'Cassini pictures', line: 'A map from Cassini pictures (NASA), with NASA’s exaggerated colour turned well down' },
  phobos: { kind: 'reconstructed', short: 'Viking and later pictures', line: 'A mosaic of Viking and later spacecraft pictures (Phil Stooke, USGS), in grey. It is drawn on a ball; the real Phobos is lumpy' },
  triton: { kind: 'reconstructed', short: 'Voyager 2; pink tint ours, north unseen', line: 'A Voyager 2 mosaic from 1989 (NASA/JPL, Paul Schenk, Lunar and Planetary Institute). Most of the mosaic’s own filter colour is removed; the faint pink of its south is laid on by us, after NASA’s Voyager colour pictures. The plain cap in the north has never been seen' },
  charon: { kind: 'reconstructed', short: 'New Horizons; red tint ours, south unseen', line: 'A New Horizons mosaic from 2015. The reddish north is tinted by us, after New Horizons colour pictures. The plain south has never been seen, and the soft parts were only seen from a long way off' },
  pluto: { kind: 'reconstructed', short: 'New Horizons; enhanced colour, south unseen', line: 'A New Horizons colour mosaic from 2015, its enhanced colour turned down, though still not exactly what the eye would see. The plain south has never been seen, and the soft parts were only seen from a long way off' },
  ceres: { kind: 'reconstructed', short: 'Dawn pictures', line: 'A mosaic of pictures from NASA’s Dawn spacecraft (2015), published by USGS, in grey. A small patch at the south pole was in darkness and is filled with a plain tone' },
  vesta: { kind: 'reconstructed', short: 'Dawn; far north unseen', line: 'A mosaic of pictures from NASA’s Dawn spacecraft (2011 and 2012), in grey. The far north was in darkness then and is left plain. It is drawn on a ball; the real Vesta is not round' },
  // spacecraft, drawn by us (engine/craft.ts)
  'craft:voyager-1': { kind: 'reconstructed', tag: 'Our drawing', short: 'our drawing, JPL position', line: 'Our own drawing from published sizes and NASA photographs, not a model of the real craft. Its place is from JPL’s Horizons service' },
  'craft:voyager-2': { kind: 'reconstructed', tag: 'Our drawing', short: 'our drawing, JPL position', line: 'Our own drawing from published sizes and NASA photographs, not a model of the real craft. Its place is from JPL’s Horizons service' },
  'craft:cassini': { kind: 'reconstructed', tag: 'Our drawing', short: 'our drawing, JPL path', line: 'Our own drawing from published sizes and NASA pictures, not a model of the real craft. Its path is the real one, from JPL’s Horizons service' },
  'craft:juno': { kind: 'reconstructed', tag: 'Our drawing', short: 'our drawing, JPL position', line: 'Our own drawing from published sizes and NASA pictures, not a model of the real craft. Its place is from JPL’s Horizons service' },
  'craft:webb': { kind: 'reconstructed', tag: 'Our drawing', short: 'our drawing, JPL position', line: 'Our own drawing from published sizes and NASA photographs, not a model of the real craft. Its place is from JPL’s Horizons service' },
  // small bodies drawn on their true shapes (scripts/shape-models.py)
  bennu: { kind: 'measured', short: 'OSIRIS-REx shape and pictures', line: 'The mosaic of pictures from NASA’s OSIRIS-REx spacecraft (University of Arizona; Bennett et al. 2020), made brighter, on the shape those pictures measured. Hollows under boulders are filled' },
  eros: { kind: 'illustrative', short: 'measured shape and craters, patches drawn', line: 'The shape and craters were measured from the pictures of NASA’s NEAR Shoemaker (as a model by Wieczorek 2024). The patches and speckle on them are drawn by us, in the measured colour' },
  arrokoth: { kind: 'reconstructed', tag: 'Part guessed', short: 'New Horizons; join and back guessed', line: 'The shape and picture map the New Horizons team made from its flyby of 2019 (Porter 2024). One side was barely seen: its shape is a guess and it is left plain. In their model the halves only touch: we seated them a little closer and drew the bright join as the pictures show it. The red is the measured colour, gentler than in the best-known photograph, whose colour was enhanced, and the contrast is raised' },
  moon: { kind: 'measured', short: 'Clementine pictures', line: 'The surface is a brightness map made from pictures taken by the Clementine spacecraft, its small gaps filled. The shading is from heights measured by laser; long shadows are not cast' },
  sun: { kind: 'illustrative', short: 'surface drawn by us', line: 'Its size is measured. The surface, spots and glow are drawn by us and are not today’s Sun. While they are being worked out you see a plain disc' },
  venus: { kind: 'illustrative', short: 'a picture of the clouds', line: 'A picture of the clouds, as put together by Solar System Scope, its colour set paler, as the eye would see it. A camera in visible light cannot see the surface beneath them' },
  uranus: { kind: 'measured', short: 'NASA mission pictures; rings brightened', line: `The cloud tops are built from NASA mission pictures, ${SSS}. The nine main rings are at their measured distances, drawn far brighter and a little wider than they look` },
  neptune: { kind: 'reconstructed', short: 'NASA pictures, colour as the eye would see it', line: `The cloud tops are built from NASA mission pictures, ${SSS}. We changed the colour to show it as the eye would see it, a paler blue` },
};
/** a catalogue star you are beside, drawn as a disc: its size is measured for some and worked out for the rest */
/** `cluster`: a Pleiades star, set at the cluster's one distance, so Hipparcos gives only its direction */
export function drawnStarDisc(how: 'measured' | 'estimated', mottled: boolean, by?: string, cluster?: boolean): Drawn {
  const from = cluster ? 'Its direction and brightness are from Hipparcos (by way of the HYG catalogue). It is drawn at the cluster’s distance, its depth within the cluster drawn' : 'Its position and brightness are from Hipparcos (by way of the HYG catalogue)';
  const line = `${from}. ${how === 'measured' ? `It is drawn to its measured size${by ? ` (${by})` : ''}` : 'Its size is an estimate from its brightness and temperature, and a close pair is drawn as one star'}. The colour is that of its temperature, and the darkening towards its edge is a typical figure, not measured for this star.${mottled ? ' The mottling is a drawing, not a picture of this star' : ' No surface features are drawn'}`;
  return { kind: how === 'measured' ? 'measured' : 'reconstructed', short: `${how === 'measured' ? 'true size' : 'size estimated'}${mottled ? ', mottling is a drawing' : ', no surface features'}${cluster ? ', depth drawn' : ''}`, line };
}
/** the same for anything without its own entry: a star, or a body drawn as a plain globe */
export const DRAWN_STAR: Drawn = { kind: 'measured', short: 'Hipparcos, a point of light', line: 'Hipparcos (by way of the HYG catalogue) measured its position and brightness. It is drawn as a point of light, with no surface' };
export const DRAWN_CLUSTER_STAR: Drawn = { kind: 'reconstructed', short: 'a point of light, depth drawn', line: 'Its direction and brightness are from Hipparcos (by way of the HYG catalogue). It is drawn at the cluster’s distance, its depth within the cluster drawn, as a point of light with no surface' };
export const DRAWN_PLAIN: Drawn = { kind: 'illustrative', short: 'a plain globe, no map', line: 'Its path and mean size are measured. Its surface has no map here, so it is drawn as a plain globe' };
/** a body whose size is not on record: the engine can only show where it is */
export const DRAWN_POINT: Drawn = { kind: 'illustrative', short: 'a point of light', line: 'Its path is measured. Its size is not recorded here, so it is shown as a point of light' };
export const KIND_LABEL: Record<DrawnKind, string> = { measured: 'Measured', reconstructed: 'Reconstructed', illustrative: 'Illustrative' };

// Why a world's page opens on a drawing of its path and not on a photograph, said in the caption under the drawing.
const FAR = 'No telescope has yet shown what its surface looks like.';
const HELD = 'Spacecraft have taken close pictures of it, but not on terms that let us show them here.';
export const NO_PHOTO: Record<string, string> = {
  '2012-vp113': FAR, chiron: FAR, dysnomia: FAR, eris: FAR, gonggong: FAR, haumea: FAR, hektor: FAR, hiiaka: FAR, leleakuhonua: FAR, namaka: FAR,
  orcus: FAR, quaoar: FAR, sedna: FAR, vanth: FAR, weywot: FAR, xiangliu: FAR,
  itokawa: HELD, ryugu: HELD, lutetia: HELD,
  nereid: 'The best picture of it is only a few dots across, and stands lower down this page.',
  himalia: 'The best pictures of it, from the Cassini spacecraft in 2000, are only a few dots across.',
};

// The spot shown close up beside the story on pages that hold one photograph only, the one they open on.
// Each was chosen by eye: across and down the opening picture (0 to 1), how many of its pixels wide, and what is there.
// Under about 900 pixels a spot looks soft on a 2,560 screen; the nebula in Messier 46 is worth it.
// The page says the rest: that it is part of the picture at the top, and the credit.
export const CLOSE_SPOTS: Record<string, { at: [number, number]; wide: number; says: string }> = {
  'hercules-cluster': { at: [.45, .56], wide: 960, says: 'Stars near the middle of the cluster' },
  'messier-4': { at: [.46, .42], wide: 1000, says: 'Stars near the middle of the cluster' },
  'messier-7': { at: [.44, .56], wide: 960, says: 'The bright blue stars of the cluster, in front of a great many fainter ones' },
  'messier-15': { at: [.5, .52], wide: 960, says: 'The crowded middle of the cluster' },
  'messier-30': { at: [.5, .46], wide: 950, says: 'The crowded middle of the cluster' },
  'messier-46': { at: [.42, .32], wide: 800, says: 'NGC 2438, the small round nebula among the stars' },
  'messier-61': { at: [.44, .78], wide: 950, says: 'Red patches and dark dust along an arm' },
  'messier-62': { at: [.25, .57], wide: 960, says: 'The crowded middle of the cluster' },
  'messier-66': { at: [.46, .62], wide: 1000, says: 'Pink clouds and dark dust along an arm' },
  'messier-74': { at: [.44, .65], wide: 960, says: 'The bright core, with dark threads of dust winding round it' },
  'messier-76': { at: [.5, .42], wide: 1050, says: 'The bright bar across the middle' },
  'messier-77': { at: [.52, .5], wide: 1150, says: 'The bright centre and the arms close round it' },
  'messier-80': { at: [.5, .47], wide: 960, says: 'The crowded middle of the cluster' },
  'messier-81': { at: [.72, .52], wide: 950, says: 'The edge of the bright core, where an arm and its dust wind round' },
  'messier-88': { at: [.2, .5], wide: 950, says: 'Pink dots and dark dust, out in the arms' },
  'messier-90': { at: [.34, .62], wide: 1000, says: 'Pink clouds and dark dust along the disc' },
  'messier-96': { at: [.74, .4], wide: 950, says: 'Pink clouds and dark dust, out to one side' },
  'messier-97': { at: [.6, .42], wide: 1500, says: 'The two darker patches that give the Owl its eyes' },
  'messier-100': { at: [.38, .42], wide: 950, says: 'The bright centre, with dark dust winding out of it' },
  'wild-duck-cluster': { at: [.4, .72], wide: 960, says: 'Bright stars of the cluster among fainter ones' },
};

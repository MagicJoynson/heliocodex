// The faces on the Discovery page: whose picture it is, who made it, and where its terms were read (one file at a time, 25 December 2026).
// Someone with no picture we can be sure of is shown by name, set large: see src/pages/discovery.astro.
export interface PersonPicture { by: string; source: string }
const commons = (f: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_'))}`;
export const PEOPLE_PICTURES: Record<string, PersonPicture> = {
  'nicolaus-copernicus': { by: 'a painting in the town hall of Toruń, about 1580, painter unknown', source: commons('Nikolaus Kopernikus.jpg') },
  'tycho-brahe': { by: 'a painting by Eduard Ender, 19th century', source: commons('Tycho Brahe.JPG') },
  'galileo-galilei': { by: 'a painting by Justus Sustermans, 1636', source: commons('Galileo-sustermans2.jpg') },
  'johannes-kepler': { by: 'an old engraving, Smithsonian Libraries', source: commons('Johannes Kepler.jpg') },
  'isaac-newton': { by: 'a painting by Godfrey Kneller, 1689', source: commons('Portrait of Sir Isaac Newton, 1689.jpg') },
  'edmond-halley': { by: 'a painting by Thomas Murray, about 1690', source: commons('Edmund Halley.gif') },
  'charles-messier': { by: 'a painting thought to be by Ansiaux, about 1770', source: commons('Charles Messier.jpg') },
  'william-herschel': { by: 'an engraving printed in a book of 1919', source: commons('William Herschel, from p6 of Hector Macpherson - Herschel (1919).jpg') },
  'caroline-herschel': { by: 'a portrait by M. F. Tieleman, 1829, from a book of 1895', source: commons('Herschel Caroline 1829.jpg') },
  'urbain-le-verrier': { by: 'a lithograph printed in Paris, 19th century', source: commons('Urbain Le Verrier.jpg') },
  'annie-jump-cannon': { by: 'a photograph of 1922, New York World-Telegram and the Sun, Library of Congress', source: commons('Annie Jump Cannon 1922 Portrait.jpg') },
  'henrietta-swan-leavitt': { by: 'a photograph of about 1898, photographer unknown', source: commons('Leavitt aavso.jpg') },
  'albert-einstein': { by: 'a photograph by Lucien Chavan, Bern, about 1904', source: commons('Einstein patentoffice.jpg') },
  'arthur-eddington': { by: 'a photograph from the George Grantham Bain Collection, Library of Congress', source: commons('Arthur Stanley Eddington.jpg') },
  // Vera Rubin, Carl Sagan and Stephen Hawking: shown here and in the lessons as history only. Never in an advert, a share picture or anything
  // that promotes the site. NOIRLab and NASA both say that using a picture of a recognisable person commercially needs that person's permission.
  'vera-rubin': { by: 'a photograph of the early 1970s, Carnegie Institution for Science, by way of NOIRLab, CC BY 4.0', source: 'https://noirlab.edu/public/images/VeraRubin-6-enlarged-CC/' },
  'carl-sagan': { by: 'a photograph of 1980, NASA/JPL', source: commons('Carl Sagan Planetary Society.JPG') },
  'stephen-hawking': { by: 'a photograph of 2008, NASA/Paul E. Alers', source: 'https://images.nasa.gov/details/200804210009HQ' },
  'jocelyn-bell-burnell': { by: 'a photograph of 1967 by Roger W Haworth, CC BY-SA 2.0; our cut-down copy is shared under the same licence', source: 'https://www.flickr.com/photos/rhaworth/5136861403' },
};

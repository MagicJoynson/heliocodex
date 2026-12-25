# Typefaces

One page: which face is used where, at what size, and why. The brand faces stay as they are.

## The three faces every page shares

| Face | Where | Sizes | Why |
| --- | --- | --- | --- |
| Spectral 300 and 400 | Reading text, leads, labels, buttons, menus. Also the headings on record and reading pages (300). | Body 17px (1.0625rem). Leads 18 to 21px at weight 300. Reading titles 40 to 77px at 300. | A serif drawn for long reading on screens. The light weight keeps large titles quiet on the dark ground. |
| Spectral 300 italic | Captions and asides, only where a page has them. | As the text around it. | A drawn italic, not a slanted upright. |
| Fraunces (variable weight) | The wordmark and the h1 to h3 headings of the main site and lessons. Lesson pages use its italic in places. | Titles 42 to 80px, section headings 24 to 32px. | The brand face. It has the warmth of an old star atlas. |
| IBM Plex Mono 400 | Figures, units, short uppercase labels, table headings. | 15px (.9375rem) with open letter spacing. Never under 13px on a phone. | Numbers line up, and a label reads as a label. |

## One display face for each planet

Each planet page keeps the three above for reading and adds one face for its name and section headings.

| Page | Face | Why |
| --- | --- | --- |
| Sun | Fraunces, all axes, with its italic | The only page that moves the optical size, softness and wonk axes. |
| Mercury | Archivo (width axis) | Stretched capitals for a bare, hard world. |
| Venus | Bodoni Moda 400 and italic | High contrast, for the brightest planet. |
| Earth | Libre Caslon Display | The book face of the age of exploration. |
| Mars | Young Serif | Heavy and warm. |
| Jupiter | Bevan | A slab to match the largest planet. |
| Saturn | Italiana | Very fine strokes, like the rings. |
| Uranus | Instrument Serif and italic | Narrow and cool. |
| Neptune | Big Shoulders Display | Tall condensed capitals. |

## The 3D view

Spectral 300 and 300 italic, with IBM Plex Mono for the small readings. No Fraunces. Spectral 400 is not loaded here, so words that ask for it are drawn in 300.

## What a page loads

All faces are served from this site, in the Latin set. A browser fetches the extended Latin set only if a page shows a letter outside it. A file is fetched only when some text on the page needs it.

| Page | Files | Size |
| --- | --- | --- |
| Home, sky map, star list | 5 | 116 KB |
| Record and list pages | 3 to 5 | 79 to 138 KB |
| Lessons, first two levels | 5 or 6 | 116 to 161 KB |
| Lessons with equations | 8 (two are KaTeX) | 203 KB |
| Planet pages | 4 or 5 | 67 to 145 KB |
| Sun | 5 | 322 KB |
| 3D view | 3 | 59 KB |

Measured on 25 December 2026 at 390 and 1440 wide, scrolling each page to the end.

## Rules

1. No new face without dropping one.
2. Preload only what the first screen of that page is set in. The planet layout once fetched Libre Caslon on every planet page; only the Earth uses it.
3. Ask for a weight that exists. Spectral has 300 and 400 here. A request for 500 gets 400.
4. Text is never under 13px on a phone.

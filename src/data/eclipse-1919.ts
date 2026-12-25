// The stars photographed round the eclipsed Sun at Sobral on 29 May 1919 with the 4-inch lens. From Dyson, Eddington and
// Davidson (1920): places from Table I (units of 50 minutes of arc, x to the east, y to the north) and shifts from the table
// on page 309 (seconds of arc). Read from the printed pages, not from the scan's own text, which has mistakes.
// The paper prints star 11 as 66 Tauri, which is some 12 degrees away; the star at its place is 56 Tauri.
export const STARS_1919: { no: number; name?: string; at: [number, number]; seen: [number, number]; einstein: [number, number] }[] = [
  { no: 11, name: '56 Tauri', at: [-1.261, -.160], seen: [-.19, .16], einstein: [-.32, .02] },
  { no: 5, at: [-.160, -1.107], seen: [-.29, -.46], einstein: [-.31, -.43] },
  { no: 4, name: 'Kappa¹ Tauri', at: [.334, .472], seen: [-.11, .83], einstein: [-.10, .74] },
  { no: 3, name: 'Kappa² Tauri', at: [.348, .360], seen: [-.20, 1.00], einstein: [-.12, .87] },
  { no: 6, name: 'Upsilon Tauri', at: [.587, 1.099], seen: [.10, .57], einstein: [.04, .40] },
  { no: 10, name: '72 Tauri', at: [.860, 1.321], seen: [-.08, .35], einstein: [.09, .32] },
  { no: 2, at: [1.079, -.328], seen: [.95, -.27], einstein: [.85, -.09] },
];
/** Minutes of arc in one unit, and the Sun's radius that day (page 308). */
export const UNIT_1919 = 50, SUN_1919 = 15.8;
/** The Sun's centre in the same units: not printed, so worked out from the paper's own calculated shifts (1.75 seconds × radius ÷ distance). */
export const SUN_AT_1919: [number, number] = [.458, -.252];

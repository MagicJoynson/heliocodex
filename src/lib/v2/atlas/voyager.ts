/** How far Voyager 1 is from the Sun: JPL Horizons gives 172.3 au on 10 November 2026, moving outward by 3.57 au a year. */
export const voyagerAu = (now: Date) => 172.3 + (3.57 * (now.getTime() - Date.UTC(2026, 10, 10))) / (365.25 * 86_400_000);
export const voyagerSays = (now: Date) => `about ${Math.round(voyagerAu(now))} au from the Sun`;

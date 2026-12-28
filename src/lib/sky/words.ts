// Where something is in the sky, in plain words.
const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const BETWEEN = ['north-north-east', 'east-north-east', 'east-south-east', 'south-south-east', 'south-south-west', 'west-south-west', 'west-north-west', 'north-north-west'];
/** One of eight ways, or the way between two of them within 6 degrees of the line, so that a night's drift does not turn "south-east" into "south". */
export function wayOf(azDeg: number): string {
  const eighths = (((azDeg % 360) + 360) % 360) / 45, low = Math.floor(eighths);
  return Math.abs(eighths - low - 0.5) * 45 < 6 ? BETWEEN[low % 8] : WAYS[Math.round(eighths) % 8];
}
export function heightOf(altDeg: number): string {
  if (altDeg < 10) return 'very low';
  if (altDeg < 16) return 'low';
  if (altDeg < 27) return 'about a quarter of the way up';
  if (altDeg < 38) return 'about a third of the way up';
  if (altDeg < 55) return 'about half way up';
  if (altDeg < 75) return 'high';
  return 'almost overhead';
}

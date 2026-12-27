/** "Mon 28 Dec", "Monday 28 December": the weekday and the date are joined here, because Safari puts a comma between them and other browsers do not. */
export function dayText(d: Date, { weekday, ...date }: Intl.DateTimeFormatOptions): string {
  return `${d.toLocaleDateString('en-GB', { weekday, timeZone: date.timeZone })} ${d.toLocaleDateString('en-GB', date)}`;
}

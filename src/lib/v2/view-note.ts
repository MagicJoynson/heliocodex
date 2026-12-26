// The note under the place name while a saved view stands: what the view shows, and then whatever in it is drawn
// rather than measured. A view's own line must never take the place of that second part.
export function viewNote(why: string, drawn: string | undefined): string {
  return drawn ? `${why}. ${drawn}` : why;
}

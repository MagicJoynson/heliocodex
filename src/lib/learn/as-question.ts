// A line to draw a reader into a lesson: its own summary. The questions in `asks` are search words, written in small
// letters ("when can i see orion") and often the title over again, so they are not shown as they stand.
export function lessonLine(data: { summary: string }): string {
  return data.summary;
}

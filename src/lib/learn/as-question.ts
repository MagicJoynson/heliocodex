// A line to draw a reader into a lesson: its first question, where it is written as one, and otherwise its summary.
export function lessonLine(data: { asks: string[]; summary: string }): string {
  const a = data.asks[0];
  return a && /^(why|how|what|when|where|which|who|is|are|do|does|did|can|could|will|would)\b/i.test(a) ? `${a[0].toUpperCase()}${a.slice(1).replace(/\?$/, '')}?` : data.summary;
}

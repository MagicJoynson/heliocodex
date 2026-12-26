/**
 * The bar under an object's name. No data is imported here, so the star page can draw it in the browser; what each
 * object has is worked out in object-home.ts and by the page itself.
 */
export interface Home { story?: string | null; data?: string | null; chart?: string | null; go?: string | null; goLabel?: string; sky?: string | null; lessons?: { id: string }[]; lessonsAt?: string; here?: string }

export function barItems(h: Home): { label: string; href: string; here?: boolean }[] {
  const n = h.lessons?.length ?? 0;
  const items: [string, string | null | undefined][] = [
    ['Story', h.story],
    ['Data', h.data],
    ['Chart', h.chart],
    [h.goLabel ?? 'In 3D', h.go ? `/explore?go=${h.go.replace(/ /g, '%20')}` : null],
    ['In the sky', h.sky],
    // one lesson is opened straight away; several are listed further down the page
    [n === 1 ? 'Lesson' : 'Lessons', n === 1 ? `/learn/${h.lessons![0].id}` : n > 1 || (h.lessonsAt && !h.lessons) ? h.lessonsAt : null],
  ];
  return items.filter((x): x is [string, string] => !!x[1]).map(([label, href]) => ({ label, href, here: label === h.here || undefined }));
}

export function barHtml(h: Home, name: string): string {
  return `<nav class="obj-bar" aria-label="${name.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}: everything we have"><ul>${barItems(h).map((i) => `<li><a href="${i.href}"${i.here ? ' aria-current="true"' : ''}>${i.label}</a></li>`).join('')}</ul></nav>`;
}

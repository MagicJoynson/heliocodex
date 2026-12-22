/**
 * Site-wide switches. SHOW_OUTLINES puts the pages still being written into the main views, quietly
 * (dimmer, dashed). Off, the main views show written work only. Turning it off at launch is Alex's call.
 */
export const SHOW_OUTLINES = true;

/** The publisher and site, as structured data for search engines. Kept in one place so every page names the same company. */
export const PUBLISHER = { '@type': 'Organization', name: 'FALLINGHIPPO LIMITED', alternateName: 'FallingHippo', url: 'https://fallinghippo.com' } as const;
export const siteLd = { '@type': 'WebSite', name: 'Heliocodex', url: 'https://heliocodex.com/', inLanguage: 'en-GB', publisher: PUBLISHER } as const;
/** What a lesson page says about itself to a search engine. The dates, author, picture and reading time are real; nothing is made up to fill a field. */
export interface LessonLdInput {
  path: string; title: string; summary: string;
  /** Day the lesson was first added, `YYYY-MM-DD`. */
  published: string;
  /** Day the words on the page last really changed. Falls back to `published`. */
  modified?: string;
  /** The author's name as the lesson shows it. When there is none yet the company is named, because it is who publishes the words. */
  author?: string;
  image: string;
  minutes: number;
  /** `first-look`, `how-it-works`, `the-physics` or `the-frontier`. */
  level: string;
}
const TIER: Record<string, string> = { 'first-look': 'Beginner', 'how-it-works': 'Intermediate', 'the-physics': 'Advanced', 'the-frontier': 'Advanced' };
export const lessonLd = (o: LessonLdInput) => ({
  '@context': 'https://schema.org', '@type': ['Article', 'LearningResource'], headline: o.title, description: o.summary, inLanguage: 'en-GB',
  mainEntityOfPage: `https://heliocodex.com/learn/${o.path}`, isPartOf: { '@type': 'WebSite', name: 'Heliocodex', url: 'https://heliocodex.com/' }, publisher: PUBLISHER,
  author: o.author ? { '@type': 'Person', name: o.author } : PUBLISHER,
  datePublished: o.published, dateModified: o.modified && o.modified > o.published ? o.modified : o.published,
  image: [o.image],
  isAccessibleForFree: true,
  learningResourceType: 'lesson', educationalLevel: TIER[o.level] ?? 'Beginner', teaches: o.summary, timeRequired: `PT${Math.max(1, Math.round(o.minutes))}M`,
});

/**
 * Structured data for a record page (a planet, moon, small world, star or constellation): the page, what it is about,
 * its picture, and the trail of pages above it, which search engines show in place of the address.
 */
export const recordLd = (o: { path: string; name: string; description: string; kind: string; image?: string; trail: [string, string][] }) => {
  const url = new URL(o.path, 'https://heliocodex.com/').toString();
  const crumbs: [string, string][] = [['Heliocodex', '/'], ...o.trail, [o.name, o.path]];
  return [
    {
      '@context': 'https://schema.org', '@type': 'WebPage', url, name: o.name, description: o.description, inLanguage: 'en-GB',
      ...(o.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: o.image } } : {}),
      about: { '@type': 'Thing', name: o.name, description: o.kind },
      isPartOf: { '@type': 'WebSite', name: 'Heliocodex', url: 'https://heliocodex.com/' }, publisher: PUBLISHER,
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(path, 'https://heliocodex.com/').toString() })),
    },
  ];
};

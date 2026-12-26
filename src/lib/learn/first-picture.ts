/** A lesson's first picture is asked for at once; every one after it waits until the reader is near. */
export const eagerFirst = (html: string) => html.replace(/<img\b[^>]*>/, (tag) => tag.replace(' loading="lazy"', '').replace('<img', '<img loading="eager" fetchpriority="high"'));

// The foot of a record page: where to go next, drawn from data already on the site (spacecraft, other worlds in the same system).
import { CRAFT } from '../data/spacecraft';

/** the spacecraft pages that point at this page */
export const craftTo = (href: string): { id: string; name: string }[] =>
  CRAFT.filter((c) => c.more.some(([, h]) => h === href)).map((c) => ({ id: c.id, name: c.name }));

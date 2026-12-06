// What a reader chooses to keep, and where it lives: in this browser's local storage, under one key, and nowhere else.
// Two things only: the lessons they have marked as read, and the pages they have saved. Nothing is written until they press
// a button to say so, nothing is sent to us, and clearAll() removes the key. Every read and write is guarded, because
// private windows and blockers can refuse storage; the page then simply behaves as if nothing was kept.

export const KEEP_KEY = 'heliocodex-saved';
export const MAX_SAVED = 200;

export interface Saved { path: string; title: string }
export interface Kept { read: string[]; saved: Saved[] }

/** The smallest Storage the code needs, so a test can stand in for the browser. */
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

const empty = (): Kept => ({ read: [], saved: [] });

/** Anything stored that is not exactly what we wrote is dropped, so a hand-edited or old value can never break a page. */
export function parse(raw: string | null): Kept {
  if (!raw) return empty();
  try {
    const v = JSON.parse(raw) as { read?: unknown; saved?: unknown };
    const read = Array.isArray(v.read) ? [...new Set(v.read.filter((x): x is string => typeof x === 'string' && /^[a-z0-9-]{1,80}$/.test(x)))].slice(0, 1000) : [];
    const saved = Array.isArray(v.saved)
      ? v.saved.filter((s): s is Saved => !!s && typeof (s as Saved).path === 'string' && typeof (s as Saved).title === 'string' && /^\/(?!\/)[A-Za-z0-9\-._~/]*$/.test((s as Saved).path))
          .map((s) => ({ path: s.path.replace(/(.)\/$/, '$1'), title: s.title.slice(0, 160) })).slice(0, MAX_SAVED)
      : [];
    return { read, saved };
  } catch { return empty(); }
}

const browserStore = (): Store | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

export function load(store: Store | null = browserStore()): Kept {
  if (!store) return empty();
  try { return parse(store.getItem(KEEP_KEY)); } catch { return empty(); }
}

/** Writes the lot, or removes the key when nothing is left, so an empty reader leaves nothing behind. */
export function write(k: Kept, store: Store | null = browserStore()): boolean {
  if (!store) return false;
  try {
    if (!k.read.length && !k.saved.length) store.removeItem(KEEP_KEY);
    else store.setItem(KEEP_KEY, JSON.stringify(k));
    return true;
  } catch { return false; }
}

export const isRead = (k: Kept, id: string) => k.read.includes(id);
export const isSaved = (k: Kept, path: string) => k.saved.some((s) => s.path === path.replace(/(.)\/$/, '$1'));

/** The new state with a lesson marked read, or unmarked if it already was. */
export function toggleRead(k: Kept, id: string): Kept {
  return { ...k, read: isRead(k, id) ? k.read.filter((x) => x !== id) : [...k.read, id] };
}

/** The new state with a page saved (newest first), or removed if it already was. A full list refuses a new page rather than dropping an old one. */
export function toggleSaved(k: Kept, path: string, title: string): Kept {
  const p = path.replace(/(.)\/$/, '$1');
  if (isSaved(k, p)) return { ...k, saved: k.saved.filter((s) => s.path !== p) };
  if (k.saved.length >= MAX_SAVED) return k;
  return { ...k, saved: [{ path: p, title: title.slice(0, 160) }, ...k.saved] };
}

export function clearAll(store: Store | null = browserStore()): boolean {
  if (!store) return false;
  try { store.removeItem(KEEP_KEY); return true; } catch { return false; }
}

/** Pages and lessons ask to hear when something changes, here or in another tab. */
export const CHANGED = 'heliocodex-kept';
export function onChange(fn: () => void): void {
  addEventListener(CHANGED, fn);
  addEventListener('storage', (e) => { if (e.key === KEEP_KEY || e.key === null) fn(); });
}
export const announce = () => dispatchEvent(new Event(CHANGED));

/** The lesson a reading page belongs to, from its address: /learn/black-holes and /learn/black-holes/the-physics are both "black-holes". */
export function lessonOf(path: string): string | null {
  const [, a, b] = path.replace(/\/$/, '').split('/');
  return a === 'learn' && b && !['facts', 'packs', 'subject'].includes(b) ? b : null;
}

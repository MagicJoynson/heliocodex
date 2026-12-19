// The written side of the site: lessons, glossary terms and short facts.
// Plain files under src/content, checked here so a typo fails the build instead of reaching a reader.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const source = z.object({ label: z.string(), url: z.url() });

/** A place to send the 3D camera. Mirrors View in src/lib/v2/atlas/types.ts. */
const view = z.object({
  target: z.string(),
  place: z.object({ latDeg: z.number(), lonDeg: z.number(), altKm: z.number() }).optional(),
  distanceKm: z.number().optional(),
  facing: z.string().optional(),
  timeIso: z.string().optional(),
  highlight: z.array(z.string()).optional(),
});

/**
 * A lesson that opens with a question: the reader guesses, sees the answer on the same scale as their guess,
 * then reads how anyone knows, and can carry on in 3D. Nothing about the guess is stored or sent anywhere.
 */
const predict = z.object({
  /** The line above the question, setting the scene. */
  lead: z.string(),
  question: z.string(),
  /** The choices, smallest first. `km` is the distance each one stands for, drawn on a bar whose steps are each ten times the last. */
  options: z.array(z.object({ label: z.string(), detail: z.string(), km: z.number().positive() })).min(3).max(6),
  /** The real answer: its distance, how to say it, and what it is like. */
  answer: z.object({ km: z.number().positive(), label: z.string(), like: z.string() }),
  /** After the story: how anyone knows. */
  evidence: z.object({
    heading: z.string(),
    beats: z.array(z.object({ head: z.string(), text: z.string() })).min(2).max(4),
    /** The sums behind the scale, one line each, so the figures can be checked. */
    working: z.array(z.string()).default([]),
  }),
  /** Carry on in the 3D view, at the same place. `go` is a place or star id the 3D page accepts. */
  handoff: z.object({ go: z.string(), label: z.string(), line: z.string() }).optional(),
});

export const STRANDS = [
  'finding-your-way', 'gravity-and-orbits', 'light', 'the-sun', 'planets', 'moons', 'small-bodies',
  'stars', 'stellar-remnants', 'other-worlds', 'the-galaxy', 'galaxies', 'the-universe', 'life', 'exploring-space', 'how-we-found-out', 'what-everything-is-made-of',
] as const;

export const LEVELS = ['first-look', 'how-it-works', 'the-physics', 'the-frontier'] as const;

// One folder per lesson: lesson.yaml holds what every level shares.
const lessons = defineCollection({
  loader: glob({ pattern: '*/lesson.yaml', base: './src/content/lessons', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    title: z.string(),
    strand: z.enum(STRANDS),
    /** Reading order inside the strand. */
    order: z.number(),
    /** One sentence for lists and search results. */
    summary: z.string().max(180),
    /** What "Show me" does once the 3D view is wired in. */
    view: view.optional(),
    /** What the 3D view will show, in words, until it can. */
    scene: z.string().optional(),
    /** Opens the lesson with a question to guess at. */
    predict: predict.optional(),
    /** The idea most people start with, and the line that undoes it. Shown above the lesson. */
    wrong: z.object({ idea: z.string(), why: z.string() }).optional(),
    /** Three questions after the first look, each answered from the lesson's own text. */
    questions: z.array(z.object({ q: z.string(), a: z.string() })).length(3).optional(),
    /** Glossary ids used in the text. */
    terms: z.array(z.string()).min(3).max(8),
    /** Questions a visitor might type to find this lesson. Searched, never shown. */
    asks: z.array(z.string()).default([]),
    /** Lesson ids worth reading first, and next. */
    needs: z.array(z.string()).default([]),
    next: z.array(z.string()).default([]),
  }),
});

// ...and one Markdown file per level, named after the level.
const lessonLevels = defineCollection({
  loader: glob({ pattern: '*/{first-look,how-it-works,the-physics,the-frontier}.md', base: './src/content/lessons', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    sources: z.array(source).min(1),
    /** For levels that go out of date. */
    lastChecked: z.coerce.date().optional(),
    /** For a level built on plans or news that will change: what to re-check, and by when. `npm run test:content` lists them. */
    recheck: z.object({ what: z.string(), by: z.coerce.date() }).optional(),
  }),
});

// Glossary and facts are short, so each file holds a list on one subject.
const glossary = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/glossary' }),
  schema: z.object({
    terms: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      term: z.string(),
      /** Other spellings and short forms, for search. */
      also: z.array(z.string()).default([]),
      /** One plain sentence. */
      short: z.string(),
      /** One fuller sentence for the reader who wants it. */
      more: z.string().optional(),
      /** Related glossary ids. */
      see: z.array(z.string()).default([]),
      lesson: z.string().optional(),
      view: view.optional(),
    })),
  }),
});

const facts = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/facts' }),
  schema: z.object({
    facts: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      text: z.string().max(320),
      /** Body ids, scale places or lesson ids this belongs with. */
      about: z.array(z.string()).min(1),
      /** measured: someone observed it. worked-out: follows from measurements by arithmetic. theory: a model's answer. */
      basis: z.enum(['measured', 'worked-out', 'theory']).default('measured'),
      source,
      view: view.optional(),
    })),
  }),
});

// The legal pages: one Markdown file each, so the wording can be read and changed like any other text.
const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** One or two sentences under the title. */
    lead: z.string(),
    /** The date the current wording took effect. */
    updated: z.coerce.date(),
  }),
});

export const collections = { lessons, lessonLevels, glossary, facts, legal };

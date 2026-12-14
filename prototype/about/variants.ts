/**
 * THE ABOUT VARIANTS.
 *
 * Four ways to tell the same ground, mounted on the real homepage so the
 * section is judged against the hero above it and the capability block
 * below it. Switchable with ?variant=A|B|C|D.
 *
 * A: the story in sentences, no picture.
 * B: the story in sentences, with the picture leading the section.
 * C: the same ground in four points.
 * D: the career as an arc.
 * E: the story in sentences, with the plant dashboard beside it.
 *
 * The question: should the About section be a story in sentences or a
 * list of points, and does the picture help or get in the way?
 */
export const variants = [
  { key: 'A', name: 'The story' },
  { key: 'B', name: 'The story and the picture' },
  { key: 'C', name: 'The points' },
  { key: 'D', name: 'The arc' },
  { key: 'E', name: 'The story and the plant' },
] as const;

export type VariantKey = (typeof variants)[number]['key'];

/** The variant shown when the URL carries no ?variant= parameter. */
export const DEFAULT_VARIANT: VariantKey = 'A';

/** Every valid variant key, for the pre-paint script. */
export const variantKeys: string[] = variants.map((variant) => variant.key);

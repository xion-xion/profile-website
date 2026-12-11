/**
 * HOW THE SITE STATES A SOURCE RANGE.
 *
 * Every fact on the site carries the lines of the Master Profile it came
 * from, and the site states those lines under the fact. The format lives
 * here and nowhere else, so the page and the audit read the same words.
 */

/** A range of the Master Profile. */
interface Range {
  readonly start: number;
  readonly end: number;
}

/**
 * The source range of a fact, as the site states it.
 *
 * The range points at the lines of the Master Profile the fact came from,
 * so a reader can open the profile and read the same words.
 */
export function sourceRange(source: Range): string {
  return `Master Profile lines ${source.start}-${source.end}`;
}

/**
 * The source ranges of a fact, as the site states them.
 *
 * A fact that came from one range names that range, and a fact that came
 * from several names each of them.
 */
export function sourceRanges(sources: readonly Range[]): string {
  const spans = sources.map((source) =>
    source.start === source.end ? `${source.start}` : `${source.start}-${source.end}`,
  );
  return `Master Profile lines ${spans.join(', ')}`;
}

/**
 * THE RECORD LAYER.
 *
 * A view over the generated content module. The module holds the records
 * and the copy. This file holds the order a reader meets the records in
 * and the helpers the pages share.
 *
 * Nothing here states a fact. Every value comes from the generated
 * module, so the site has one source of truth and cannot drift from the
 * Master Profile the module was built from.
 */
import {
  capabilityTracks as capabilityTrackGroups,
  recordGroups as recordGroupGroups,
  records,
  recordsBySlug,
  workIndex as workIndexGroups,
  type MasterProfileRecord,
  type Slug,
  type SourceRange,
} from './master-profile';

/**
 * The order the kinds of record meet a reader in.
 *
 * The groups of the module hold the kinds in the order they are read, so
 * the order is read from the groups rather than written out a second
 * time.
 */
const kindOrder = new Map(recordGroupGroups.map((group, index) => [group.id, index]));

/**
 * Every record, in the order a reader meets them: the client engagements
 * in time, then the paid delivery, then the commercial product, then the
 * ventures in time.
 */
export const allRecords: MasterProfileRecord[] = [...records].sort(
  (a, b) =>
    (kindOrder.get(a.kind) ?? 0) - (kindOrder.get(b.kind) ?? 0) ||
    a.start.localeCompare(b.start),
);

/**
 * The public URL of a record.
 *
 * The slug is the source reference in lower case. The references come from
 * the Master Profile and do not change, so a link never breaks when a
 * title is reworded.
 */
export function detailPath(slug: Slug): string {
  return `/projects/${slug}`;
}

/**
 * The period a record covers, as the site shows it.
 *
 * A record that states no period shows no date at all, and a record
 * whose period leaves the end date out shows the start on its own. The
 * page never carries a date the record does not have.
 */
export function periodLabel(record: MasterProfileRecord): string {
  return record.period?.text ?? '';
}

/**
 * The groups of the complete record.
 *
 * The module types the references of a group as slugs, so a group that
 * names a record the module does not carry fails the type check.
 */
export const recordGroups = recordGroupGroups.map((group) => ({
  ...group,
  records: group.refs.map((slug) => recordsBySlug[slug]),
}));

/**
 * The work index, with the records that answer each question.
 *
 * The module types the references of a group as slugs, so a group that
 * names a record that does not exist fails the type check.
 */
export const workIndex = workIndexGroups.map((group) => ({
  ...group,
  items: group.refs.map((slug) => recordsBySlug[slug]),
}));

/**
 * The capability tracks, with the record each entry names.
 *
 * The module types the reference of an entry as a slug, so an entry that
 * names a record that does not exist fails the type check.
 */
export const capabilityTracks = capabilityTrackGroups.map((track) => ({
  ...track,
  entries: track.entries.map((entry) => ({
    ...entry,
    record: recordsBySlug[entry.slug],
  })),
}));

/**
 * The records the work index shows, each one once, in the order they appear.
 */
export const curatedRecords: MasterProfileRecord[] = [
  ...new Map(
    workIndex
      .flatMap((group) => group.items)
      .map((record) => [record.slug, record] as const),
  ).values(),
];

/**
 * The source range of a fact, as the site states it.
 *
 * The range points at the lines of the Master Profile the fact came from,
 * so a reader can open the profile and read the same words.
 */
export function sourceRange(source: SourceRange): string {
  return `Master Profile lines ${source.start}-${source.end}`;
}

/**
 * THE RECORD LAYER.
 *
 * A view over the generated content module. The module holds the records
 * and the copy; this file holds the order a reader meets the records in,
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
  type RecordKind,
  type Slug,
  type SourceRange,
} from './master-profile';

/** The order the kinds of record meet a reader in. */
const KIND_ORDER: Record<RecordKind, number> = {
  client: 0,
  delivery: 1,
  product: 2,
  venture: 3,
};

/**
 * Every record, in the order a reader meets them: the client engagements
 * in time, then the commercial product, then the ventures in time.
 */
export const allRecords: MasterProfileRecord[] = [...records].sort(
  (a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.start.localeCompare(b.start),
);

/** The client engagements at E-Apaci, in time. */
export const clientRecords: MasterProfileRecord[] = allRecords.filter(
  (record) => record.kind === 'client',
);

/** The records delivered for Precision Agriculture Robotics, in time. */
export const deliveryRecords: MasterProfileRecord[] = allRecords.filter(
  (record) => record.kind === 'delivery',
);

/** The commercial product. */
const product = allRecords.find((record) => record.kind === 'product');
if (!product) {
  throw new Error('The generated content module holds no commercial product record.');
}

/** The commercial product, Energy Eye. */
export const productRecord: MasterProfileRecord = product;

/** The ventures and the self-directed work, in time. */
export const ventureRecords: MasterProfileRecord[] = allRecords.filter(
  (record) => record.kind === 'venture',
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

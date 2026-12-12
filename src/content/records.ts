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
  cvBlocks as cvBlockGroups,
  recordGroups as recordGroupGroups,
  records,
  recordsBySlug,
  workIndex as workIndexGroups,
  type CvBlock,
  type MasterProfileRecord,
  type Slug,
} from './master-profile';

/**
 * The order the kinds of record meet a reader in.
 *
 * The groups of the module hold the kinds in the order they are read, so
 * the order is read from the groups rather than written out a second
 * time.
 */
const kindOrder = new Map(recordGroupGroups.map((group, index) => [group.id, index]));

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
 * The record a reference names.
 *
 * The module types every reference as a slug, and a slug is a key of the
 * record table, so a reference that names no record fails the type
 * check. The lookup lives here, so the guarantee is in one typed place.
 */
function resolveRef(ref: Slug): MasterProfileRecord {
  return recordsBySlug[ref];
}

/**
 * The records a list of references names.
 */
function resolveRefs(refs: readonly Slug[]): MasterProfileRecord[] {
  return refs.map(resolveRef);
}

/**
 * The groups of the complete record.
 */
export const recordGroups = recordGroupGroups.map((group) => ({
  ...group,
  records: resolveRefs(group.refs),
}));

/**
 * The work index, with the records that answer each question.
 */
export const workIndex = workIndexGroups.map((group) => ({
  ...group,
  items: resolveRefs(group.refs),
}));

/**
 * The capability tracks, with the record each entry names.
 */
export const capabilityTracks = capabilityTrackGroups.map((track) => ({
  ...track,
  entries: track.entries.map((entry) => ({
    ...entry,
    record: resolveRef(entry.slug),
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
 * The block of the complete record with the given id.
 *
 * The CV route shows three blocks beyond the twenty records, and a block
 * the module does not hold is a build error, not a missing section.
 */
export function cvBlock(id: string): CvBlock {
  const block = cvBlockGroups.find((entry) => entry.id === id);
  if (!block) {
    throw new Error(`the content module holds no block with the id ${id}`);
  }
  return block;
}

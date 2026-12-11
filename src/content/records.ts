/**
 * THE RECORD LAYER.
 *
 * The join between the one-line facts in the profile module and the deep
 * record behind each one. A record is the shape a detail route renders:
 * the problem as written in the Master Profile, the work the candidate did,
 * the work other people did, the results, the technologies and the source
 * range.
 *
 * Nothing here invents a fact. Every field is copied from the profile
 * module.
 *
 * The problem, the results and the note are empty in the shell. They come
 * from the Master Profile through the generated content module, which
 * replaces the profile module in the content ticket.
 */
import {
  CURATED_REFS,
  engagements,
  incident,
  product,
  ventures,
  type Engagement,
  type Venture,
} from './profile';

export type RecordKind = 'client' | 'product' | 'venture';

export interface Record {
  /** The stable source reference. The slug of the detail route. */
  ref: string;
  /** What kind of record it is. */
  kind: RecordKind;
  title: string;
  /** The client site or production line. Empty for the product and the ventures. */
  site: string;
  /** The dates, as written in the Master Profile. */
  period: string;
  /** Sortable ISO start month. */
  start: string;
  /** One line summary of the problem and the answer. */
  summary: string;
  /** Two or three outcome bullets, with the numbers kept as written. */
  outcomes: string[];
  /** The problem as written in the Master Profile. Empty when the record has none. */
  problem: string;
  /** What happened as a result. */
  results: string[];
  /** The project note, when the Master Profile records one. */
  note: string;
  /** The technologies the work used. */
  tech: string[];
  /** What the candidate personally did. */
  own: string[];
  /** What other people did. */
  delegated: string[];
  /** Master profile line range for the whole entry. */
  source: string;
}

function build(entry: Engagement | Venture, kind: RecordKind): Record {
  const client = entry as Partial<Engagement>;
  return {
    ref: entry.ref,
    kind,
    title: entry.title,
    site: client.site ?? '',
    period: entry.period,
    start: entry.start,
    summary: entry.summary,
    outcomes: entry.outcomes,
    problem: '',
    results: [],
    note: '',
    tech: entry.tech,
    own: entry.own,
    delegated: entry.delegated,
    source: entry.source,
  };
}

/** The 14 client engagements at E-Apaci, in chronological order. */
export const clientRecords: Record[] = [...engagements]
  .sort((a, b) => a.start.localeCompare(b.start))
  .map((entry) => build(entry, 'client'));

/** Energy Eye. A commercial product, not a client engagement. */
export const productRecord: Record = build(product, 'product');

/** The personal ventures, in chronological order. */
export const ventureRecords: Record[] = [...ventures]
  .sort((a, b) => a.start.localeCompare(b.start))
  .map((entry) => build(entry, 'venture'));

/** Everything, in the order a reader should meet it. */
export const allRecords: Record[] = [...clientRecords, productRecord, ...ventureRecords];

/**
 * The JACE overload and recovery.
 *
 * It sits inside two client engagements, so it is a record but it is not a
 * twentieth-first project and it has no detail route. It appears on the
 * landing as a narrative section.
 */
export const incidentRecord = {
  ref: 'I-01',
  title: incident.title,
  period: incident.period,
  group: incident.group,
  problem: incident.problem,
  steps: [...incident.fix],
  results: [...incident.results],
  note: incident.note,
  source: incident.source,
} as const;

/**
 * The public URL of a record.
 *
 * The slug is the source reference, lowercased. The references come from
 * the Master Profile and do not change, so a link never breaks when a
 * title is reworded.
 */
export function detailPath(ref: string): string {
  return `/projects/${ref.toLowerCase()}`;
}

/** The records the landing leads with, in the order the landing lists them. */
export const curatedRecords: Record[] = CURATED_REFS.map((ref) => {
  const found = clientRecords.find((record) => record.ref === ref);
  if (!found) throw new Error(`Curated ref ${ref} is not a client engagement.`);
  return found;
});

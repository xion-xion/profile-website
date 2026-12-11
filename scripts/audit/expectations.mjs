/**
 * WHAT THE AUDITS EXPECT.
 *
 * The expectations come from the generated content module, which is the
 * only source of truth for the published facts, and from the redirect map
 * fixture, which is a copy of the map the spec pins.
 *
 * Nothing here is written by hand. If the Master Profile changes, the
 * module changes, and the expectations change with it.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  capabilityTracks,
  contact,
  incident,
  records,
  site,
  workIndex,
} from '../../src/content/master-profile.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

/** Every record the site publishes, in the order the module holds them. */
export const allRecords = records;

/** The slug of every record. */
export const allSlugs = records.map((record) => record.slug);

/** The title every record shows. */
export const titlesBySlug = new Map(records.map((record) => [record.slug, record.displayTitle.text]));

/**
 * The records the homepage names.
 *
 * The spec names them: the six client engagements of the work index and
 * the three records of the capability tracks. The nine are written out,
 * so a change in the module cannot move the expectation on its own. The
 * content audit compares the two and fails when they part ways.
 */
export const homepageSlugs = [
  'e-04',
  'e-12',
  'e-07',
  'e-13',
  'e-10',
  'e-14',
  'v-01',
  'v-02',
  'p-01',
];

/**
 * The records the module names for the homepage.
 *
 * This is the work index of the homepage and the entries of the
 * capability tracks, which the two lists share on purpose.
 */
export const moduleHomepageSlugs = [
  ...new Set([
    ...workIndex.flatMap((group) => group.refs),
    ...capabilityTracks.flatMap((track) => track.entries.map((entry) => entry.slug)),
  ]),
];

/** The records the CV route lists. Every published record. */
export const cvSlugs = allSlugs;

/** Every route the site publishes. */
export const routes = ['/', '/cv', ...allSlugs.map((slug) => `/projects/${slug}`)];

/** The title of the incident, which has a home on the homepage and nowhere else. */
export const incidentTitle = incident.title.text;

/** The slug of the incident, which the site uses for nothing, because it has no route. */
export const incidentSlug = incidentTitle
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

/** The opening of the incident narrative, which the homepage carries and no other route does. */
export const incidentNarrative = (incident.problem?.text ?? '').slice(0, 80);

/**
 * The records that must not appear on the site.
 *
 * The Master Profile does not document these records yet, so no route may
 * name them. The list is pinned here, because a list that is read out of
 * the generated module can go empty without anyone noticing, and a check
 * with an empty list checks nothing. The module keeps its own omission
 * marker, and the content check reads the module to prove the marker is
 * still there.
 */
export const forbiddenRecordNames = ['Bursa Ops'];

/**
 * The records the module marks as omitted.
 *
 * The module marks each omitted record with a comment at the place it
 * would sit, because the spec asks for the marker. The content check
 * reads the markers, so the pinned list and the module cannot drift
 * apart.
 *
 * @returns {string[]} the names the module marks.
 */
export function moduleOmissionMarkers() {
  const source = readFileSync(
    fileURLToPath(new URL('../../src/content/master-profile.ts', import.meta.url)),
    'utf8',
  );
  const names = [];
  const pattern = /\/\/\s*([A-Z][A-Za-z0-9&.\- ]*?)\s+is omitted from every record set/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    names.push(match[1].trim());
  }
  return names;
}

/**
 * Every string a record carries.
 *
 * The word breaking check needs the long ones: the email address, the
 * financial figures and the product names.
 */
function recordStrings() {
  const strings = [];
  for (const record of records) {
    strings.push(record.displayTitle.text, record.summary.text, record.metric.value, record.metric.label);
    if (record.problem) strings.push(record.problem.text);
    if (record.background) strings.push(record.background.text);
    if (record.note) strings.push(record.note.text);
    if (record.teamMetrics) strings.push(record.teamMetrics.text);
    for (const part of record.problemParts) strings.push(part.text);
    for (const fact of record.results) strings.push(fact.text);
    for (const fact of record.technologies) strings.push(fact.text);
    for (const line of ['personal', 'specified', 'delegated', 'assistedBy']) {
      for (const fact of record.attribution[line]) strings.push(fact.text);
    }
  }
  return strings;
}

/** The email address the site shows. */
export const email = contact.email.text;

/** The financial figures the site shows, the longest one first. */
export const figures = [
  ...new Set(
    recordStrings()
      .flatMap((text) => text.match(/\$[\d,]+(?:\.\d+)?(?:\s?-\s?\$?[\d,]+)?/g) ?? [])
      .map((text) => text.replace(/\s+/g, ' ')),
  ),
].sort((a, b) => b.length - a.length);

/** The product and component names the site shows, the longest one first. */
export const productNames = [
  ...new Set(records.flatMap((record) => record.technologies.map((fact) => fact.text))),
].sort((a, b) => b.length - a.length);

/** The redirect map, copied from the spec so the link graph has something to check against. */
export const redirectMap = JSON.parse(
  readFileSync(new URL('../fixtures/redirect-map.json', import.meta.url), 'utf8'),
);

/** The address the site is published at. */
export const siteUrl = site.url;

/** The social card image every page carries. */
export const cardImage = {
  path: '/og-card.png',
  width: 1200,
  height: 630,
};

/**
 * The favicon set every page links.
 *
 * The sizes are the sizes the files carry, so a link that states a size
 * the file does not have fails the check. The mark is a vector, so it
 * states no size and takes the size the browser gives it.
 */
export const favicons = [
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png', width: 32, height: 32 },
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png', width: 180, height: 180 },
];

/** The keys the Person block of the structured data carries, and no others. */
export const personKeys = [
  '@context',
  '@type',
  'address',
  'email',
  'jobTitle',
  'name',
  'sameAs',
  'skills',
  'telephone',
  'url',
];

export const fixtureDirectory = here;

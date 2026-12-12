/**
 * THE CONTENT AUDIT.
 *
 * The homepage shows exactly the nine records it names, the CV route
 * shows exactly the twenty, and a record the Master Profile does not
 * document yet appears in no record list, on no route and in no
 * navigation.
 *
 * The work index repeats the client engagements of the Systems and
 * software track, so a reader who scans either one finds the client
 * record.
 *
 * The incident is the one exception. It is a failure inside two client
 * engagements, so it appears on the homepage as a narrative section with
 * no route behind it, and nowhere else.
 */
import {
  allSlugs,
  forbiddenRecordNames,
  incidentNarrative,
  incidentSlug,
  incidentTitle,
  moduleHomepageSlugs,
  moduleOmissionMarkers,
  moduleOmittedRecords,
  PINNED_HOMEPAGE_SLUGS,
  systemsTrackLabel,
} from '../expectations.mjs';

export const name = 'content';

const readPage = () => ({
  recordLinks: [...new Set(
    [...document.querySelectorAll('a[href^="/projects/"]')].map((link) =>
      link.getAttribute('href').replace('/projects/', ''),
    ),
  )],
  links: [...document.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')),
  headings: [...document.querySelectorAll('h1, h2, h3, h4')].map((heading) =>
    (heading.textContent || '').trim(),
  ),
  text: document.body.innerText,
});

const readHomepageBlocks = () => {
  const slugs = (root) => [...new Set(
    [...root.querySelectorAll('a[href^="/projects/"]')].map((link) =>
      link.getAttribute('href').replace('/projects/', ''),
    ),
  )];
  const work = document.querySelector('#work');
  return {
    tracks: [...document.querySelectorAll('#capability section[data-reveal]')].map((track) => ({
      label: (track.querySelector('h3')?.textContent || '').trim(),
      recordLinks: slugs(track),
    })),
    workIndexRecordLinks: work ? slugs(work) : [],
  };
};

function sameSet(left, right) {
  if (left.length !== right.length) return false;
  const wanted = new Set(right);
  return left.every((item) => wanted.has(item));
}

/**
 * Runs the content audit over every route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];

  // The pinned list of forbidden records cannot be empty, or the check
  // below checks nothing.
  if (forbiddenRecordNames.length === 0) {
    failures.push({
      route: '/',
      message:
        'the pinned list of forbidden records is empty, so the content check ' +
        'checks nothing',
    });
  }

  const marked = moduleOmissionMarkers();
  const omitted = moduleOmittedRecords;

  // The pinned list and the export must name the same records.
  if (!sameSet(forbiddenRecordNames, omitted)) {
    failures.push({
      route: '/',
      message:
        `the pinned list names ${forbiddenRecordNames.length} records (${forbiddenRecordNames.join(', ')}) ` +
        `and the module exports ${omitted.length} (${omitted.join(', ')}), so the two ` +
        'must be brought back together',
    });
  }

  // The marker and the export must name the same records, so the marker
  // stays audited.
  if (!sameSet(omitted, marked)) {
    failures.push({
      route: '/',
      message:
        `the module exports ${omitted.length} omitted records (${omitted.join(', ')}) ` +
        `and marks ${marked.length} (${marked.join(', ')}), so the marker and the export ` +
        'have parted ways',
    });
  }

  if (moduleHomepageSlugs.length !== PINNED_HOMEPAGE_SLUGS.length ||
      !PINNED_HOMEPAGE_SLUGS.every((slug) => moduleHomepageSlugs.includes(slug))) {
    failures.push({
      route: '/',
      message:
        `the module names ${moduleHomepageSlugs.length} records for the homepage ` +
        `(${moduleHomepageSlugs.join(', ')}) and the pinned list names ${PINNED_HOMEPAGE_SLUGS.length} ` +
        `(${PINNED_HOMEPAGE_SLUGS.join(', ')}), so the two must be brought back together`,
    });
  }

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const shown = await page.evaluate(readPage);

    for (const name of forbiddenRecordNames) {
      if (shown.text.includes(name)) {
        failures.push({
          route,
          message: `the record "${name}" appears on the page, and it is not documented yet`,
        });
      }
    }

    for (const link of shown.links) {
      if (!link.startsWith('/projects/')) continue;
      const slug = link.replace('/projects/', '');
      if (!allSlugs.includes(slug)) {
        failures.push({
          route,
          message: `the link points at /projects/${slug}, which is not a published record`,
        });
      }
    }

    const showsIncident = shown.headings.includes(incidentTitle);
    if (route === '/' && !showsIncident) {
      failures.push({ route, message: 'the incident is missing from the homepage' });
    }
    if (route !== '/' && showsIncident) {
      failures.push({
        route,
        message: `the incident appears on ${route}, and it belongs to the homepage alone`,
      });
    }

    const carriesNarrative = incidentNarrative !== '' && shown.text.includes(incidentNarrative);
    if (route !== '/' && carriesNarrative) {
      failures.push({
        route,
        message: `the narrative of the incident appears on ${route}, and it belongs to the homepage alone`,
      });
    }

    if (routes.includes(`/projects/${incidentSlug}`)) {
      failures.push({ route: '/', message: 'the incident has a route, and it must have none' });
    }
    for (const link of shown.links) {
      if (link.includes(incidentSlug)) {
        failures.push({
          route,
          message: `the link points at ${link}, and the incident has no route`,
        });
      }
    }

    if (route === '/' && !sameSet(shown.recordLinks, PINNED_HOMEPAGE_SLUGS)) {
      failures.push({
        route,
        message: `the homepage shows ${shown.recordLinks.length} records (${shown.recordLinks.join(', ')}) and it must show exactly ${PINNED_HOMEPAGE_SLUGS.length} (${PINNED_HOMEPAGE_SLUGS.join(', ')})`,
      });
    }
    if (route === '/cv' && !sameSet(shown.recordLinks, allSlugs)) {
      failures.push({
        route,
        message: `the CV route shows ${shown.recordLinks.length} records and it must show exactly ${allSlugs.length}`,
      });
    }

    if (route === '/') {
      const blocks = await page.evaluate(readHomepageBlocks);
      const track = blocks.tracks.find((entry) => entry.label === systemsTrackLabel);
      if (!track) {
        failures.push({
          route,
          message: `the homepage shows no "${systemsTrackLabel}" track`,
        });
      } else if (!sameSet(track.recordLinks, blocks.workIndexRecordLinks)) {
        failures.push({
          route,
          message:
            `the "${systemsTrackLabel}" track shows ${track.recordLinks.length} records ` +
            `(${track.recordLinks.join(', ')}) and the work index shows ` +
            `${blocks.workIndexRecordLinks.length} (${blocks.workIndexRecordLinks.join(', ')}), ` +
            'so the work index must repeat the records of the track',
        });
      }
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `the homepage shows ${PINNED_HOMEPAGE_SLUGS.length} records, the CV route ${allSlugs.length}, ` +
      `and ${forbiddenRecordNames.length} record the Master Profile does not document yet appears nowhere`,
  };
}

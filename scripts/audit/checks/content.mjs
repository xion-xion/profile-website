/**
 * THE CONTENT AUDIT.
 *
 * The homepage shows exactly the nine records it names, the CV route
 * shows exactly the twenty, and a record the Master Profile does not
 * document yet appears in no record list, on no route and in no
 * navigation.
 *
 * The incident is the one exception. It is a failure inside two client
 * engagements, so it appears on the homepage as a narrative section with
 * no route behind it, and nowhere else.
 */
import {
  allSlugs,
  cvSlugs,
  forbiddenRecordNames,
  homepageSlugs,
  incidentNarrative,
  incidentSlug,
  incidentTitle,
  moduleHomepageSlugs,
  moduleOmissionMarkers,
} from '../expectations.mjs';

export const name = 'content';

/** The record links, the other links and the words of the page. */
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

/** The same three lists, compared as sets. */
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
  const forbidden = forbiddenRecordNames;

  // The pinned list of forbidden records cannot be empty, or the check
  // below checks nothing.
  if (forbidden.length === 0) {
    failures.push({
      route: '/',
      message:
        'the pinned list of forbidden records is empty, so the content check ' +
        'checks nothing',
    });
  }

  // The module keeps its omission marker, and the pinned list and the
  // marker name the same records.
  const marked = moduleOmissionMarkers();
  for (const name of forbidden) {
    if (!marked.includes(name)) {
      failures.push({
        route: '/',
        message: `the module no longer marks "${name}" as omitted from every record set`,
      });
    }
  }
  for (const name of marked) {
    if (!forbidden.includes(name)) {
      failures.push({
        route: '/',
        message:
          `the module marks "${name}" as omitted and the pinned list does not, ` +
          'so the record could appear on the site',
      });
    }
  }

  // The module and the pinned list must agree on the homepage's records.
  if (moduleHomepageSlugs.length !== homepageSlugs.length ||
      !homepageSlugs.every((slug) => moduleHomepageSlugs.includes(slug))) {
    failures.push({
      route: '/',
      message:
        `the module names ${moduleHomepageSlugs.length} records for the homepage ` +
        `(${moduleHomepageSlugs.join(', ')}) and the pinned list names ${homepageSlugs.length} ` +
        `(${homepageSlugs.join(', ')}), so the two must be brought back together`,
    });
  }

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const shown = await page.evaluate(readPage);

    // A record that must not appear appears nowhere.
    for (const name of forbidden) {
      if (shown.text.includes(name)) {
        failures.push({
          route,
          message: `the record "${name}" appears on the page, and it is not documented yet`,
        });
      }
    }

    // Every record link points at a record the site publishes.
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

    // The incident belongs to the homepage alone.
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

    // The narrative of the incident belongs to the homepage alone.
    const carriesNarrative = incidentNarrative !== '' && shown.text.includes(incidentNarrative);
    if (route !== '/' && carriesNarrative) {
      failures.push({
        route,
        message: `the narrative of the incident appears on ${route}, and it belongs to the homepage alone`,
      });
    }

    // The incident has no route.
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

    // The record set of the homepage and of the CV route.
    if (route === '/' && !sameSet(shown.recordLinks, homepageSlugs)) {
      failures.push({
        route,
        message: `the homepage shows ${shown.recordLinks.length} records (${shown.recordLinks.join(', ')}) and it must show exactly ${homepageSlugs.length} (${homepageSlugs.join(', ')})`,
      });
    }
    if (route === '/cv' && !sameSet(shown.recordLinks, cvSlugs)) {
      failures.push({
        route,
        message: `the CV route shows ${shown.recordLinks.length} records and it must show exactly ${cvSlugs.length}`,
      });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `the homepage shows ${homepageSlugs.length} records, the CV route ${cvSlugs.length}, ` +
      `and ${forbidden.length} record the Master Profile does not document yet appears nowhere`,
  };
}

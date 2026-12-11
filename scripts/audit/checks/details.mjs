/**
 * THE DETAIL ROUTES AUDIT.
 *
 * Every record has a route. The route shows the record, the range of the
 * Master Profile it comes from, and a way to the record before and the
 * record after, so a reader can walk the whole body of work from the
 * first page to the last.
 */
import { allRecords, allSlugs, titlesBySlug } from '../expectations.mjs';

export const name = 'details';

/** The heading, the source range and the two neighbours. */
const readDetail = () => {
  const neighbour = (label) => {
    const caption = [...document.querySelectorAll('p, span, div')].find(
      (element) => (element.textContent || '').trim() === label,
    );
    const link = caption?.closest('li')?.querySelector('a');
    return link ? { href: link.getAttribute('href'), text: (link.textContent || '').trim() } : null;
  };

  return {
    h1: (document.querySelector('h1')?.textContent || '').trim(),
    text: document.body.innerText,
    raw: document.body.textContent,
    previous: neighbour('Previous'),
    next: neighbour('Next'),
  };
};

/**
 * Runs the detail routes audit.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];

  for (const record of allRecords) {
    const route = `/projects/${record.slug}`;
    if (!routes.includes(route)) {
      failures.push({ route, message: 'the record has no route on the site' });
      continue;
    }

    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    if (!response || response.status() !== 200) {
      failures.push({ route, message: `the route answers ${response ? response.status() : 'nothing'}` });
      continue;
    }

    const shown = await page.evaluate(readDetail);

    // The route shows the record.
    const title = titlesBySlug.get(record.slug);
    if (shown.h1 !== title) {
      failures.push({
        route,
        message: `the page shows the heading "${shown.h1}" and it must show "${title}"`,
      });
    }

    // The route shows the range of the Master Profile it comes from.
    const range = `Master Profile lines ${record.source.start}-${record.source.end}`;
    if (!shown.raw.includes(range)) {
      failures.push({
        route,
        message: `the page does not show the source range "${range}"`,
      });
    }

    // The route points at its neighbours.
    for (const side of ['previous', 'next']) {
      const neighbour = shown[side];
      if (!neighbour) {
        failures.push({ route, message: `the page carries no ${side} link` });
        continue;
      }
      if (!neighbour.href.startsWith('/projects/')) {
        failures.push({
          route,
          message: `the ${side} link points at ${neighbour.href}, and it must point at a record`,
        });
        continue;
      }
      const slug = neighbour.href.replace('/projects/', '');
      if (!allSlugs.includes(slug)) {
        failures.push({ route, message: `the ${side} link points at /projects/${slug}, which is not a published record` });
        continue;
      }
      if (neighbour.text !== titlesBySlug.get(slug)) {
        failures.push({
          route,
          message: `the ${side} link reads "${neighbour.text}" and it must read "${titlesBySlug.get(slug)}"`,
        });
      }
    }
  }

  // The chain of next links walks every record once and comes back.
  const first = allRecords[0];
  const walk = [];
  let slug = first.slug;
  for (let step = 0; step < allRecords.length + 1; step += 1) {
    if (walk.includes(slug)) break;
    walk.push(slug);
    await page.goto(`${baseUrl}/projects/${slug}`, { waitUntil: 'load' });
    const shown = await page.evaluate(readDetail);
    const href = shown.next?.href;
    if (!href) break;
    slug = href.replace('/projects/', '');
  }

  if (walk.length !== allRecords.length) {
    failures.push({
      route: '/',
      message: `the chain of next links reaches ${walk.length} records, and it must reach all ${allRecords.length}`,
    });
  }
  for (const slug of allSlugs) {
    if (!walk.includes(slug)) {
      failures.push({ route: '/', message: `the chain of next links never reaches /projects/${slug}` });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes: [],
    summary: `${allRecords.length} detail routes show their record, their source range and both neighbours, and the chain walks all ${allRecords.length}`,
  };
}

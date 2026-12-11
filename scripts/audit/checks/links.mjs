/**
 * THE LINK GRAPH AUDIT.
 *
 * Every link inside the site lands on a page that exists, every link
 * that points at a part of a page lands on that part, and every target
 * of the redirect map the spec pins answers.
 *
 * The link to the CV PDF is followed too. The PDF is in the build, so the
 * link resolves, and a PDF that does not answer fails the build.
 */
import { allRecords, redirectMap } from '../expectations.mjs';
import { pointsOutside } from '../outside-link.mjs';

export const name = 'links';

/**
 * The rows the redirect map must carry.
 *
 * The map sends one old path of the site to each record the site
 * publishes, so the number of rows is the number of records. The count
 * comes from the content module, so it cannot drift from it.
 */
const MAP_ROWS = allRecords.length;

/**
 * Runs the link graph audit.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];

  /** The internal paths the site links to, and the pages that link to them. */
  const paths = new Map();
  /** The hash links, the page they sit on and the page they point at. */
  const anchors = new Map();
  /** The links to a PDF, and the pages that carry them. */
  const pdfs = [];
  /** The ids every page carries. */
  const ids = new Map();
  let outside = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const page_ = await page.evaluate(() => ({
      links: [...document.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')),
      ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
    }));
    ids.set(route, page_.ids);

    for (const href of page_.links) {
      if (!href) continue;
      if (pointsOutside(href)) {
        outside += 1;
        continue;
      }
      if (/\.pdf($|\?)/i.test(href)) {
        pdfs.push({ route, href });
        continue;
      }

      // A link can point at a page and at a part of it.
      const [path, hash] = href.split('#');
      const target = path === '' ? route : path;

      if (hash) {
        if (!anchors.has(hash)) anchors.set(hash, []);
        anchors.get(hash).push({ route, target });
      }
      if (path === '') continue;
      if (!paths.has(path)) paths.set(path, []);
      paths.get(path).push(route);
    }
  }

  // Every internal path answers.
  for (const [path, where] of paths) {
    const response = await fetch(`${baseUrl}${path}`);
    if (response.status !== 200) {
      failures.push({
        route: where[0],
        message: `the link to ${path} answers ${response.status}`,
      });
    }
  }

  // Every anchor link lands on a part of the page it points at.
  for (const [id, where] of anchors) {
    const missing = where.filter((entry) => !(ids.get(entry.target) ?? []).includes(id));
    if (missing.length > 0) {
      failures.push({
        route: missing[0].route,
        message: `the link to #${id} has nothing to land on in ${missing[0].target}`,
      });
    }
  }

  // The link to the CV PDF must answer, like every other link.
  if (pdfs.length === 0) {
    notes.push('the site renders no link to the CV PDF');
  }
  const asked = new Set();
  for (const pdf of pdfs) {
    if (asked.has(pdf.href)) continue;
    asked.add(pdf.href);
    const response = await fetch(`${baseUrl}${pdf.href}`);
    if (response.status !== 200) {
      failures.push({
        route: pdf.route,
        message: `the link to the CV PDF ${pdf.href} answers ${response.status}`,
      });
    } else {
      notes.push(`the link to the CV PDF ${pdf.href} answers 200`);
    }
  }

  // The redirect map the spec pins.
  if (redirectMap.rows.length !== MAP_ROWS) {
    failures.push({
      route: '/',
      message: `the redirect map carries ${redirectMap.rows.length} rows, and the spec pins ${MAP_ROWS}`,
    });
  }
  for (const row of redirectMap.rows) {
    const response = await fetch(`${baseUrl}${row.to}`);
    if (response.status !== 200) {
      failures.push({
        route: '/',
        message: `the redirect map sends ${row.from} to ${row.to}, and ${row.to} answers ${response.status}`,
      });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `${paths.size} internal paths answer, ${anchors.size} anchors land, ` +
      `${redirectMap.rows.length} redirect targets answer, ${outside} links leave the site`,
  };
}

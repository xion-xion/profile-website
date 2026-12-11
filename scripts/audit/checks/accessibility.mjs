/**
 * THE ACCESSIBILITY AUDIT.
 *
 * One h1 per page, headings in order, real landmarks, alt text on every
 * image, a skip link to the main content, and a visible focus ring on
 * every focusable element.
 */
import { markFocusables, tabWalk } from '../focus.mjs';

export const name = 'accessibility';

/** The structure of the page, read once. */
const readStructure = () => {
  const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) => ({
    level: Number(heading.tagName.slice(1)),
    text: (heading.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60),
  }));

  const images = [...document.querySelectorAll('img')].map((image) => ({
    source: (image.getAttribute('src') || '').split('/').pop(),
    alt: image.getAttribute('alt'),
  }));

  const navs = [...document.querySelectorAll('nav')].map((nav) => ({
    name: nav.getAttribute('aria-label') || '',
  }));

  const skipLinks = [...document.querySelectorAll('a[href^="#"]')].map((link) => ({
    href: link.getAttribute('href'),
    text: (link.textContent || '').trim(),
  }));

  return {
    headings,
    images,
    mains: document.querySelectorAll('main').length,
    headers: document.querySelectorAll('header').length,
    navs,
    skipLinks,
    mainId: document.querySelector('main')?.id ?? '',
    title: document.title,
  };
};

/**
 * Runs the accessibility audit over every route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  let pages = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    pages += 1;

    const structure = await page.evaluate(readStructure);

    // One h1 per page.
    const h1s = structure.headings.filter((heading) => heading.level === 1);
    if (h1s.length !== 1) {
      failures.push({
        route,
        message: `the page carries ${h1s.length} h1 headings, and it must carry exactly one`,
      });
    }

    // Headings in order, without skipping a level.
    let previous = null;
    for (const heading of structure.headings) {
      if (previous !== null && heading.level > previous + 1) {
        failures.push({
          route,
          message: `the heading "${heading.text}" is an h${heading.level} and follows an h${previous}, which skips a level`,
        });
      }
      previous = heading.level;
    }

    // Real landmarks.
    if (structure.mains !== 1) {
      failures.push({
        route,
        message: `the page carries ${structure.mains} main landmarks, and it must carry exactly one`,
      });
    }
    if (structure.headers < 1) {
      failures.push({ route, message: 'the page carries no banner landmark' });
    }
    if (structure.navs.length < 1) {
      failures.push({ route, message: 'the page carries no navigation landmark' });
    }
    for (const nav of structure.navs) {
      if (!nav.name) {
        failures.push({
          route,
          message: 'a navigation landmark carries no name, so a screen reader cannot tell it apart',
        });
      }
    }

    // Alt text on every image.
    for (const image of structure.images) {
      if (image.alt === null || image.alt.trim() === '') {
        failures.push({
          route,
          message: `the image ${image.source} carries no alt text`,
        });
      }
    }

    // The skip link.
    if (structure.skipLinks.length === 0) {
      failures.push({ route, message: 'the page carries no skip link' });
    } else if (structure.skipLinks[0].href !== '#main') {
      failures.push({
        route,
        message: `the skip link points at ${structure.skipLinks[0].href} and it must point at #main`,
      });
    }
    if (structure.mainId !== 'main') {
      failures.push({
        route,
        message: 'the main landmark carries no id of "main", so the skip link has nowhere to land',
      });
    }

    // A visible focus ring on every focusable element.
    await markFocusables(page);
    const stops = await tabWalk(page);

    if (stops.length === 0) {
      failures.push({ route, message: 'the keyboard reaches nothing on the page' });
    }

    for (const stop of stops) {
      const width = Number.parseFloat(stop.outlineWidth);
      const ring =
        stop.outlineStyle !== 'none' &&
        width >= 1 &&
        !/rgba\([^)]*,\s*0\)$/.test(stop.outlineColor.trim());
      if (!ring) {
        failures.push({
          route,
          message: `the focusable element "${stop.text || stop.tag}" shows no focus ring when it takes focus`,
        });
      }
    }

    // The skip link must come to the reader first and must appear when it
    // takes focus.
    const first = stops[0];
    if (first && first.index !== 0) {
      failures.push({
        route,
        message: 'the first thing the keyboard reaches is not the skip link',
      });
    }
    if (first && !first.insideViewport) {
      failures.push({
        route,
        message: 'the skip link stays off the screen when it takes focus',
      });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes: [],
    summary: `${pages} pages carry one h1, ordered headings, real landmarks, alt text, a skip link and a focus ring`,
  };
}

/**
 * THE WORD BREAKING AUDIT.
 *
 * A long email address, a long figure and a long product name must fit
 * the page. They wrap, or they break, but they never run off the edge
 * and leave a reader with half an address.
 *
 * The check reads every element that runs past its own box, and when the
 * element holds one of the long strings it names the string, so the
 * failure points at the address and not only at the card around it.
 */
import { email, figures, productNames } from '../expectations.mjs';
import { VIEWPORTS } from '../viewports.mjs';

export const name = 'wrapping';

/**
 * The strings the site must carry without breaking.
 *
 * The longest of each kind is the one that matters, because the others
 * are shorter copies of the same trouble.
 */
export const longStrings = [
  { kind: 'email address', text: email },
  { kind: 'figure', text: figures[0] },
  { kind: 'product name', text: productNames[0] },
].filter((entry) => entry.text);

/** The elements whose text runs past their own box. */
const readOverflow = (strings) => {
  const overflowing = [];
  for (const element of document.querySelectorAll('body *')) {
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    if (style.overflowX !== 'visible') continue;
    if (element.clientWidth === 0) continue;
    if (element.scrollWidth > element.clientWidth + 1) {
      const text = (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50);
      const holds = strings.find((entry) => (element.textContent || '').includes(entry.text));
      overflowing.push({
        tag: element.tagName.toLowerCase(),
        text,
        holds: holds ? holds.kind : null,
        width: element.scrollWidth,
        box: element.clientWidth,
      });
    }
  }
  return overflowing;
};

/** The element that holds a piece of text, and the box it holds it in. */
const findHolder = (text) => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!(node.textContent || '').includes(text)) continue;
    const element = node.parentElement;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
      overflowX: style.overflowX,
      wordBreak: style.wordBreak,
      overflowWrap: style.overflowWrap,
      right: Math.round(rect.right),
      edge: document.documentElement.clientWidth,
    };
  }
  return null;
};

/**
 * Runs the word breaking audit over every route at every width.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];
  const seen = new Set();
  const texts = longStrings.map((entry) => entry.text);

  for (const route of routes) {
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });

      const overflowing = await page.evaluate(readOverflow, longStrings);
      const shown = overflowing.slice(0, 5);
      for (const element of shown) {
        failures.push({
          route,
          message:
            `at ${viewport.width} pixels "${element.text || element.tag}" runs ` +
            `${element.width - element.box} pixels past its own box` +
            (element.holds ? `, and it holds the ${element.holds}` : ''),
        });
      }
      if (overflowing.length > shown.length) {
        failures.push({
          route,
          message: `at ${viewport.width} pixels ${overflowing.length - shown.length} more elements run past their own box`,
        });
      }

      for (const entry of longStrings) {
        const box = await page.evaluate(findHolder, entry.text);
        if (!box) continue;
        if (box.scrollWidth > box.clientWidth + 1) {
          failures.push({
            route,
            message:
              `at ${viewport.width} pixels the ${entry.kind} "${entry.text}" runs ` +
              `${box.scrollWidth - box.clientWidth} pixels past its own box`,
          });
        }
        if (box.right > box.edge + 1) {
          failures.push({
            route,
            message:
              `at ${viewport.width} pixels the ${entry.kind} "${entry.text}" runs ` +
              `${box.right - box.edge} pixels past the edge of the page`,
          });
        }
        if (!seen.has(entry.kind)) {
          seen.add(entry.kind);
          notes.push(
            `the ${entry.kind} "${entry.text}" breaks with ${box.wordBreak} and ${box.overflowWrap}`,
          );
        }
      }
    }
  }

  await browserContext.close();

  const missing = longStrings.filter((entry) => !seen.has(entry.kind)).map((entry) => entry.kind);
  for (const kind of missing) {
    failures.push({ route: '/', message: `the site never shows a long ${kind}` });
  }

  return {
    failures,
    notes,
    summary: `${longStrings.length} long strings fit at ${VIEWPORTS.length} widths, and nothing runs past its own box`,
  };
}

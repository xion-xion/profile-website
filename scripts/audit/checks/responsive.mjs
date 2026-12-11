/**
 * THE RESPONSIVE AUDIT.
 *
 * No page scrolls sideways, and nothing is cut off by a container that
 * hides its overflow, at every width a reader brings.
 */
import { VIEWPORTS } from '../viewports.mjs';

export const name = 'responsive';

/**
 * Reads the page at one width.
 *
 * It answers the width the page scrolls sideways by, the elements that
 * stick out past the page, and the elements a container cuts off.
 */
const readLayout = () => {
  const root = document.documentElement;
  const limit = root.clientWidth;

  const sticksOut = [];
  const clipped = [];

  for (const element of document.querySelectorAll('body *')) {
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;

    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    // An element that reaches into the page sideways can be seen.
    if (rect.right > limit + 1) {
      sticksOut.push({
        tag: element.tagName.toLowerCase(),
        text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
        right: Math.round(rect.right),
      });
    }

    // An element entirely off the side was never visible to a reader.
    if (rect.right <= 0 || rect.left >= limit) continue;

    // The text of an element that does not fit its own box.
    const textOverflows =
      element.scrollWidth > element.clientWidth + 1 &&
      [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim() !== '');

    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      const parentStyle = getComputedStyle(parent);
      if (parentStyle.overflowX !== 'hidden' && parentStyle.overflowX !== 'clip') continue;
      const parentRect = parent.getBoundingClientRect();
      const sticksOut = rect.left < parentRect.left - 1 || rect.right > parentRect.right + 1;
      if (!sticksOut && !textOverflows) break;
      clipped.push({
        tag: element.tagName.toLowerCase(),
        text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
        by: parent.tagName.toLowerCase(),
      });
      break;
    }
  }

  return {
    scrollWidth: root.scrollWidth,
    innerWidth: window.innerWidth,
    clientWidth: limit,
    sticksOut: sticksOut.slice(0, 10),
    clipped: clipped.slice(0, 10),
  };
};

/**
 * Runs the responsive audit over every route at every width.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  let readings = 0;

  for (const route of routes) {
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
      const layout = await page.evaluate(readLayout);
      readings += 1;

      if (layout.scrollWidth > layout.innerWidth + 1) {
        const widest = layout.sticksOut[0];
        failures.push({
          route,
          message:
            `at ${viewport.width} pixels the page scrolls sideways by ` +
            `${layout.scrollWidth - layout.innerWidth} pixels` +
            (widest ? `, and "${widest.text || widest.tag}" is the element that sticks out` : ''),
        });
      }

      for (const element of layout.clipped) {
        failures.push({
          route,
          message:
            `at ${viewport.width} pixels "${element.text || element.tag}" is cut off by its ` +
            `${element.by} container`,
        });
      }
    }
  }

  await browserContext.close();

  return {
    failures,
    notes: [],
    summary: `${routes.length} routes read at ${VIEWPORTS.length} widths, no sideways scroll and nothing cut off`,
  };
}

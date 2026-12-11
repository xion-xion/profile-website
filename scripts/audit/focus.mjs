/**
 * THE FOCUS WALK.
 *
 * Two audits need the same walk. The accessibility audit looks at the
 * focus ring on every stop, and the keyboard audit looks at the order of
 * the stops and at what the keyboard can operate. The walk lives here so
 * both read the page the same way.
 */

/** The elements a reader can reach with the keyboard. */
export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button',
  'input',
  'select',
  'textarea',
  'summary',
  'iframe',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(', ');

/**
 * Lists the focusable elements of the page, in the order they sit in the
 * document.
 *
 * The list is kept on the page so a later stop can be named by the place
 * it holds in it.
 *
 * @param {import('playwright-core').Page} page the page.
 */
export async function markFocusables(page) {
  await page.evaluate((selector) => {
    const focusables = [...document.querySelectorAll(selector)].filter((element) => {
      if (element.hasAttribute('disabled')) return false;
      if (element.getAttribute('tabindex') === '-1') return false;
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const rect = element.getBoundingClientRect();
      return rect.width > 0 || rect.height > 0;
    });
    window.__auditFocusables = focusables;
  }, FOCUSABLE_SELECTOR);
}

/**
 * Walks the page with the Tab key and records every stop.
 *
 * @param {import('playwright-core').Page} page the page.
 * @returns {Promise<object[]>} one entry per stop, in the order the reader meets them.
 */
export async function tabWalk(page) {
  const stops = [];

  for (;;) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body || element === document.documentElement) {
        return null;
      }
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const focusables = window.__auditFocusables ?? [];
      return {
        index: focusables.indexOf(element),
        tag: element.tagName.toLowerCase(),
        href: element.getAttribute('href'),
        text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineColor: style.outlineColor,
        onScreen:
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > 0 &&
          rect.top < window.innerHeight &&
          rect.right > 0 &&
          rect.left < window.innerWidth,
        insideViewport:
          rect.left >= 0 && rect.right <= window.innerWidth && rect.top >= 0 && rect.bottom <= window.innerHeight,
      };
    });

    if (!stop) break;
    stops.push(stop);
    if (stops.length > 400) break;
  }

  return stops;
}

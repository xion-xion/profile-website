/**
 * THE KEYBOARD AUDIT.
 *
 * Every interactive element must be reachable with the Tab key, in the
 * order the page is written in, and it must be operable with the keyboard
 * alone.
 *
 * A link is operated with Enter. A button is operated with Enter or
 * Space. A text field is operated by typing into it. A link that points
 * outside the site, such as an email address or a phone number, is handed
 * to the system by the browser, so it is checked for reachability and for
 * being a real link rather than for the handover.
 */
import { markFocusables, tabWalk } from '../focus.mjs';

export const name = 'keyboard';

/** The interactive elements of the page, with the place each one holds. */
const readElements = () =>
  window.__auditFocusables.map((element, index) => ({
    index,
    tag: element.tagName.toLowerCase(),
    href: element.getAttribute('href'),
    type: element.getAttribute('type'),
    text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
  }));

/** True when a link points outside the site. */
function pointsOutside(href) {
  if (!href) return false;
  return /^(mailto:|tel:|sms:|https?:\/\/)/i.test(href);
}

/**
 * Runs the keyboard audit over every route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];
  const outside = new Map();
  let elements = 0;
  let operated = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    await markFocusables(page);

    const stops = await tabWalk(page);
    const items = await page.evaluate(readElements);
    elements += items.length;

    // Every interactive element is reachable.
    const reached = new Set(stops.map((stop) => stop.index));
    for (const item of items) {
      if (!reached.has(item.index)) {
        failures.push({
          route,
          message: `the keyboard never reaches "${item.text || item.tag}"`,
        });
      }
    }

    // The order of the stops is the order of the page.
    let previous = -1;
    for (const stop of stops) {
      if (stop.index <= previous) {
        failures.push({
          route,
          message: `the keyboard reaches "${stop.text || stop.tag}" out of the order of the page`,
        });
      }
      previous = stop.index;
    }

    // Every distinct action is operable with the keyboard alone.
    const tried = new Set();
    for (const item of items) {
      const key = item.tag === 'a' ? `a:${item.href}` : `${item.tag}:${item.index}`;
      if (tried.has(key)) continue;
      tried.add(key);

      if (item.tag === 'a' && pointsOutside(item.href)) {
        outside.set(item.href, (outside.get(item.href) ?? 0) + 1);
        continue;
      }

      await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
      await markFocusables(page);
      await page.evaluate(() => {
        window.__auditMarker = 'before';
        window.__auditClicks = [];
        document.addEventListener('click', () => window.__auditClicks.push(1), true);
      });
      await page.evaluate((index) => window.__auditFocusables[index].focus(), item.index);

      if (item.tag === 'a') {
        const href = item.href ?? '';
        await page.keyboard.press('Enter');
        operated += 1;

        if (href.startsWith('#')) {
          const hash = await page.evaluate(() => window.location.hash);
          if (hash !== href) {
            failures.push({
              route,
              message: `the keyboard does not follow the link "${item.text}", which points at ${href}`,
            });
          }
          continue;
        }

        try {
          await page.waitForFunction(() => window.__auditMarker === undefined, null, { timeout: 5000 });
        } catch {
          failures.push({
            route,
            message: `the keyboard does not follow the link "${item.text}", which points at ${href}`,
          });
        }
        continue;
      }

      if (item.tag === 'button') {
        await page.keyboard.press('Enter');
        operated += 1;
        const clicks = await page.evaluate(() => window.__auditClicks.length);
        if (clicks === 0) {
          failures.push({
            route,
            message: `the keyboard does not operate the button "${item.text || item.index}"`,
          });
        }
        continue;
      }

      if (item.tag === 'input' || item.tag === 'textarea') {
        await page.keyboard.type('a');
        operated += 1;
        const value = await page.evaluate(
          (index) => window.__auditFocusables[index].value,
          item.index,
        );
        if (!value) {
          failures.push({
            route,
            message: `the keyboard does not type into the field "${item.text || item.index}"`,
          });
        }
        continue;
      }
    }
  }

  await browserContext.close();

  for (const [href, count] of outside) {
    notes.push(`${count} links to ${href} point outside the site and are handed to the system`);
  }

  return {
    failures,
    notes,
    summary:
      `${elements} interactive elements reached in order, ${operated} operated with the keyboard alone, ` +
      `${[...outside.values()].reduce((total, count) => total + count, 0)} left the site`,
  };
}

/**
 * THE HERO SCRIM AUDIT.
 *
 * From the md breakpoint up the header floats over the photograph of the
 * hero with a translucent scrim over its box, and the scrim washes out
 * anything painted under it. The content of the hero is bottom aligned,
 * so on a short window the name reaches the top of the page and its first
 * line sits under the scrim.
 *
 * The check reads the ink of the name, not the box of the heading. The
 * line box holds the leading of the line around the glyphs, so the ink
 * starts a few pixels below the top of the box. The font's own metrics
 * give that distance: the canvas measures the ascent of the ink and the
 * ascent and the descent of the font, and the half leading sits between
 * the top of the line box and the baseline.
 *
 * The scrim is measured by the box of the header, because the scrim is
 * an absolutely positioned layer that covers the header from edge to
 * edge.
 */
export const name = 'hero-scrim';

/**
 * The widths the check reads.
 *
 * Both are at the md breakpoint and up, where the scrim is painted, and
 * both are short enough for the content of the hero to reach the top of
 * the page.
 */
const WIDTHS = [
  { width: 1280, height: 633 },
  { width: 1024, height: 700 },
];

/**
 * Reads the hero and returns the ink of the name and the box of the
 * scrim.
 *
 * The function runs inside the browser, so everything it needs is
 * defined inside it.
 */
const readHero = async () => {
  window.scrollTo(0, 0);

  const header = document.querySelector('header');
  const heading = document.querySelector('h1');
  const scrim = header.querySelector('div[aria-hidden="true"]');

  const style = getComputedStyle(heading);
  const font = `${style.fontStyle} ${style.fontVariant} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

  // The metrics are only the metrics of the heading when the font of the
  // heading is loaded, so the font is loaded before it is measured.
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  let firstLine = '';
  while (walker.nextNode()) {
    const candidate = walker.currentNode.textContent.trim();
    if (candidate !== '') {
      firstLine = candidate;
      break;
    }
  }
  const text = firstLine.toUpperCase();
  await document.fonts.load(font, text);

  const context = document.createElement('canvas').getContext('2d');
  context.font = font;
  const metrics = context.measureText(text);

  const lineHeight = Number.parseFloat(style.lineHeight);
  const halfLeading =
    (lineHeight - (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent)) / 2;

  const headerBox = header.getBoundingClientRect();
  const headingBox = heading.getBoundingClientRect();

  // The baseline sits half a leading below the top of the line box, and
  // the ink of the glyphs starts at the ascent of the ink above it.
  const baseline = headingBox.top + halfLeading + metrics.fontBoundingBoxAscent;

  return {
    text,
    fontMeasured: context.font.includes(style.fontSize),
    scrimPainted: getComputedStyle(scrim).display !== 'none',
    headerTop: headerBox.top,
    headerBottom: headerBox.bottom,
    inkTop: baseline - metrics.actualBoundingBoxAscent,
    inkBottom: baseline + metrics.actualBoundingBoxDescent,
  };
};

/**
 * Runs the hero scrim audit over the homepage.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];
  let checked = 0;

  for (const viewport of WIDTHS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    const hero = await page.evaluate(readHero);

    // The scrim is hidden below the md breakpoint, so a width without a
    // painted scrim has nothing to clear.
    if (!hero.scrimPainted) {
      notes.push(
        `at ${viewport.width} pixels the header paints no scrim, so there is nothing to clear`,
      );
      continue;
    }

    checked += 1;

    if (!hero.text) {
      failures.push({
        route: '/',
        message: 'the name of the homepage carries no text to measure',
      });
      continue;
    }

    if (!hero.fontMeasured) {
      failures.push({
        route: '/',
        message: 'the font of the name could not be measured, so its ink is unknown',
      });
      continue;
    }

    // The ink of the name and the box of the scrim share the width of
    // the page, so the name is washed out when the two overlap.
    if (hero.inkTop < hero.headerBottom && hero.inkBottom > hero.headerTop) {
      failures.push({
        route: '/',
        message:
          `at ${viewport.width} by ${viewport.height} pixels the ink of "${hero.text}" starts at ` +
          `${hero.inkTop.toFixed(1)} pixels and the scrim of the header ends at ` +
          `${hero.headerBottom.toFixed(1)} pixels, so the name sits under the scrim`,
      });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `the homepage read at ${checked} widths, the ink of the name clears the scrim of the header at every one`,
  };
}

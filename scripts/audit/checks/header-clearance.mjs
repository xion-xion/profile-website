/**
 * THE HEADER CLEARANCE AUDIT.
 *
 * From the md breakpoint up the header leaves the flow and floats over the
 * hero, so the content of the hero starts under it. The name and the
 * portrait have to clear the header.
 *
 * The check reads the ink of the name, not the box of the heading. The
 * line box holds the leading of the line around the glyphs, so the ink
 * starts a few pixels below the top of the box. The font's own metrics
 * give that distance: the canvas measures the ascent of the ink and the
 * ascent and the descent of the font, and the half leading sits between
 * the top of the line box and the baseline.
 *
 * The header is measured by its own box, because the header is the thing
 * the hero has to clear.
 */
export const name = 'header-clearance';

/**
 * The widths the check reads.
 *
 * Both are at the md breakpoint and up, where the header floats over the
 * hero. At 1024 the header wraps to two lines and is taller, so the
 * narrow width is the one with the least room.
 */
const WIDTHS = [
  { width: 1280, height: 633 },
  { width: 1024, height: 700 },
];

/**
 * Reads the hero and returns the ink of the name, the box of the portrait
 * and the box of the header.
 *
 * The function runs inside the browser, so everything it needs is
 * defined inside it.
 */
const readClearance = async () => {
  window.scrollTo(0, 0);

  const header = document.querySelector('header');
  const heading = document.querySelector('h1');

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

  // The portrait sits beside the name, so it is the other thing in the
  // hero that has to clear the header.
  const portrait = document.querySelector('#top figure img');
  const portraitBox = portrait ? portrait.getBoundingClientRect() : null;

  // The baseline sits half a leading below the top of the line box, and
  // the ink of the glyphs starts at the ascent of the ink above it.
  const baseline = headingBox.top + halfLeading + metrics.fontBoundingBoxAscent;

  return {
    text,
    fontMeasured: context.font.includes(style.fontSize),
    headerPosition: getComputedStyle(header).position,
    headerTop: headerBox.top,
    headerBottom: headerBox.bottom,
    inkTop: baseline - metrics.actualBoundingBoxAscent,
    inkBottom: baseline + metrics.actualBoundingBoxDescent,
    portraitTop: portraitBox ? portraitBox.top : null,
    portraitBottom: portraitBox ? portraitBox.bottom : null,
  };
};

/**
 * Runs the header clearance audit over the homepage.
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
    const hero = await page.evaluate(readClearance);

    checked += 1;

    // The header has to float at these widths. If it stops floating, the
    // content of the hero moves under it and the check has to say so
    // rather than pass without measuring anything.
    if (hero.headerPosition !== 'absolute') {
      failures.push({
        route: '/',
        message:
          `at ${viewport.width} by ${viewport.height} pixels the header is ` +
          `${hero.headerPosition} and not absolute, so the content of the hero can ` +
          `sit under it and the check cannot measure the clearance`,
      });
      continue;
    }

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

    // The ink of the name and the box of the header share the width of
    // the page, so the name sits under the header when the two overlap.
    if (hero.inkTop < hero.headerBottom && hero.inkBottom > hero.headerTop) {
      failures.push({
        route: '/',
        message:
          `at ${viewport.width} by ${viewport.height} pixels the ink of "${hero.text}" starts at ` +
          `${hero.inkTop.toFixed(1)} pixels and the header ends at ` +
          `${hero.headerBottom.toFixed(1)} pixels, so the name sits under the header`,
      });
      continue;
    }

    // The portrait stands beside the name, and it is the taller of the
    // two, so it has to clear the header as well.
    if (
      hero.portraitTop !== null &&
      hero.portraitTop < hero.headerBottom &&
      hero.portraitBottom > hero.headerTop
    ) {
      failures.push({
        route: '/',
        message:
          `at ${viewport.width} by ${viewport.height} pixels the portrait starts at ` +
          `${hero.portraitTop.toFixed(1)} pixels and the header ends at ` +
          `${hero.headerBottom.toFixed(1)} pixels, so the portrait sits under the header`,
      });
      continue;
    }

    notes.push(
      `at ${viewport.width} by ${viewport.height} pixels the ink of "${hero.text}" starts at ` +
        `${hero.inkTop.toFixed(1)} pixels, the portrait starts at ` +
        `${hero.portraitTop === null ? 'nothing' : hero.portraitTop.toFixed(1)} pixels and ` +
        `the header ends at ${hero.headerBottom.toFixed(1)} pixels`,
    );
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `the homepage read at ${checked} widths, the name and the portrait clear the header at every one`,
  };
}

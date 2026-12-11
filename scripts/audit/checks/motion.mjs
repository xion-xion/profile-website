/**
 * THE MOTION AUDIT.
 *
 * A reader who asks for less motion must get a page that has already
 * finished moving. Nothing animates, and nothing is left hidden waiting
 * for a scroll that will never come.
 */
export const name = 'motion';

/**
 * Reads the page.
 *
 * It answers what is still moving and what is still out of sight.
 */
const readMotion = () => {
  const running = document.getAnimations().filter((animation) => animation.playState === 'running');

  const hidden = [];
  for (const element of document.querySelectorAll('body *')) {
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    if (Number(style.opacity) === 0 && (element.textContent || '').trim() !== '') {
      hidden.push({
        tag: element.tagName.toLowerCase(),
        text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
      });
    }
  }

  const revealed = [...document.querySelectorAll('[data-reveal]')].map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      tag: element.tagName.toLowerCase(),
      text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
      opacity: Number(getComputedStyle(element).opacity),
      shown: rect.width > 0 && rect.height > 0,
    };
  });

  return {
    running: running.length,
    runningNames: running.map((animation) => animation.animationName || 'transition'),
    hidden: hidden.slice(0, 10),
    revealed,
  };
};

/**
 * Runs the motion audit over every route, with the browser set to prefer
 * less motion.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await browserContext.newPage();

  const failures = [];
  let revealed = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    await page.waitForTimeout(150);
    const motion = await page.evaluate(readMotion);

    if (motion.running > 0) {
      failures.push({
        route,
        message: `${motion.running} animations still run, and a reader who asks for less motion must not see any`,
      });
    }

    for (const element of motion.hidden) {
      failures.push({
        route,
        message: `"${element.text || element.tag}" is left out of sight, and it must show without a scroll`,
      });
    }

    for (const element of motion.revealed) {
      revealed += 1;
      if (element.opacity < 1) {
        failures.push({
          route,
          message: `"${element.text || element.tag}" is held back for a scroll that will never come`,
        });
      }
      if (!element.shown) {
        failures.push({
          route,
          message: `"${element.text || element.tag}" takes no space on the page`,
        });
      }
    }
  }

  await browserContext.close();

  return {
    failures,
    notes: [],
    summary: `${routes.length} routes hold still for a reader who asks for less motion, ${revealed} revealed blocks show at once`,
  };
}

/**
 * THE OPTIONAL SECTIONS AUDIT.
 *
 * A record may leave out the section that states the problem, and a
 * record may not have finished yet. The pages follow the Master Profile
 * in both cases: a record without a problem carries no problem section,
 * and a record without an end date carries no end date.
 */
import { allRecords } from '../expectations.mjs';

export const name = 'optional';

/** Matches a month and a year, or a bare year. */
const DATE = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\b|\b\d{4}-\d{2}\b/gi;

/**
 * Reads the detail route.
 *
 * It answers the heading of the page, the sections it carries, the
 * problem section and the line that names the record and its period.
 *
 * The problem section is found by the mark the page puts on it, so the
 * audit reads the heading the page shows instead of holding a copy of
 * the words.
 */
const readDetail = () => {
  const headings = [...document.querySelectorAll('h2')].map((heading) =>
    (heading.textContent || '').trim(),
  );

  const problem = document.querySelector('[data-section="problem"]');

  const eyebrow = [...document.querySelectorAll('p, div, span')].find((element) =>
    /^[A-Z]-\d{2}\b/.test((element.textContent || '').trim()),
  );

  return {
    h1: (document.querySelector('h1')?.textContent || '').trim(),
    headings,
    problem: problem
      ? {
          heading: (problem.querySelector('h2')?.textContent || '').trim(),
          text: (problem.textContent || '').trim(),
        }
      : null,
    eyebrow: (eyebrow?.textContent || '').trim(),
    source: (document.body.innerText.match(/Master Profile lines? [\d,\s-]+/) || [''])[0].trim(),
  };
};

/**
 * Runs the optional sections audit over every detail route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];
  let problemless = 0;
  let endless = 0;

  for (const record of allRecords) {
    const route = `/projects/${record.slug}`;
    if (!routes.includes(route)) continue;

    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const shown = await page.evaluate(readDetail);

    // The problem section stands when the Master Profile states a problem.
    const hasProblem = record.problem !== null || record.problemParts.length > 0;
    const showsProblem = shown.problem !== null;

    if (!hasProblem) problemless += 1;
    if (!record.end) endless += 1;

    if (hasProblem && !showsProblem) {
      failures.push({
        route,
        message: 'the record states a problem, and the page carries no problem section',
      });
    }
    if (!hasProblem && showsProblem) {
      failures.push({
        route,
        message:
          `the record states no problem, and the page carries a ` +
          `"${shown.problem.heading}" section`,
      });
    }

    // The page shows the period the Master Profile states.
    const period = record.period?.text ?? '';
    if (period && !shown.eyebrow.includes(period)) {
      failures.push({
        route,
        message: `the page does not show the period "${period}" the Master Profile states`,
      });
    }

    // A record without an end date shows no end date.
    if (!record.end) {
      const dates = shown.eyebrow.match(DATE) ?? [];
      if (dates.length > 1) {
        failures.push({
          route,
          message: `the record has no end date, and the page shows "${dates.join(' and ')}"`,
        });
      }
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `${allRecords.length} detail routes follow the Master Profile: ` +
      `${problemless} record carries no problem section because it states no problem, ` +
      `${endless} record carries no end date because it states none`,
  };
}

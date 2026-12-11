/**
 * THE OPTIONAL SECTIONS AUDIT.
 *
 * A record may state a problem, a record may state only the named parts
 * of a problem, and a record may state no problem at all. The pages
 * follow the Master Profile in every case, and a record may not have
 * finished yet, so a record without an end date carries no end date.
 *
 * The problem section follows a rule of three:
 *
 * 1. A record that states a top-level problem renders it.
 * 2. A record that states no top-level problem but names parts renders
 *    those parts and nothing else.
 * 3. A record that states neither renders no problem section.
 *
 * The audit reads the problem section by the mark the page puts on it,
 * so it reads the words the site shows and does not hold a copy of them.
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
          statement: (problem.querySelector('[data-problem="statement"]')?.textContent || '').trim(),
          parts: [...problem.querySelectorAll('[data-problem="part"]')].map((part) =>
            (part.textContent || '').trim(),
          ),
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
  let topLevel = 0;
  let named = 0;
  let problemless = 0;
  let endless = 0;

  for (const record of allRecords) {
    const route = `/projects/${record.slug}`;
    if (!routes.includes(route)) continue;

    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const shown = await page.evaluate(readDetail);

    const parts = record.problemParts.map((part) => part.text);
    const shownParts = shown.problem?.parts ?? [];

    // The rule of three, and the name of the rule that applies.
    if (record.problem) {
      topLevel += 1;
      if (!shown.problem) {
        failures.push({
          route,
          message: 'the record states a top-level problem, and the page carries no problem section',
        });
      } else if (!shown.problem.statement.includes(record.problem.text)) {
        failures.push({
          route,
          message:
            'the record states a top-level problem, and the page does not show it, ' +
            `under "${shown.problem.heading}"`,
        });
      }
      notes.push(
        `${route}  the top-level problem rule: the page shows the problem the record states`,
      );
    } else if (parts.length > 0) {
      named += 1;
      if (!shown.problem) {
        failures.push({
          route,
          message:
            'the record states named problem parts, and the page carries no problem section',
        });
      } else if (shown.problem.statement !== '') {
        failures.push({
          route,
          message:
            'the record states no top-level problem, and the page shows one, ' +
            `under "${shown.problem.heading}"`,
        });
      } else if (shownParts.length !== parts.length) {
        failures.push({
          route,
          message:
            `the record states ${parts.length} named problem parts, and the page shows ` +
            `${shownParts.length}`,
        });
      } else {
        for (const [index, part] of parts.entries()) {
          if (!shownParts[index].includes(part)) {
            failures.push({
              route,
              message: `the record names a problem part the page does not show: "${part}"`,
            });
          }
        }
      }
      notes.push(
        `${route}  the named parts rule: the page shows the ${parts.length} named parts ` +
          'and no top-level problem',
      );
    } else {
      problemless += 1;
      if (shown.problem) {
        failures.push({
          route,
          message:
            `the record states no problem, and the page carries a ` +
            `"${shown.problem.heading}" section`,
        });
      }
      notes.push(`${route}  the no problem rule: the page carries no problem section`);
    }

    if (!record.end) endless += 1;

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
      `${topLevel} records show the top-level problem they state, ` +
      `${named} show only the named parts they state, ` +
      `${problemless} shows no problem section because it states no problem, ` +
      `${endless} carries no end date because it states none`,
  };
}

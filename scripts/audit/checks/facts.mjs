/**
 * THE SOURCED FACTS AUDIT.
 *
 * The CV route shows three blocks beyond the twenty records: the summary,
 * the years by domain and the experience. Every row of a block states a
 * number and the lines of the Master Profile that number came from, and
 * every figure of the summary names the record it belongs to.
 *
 * The homepage shows the metric of every record it names and the metric
 * of every entry of a capability track, and a metric is the figure of one
 * record. So the metric on the page is the metric of the module.
 *
 * The hero shows three figures on the first screen of the site. The
 * years are the typed fact of the headline and the label carries the
 * as-of date of the module, the count of client engagements is the typed
 * fact of the headline, and the third figure is the metric of the record
 * the module names for it. So a stale number cannot sit on the first
 * screen.
 *
 * The audit reads the blocks and the metrics from the rendered routes and
 * holds each row, each figure and each metric to the module, so a fact
 * that drifts from the module fails the build.
 */
import { allRecords, capabilityTracks, cvBlocks, heroFacts, heroRecord } from '../expectations.mjs';
import { sourceRanges } from '../../../src/content/format.ts';

export const name = 'facts';

const readBlocks = () => {
  const blocks = {};
  for (const section of document.querySelectorAll('[data-block]')) {
    blocks[section.dataset.block] = {
      heading: (section.querySelector('h2')?.textContent || '').trim(),
      text: (section.textContent || '').replace(/\s+/g, ' '),
      rows: [...section.querySelectorAll('[data-row]')].map((row) => ({
        label: row.dataset.row,
        value: (row.querySelector('[data-value]')?.textContent || '').trim(),
      })),
      figures: [...section.querySelectorAll('[data-figure]')].map((figure) => ({
        ref: figure.dataset.figure,
        value: (figure.querySelector('[data-value]')?.textContent || '').trim(),
      })),
    };
  }
  return blocks;
};

const readMetrics = () =>
  [...document.querySelectorAll('[data-metric]')].map((element) => ({
    slug: element.dataset.metric,
    value: (element.querySelector('[data-metric-value]')?.textContent || '').trim(),
    label: (element.querySelector('[data-metric-label]')?.textContent || '').trim(),
  }));

/**
 * Reads the three figures of the hero, in the order the page shows them.
 */
const readHeroStats = () =>
  [...document.querySelectorAll('[data-hero-stat]')].map((element) => ({
    value: (element.querySelector('[data-hero-value]')?.textContent || '').trim(),
    label: (element.querySelector('[data-hero-label]')?.textContent || '').trim(),
  }));

/** The words the hero metric of a place carries. */
const HERO_ORDER = ['first', 'second', 'third'];

/**
 * Runs the sourced facts audit.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];

  await page.goto(`${baseUrl}/cv`, { waitUntil: 'load' });
  const shown = await page.evaluate(readBlocks);

  for (const block of cvBlocks) {
    if (!shown[block.id]) {
      failures.push({
        route: '/cv',
        message: `the CV route carries no "${block.heading}" block, and the module states one`,
      });
    }
  }
  for (const id of Object.keys(shown)) {
    if (!cvBlocks.some((block) => block.id === id)) {
      failures.push({
        route: '/cv',
        message: `the CV route carries a block the module does not hold`,
      });
    }
  }

  let rows = 0;
  let figures = 0;

  for (const block of cvBlocks) {
    const shownBlock = shown[block.id];
    if (!shownBlock) continue;

    if (shownBlock.heading !== block.heading) {
      failures.push({
        route: '/cv',
        message: `the CV route shows the block "${shownBlock.heading}" and the module states "${block.heading}"`,
      });
    }
    const range = sourceRanges(block.sources);
    if (!shownBlock.text.includes(range)) {
      failures.push({
        route: '/cv',
        message: `the block "${block.heading}" does not show the source range "${range}"`,
      });
    }

    for (const row of block.rows) {
      rows += 1;
      const shownRow = shownBlock.rows.find((entry) => entry.label === row.label);
      if (!shownRow) {
        failures.push({
          route: '/cv',
          message: `the block "${block.heading}" carries no row "${row.label}"`,
        });
        continue;
      }
      if (shownRow.value !== row.value) {
        failures.push({
          route: '/cv',
          message:
            `the row "${row.label}" shows "${shownRow.value}" and the module ` +
            `states "${row.value}"`,
        });
      }
    }
    for (const shownRow of shownBlock.rows) {
      if (!block.rows.some((row) => row.label === shownRow.label)) {
        failures.push({
          route: '/cv',
          message: `the block "${block.heading}" carries the row "${shownRow.label}", and the module does not`,
        });
      }
    }

    for (const figure of block.figures) {
      figures += 1;
      const shownFigure = shownBlock.figures.find((entry) => entry.ref === figure.ref);
      if (!shownFigure) {
        failures.push({
          route: '/cv',
          message: `the block "${block.heading}" carries no figure for ${figure.ref}`,
        });
        continue;
      }
      if (shownFigure.value !== figure.value) {
        failures.push({
          route: '/cv',
          message:
            `the figure of ${figure.ref} shows "${shownFigure.value}" and the module ` +
            `states "${figure.value}"`,
        });
      }
      const record = allRecords.find((entry) => entry.ref === figure.ref);
      if (!record) {
        failures.push({
          route: '/cv',
          message: `the figure names ${figure.ref}, and no record carries that reference`,
        });
        continue;
      }
      if (record.metric.value !== figure.value) {
        failures.push({
          route: '/cv',
          message:
            `the figure of ${figure.ref} states "${figure.value}" and the record ` +
            `carries "${record.metric.value}"`,
        });
      }
    }
  }

  let metrics = 0;

  await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
  const shownHero = await page.evaluate(readHeroStats);
  const shownMetrics = await page.evaluate(readMetrics);

  // The hero. The order of the three figures is the order of the
  // module's copy: the count of client engagements, the years of
  // engineering and the figure of a record.
  const moduleHero = heroFacts.stats;

  if (shownHero.length !== moduleHero.length) {
    failures.push({
      route: '/',
      message:
        `the hero shows ${shownHero.length} metrics and the module states ` +
        `${moduleHero.length}`,
    });
  }

  for (const [index, shown] of shownHero.entries()) {
    const stated = moduleHero[index];
    if (!stated || !HERO_ORDER[index]) continue;
    if (shown.label !== stated.label) {
      failures.push({
        route: '/',
        message:
          `the ${HERO_ORDER[index]} metric of the hero shows the label "${shown.label}" and ` +
          `the module states "${stated.label}"`,
      });
    }
  }

  const shownEngagements = shownHero[0];
  if (shownEngagements && shownEngagements.value !== String(heroFacts.clientEngagements.value)) {
    failures.push({
      route: '/',
      message:
        `the client engagements metric shows "${shownEngagements.value}" and the ` +
        `module states "${heroFacts.clientEngagements.value}"`,
    });
  }

  const shownYears = shownHero[1];
  if (shownYears) {
    if (shownYears.value !== String(heroFacts.years.value)) {
      failures.push({
        route: '/',
        message:
          `the years metric shows "${shownYears.value}" and the module ` +
          `states "${heroFacts.years.value}"`,
      });
    }
    if (!shownYears.label.includes(heroFacts.asOf.text)) {
      failures.push({
        route: '/',
        message:
          `the years metric shows the label "${shownYears.label}" and it carries no ` +
          `as-of date, and the module states "${heroFacts.asOf.text}"`,
      });
    }
  }

  const statedThird = moduleHero[2];
  const thirdRecord = statedThird ? heroRecord(statedThird.label) : null;
  if (statedThird && !thirdRecord) {
    failures.push({
      route: '/',
      message:
        `the third metric of the hero states the label "${statedThird.label}" and no ` +
        'record of the module carries that metric',
    });
  }
  const shownThird = shownHero[2];
  if (shownThird && thirdRecord && shownThird.value !== thirdRecord.metric.value) {
    failures.push({
      route: '/',
      message:
        `the third metric shows "${shownThird.value}" and the module ` +
        `states "${thirdRecord.metric.value}"`,
    });
  }

  for (const shown of shownMetrics) {
    metrics += 1;
    const record = allRecords.find((entry) => entry.slug === shown.slug);
    if (!record) {
      failures.push({
        route: '/',
        message: `the homepage shows a metric for ${shown.slug}, and no record carries that reference`,
      });
      continue;
    }
    if (shown.value !== record.metric.value) {
      failures.push({
        route: '/',
        message:
          `the metric of ${record.ref} shows "${shown.value}" and the module ` +
          `states "${record.metric.value}"`,
      });
    }
  }

  for (const track of capabilityTracks) {
    for (const entry of track.entries) {
      const shown = shownMetrics.find(
        (metric) => metric.slug === entry.slug && metric.label !== '',
      );
      if (!shown) {
        failures.push({
          route: '/',
          message: `the homepage shows no metric with a label for ${entry.ref}, and the module states one`,
        });
        continue;
      }
      if (shown.value !== entry.metric.value) {
        failures.push({
          route: '/',
          message:
            `the metric of ${entry.ref} shows "${shown.value}" and the module ` +
            `states "${entry.metric.value}"`,
        });
      }
      if (shown.label !== entry.metric.label) {
        failures.push({
          route: '/',
          message:
            `the metric of ${entry.ref} shows the label "${shown.label}" and the module ` +
            `states "${entry.metric.label}"`,
        });
      }
      const record = allRecords.find((entryRecord) => entryRecord.ref === entry.ref);
      if (record && record.metric.value !== entry.metric.value) {
        failures.push({
          route: '/',
          message:
            `the metric of ${entry.ref} states "${entry.metric.value}" and the record ` +
            `carries "${record.metric.value}"`,
        });
      }
    }
  }

  for (const route of routes) {
    if (!route.startsWith('/projects/')) continue;
    const slug = route.replace('/projects/', '');
    const record = allRecords.find((entry) => entry.slug === slug);
    if (!record) continue;

    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const routeMetrics = await page.evaluate(readMetrics);
    const shown = routeMetrics.find((metric) => metric.slug === slug);
    metrics += 1;
    if (!shown) {
      failures.push({
        route,
        message: `the route shows no metric, and the module states one for ${record.ref}`,
      });
      continue;
    }
    if (shown.value !== record.metric.value) {
      failures.push({
        route,
        message:
          `the metric of ${record.ref} shows "${shown.value}" and the module ` +
          `states "${record.metric.value}"`,
      });
    }
    if (shown.label !== record.metric.label) {
      failures.push({
        route,
        message:
          `the metric of ${record.ref} shows the label "${shown.label}" and the module ` +
          `states "${record.metric.label}"`,
      });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `the CV route shows ${cvBlocks.length} blocks, ${rows} rows and ${figures} figures, ` +
      `the site shows ${metrics} metrics and the hero shows ${shownHero.length} metrics, ` +
      `each held to the module and to its source range`,
  };
}

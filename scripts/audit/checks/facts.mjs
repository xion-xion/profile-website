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
 * The audit reads the blocks and the metrics from the rendered routes and
 * holds each row, each figure and each metric to the module, so a fact
 * that drifts from the module fails the build.
 */
import { capabilityTracks, cvBlocks, records } from '../../../src/content/master-profile.ts';
import { sourceRanges } from '../../../src/content/format.ts';

export const name = 'facts';

/** The blocks of the complete record, read from the rendered route. */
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

/** The metrics on a page, read from the rendered route. */
const readMetrics = () =>
  [...document.querySelectorAll('[data-metric]')].map((element) => ({
    slug: element.dataset.metric,
    value: (element.querySelector('[data-metric-value]')?.textContent || '').trim(),
    label: (element.querySelector('[data-metric-label]')?.textContent || '').trim(),
  }));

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

  // Every block of the module is on the route, and every block on the
  // route is a block of the module.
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

    // The heading and the source range of the block.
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

    // Every row of the module is on the route, and it states the value the
    // module states.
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

    // Every figure of the module is on the route, and it states the figure
    // of the record it names.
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
      const record = records.find((entry) => entry.ref === figure.ref);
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

  // The metric of every record the site shows is the metric the module
  // holds.
  let metrics = 0;

  await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
  const shownMetrics = await page.evaluate(readMetrics);

  for (const shown of shownMetrics) {
    metrics += 1;
    const record = records.find((entry) => entry.slug === shown.slug);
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

  // Every entry of a capability track shows the metric of its record, with
  // the label that tells the figure apart.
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
      const record = records.find((entryRecord) => entryRecord.ref === entry.ref);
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

  // Every detail route shows the metric of its own record.
  for (const route of routes) {
    if (!route.startsWith('/projects/')) continue;
    const slug = route.replace('/projects/', '');
    const record = records.find((entry) => entry.slug === slug);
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
      `and the site shows ${metrics} metrics, each held to the module and to its source range`,
  };
}

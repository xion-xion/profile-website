#!/usr/bin/env node
/**
 * THE RENDERED AUDITS.
 *
 * One command. It serves the built output over HTTP, drives Chromium
 * over every route, and asserts what a reader can experience: contrast,
 * landmarks and heading order, keyboard operation, focus visibility,
 * overflow and clipped content at five widths, the ink of the name and the
 * portrait under the header, the record set on each route, the optional
 * sections, reduced motion, the detail routes, the link graph and word
 * breaking.
 *
 * The audits run as the last step of the hosting build, so a failing
 * audit fails the build and a failed build does not deploy.
 *
 * Usage: node scripts/audit.mjs [check]
 *
 * With no argument every check runs. With the name of one check, only
 * that check runs, which is what the failure proofs use.
 *
 * The folder the audits serve is the one the environment variable
 * AUDIT_DIST names, and `dist` when the variable is not set. So a proof
 * run can serve a broken site of its own while a build is running.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './audit/server.mjs';
import { routes } from './audit/expectations.mjs';

import * as accessibility from './audit/checks/accessibility.mjs';
import * as contrast from './audit/checks/contrast.mjs';
import * as findability from './audit/checks/findability.mjs';
import * as headerClearance from './audit/checks/header-clearance.mjs';
import * as keyboard from './audit/checks/keyboard.mjs';
import * as content from './audit/checks/content.mjs';
import * as facts from './audit/checks/facts.mjs';
import * as details from './audit/checks/details.mjs';
import * as links from './audit/checks/links.mjs';
import * as motion from './audit/checks/motion.mjs';
import * as optional from './audit/checks/optional.mjs';
import * as responsive from './audit/checks/responsive.mjs';
import * as seo from './audit/checks/seo.mjs';
import * as wrapping from './audit/checks/wrapping.mjs';

// The browser lives in the project directory, so the audits do not depend
// on the home directory of the user that runs them.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= fileURLToPath(
  new URL('../.playwright-browsers', import.meta.url),
);

const { chromium } = await import('playwright-core');

/** The checks, in the order they run. The run stops at the first failure. */
const CHECKS = [
  contrast,
  accessibility,
  keyboard,
  responsive,
  headerClearance,
  content,
  facts,
  optional,
  motion,
  details,
  links,
  wrapping,
  seo,
  findability,
];

const repo = fileURLToPath(new URL('../', import.meta.url));

// The folder the audits serve. The environment variable wins, so the
// failure proofs can serve a broken site of their own.
const dist = process.env.AUDIT_DIST
  ? path.resolve(repo, process.env.AUDIT_DIST)
  : path.resolve(repo, 'dist');

const asked = process.argv.slice(2);
const wanted = asked.length === 0 ? CHECKS : CHECKS.filter((check) => asked.includes(check.name));
if (wanted.length === 0) {
  console.log(`No check is called ${asked.join(', ')}. The checks are ${CHECKS.map((c) => c.name).join(', ')}.`);
  process.exit(2);
}

async function main() {
  console.log('\n=== Rendered audits ===\n');
  console.log(`Serving ${dist} on a local server.`);
  console.log(`${routes.length} routes: ${routes.slice(0, 3).join(', ')} and ${routes.length - 3} detail routes.\n`);

  const server = await startServer(dist);
  const browser = await chromium.launch();

  let failed = false;

  for (const check of wanted) {
    const started = Date.now();
    const result = await check.run({ browser, baseUrl: server.url, routes });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);

    if (result.failures.length > 0) {
      console.log(`FAIL  ${check.name.padEnd(14)} ${result.failures.length} failures (${seconds}s)`);
      for (const failure of result.failures) {
        console.log(`        ${failure.route}`);
        console.log(`          ${failure.message}`);
      }
      failed = true;
      break;
    }

    console.log(`PASS  ${check.name.padEnd(14)} ${result.summary} (${seconds}s)`);
    for (const note of result.notes ?? []) {
      console.log(`        note  ${note}`);
    }
  }

  await browser.close();
  await server.close();

  if (failed) {
    console.log('\nThe audits failed. The build fails with them.\n');
    process.exit(1);
  }

  console.log('\nThe audits passed.\n');
}

await main();

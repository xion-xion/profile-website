#!/usr/bin/env node
/**
 * THE BROWSER INSTALL.
 *
 * The hosting build image blocks root escalation and ships no browser, so
 * the browser is installed without root. The headless shell of Chromium
 * is used rather than the full browser, because it needs fewer system
 * libraries, and the dependency installer is not used, because it needs
 * root.
 *
 * The browser lands in the project directory, so the install does not
 * depend on the home directory of the build user being writable.
 *
 * Usage: node scripts/install-browser.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

/** The command line tool of Playwright, which downloads the browser. */
const cli = fileURLToPath(new URL('cli.js', pathToFileURL(require.resolve('playwright-core/package.json'))));

/** Where the browser lands. */
const browsers = fileURLToPath(new URL('../.playwright-browsers', import.meta.url));

console.log(`Installing the Chromium headless shell into ${browsers}`);

const child = spawn(process.execPath, [cli, 'install', 'chromium', '--only-shell'], {
  stdio: 'inherit',
  env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: browsers },
});

child.on('exit', (code) => process.exit(code ?? 1));

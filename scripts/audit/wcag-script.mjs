/**
 * THE WCAG MATHS IN THE BROWSER.
 *
 * The browser cannot import a module, so the audit reads the shared maths
 * from scripts/wcag.mjs and runs it in the page. The shared file holds
 * nothing but maths, so the browser and Node work from the same lines.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = readFileSync(fileURLToPath(new URL('../wcag.mjs', import.meta.url)), 'utf8');

/**
 * The maths, as a script the page runs.
 *
 * The script keeps the functions of the shared file and puts them where
 * the page can reach them.
 */
export const wcagScript = `${source.replace(/^export\s+/gm, '')}
globalThis.__auditWcag = { parseColor, composite, luminance, contrastRatio, requiredRatio };`;

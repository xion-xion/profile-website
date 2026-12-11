#!/usr/bin/env node
/**
 * Palette contrast check.
 *
 * Computes WCAG 2.x contrast for every pair the site actually renders,
 * so the Carbon palette is checked before it is written down rather than
 * after.
 *
 * The site has one palette and it lives in src/content/palette.ts. This
 * script reads that constant, so the check cannot drift from the colours
 * the pages use.
 *
 * Usage: node scripts/check-palette.js
 */
import { carbon } from '../src/content/palette.ts';

/**
 * The pairs the pages render, and the threshold each one needs. Body text
 * needs 4.5:1. A filled button only has to read as a shape against the
 * dark card, so that pair needs 3:1.
 */
const PAIRS = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['body', 'bg', 4.5],
  ['body', 'surface', 4.5],
  ['body2', 'bg', 4.5],
  ['body2', 'surface', 4.5],
  ['body3', 'bg', 4.5],
  ['body3', 'surface', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface', 4.5],
  ['textSoft', 'bg', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'surface', 4.5],
  ['accentHi', 'bg', 4.5],
  ['accentHi', 'surface', 4.5],
  ['onAccent', 'accentFill', 4.5],
  ['onAccent', 'accentFillHi', 4.5],
  ['inkText', 'ink', 4.5],
  ['inkMuted', 'ink', 4.5],
  ['inkAccent', 'ink', 4.5],
  ['accentFill', 'ink', 3],
  ['printInk', 'printGround', 4.5],
];

const hex = (value) => {
  const clean = value.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
};

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const l1 = luminance(hex(a));
  const l2 = luminance(hex(b));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};

const vars = {};
for (const [key, value] of Object.entries(carbon.vars)) {
  vars[key.replace(/^--p-/, '')] = value;
}

console.log('\n=== Carbon ===');
let failures = 0;
for (const [fg, bg, threshold] of PAIRS) {
  if (!vars[fg] || !vars[bg]) continue;
  const r = ratio(vars[fg], vars[bg]);
  const ok = r >= threshold;
  if (!ok) failures += 1;
  console.log(
    `  ${ok ? 'PASS' : 'FAIL'}  ${fg.padEnd(11)} on ${bg.padEnd(10)} ${r.toFixed(2).padStart(6)}  (need ${threshold})`,
  );
}

// The border only has to read as a separator, so 1.3 is enough.
const border = ratio(vars.border, vars.bg);
console.log(
  `  info  border      on bg        ${border.toFixed(2).padStart(6)}  (separator, need 1.3)`,
);

console.log(`\nDISTINCT FAILING PAIRS: ${failures}`);
process.exit(failures > 0 ? 1 : 0);

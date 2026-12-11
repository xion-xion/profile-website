#!/usr/bin/env node
/**
 * THE ICON RENDERER.
 *
 * The favicon set and the social card are drawn once, in the palette of
 * the site, and the raster files are rendered from that drawing with the
 * same browser the audits drive. So the PNGs and the SVG cannot drift
 * apart: change the drawing and render again.
 *
 * The rendered files are committed, because the site is static and the
 * build copies them straight through. The renderer is not part of the
 * build.
 *
 * The card states the name, the role and the tagline of the candidate,
 * and it takes all three from the generated content module, so the card
 * can never claim something the site does not state.
 *
 * Usage: node scripts/render-icons.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { contact, site } from '../src/content/master-profile.ts';
import { carbon } from '../src/content/palette.ts';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= fileURLToPath(
  new URL('../.playwright-browsers', import.meta.url),
);

const { chromium } = await import('playwright-core');

const repo = fileURLToPath(new URL('..', import.meta.url));

/** The palette of the site. The drawing takes its colours from here. */
const colour = (name) => carbon.vars[name];

/** The mark of the site, as it is drawn. */
const mark = readFileSync(`${repo}/public/favicon.svg`, 'utf8');

/** The address of the site, as the card shows it. */
const host = new URL(site.url).host;

/**
 * A font of the site, as a data URI.
 *
 * The fonts are the ones the site ships, taken from the packages the
 * site imports, so the card is set in the same type as the pages.
 */
function fontData(file) {
  const bytes = readFileSync(`${repo}/node_modules/${file}`);
  return `data:font/woff2;base64,${bytes.toString('base64')}`;
}

/** The three font faces of the card. */
const FACES = `
@font-face {
  font-family: 'Archivo Variable';
  src: url(${fontData('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')}) format('woff2-variations');
  font-weight: 100 900;
  font-stretch: 62% 125%;
}
@font-face {
  font-family: 'Instrument Sans Variable';
  src: url(${fontData('@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2')}) format('woff2-variations');
  font-weight: 100 900;
}
@font-face {
  font-family: 'Geist Mono Variable';
  src: url(${fontData('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')}) format('woff2-variations');
  font-weight: 100 900;
}
`;

/** The card, as the page that renders it. */
const CARD = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
${FACES}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body {
  background: ${colour('--p-bg')};
  color: ${colour('--p-text')};
  font-family: 'Instrument Sans Variable', sans-serif;
}
.card {
  width: 1200px;
  height: 630px;
  padding: 60px 72px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.top { display: flex; align-items: center; justify-content: space-between; }
.mark { width: 96px; height: 96px; }
.mark svg { width: 100%; height: 100%; display: block; }
.eyebrow {
  font-family: 'Geist Mono Variable', monospace;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: ${colour('--p-accent')};
}
h1 {
  font-family: 'Archivo Variable', sans-serif;
  font-weight: 800;
  font-size: 78px;
  line-height: 0.95;
  letter-spacing: -0.035em;
  max-width: 1000px;
}
.tagline {
  margin-top: 26px;
  font-size: 29px;
  line-height: 1.35;
  color: ${colour('--p-body2')};
  max-width: 880px;
}
.rule { height: 3px; background: ${colour('--p-accent')}; }
.foot {
  margin-top: 16px;
  font-family: 'Geist Mono Variable', monospace;
  font-size: 17px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${colour('--p-muted')};
}
</style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div class="mark">${mark}</div>
      <div class="eyebrow">${site.role}</div>
    </div>
    <div class="middle">
      <h1>${contact.name.text}</h1>
      <p class="tagline">${site.tagline}</p>
    </div>
    <div class="bottom">
      <div class="rule"></div>
      <div class="foot">${host}</div>
    </div>
  </div>
</body>
</html>
`;

/** The mark alone, as the page that renders it. */
function markPage(size) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
* { margin: 0; padding: 0; }
html, body { width: ${size}px; height: ${size}px; overflow: hidden; }
svg { display: block; width: ${size}px; height: ${size}px; }
</style>
</head>
<body>
${mark}
</body>
</html>
`;
}

/**
 * The size of a PNG, read from its header.
 *
 * The first chunk of a PNG is the header, and it holds the width and
 * the height of the image, so a rendered file can be checked against the
 * size it was asked for.
 */
function pngSize(bytes) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let index = 0; index < signature.length; index += 1) {
    if (bytes[index] !== signature[index]) throw new Error('the file is not a PNG');
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/** The files the renderer writes. */
const TARGETS = [
  { file: 'public/favicon-32.png', width: 32, height: 32, page: markPage(32) },
  { file: 'public/apple-touch-icon.png', width: 180, height: 180, page: markPage(180) },
  { file: 'public/og-card.png', width: 1200, height: 630, page: CARD },
];

const browser = await chromium.launch();

for (const target of TARGETS) {
  const context = await browser.newContext({
    viewport: { width: target.width, height: target.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.setContent(target.page, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const bytes = await page.screenshot({ type: 'png' });
  const size = pngSize(bytes);

  if (size.width !== target.width || size.height !== target.height) {
    throw new Error(
      `${target.file} came out ${size.width} by ${size.height}, and it must be ` +
        `${target.width} by ${target.height}`,
    );
  }

  writeFileSync(`${repo}/${target.file}`, bytes);
  console.log(`wrote ${target.file} (${size.width} by ${size.height})`);

  await context.close();
}

await browser.close();

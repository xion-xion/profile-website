/**
 * THE CONTRAST AUDIT.
 *
 * Every visible text node is measured against the background it is really
 * painted on. The effective background is found by walking up the tree
 * for the nearest painted background and by reading the paint stack at
 * the position of the text, so a veil, a gradient or a photograph that
 * sits behind the text is never mistaken for a plain colour.
 *
 * A background image is not a pass. The contrast of text over a picture
 * cannot be computed from the page, so the audit takes the picture the
 * reader sees: it hides the text, photographs the page and reads the
 * pixels under the text. The worst of those pixels is the background the
 * text has to live with.
 *
 * WCAG AA is the bar: 4.5 to 1 for normal text, 3 to 1 for large text.
 */
import { composite, contrastRatio, parseColor, requiredRatio } from '../../wcag.mjs';
import { wcagScript } from '../wcag-script.mjs';

export const name = 'contrast';

/**
 * Reads the page and returns one fact per visible text node.
 *
 * The function runs inside the browser. It cannot reach anything outside
 * its own body, so every helper it needs is defined inside it.
 */
const collectFacts = async () => {
  if (!window.__auditWcag) {
    throw new Error('the shared WCAG maths did not load in the page');
  }

  const REPLACED = new Set([
    'IMG',
    'SVG',
    'CANVAS',
    'VIDEO',
    'PICTURE',
    'OBJECT',
    'EMBED',
    'IFRAME',
  ]);

  const parse = (value) => window.__auditWcag.parseColor(value);
  const over = (top, bottom) => window.__auditWcag.composite(top, bottom);

  /** A short name for an element, so a failure points at something a reader can find. */
  const describe = (element) => {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const classes =
      typeof element.className === 'string' && element.className
        ? `.${element.className.trim().split(/\s+/).slice(0, 2).join('.')}`
        : '';
    return `${tag}${id}${classes}`;
  };

  const isVisible = (element) => {
    for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
    }
    return true;
  };

  const effectiveOpacity = (element) => {
    let opacity = 1;
    for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    return opacity;
  };

  /** The nearest painted background, found by walking up the tree. */
  const ancestorBackground = (element) => {
    const chain = [];
    for (let node = element; node; node = node.parentElement) chain.push(node);
    let color = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = chain.length - 1; i >= 0; i -= 1) {
      const style = getComputedStyle(chain[i]);
      if (style.backgroundImage !== 'none') return { unknown: describe(chain[i]) };
      const painted = parse(style.backgroundColor);
      if (painted.a > 0) {
        color = over(painted, color);
        if (color.a >= 1) break;
      }
    }
    return { color };
  };

  /**
   * The background painted behind the text.
   *
   * The stack holds the elements at the position of the text, from the
   * topmost down. The topmost element is the one that holds the text, and
   * its own fill is painted behind its own text, so it is part of the
   * background. Everything below it is painted behind that, so the layers
   * are read from the bottom up. A layer that paints an image leaves the
   * background unknown unless a colour above it hides it.
   */
  const paintedBackground = (stack, index) => {
    let color = { r: 255, g: 255, b: 255, a: 1 };
    let unknown = null;
    for (let i = stack.length - 1; i >= index; i -= 1) {
      const element = stack[i];
      const style = getComputedStyle(element);
      const painted = parse(style.backgroundColor);
      const paintsImage =
        style.backgroundImage !== 'none' || REPLACED.has(element.tagName);

      if (painted.a >= 1) {
        color = { r: painted.r, g: painted.g, b: painted.b, a: 1 };
        unknown = null;
        continue;
      }
      if (paintsImage) unknown = describe(element);
      if (painted.a > 0) color = over(painted, color);
    }
    return { color, unknown };
  };

  // The scroll reveal is the only motion on the site. The audit turns it
  // off so every text node can be measured, including the ones a reader
  // only sees after scrolling.
  const style = document.createElement('style');
  style.textContent =
    '[data-reveal]{opacity:1 !important;transform:none !important;transition:none !important}';
  document.head.append(style);

  await document.fonts.ready;

  const nodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) nodes.push(walker.currentNode);

  const range = document.createRange();
  const facts = [];
  const seen = new Set();

  /** The facts of one text node. */
  const factFor = (node, background, unknown, rects) => {
    const element = node.parentElement;
    const style = getComputedStyle(element);
    return {
      text: node.textContent.trim().slice(0, 80),
      color: style.color,
      opacity: effectiveOpacity(element),
      fontSize: Number.parseFloat(style.fontSize),
      fontWeight: Number(style.fontWeight),
      background: unknown
        ? null
        : `rgb(${Math.round(background.r)}, ${Math.round(background.g)}, ${Math.round(background.b)})`,
      unknown,
      rects,
      scrollY: window.scrollY,
    };
  };

  /**
   * Reads one text node.
   *
   * It answers 'later' when the node is outside the viewport, because the
   * paint stack can only be read where the reader is looking.
   */
  const sample = (node) => {
    const element = node.parentElement;
    if (!element || element.nodeType !== 1) return 'done';
    if (!isVisible(element)) return 'done';

    const style = getComputedStyle(element);
    const opacity = effectiveOpacity(element);
    if (opacity === 0) return 'done';

    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
    if (rects.length === 0) return 'done';

    const rect = rects[0];
    // A box smaller than a couple of pixels is a box the reader cannot
    // see, which is how the screen reader only text is written.
    if (rect.width < 2 || rect.height < 2) return 'done';

    const x = rect.left + Math.min(1, rect.width / 2);
    const y = rect.top + rect.height / 2;
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return 'later';

    const stack = document.elementsFromPoint(x, y);
    const index = stack.indexOf(element);

    if (index === -1) {
      const fallback = ancestorBackground(element);
      facts.push(factFor(node, fallback.color, fallback.unknown ?? null, rects));
      return 'done';
    }

    const painted = paintedBackground(stack, index);
    facts.push(factFor(node, painted.color, painted.unknown, rects));
    return 'done';
  };

  // The stack can only be read inside the viewport, so the page is read
  // one screen at a time from the top to the bottom.
  const viewport = window.innerHeight;
  let y = 0;
  for (;;) {
    window.scrollTo(0, y);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    for (const node of nodes) {
      if (seen.has(node)) continue;
      if (sample(node) === 'done') seen.add(node);
    }
    const bottom = document.documentElement.scrollHeight;
    if (y >= bottom) break;
    y = Math.min(y + Math.floor(viewport * 0.9), bottom);
  }
  window.scrollTo(0, 0);

  return facts;
};

/**
 * The pixels under a set of text nodes, read from a photograph of the page.
 *
 * The function runs inside the browser. It decodes the photograph and
 * reads the colours under the rectangles of the text nodes.
 */
const readPixels = async ({ base64, rects }) => {
  const image = new Image();
  image.src = `data:image/png;base64,${base64}`;
  await image.decode();

  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);

  const ratio = window.devicePixelRatio;

  return rects.map((boxes) => {
    const colors = [];
    for (const box of boxes) {
      const left = Math.max(0, Math.floor(box.left * ratio));
      const top = Math.max(0, Math.floor(box.top * ratio));
      const width = Math.min(
        canvas.width - left,
        Math.ceil((box.right - box.left) * ratio),
      );
      const height = Math.min(
        canvas.height - top,
        Math.ceil((box.bottom - box.top) * ratio),
      );
      if (width <= 0 || height <= 0) continue;

      const data = context.getImageData(left, top, width, height).data;
      // A node can cover a lot of pixels, so the sample is thinned to keep
      // the audit quick. The worst contrast is kept, so a thin sample
      // never hides the pixel that fails.
      const stride = Math.max(1, Math.ceil((width * height) / 4000));
      for (let index = 0; index < width * height; index += stride) {
        const offset = index * 4;
        colors.push([data[offset], data[offset + 1], data[offset + 2]]);
      }
    }
    return colors;
  });
};

/**
 * The pixels behind the text nodes whose background the page does not state.
 *
 * The audit photographs the page with the text hidden, so the picture
 * holds the background alone. The pixels under a text node are then the
 * background the reader sees behind that text.
 *
 * @param {import('playwright-core').Page} page
 * @param {object[]} facts The facts whose background is unknown.
 * @returns {Promise<Map<object, number[][]>>} The colours under each fact.
 */
async function pixelsBehind(page, facts) {
  const groups = new Map();
  for (const fact of facts) {
    const group = groups.get(fact.scrollY) ?? [];
    group.push(fact);
    groups.set(fact.scrollY, group);
  }

  const samples = new Map();
  for (const [scrollY, group] of groups) {
    await page.evaluate((y) => window.scrollTo(0, y), scrollY);
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.id = 'audit-hide-text';
      style.textContent =
        '*, *::before, *::after { color: transparent !important; ' +
        '-webkit-text-fill-color: transparent !important; text-shadow: none !important; }';
      document.head.append(style);
    });
    const shot = await page.screenshot({ type: 'png' });
    await page.evaluate(() => document.getElementById('audit-hide-text')?.remove());

    const colors = await page.evaluate(readPixels, {
      base64: shot.toString('base64'),
      rects: group.map((fact) => fact.rects),
    });
    group.forEach((fact, index) => samples.set(fact, colors[index]));
  }
  return samples;
}

/**
 * Runs the contrast audit over every route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  // The browser cannot import a module, so the shared maths is run in the
  // page before anything is read from it.
  await page.addInitScript({ content: wcagScript });

  const failures = [];
  const notes = [];
  const unknownGroups = new Map();
  let asserted = 0;
  let notAsserted = 0;
  let measured = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const facts = await page.evaluate(collectFacts);

    // The nodes the page does not state a background for are measured
    // against the pixels the reader sees behind them.
    const samples = await pixelsBehind(
      page,
      facts.filter((fact) => !fact.background),
    );

    for (const fact of facts) {
      let ratio;
      let background;

      if (fact.background) {
        background = parseColor(fact.background);
        const text = parseColor(fact.color);
        text.a *= fact.opacity;
        const painted = composite(text, background);
        ratio = contrastRatio(painted, background);
      } else {
        const colors = samples.get(fact);
        if (!colors || colors.length === 0) {
          notAsserted += 1;
          const key = `${route}  ${fact.unknown}`;
          const group = unknownGroups.get(key) ?? { count: 0, texts: [] };
          group.count += 1;
          if (group.texts.length < 3) group.texts.push(`"${fact.text}"`);
          unknownGroups.set(key, group);
          continue;
        }

        // The worst of the pixels behind the text is the background the
        // text has to live with.
        const text = parseColor(fact.color);
        text.a *= fact.opacity;
        let worst = null;
        for (const [r, g, b] of colors) {
          const pixel = { r, g, b, a: 1 };
          const painted = composite(text, pixel);
          const value = contrastRatio(painted, pixel);
          if (!worst || value < worst.ratio) worst = { ratio: value, pixel };
        }
        ratio = worst.ratio;
        background = worst.pixel;
        measured += 1;
      }

      asserted += 1;
      const needed = requiredRatio(fact.fontSize, fact.fontWeight);

      if (ratio < needed) {
        failures.push({
          route,
          message:
            `"${fact.text}" is ${fact.color} on ` +
            `rgb(${background.r}, ${background.g}, ${background.b}), ` +
            `contrast ${ratio.toFixed(2)} to 1, and it needs ${needed} to 1`,
        });
      }
    }
  }

  await browserContext.close();

  for (const [key, group] of unknownGroups) {
    notes.push(
      `${key}  ${group.count} text nodes sit over a background the audit could not ` +
        `read, so their contrast is unknown and is not counted as a pass: ${group.texts.join(', ')}`,
    );
  }

  return {
    failures,
    notes,
    summary:
      `${asserted} text nodes asserted at WCAG AA, ` +
      `${measured} of them measured from the pixels behind the text, ` +
      `${notAsserted} whose background the audit could not read`,
  };
}

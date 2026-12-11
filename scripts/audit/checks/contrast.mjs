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
 * cannot be computed from the page, so the audit reports it as not
 * asserted and names the element that carries it.
 *
 * WCAG AA is the bar: 4.5 to 1 for normal text, 3 to 1 for large text.
 */
import { composite, contrastRatio, parseColor, requiredRatio } from '../contrast.mjs';

export const name = 'contrast';

/**
 * Reads the page and returns one fact per visible text node.
 *
 * The function runs inside the browser. It cannot reach anything outside
 * its own body, so every helper it needs is defined inside it.
 */
const collectFacts = async () => {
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

  const parse = (value) => {
    const text = value.trim();
    if (text.startsWith('rgb')) {
      const parts = text
        .replace(/^rgba?\(/, '')
        .replace(')', '')
        .split(/[\s,/]+/)
        .filter(Boolean)
        .map(Number);
      const [r, g, b, a] = parts;
      return { r, g, b, a: a === undefined ? 1 : a };
    }
    if (text.startsWith('color(')) {
      const parts = text
        .replace(/^color\(\s*srgb\s*/, '')
        .replace(')', '')
        .split(/[\s,/]+/)
        .filter(Boolean)
        .map(Number);
      const [r, g, b, a] = parts;
      return { r: r * 255, g: g * 255, b: b * 255, a: a === undefined ? 1 : a };
    }
    return { r: 0, g: 0, b: 0, a: 1 };
  };

  const over = (top, bottom) => {
    const alpha = top.a + bottom.a * (1 - top.a);
    if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
    return {
      r: (top.r * top.a + bottom.r * bottom.a * (1 - top.a)) / alpha,
      g: (top.g * top.a + bottom.g * bottom.a * (1 - top.a)) / alpha,
      b: (top.b * top.a + bottom.b * bottom.a * (1 - top.a)) / alpha,
      a: alpha,
    };
  };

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
   * topmost down. Everything below the text is painted behind it, so the
   * layers are read from the bottom up. A layer that paints an image
   * leaves the background unknown unless a colour above it hides it.
   */
  const paintedBackground = (stack, index) => {
    let color = { r: 255, g: 255, b: 255, a: 1 };
    let unknown = null;
    for (let i = stack.length - 1; i > index; i -= 1) {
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
  const factFor = (node, background, unknown) => {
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
      facts.push(factFor(node, fallback.color, fallback.unknown ?? null));
      return 'done';
    }

    const painted = paintedBackground(stack, index);
    facts.push(factFor(node, painted.color, painted.unknown));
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
 * Runs the contrast audit over every route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];
  const unknownGroups = new Map();
  let asserted = 0;
  let notAsserted = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    const facts = await page.evaluate(collectFacts);

    for (const fact of facts) {
      if (!fact.background) {
        notAsserted += 1;
        const key = `${route}  ${fact.unknown}`;
        const group = unknownGroups.get(key) ?? { count: 0, texts: [] };
        group.count += 1;
        if (group.texts.length < 3) group.texts.push(`"${fact.text}"`);
        unknownGroups.set(key, group);
        continue;
      }

      asserted += 1;
      const background = parseColor(fact.background);
      const text = parseColor(fact.color);
      text.a *= fact.opacity;
      const painted = composite(text, background);
      const ratio = contrastRatio(painted, background);
      const needed = requiredRatio(fact.fontSize, fact.fontWeight);

      if (ratio < needed) {
        failures.push({
          route,
          message:
            `"${fact.text}" is ${fact.color} on ${fact.background}, ` +
            `contrast ${ratio.toFixed(2)} to 1, and it needs ${needed} to 1`,
        });
      }
    }
  }

  await browserContext.close();

  for (const [key, group] of unknownGroups) {
    notes.push(
      `${key}  ${group.count} text nodes sit over a background image, ` +
        `so their contrast is unknown and is not counted as a pass: ${group.texts.join(', ')}`,
    );
  }

  return {
    failures,
    notes,
    summary:
      `${asserted} text nodes asserted at WCAG AA, ` +
      `${notAsserted} over a background image, contrast unknown and not counted as a pass`,
  };
}

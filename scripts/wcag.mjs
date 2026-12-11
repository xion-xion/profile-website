/**
 * THE WCAG MATHS.
 *
 * WCAG 2.x contrast, computed the way the specification defines it. The
 * palette check, the contrast audit and the browser all read this file,
 * so the site has one set of numbers and one set of maths.
 *
 * The file holds nothing but the maths, because the browser cannot
 * import a module. The audit reads this file and runs it in the page, so
 * the browser and Node work from the same lines.
 */

/**
 * Reads a colour.
 *
 * @param {string} value a colour in `#rgb`, `#rrggbb`, `rgb()`, `rgba()`
 *   or `color(srgb …)` form.
 * @returns {{ r: number, g: number, b: number, a: number }} the colour and its alpha.
 */
export function parseColor(value) {
  const text = value.trim();

  if (text.startsWith('#')) {
    const clean = text.slice(1);
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((channel) => channel + channel)
            .join('')
        : clean;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
      a: 1,
    };
  }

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

  // A colour the browser could not describe is treated as fully opaque
  // black, which is the worst case for a light background.
  return { r: 0, g: 0, b: 0, a: 1 };
}

/**
 * Paints one colour over another.
 *
 * @param {{r:number,g:number,b:number,a:number}} over the colour on top.
 * @param {{r:number,g:number,b:number,a:number}} under the colour below.
 * @returns {{r:number,g:number,b:number,a:number}} the painted result.
 */
export function composite(over, under) {
  const alpha = over.a + under.a * (1 - over.a);
  if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (over.r * over.a + under.r * under.a * (1 - over.a)) / alpha,
    g: (over.g * over.a + under.g * under.a * (1 - over.a)) / alpha,
    b: (over.b * over.a + under.b * under.a * (1 - over.a)) / alpha,
    a: alpha,
  };
}

/**
 * The relative luminance of a colour, from the WCAG definition.
 *
 * @param {{r:number,g:number,b:number}} color the colour.
 * @returns {number} the luminance, from 0 to 1.
 */
export function luminance(color) {
  const channel = (value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return (
    0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b)
  );
}

/**
 * The contrast ratio of two colours, from 1 to 21.
 *
 * @param {{r:number,g:number,b:number}} first one colour.
 * @param {{r:number,g:number,b:number}} second the other colour.
 * @returns {number} the ratio.
 */
export function contrastRatio(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  const [high, low] = a > b ? [a, b] : [b, a];
  return (high + 0.05) / (low + 0.05);
}

/**
 * The ratio a piece of text needs to clear WCAG AA.
 *
 * Normal text needs 4.5 to 1. Large text, which is 24 pixels or bigger,
 * or 18.66 pixels and bold, needs 3 to 1.
 *
 * @param {number} fontSize the font size in pixels.
 * @param {number} fontWeight the font weight.
 * @returns {number} the ratio the text needs.
 */
export function requiredRatio(fontSize, fontWeight) {
  const bold = Number(fontWeight) >= 700;
  const large = fontSize >= 24 || (bold && fontSize >= 18.66);
  return large ? 3 : 4.5;
}

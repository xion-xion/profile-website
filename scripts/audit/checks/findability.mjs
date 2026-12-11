/**
 * THE FINDABILITY AUDIT.
 *
 * The files a crawler reads: the robots file, the sitemap and the
 * favicon set.
 *
 * The robots file allows indexing and names the sitemap with its
 * absolute address. The sitemap that address points at answers, and
 * every route the site publishes is in it: the landing, the CV route
 * and the twenty detail routes.
 *
 * The favicon set answers too, and the raster files are the size the
 * head of the site states. The mark is drawn in the palette of the
 * site, so a colour outside the palette fails the check.
 */
import { carbon } from '../../../src/content/palette.ts';
import { favicons, routes as publishedRoutes, siteUrl } from '../expectations.mjs';
import { readImage } from '../image.mjs';

export const name = 'findability';

/** The path of an address in the sitemap, without the trailing slash. */
function pathOf(loc) {
  const path = new URL(loc).pathname.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

/** The addresses of a sitemap, read out of the XML. */
function locations(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);
}

/** The colours of the palette, as the mark has to stay inside them. */
const paletteColours = new Set(
  Object.values(carbon.vars)
    .filter((value) => value.startsWith('#'))
    .map((value) => value.toLowerCase()),
);

/**
 * Runs the findability audit.
 *
 * @param {{ baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ baseUrl }) {
  const failures = [];
  const notes = [];

  // The robots file.
  const robots = await fetch(`${baseUrl}/robots.txt`);

  if (robots.status !== 200) {
    failures.push({
      route: '/',
      message: `the robots file answers ${robots.status}`,
    });
  } else {
    const text = await robots.text();
    const lines = text.split('\n').map((line) => line.trim());

    if (!lines.includes('User-agent: *')) {
      failures.push({
        route: '/',
        message: 'the robots file names no crawler',
      });
    }
    if (!lines.includes('Allow: /')) {
      failures.push({
        route: '/',
        message: 'the robots file allows nothing',
      });
    }
    if (lines.includes('Disallow: /')) {
      failures.push({
        route: '/',
        message: 'the robots file disallows the whole site, and the site is meant to be found',
      });
    }

    const named = lines.filter((line) => line.startsWith('Sitemap:'));

    if (named.length !== 1) {
      failures.push({
        route: '/',
        message: `the robots file names ${named.length} sitemaps, and it must name one`,
      });
    } else {
      const address = named[0].replace('Sitemap:', '').trim();

      if (!address.startsWith('https://')) {
        failures.push({
          route: '/',
          message: `the robots file names the sitemap "${address}", and it must name it with an absolute address`,
        });
      }
      if (!address.startsWith(siteUrl)) {
        failures.push({
          route: '/',
          message: `the robots file names the sitemap "${address}", and the site is published at "${siteUrl}"`,
        });
      }

      // The sitemap is read from the build, not from the live site, so
      // the check proves what the build ships.
      const path = new URL(address).pathname;
      const sitemap = await fetch(`${baseUrl}${path}`);
      if (sitemap.status !== 200) {
        failures.push({
          route: '/',
          message: `the sitemap the robots file names answers ${sitemap.status}`,
        });
      } else {
        const xml = await sitemap.text();
        const addresses = locations(xml);

        // A sitemap index names the sitemaps, and each of them names the
        // routes.
        const children = addresses.filter((entry) => entry.endsWith('.xml'));
        let collected = [];

        if (children.length > 0) {
          for (const child of children) {
            const response = await fetch(`${baseUrl}${new URL(child).pathname}`);
            if (response.status !== 200) {
              failures.push({
                route: '/',
                message: `the sitemap ${child} answers ${response.status}`,
              });
              continue;
            }
            collected = collected.concat(locations(await response.text()));
          }
        } else {
          collected = addresses;
        }

        for (const loc of collected) {
          if (!loc.startsWith(siteUrl)) {
            failures.push({
              route: '/',
              message: `the sitemap names "${loc}", and every route of the site lives at "${siteUrl}"`,
            });
          }
        }

        const listed = collected.map(pathOf).sort();
        const published = [...publishedRoutes].sort();

        if (JSON.stringify(listed) !== JSON.stringify(published)) {
          const missing = published.filter((path) => !listed.includes(path));
          const extra = listed.filter((path) => !published.includes(path));
          failures.push({
            route: '/',
            message:
              `the sitemap lists ${listed.length} routes and the site publishes ${published.length}: ` +
              `missing ${missing.join(', ') || 'nothing'}, extra ${extra.join(', ') || 'nothing'}`,
          });
        }
      }
    }
  }

  // The favicon set.
  for (const favicon of favicons) {
    const response = await fetch(`${baseUrl}${favicon.href}`);

    if (response.status !== 200) {
      failures.push({
        route: '/',
        message: `the favicon at ${favicon.href} answers ${response.status}`,
      });
      continue;
    }

    if (favicon.href.endsWith('.svg')) {
      const svg = await response.text();
      if (!svg.includes('<svg')) {
        failures.push({
          route: '/',
          message: `the file at ${favicon.href} is not an SVG`,
        });
      }
      for (const colour of new Set(svg.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [])) {
        if (!paletteColours.has(colour.toLowerCase())) {
          failures.push({
            route: '/',
            message: `the mark uses "${colour}", and that colour is not in the palette of the site`,
          });
        }
      }
      continue;
    }

    const image = await readImage(`${baseUrl}${favicon.href}`);
    if (image.type !== 'image/png') {
      failures.push({
        route: '/',
        message: `the favicon at ${favicon.href} is served as "${image.type}" and it must be served as a PNG`,
      });
    }
    if (!image.size) {
      failures.push({
        route: '/',
        message: `the favicon at ${favicon.href} is not a PNG`,
      });
    } else if (image.size.width !== favicon.width || image.size.height !== favicon.height) {
      failures.push({
        route: '/',
        message:
          `the favicon at ${favicon.href} is ${image.size.width} by ${image.size.height} and it must be ` +
          `${favicon.width} by ${favicon.height}`,
      });
    }
  }

  return {
    failures,
    notes,
    summary:
      `the robots file allows indexing and names the sitemap, the sitemap lists ${publishedRoutes.length} routes, ` +
      `and the favicon set answers at ${favicons.map((favicon) => favicon.href).join(', ')}`,
  };
}

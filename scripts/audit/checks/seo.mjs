/**
 * THE SOCIAL METADATA AUDIT.
 *
 * Every page carries its own Open Graph card, its own Twitter card, the
 * favicon set and one block of structured data.
 *
 * The card of a page carries the title, the description and the address
 * of that page, so a card never points at another page and never states
 * another page's description. The facts a card states come from the
 * generated module: the record of a detail route, the name of the
 * candidate on the CV route and the figures of the site on the landing.
 *
 * The image of the card is the one image the site shares. It is an
 * absolute address, and it answers over HTTP at the size the card
 * states.
 *
 * The structured data describes the candidate, so it is the same block
 * on every page, and it is held to the generated module field by field:
 * the name, the job title, the address, the email, the telephone, the
 * LinkedIn address and the skills. The block carries nothing else, so a
 * description, an employer or an old school cannot slip into it.
 */
import {
  contact,
  copy,
  headline,
  jobTitle,
  records,
  site,
  skillGroups,
} from '../../../src/content/master-profile.ts';
import { cardImage, favicons, personKeys, siteUrl } from '../expectations.mjs';
import { readImage } from '../image.mjs';

export const name = 'seo';

/** The head of a page, read once. */
const readHead = () => {
  const content = (selector) =>
    document.querySelector(selector)?.getAttribute('content') ?? '';

  return {
    title: document.title,
    description: content('meta[name="description"]'),
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
    og: {
      type: content('meta[property="og:type"]'),
      siteName: content('meta[property="og:site_name"]'),
      title: content('meta[property="og:title"]'),
      description: content('meta[property="og:description"]'),
      url: content('meta[property="og:url"]'),
      image: content('meta[property="og:image"]'),
      imageWidth: content('meta[property="og:image:width"]'),
      imageHeight: content('meta[property="og:image:height"]'),
      imageAlt: content('meta[property="og:image:alt"]'),
    },
    twitter: {
      card: content('meta[name="twitter:card"]'),
      title: content('meta[name="twitter:title"]'),
      description: content('meta[name="twitter:description"]'),
      image: content('meta[name="twitter:image"]'),
      imageAlt: content('meta[name="twitter:image:alt"]'),
    },
    favicons: [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map(
      (link) => ({
        rel: link.getAttribute('rel') ?? '',
        type: link.getAttribute('type') ?? '',
        sizes: link.getAttribute('sizes') ?? '',
        href: link.getAttribute('href') ?? '',
      }),
    ),
    blocks: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
      (script) => script.textContent ?? '',
    ),
  };
};

/**
 * What the card of a route must state.
 *
 * The landing names the site, the CV route names the candidate and a
 * detail route names its own record. Every word comes from the
 * generated module.
 *
 * @param {string} route the route.
 * @returns {{ title: string[], description: string[] } | null} the words the card must carry.
 */
function cardWords(route) {
  if (route === '/') {
    return {
      title: [site.shortName],
      description: [`${headline.clientEngagements.value} client engagements`],
    };
  }

  if (route === '/cv') {
    const label = copy.nav.find((item) => item.href === '/cv');
    return {
      title: [label?.label ?? 'CV'],
      description: [contact.name.text],
    };
  }

  const slug = route.replace('/projects/', '');
  const record = records.find((entry) => entry.slug === slug);
  if (!record) return null;

  return {
    title: [record.displayTitle.text],
    description: [record.summary.text],
  };
}

/** The skills the module holds, one list. */
const moduleSkills = skillGroups.flatMap((group) => group.items.map((item) => item.text));

/** The same list, sorted, so two lists can be compared. */
const sorted = (list) => [...list].sort();

/**
 * Runs the social metadata audit over every route.
 *
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, routes: string[] }} context
 * @returns {Promise<{ failures: object[], notes: string[], summary: string }>}
 */
export async function run({ browser, baseUrl, routes }) {
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();

  const failures = [];
  const notes = [];

  // The image of the card answers over HTTP, and it is the size the card
  // states. It is read once, because every page carries the same one.
  const card = await readImage(`${baseUrl}${cardImage.path}`);
  if (card.status !== 200) {
    failures.push({
      route: '/',
      message: `the image of the card answers ${card.status} at ${cardImage.path}`,
    });
  } else if (card.type !== 'image/png') {
    failures.push({
      route: '/',
      message: `the image of the card is served as "${card.type}" and it must be served as a PNG`,
    });
  } else if (!card.size || card.size.width !== cardImage.width || card.size.height !== cardImage.height) {
    failures.push({
      route: '/',
      message:
        `the image of the card is ${card.size ? `${card.size.width} by ${card.size.height}` : 'not a PNG'} ` +
        `and it must be ${cardImage.width} by ${cardImage.height}`,
    });
  }

  let pages = 0;

  for (const route of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
    pages += 1;

    const head = await page.evaluate(readHead);

    // The Open Graph card.
    if (head.og.title === '' || head.og.description === '') {
      failures.push({
        route,
        message: 'the page carries no Open Graph title or no Open Graph description',
      });
    }
    if (head.og.title !== head.title) {
      failures.push({
        route,
        message: `the Open Graph title is "${head.og.title}" and the title of the page is "${head.title}"`,
      });
    }
    if (head.og.description !== head.description) {
      failures.push({
        route,
        message:
          `the Open Graph description is "${head.og.description}" and the description of ` +
          `the page is "${head.description}"`,
      });
    }
    if (head.og.url !== head.canonical) {
      failures.push({
        route,
        message: `the Open Graph address is "${head.og.url}" and the canonical address is "${head.canonical}"`,
      });
    }
    if (!head.og.url.startsWith('https://')) {
      failures.push({
        route,
        message: `the Open Graph address "${head.og.url}" is not an absolute address`,
      });
    }
    if (head.og.image !== `${siteUrl}${cardImage.path}`) {
      failures.push({
        route,
        message: `the Open Graph image is "${head.og.image}" and it must be the shared image of the site`,
      });
    }
    if (head.og.imageWidth !== String(cardImage.width) || head.og.imageHeight !== String(cardImage.height)) {
      failures.push({
        route,
        message:
          `the Open Graph image states ${head.og.imageWidth} by ${head.og.imageHeight} and it must state ` +
          `${cardImage.width} by ${cardImage.height}`,
      });
    }
    if (head.og.imageAlt === '' || head.og.imageAlt !== head.twitter.imageAlt) {
      failures.push({
        route,
        message: 'the image of the card carries no text for a reader who cannot see it',
      });
    }
    if (head.og.siteName !== site.shortName) {
      failures.push({
        route,
        message: `the Open Graph site name is "${head.og.siteName}" and the site states "${site.shortName}"`,
      });
    }

    // The Twitter card, which mirrors the Open Graph card.
    if (head.twitter.card !== 'summary_large_image') {
      failures.push({
        route,
        message: `the Twitter card is "${head.twitter.card}" and it must be "summary_large_image"`,
      });
    }
    if (head.twitter.title !== head.og.title) {
      failures.push({
        route,
        message: `the Twitter title is "${head.twitter.title}" and the Open Graph title is "${head.og.title}"`,
      });
    }
    if (head.twitter.description !== head.og.description) {
      failures.push({
        route,
        message:
          `the Twitter description is "${head.twitter.description}" and the Open Graph description ` +
          `is "${head.og.description}"`,
      });
    }
    if (head.twitter.image !== head.og.image) {
      failures.push({
        route,
        message: `the Twitter image is "${head.twitter.image}" and the Open Graph image is "${head.og.image}"`,
      });
    }

    // The card of a route names what that route is about.
    const words = cardWords(route);
    if (words) {
      for (const word of words.title) {
        if (!head.og.title.includes(word)) {
          failures.push({
            route,
            message: `the card of the route does not name "${word}"`,
          });
        }
      }
      for (const word of words.description) {
        if (!head.og.description.includes(word)) {
          failures.push({
            route,
            message: `the card of the route does not state "${word}"`,
          });
        }
      }
    }

    // The favicon set.
    for (const favicon of favicons) {
      const link = head.favicons.find(
        (entry) =>
          entry.rel === favicon.rel &&
          entry.href === favicon.href &&
          entry.type === (favicon.type ?? '') &&
          entry.sizes === (favicon.sizes ?? ''),
      );
      if (!link) {
        failures.push({
          route,
          message: `the page links no favicon of ${favicon.rel} at ${favicon.href}`,
        });
      }
    }

    // The structured data.
    if (head.blocks.length !== 1) {
      failures.push({
        route,
        message: `the page carries ${head.blocks.length} blocks of structured data, and it must carry exactly one`,
      });
      continue;
    }

    let block;
    try {
      block = JSON.parse(head.blocks[0]);
    } catch {
      failures.push({ route, message: 'the block of structured data is not JSON' });
      continue;
    }

    if (block['@context'] !== 'https://schema.org') {
      failures.push({
        route,
        message: `the structured data states the context "${block['@context']}" and it must state "https://schema.org"`,
      });
    }
    if (block['@type'] !== 'Person') {
      failures.push({
        route,
        message: `the structured data is of the type "${block['@type']}" and it must be of the type "Person"`,
      });
    }

    // The block carries the fields the module holds, and nothing else.
    const keys = Object.keys(block).sort();
    if (JSON.stringify(keys) !== JSON.stringify([...personKeys].sort())) {
      failures.push({
        route,
        message: `the structured data carries the fields ${keys.join(', ')} and it must carry ${[...personKeys].sort().join(', ')}`,
      });
    }

    if (block.name !== contact.name.text) {
      failures.push({
        route,
        message: `the structured data names "${block.name}" and the module states "${contact.name.text}"`,
      });
    }
    if (block.jobTitle !== jobTitle.text) {
      failures.push({
        route,
        message: `the structured data states the job title "${block.jobTitle}" and the module states "${jobTitle.text}"`,
      });
    }
    if (block.email !== `mailto:${contact.email.text}`) {
      failures.push({
        route,
        message: `the structured data states the email "${block.email}" and the module states "${contact.email.text}"`,
      });
    }
    if (block.telephone !== contact.phone.text) {
      failures.push({
        route,
        message: `the structured data states the telephone "${block.telephone}" and the module states "${contact.phone.text}"`,
      });
    }
    if (!Array.isArray(block.sameAs) || block.sameAs.length !== 1 || block.sameAs[0] !== contact.linkedin.text) {
      failures.push({
        route,
        message: `the structured data states the addresses ${JSON.stringify(block.sameAs)} and the module states "${contact.linkedin.text}"`,
      });
    }
    if (block.address?.['@type'] !== 'PostalAddress' || block.address?.addressLocality !== site.location) {
      failures.push({
        route,
        message:
          `the structured data states the address ${JSON.stringify(block.address)} and the module states ` +
          `the location "${site.location}"`,
      });
    }
    if (block.url !== site.url) {
      failures.push({
        route,
        message: `the structured data states the address "${block.url}" and the module states "${site.url}"`,
      });
    }
    if (!Array.isArray(block.skills) || JSON.stringify(sorted(block.skills)) !== JSON.stringify(sorted(moduleSkills))) {
      failures.push({
        route,
        message: 'the skills of the structured data are not the skills of the module',
      });
    }
  }

  await browserContext.close();

  return {
    failures,
    notes,
    summary:
      `${pages} pages carry an Open Graph card, a Twitter card, ${favicons.length} favicons and one ` +
      `Person block of ${moduleSkills.length} skills`,
  };
}

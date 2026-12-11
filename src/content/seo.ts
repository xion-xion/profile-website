/**
 * THE SOCIAL METADATA.
 *
 * The head of every page carries a social card, the favicon set and one
 * block of structured data. The facts in all of them come from the
 * generated content module, so a card can never state something the
 * Master Profile does not hold.
 *
 * Nothing here states a fact of its own. Every value is read out of the
 * module, so the module is the only source of truth on this side.
 */
import { contact, jobTitle, site, skillGroups } from './master-profile';

/** The social card image every page shares. */
export interface CardImage {
  /** The path of the image, as the site serves it. */
  readonly path: string;
  /** The width of the image, in pixels. */
  readonly width: number;
  /** The height of the image, in pixels. */
  readonly height: number;
  /** What the image shows, for a reader who cannot see it. */
  readonly alt: string;
}

/**
 * The one image every page shares.
 *
 * A card needs an image that answers over HTTP, and a social platform
 * will not render an SVG for one, so the image is a PNG committed to the
 * public folder. One image for the whole site keeps the card honest: it
 * shows the mark of the site and the name of the candidate, and it
 * claims nothing that any page of the site does not state.
 */
export const cardImage: CardImage = {
  path: '/og-card.png',
  width: 1200,
  height: 630,
  alt: `${contact.name.text}, ${site.role}`,
};

/** A favicon, as the head links it. */
export interface Favicon {
  /** The relation the link carries. */
  readonly rel: string;
  /** The type of the file, when the link states one. */
  readonly type?: string;
  /** The size of the file, when the link states one. */
  readonly sizes?: string;
  /** The path of the file, as the site serves it. */
  readonly href: string;
}

/**
 * The favicon set.
 *
 * The mark of the site in the SVG, the same mark as a small PNG for the
 * browsers that want one, and the same mark as the PNG that a phone
 * puts on the home screen of a page the reader has added.
 */
export const favicons: readonly Favicon[] = [
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
];

/**
 * Every skill of every group.
 *
 * The groups are the module's own groups, so the skills of the
 * structured data are the skills of the Master Profile and no others.
 */
export const skills: readonly string[] = skillGroups.flatMap((group) =>
  group.items.map((item) => item.text),
);

/** The address of the candidate, as the structured data states it. */
export interface PostalAddress {
  readonly '@type': 'PostalAddress';
  readonly addressLocality: string;
}

/** The Person block, as the structured data states it. */
export interface Person {
  readonly '@context': 'https://schema.org';
  readonly '@type': 'Person';
  readonly name: string;
  readonly jobTitle: string;
  readonly url: string;
  readonly email: string;
  readonly telephone: string;
  readonly sameAs: readonly string[];
  readonly address: PostalAddress;
  readonly skills: readonly string[];
}

/**
 * The Person block.
 *
 * It carries the name, the job title, the address, the email, the
 * telephone, the LinkedIn address and the skills of the module, and
 * nothing else. A description, an employer and an old school are left
 * out on purpose: the Master Profile does not state them, so the block
 * does not claim them.
 */
export function person(): Person {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: contact.name.text,
    jobTitle: jobTitle.text,
    url: site.url,
    email: `mailto:${contact.email.text}`,
    telephone: contact.phone.text,
    sameAs: [contact.linkedin.text],
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.location,
    },
    skills: [...skills],
  };
}

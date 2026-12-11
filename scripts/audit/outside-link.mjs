/**
 * THE OUTSIDE-LINK RULE.
 *
 * A link that hands the reader to something else - an email address, a
 * phone number, a message, or another site - leaves the site. The
 * keyboard audit needs to know which links do that, because the browser
 * hands them to the system, and the link graph audit needs to know, so it
 * does not follow them. The rule lives here and both audits read it.
 */

/** The forms of a link that points outside the site. */
export const OUTSIDE_LINK = /^(mailto:|tel:|sms:|https?:\/\/)/i;

/**
 * True when a link points outside the site.
 *
 * @param {string | null | undefined} href the link.
 * @returns {boolean} true when the link leaves the site.
 */
export function pointsOutside(href) {
  if (!href) return false;
  return OUTSIDE_LINK.test(href);
}

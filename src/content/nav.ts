/**
 * THE NAVIGATION.
 *
 * A view over the navigation the generated module holds. The module names
 * every section of the site and the label it carries, so a page reads its
 * label from the module and the words live in one place.
 */
import { copy, type NavItem } from './master-profile';

/** Every item of the navigation, in the order the module holds them. */
export const navItems: readonly NavItem[] = copy.nav;

/**
 * The label of the navigation item that points at a place on the page.
 *
 * @param href the place the item points at.
 * @returns {string} the label the site shows.
 */
export function navLabel(href: string): string {
  const item = navItems.find((entry) => entry.href === href);
  if (!item) {
    throw new Error(`the navigation holds no item for ${href}`);
  }
  return item.label;
}

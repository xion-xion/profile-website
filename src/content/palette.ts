/**
 * THE CARBON PALETTE.
 *
 * One palette, one constant, in the site source. The site has no palette
 * registry, no variant switcher and no theme query parameter, so this
 * file is the single place a colour is written down.
 *
 * Carbon is the IBM Carbon design language in its light theme: a white
 * ground, hairline rules, near-black text and one technical blue. A
 * colour that carries small text on white has to be dark, and a colour
 * that carries white text as a fill has to be light, so the same blue
 * step does both jobs here: `#0f62fe` for text, links and the button
 * fill, with `#0043ce` as the hover step.
 *
 * The values are applied to the page as CSS custom properties, so a
 * component reads `var(--p-accent)` and never names a colour itself.
 */
export interface Palette {
  /** The colour values, as CSS custom properties. */
  vars: Record<string, string>;
}

export const carbon: Palette = {
  vars: {
    /* The page ground and the alternate band. */
    '--p-bg': '#ffffff',
    '--p-surface': '#f4f4f4',
    /* Hairlines and dividers. */
    '--p-border': '#e0e0e0',
    /* Text, in reading order. */
    '--p-text': '#161616',
    '--p-body': '#393939',
    '--p-body2': '#525252',
    '--p-body3': '#6f6f6f',
    /* The smallest text, the mono labels. */
    '--p-muted': '#6f6f6f',
    /* Navigation links. */
    '--p-textSoft': '#525252',
    /* The one accent step. */
    '--p-accent': '#0f62fe',
    '--p-accentHi': '#0f62fe',
    '--p-accentFill': '#0f62fe',
    '--p-accentFillHi': '#0043ce',
    '--p-onAccent': '#ffffff',
    '--p-accentSoft': 'rgba(15, 98, 254, 0.4)',
    /* A stronger hairline, for the outlined button. */
    '--p-line2': '#8d8d8d',
    /* The contact card, which inverts against the page. */
    '--p-ink': '#161616',
    '--p-inkText': '#ffffff',
    '--p-inkMuted': '#a8a8a8',
    '--p-inkAccent': '#6f9fff',
    /* The veil over the hero photo, from the foot upward. */
    '--p-heroGradient':
      'linear-gradient(to top, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 1) 70%, rgba(255, 255, 255, 0.85) 86%, rgba(255, 255, 255, 0) 100%)',
    /* How strongly the hero photo shows through. */
    '--p-photo-opacity': '1',
    /* The veil behind the header. */
    '--p-scrimHeader': 'rgba(255, 255, 255, 0.96)',
    '--p-scrimHeaderMid': 'rgba(255, 255, 255, 0.9)',
    '--p-scrimHeaderEnd': 'rgba(255, 255, 255, 0.8)',
    /*
      The print sheet's own ground and ink. A printed page is black on
      white, whatever the screen shows, so the sheet carries two steps of
      its own and the site never names a colour outside this constant.
    */
    '--p-printGround': '#ffffff',
    '--p-printInk': '#000000',
  },
};

# 0003. Use the Carbon palette and three font families

## Status

Accepted.

## Context

The site has one direction. The palette has to carry small mono labels on a
white ground, near-black body text, hairline rules and one bright fill, and
every pair it renders has to reach WCAG AA.

The type has to carry display, body and metadata without a fourth family.
A colour that carries small text on white has to be dark, and a colour that
carries white text as a fill has to be light, so the accent step has to do
both jobs or the palette needs two accents.

The legacy site printed figures the Master Profile does not support and it
had no palette check, so a colour that failed contrast could reach a
reader.

## Decision

The palette is Carbon, the IBM Carbon design language in its light theme. A
white ground, a light grey alternate band, hairline rules, near-black text
and one technical blue.

* The palette is one constant in `src/content/palette.ts`. It is applied to
  the page as CSS custom properties, so a component reads `var(--p-...)` and
  never names a colour itself. `src/styles/global.css` names no colour.
* The accent is a single step, `#0f62fe`, used for text, for links and for
  the button fill, with `#0043ce` as the hover step.
* The contact card inverts against the page, near-black, and carries one
  bright filled action.
* The three families are Archivo for display, Instrument Sans for body and
  Geist Mono for metadata and labels. Only these three ship.
* The token values are checked by `scripts/check-palette.js`, which is the
  first step of the build. It reads the same constant the pages use, so the
  check cannot drift from the colours the pages render.

## Considered options

* **A palette registry with named themes.** Rejected. The site has one
  direction, so the Carbon palette is a constant in the site source and not
  a registry. The prototype's variant switcher and the variant query
  parameter do not ship.
* **A second accent colour.** Rejected. A second step would have to be
  picked for text or for fills, and a step that carries both is one step
  the palette can hold.
* **Two accent steps, one for text and one for fills.** Rejected. One step
  does both jobs, so the palette carries one accent rather than two
  competing ones.
* **A fourth font family.** Rejected. Exactly three families ship and the
  pairing is fixed.
* **Check the palette by eye, or only after the pages are built.** Rejected.
  The palette check runs before the build and reads the constant the pages
  use, so a bad pair fails the build rather than reaching a reader.
* **A dark mode.** Rejected. It is out of scope for this build.

## Consequences

* The palette check computes the WCAG contrast for every opaque pair the
  pages render and fails the build when a pair falls short. The one
  accent that carries alpha is a decorative rule beside a line of text, so
  the check leaves it out until the check can paint an alpha over its
  ground. The rendered audit then measures the contrast of every visible
  text node against the pixels behind it, and it reads the pixels of a
  picture when a picture sits under the text.
* A colour change is one edit in `src/content/palette.ts` and one gate.
* The print sheet carries its own two steps, black on white, because a
  printed page is black on white whatever the screen shows. It is imported
  by the CV route alone.
* The font tokens are declared once, in the `@theme` block of
  `src/styles/global.css`, and the three families ship as self-hosted
  variable fonts.
* A component that names a colour breaks the rule that one constant holds
  the palette, so the palette check and the rendered audit are the two
  gates that catch it.

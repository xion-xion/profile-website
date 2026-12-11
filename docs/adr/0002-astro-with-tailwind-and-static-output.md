# 0002. Build the site with Astro, Tailwind and static output

## Status

Accepted.

## Context

The site is a portfolio for hiring managers. It has to load fast, work from
the keyboard, meet WCAG AA and be checkable by rendering the built output in
a browser.

Nothing on the site is per-request state. There is no account, no form, no
database and no user data. The contact card carries an email address, a
LinkedIn profile and a phone number, and the CV PDF is a file in the build.

The legacy site was a Jekyll page set. It printed figures the Master
Profile does not support, it had no page behind any of the fourteen client
engagements, and it had no route that listed them, so a reader could not
follow a claim to the work behind it.

The prototype branch carried sixteen visual variants and a variant
switcher. One direction was approved, and the switcher does not ship.

## Decision

The site is an Astro 7 project with the static output.

* `astro build` writes plain files into `dist`, and the hosting serves
  them. There is no hosting adapter and no server code.
* Tailwind 4 comes in through the Vite plugin, `@tailwindcss/vite`, wired
  in `astro.config.mjs`.
* The site ships one script, the scroll reveal observer in
  `src/layouts/Base.astro`. It does not install at all when the reader has
  asked for reduced motion.
* The landing is the prototype's variant N, ported rather than redesigned.
  The other fifteen variants do not come across.

## Considered options

* **Server rendering with a hosting adapter.** Rejected. Nothing on the
  site is per-request state. There is no contact form, no server-side code,
  no API route and no database, so an adapter would buy nothing and would
  add a runtime to maintain.
* **A client-side framework with hydration islands.** Rejected. The site
  ships one script and it has one job. Islands would add a runtime for
  behaviour the site does not have, and the browser budget goes to the
  first paint instead.
* **Keep the Jekyll build.** Rejected. The legacy copy printed figures the
  Master Profile does not support, and it had no route behind any of the
  fourteen client engagements.
* **Carry the prototype variants across as variants.** Rejected. The site
  has one direction. The variant switcher and the variant query parameter
  do not ship, and the sixteen variants stay on the prototype branch.
* **A dark mode.** Rejected. It is out of scope for this build.

## Consequences

* The build gate is `npm run build`. It runs the palette check, the type
  check, the build, the browser install and the rendered audits, and all of
  it must pass.
* The type check covers the generated content module as well as the
  components, so a missing field, a mistyped field or a reference to a
  record that does not exist fails the build before anything is served.
* A browser has to run inside the hosting build, because the audits drive
  Chromium over the built output. The headless shell is used, because the
  build image blocks root escalation.
* `npm run dev` serves the site while it is being written, and
  `npm run preview` serves the built site.
* The site has one script, so there is no client-side filtering, no
  disclosure menu and no theme switch.

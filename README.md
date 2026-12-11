# The portfolio site

The personal site of **Muhammad Khairi bin Samsudin**, a systems integration
and IIoT engineer. The site is a static Astro build. It is published at
[khairisam.pages.dev](https://khairisam.pages.dev).

## What the site is

A capability led site. The landing page carries the positioning, the
about section, the client work grouped by the problem each engagement
solved, one incident that went wrong and was recovered, the commercial
product and the ventures, and a contact card at the end.

Three routes carry the record:

| Route | What it holds |
| --- | --- |
| `/` | The landing page. |
| `/cv` | The complete record: every client engagement, the hardware and product work, every role, the education and the languages. |
| `/projects/<slug>` | One page per record, with the problem, the attribution, the results and the technologies. |

## The stack

* Astro 7, static output into `dist`, no hosting adapter and no server code.
* Tailwind 4 through the Vite plugin.
* Three font families: Archivo for display, Instrument Sans for body, Geist
  Mono for metadata.
* One palette, the Carbon palette, as a constant in `src/content/palette.ts`.
* One script: the scroll reveal observer, which does not install when the
  reader asks for reduced motion.

## Running it

```bash
npm install
npm run dev      # the dev server on http://localhost:4321
npm run build    # palette check, type check, then the build into dist/
npm run preview  # serve the built site
```

The build writes plain HTML into `dist`. Deploy the contents of that folder.

## Where the content comes from

Every fact on the site comes from the Master Profile, and every record
carries the line range it was transcribed from. The content layer in
`src/content/` is transitional: it is transcribed by hand from the Master
Profile today, and the generated content module replaces it. The generator
reads the Master Profile and writes a typed module, so a page can never
drift from the source.

## Checks

`npm run build` runs three gates:

1. `npm run check:palette` computes the WCAG contrast for every colour pair
   the pages render, and fails the build when a pair falls short.
2. `astro check` type checks the Astro components and the TypeScript.
3. `astro build` writes the static site.

## The branches

* `main` still holds the legacy Jekyll site and still serves the live
  address. The rebuild lands on `production` first.
* `production` carries the Astro site.

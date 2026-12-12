# The portfolio site

The personal site of **Muhammad Khairi bin Samsudin**, a systems integration
and IIoT engineer. The site is a static Astro build, published at
[khairisam.pages.dev](https://khairisam.pages.dev).

It is written for hiring managers. The landing page leads with what the
engineer can do, and every claim on the site carries the line range of the
Master Profile it came from, so a reader can check it.

## Running it

```bash
npm install
npm run dev      # the dev server on http://localhost:4321
npm run build    # the gate: palette check, type check, build, browser, audits
npm run preview  # serve the built site
```

The build writes plain HTML into `dist`. `npm run build` is the gate, and
all of it has to pass.

## What a crawler reads

Every page carries its own Open Graph card, its own Twitter card, the
favicon set and one block of structured data of the type `Person`. The
card of a page carries the title, the description and the address of that
page, so a card never points at another page. The structured data carries
the name, the job title, the address, the email, the telephone, the
LinkedIn address and the skills of the Master Profile, and nothing else.

The files a crawler reads live in `public/` and are copied straight
through:

| File | What it is |
| --- | --- |
| `robots.txt` | Allows indexing and names the sitemap with its absolute address. |
| `favicon.svg` | The mark of the site, in the palette of the site. |
| `favicon-32.png` | The same mark at 32 by 32. |
| `apple-touch-icon.png` | The same mark at 180 by 180. |
| `og-card.png` | The image of the social card, 1200 by 630. It shows the mark, the name, the role and the tagline of the candidate, and every word of it comes from the content module. |

The sitemap is not one of them. The sitemap integration writes
`sitemap-index.xml` and `sitemap-0.xml` into `dist/` at build time. They
list every published route: the landing, the CV route and the twenty
detail routes.

The raster files are rendered from the mark with the browser the audits
drive, so the PNGs and the SVG cannot drift apart:

```bash
npm run render:icons
```

The portrait in the hero is cut out of `src/assets/images/profile.jpg` so
it sits on the white ground of the page. The cut-out is committed, and the
tool that makes it needs Python with OpenCV and NumPy:

```bash
brew install python
python3 -m venv .venv-portrait
.venv-portrait/bin/pip install opencv-python-headless numpy
npm run render:portrait
```

The build never runs the tool. It reads the committed cut-out.

## The stack

* Astro 7, static output into `dist`, no hosting adapter and no server code.
* Tailwind 4 through the Vite plugin.
* Three font families: Archivo for display, Instrument Sans for body, Geist
  Mono for metadata.
* One palette, the Carbon palette, as a constant in `src/content/palette.ts`.
* One script: the scroll reveal observer, which does not install when the
  reader asks for reduced motion.

## The routes

| Route | What it holds |
| --- | --- |
| `/` | The landing page: the positioning, the about section, the capability block, the work index, the incident, and the contact card. |
| `/cv` | The complete record as a table of contents: the fourteen client engagements, the three paid deliveries for Precision Agriculture Robotics, the commercial product, the two personal ventures, every role, the education and the languages. Every entry links to its full record. |
| `/projects/<slug>` | One page per record, with the problem, the four attribution lines, the results, the technologies and the source range. There are twenty. |

The CV route carries a print sheet, `src/styles/print.css`. It drops the
navigation and the chrome of the contact card and keeps the content, so a
hiring manager who prints the page gets a document.

## Where the content comes from

Every fact on the site comes from the Master Profile, and every record
carries the line range it came from. The Master Profile lives in a private
repository and the site never reads it.

A generator in that private repository reads the Master Profile and writes
one typed content module. The module is committed here as
`src/content/master-profile.ts`, and it is the only source of truth on this
side. `src/content/records.ts` is a view over it: the order the records meet
a reader in, and the helpers the pages share.

To change a fact:

1. Change the Master Profile.
2. Run the generator in the private repository.
3. Commit the changed module here.

Never hand-edit `src/content/master-profile.ts`. The generator overwrites it,
and the change would be lost. Because the module is committed, the public
build needs nothing but this repository.

## The checks

`npm run build` runs five gates:

1. `npm run check:palette` computes the WCAG contrast for every opaque
   colour pair the pages render, and fails the build when a pair falls
   short. The soft accent carries alpha, so the check does not state the
   contrast of the rule it paints.
2. `astro check` type checks the Astro components and the TypeScript, the
   generated content module included.
3. `astro build` writes the static site.
4. `npm run audit:browser` installs the Chromium headless shell into
   `.playwright-browsers/`, with no root and no system packages.
5. `npm run audit` serves `dist/` over HTTP and drives Chromium over every
   route. It checks the contrast of every visible text node, one `h1` per
   page, the heading order, the landmarks, the alt text, the skip link, the
   focus rings, the keyboard order and operation, the overflow and the
   clipped content at five widths, the ink of the name under the header,
   the record set on every route, the optional sections, the
   reduced motion, the detail routes, the link graph, the word breaking, the
   social card and the structured data of every page, and the files a crawler
   reads: the robots file, the sitemap and the favicon set. A failure fails
   the build, so a broken build does not deploy.

The audit takes the name of one check to run that check alone, which is how
the failure proofs are run:

```bash
node scripts/audit.mjs contrast
node scripts/audit.mjs keyboard
npm run audit:proofs
```

`npm run audit:proofs` proves every rule can fail. It breaks the site on
purpose, builds it into a folder of its own under `.proofs/`, runs one
check against that folder, reads what the check said and puts the site
back. It refuses to run over uncommitted work under `src/`, `public/`
or `astro.config.mjs`. `docs/audit.md` holds the failure proof of every
check and the notes on the browser recipe.

## How it is deployed

The site is published on Cloudflare Pages. The Pages project is named
`khairisam` and watches `main`, so a merge into `main` deploys the site. The
build command is `npm run build` and the output directory is `dist`, set
explicitly in the dashboard. The first deployment proves the whole chain,
because it only succeeds if the checks passed inside the hosting build.

The old address keeps working through a redirect stub in its own repository.
Each of the twenty old paths carries a redirect to its new target, because
GitHub Pages cannot issue a true HTTP redirect. The map of the twenty rows
is copied into this repository as a fixture at
`scripts/fixtures/redirect-map.json`.

## Reading further

* `AGENTS.md` is the agent guide for this repository.
* `GLOSSARY.md` holds the words the site uses for itself.
* `docs/adr/` holds the decisions that were hard to reverse: the hosting,
  the framework, the palette and type pairing, and the content pipeline.
* `docs/audit.md` holds the rendered audits and the failure proof of every
  rule.

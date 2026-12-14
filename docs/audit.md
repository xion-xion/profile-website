# The rendered audits

The site is static HTML, so the only way to know what a reader gets is to
render it. The audits do that: they serve the built output over HTTP, drive
Chromium over every route, and assert what a reader can experience.

The audits are the last step of `npm run build`. A failed audit fails the
build, so a broken build does not deploy.

## Running them

```bash
npm run build        # the palette check, the type check, the build, the browser, the audits
npm run audit        # the audits alone, against the site in dist/
node scripts/audit.mjs contrast   # one check alone
npm run audit:proofs   # every proof: break the site, run the check, put the site back
```

An unknown check name exits with status 2 and prints the names that exist.

The audits serve the folder the environment variable `AUDIT_DIST` names,
and `dist/` when the variable is not set. So a proof run can serve a
broken site of its own while a build is running.

```bash
AUDIT_DIST=.proofs/facts-hero/dist node scripts/audit.mjs facts
```

## What they check

| Check | What it asserts |
| --- | --- |
| `contrast` | Every visible text node reaches WCAG AA against the colour behind it. A node over a background image is measured from the pixels of the page the reader sees, and no node is left unmeasured. |
| `accessibility` | One `h1` per page, headings in order, exactly one `main` with the id `main`, at least one `banner`, at least one `nav` with a name, alt text on every image, a skip link to `#main`, and a visible focus ring on every stop of the tab walk. |
| `keyboard` | Every interactive element is reachable with Tab, in the order the page is written in, and every action works with the keyboard alone. |
| `responsive` | No page scrolls sideways and nothing is cut off by a container that hides its overflow, at 320, 375, 768, 1280 and 1920 pixels. |
| `header-clearance` | The header floats over the hero at 1280 by 633 and at 1024 by 700 pixels, and the ink of the name and the portrait on the homepage clear it at both widths. At 1024 the header wraps to two lines and is taller, so that width has the least room. |
| `content` | The homepage shows exactly the nine records it names, the CV route exactly the twenty, an undocumented record appears nowhere, the work index repeats the records of the Systems and software track, and the incident stays on the homepage. |
| `facts` | Every figure on the site comes from the generated module: the three blocks of the CV route with their rows, their figures and their Master Profile lines, the metrics of the homepage, the capability tracks and the detail routes, and the three metrics of the hero, where every figure on the screen is the figure the module states for it and the third one is the metric of the record the module names. |
| `optional` | A record that states no problem carries no problem section, and a record that states no end date carries no end date. |
| `motion` | Under `prefers-reduced-motion: reduce` nothing animates and nothing waits for a scroll. |
| `details` | Every detail route shows its record, its source range and both neighbours, and the next link chain walks all twenty records. |
| `links` | Every internal path answers, every anchor lands on the part of the page it points at, the link to the CV PDF answers, and every target of the twenty row redirect fixture answers. |
| `wrapping` | The longest email address, the longest financial figure and the longest product name of the site break inside their own box at every width, and the site shows all three. |
| `seo` | Every page carries its own Open Graph card and its own Twitter card with the same title, description and image, the title, the description and the address of that page, an absolute image that answers at 1200 by 630, the favicon set, and one Person block of structured data that is held to the content module field by field. |
| `findability` | The robots file allows indexing and names the sitemap with an absolute address, the sitemap lists every published route, the favicon set answers at the sizes the site ships, and every colour in the mark is in the palette of the site. |

## The browser recipe

The browser is the Chromium headless shell, installed by
`scripts/install-browser.mjs` into `.playwright-browsers/`, which is in
`.gitignore`. The install needs no root and installs no system package, so
the audits run the same way on a laptop and on a build machine.

```bash
PLAYWRIGHT_BROWSERS_PATH=.playwright-browsers npx playwright-core install chromium --only-shell
```

`playwright-core` carries no browser of its own, so the repository stays
small and the browser version is pinned with the package.

## The notes the audits leave

* **Contrast over a background image.** A text node over a picture is measured
  from the pixels of the page the reader sees. The audit hides the text,
  photographs the ground behind it and reads the pixels under the text, so
  the worst of those pixels is the background the text has to live with. The
  nodes over a picture are counted with the rest. The hero has no photograph
  under it now, so the audit finds no node to measure that way. The
  `contrast-photo` proof sets a dark ground under the name and shows that the
  path still reads the pixels.
* **The ink of the name.** From the md breakpoint up the header leaves the
  flow and floats over the hero, so the name and the portrait have to clear
  the header. The check reads the glyphs of the name and not the box of the
  heading, because the line box holds the leading of the line around the
  glyphs. The font's own metrics give the distance from the top of the line
  box to the ink, and the box of the header gives the bottom of the header.
  The header has to float at the widths the check reads, and the check fails
  when it does not, because the content of the hero would then move under
  it.
* **The CV PDF.** The PDF is in the build, so the contact card and the CV
  route both link to it. The link check asks for the PDF and fails the
  build when it does not answer, and the keyboard check presses the link
  and requires the download to start with the name the link gives it.
* **Links that leave the site.** A `mailto:`, a `tel:` and every absolute
  address are counted and handed to the system, not operated in the page.
* **The image of the social card.** The card of every page carries the one
  image of the site, so the check reads that file once and every page is
  held to it. The file is read over HTTP and its size is read out of the
  header of the PNG.
* **The files a crawler reads.** The robots file, the sitemap and the
  favicon set are not pages, so the findability check reads them over HTTP
  the way a crawler reads them. The mark is read as text and every colour
  in it is held to the palette constant.

## The failure proofs

A check that has never failed is a check that may never work. Every rule
above was proved by breaking the site on purpose, building it, running the
one check, and reading what the check said. The site was put back after
every proof.

| Proof | The break | What the check said |
| --- | --- | --- |
| `contrast-contrast` | `--p-body2` set to `#c9c9c9` | 62 failures: "contrast 1.66 to 1, and it needs 4.5 to 1" |
| `contrast-photo` | a dark ground set behind the name on the homepage | 12 failures: ""About me" is rgb(82, 82, 82) on rgb(22, 22, 22), contrast 2.32 to 1, and it needs 4.5 to 1" |
| `accessibility-alt` | the alt text of every image emptied | 10 failures: "the image profile.p-wlaI9l_2lzolr.webp carries no alt text" |
| `accessibility-focus` | the focus ring rule set to `outline: none` | 325 failures: "the focusable element "Skip to main content" shows no focus ring when it takes focus" |
| `accessibility-skip` | the skip link pointed at `#top` | 22 failures: "the skip link points at #top and it must point at #main" |
| `accessibility-h1` | a second `h1` on the homepage | 1 failure: "the page carries 2 h1 headings, and it must carry exactly one" |
| `accessibility-heading` | a track heading changed from `h3` to `h4` | 1 failure: "the heading "Systems and software" is an h4 and follows an h2, which skips a level" |
| `accessibility-landmark` | the name taken off the navigation landmark | 1 failure: "a navigation landmark carries no name, so a screen reader cannot tell it apart" |
| `accessibility-main` | a second `main` landmark put on the homepage | 1 failure: "the page carries 2 main landmarks, and it must carry exactly one" |
| `accessibility-banner` | the banner landmark of the homepage turned into a `div` | 1 failure: "the page carries no banner landmark" |
| `keyboard-order` | a positive tabindex on an early link | 1 failure: "the keyboard reaches "Skip to main content" out of the order of the page" |
| `keyboard-broken-link` | the contact link pointed at `/nowhere` | 21 failures: "the keyboard follows the link "Contact" to /nowhere and lands on a page that answers 404" |
| `keyboard-inert` | the work index marked inert | 7 failures: "the keyboard never reaches "Full record…" |
| `responsive-clip` | a capability track clipped and a title held on one line | 17 failures: "at 320 pixels "Automated Manufacturing Data, Honing Lin" is cut off by its section container" |
| `responsive-overflow` | the CV record title held on one line | 2 failures: "at 320 pixels the page scrolls sideways by 315 pixels" |
| `header-clearance-hero` | the clearance from the header taken off the content of the hero | 2 failures: "at 1280 by 633 pixels the ink of \"KHAIRI SAMSUDIN\" starts at 5.5 pixels and the header ends at 63.0 pixels, so the name sits under the header" |
| `header-clearance-portrait` | the portrait of the homepage pulled up under the header | 2 failures: "at 1280 by 633 pixels the portrait starts at 48.0 pixels and the header ends at 63.0 pixels, so the portrait sits under the header" |
| `header-clearance-float` | the header of the homepage made relative instead of absolute | 2 failures: "at 1280 by 633 pixels the header is relative and not absolute, so the content of the hero can sit under it and the check cannot measure the clearance" |
| `content-bursa` | the omitted record named on the CV route | 1 failure: "the record "Bursa Ops" appears on the page, and it is not documented yet" |
| `content-cv-set` | one record dropped from the CV route | 1 failure: "the CV route shows 19 records and it must show exactly 20" |
| `content-extra-record` | one record added to the module's homepage list | 3 failures: "the module names 10 records for the homepage … and the pinned list names 9" |
| `content-omission` | the module's export of the omitted records changed | 2 failures: "the pinned list names 1 records (Bursa Ops) and the module exports 1 (Another Project) …" and "the module exports 1 omitted records (Another Project) and marks 1 (Bursa Ops) …" |
| `content-systems-track` | one client engagement dropped from the Systems and software track | 1 failure: "the "Systems and software" track shows 5 records … and the work index shows 6 …, so the work index must repeat the records of the track" |
| `content-incident` | the incident heading put on the CV route | 1 failure: "the incident appears on /cv, and it belongs to the homepage alone" |
| `content-narrative` | the incident narrative put on the CV route | 1 failure: "the narrative of the incident appears on /cv, and it belongs to the homepage alone" |
| `facts-row` | a figure changed on a row of the CV route | 4 failures: "the row "Years in engineering" shows "9.50" and the module states "9.5"" |
| `facts-range` | the Master Profile lines taken off a block of the CV route | 1 failure: "the block "Summary" does not show the source range "Master Profile lines 3, 7, 111, 125-151, 196-232"" |
| `facts-metric` | a figure changed on a metric of a capability track | 18 failures: "the metric of E-04 shows "$3,900-$15,600 per month0" and the module states "$3,900-$15,600 per month"" |
| `facts-hero` | a figure of the hero changed on the page | 4 failures: "the first metric of the hero shows the value "600+0" and the module states "600+"" |
| `facts-detail-metric` | a figure changed on the metric of a detail route | 20 failures: "the metric of E-01 shows "1810" and the module states "181"" |
| `optional-problem` | the problem section rendered on every record | 1 failure: "the record states no problem, and the page carries a "The problem" section" |
| `optional-end` | an end date put on a record that states none | 1 failure: "the record has no end date, and the page shows "Dec 2025 and Dec 2026"" |
| `motion-reveal` | the reveal left off under reduced motion | 23 failures: "is left out of sight, and it must show without a scroll" |
| `motion-animation` | an infinite animation added to the page | 1 failure: "1 animations still run, and a reader who asks for less motion must not see any" |
| `details-source` | the source range taken off the detail route | 20 failures: "the page does not show the source range "Master Profile lines 125-151"" |
| `details-next` | the next link taken off the detail route | 40 failures: "the page carries no next link" |
| `details-previous` | the previous link taken off the detail route | 20 failures: "the page carries no previous link" |
| `details-chain` | the next link of the first record pointed at the record itself | 20 failures: "the chain of next links reaches 1 records, and it must reach all 20" |
| `details-heading` | the raw title put in the heading of a detail route | 16 failures: "the page shows the heading "…" and it must show "…"" |
| `links-missing` | a link to `/nowhere` added to the page | 1 failure: "the link to /nowhere answers 404" |
| `links-anchor` | a link to `#nowhere` added to the page | 1 failure: "the link to #nowhere has nothing to land on in /" |
| `links-redirect` | a target of the redirect fixture pointed at a record that does not exist | 1 failure: "the redirect map sends /projects/project-laundry.html to /projects/v-99, and /projects/v-99 answers 404" |
| `links-pdf` | the link to the CV PDF pointed at a file that is not in the build | 1 failure: "the link to the CV PDF /nowhere.pdf answers 404" |
| `wrapping-email` | the email address set to `whitespace-nowrap` | 110 failures: "runs 26 pixels past its own box, and it holds the email address" |
| `wrapping-figure` | the box of the figure of E-12 made narrower than the figure | 10 failures: "at 320 pixels "$50,000-$80,000" runs 24 pixels past its own box, and it holds the figure" |
| `wrapping-product` | the product names of E-14 held on one line in a box that clips them | 20 failures: "at 320 pixels "Niagara Workbench (Polling Logic, Dashboard, Deadl" runs 415 pixels past its own box, and it holds the product name" |
| `seo-card` | the Open Graph title taken off the head | 88 failures: "the page carries no Open Graph title or no Open Graph description" |
| `seo-person` | the name in the structured data changed | 22 failures: "the structured data names "Someone else" and the module states "Muhammad Khairi bin Samsudin"" |
| `seo-favicon` | the favicon set emptied | 66 failures: "the page links no favicon of icon at /favicon.svg" |
| `seo-twitter` | the Twitter card of the head set to a summary card | 22 failures: "the Twitter card is "summary" and it must be "summary_large_image"" |
| `seo-card-image` | the image of the card replaced with a smaller image | 1 failure: "the image of the card is 32 by 32 and it must be 1200 by 630" |
| `findability-robots` | the robots file set to disallow the whole site | 2 failures: "the robots file allows nothing" |
| `findability-sitemap` | the sitemap integration taken out of the build | 1 failure: "the sitemap the robots file names answers 404" |
| `findability-sitemap-routes` | a route left out of the sitemap | 1 failure: "the sitemap lists 21 routes and the site publishes 22: missing /projects/e-01, extra nothing" |
| `findability-favicon-size` | the 32 by 32 favicon replaced with the 180 by 180 icon | 1 failure: "the favicon at /favicon-32.png is 180 by 180 and it must be 32 by 32" |
| `findability-mark-colour` | a colour of the mark set outside the palette | 1 failure: "the mark uses "#ff00ff", and that colour is not in the palette of the site" |

The proofs run against the code as it stands. A proof that no longer breaks
the site is not a proof, so the table is checked with every change to the
audits. The `contrast-photo` proof sets a dark ground behind the name, so the
contrast check reads the pixels of that ground.

`npm run audit:proofs` runs them all. It breaks the site, builds it into a
folder of its own under `.proofs/`, runs one check against that folder,
reads what the check said, and puts the site back, once per proof. It
refuses to run when the working tree carries changes under `src/`,
`public/`, `astro.config.mjs` or `scripts/fixtures/`, because it restores
those with git. The output of every proof lands in `.proofs/`, which is not
in the repository.
The build of a proof writes to `.proofs/<proof>/dist` and never to
`dist/`, so a proof run and a build run cannot fight over the same
folder.

An edit is a file, the exact text to find and the text to write. The text
has to match exactly once, or the proof reports that it is not a proof and
changes nothing. The card image and the favicon set are PNGs, and a text
edit cannot change the size of a PNG, so an edit whose replacement is a
copy names the file the bytes come from and writes them over the file it
breaks. The card image and the favicons are broken that way.

## What the audits found

The audits found one real defect in the site: the CV route held the period
of a record on one line, and at 320 pixels the page scrolled sideways by 68
pixels. The branch that carried the audit fixed it. The CV route was then
rewritten on `main` by the next ticket, and that rewrite replaced the
table, so the overflow is gone with the table.

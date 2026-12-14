# AI Agent Guide

This is the personal portfolio of **Muhammad Khairi bin Samsudin**. It is an
Astro static site, published at [khairisam.pages.dev](https://khairisam.pages.dev).

---

## 1. Context and purpose

* **Target profile:** System Integration and IIoT specialist.
* **Core theme:** "Bridging physical and digital silos to deliver real ROI."
* **Tech stack:** Astro 7, Tailwind 4 through the Vite plugin, vanilla CSS, ES6.
* **Output:** static HTML in `dist`. No server code and no hosting adapter.

---

## 2. Dev environment

* **Install:** `npm install`
* **Run locally:** `npm run dev`
* **Build:** `npm run build`. It runs the palette check, the type check, the build, the browser install and the rendered audits. All of it must pass.
* **Serve the built site:** `npm run preview`

---

## 3. The file layout

```
├── AGENTS.md                this guide
├── README.md                what the site is and how to run it
├── GLOSSARY.md              the words the site uses for itself
├── astro.config.mjs         the site address, the output directory, the Tailwind plugin
├── package.json             the scripts, including the build gate
├── public/                  the files a crawler reads, copied straight through
├── docs/
│   ├── adr/                 the decisions that were hard to reverse
│   ├── agents/              the issue tracker, the triage labels, the domain docs
│   └── audit.md             the rendered audits and the failure proof of every rule
├── scripts/
│   ├── check-palette.js     the WCAG check on the palette constant
│   ├── wcag.mjs             the WCAG maths, the one set of numbers the checks share
│   ├── install-browser.mjs  the Chromium headless shell, no root, no system packages
│   ├── render-icons.mjs     the raster icons, rendered from the mark
│   ├── audit.mjs            the rendered audits
│   ├── audit/               the audit checks and the failure proofs
│   └── fixtures/            the copy of the redirect map the link graph audit checks
└── src/
    ├── assets/              the images, imported so the build optimises them
    ├── components/          Landing, AboutPictures, CapabilityBlock, ContactCard, FullRecordLink, PageHeader, Photo
    ├── content/             the content layer
    ├── layouts/             Base.astro, the frame of every page and the one script
    ├── pages/               index.astro, cv.astro, projects/[slug].astro
    └── styles/              global.css, print.css, fonts.css
```

---

## 4. Reference pointers

* **Source of truth (read only):** the Master Profile, which lives in the
  private profile repository. The site never reads it. Every metric on the
  site is a value the Master Profile states, and every record carries the
  line range it came from.
* **Content:** `src/content/`. `master-profile.ts` is generated from the
  Master Profile and is the only source of truth on this side. `records.ts`
  is a view over it: the order the records meet a reader in, and the
  helpers the pages share.
* **Do not hand-edit `master-profile.ts`.** To change a fact, change the
  Master Profile and regenerate the module. Regeneration needs the private
  repository and runs on the maintainer's machine. The build reads only the
  committed module, so the site never depends on the private repository or
  on a deploy key.
* **Palette:** `src/content/palette.ts`. One palette, one constant.
* **Styles:** `src/styles/global.css`. The print sheet of the CV route is
  `src/styles/print.css`.
* **Pages:** `src/pages/`. Components: `src/components/`. Shared layout:
  `src/layouts/Base.astro`.
* **Vocabulary:** `GLOSSARY.md` holds the terms the site uses for itself.
  Use those words. Read `docs/adr/` before you change the hosting, the
  framework, the palette or the content pipeline.

---

## 5. Key rules

* **One script.** The scroll reveal observer in `src/layouts/Base.astro` is the
  only script on the site. No framework, no hydration islands, no theme
  switch, no variant switcher and no variant query parameter.
* **Colours come from the palette constant.** A component reads
  `var(--p-...)` and never names a colour itself.
* **Three font families only.** Archivo for display, Instrument Sans for body,
  Geist Mono for metadata.
* **Every page** carries a skip link, real landmarks, exactly one `h1`,
  ordered headings and visible focus rings.
* **Reduced motion.** The reveal observer does not install when the reader
  asks for reduced motion, and nothing on the site moves on its own.
* **Assets** live in `src/assets/` and are imported, so the build optimises them.
  The portrait in the hero is `src/assets/images/profile.jpg`, the source
  photograph. It is shown whole, cropped to a circle, so the background of the
  picture is part of the picture. Every photo names the frame it sits in in
  `src/content/images.ts`. The build crops the photograph to that frame, so the
  browser never enlarges a picture to fill its box.
* **The files a crawler reads** live in `public/` and are copied straight
  through: the robots file, the favicon set and the social card. The
  raster files are rendered from the mark with `npm run render:icons`, and
  the rendered files are committed.
* **The build is the gate.** `npm run build` runs the palette check, the type
  check, the build, the browser install and the rendered audits. A failure at
  any step fails the build, and a failed build does not deploy.
* **The rendered audits** live in `scripts/audit/`. They serve the built
  output over HTTP and drive Chromium over every route. They are the last
  step of the build, so a failed audit fails the build. The browser is the
  Chromium headless shell, installed into `.playwright-browsers/` with no
  root and no system packages. `npm run audit:proofs` proves every rule
  can fail. See `docs/audit.md`.

---

## 6. Style

* Write plain English. Use the everyday word for the thing.
* Keep sentences short. Use the active voice.
* Use a hyphen between clauses and a period between sentences.
* Do not use an em dash. Do not put a semicolon between clauses.
* Name the file, the command, the number and the unit. A reader has to be
  able to act on what you wrote.

### The type scale on the screen

Take the size of new text from this list. Do not ask.

* **16px or larger** for a sentence the reader reads. This is the floor.
  No sentence on a screen page is set below it.
* **18px** for the About section. It is the part a recruiter reads first.
* **15px** for a supporting note under a heading. It carries context, not
  the argument.
* **10px or 11px** for a label or a piece of metadata. Geist Mono, upper
  case, tracked. Never a sentence.

The floor comes from the accessibility guidance. 16px is the minimum size
for body text, and 18px is the size for text a person reads rather than
scans. The CV route is a document to print, not a screen page, so it keeps
its own scale at 11px to 15px.

If a new sentence does not fit this list, change the list and say why in
the commit message.

---

## Agent skills

### Issue tracker

Issues and specs live in this repo's GitHub Issues, driven through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repository root. See `docs/agents/domain.md`.

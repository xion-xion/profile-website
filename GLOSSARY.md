# Glossary

The words this site uses for itself. A term here means what it means here.
Where a term is defined somewhere else in the project, that place is named.

## The content

**Master Profile**
: The single source of truth for every fact the site publishes. It lives in
  the private profile repository, and the site never reads it. The generator
  there turns it into `src/content/master-profile.ts`, and every published
  fact carries the Master Profile line range it came from.

**Source Reference**
: The stable identifier a record carries. `E-01` to `E-14` for the client
  engagements, `P-01` for the commercial product, `V-01` to `V-05` for the
  other five. The letter prefix does not encode a category. The generator
  assigns the references from a registry in the Master Profile repository,
  so they are never renumbered. A record's slug is its reference in lower
  case. See `REFS` in `src/content/master-profile.ts`.

**Source Range**
: The one-based, inclusive range of Master Profile lines a fact came from.
  The site states it under the fact as `Master Profile lines 120-146`. The
  rule is in `LINE_RANGE_CONVENTION` and the wording is formatted in
  `src/content/format.ts`.

## The kinds of record

**Client Engagement**
: A record of client work delivered for E-Apaci Sdn Bhd. There are
  fourteen, `E-01` to `E-14`. Eleven were scoped, quoted and closed by the
  candidate, and all fourteen were delivered through commissioning and
  after-sales. See `recordGroups` in `src/content/master-profile.ts`.

**Paid Delivery**
: A record delivered for Precision Agriculture Robotics Sdn Bhd under a
  contract, at the scale of a client engagement. There are three, `V-01`,
  `V-02` and `V-04`. They sit in their own group, so a reader never
  mistakes paid work for a side project.

**Commercial Product**
: A product of the company rather than a client engagement. There is one,
  `P-01`, Energy Eye, which the candidate ran end to end as lead Project
  Manager and technical liaison.

**Personal Venture**
: Work the candidate started and ran himself, outside any client
  engagement. There are two, `V-03`, the SK3 Kyodai self-service laundry
  business, and `V-05`, the developer tooling. The three paid deliveries
  are not personal ventures, and the site keeps the two apart.

## The four attribution lines

Every record states four lines, and they are kept apart. The labels live in
`attributionLabels` in `src/content/master-profile.ts`, and
`src/pages/projects/[slug].astro` renders them in that order. The meanings
come from the per-stage sub-line rules of the profile schema in the Master
Profile repository.

**Personal**
: What the candidate did himself. Every stage of a record he owns carries
  this line.

**Specified**
: What the candidate defined, the spec, the architecture or the logic, but
  did not personally execute. The party that executed it is named.

**Delegated**
: What was given to a vendor or an external partner to deliver. The vendor
  is named. A tool or a deliverable named here does not appear under
  Personal.

**Assisted by**
: What an internal technician or a junior engineer supported without
  delivering a discrete piece of the work. This is the line that separates
  a colleague who helped from a vendor who delivered.

A record with nothing under Specified, Delegated or Assisted by says in one
line that the work was personal end to end, so no reader wonders what was
left out.

## The parts of the site

**Capability Track**
: One of the two tracks of the capability block on the landing page,
  "Systems and software" and "Hardware and product". Each entry names a
  record and shows one metric, that record's own. See `capabilityTracks` in
  `src/content/master-profile.ts` and `src/components/CapabilityBlock.astro`.

**Work Index**
: The question-led list on the landing page, under the heading "What are
  you hiring for". It holds four groups, each with a question and the
  records that answer it. It repeats the six client engagements of the
  Systems and software track, so a reader scanning either one finds the
  client record. See `workIndex` in `src/content/master-profile.ts` and
  `src/components/Landing.astro`.

**Detail Record**
: The page at `/projects/<slug>` for one record. It carries the problem, the
  four attribution lines, the results, the technologies, the team metrics
  where the record has them, and the source range. There are twenty, one
  for every record. See `src/pages/projects/[slug].astro`.

**CV Route**
: The page at `/cv`. It is a table of contents for the complete record: the
  twenty records in four groups, the summary, the years by domain, the
  experience, the roles, the education and the languages. Every record
  entry links to its detail record, so the route is never a second copy of
  the content. It carries the print sheet, so a reader who prints it gets a
  document. See `src/pages/cv.astro`.

**CV PDF**
: The downloadable document. The contact card and the CV route link to it,
  and the link renders only when the PDF asset is in the build, so a site
  built before the PDF exists shows no broken link. The PDF is not in the
  build yet. It is a separate artefact from the CV route, and the two may
  differ in layout but never in content. See `src/content/cv-download.ts`.

**Redirect Stub**
: The static site that keeps the old address alive, in its own repository
  and not in this one. Each of the twenty old paths carries a meta refresh
  and a visible fallback link to its new target, because GitHub Pages
  cannot issue a true HTTP redirect. The map of the twenty rows is copied
  into this repository as a fixture at `scripts/fixtures/redirect-map.json`.

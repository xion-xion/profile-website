# 0004. Publish the content from a generated module, not by hand

## Status

Accepted.

## Context

Every published fact has to come from the Master Profile, because the
candidate has to be able to defend every number on the site. The legacy
site printed figures the Master Profile does not support, and nothing tied
a figure on the page to the place it came from, so a change in the profile
had to be retyped by hand into the site and nothing stopped the two from
drifting apart.

The Master Profile lives in a private repository. The portfolio build has
to stay static, so it cannot read that repository while it builds.

## Decision

The private repository owns the Master Profile and the generator that reads
it. The generator emits one typed content module, and that module is
committed into this repository at `src/content/master-profile.ts`.

* The module holds the records, their metrics, their source ranges and the
  site copy.
* Every fact in the module carries the Master Profile line range it came
  from.
* The build reads only the committed module. The public build never
  reaches into the private repository.
* The module is generated. It is never hand-edited. A change to a fact is a
  change to the Master Profile, and the module is regenerated from it.
* The source references are assigned by the generator, from a registry that
  lives in the Master Profile repository next to the profile and the schema.
  The Master Profile carries no identifiers of its own, so the registry is
  the only place the mapping exists.

## Considered options

* **Let the build read the private repository.** Rejected. The portfolio
  build stays fully static. There is no deploy key and no build-time clone
  of the private repository, so the site can be built and deployed from
  this repository alone.
* **Write the facts into the site source by hand.** Rejected. The legacy
  site did that, and it drifted. Nothing on the site is transcribed by
  hand, so nothing on the site can drift from the source without the build
  failing.
* **Keep the generator in this repository.** Rejected. The generator lives
  in the Master Profile repository, next to the Master Profile and the
  schema that governs it, because that is where the schema lives. It is
  written in Python, matching the parser and the Fact Index scripts already
  in that repository.
* **Check that the module is current in the portfolio build.** Rejected.
  The staleness check lives in the Master Profile repository, because that
  is where the Master Profile is. Re-running the generator and comparing
  the result against the committed module fails when they differ. The
  portfolio repository's own check is narrower, because the content module
  is typed.
* **Emit JSON or YAML instead of a typed module.** Rejected. The generator
  emits one typed content module. Its exact filename is a choice the site
  source makes and not the generator, so the shape of the module is the
  site source's business.
* **Let the generator invent the source references.** Rejected. The
  references come from a registry in the Master Profile repository, so the
  mapping exists in one place, the references are stable and they are not
  renumbered.

## Consequences

* The generated module is committed, so the build needs nothing but this
  repository. Regeneration runs on the maintainer's machine and needs the
  private repository.
* The module holds no private path and no private repository name, because
  it is committed to a public repository. The Bursa Ops omission is marked
  by a comment in the module.
* The type check covers the module, so a missing field, a mistyped field
  or a reference to a record that does not exist fails the build before
  anything is served.
* `src/content/records.ts` is a view over the module. It holds the order a
  reader meets the records in and the helpers the pages share, and it
  states no fact of its own.
* The generator's own correctness is checked in the private repository,
  with a round trip that asserts every generated fact still matches the
  Master Profile at the line range it cites, and that re-running the
  generator produces no diff against the committed module.
* A change in the Master Profile reaches the site by running the generator
  and committing the module. The next build picks it up.

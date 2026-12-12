# 0001. Host the site on Cloudflare Pages and watch main

## Status

Accepted.

## Context

The portfolio was a Jekyll site on GitHub Pages, in a user-site repository
named after the account, so the source and the public address were the same
thing and could not be separated. The rebuild needed a place to publish, a
way to run the checks inside the hosting build, and a way to keep the old
address alive after the switch.

The hosting build image blocks root escalation, so a browser's system
libraries cannot be installed there and the Playwright dependency installer
cannot be used. The headless shell build needs fewer system libraries, so
the recipe is proved on the real build image before the cutover, using a
throwaway Pages project pointed at the production branch. A recipe that
cannot run must not be discovered when the old address is already down.

## Decision

The site is published on Cloudflare Pages.

* The Pages project is named `khairisam`, so the public address is
  `https://khairisam.pages.dev`.
* The project watches `main`, so a merge into `main` deploys the site.
* The build command is `npm run build` and the output directory is `dist`,
  set explicitly in the dashboard, because the platform default is a
  different directory name.
* The repository is renamed from `xion-xion.github.io` to `profile-website`.
  The account name stays, so the account still controls the old address.
* GitHub Pages is switched off on the renamed repository, so exactly one
  copy of the site is published.
* The old address is handed to a separate redirect stub repository, because
  GitHub Pages cannot issue a true HTTP redirect.
* Cloudflare Web Analytics is enabled. It sets no cookie and needs no
  consent banner.

The output directory is set rather than inherited, and the project name
follows a rule rather than a judgement. If `khairisam` is taken, the
project is created with the next free name in the sequence `khairisam`,
`khairisam-2`, `khairisam-3`, and the address is updated in the spec, in
every ticket that names it and in the redirect stub.

## Considered options

* **Stay on GitHub Pages.** Rejected. The repository name is tied to the
  account URL, so the source and the public address cannot be separated.
  GitHub Pages also cannot issue a true HTTP 301, so the old address would
  need a stub either way.
* **Buy a domain and serve the site from it.** Rejected. No domain is
  purchased and no DNS record is created.
* **Run the checks in a separate CI system before the deploy.** Rejected.
  A second system adds a second credential to the deploy path and
  something to bypass. The hosting provider holds the deploy credential
  and the checks run inside the same build, so a failed audit fails the
  build and a failed build does not deploy.
* **Inherit the output directory from the platform.** Rejected. The
  platform default is a different directory name, so the setting is
  written down instead of guessed.
* **Keep the legacy Jekyll site on GitHub Pages beside the new one.**
  Rejected. Exactly one copy of the site is published, so the old site is
  switched off once the new one is live.
* **Have the Pages project watch the `production` branch.** Rejected. One
  branch is watched, and it is the branch the merge lands on, so a merge
  into `main` deploys the site.

## Consequences

* The first deployment proves the whole chain. It only succeeds if the type
  check, the build and the audits all passed inside the hosting build.
* The old address is unavailable for the short window between the rename
  and the stub landing. The gap is accepted, because everything between the
  two is agent work.
* The redirect stub lives in another repository and is checked by its own
  ticket. This repository keeps a copy of the twenty-row map as a fixture
  at `scripts/fixtures/redirect-map.json`, so the link graph audit has
  something to check against.
* The deploy credential stays with Cloudflare in the git integration. The
  one-time operator token that creates the Pages project lives outside
  both repositories and is not part of the deploy path.
* The address lives in one place. `astro.config.mjs` carries
  `https://khairisam.pages.dev` as the site address, and the canonical URL
  and the sitemap are built from it.

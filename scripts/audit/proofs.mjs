#!/usr/bin/env node
/**
 * THE FAILURE PROOFS.
 *
 * A check that has never failed is a check that may never work. This
 * script breaks the site on purpose, builds it, runs one audit check,
 * reads what the check said, and puts the site back.
 *
 * Every rule the audits assert has a proof here. A proof that no longer
 * breaks the site is not a proof, so the proofs are run against the code
 * as it stands.
 *
 * The script refuses to run when the working tree carries changes under
 * `src/`, `public/`, `astro.config.mjs` or `scripts/fixtures/`, because
 * it restores those with git and it will not throw away work.
 *
 * Every proof builds the broken site into a folder of its own under
 * `.proofs/`, and the check runs against that folder. So a proof run and
 * a build run cannot fight over `dist/`.
 *
 * Usage: node scripts/audit/proofs.mjs [name ...]
 *
 * With no argument every proof runs. With the name of one proof, only
 * that proof runs.
 */
import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const out = fileURLToPath(new URL('../../.proofs/', import.meta.url));

/**
 * The proofs.
 *
 * Each one names the check it proves, and the edits that break the site.
 * The edits are matched once and once only, so a proof that no longer
 * lands on the code it was written for says so instead of breaking
 * something else.
 *
 * An edit is a file, the exact text to find and the text to write.
 *
 * The card image and the favicon set are PNGs, and a text edit cannot
 * change the size of a PNG. An edit whose replacement is a copy names
 * the file the bytes come from, so the proof writes the bytes of one
 * file over another. The text to find still has to match exactly once,
 * and the header chunk of a PNG is the guard such an edit uses.
 */
const PROOFS = [
  {
    name: 'contrast-contrast',
    check: 'contrast',
    edits: [['src/content/palette.ts', "'--p-body2': '#525252',", "'--p-body2': '#c9c9c9',"]],
  },
  {
    name: 'contrast-photo',
    check: 'contrast',
    edits: [
      [
        'src/components/Landing.astro',
        '    <div class="relative mx-auto w-full max-w-[1600px] px-5 pb-12 sm:px-10 sm:pb-16 md:pt-24">',
        '    <div class="relative mx-auto w-full max-w-[1600px] bg-[linear-gradient(to_right,#161616,#161616)] px-5 pb-12 sm:px-10 sm:pb-16 md:pt-24">',
      ],
    ],
  },
  {
    name: 'accessibility-alt',
    check: 'accessibility',
    edits: [['src/components/Photo.astro', 'alt={item.alt}', 'alt=""']],
  },
  {
    name: 'accessibility-focus',
    check: 'accessibility',
    edits: [['src/styles/global.css', 'outline: 3px solid currentColor;', 'outline: none;']],
  },
  {
    name: 'accessibility-skip',
    check: 'accessibility',
    edits: [
      [
        'src/layouts/Base.astro',
        '<a class="skip-link" href="#main">',
        '<a class="skip-link" href="#top">',
      ],
    ],
  },
  {
    name: 'accessibility-h1',
    check: 'accessibility',
    edits: [
      [
        'src/components/Landing.astro',
        '            Khairi Samsudin\n          </h1>',
        '            Khairi Samsudin\n          </h1>\n          <h1 class="font-archivo text-3xl">A second heading</h1>',
      ],
    ],
  },
  {
    name: 'accessibility-heading',
    check: 'accessibility',
    edits: [
      [
        'src/components/CapabilityBlock.astro',
        '<h3 class="font-archivo text-[1.6rem] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance sm:text-[2rem]">\n              {track.label}\n            </h3>',
        '<h4 class="font-archivo text-[1.6rem] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance sm:text-[2rem]">\n              {track.label}\n            </h4>',
      ],
    ],
  },
  {
    name: 'accessibility-landmark',
    check: 'accessibility',
    edits: [['src/components/Landing.astro', '<nav aria-label="Primary" class="ml-auto">', '<nav class="ml-auto">']],
  },
  {
    name: 'keyboard-order',
    check: 'keyboard',
    edits: [
      [
        'src/components/Landing.astro',
        '              href="/cv"\n            >\n              Full CV',
        '              href="/cv"\n              tabindex="1"\n            >\n              Full CV',
      ],
    ],
  },
  {
    name: 'keyboard-broken-link',
    check: 'keyboard',
    edits: [['src/components/PageHeader.astro', "href: '/#contact'", "href: '/nowhere'"]],
  },
  {
    name: 'keyboard-inert',
    check: 'keyboard',
    edits: [
      [
        'src/components/Landing.astro',
        '<section id="work" class="border-t border-[color:var(--p-border)]">',
        '<section id="work" inert class="border-t border-[color:var(--p-border)]">',
      ],
    ],
  },
  {
    name: 'responsive-clip',
    check: 'responsive',
    edits: [
      [
        'src/components/CapabilityBlock.astro',
        '<section data-reveal>',
        '<section data-reveal class="min-w-0 overflow-hidden">',
      ],
      [
        'src/components/CapabilityBlock.astro',
        '<h4 class="font-archivo mt-1.5',
        '<h4 class="font-archivo whitespace-nowrap mt-1.5',
      ],
    ],
  },
  {
    name: 'responsive-overflow',
    check: 'responsive',
    edits: [
      [
        'src/pages/cv.astro',
        'class="font-instrument text-[14px] font-semibold hover:text-[color:var(--p-accent)]"',
        'class="font-instrument whitespace-nowrap text-[14px] font-semibold hover:text-[color:var(--p-accent)]"',
      ],
    ],
  },
  {
    name: 'header-clearance-hero',
    check: 'header-clearance',
    edits: [
      [
        'src/components/Landing.astro',
        'max-w-[1600px] px-5 pb-12 sm:px-10 sm:pb-16 md:pt-24',
        'max-w-[1600px] px-5 pb-12 sm:px-10 sm:pb-16',
      ],
    ],
  },
  {
    name: 'content-bursa',
    check: 'content',
    edits: [
      [
        'src/pages/cv.astro',
        '          {allRecords.length} records in four groups. Every entry links to its full record.\n        </p>',
        '          {allRecords.length} records in four groups. Every entry links to its full record.\n        </p>\n        <p>Bursa Ops</p>',
      ],
    ],
  },
  {
    name: 'content-cv-set',
    check: 'content',
    edits: [
      [
        'src/pages/cv.astro',
        'group.records.map((record) => (',
        "group.records.filter((entry) => entry.slug !== 'e-01').map((record) => (",
      ],
    ],
  },
  {
    name: 'content-extra-record',
    check: 'content',
    edits: [['src/content/master-profile.ts', '    refs: ["e-04", "e-12"],', '    refs: ["e-04", "e-12", "e-11"],']],
  },
  {
    name: 'content-systems-track',
    check: 'content',
    edits: [
      [
        'src/content/master-profile.ts',
        '      {\n        ref: "E-14",\n        slug: "e-14",\n        metric: {\n          value: "30% to 100%",\n          label: "preventive maintenance compliance across 14 press machines",\n          source: { start: 392, end: 428 },\n        },\n      },\n',
        '',
      ],
    ],
  },
  {
    name: 'content-omission',
    check: 'content',
    edits: [
      [
        'src/content/master-profile.ts',
        'export const omittedRecords: readonly string[] = ["Bursa Ops"];',
        'export const omittedRecords: readonly string[] = ["Another Project"];',
      ],
    ],
  },
  {
    name: 'facts-row',
    check: 'facts',
    edits: [
      [
        'src/pages/cv.astro',
        '                <dd class="font-geist tabular-nums" data-value>\n                  {row.value}\n                </dd>',
        '                <dd class="font-geist tabular-nums" data-value>\n                  {row.value}0\n                </dd>',
      ],
    ],
  },
  {
    name: 'facts-range',
    check: 'facts',
    edits: [['src/pages/cv.astro', '          {sourceRanges(summary.sources)}', '          Master Profile']],
  },
  {
    name: 'facts-metric',
    check: 'facts',
    edits: [
      [
        'src/components/CapabilityBlock.astro',
        '                      {entry.metric.value}\n',
        '                      {entry.metric.value}0\n',
      ],
    ],
  },
  {
    name: 'facts-hero',
    check: 'facts',
    edits: [
      [
        'src/content/master-profile.ts',
        '    {\n      value: "600+",\n      label: "devices and data points on one monitoring system, across two plants",\n      source: { start: 73, end: 73 },\n    },',
        '    {\n      value: "900+",\n      label: "devices and data points on one monitoring system, across two plants",\n      source: { start: 73, end: 73 },\n    },',
      ],
    ],
  },
  {
    name: 'content-incident',
    check: 'content',
    edits: [
      ['src/pages/cv.astro', '  headline,\n  jobTitle,', '  headline,\n  incident,\n  jobTitle,'],
      [
        'src/pages/cv.astro',
        '        <p class="font-instrument mt-2 text-[13px] text-[color:var(--p-body2)]">\n          {allRecords.length} records in four groups.',
        '        <h2 class="font-archivo text-2xl">{incident.title.text}</h2>\n        <p class="font-instrument mt-2 text-[13px] text-[color:var(--p-body2)]">\n          {allRecords.length} records in four groups.',
      ],
    ],
  },
  {
    name: 'content-narrative',
    check: 'content',
    edits: [
      ['src/pages/cv.astro', '  headline,\n  jobTitle,', '  headline,\n  incident,\n  jobTitle,'],
      [
        'src/pages/cv.astro',
        '        <p class="font-instrument mt-2 text-[13px] text-[color:var(--p-body2)]">\n          {allRecords.length} records in four groups.',
        '        <p class="font-instrument mt-2 text-[13px] text-[color:var(--p-body2)]">{incident.problem?.text}</p>\n        <p class="font-instrument mt-2 text-[13px] text-[color:var(--p-body2)]">\n          {allRecords.length} records in four groups.',
      ],
    ],
  },
  {
    name: 'optional-problem',
    check: 'optional',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        '        (record.problem || record.problemParts.length > 0) && (',
        '        true && (',
      ],
    ],
  },
  {
    name: 'optional-end',
    check: 'optional',
    edits: [
      [
        'src/content/master-profile.ts',
        'period: { text: "Dec 2025 - Present", source: { start: 868, end: 868 } },',
        'period: { text: "Dec 2025 - Dec 2026", source: { start: 868, end: 868 } },',
      ],
    ],
  },
  {
    name: 'motion-reveal',
    check: 'motion',
    edits: [
      ['src/layouts/Base.astro', 'if (reduced.matches) {', 'if (false) {'],
      [
        'src/styles/global.css',
        '  [data-reveal] {\n    opacity: 1;\n    transform: none;\n  }\n}',
        '}',
      ],
    ],
  },
  {
    name: 'motion-animation',
    check: 'motion',
    edits: [
      [
        'src/styles/global.css',
        '/* Every focusable element keeps a visible focus ring. */',
        '@keyframes audit-spin {\n  from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }\n}\n\n.proof-landing {\n  animation: audit-spin 1s linear infinite !important;\n}\n\n/* Every focusable element keeps a visible focus ring. */',
      ],
    ],
  },
  {
    name: 'details-source',
    check: 'details',
    edits: [['src/pages/projects/[slug].astro', 'Source: {sourceRange(record.source)}', 'Source: Master Profile']],
  },
  {
    name: 'details-next',
    check: 'details',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        '                <li>\n                  <p class="font-geist text-[10px] tracking-[0.2em] text-[color:var(--p-muted)] uppercase">\n                    Next\n                  </p>\n                  <a\n                    class="font-archivo mt-2 block text-lg leading-snug font-bold tracking-tight hover:text-[color:var(--p-accent)]"\n                    href={detailPath(next.slug)}\n                  >\n                    {next.displayTitle.text}\n                  </a>\n                </li>\n',
        '',
      ],
    ],
  },
  {
    name: 'details-heading',
    check: 'details',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        '            {record.displayTitle.text}\n          </h1>',
        '            {record.title.text}\n          </h1>',
      ],
    ],
  },
  {
    name: 'links-missing',
    check: 'links',
    edits: [
      [
        'src/components/Landing.astro',
        'is on the <a class="underline underline-offset-4 hover:text-[color:var(--p-accent)]" href="/cv">CV page</a>.',
        'is on the <a class="underline underline-offset-4 hover:text-[color:var(--p-accent)]" href="/cv">CV page</a> and <a href="/nowhere">nowhere</a>.',
      ],
    ],
  },
  {
    name: 'links-anchor',
    check: 'links',
    edits: [
      [
        'src/components/Landing.astro',
        'is on the <a class="underline underline-offset-4 hover:text-[color:var(--p-accent)]" href="/cv">CV page</a>.',
        'is on the <a class="underline underline-offset-4 hover:text-[color:var(--p-accent)]" href="/cv">CV page</a> and <a href="#nowhere">nowhere</a>.',
      ],
    ],
  },
  {
    name: 'seo-card',
    check: 'seo',
    edits: [['src/layouts/Base.astro', '    <meta property="og:title" content={title} />\n', '']],
  },
  {
    name: 'seo-person',
    check: 'seo',
    edits: [['src/content/seo.ts', '    name: contact.name.text,', "    name: 'Someone else',"]],
  },
  {
    name: 'seo-favicon',
    check: 'seo',
    edits: [
      [
        'src/content/seo.ts',
        "export const favicons: readonly Favicon[] = [\n  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },\n  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },\n  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },\n];",
        'export const favicons: readonly Favicon[] = [];',
      ],
    ],
  },
  {
    name: 'findability-robots',
    check: 'findability',
    edits: [['public/robots.txt', 'Allow: /', 'Disallow: /']],
  },
  {
    name: 'findability-sitemap',
    check: 'findability',
    edits: [['astro.config.mjs', '  integrations: [sitemap()],', '  integrations: [],']],
  },
  {
    name: 'wrapping-email',
    check: 'wrapping',
    edits: [
      [
        'src/components/ContactCard.astro',
        'font-bold tracking-tight break-all text-[color:var(--p-inkText)]',
        'font-bold tracking-tight whitespace-nowrap text-[color:var(--p-inkText)]',
      ],
    ],
  },
  {
    name: 'accessibility-main',
    check: 'accessibility',
    edits: [
      [
        'src/components/Landing.astro',
        '  </main>\n\n  <footer id="contact"',
        '  </main>\n\n  <main id="extra-main"></main>\n\n  <footer id="contact"',
      ],
    ],
  },
  {
    name: 'accessibility-banner',
    check: 'accessibility',
    edits: [
      ['src/components/Landing.astro', '  <header\n    class:list={[\n', '  <div\n    class:list={[\n'],
      ['src/components/Landing.astro', '  </header>\n\n  <section id="top"', '  </div>\n\n  <section id="top"'],
    ],
  },
  {
    name: 'header-clearance-portrait',
    check: 'header-clearance',
    edits: [
      [
        'src/components/Landing.astro',
        'imgClass="h-[clamp(180px,24vw,340px)] w-[clamp(180px,24vw,340px)] max-lg:h-[220px] max-lg:w-[220px] rounded-full object-cover"',
        'imgClass="h-[clamp(180px,24vw,340px)] w-[clamp(180px,24vw,340px)] max-lg:h-[220px] max-lg:w-[220px] rounded-full object-cover -mt-12"',
      ],
    ],
  },
  {
    name: 'header-clearance-float',
    check: 'header-clearance',
    edits: [
      [
        'src/components/Landing.astro',
        'md:absolute md:inset-x-0 md:top-0 md:border-b-0',
        'md:relative md:inset-x-0 md:top-0 md:border-b-0',
      ],
    ],
  },
  {
    name: 'facts-detail-metric',
    check: 'facts',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        '<span data-metric-value>{record.metric.value}</span>',
        '<span data-metric-value>{record.metric.value}0</span>',
      ],
    ],
  },
  {
    name: 'details-previous',
    check: 'details',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        '                <li>\n                  <p class="font-geist text-[10px] tracking-[0.2em] text-[color:var(--p-muted)] uppercase">\n                    Previous\n                  </p>\n                  <a\n                    class="font-archivo mt-2 block text-lg leading-snug font-bold tracking-tight hover:text-[color:var(--p-accent)]"\n                    href={detailPath(previous.slug)}\n                  >\n                    {previous.displayTitle.text}\n                  </a>\n                </li>\n',
        '',
      ],
    ],
  },
  {
    name: 'details-chain',
    check: 'details',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        'const next = allRecords[(index + 1) % total];',
        "const next = record.slug === 'e-01' ? record : allRecords[(index + 1) % total];",
      ],
    ],
  },
  {
    name: 'links-redirect',
    check: 'links',
    edits: [
      [
        'scripts/fixtures/redirect-map.json',
        '{ "from": "/projects/project-laundry.html", "to": "/projects/v-03" }',
        '{ "from": "/projects/project-laundry.html", "to": "/projects/v-99" }',
      ],
    ],
  },
  {
    name: 'links-pdf',
    check: 'links',
    edits: [
      [
        'src/content/cv-download.ts',
        "{ href: pdfs[0].default, filename: 'Khairi-Samsudin-CV.pdf' }",
        "{ href: '/nowhere.pdf', filename: 'Khairi-Samsudin-CV.pdf' }",
      ],
    ],
  },
  {
    name: 'wrapping-figure',
    check: 'wrapping',
    edits: [
      [
        'src/components/CapabilityBlock.astro',
        'class="font-geist font-bold tabular-nums text-[color:var(--p-text)]"',
        "class:list={[\n                        'font-geist font-bold tabular-nums text-[color:var(--p-text)]',\n                        entry.slug === 'e-12' && 'inline-block w-24 whitespace-nowrap',\n                      ]}",
      ],
    ],
  },
  {
    name: 'wrapping-product',
    check: 'wrapping',
    edits: [
      [
        'src/pages/projects/[slug].astro',
        '<div class="lg:col-span-4 lg:col-start-9">',
        '<div class="min-w-0 overflow-hidden lg:col-span-4 lg:col-start-9">',
      ],
      [
        'src/pages/projects/[slug].astro',
        '{record.technologies.map((fact) => <li>{fact.text}</li>)}',
        "{record.technologies.map((fact) => <li class={record.slug === 'e-14' ? 'whitespace-nowrap' : ''}>{fact.text}</li>)}",
      ],
    ],
  },
  {
    name: 'seo-twitter',
    check: 'seo',
    edits: [
      [
        'src/layouts/Base.astro',
        '<meta name="twitter:card" content="summary_large_image" />',
        '<meta name="twitter:card" content="summary" />',
      ],
    ],
  },
  {
    name: 'seo-card-image',
    check: 'seo',
    edits: [['public/og-card.png', 'IHDR', { copy: 'public/favicon-32.png' }]],
  },
  {
    name: 'findability-sitemap-routes',
    check: 'findability',
    edits: [
      [
        'astro.config.mjs',
        '  integrations: [sitemap()],',
        "  integrations: [sitemap({ filter: (page) => !/\\/projects\\/e-01\\/?$/.test(page) })],",
      ],
    ],
  },
  {
    name: 'findability-favicon-size',
    check: 'findability',
    edits: [['public/favicon-32.png', 'IHDR', { copy: 'public/apple-touch-icon.png' }]],
  },
  {
    name: 'findability-mark-colour',
    check: 'findability',
    edits: [['public/favicon.svg', 'fill="#0f62fe"', 'fill="#ff00ff"']],
  },
];

/**
 * Puts the site back.
 *
 * The proofs break the site in the folders it is built from, and the
 * folders are restored with git, so a proof never leaves a broken site
 * behind. The redirect fixture is restored with them, because the link
 * graph audit reads it and a proof can break it too.
 */
function restore() {
  execSync('git checkout -- src/ public/ astro.config.mjs scripts/fixtures/', { cwd: repo });
}

function verdict(output) {
  const lines = output.split('\n');
  const start = lines.findIndex((line) => line.startsWith('FAIL'));
  if (start === -1) return { headline: 'no failure', detail: '' };
  // The route of a failure is indented by eight spaces and the message by
  // ten, so the message is the deeper of the two.
  const detail = lines.slice(start + 1).find((line) => /^ {10}\S/.test(line)) ?? '';
  return { headline: lines[start].trim(), detail: detail.trim() };
}

// The tree must be clean, because the script restores the folders it
// breaks with git.
const dirty = execSync(
  'git status --porcelain -- src/ public/ astro.config.mjs scripts/fixtures/',
  { cwd: repo, encoding: 'utf8' },
).trim();
if (dirty) {
  console.log('The working tree carries changes under src/, public/, astro.config.mjs or scripts/fixtures/.');
  console.log('The proofs restore those with git, so they will not run over unsaved work.');
  console.log('Commit or stash the changes and run them again.');
  process.exit(1);
}

mkdirSync(out, { recursive: true });

const asked = process.argv.slice(2);
const proofs = asked.length === 0 ? PROOFS : PROOFS.filter((proof) => asked.includes(proof.name));
if (proofs.length === 0) {
  console.log(`No proof is called ${asked.join(', ')}.`);
  process.exit(2);
}

console.log(`\n=== ${proofs.length} failure proofs ===\n`);
console.log('Every proof breaks the site on purpose, builds it into a folder of its own,');
console.log('runs one check against that folder and puts the site back.\n');

const summary = [];

for (const proof of proofs) {
  restore();

  let broken = null;
  for (const [file, from, to] of proof.edits) {
    const path = `${repo}${file}`;
    const text = readFileSync(path, 'utf8');
    const count = text.split(from).length - 1;
    if (count !== 1) {
      broken = `the mutation does not match exactly once in ${file} (found ${count})`;
      break;
    }
    // A copy writes the bytes of one file over another, which is the
    // only way to change the size of a PNG.
    if (typeof to === 'object' && to.copy) {
      writeFileSync(path, readFileSync(`${repo}${to.copy}`));
      continue;
    }
    writeFileSync(path, text.replace(from, to));
  }

  if (broken) {
    summary.push([proof.name, 'NOT A PROOF', broken]);
    console.log(`${proof.name.padEnd(22)} NOT A PROOF. ${broken}`);
    restore();
    continue;
  }

  // The broken site is built into a folder of its own under .proofs/, so
  // the proof and a running build never write to the same place.
  const dist = `.proofs/${proof.name}/dist`;
  rmSync(`${repo}${dist}`, { recursive: true, force: true });

  let buildLog = '';
  try {
    buildLog = execFileSync('npx', ['astro', 'build', '--outDir', dist], {
      cwd: repo,
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (error) {
    buildLog = `${error.stdout ?? ''}${error.stderr ?? ''}`;
  }

  if (buildLog.includes('[ERROR]')) {
    writeFileSync(`${out}${proof.name}.build.log`, buildLog);
    summary.push([proof.name, 'NOT A PROOF', 'the build failed']);
    console.log(`${proof.name.padEnd(22)} NOT A PROOF. The build failed, so the check never ran.`);
    restore();
    continue;
  }

  let output = '';
  try {
    output = execFileSync('node', ['scripts/audit.mjs', proof.check], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, AUDIT_DIST: dist },
    });
  } catch (error) {
    output = String(error.stdout ?? '');
  }

  writeFileSync(`${out}${proof.name}.txt`, output);

  const { headline, detail } = verdict(output);
  summary.push([proof.name, headline, detail]);
  console.log(`${proof.name.padEnd(22)} ${headline}`);
  if (detail) console.log(`${' '.repeat(23)}${detail}`);

  restore();
}

writeFileSync(`${out}summary.tsv`, summary.map((row) => row.join('\t')).join('\n') + '\n');
console.log(`\nThe output of every proof is in ${out}\n`);

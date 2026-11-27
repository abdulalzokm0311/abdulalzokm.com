# CLAUDE.md

Abdul Alzokm's portfolio. Live at https://abdulalzokm.com, deployed on Vercel
from `main`.

Hand-coded to replace a Framer site, so the point of it is that it does not
look like a template. Read the voice and design rules below before writing
any copy or any component.

## Commands

```bash
npm run dev        # localhost:3000
npm run verify     # production build into .next-verify, leaves .next alone
npm run typecheck  # tsc --noEmit
```

**Run `npm run verify` before every push.** It has already caught a dependency
upgrade that typechecked cleanly and then died prerendering. A clean local
build is a near guarantee of a clean Vercel build: the same commit was tested
from a fresh clone with `npm ci` and matched.

`npm run lint` exists but there is no ESLint config, so it drops into an
interactive setup prompt. Do not call it in a non-interactive session.

## Stack, and the parts that are not obvious

- Next.js 15 App Router, React 19, TypeScript, everything under `src/`.
- **Tailwind v4, CSS-first.** The theme is an `@theme` block in
  `src/app/globals.css`. There is no `tailwind.config.ts` and adding one is
  not how you change tokens. Utilities compile to `var(--color-*)`, which is
  what lets each case study re-theme itself.
- Tailwind v4 sets the standalone `translate` CSS property for `translate-x-*`,
  not `transform`. `getComputedStyle(el).transform` reads `none` while
  `translate` holds the value. Measure the right one.
- MDX through `next-mdx-remote/rsc` with `gray-matter` for frontmatter.
- Motion v12, imported from `motion/react`.
- `distDir` is `process.env.BUILD_DIR || ".next"`, which is how `verify`
  builds without disturbing a running dev server.

## Content

Case studies are MDX files in `content/projects/`, parsed by
`src/lib/projects.ts`. Adding one needs no code: drop in a file with
frontmatter and the home grid, the index, the sitemap and the prev/next links
all pick it up.

- `published: false` removes a study from the site completely, including its
  route, while keeping it in the repo.
- `order` sets position, lower first.
- `aspect` on an image must match the file's real ratio. Several were wrong
  because they were copied from pre-resize originals.

Site-wide copy is in `src/content/`: `site.ts` (identity, nav, hero
statements, tools ticker), `about.ts`, `experience.ts`, `education.ts`,
`testimonials.ts`.

## The password gate

Two RBC studies are gated because the work is internal and pre-launch.
`src/lib/case-study-lock.ts`, `src/middleware.ts`, `src/app/unlock/`.

- It runs in **middleware**, before any HTML is sent. A client-side reveal
  would ship the whole page and hide it with JavaScript.
- **Web Crypto only, never `node:crypto`.** Middleware is edge runtime.
- The cookie is not the password. It is an expiry stamped with an HMAC of the
  password, so changing the password invalidates every cookie already issued.
  Session cookie, thirty minute window on top.
- **It fails closed.** No `CASE_STUDY_PASSWORD` means nobody gets in, not
  everybody. If both studies are locked to you, that variable is missing.
- **Gated images must skip the image optimiser.** The optimiser does not read
  `/public` from disk, it makes its own HTTP request back to the server, and
  that request carries no cookies, so middleware turns it away and it gets an
  HTML redirect where it expected an image. Any component rendering a gated
  image passes `unoptimized={mustSkipOptimizer(src)}`. Do not whitelist the
  internal fetch on a header: any header a server can set, a client can forge.
- `PUBLIC_ASSETS` matches the filename **without its extension**, so
  re-encoding the public device mockup cannot silently re-lock it.

## Things that have already gone wrong

- **`blockJS: false` in `src/app/projects/[slug]/page.tsx` is load-bearing.**
  next-mdx-remote 6 strips every `{expression}` in MDX by default, which is
  its fix for GHSA-g4xw-jxrg-5f6m. Components here take their data through
  expression props, as in `<ChangeList items={[...]} />`, so on the default
  they receive nothing and the build dies with "Cannot read properties of
  undefined". `blockDangerousJS` stays at its default so eval, Function,
  process and require remain blocked. If this site ever renders MDX it did not
  author, that flag has to come back on.
- **Inline styles apply at every breakpoint.** `PhotoScatter` set each photo's
  `left`/`top`/`width` inline for the lg scatter canvas, which squeezed them
  to about 20px wide on a phone. Breakpoint-specific geometry goes through CSS
  custom properties read by `lg:` utilities.
- **`NEXT_PUBLIC_SITE_URL` must include the protocol.** `metadataBase` does
  `new URL(site.url)`, so a bare hostname throws `TypeError: Invalid URL` and
  fails the build at "Collecting page data".
- **`ImageSlot`'s `backdrop` is opt-in for a reason.** With `object-contain`,
  a slot whose declared aspect does not match its file letterboxes, and a
  panel behind it shows as coloured bars. Only pass it where the ratio is
  known exact. Case study screenshots do not qualify.

## Voice and design rules

These are Abdul's, and they are not negotiable.

- **Never invent metrics, research findings, user quotes, personas, pain
  points or project outcomes.** If a number is not real, it does not go in.
- **Designer first, then researcher.** Any description of what he does leads
  with the design.
- Plain and human. No em dashes, no AI filler, no over-polished marketing
  voice.
- Motion has to communicate something. Decoration for its own sake is out.
- Editorial over generic. Make it feel authored.

Avoid the house style of an AI-generated site: purple, blue or violet
gradients, gradient text, glowing orbs and radial glows, glassmorphism and
backdrop blur, everything in a rounded card, bento grids, a pill container
around every label, generic three-column feature grids, line icons
everywhere, a floating glass nav, fade-up-on-scroll on everything, parallax
for "premium" feel, huge type for its own sake.

Not a SaaS landing page either: no Hero, Features, Bento, Testimonials, CTA,
Footer march.

## Deployment

Push to `main` and Vercel builds it, usually one to five minutes. There is no
`vercel.json` and none is needed.

Vercel's **Redeploy button re-runs the same commit** and does not pick up new
pushes. To ship new work, push and look for a deployment carrying that commit.

Environment variables live in the Vercel dashboard:

- `CASE_STUDY_PASSWORD` gates both RBC studies.
- `NEXT_PUBLIC_SITE_URL` is `https://abdulalzokm.com` and feeds the sitemap,
  canonicals and link previews.

Locally the same values go in `.env.local`, which is gitignored. Copy
`CASE_STUDY_PASSWORD` from Vercel rather than guessing.

The apex serves the site and `www` redirects to it. Keep that direction: the
canonicals and sitemap are built from the apex.

## Known outstanding

- **Next 16 upgrade.** Clears the last three advisories, postcss and sharp,
  both reached through Next itself. A real migration, not a bump.
- Three of the four hero statements in `site.ts` are still placeholder copy.
  There is a TODO on them.
- Orphaned `features-built.png` and `final-screens.png` in
  `public/projects/roomin/`.
- `coverUrl` frontmatter field is read by the loader and never set.
- `.env.local.example` lists `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and
  `CONTACT_FROM_EMAIL`, which no code reads.
- No ESLint config.

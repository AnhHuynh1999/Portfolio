# Research: Site SEO

All findings are from 2026-12-03. "Trial" means a throwaway server render of the real components, run outside the repo. Documentation quotes were read through a fetch tool, and points the docs did not settle are marked.

## R1: Readable HTML without scripts (FR-001, FR-002)

- **Decision**: render every public page to HTML at build time with React's own `renderToString`.
  - `src/entry-server.tsx` exports the page list and the render function.
  - `vite build --ssr` bundles it into `dist-ssr/` (already in `.gitignore`).
  - `scripts/prerender.mjs` writes the HTML files, `sitemap.xml` and `robots.txt` into `dist/`.
- **Rationale**: no new dependency, and the page list comes from `PROJECTS`, so a new project needs no extra step.
- **Trial result**: 32 of 32 pages rendered. `<main>` holds 289–4,971 characters of text. Every image URL matched a file in the browser build.
- **Details the trial settled**:
  - Use `ssr.noExternal: true`. It was the only mode that ran in the trial. The other mode failed on module lookup because the trial output was outside the repo, so it was not properly tested.
  - A real SSR build is needed. Today's plugin uses `ssrLoadModule`, which returns `/src/assets/...` image URLs that do not exist in production.
  - The trial had to patch three places that touch the browser while rendering: `app.context.tsx`, `i18n.ts` and `animation-lottie.tsx`.
- **Replaces**: the `previewPages()` plugin in `vite.config.ts`, which only rewrote meta tags.
- **Alternatives**: a headless browser at build time (heavy and fragile on Vercel); moving to Next.js or React Router framework mode (a rewrite); `vite-react-ssg` (a new dependency for about 100 lines).

## R2: Hydrate instead of rendering again (US1.5, SC-007)

- **Decision**: `hydrateRoot` when `#root` already holds an element, otherwise `createRoot` (dev server, not-found page, personal pages).
- **Rationale**: rendering again replaces the whole page, which the browser counts as new main content. See R3.
- **Rule**: the first browser render must equal the build render. One small hook, `useClientValue(get, serverValue)`, built on `useSyncExternalStore`, covers these cases:

  | Place | Value at build time |
  |---|---|
  | Theme (`app.context.tsx`) | `dark` |
  | Reduced motion (`hero.left.tsx`, `introduction/index.tsx`, `animation-lottie.tsx`) | `true`, so the hero role is plain text without scripts |
  | Footer year | empty; the year appears once scripts run, so a new year never mismatches |
  | GitHub section (live data) | not rendered |

- **Theme flash**: an inline script in `<head>` sets `data-bs-theme` from the saved choice before the first paint. The navbar's own `data-bs-theme` attribute is removed so it follows `<html>`. Only the sun/moon icon waits for scripts.
- **Filtered links**: for `/project?category=` or `?tech=`, the inline `<head>` script marks `<html data-filtered>`, and an inline style hides `#root`. `main.tsx` empties it and renders fresh, so visitors never see an unfiltered list first and nothing mismatches. A script placed after `#root` could run after the browser has already painted part of the list.
- **Routes**: the installed React Router (7.2.0) starts un-initialised when a matched route is `lazy`, which would mismatch. Project, detail and About become normal imports. Their chunks total about 6.5 KB uncompressed. The love page stays lazy.

## R3: Home speed (SC-007: main content within 2.5 s)

Measured locally with Lighthouse 12 mobile, `--throttling-method=devtools`, the method closest to the one behind the 4.5 s figure. Median of 3 runs. Each row adds to the one above.

| Variant | First content | Main content (LCP) |
|---|---|---|
| Current build | 4.7 s | 4.7 s |
| + prerendered HTML | 3.4 s | 4.3 s |
| + logo of about 8 KB instead of 370 KB | 3.3 s | 3.4 s |
| + app script at low priority | 3.1 s | 3.2 s |
| + CSS inlined in the HTML | 1.7 s | 2.8 s |
| Same, app script blocked | 1.7 s | 1.7 s |

- **Decision**: do all four, plus hydration (R2).
- **Reading**: prerendering alone does not reach 2.5 s. The last two rows show the remaining 1.1 s comes from the app script, which in the trial replaced the page. Hydration keeps the elements, so about 1.7 s is **expected but not yet measured**.
- **Logo**: `src/assets/logo.png` and `public/favicon.png` are the same 1024×1024 JPEG (370 KB) with a `.png` name, and the header shows it at 42 px. Replace both with a real 192×192 PNG.
- **Inlined CSS cost**: about 38 KB compressed in each HTML file, not cached between full page loads. Moving between pages inside the app does not reload it.
- **If still above 2.5 s**: add `content-visibility: auto` to Home sections below the first. It reached 1.5 s in 2 of 3 runs (2.9 s in the third), but it can disturb "scroll to experience", so it is a fallback only.
- **Caution**: Lighthouse's default simulated mode on localhost reported 4.2–8.2 s for the same prototypes, probably because it counts scripts that finish before the first paint. Judge SC-007 on the live site with the method above.

## R4: English addresses (FR-016 to FR-018)

- **Decision**: one router with `basename: '/en'` for English and `'/'` for Vietnamese, chosen from the address when the page loads. `i18n` gets its language the same way and no longer reads or writes `localStorage.lang`.
- **Rationale**: `basename` prefixes every `Link`, `NavLink` and `navigate()` automatically. The trial's English Home linked to `/en`, `/en/project` and `/en/about` with no component changed, so the existing internal links need no edits.
- **Switching language** is a normal link (`<a href>`) to the other address with the query and hash kept. It loads the page again, which is acceptable because both versions are ready-made HTML. `renderMenuOnMount` keeps both links in the HTML without scripts.
- **Personal pages** are only registered for Vietnamese, so `/en/love` shows the not-found screen.
- **English completeness**: the trial scanned all 16 English pages. The only Vietnamese left besides proper names is the known sentence at `about/index.tsx:104`.
- **Alternatives**: an optional `/:lang?` route segment (every link needs a prefix helper); redirecting by saved choice (rejected in the spec).

## R5: Real "not found" answers (FR-004, FR-005)

- **Decision**: delete `vercel.json` (its only content is the catch-all rewrite) and ship `dist/404.html`.
- **Evidence** ([Vercel custom 404 pages](https://vercel.com/docs/routing/custom-404-pages)): Vercel serves `404.html` "with a `404` status code for every request that doesn't match another file and doesn't start with `/api`", and never serves it when a catch-all rewrite exists.
- `404.html` is the empty app shell with `noindex`. Scripts pick the language from the address, so one file covers `/en` too. The docs do not mention nested 404 files, so none are used.
- `/love`, `/crush` and `/to-tinh` get the same shell as real files, so they answer 200 with `noindex`.
- They stay out of `robots.txt`: blocking them there would name them and stop search engines from seeing `noindex`.

## R6: Preferred address (FR-006, FR-012, FR-015)

- **Decision**: `<link rel="canonical">` in each HTML file, built from `SITE_URL` (default in `scripts/prerender.mjs`).
- **Trailing slash**: no redirect setting. The live site already answers 200 for `/about` and `/about/`, and canonical alone satisfies US2.3. `trailingSlash: false` was considered, but the docs read did not say how it treats `about/index.html`.
- **After in-app navigation**, `layout.tsx` updates the title and canonical, because phone browsers may share the canonical address.
- **Preview deployments**: Vercel adds `X-Robots-Tag: noindex` to previews and to unique deployment URLs ([environments](https://vercel.com/docs/deployments/environments)). The exception is a custom domain assigned to a Git branch; none is planned here.

## R7: Language versions and site map (FR-002, FR-003, FR-018)

- **Decision**: `hreflang` links for `vi`, `en` and `x-default` (Vietnamese) in the HTML only. The site map is a plain list of 32 addresses.
- **Rationale**: Google treats the HTML, header and site map methods as equivalent and sees no benefit in using several. Every version must list itself and the others with absolute addresses ([localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)).
- No `lastmod`, `priority` or `changefreq`: Google ignores the last two and only trusts `lastmod` when it is accurate, and the site has no reliable edit dates ([site maps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).

## R8: Titles and descriptions (FR-007)

- **Decision**: one `getMeta(path, lang)` in `src/helpers/meta.ts`, used by the build and by `layout.tsx`. It replaces `TITLE_KEYS` and the title effect in `project.detail.tsx`.
- Project titles stay `<title> | Bảo Anh IT` (at most 50 characters). Home, Projects and About get `seo.*` description strings in both translation files.
- Project descriptions over 160 characters are cut at a word boundary with "…" by `clip()`. `ponytail:` comment in code; the upgrade path is an optional hand-written short description per project.

## R9: Structured facts (FR-009)

| Page | Types |
|---|---|
| Home | `WebSite` + `Person` |
| About | `ProfilePage` with `Person` as `mainEntity` |
| Project | `CreativeWork` + `BreadcrumbList` (Home › Projects › project) |

- **Not `SoftwareApplication`**: Google requires a rating or review for it ([software app](https://developers.google.com/search/docs/appearance/structured-data/software-app)), and the site has none to show truthfully.
- `Person` uses the name, role, avatar and profile links already visible. Email and phone are left out, since they are not needed.
- `INSTAGRAM_URL` carries a stray `?next=%2F`, which is removed in `data.ts`.

## R10: Headings (FR-008)

- **Decision**: the section title becomes `<h1>` on Projects and About, and stays `<h2>` on Home. Project cards use `<h2>` on the list and `<h3>` on Home. About's `<h3>` blocks become `<h2>`, so no level is skipped.
- Styles are attached to classes (`.section-title`, `.project-title`), so the look should not change.

## R11: Ownership codes (FR-010, FR-011)

- **Decision**: build-time settings `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` become meta tags on Home. An unset or blank value produces no tag.
- They take effect after a new deployment. The guide says so and tells the owner to redeploy.

## R12: Publishing checks (FR-013)

- **Decision**: `scripts/prerender.mjs` checks the HTML it produced and throws one message listing every problem. The build fails, and the previous version stays live. Rules are in [contracts/crawler-contract.md](contracts/crawler-contract.md).
- **Rationale**: checking the real output covers the whole chain, so no separate test suite is needed. The pure helpers (`langOf`, `toLang`, `clip`) get one `node --test` file.

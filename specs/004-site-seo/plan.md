# Implementation Plan: Site SEO

**Branch**: `update-ui` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/004-site-seo/spec.md`

## Summary

Render all 32 public pages (16 in Vietnamese, 16 in English) to static HTML during the build, with React's own server renderer, and hydrate them in the browser. English lives under `/en` through the router's `basename`, so existing links need no edits. The same build step writes the head tags, structured facts, site map and crawler rules, and fails when a page breaks the SEO rules. Removing the catch-all rewrite and adding `404.html` gives real "not found" answers. No new npm dependencies.

## Technical Context

**Language/Version**: TypeScript 5.7, React 18.3, Vite 6.1 (existing)
**Primary Dependencies**: react-router 7.2 (static handler and `basename`), react-i18next, react-dom/server. Nothing new.
**Storage**: None. `localStorage.theme` stays; `localStorage.lang` is no longer used.
**Testing**: `node --test` for the pure helpers; checks inside the build on the generated HTML; manual, DevTools and Lighthouse checks per [quickstart.md](quickstart.md).
**Target Platform**: Vercel static hosting plus the existing `api/contact.ts`; evergreen browsers; crawlers that do not run scripts.
**Project Type**: single web app
**Performance Goals**: Home main content ≤ 2.5 s (SC-007); SEO 100 and Accessibility ≥ 95 (SC-006).
**Constraints**: the first browser render must equal the build render; every absolute address comes from `SITE_URL`; only information already shown on the site may appear in structured facts.
**Scale/Scope**: 16 paths × 2 languages, 3 hidden pages, 1 not-found page.

No open unknowns. [research.md](research.md) records the decisions and measurements.

## Constitution Check

No `.specify/memory/constitution.md` exists, so there are no gates. The repo conventions are followed: data in `src/helpers/data.ts`, strings in `src/locales/{vi,en}`, styles through the variables in `global.scss`. Checked again after the design: no change.

## Project Structure

### Documentation (this feature)

```text
specs/004-site-seo/
├── plan.md  research.md  data-model.md  quickstart.md
└── contracts/  crawler-contract.md
```

### Source Code (repository root)

```text
# New
src/routes.tsx                     # route list shared by browser and build
src/entry-server.tsx               # page list, head tags, JSON-LD, renderToString
scripts/prerender.mjs              # writes HTML, 404, personal shells, sitemap, robots; runs the checks
src/helpers/seo.ts                 # langOf, toLang, clip (pure) + seo.test.ts
src/helpers/meta.ts                # getMeta(path, lang): single source of titles and descriptions
src/helpers/useClientValue.ts      # value that differs between build and browser
docs/seo-guide.md                  # Vietnamese guide for Google and Bing (FR-011)

# Changed
package.json                       # build script: + SSR build + prerender
vite.config.ts                     # remove previewPages(); ssr.noExternal
index.html                         # head placeholder, theme script, filter script
src/main.tsx                       # hydrate or render; basename from the address
src/i18n.ts                        # language from the address
src/layout.tsx                     # title and canonical from getMeta
src/components/context/app.context.tsx, share/animation-lottie.tsx, share/command-palette.tsx
src/components/layout/app.header.tsx, app.footer.tsx
src/components/sections/{hero/hero.left,introduction/index,github/index}.tsx
src/components/sections/{project/index,project/project.card,about/index}.tsx   # headings; About sentence
src/pages/project.detail.tsx       # remove its own title effect
src/helpers/data.ts                # clean INSTAGRAM_URL
src/locales/{vi,en}/translation.json   # seo.* descriptions, About sentence
src/assets/logo.png, public/favicon.png   # 370 KB → real 192 px PNG
README.md                          # build and settings

# Deleted
vercel.json                        # only held the catch-all rewrite
public/robots.txt                  # generated instead, because it needs SITE_URL
```

**Structure Decision**: keep the single app. The build gains one SSR bundle and one script; the runtime gains nothing on the server.

## Delivery Order

1. **Foundation**: SSR-safe components, shared routes, language from the address, `basename`, hydration. US1, US2 and US5 all build on this, so `/en` routing is done here, and publishing English pages early costs nothing extra.
2. **US1 + US2 (P1)**: prerender, site map, crawler rules, `404.html`, `noindex`, canonical. They ship together: without `vercel.json`, any page that is not prerendered would answer 404.
3. **US3 (P2)**: titles, descriptions, JSON-LD, headings, build checks.
4. **US5 (P3)**: language links, `hreflang`, the About sentence, the English check.
5. **US4 (P3)**: ownership codes and the guide.
6. **Speed and polish**: logo, inlined CSS, script priority, measurements.

Publish once after step 6, because step 1 changes addresses and step 4 completes them.

## Risks

| Risk | Response |
|---|---|
| Hydration mismatch makes React render the page again (slower, console error) | `useClientValue` for every browser-only value; quickstart check 5 in both themes and languages |
| SC-007 is missed: the trial reached 2.8 s without hydration, and about 1.7 s with the app script blocked | Hydration is expected to close the gap but is unmeasured; `content-visibility` is the fallback (research R3) |
| Vercel behaves differently from the local server for `404.html` | Documented behavior; check right after publishing; Instant Rollback |
| Visitors who chose English before now see Vietnamese at `/` | Intended by FR-017; one click switches |

## Complexity Tracking

| Choice | Why needed | Simpler alternative rejected because |
|---|---|---|
| A second (SSR) build | Pages must be readable without scripts (FR-001), with correct image addresses | The current plugin only swaps meta tags, and its module loader returns development image addresses |
| Hydration with `useClientValue` | Keeps the page that is already visible, for SC-007 and no flash | Rendering again is one line, but it replaced the page and moved main content from 1.7 s to 2.8 s in the trial |
| CSS inlined in each HTML file | Takes first content from 3.1 s to 1.7 s in the trial | A separate CSS file costs one more round trip on slow connections |

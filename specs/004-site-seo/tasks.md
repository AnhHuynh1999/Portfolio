# Tasks: Site SEO

**Input**: Design documents from `specs/004-site-seo/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/crawler-contract.md, quickstart.md

**Tests**: the plan asks for one `node --test` file on the pure address helpers. The build itself checks every generated page (FR-013). Everything else is verified through `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

Line numbers refer to the files as of commit `1fc2d88`.

## Phase 1: Setup (pure helpers)

- [X] T001 [P] Create `src/helpers/seo.ts` with no imports, so `node --test` can load it. It exports:
  - `type TLang = 'vi' | 'en'`;
  - `langOf(pathname)`: `en` when the path is `/en` or starts with `/en/`, otherwise `vi`. Examples: `/en` → `en`, `/en/about` → `en`, `/english` → `vi`, `/` → `vi`;
  - `toLang(path, lang)`:
    - drop a leading `/en` segment and any trailing slashes (empty → `/`), then put `/en` in front for English;
    - examples: (`/`, en) → `/en`; (`/about`, en) → `/en/about`; (`/about/`, vi) → `/about`; (`/`, vi) → `/`; (`/en/about`, vi) → `/about`;
  - `clip(text, max = 160)`:
    - "unchanged when short enough; otherwise cut at a word boundary with `…`, total length at most `max`";
    - add `// ponytail: automatic cut; upgrade = an optional hand-written short description per project`
- [X] T002 [P] Create `src/helpers/seo.test.ts` with `node:test` and `node:assert/strict`, importing `./seo.ts`. Cover:
  - every example in T001;
  - `clip` of a 237-character sentence returns at most 160 characters, ends with `…` and does not stop mid-word;
  - a 100-character text comes back unchanged
- [X] T003 [P] Create `src/helpers/useClientValue.ts`:
  - `useClientValue<T>(get: () => T, server: T)` returns `useSyncExternalStore(subscribe, get, () => server)`. Declare `const subscribe = () => () => {}` at module level so React never resubscribes.
    - Comment: the build and the first browser render both use `server`, so hydration matches, and React then switches to `get()`.
    - `get` must return a primitive.
  - `useReducedMotion()` = `useClientValue(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, true)`;
  - `useHydrated()` = `useClientValue(() => true, false)`

---

## Phase 2: Foundational (blocks all stories)

Covers SSR-safe components, shared routes, language from the address, `basename` and hydration (plan step 1).

- [X] T004 [P] Add a `seo` group (`home`, `projects`, `about`) to `src/locales/vi/translation.json` and `src/locales/en/translation.json`. Each text must be 50–160 characters (measured lengths in brackets):

  | Key | vi | en |
  |---|---|---|
  | `home` | "Bảo Anh — Fullstack Developer. Portfolio các dự án React, TypeScript, Node.js, NestJS và ứng dụng web hiện đại." (111) | "Bảo Anh — Fullstack Developer. Portfolio of projects built with React, TypeScript, Node.js, NestJS and modern web tools." (120) |
  | `projects` | "Các dự án thực tế: ứng dụng web, API và mobile do Bảo Anh thiết kế và lập trình." (80) | "Real projects by Bảo Anh: web apps, APIs and mobile apps, designed and built end to end." (88) |
  | `about` | "Bảo Anh — Kỹ sư phần mềm Fullstack, hơn 4 năm kinh nghiệm với React, Node.js và NestJS." (87) | "Bảo Anh — Fullstack software engineer with 4+ years of experience in React, Node.js and NestJS." (95) |

- [X] T005 Create `src/helpers/meta.ts` exporting `getMeta(path, lang): { title: string; description: string } | null`, the single source of titles and descriptions (R8). It imports both translation JSON files, `PROJECTS`, `APP_DATA`, `clip` and `TLang`.
  - `path` is language-free; ignore trailing slashes.
  - Pages, read from the translation file for `lang`:
    - `/` → `titles.home` and `seo.home`;
    - `/project` → `titles.projects` and `seo.projects`;
    - `/about` → `titles.about` and `seo.about`.
  - `/project/<slug>` of a known project → title `` `${p.title} | ${APP_DATA.NAME}` `` and description `clip(p.description[lang] || p.description.vi)`.
  - Anything else → `null`.
- [X] T006 [P] Make the theme SSR-safe in `src/components/context/app.context.tsx` (R2):
  - `readTheme()`: `'light'` when `localStorage.getItem('theme') === 'light'`, else `'dark'`; on a storage error, `'dark'`;
  - `stored = useClientValue(readTheme, 'dark')`, `const [chosen, setChosen] = useState<ThemeContextType | null>(null)`, `theme = chosen ?? stored`;
  - `setTheme(v)` (a `useCallback`) sets `chosen`, writes `localStorage.theme` inside try/catch and sets `data-bs-theme` on `document.documentElement`;
  - delete the `useEffect` at lines 21–23. The `<head>` script (T016) sets the first value, so the `'dark'` first render cannot flash
- [X] T007 [P] Language from the address in `src/i18n.ts` (R4):
  - `lng: typeof window === 'undefined' ? 'vi' : langOf(window.location.pathname)`;
  - delete `readLang`, the `languageChanged` listener and every `localStorage` access;
  - replace the last line with `if (typeof document !== 'undefined') document.documentElement.lang = i18n.language`. This is needed because `404.html` serves both languages;
  - the build switches language with `i18n.changeLanguage` (T019)
- [X] T008 [P] In `src/components/share/animation-lottie.tsx`, replace line 31 with `const still = useReducedMotion()`
- [X] T009 [P] In `src/components/sections/hero/hero.left.tsx`, delete the module-level `reducedMotion` (line 10) and add `const reducedMotion = useReducedMotion()` inside `HeroLeft`. The build HTML then holds the first role as plain text
- [X] T010 [P] Same change in `src/components/sections/introduction/index.tsx`: delete line 11 and call `useReducedMotion()` inside the component (it drives `tiltEnable` at line 90)
- [X] T011 [P] In `src/components/layout/app.footer.tsx`, add `const year = useClientValue(() => String(new Date().getFullYear()), '')` and render `{year}` in place of `new Date().getFullYear()` (line 100). The year then appears only once scripts run
- [X] T012 [P] In `src/pages/home.tsx`, add `const hydrated = useHydrated()` and render the GitHub `<section>` (lines 75–80) and the divider after it only when `hydrated`. Live data stays out of the indexed HTML (spec edge case)
- [X] T013 In `src/components/layout/app.header.tsx`:
  - remove `data-bs-theme={theme}` from `<Navbar>` (line 40) so it follows `<html>`;
  - make `handleMode` just `setTheme(mode)`, since T006 now saves it and sets the attribute
- [X] T014 In `src/components/share/command-palette.tsx`, make the theme action `run: () => setTheme(theme === 'light' ? 'dark' : 'light')` and drop its `localStorage.setItem`
- [X] T015 Create `src/routes.tsx` exporting `routes(lang: TLang): RouteObject[]`:
  - `{ path: '/', element: <Layout />, children: [...] }` with children:
    - `{ index: true, element: <HomePage /> }`;
    - `project` → `ProjectPage`;
    - `project/:slug` → `ProjectDetailPage`;
    - `about` → `AboutPage`;
    - `*` → `NotFoundPage`;
  - all pages are normal imports. React Router 7.2 starts un-initialised when a matched route is `lazy`, which would break hydration (R2);
  - `/love`, `/crush` and `/to-tinh` are added only when `lang === 'vi'`, each with `lazy: async () => ({ Component: (await import('pages/love.tsx')).default })`
- [X] T016 Update `index.html`:
  - `<html lang="vi" data-bs-theme="dark">`;
  - right after the viewport meta, add one inline script:
    - inside try/catch, set `data-bs-theme` on `document.documentElement` to `'light'` when `localStorage.getItem('theme') === 'light'`, else `'dark'`; the catch sets `'dark'`;
    - when `location.pathname` matches `/^\/(en\/)?project\/?$/` and `location.search` matches `/[?&](category|tech)=/`, set the attribute `data-filtered` on `<html>`;
  - after the script, add `<style>html[data-filtered] #root{display:none}</style>`;
  - wrap `<title>` and `meta[name=description]` in `<!--seo-->` … `<!--/seo-->`. The build replaces this block;
  - delete the `og:*` and `twitter:card` tags, which the build now writes (T034)
- [X] T017 Rewrite `src/main.tsx`:
  - `const lang = langOf(location.pathname)`;
  - `const router = createBrowserRouter(routes(lang), { basename: lang === 'en' ? '/en' : '/' })`;
  - delete `page`, `lovePage` and the inline route list;
  - `const el = document.getElementById('root')!`. If `document.documentElement` has `data-filtered`, set `el.textContent = ''` and remove the attribute;
  - keep the `StrictMode` → `AppContextProvider` → `RouterProvider` tree;
  - `el.firstElementChild ? hydrateRoot(el, app) : createRoot(el).render(app)`. Use `firstElementChild`, not `hasChildNodes()`, because a comment node also counts as a child
- [X] T018 Check the foundation:
  - `npx tsc -b` passes;
  - in `npm run dev`, `/`, `/en`, `/en/about` and `/en/project/chia-tien` show the language of the address;
  - header, footer, palette and not-found links on `/en` pages stay under `/en`;
  - `/en/abc` and `/en/love` show the English not-found screen, and `/love` works;
  - the theme toggle survives a reload in both themes

**Checkpoint**: the address decides the language, and the app can render without `window`.

---

## Phase 3: User Story 1 — Search engines can find and read every public page (P1) 🎯 MVP

**Goal**: 32 ready-made HTML pages, a site map and crawler rules.
**Independent Test**: quickstart checks 2, 4, 5, 6 and 12.

- [X] T019 [US1] Create `src/entry-server.tsx`. It is used by the build only and never loaded in the browser. It exports:
  - `PUBLIC_PATHS = ['/', '/project', '/about', ...PROJECTS.map((p) => `/project/${p.slug}`)]` (data-model: slugs must be unique);
  - `toLang`, re-exported from `@/helpers/seo`;
  - `esc(s)`, which replaces `&`, `"`, `<` and `>` with HTML entities;
  - `async render(path, lang, site)` → `{ app, head }`:
    - `await i18n.changeLanguage(lang)`;
    - `const { query, dataRoutes } = createStaticHandler(routes(lang), { basename: lang === 'en' ? '/en' : '/' })`;
    - `const ctx = await query(new Request(site + toLang(path, lang)))`, and throw if `ctx instanceof Response`;
    - `app = renderToString(<AppContextProvider><StaticRouterProvider router={createStaticRouter(dataRoutes, ctx)} context={ctx} hydrate={false} /></AppContextProvider>)`;
    - `head` = `<title>` and `<meta name="description">` from `getMeta(path, lang)`, escaped with `esc`; throw when `getMeta` returns `null`
- [X] T020 [P] [US1] In `vite.config.ts`:
  - delete `previewPages()`, `SITE_URL`, `esc` and the `createServer` and `fs` imports;
  - add `ssr: { noExternal: true }`. It is the only mode that ran in the trial (R1)
- [X] T021 [P] [US1] Set the `build` script in `package.json` to `tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs`. `dist-ssr` is already in `.gitignore`
- [X] T022 [US1] Create `scripts/prerender.mjs`:
  - **Setup**:
    - `SITE = (process.env.SITE_URL || 'https://portfolio-two-azure-14.vercel.app').replace(/\/+$/, '')` (FR-012);
    - import `dist-ssr/entry-server.js` through `pathToFileURL`;
    - read `dist/index.html` once as the template, before anything overwrites it.
  - **`fill(head, app, lang)`** (use function replacers, so `$` in content is kept):
    - replace `<html lang="vi"` with the page language;
    - replace `/<!--seo-->[\s\S]*?<!--\/seo-->/` with `head`;
    - replace `<div id="root"></div>` with the root holding `app`.
  - **Pages**: for `lang` of `['vi', 'en']` and each path in `PUBLIC_PATHS`, set `address = toLang(path, lang)` and write `dist/index.html` for `/`, otherwise `dist<address>/index.html`.
  - **`dist/sitemap.xml`**: a `urlset` (`http://www.sitemaps.org/schemas/sitemap/0.9`) with one `<url><loc>${SITE}${address}</loc></url>` per written page, and no `lastmod`, `priority` or `changefreq` (R7).
  - **`dist/robots.txt`**: `User-agent: *`, `Allow: /`, a blank line, then `Sitemap: ${SITE}/sitemap.xml`.
  - **Checks**: collect problems into an array, then throw one `Error` that lists them all (R12):
    - `<main>` text is under 200 characters (FR-001). Strip `<style>` and `<svg>` blocks and tags, replace `&nbsp;` with a space and collapse whitespace, as in the trial;
    - two pages share an address;
    - the site map `<loc>` list differs from the files written.
  - **Output**: print `prerendered <n> pages`.
- [X] T023 [P] [US1] Delete `public/robots.txt`. The build writes it, because it needs `SITE_URL`
- [X] T024 [US1] Check the build and pages:
  - run `npm run build`: 32 `index.html` files, `sitemap.xml` with 32 `<loc>`, and `robots.txt`;
  - with `npx serve dist`, run quickstart check 4 (no scripts), check 5 (no hydration errors in either language, either theme, or reduced motion), check 6 (filter link) and check 12 (new project)

**Checkpoint**: every public page is readable without scripts.

---

## Phase 4: User Story 2 — Only the right pages appear in search results (P1)

**Goal**: real 404s, `noindex` on personal pages, one canonical per page.
**Independent Test**: quickstart checks 9 and 10.
**Ships with US1**: once `vercel.json` is gone, any page that is not prerendered answers 404.

- [X] T025 [P] [US2] Delete `vercel.json`. It only holds the catch-all rewrite, and without it Vercel answers unknown addresses with `404.html` and status 404 (R5)
- [X] T026 [US2] In `src/entry-server.tsx`:
  - add `<link rel="canonical" href="${site}${toLang(path, lang)}">` to `head` (FR-006);
  - export `shellHead()`: the Vietnamese Home title and description from `getMeta('/', 'vi')`, plus `<meta name="robots" content="noindex">`. It has no canonical, `hreflang`, `og:url` or JSON-LD (contract)
- [X] T027 [US2] In `scripts/prerender.mjs`:
  - write `dist/404.html`, `dist/love/index.html`, `dist/crush/index.html` and `dist/to-tinh/index.html` as `fill(shellHead(), '', 'vi')`, which leaves the root empty;
  - keep them out of the site map and out of `robots.txt` (FR-005);
  - add a check that every public page's canonical equals its `<loc>` (US2.4)
- [X] T028 [US2] With `npx serve dist`, run quickstart checks 9 and 10: unknown addresses get 404 and the not-found screen in the address's language; personal pages work and their HTML has `noindex`

**Checkpoint**: search engines see 32 pages, real 404s and no personal pages.

---

## Phase 5: User Story 3 — Results look clear and earn the click (P2)

**Goal**: valid titles, descriptions, one main heading per page and structured facts.
**Independent Test**: quickstart checks 2, 3 and 15.

- [X] T029 [P] [US3] Remove `?next=%2F` from `INSTAGRAM_URL` in `src/helpers/data.ts` (line 686)
- [X] T030 [P] [US3] Fix the project headings (R10). Styles are attached to classes, so the look does not change: `.section-title` is 2.25rem and `.project-title` is 1.25rem.
  - In `src/components/sections/project/index.tsx`, the section title (line 53) is `<h1>` on the list page and `<h2>` when `featuredOnly`, and `ProjectCard` gets `titleAs={featuredOnly ? 'h3' : 'h2'}`.
  - In `src/components/sections/project/project.card.tsx`, add the prop `titleAs?: 'h2' | 'h3'` (default `'h3'`) and render the title (line 70) with it.
- [X] T031 [P] [US3] Fix the headings in `src/components/sections/about/index.tsx` so no level is skipped:
  - line 23: `h2` → `h1`;
  - line 29: `h3` → `h2` (its inline size stays);
  - line 82: `h4` → `h3` (`.timeline-title` sets the size);
  - line 102: `h3` → `h2`, adding `className='h3 fw-bold mb-2'` to keep its size
- [X] T032 [US3] In `src/layout.tsx`, replace `TITLE_KEYS` and its effect. On each `pathname` or `i18n.language` change:
  - `const lang = i18n.language as TLang` and `const meta = getMeta(pathname, lang)`;
  - when `meta` is set:
    - set `document.title = meta.title`;
    - if `link[rel=canonical]` exists, set its `href` to `new URL(toLang(pathname, lang), link.href).href`. Dev and the not-found shell have no canonical;
  - `NotFoundPage` keeps setting its own title
- [X] T033 [P] [US3] In `src/pages/project.detail.tsx`, remove the title effect (lines 27–35), plus the `APP_DATA` and `useEffect` imports if nothing else uses them
- [X] T034 [US3] Complete `head` in `src/entry-server.tsx` (contract `<head>` and JSON-LD), with `url` = the canonical and every value escaped:
  - **Tags**:
    - `og:type` = `website`;
    - `og:site_name` = `APP_DATA.NAME`;
    - `og:title` and `og:description` = the meta;
    - `og:url` = `url`;
    - `og:image` = `${site}/og.png`, with width `1200` and height `630`;
    - `twitter:card` = `summary_large_image`.
  - **`person`**:
    - `@type` = `Person`, `@id` = `${site}/#person`;
    - `name` = `APP_DATA.NAME`, `jobTitle` = `APP_DATA.ROLE`, `url` = `${site}/`;
    - `image` = `site +` the import of `assets/svg/avatar.svg`. At 13 KB, Vite emits it as a file, not inlined data;
    - `sameAs` = the GitHub, Facebook, Instagram, YouTube, TikTok and Telegram URLs from `APP_DATA`.
    - No email or phone.
  - **JSON-LD per page**, each with `@context` = `https://schema.org`:
    - **Home**: `@graph` with `{ '@type': 'WebSite', name: APP_DATA.NAME, url, inLanguage: lang }` and `person`.
    - **About**: `{ '@type': 'ProfilePage', url, inLanguage: lang, mainEntity: person }`.
    - **Project**: `@graph` with a `CreativeWork` and a `BreadcrumbList`:
      - `CreativeWork` has `name` = `title`, `description` = the full `description[lang] || description.vi`, `keywords` = `tags.join(', ')`, `author` = `{ '@type': 'Person', '@id', name, url }` of the owner, `url` and `inLanguage`;
      - its `sameAs` holds `demoLink`, plus `githubLink` unless `privateSource`, and is omitted when empty;
      - the `BreadcrumbList` has 3 `ListItem`s: `i18n.t('appHeader.home')` at `${site}${toLang('/', lang)}`, `i18n.t('appHeader.project')` at `${site}${toLang('/project', lang)}`, and the project title at `url`.
    - **Projects list**: no JSON-LD.
  - **Output**: `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`.
  - **`shellHead()`**: also gets the default `og:*` (Vietnamese Home) and `twitter:card` tags, without `og:url`.
- [X] T035 [US3] Add checks to `scripts/prerender.mjs` (FR-007, FR-008):
  - a title is over 60 characters;
  - a description is outside 50–160 characters;
  - a title or description repeats within a language;
  - the rendered `app` does not have exactly one `<h1`
- [X] T036 [US3] Check the build and structured facts:
  - `npm run build` passes, and quickstart check 3 (shorten one `seo.*` description, see the build name the page, then undo) fails as intended;
  - paste `dist/index.html`, `dist/about/index.html`, `dist/project/chia-tien/index.html` and `dist/en/project/chia-tien/index.html` into the code tab of https://validator.schema.org/: 0 errors

**Checkpoint**: SC-004 and SC-005 can be checked locally.

---

## Phase 6: User Story 5 — English searches find English pages (P3)

**Goal**: language pairs declared, switching keeps the page and filters, no Vietnamese left on English pages.
**Independent Test**: quickstart checks 4 (on `/en` pages), 7 and 8.

- [X] T037 [P] [US5] Translate the hardcoded About sentence (FR-019):
  - add `about.connect` to both translation files:
    - vi: the current sentence at `src/components/sections/about/index.tsx:104-105`;
    - en: "Connect with me on social media or through open-source projects to talk about work and tech ideas.";
  - render it with `t('about.connect')`
- [X] T038 [P] [US5] Switch language by address in `src/components/layout/app.header.tsx` (FR-017):
  - read `const { pathname, search, hash } = useLocation()`; inside the router, `pathname` is language-free;
  - add `renderMenuOnMount` to the `NavDropdown`, so both links exist without scripts;
  - replace the two `div`s at lines 89–102 with `<a href={toLang(pathname, l) + search + hash} hrefLang={l} className=...>` for `l` = `vi` and `en`. Keep their classes and content, and write `href` before `hrefLang` (T041 relies on that order);
  - remove the `i18n.changeLanguage` calls
- [X] T039 [P] [US5] In `src/components/share/command-palette.tsx`:
  - read `location` with `useLocation()` and add it to the `useMemo` dependencies;
  - the language action runs `window.location.assign(toLang(location.pathname, other) + location.search + location.hash)`, where `other` is the language that is not current
- [X] T040 [US5] In the `head` of `src/entry-server.tsx`, add (FR-018):
  - `<link rel="alternate" hreflang="vi" href="${site}${toLang(path, 'vi')}">`;
  - the same link for `en`;
  - `hreflang="x-default"` pointing at the Vietnamese address;
  - `og:locale` = `vi_VN` or `en_US`.
  - Also export `NAMES_KEPT = ['Bảo Anh', 'Tiếng Việt', ...PROJECTS.map((p) => p.title.split(' - ')[0])]`.
- [X] T041 [US5] Add checks to `scripts/prerender.mjs`:
  - **FR-019**: on English pages, take the title, the description and the text between tags in `app`, remove every `NAMES_KEPT` entry, and report the first fragment (60 characters) that still matches `/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i`;
  - **FR-017 and SC-009**: every page contains `href="${toLang(path, other)}" hreflang="${other}"`
- [X] T042 [US5] With `npx serve dist`, run quickstart check 7 (switch from the header and from Ctrl+K on `/project?tech=React`), check 8 (saved `lang` is ignored), and check 4 on `/en` and `/en/project/chia-tien`

**Checkpoint**: 16 of 16 pairs declared and reachable in one action.

---

## Phase 7: User Story 4 — Owner can see how the site performs in search (P3)

**Goal**: ownership codes through hosting settings, plus a guide.
**Independent Test**: T045 locally; quickstart check 19 after publishing.

- [X] T043 [US4] In `scripts/prerender.mjs`, for the Vietnamese Home only, add these tags after `head` (FR-010):
  - `<meta name="google-site-verification" content="...">` when `process.env.GOOGLE_SITE_VERIFICATION?.trim()` is not empty;
  - `<meta name="msvalidate.01" content="...">` when `BING_SITE_VERIFICATION` is not empty;
  - escape both values
- [X] T044 [P] [US4] Write `docs/seo-guide.md` in Vietnamese (FR-011):
  - **Google Search Console**:
    - add a URL-prefix property for the `SITE_URL`. A Domain property needs DNS access, which a `vercel.app` address does not give;
    - choose the HTML tag method and copy only the `content` value;
    - in Vercel → Settings → Environment Variables, set `GOOGLE_SITE_VERIFICATION` for Production;
    - redeploy, because settings only apply to new builds, then press Verify;
    - submit `sitemap.xml`;
  - **Bing Webmaster Tools**: import from Search Console, or use the `msvalidate.01` tag through `BING_SITE_VERIFICATION`;
  - **Later**: for a custom domain, change `SITE_URL` and redeploy; check the Pages report after a few days
- [X] T045 [US4] Check the codes:
  - `GOOGLE_SITE_VERIFICATION=abc npm run build`: the tag is in `dist/index.html` and not in `dist/en/index.html`;
  - a plain `npm run build`: no verification tag anywhere

---

## Phase 8: Speed & Polish

- [X] T046 [P] Replace `src/assets/logo.png` and `public/favicon.png`, which are the same 1024×1024 JPEG of 370 KB, with a real 192×192 PNG (R3):
  - in PowerShell, use `System.Drawing`: load the image, draw it onto a 192×192 `Bitmap` with `HighQualityBicubic`, save as `ImageFormat::Png` into the scratchpad, dispose both, then copy over both files;
  - confirm the file starts with the PNG signature `89 50 4E 47` and record its size;
  - `logo.png` is also the project image fallback
- [X] T047 In `scripts/prerender.mjs`, transform the template once, before anything uses it (R3):
  - replace each `<link rel="stylesheet"[^>]*href="(/assets/[^"]+\.css)"[^>]*>` with `<style>` and that file's content;
  - change `<script type="module"` to `<script type="module" fetchpriority="low"`
- [X] T048 [P] Update `README.md`:
  - the build steps (type check → browser build → SSR build → prerender);
  - the settings `SITE_URL`, `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`;
  - `npx serve dist` for local checks;
  - a link to `docs/seo-guide.md`
- [X] T049 Run `npm run lint`, `npm run prettier`, `npm test` and `npm run build`, and fix the issues
- [X] T050 Measure Home speed (SC-007):
  - **Measure**: with `npx serve dist`, run Lighthouse 3 times: `npx lighthouse@12 <local url>/ --only-categories=performance --throttling-method=devtools --chrome-flags=--headless`. Write the JSON to the scratchpad and take the median LCP.
  - **Fallback** (R3), only if the median is over 2.5 s:
    - add `.homepage-screen > section:nth-of-type(n+2) { content-visibility: auto; contain-intrinsic-size: auto 900px; }` to `src/styles/global.scss`;
    - measure again;
    - confirm the hero's "experience" button still lands on the Experience section.
  - **Record**: write the numbers under a status note below
- [X] T051 Run quickstart checks 1–12 locally in both languages and both themes, and fix any regression (FR-014)
- [X] T052 Publish, then check production:
  - commit and push only when the owner asks, and never commit `.impeccable/`;
  - after Vercel deploys, run quickstart checks 13–18;
  - if check 9 or 13 fails on production, use Instant Rollback in Vercel, then fix;
  - the owner follows `docs/seo-guide.md` for check 19, and check 20 is tracked for 30 days

**Status (2026-12-07)**:
- T001–T051 done locally; `npm test` 14/14, `npm run lint` 0 errors (the remaining warnings are older, in `love.tsx` and the context export), `npm run build` writes 32 pages and passes every check.
- T036: all 30 JSON-LD blocks parse, with the expected types (WebSite+Person, ProfilePage, CreativeWork+BreadcrumbList), and none holds an email or phone. The external validator runs with check 15 after publishing.
- T046: logo and favicon are now a 192×192 PNG of 35 KB (was a 1024×1024 JPEG of 370 KB).
- T050: local Lighthouse, mobile with devtools throttling, 3 runs: LCP 1886 / 2253 / 2368 ms, **median 2.25 s ≤ 2.5 s**. The fallback was not needed. Score 71–78, TBT 0.9–1.3 s (the app script); CLS 0.002. The LCP element is the hero text.
- T051: checks 1–12 pass. Check 4 was run on `/en` and `/en/project/chia-tien` with scripts blocked; the Vietnamese pages use the same components, and the build checks their main text. Checks 5–11 pass in both languages and both themes, with reduced motion on and off, and with no console errors.
- T052: pushed (3783f30, d5e0002); live about 40 s later. Production checks:
  - 13: 32 × 200 with matching canonical, 16 of 16 language pairs; `/abc`, `/project/abc`, `/en/abc` and `/en/love` answer 404 with noindex; `/love`, `/crush` and `/to-tinh` answer 200 with noindex; robots.txt lists the site map. No rollback needed.
  - 14: the deployment's unique URL answers 302 to the Vercel login, with `X-Robots-Tag: noindex`.
  - 15: validator.schema.org shows 0 errors and 0 warnings on 8 pages (Home, About and projects, in both languages).
  - 16: `/en/project/chia-tien` has English `og:*` tags; `og.png` is 1200×630 and answers 200.
  - 17: Lighthouse mobile gives SEO 100 on all 8 pages and Accessibility 95–96. The only finding is the existing color-contrast one.
  - 18: production LCP is 1803 / 2155 / 2385 ms, **median 2.16 s ≤ 2.5 s** (it was 4.5 s in feature 003).
  - 19–20: the owner follows `docs/seo-guide.md`; indexing is tracked for 30 days.

---

## Dependencies & Execution Order

- **Phases**: Setup → Foundational → US1 → US2 → US3 → US5 → US4 → Polish.
  - This follows the plan's delivery order: US5 builds on the `head` from US3, and US4 needs nothing else, so it can also come before US5.
- **Within Foundational**:
  - T005 needs T001 and T004;
  - T013 and T014 need T006;
  - T017 needs T007, T015 and T016;
  - T018 comes last.
- **US1 and US2 ship together** (plan step 2).
- **Files edited in more than one phase**, so do those tasks in ID order:

  | File | Tasks |
  |---|---|
  | `src/entry-server.tsx` | T019, T026, T034, T040 |
  | `scripts/prerender.mjs` | T022, T027, T035, T041, T043, T047 |
  | `src/components/sections/about/index.tsx` | T031, T037 |
  | `src/components/layout/app.header.tsx` | T013, T038 |
  | `src/components/share/command-palette.tsx` | T014, T039 |

- **Publish once**, after Polish (plan): the foundation changes addresses, and US5 completes them.

## Parallel Examples

- **Setup**: T001, T002 and T003 together.
- **Foundational**: T004 and T006–T012 together (all different files), then T005, T013, T014 and T015, then T016 → T017 → T018.
- **US1**: T020, T021 and T023 alongside T019, then T022 → T024.
- **US3**: T029, T030, T031 and T033 together, then T032, T034 → T035 → T036.
- **US5**: T037, T038 and T039 together, then T040 → T041 → T042.
- **US4**: T044 alongside T043.
- **Polish**: T046 and T048 alongside T047.

## Implementation Strategy

- **MVP = Foundational + US1 + US2**: readable pages, a site map, real 404s and hidden personal pages. US1 cannot ship alone, because deleting the rewrite is what stops junk copies of Home and needs the prerendered pages.
- **Then US3**, which improves how results look, **then US5 and US4**, and **finally speed**. SC-007 is only proven after T050.
- Each phase ends with a check, so stopping after any phase leaves the build working. Still publish once at the end.

# design-sync notes: Bảo Anh IT

## How this repo is packaged

- The site is an app, not a library, so `.design-sync/pkg/` makes it one:
  - `index.tsx` re-exports the components and `PROJECTS`, and defines `DSProvider` (MemoryRouter + AppContextProvider + `i18n.changeLanguage(lang)`).
  - `vite.config.ts` merges the site's own Vite config (aliases, SCSS) into a library build that outputs `dist/index.js` and `dist/style.css`.
  - `tsconfig.json` emits the `.d.ts` tree.
  - `fonts.css` is the Google Fonts `@import` (Plus Jakarta Sans, Outfit, JetBrains Mono).
- `cfg.buildCmd` runs both builds. `pkg/dist/` is gitignored by the repo's `dist` rule, so rebuild before every sync.
- `srcDir` is `../../src`, relative to the entry's folder. Without it the converter logs "no src/: dist-only" and matches nothing to source.
- To add a component, add it in two places: an export in `pkg/index.tsx`, and a `componentSrcMap` entry.

## Scope (chosen on the first sync, 2026-12)

- Authored and graded previews: AppHeader, AppFooter, CommandPalette, SocialMedia, ProjectCard, ProjectImage, ProjectLinks.
- On the floor card (whole page sections, plus small parts): HeroLeft, HeroRight, Introduction, Skill, ProjectSection, Testimonial, GithubActivity, Contact, About, Experience, Divider, ScrollToTop.
- Left out on the owner's choice: GlowCard and ResizeButton.
  - Neither is used anywhere on the site.
  - ResizeButton has no CSS at all.
  - GlowCard uses `--border-hero-right`, `--glow-card-background` and `--text-white-1`, which are defined nowhere.
  - Fixing or deleting them in `src/` is a separate site task.

## Preview gotchas

- AppHeader and CommandPalette are fixed-position or modal, so `cfg.overrides` gives them `cardMode: single` with a viewport. In a grid they escape their cells (`[GRID_OVERFLOW]`). AppHeader needs a viewport of 1280 or wider to show the desktop navbar; narrower, it collapses to the burger.
- ProjectCard is its own Bootstrap column (`col-12 col-md-6 col-lg-4`), so previews wrap it in `container` > `row`. Show two cards per story: a third wraps and is cut off in the capture cell.
- Previews take real data through the `PROJECTS` export (looked up by `slug`). If a slug used in `previews/ProjectCard.tsx`, `ProjectLinks.tsx` or `ProjectImage.tsx` is renamed in `src/helpers/data.ts`, that preview breaks.
- `ProjectLinks` PrivateSource forces `privateSource: true` on `enterprise-cloud-hub`: no project in the data has that flag today.

## Known render warns

- `[FONT_REMOTE]` Plus Jakarta Sans, JetBrains Mono, Fira Code: loaded at runtime by the Google Fonts import. Fira Code is only a fallback in `--font-mono` and is never served; that is fine.
- `[GRID_OVERFLOW]` AppHeader, CommandPalette: settled by the `cardMode: single` overrides.

## Privacy

- The bundle carries `APP_DATA`, which holds the site's public contact email and phone. The Contact section and the palette's "copy email" action show them. Publishing the artifact puts them on claude.ai; the owner was asked before the first publish.
- The Contact form posts to the relative path `/api/contact`. Inside the artifact that path does not reach the real site.

## Publish status

- First sync (2026-12-08): built, validated and graded; nothing was published. The artifact is still empty.
- The plan was 47 files and about 5.9 MB, roughly 3M tokens to read before sending. The owner chose to stop there.
- The bulk of it:
  - About 2.3 MB of base64 PNG project images inlined in `_ds_bundle.js`. Vite library mode inlines every asset.
  - 1.2 MB of React development build that the layout ships as `components/lib/react.js`.
- Before the next publish, shrink the project images in `src/assets` (PNG to WebP, smaller sizes). Then rebuild and plan again.
- The owner already said yes to publishing the contact email and phone.

## Re-sync risks

- `pkg/vite.config.ts` merges the site's `vite.config.ts`. A plugin added there that only makes sense for the app (prerender, SSR, HTML transforms) can break the library build.
- The bundle is about 4 MB. Lottie JSON and the project images are inlined, so it grows with every image added to `src/assets`.
- Fonts come from the Google Fonts host at runtime; nothing is shipped in `fonts/`.
- `DSProvider` lives in `pkg/index.tsx`, not in `src/`. If `AppContextProvider` or the i18n setup changes shape, update it there.

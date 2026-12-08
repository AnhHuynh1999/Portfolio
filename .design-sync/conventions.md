# Bảo Anh IT: building with this system

These are the real components of the Bảo Anh IT portfolio site: React 18 + React Bootstrap 5.3, a dark-first "glass" look with a cyan → purple → pink gradient accent. Every export is on `window.BaoAnhIT`.

## Wrap everything in `DSProvider`

Components need a router (links), i18next (all copy comes from the site's translations) and the theme context. Outside `DSProvider` the header, footer, Ctrl+K palette and project cards crash or render without text.

```jsx
const { DSProvider, AppHeader, AppFooter } = window.BaoAnhIT
<DSProvider lang="vi">{/* "vi" (default) or "en" */}
  <AppHeader onOpenPalette={() => setPaletteOpen(true)} />
  <main>…</main>
  <AppFooter />
</DSProvider>
```

Dark is the default theme. For light, set `data-bs-theme="light"` on `<html>` (the header's toggle does exactly this); every token below switches with it.

## Styling: Bootstrap layout + the site's tokens and classes

- **Layout**: Bootstrap 5 grid and utilities: `container`, `row`, `col-md-6`, `d-flex`, `align-items-center`, `gap-3`, `p-4`, `my-5`, `text-center`.
- **Colour**: tokens, never raw hex.
  - Surfaces: `var(--bg-primary)` (page), `var(--bg-secondary)`, `var(--bg-surface)`, `var(--bg-glass-card)`.
  - Borders: `var(--border-subtle)`, `var(--border-light)`.
  - Text: `var(--text-primary)`, `var(--text-secondary)`, `var(--text-muted)`, `var(--text-highlight)`.
  - Accents: `var(--accent-cyan)`, `--accent-blue`, `--accent-purple`, `--accent-pink`, `--accent-emerald`, `--accent-amber`, `--accent-red`.
  - Gradients: `var(--primary-gradient)` (brand), `var(--accent-gradient)`.
  - Depth: `var(--shadow-sm|md|lg)`, `var(--glow-primary)`.
- **Type**: `var(--font-sans)` (Plus Jakarta Sans, body), `var(--font-display)` (Outfit, headings), `var(--font-mono)` (JetBrains Mono, code and `<kbd>`).
- **Ready-made classes**:

| Class | Use |
|---|---|
| `section-header` holding `section-badge`, `section-title`, `section-subtitle` | The centred heading block that opens every page section |
| `glass-card` (+ `p-4`) | Translucent bordered card with a hover lift |
| `glass-panel` | Blurred panel for bars and overlays |
| `btn-glow-primary` | Gradient primary action: an icon plus a `<span>` label |
| `btn btn-glass-secondary` | Secondary action |
| `tech-tag-pill` | Small technology tag |
| `social-icon-btn github` (or `facebook`, `instagram`, `youtube`, `tiktok`, `telegram`) | Round social link |
| `gradient-text` | Gradient emphasis; at most one short phrase per screen |
| `form-control glass-input` | Form fields |
| `section-divider` | Faded horizontal rule |

## Components

- `AppHeader` needs `onOpenPalette`. Pair it with `CommandPalette` (`show`, `onHide`; controlled, opened with Ctrl+K).
- `AppFooter` and `SocialMedia` take no props.
- `ProjectCard` renders its own `col-12 col-md-6 col-lg-4` column, so always place it inside a `row`. Spread a project into it and pass `currentLanguage`. `PROJECTS` is the site's real project list. `ProjectLinks` and `ProjectImage` are its parts, for custom project layouts.
- These are whole page sections with their own content: `HeroLeft`, `HeroRight`, `Introduction`, `Skill`, `ProjectSection`, `Testimonial`, `GithubActivity`, `Contact`, `About`, `Experience`. Place them as they are; don't rebuild them.

## Where the truth lives

- `components/bundle.css` holds every class.
- `tokens.css` and `tokens.json` hold the variables, for both themes.
- Each component has `components/<Name>/README.md`.
- `components/index.d.ts` has the props.

## Example

```jsx
const { DSProvider, ProjectCard, PROJECTS } = window.BaoAnhIT
<DSProvider>
  <section className="my-5">
    <div className="container">
      <div className="section-header">
        <div className="section-badge">Dự án</div>
        <h2 className="section-title">Dự án nổi bật</h2>
        <p className="section-subtitle">Những sản phẩm gần đây nhất.</p>
      </div>
      <div className="row">
        {PROJECTS.filter((p) => p.featured).map((p) => (
          <ProjectCard key={p.slug} {...p} currentLanguage="vi" />
        ))}
      </div>
    </div>
  </section>
</DSProvider>
```

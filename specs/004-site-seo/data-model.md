# Data Model: Site SEO

No database. Everything is derived at build time from `src/helpers/data.ts` and `src/locales/{vi,en}/translation.json`.

## PublicPage (32 = 16 paths × 2 languages)

| Field | Type | Rule |
|---|---|---|
| path | string | language-free path: `/`, `/project`, `/about` or `/project/<slug>`; unique |
| lang | `'vi' \| 'en'` | decided by the address |
| address | string | `toLang(path, lang)`; no trailing slash, except the Vietnamese Home `/` |
| title | string | at most 60 characters; unique within the language |
| description | string | 50–160 characters; unique within the language |
| html | string | `<main>` has exactly one `<h1>` and at least 200 characters of text |
| facts | object | JSON-LD, see [crawler-contract.md](contracts/crawler-contract.md) |

Source: `['/', '/project', '/about', ...PROJECTS.map((p) => '/project/' + p.slug)]`. Project slugs must be unique, or two pages would share one address.

## Address helpers (pure, `src/helpers/seo.ts`)

| Function | Examples |
|---|---|
| `langOf(pathname)` | `/en` → `en`; `/en/about` → `en`; `/english` → `vi`; `/` → `vi` |
| `toLang(path, lang)` | (`/`, en) → `/en`; (`/about`, en) → `/en/about`; (`/about/`, vi) → `/about`; (`/`, vi) → `/` |
| `clip(text, max = 160)` | unchanged when short enough; otherwise cut at a word boundary with `…`, total length at most `max` |

## HiddenPage

`/love`, `/crush`, `/to-tinh`: the app shell with `noindex`. They have no canonical, no `hreflang`, no site map entry and no English version.

## OwnerProfile (from `APP_DATA`)

| Field | Source |
|---|---|
| name | `NAME` |
| jobTitle | `ROLE` |
| url | `SITE_URL` |
| image | the avatar already shown on Home |
| sameAs | GitHub, Facebook, Instagram, YouTube, TikTok, Telegram |

Email and phone are not included.

## ProjectFacts (from `PROJECTS`)

| Field | Source | Present when |
|---|---|---|
| name | `title` | always |
| description | `description[lang]`, full text | always |
| keywords | `tags` | always |
| author | reference to OwnerProfile | always |
| sameAs | `demoLink`, `githubLink` | the link is shown on the page (`githubLink` is skipped when `privateSource`) |

## Settings

| Name | Where | Default | Used for |
|---|---|---|---|
| `SITE_URL` | Vercel build setting | the current production address | canonical, `hreflang`, `og:*`, site map, `robots.txt`, JSON-LD |
| `GOOGLE_SITE_VERIFICATION` | Vercel build setting | unset → no tag | Home |
| `BING_SITE_VERIFICATION` | Vercel build setting | unset → no tag | Home |

## Browser storage

| Key | Change |
|---|---|
| `localStorage.theme` | unchanged |
| `localStorage.lang` | no longer read or written; old values are harmless |

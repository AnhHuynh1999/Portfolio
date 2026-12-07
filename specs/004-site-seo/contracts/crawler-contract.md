# Crawler Contract

What the published site answers to search engines, AI crawlers and social previews. `<site>` is `SITE_URL`. For titles, addresses and language, this replaces the matching parts of feature 003's `ui-contracts.md`.

## Addresses

| Request | Status | Content |
|---|---|---|
| `/`, `/project`, `/about`, `/project/<slug>` | 200 | Vietnamese page, readable without scripts |
| `/en`, `/en/project`, `/en/about`, `/en/project/<slug>` | 200 | English page, readable without scripts |
| Any of these with `/` at the end or a query | 200 | same page, same canonical |
| `/love`, `/crush`, `/to-tinh` | 200 | app shell, `noindex` |
| `/en/love`, `/en/crush`, `/en/to-tinh` | 404 | app shell, not-found screen in English |
| Anything else outside `/api/` and real files | 404 | app shell, not-found screen in the address's language |
| `/sitemap.xml` | 200 | 32 `<loc>` entries, equal to the 32 canonicals |
| `/robots.txt` | 200 | `User-agent: *`, `Allow: /`, `Sitemap: <site>/sitemap.xml` |
| `/api/contact` | unchanged | |

## `<head>` of a public page

| Tag | Value |
|---|---|
| `<html lang>` | `vi` or `en` |
| `<title>`, `meta[name=description]` | from `getMeta(path, lang)` |
| `link[rel=canonical]` | `<site>` + the page's own address |
| `link[rel=alternate][hreflang]` | `vi`, `en` and `x-default` (the Vietnamese address), all absolute |
| `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` (with width and height), `og:locale`, `twitter:card` | page's language; `og:url` equals canonical; image stays `<site>/og.png` |
| `script[type="application/ld+json"]` | see below; every `<` is written as its JSON Unicode escape, so the text cannot close the script tag |
| `google-site-verification`, `msvalidate.01` | Vietnamese Home only, and only when the setting is not blank |
| `meta[name=robots]` | absent |

## `<head>` of the app shell (`404.html` and personal pages)

`meta[name=robots]` = `noindex`, plus today's default title, description and social preview tags. No canonical, `hreflang`, `og:url` or JSON-LD.

## JSON-LD

| Page | Content |
|---|---|
| Home | `WebSite` (name, url, inLanguage) and `Person` (`@id` = `<site>/#person`) |
| About | `ProfilePage` with the same `Person` as `mainEntity` |
| Project | `CreativeWork` (fields in [data-model.md](../data-model.md)) and `BreadcrumbList` with 3 items in the page's language |

No ratings, reviews, prices, email or phone.

## Body

- `#root` holds the rendered page. The GitHub and empty testimonials sections are absent from it.
- An inline `<head>` script sets `data-bs-theme` from `localStorage.theme` (default `dark`) before the first paint. Blocked storage falls back to `dark` without an error.
- On the project list, the same script sets `<html data-filtered>` when the query has `category` or `tech`. An inline style hides `#root` while it is set, and the app empties `#root` and renders the filtered list.

## Navigation in the browser

| Action | Result |
|---|---|
| Language switch (header or palette) | full load of `toLang(path, other)` + query + hash |
| Internal link, palette item or Back | stays in the current language |
| In-app navigation | `document.title` and canonical follow the new page |

Pressing the browser's Back button right after a language switch returns to the previous language, because it is the previous address.

## Build

`npm run build` = type check → browser build → SSR build → `scripts/prerender.mjs`.

The build exits non-zero and lists every problem when any of these is true:

| Check | FR |
|---|---|
| A title is over 60 characters, a description is outside 50–160, or either repeats within a language | FR-007 |
| A page does not have exactly one `<h1>` | FR-008 |
| `<main>` has under 200 characters of text | FR-001 |
| Two pages share one address, or the site map does not match the written files | FR-002, FR-013 |
| An English page has Vietnamese letters after removing the owner's name, project names (the part of the title before ` - `) and `Tiếng Việt` | FR-019 |
| A page has no link to its address in the other language | FR-017, SC-009 |

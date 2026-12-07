# Quickstart: Validate Site SEO

## Prerequisites

- `npm install`, then `npm run build`
- `npx serve dist` for local checks. It uses `404.html` for unknown addresses, which `vite preview` does not. Use the port it prints.
- In Git Bash, prefix `curl` with `MSYS_NO_PATHCONV=1`.

Expected values for each check are in [contracts/crawler-contract.md](contracts/crawler-contract.md).

## Local checks

| # | Scenario | Steps | Expected |
|---|---|---|---|
| 1 | Helpers | `npm test` | all pass |
| 2 | Build (US1, SC-005) | `npm run build` | succeeds, so titles and descriptions passed the length and uniqueness checks; `dist/sitemap.xml` has 32 `<loc>` |
| 3 | Build guard (FR-013) | temporarily shorten one `seo.*` description to 10 characters and build | fails and names the page; undo |
| 4 | No scripts (SC-001) | DevTools → disable JavaScript; open `/`, `/en`, `/about`, `/en/project/chia-tien`, `/project/xcel-edtech` | heading and main text readable in the right language; no empty sections |
| 5 | Hydration (US1.5) | scripts on; open each page type in vi and en, light and dark, reduced motion on and off | no console errors; no theme or language flash |
| 6 | Filter link | open `/project?category=<one that exists>` and `?tech=React` | only matching projects appear; no unfiltered list first; no console errors |
| 7 | Language (US5, SC-009) | on `/project?tech=React`, switch from the header, then from Ctrl+K | `/en/project?tech=React` and back; internal links stay in the language |
| 8 | Saved choice | set `localStorage.lang = 'en'`, open `/about` | Vietnamese, no redirect |
| 9 | Not found (US2) | `curl -I` on `/abc`, `/project/abc`, `/en/abc`, `/en/love` | 404; in a browser, the not-found screen in the address's language |
| 10 | Personal pages | open `/love`, `/crush`, `/to-tinh` | work as today; HTML has `noindex` |
| 11 | Regression (FR-014) | theme, palette, project filters, Back from detail, contact form validation, GitHub section on scroll | unchanged |
| 12 | New project (US1.4) | temporarily add a project to `PROJECTS` and build | 34 addresses and a readable page in each language; undo |

## After publishing

| # | Scenario | Steps | Expected |
|---|---|---|---|
| 13 | Status codes and language pairs (SC-002, SC-003, SC-009) | `curl` every site map address, plus the addresses in check 9 | 32 × 200 with matching canonical; 16 of 16 pairs list each other in `hreflang`; 404 for the rest |
| 14 | Preview deployments (FR-015) | `curl -I` a deployment's unique URL | `X-Robots-Tag: noindex`. If Vercel asks for a login instead, search engines cannot read it either |
| 15 | Structured data (SC-004) | [Rich Results Test](https://search.google.com/test/rich-results) and [Schema validator](https://validator.schema.org/) on Home, About and the project pages, in both languages | 0 errors |
| 16 | Social preview | paste `/en/project/chia-tien` into opengraph.xyz | English title and description, with image |
| 17 | Audit (SC-006) | Lighthouse mobile on `/`, `/project`, `/about`, one project, and the same under `/en` | SEO 100, Accessibility ≥ 95 |
| 18 | Speed (SC-007) | 3 runs: `npx lighthouse@12 <site>/ --only-categories=performance --throttling-method=devtools` | median LCP ≤ 2.5 s |
| 19 | Ownership (US4) | follow `docs/seo-guide.md` | Google and Bing verified; site map accepted |
| 20 | Indexing (SC-008) | 30 days after submitting | at least 24 of 32 pages indexed (tracked, does not block) |

**If unknown addresses or the 32 pages answer wrongly after publishing**: use Instant Rollback in Vercel, then fix. This is the one behavior that local tools only imitate.

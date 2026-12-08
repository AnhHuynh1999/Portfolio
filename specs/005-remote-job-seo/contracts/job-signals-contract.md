# Contract: Job signals in the published pages

This contract describes what the generated pages in `dist/` must contain. `scripts/prerender.mjs` enforces it: any break is listed and the build fails, so the previous deployment stays live (feature 004, FR-013).

"Job pages" means Home and About in both languages: `/`, `/about`, `/en` and `/en/about`.

## While `JOB.OPEN` is true

| # | Page | Must hold | Fails with |
|---|---|---|---|
| C1 | Each job page | `<title>` and the description both match `/remote/i` and `/fullstack/i` | `<address>: search texts must name the role and remote (FR-005)` |
| C2 | Each job page | The head's structured data contains `"seeks"` | `<address>: no job-seeking facts (FR-006)` |
| C3 | `/` and `/en` | The page HTML contains `job.badge` in that page's language | `<address>: no availability badge on the first screen (FR-002)` |

## While `JOB.OPEN` is false

| # | Page | Must hold | Fails with |
|---|---|---|---|
| C4 | Every public page | Neither the page HTML nor the head contains `"seeks"` or either language's `job.badge` | `<address>: still says open to work (FR-001)` |

## Always

| # | Item | Must hold | Fails with |
|---|---|---|---|
| C5 | Each non-empty `JOB.CV[lang]` | The file exists at `dist<path>`, copied from `public/` | `CV missing: public<path> (FR-008)` |
| C6 | Every public page | All feature 004 checks still pass: main text, canonical address, title ≤ 60, description 50–160, uniqueness, one `<h1>`, language link, no Vietnamese on English pages | Feature 004 messages |

## Served by the host, not built

| # | Request | Must answer |
|---|---|---|
| C7 | `/cv/<file>.pdf` | `200` with the header `X-Robots-Tag: noindex` (from `vercel.json`) |

# Data Model: Remote Job SEO

There is no database. The model is a TypeScript constant, a translation group and the structured facts generated from them.

## Job preferences (`JOB` in `src/helpers/data.ts`)

| Field | Type | Rule |
|---|---|---|
| `OPEN` | boolean | Default `true`. The one switch for every open-to-work message (FR-001). |
| `CV.vi` | string | `'/cv/Huynh-Bao-Anh-CV-vi.pdf'`, or `''` while the Vietnamese PDF is missing. A non-empty path must exist as `public<path>`, or the build fails. |
| `CV.en` | string | Same rule as `CV.vi`, for `'/cv/Huynh-Bao-Anh-CV-en.pdf'`. |

`cvFor(lang)` returns `{ href, lang }` for the page's language, else for the other language, else `null`. When `lang` differs from the page's, the link label is `job.cvOther`.

## Job texts (`job` group in `src/locales/{vi,en}/translation.json`)

| Key | Rule | Used by |
|---|---|---|
| `badge` | Names the role, "remote" and "UTC+7"; is unique to this group, because the build uses it as the marker | Hero badge; `seeks.name`; `JOB_MARKERS` |
| `titleHome`, `titleAbout` | ≤ 60 characters; contain "remote" and "Fullstack"; unique within the language | `getMeta` while open |
| `seoHome`, `seoAbout` | 50–160 characters; contain "remote", "Fullstack" and the main technologies; unique within the language | `getMeta` while open |
| `contact` | Invites remote job offers | Contact subtitle while open |
| `prefsTitle`, `workLabel`, `work`, `zoneLabel`, `zone`, `hoursLabel`, `hours`, `langsLabel`, `langs` | `hours` and the English level inside `langs` come from the owner, never invented (FR-013) | About preferences while open |
| `cvOther` | Names the other language | CV link fallback |

English values contain no Vietnamese letters apart from "Huỳnh Bảo Anh" and the other `NAMES_KEPT` entries. `heroSection.available` is deleted from both files.

The exact texts and their measured lengths are in [research.md](research.md) R3.

## Owner profile (`person()` in `src/entry-server.tsx`)

Feature 004's fields stay: `name`, `alternateName`, `jobTitle`, `url`, `image`, `sameAs`. New fields:

| Field | Value | Present |
|---|---|---|
| `hasOccupation` | `{ '@type': 'Occupation', name: APP_DATA.ROLE, skills: 'React, Next.js, TypeScript, Node.js, NestJS' }` | Always |
| `knowsAbout` | `['React', 'Next.js', 'TypeScript', 'Node.js', 'NestJS']` | Always |
| `knowsLanguage` | `['vi', 'en']` | Always |
| `seeks` | `{ '@type': 'Demand', name: <job.badge in the page's language> }` | Only while `JOB.OPEN` |

The `Person` appears on Home (`@graph`), About (`ProfilePage.mainEntity`) and as the author of every project, in each language.

## States

| | `JOB.OPEN = true` | `JOB.OPEN = false` |
|---|---|---|
| Hero badge | `job.badge` | Hidden |
| Home and About title and description | `job.title*` and `job.seo*` | `titles.*` and `seo.*` (today's texts) |
| About preferences | Shown | Hidden |
| Contact subtitle | `job.contact` | `contact.subtitle` |
| `seeks` | Present | Absent |
| CV links (hero, About, command palette) | Shown when `cvFor` is not null | Same |
| Footer email | Shown | Same |

Changing the switch takes one edit and one deploy. The build checks the state it publishes ([contracts/job-signals-contract.md](contracts/job-signals-contract.md)).

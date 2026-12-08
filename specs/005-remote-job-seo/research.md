# Research: Remote Job SEO

All decisions below are based on the code as of commit `d635ca6` and on the clarifications of 2026-12-08 (Q1 = B, Q2 = A, Q3 = C). No open unknowns remain.

## R1. One switch for "open to work"

- **Decision**: `JOB.OPEN` (boolean) in `src/helpers/data.ts`, read by the hero, About, contact, `getMeta`, `person()` and the build checks.
- **Rationale**: FR-001 needs one place that removes every message at once. `data.ts` already holds `APP_DATA`, and the owner edits it today. A hosting variable would also need a rebuild, and nobody reading the repo could see it.
- **Alternatives considered**:
  - A Vercel environment variable: rejected, because it is invisible in the code and the client bundle would need it at build time anyway.
  - A flag per text: rejected, because the messages could drift apart (SC-004).

## R2. CV hosting

- **Decision**:
  - Two owner-supplied PDFs in `public/cv/` (`Huynh-Bao-Anh-CV-vi.pdf`, `Huynh-Bao-Anh-CV-en.pdf`), linked with `<a href download>`.
  - `cvFor(lang)` falls back to the other language when one is missing (spec edge case).
  - `vercel.json` adds `X-Robots-Tag: noindex` for `/cv/*`.
- **Rationale**:
  - The old `CV_LINK` pointed to a Google Drive viewer, which is slower, needs a Google page, and breaks if sharing settings change.
  - Files served from the site's own domain load in one click and keep the recruiter on the site.
  - Google honours `X-Robots-Tag` for PDFs, so a name search shows the site rather than a PDF containing the phone number.
- **Alternatives considered**:
  - The Drive link: rejected for the reasons above.
  - Generating the CV from `data.ts`: rejected, because it is a separate feature and the owner already has a CV.
  - Letting the PDF be indexed: rejected, because it would compete with Home in name searches.

## R3. Search wording and names

- **Decision**:
  - Use "remote" in both languages. Vietnamese Home also says "làm việc từ xa".
  - Titles and descriptions use the full name "Huỳnh Bảo Anh" in both languages, and `APP_DATA.FULL_NAME` joins `NAMES_KEPT`, so the English-page check accepts it.
  - The texts live in a `job` group in both translation files. Measured lengths: titles 42–54 characters, descriptions 129–136.
- **Rationale**:
  - Vietnamese job posts commonly say "remote" ("Remote Fullstack Developer"), with "làm việc từ xa" as the long form; using both costs nothing.
  - Google matches searches without accents ("Huynh Bao Anh") to accented text. The `Person` already lists "Huynh Bao Anh" as an alternate name.
- **Alternatives considered**:
  - "Huynh Bao Anh" without accents on English pages: rejected, because one spelling everywhere is clearer and the alternate name covers the rest.
  - Editing `titles.home` and `seo.home` in place: rejected, because FR-001 needs the old texts back when the switch is off.

| Text | vi | en |
|---|---|---|
| Home title | 42 | 50 |
| About title | 54 | 48 |
| Home description | 132 | 136 |
| About description | 132 | 129 |
| Badge | 38 | 38 |

## R4. Structured facts vocabulary

- **Decision**: the existing `Person` gains these schema.org properties:
  - `hasOccupation`: an `Occupation` with `name` = the role and `skills` = "React, Next.js, TypeScript, Node.js, NestJS";
  - `knowsAbout`: the same five technologies;
  - `knowsLanguage`: `vi`, `en`;
  - while open, `seeks`: a `Demand` whose `name` is the visible badge text.
- **Rationale**:
  - These are valid `Person` properties. Google shows no rich result for them, but they make the role, skills and job search explicit to search engines and AI assistants at almost no cost.
  - `name` repeats the badge, so the facts match the visible text (FR-006).
- **Alternatives considered**:
  - `JobPosting`: rejected, because it is for employers offering jobs, and misusing it breaks Google's structured-data rules.
  - No `seeks`: rejected, because it is the only standard way to say "looking for".
  - A `description` on `Demand`: rejected, because Home would not show that text.

## R5. Where the first screen says "remote"

- **Decision**: the existing availability badge above the name becomes `job.badge` ("Open to remote Fullstack roles · UTC+7" / "Đang tìm việc Fullstack remote · UTC+7"), shown only while open.
- **Rationale**:
  - The badge is static, sits above the `<h1>`, and is visible without scrolling on a 360×640 phone.
  - The rotating role line can show half a word at any moment, so on its own it fails the 5-second test (SC-001).
  - One line covers role, remote and time zone (FR-002).
- **Alternatives considered**:
  - Changing the `<h1>`: rejected, because the name must stay the main heading for name searches.
  - A new line under the bio: rejected, because it adds clutter and sits further down.

## R6. Role titles

- **Decision**: the rotating roles become vi `['Fullstack Developer', 'Frontend React & Next.js', 'Backend Node.js & NestJS']` and en `['Fullstack Developer', 'React & Next.js Frontend', 'Node.js & NestJS Backend']`. "Solution Architect" and "Kiến Trúc Sư Phần Mềm" are dropped, and no seniority is stated anywhere.
- **Rationale**: Q1 = B. The experience section shows full-time work since 10/2023, so "Architect" is a claim a recruiter checking the dates would question.
- **Alternatives considered**: keeping four roles with a reworded fourth: rejected, because three cover the B choice exactly.

## R7. Contact in one action on every page

- **Decision**: add an email icon (`mailto:`) to the footer.
- **Rationale**:
  - The contact form is already one action away through the header's "Let's Talk" link (to `#contact-section` on Home).
  - LinkedIn is in the footer since 2026-12-08.
  - Email was only reachable on Home or through the command palette (two actions).
- **Alternatives considered**: email in the header: rejected, because the header is already full on mobile.

## R8. No separate "hire me" page

- **Decision**: Home and About carry the message, and no new route is added.
- **Rationale**: generic remote-job searches are dominated by job boards. A thin extra page would mostly repeat Home, add a 33rd page to every check, and split name searches.
- **Alternatives considered**: a `/remote` landing page in each language: rejected for the reasons above (spec Out of Scope).

## R9. Build checks

- **Decision**: extend `scripts/prerender.mjs`, which already fails the build on SEO rule breaks (feature 004, FR-013), with the checks in [contracts/job-signals-contract.md](contracts/job-signals-contract.md). `entry-server.tsx` exports `JOB` and `JOB_MARKERS`.
- **Rationale**: the rules for both switch states and the CV files are checked on every deploy, without a test framework.
- **Alternatives considered**: a `node --test` file: rejected, because the rules are about the generated HTML, which only exists after the build.

## R10. Guide for public profiles

- **Decision**: `docs/remote-job-guide.md` in Vietnamese, in the style of `docs/seo-guide.md`:
  - **LinkedIn**: headline, About, "Open to work" (titles, location type Remote, Full-time and Contract, visibility trade-off), website, Featured;
  - **GitHub**: bio, website, location, profile README in the `AnhHuynh1999/AnhHuynh1999` repository, pinned public repositories that appear on the site;
  - **Search Console**: the Performance report filtered by queries containing "remote", "fullstack" and "huynh";
  - **Checklist** for SC-008.
- **Rationale**: LinkedIn is where most remote recruiting starts (spec Context). The owner edits these profiles by hand (spec Out of Scope).
- **Alternatives considered**: none. The spec requires the guide (FR-011).

# Implementation Plan: Remote Job SEO

**Branch**: `update-ui` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/005-remote-job-seo/spec.md`

## Summary

A single `JOB` setting in `src/helpers/data.ts` turns the open-to-work messages on or off everywhere:

- **Home**: a static badge giving the role, "remote" and UTC+7.
- **About**: a work-preferences block and a CV download.
- **Search texts**: new titles and descriptions for Home and About, in both languages.
- **Structured facts**: `seeks`, `hasOccupation`, `knowsAbout` and `knowsLanguage` on the `Person`.
- **Contact**: an invitation to remote offers, plus an email icon in the footer.

The CVs are two static PDFs, served with `noindex`. The rotating hero titles drop "Solution Architect". The build checks from feature 004 are extended so that the rules for both states of the switch fail the build when broken. A Vietnamese guide covers LinkedIn, GitHub and Search Console. There are no new dependencies, pages or styles.

## Technical Context

- **Language/Version**: TypeScript 5.7, React 18.3, Vite 6.1 (existing)
- **Primary Dependencies**: react-i18next, react-icons, react-dom/server through the feature 004 prerender. Nothing new.
- **Storage**: none. The CVs are static files in `public/cv/`.
- **Testing**: no new unit tests (the spec asks for none). The checks inside `scripts/prerender.mjs` cover the generated HTML, and [quickstart.md](quickstart.md) lists the manual and validator checks.
- **Target Platform**: Vercel static hosting (existing). Evergreen browsers. Crawlers that do not run scripts.
- **Project Type**: single web app
- **Performance Goals**: keep SEO 100 and Accessibility ≥ 95 on mobile (SC-006). The PDFs load only on click.
- **Constraints**:
  - Every new title stays ≤ 60 characters and every description 50–160.
  - English pages contain no Vietnamese apart from kept names.
  - Structured facts only repeat visible text.
  - Nothing new about the owner is published beyond what FR-013 allows.
- **Scale/Scope**: 32 public pages. 4 of them (Home and About × 2 languages) get new search texts and job facts, and every page gets the footer email link.

**Owner inputs** (content, not design unknowns): the two CV PDFs, the working hours the owner can share with a team, and the owner's English level. The design does not depend on them. Until they arrive, `JOB.CV` entries stay `''` and the `hours` and `langs` texts stay unpublished; see [data-model.md](data-model.md). No NEEDS CLARIFICATION remain, and [research.md](research.md) records the decisions.

## Constitution Check

No `.specify/memory/constitution.md` exists, so there are no gates. The repo conventions from feature 004 are followed:

- data lives in `src/helpers/data.ts` and strings in `src/locales/{vi,en}/translation.json`;
- titles and descriptions come only from `getMeta` (`src/helpers/meta.ts`);
- structured facts come only from `src/entry-server.tsx`;
- publishing rules live in `scripts/prerender.mjs`.

Checked again after the design: no change.

## Project Structure

### Documentation (this feature)

```text
specs/005-remote-job-seo/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md
├── contracts/job-signals-contract.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
# New
public/cv/Huynh-Bao-Anh-CV-vi.pdf      # owner-supplied (R2)
public/cv/Huynh-Bao-Anh-CV-en.pdf      # owner-supplied (R2)
docs/remote-job-guide.md               # Vietnamese guide: LinkedIn, GitHub, Search Console (FR-011)

# Changed
src/helpers/data.ts                    # CV_LINK → JOB + cvFor (R1, R2)
src/locales/{vi,en}/translation.json   # `job` group; heroSection.available removed (R3)
src/helpers/meta.ts                    # Home/About use job texts while open (R3)
src/entry-server.tsx                   # Person facts (R4); FULL_NAME kept on English pages; export JOB, JOB_MARKERS
scripts/prerender.mjs                  # checks for both switch states and the CV files (R9)
src/components/sections/hero/hero.left.tsx      # badge, role list, CV link (R5, R6)
src/components/sections/about/index.tsx         # work preferences, CV link (FR-004, FR-008)
src/components/sections/contact/index.tsx       # remote-offer invitation (FR-009)
src/components/layout/app.footer.tsx            # email icon (R7)
src/components/share/command-palette.tsx        # CV action uses cvFor
vercel.json                            # X-Robots-Tag: noindex for /cv/* (R2)
docs/seo-guide.md                      # one line linking the new guide
```

**Structure Decision**: same single web app as feature 004. The whole feature is new data and text, plus small edits to existing components and to the existing build step.

## Design

1. **Switch and CV** ([data-model.md](data-model.md)):
   - `JOB = { OPEN, CV: { vi, en } }` replaces `CV_LINK` in `src/helpers/data.ts`.
   - `cvFor(lang)` returns the page-language CV, else the other language's, else `null`.
   - The three existing `CV_LINK` users (the hero, the command palette and the hero button classes) switch to `cvFor`.
2. **Texts** (R3): a `job` group in both translation files holds the badge, the Home and About titles and descriptions, the contact invitation, the preference labels and values, and the other-language CV label. `getMeta` returns the job titles and descriptions for `/` and `/about` while `JOB.OPEN` is on, and today's texts otherwise. In-app navigation uses `getMeta`, so the tab title follows.
3. **First screen** (R5, R6): the hero badge shows `job.badge` only while open. The rotating roles become Fullstack, Frontend and Backend, with no "Architect". The CV button is a plain download link.
4. **About and contact**:
   - About gains a description list of the four preferences (shown only while open) and a CV link (shown whenever a CV exists).
   - The contact subtitle invites remote offers while open.
   - The footer gains an email icon (R7).
5. **Structured facts** (R4): `person()` gains `hasOccupation`, `knowsAbout` and `knowsLanguage`. While open, it also gains `seeks` (a `Demand` named with the visible badge text). `entry-server.tsx` exports `JOB` and `JOB_MARKERS` (the badge in both languages) for the build check.
6. **Build checks** (R9, [contracts/job-signals-contract.md](contracts/job-signals-contract.md)):
   - **While open**: Home and About search texts must contain "remote" and "fullstack", carry `seeks`, and Home must show the badge.
   - **While closed**: no page may contain the badge or `seeks`.
   - **Always**: every CV path set in `JOB.CV` must exist in `dist/`.
7. **CV not indexed** (R2): `vercel.json` sends `X-Robots-Tag: noindex` for `/cv/*`.
8. **Guide** (R10): `docs/remote-job-guide.md`, linked from `docs/seo-guide.md`.

## Complexity Tracking

None. There are no new dependencies, pages, routes or styles.

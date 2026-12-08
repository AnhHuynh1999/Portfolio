# Tasks: Remote Job SEO

**Input**: Design documents from `specs/005-remote-job-seo/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/job-signals-contract.md, quickstart.md

**Tests**: the spec asks for none. The publishing checks in `scripts/prerender.mjs` are extended instead (T012, contract C1–C5), so a broken rule fails the build. Everything else is checked through `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1 = a recruiter sees the remote fit, US2 = role and remote searches, US3 = public profiles

Line numbers refer to the files as of commit `d635ca6`.

---

## Phase 1: Setup (owner input)

- [ ] T001 Ask the owner for three things. This does not block coding: until they arrive, T002 and T003 leave placeholders that publish nothing. Never invent them (data-model: "`hours` and the English level inside `langs` come from the owner, never invented (FR-013)"):
  - the CV as two PDFs, Vietnamese and English, whose role, employers and dates match the site's experience section. Save them as `public/cv/Huynh-Bao-Anh-CV-vi.pdf` and `public/cv/Huynh-Bao-Anh-CV-en.pdf`;
  - the working hours the owner can share with a team, in their own words, in Vietnamese and English, for `job.hours` in `src/locales/{vi,en}/translation.json`;
  - their English level, for `job.langs` in the same files

---

## Phase 2: Foundational (blocks all stories)

- [X] T002 [P] In `src/helpers/data.ts`, replace lines 138–139 (`CV_LINK`) with the code below (plan Design 1, R1, R2). Data-model rule: "A non-empty path must exist as `public<path>`, or the build fails", so set an entry to `''` while its PDF from T001 is missing.
  ```ts
  // One switch for every open-to-work message (FR-001). The CV stays available either way.
  export const JOB = {
    OPEN: true,
    // '' while that language's PDF is not in public/cv/ (the other language is offered instead)
    CV: { vi: '/cv/Huynh-Bao-Anh-CV-vi.pdf', en: '/cv/Huynh-Bao-Anh-CV-en.pdf' } as Record<'vi' | 'en', string>
  }

  // The CV in the page's language, else the other language's; null when there is none.
  export const cvFor = (lang: 'vi' | 'en') => {
    const other = lang === 'vi' ? 'en' : 'vi'
    if (JOB.CV[lang]) return { href: JOB.CV[lang], lang }
    if (JOB.CV[other]) return { href: JOB.CV[other], lang: other }
    return null
  }
  ```
- [X] T003 [P] Add a `job` group at the end of `src/locales/vi/translation.json` and `src/locales/en/translation.json` (R3), and delete `heroSection.available` from both (line 12); T005 replaces it.
  - Rules quoted from data-model.md:
    - `badge`: "Names the role, "remote" and "UTC+7"; is unique to this group, because the build uses it as the marker";
    - `titleHome`, `titleAbout`: "≤ 60 characters; contain "remote" and "Fullstack"; unique within the language";
    - `seoHome`, `seoAbout`: "50–160 characters; contain "remote", "Fullstack" and the main technologies; unique within the language";
    - English values contain "no Vietnamese letters apart from "Huỳnh Bảo Anh" and the other `NAMES_KEPT` entries".
  - Until T001 answers, set `hours` and `langs` to `""`; T006 skips empty rows.
  - Measured lengths are in brackets:

  | Key | vi | en |
  |---|---|---|
  | `badge` | "Đang tìm việc Fullstack remote · UTC+7" (38) | "Open to remote Fullstack roles · UTC+7" (38) |
  | `titleHome` | "Huỳnh Bảo Anh — Fullstack Developer remote" (42) | "Huỳnh Bảo Anh — Remote Fullstack Developer (UTC+7)" (50) |
  | `titleAbout` | "Giới thiệu — Huỳnh Bảo Anh, Fullstack Developer remote" (54) | "About Huỳnh Bảo Anh — Remote Fullstack Developer" (48) |
  | `seoHome` | "Huỳnh Bảo Anh — Fullstack Developer tìm việc remote (làm việc từ xa): React, Next.js, Node.js, NestJS. Xem dự án, tải CV và liên hệ." (132) | "Huỳnh Bảo Anh — Fullstack Developer in Vietnam (UTC+7), open to remote roles. React, Next.js, Node.js, NestJS. See projects, get the CV." (136) |
  | `seoAbout` | "Huỳnh Bảo Anh — Fullstack Developer sẵn sàng làm việc remote, toàn thời gian hoặc hợp đồng dài hạn. React, Next.js, Node.js, NestJS." (132) | "Huỳnh Bảo Anh — Fullstack Developer open to full-time remote or long-term contract roles, UTC+7. React, Next.js, Node.js, NestJS." (129) |
  | `contact` | "Bạn đang tuyển Fullstack Developer làm remote, hoặc có dự án cần làm? Hãy nhắn cho tôi." | "Hiring a remote Fullstack Developer, or have a project in mind? Send me a message." |
  | `prefsTitle` | "Mong muốn công việc" | "Work preferences" |
  | `workLabel` | "Hình thức" | "Engagement" |
  | `work` | "Remote toàn thời gian hoặc hợp đồng dài hạn; vẫn nhận dự án freelance" | "Full-time remote or long-term contract; freelance projects welcome" |
  | `zoneLabel` | "Múi giờ" | "Time zone" |
  | `zone` | "UTC+7 (giờ Việt Nam)" | "UTC+7 (Vietnam)" |
  | `hoursLabel` | "Giờ làm trùng với team" | "Team overlap" |
  | `hours` | the owner's words from T001, else `""` | the owner's words from T001, else `""` |
  | `langsLabel` | "Ngôn ngữ" | "Languages" |
  | `langs` | "Tiếng Việt (bản ngữ), tiếng Anh (<level from T001>)", else `""` | "Vietnamese (native), English (<level from T001>)", else `""` |
  | `cvOther` | "Tải CV (tiếng Anh)" | "Get CV (Vietnamese)" |

- [X] T004 [P] In `src/entry-server.tsx` line 18, put `APP_DATA.FULL_NAME` first in `NAMES_KEPT`: `[APP_DATA.FULL_NAME, 'Bảo Anh', 'Tiếng Việt', ...]` (R3).
  - The FR-019 check in `scripts/prerender.mjs` (lines 119–120) removes names in this order.
  - If "Bảo Anh" came first, "Huỳnh" would be left over and fail the English-page check.

**Checkpoint**: the build is red from T002 until T005 and T009 replace the last `CV_LINK` imports.

---

## Phase 3: User Story 1 - A recruiter sees the remote fit in seconds (Priority: P1) 🎯 MVP

**Goal**: The Home first screen says that the owner is looking for a remote job, in which role and in which time zone. About lists the work preferences. The CV, email, LinkedIn and the contact form are each one action away.

**Independent Test** (quickstart §3): at 360×640 and on desktop, open `/` and `/en`.
- Without scrolling, you see the badge (role, remote, UTC+7), the name and "Fullstack Developer".
- The CV button downloads the page-language PDF.
- `/about` and `/en/about` show the work preferences and a CV link.
- On any page, the footer has LinkedIn and email, and the header's "Let's Talk" reaches the form.

- [X] T005 [P] [US1] In `src/components/sections/hero/hero.left.tsx` (R5, R6):
  - imports (lines 6–7): drop `openInNewTab` and `CV_LINK`; import `{ APP_DATA, JOB, cvFor } from '@/helpers/data'`;
  - in `HeroLeft`, add `const lang = i18n.resolvedLanguage === 'en' ? 'en' : 'vi'` and `const cv = cvFor(lang)`; delete `handleDownloadCV` (lines 24–26);
  - badge (lines 30–34): render the `status-badge-pulse` block only when `JOB.OPEN`, with the text `t('job.badge')`;
  - roles (lines 19–22): vi `['Fullstack Developer', 'Frontend React & Next.js', 'Backend Node.js & NestJS']`, en `['Fullstack Developer', 'React & Next.js Frontend', 'Node.js & NestJS Backend']`. This removes "Solution Architect" and "Kiến Trúc Sư Phần Mềm" (FR-007);
  - CV (lines 77–82): `{cv && (<a href={cv.href} download className='btn-glow-primary'><MdFileDownload size={20} aria-hidden /><span>{cv.lang === lang ? t('heroSection.cv') : t('job.cvOther')}</span></a>)}`;
  - lines 87 and 94: replace `CV_LINK ?` with `cv ?`
- [X] T006 [P] [US1] In `src/components/sections/about/index.tsx` (FR-004, FR-008):
  - import `{ EDUCATIONS, APP_DATA, JOB, cvFor }` (line 6), and add `const cv = cvFor(currentLanguage)` after line 15;
  - after `<p>{t('about.description3')}</p>` (line 34), insert:
    - when `JOB.OPEN`: `<h3 className='h5 fw-bold mt-4 mb-3'>{t('job.prefsTitle')}</h3>`, then `<dl className='row mb-0'>` built from `[['workLabel','work'], ['zoneLabel','zone'], ['hoursLabel','hours'], ['langsLabel','langs']]`. Each pair renders `<dt className='col-sm-4'>{t('job.'+label)}</dt><dd className='col-sm-8'>{t('job.'+value)}</dd>`, skipping pairs whose value is `''`;
    - always, when `cv`: the same CV link as T005, with `className='btn-glow-primary mt-3'` and the label `cv.lang === currentLanguage ? t('heroSection.cv') : t('job.cvOther')`
- [X] T007 [P] [US1] In `src/components/sections/contact/index.tsx`, import `JOB` with `APP_DATA` (line 4), and make line 92 `{t(JOB.OPEN ? 'job.contact' : 'contact.subtitle')}` (FR-009)
- [X] T008 [P] [US1] In `src/components/layout/app.footer.tsx` (R7):
  - add `FaEnvelope` to the `react-icons/fa` import (line 6);
  - right after the LinkedIn link, insert `<a href={`mailto:${APP_DATA.EMAIL}`} className='social-icon-btn' title='Email' aria-label='Email'><FaEnvelope size={18} /></a>`
- [X] T009 [P] [US1] In `src/components/share/command-palette.tsx`:
  - import `cvFor` instead of `CV_LINK` (line 6);
  - replace lines 79–87 with `const cv = cvFor(i18n.language === 'en' ? 'en' : 'vi')`, followed by `if (cv) list.push({ id: 'cv', group: 'action', label: t('palette.openCv'), keywords: ['cv', 'resume'], run: () => openInNewTab(cv.href) })`

**Checkpoint**: `npm run build` is green again, and US1 can be shown to recruiters on its own.

---

## Phase 4: User Story 2 - Role and remote searches lead to the site (Priority: P1)

**Goal**: Home and About carry search titles and descriptions that name the role and remote availability in each language, plus structured facts saying the owner is looking for a remote Fullstack job. The build refuses to publish if any of this breaks.

**Independent Test** (quickstart §1–2): `npm run build` passes, and:
- `dist/index.html`, `dist/about/index.html`, `dist/en/index.html` and `dist/en/about/index.html` carry the `job.title*` and `job.seo*` texts and `"seeks"`;
- with `JOB.OPEN = false`, the build passes and `grep -rlE 'Open to remote|"seeks"' dist` prints nothing.

- [X] T010 [P] [US2] In `src/helpers/meta.ts` (plan Design 2), import `JOB` with `PROJECTS` (line 3), and replace line 18 with:
  ```ts
  if (page) {
    // While open to work, Home and About use the job texts (FR-005); otherwise today's texts.
    const job = JOB.OPEN ? TEXT[lang].job : null
    if (job && page === 'home') return { title: job.titleHome, description: job.seoHome }
    if (job && page === 'about') return { title: job.titleAbout, description: job.seoAbout }
    return { title: TEXT[lang].titles[page], description: TEXT[lang].seo[page] }
  }
  ```
  `src/layout.tsx` line 31 calls `getMeta` on in-app navigation, so the tab title follows.
- [X] T011 [US2] In `src/entry-server.tsx`, after T004 (R4, data-model "Owner profile"):
  - import `JOB` with `APP_DATA, PROJECTS` (line 9); change line 12 to `export { toLang, JOB }`;
  - in `person` (lines 52–69), after `jobTitle`, add:
    - `hasOccupation: { '@type': 'Occupation', name: APP_DATA.ROLE, skills: 'React, Next.js, TypeScript, Node.js, NestJS' }`;
    - `knowsAbout: ['React', 'Next.js', 'TypeScript', 'Node.js', 'NestJS']`;
    - `knowsLanguage: ['vi', 'en']`;
    - `...(JOB.OPEN ? { seeks: { '@type': 'Demand', name: i18n.t('job.badge') } } : {})`.
    `person` runs after `renderApp` has switched `i18n` to the page's language, as the breadcrumbs at line 118 already rely on;
  - below `NAMES_KEPT`, add `export const JOB_MARKERS = (['vi', 'en'] as const).map((lng) => i18n.getFixedT(lng)('job.badge'))`
- [X] T012 [US2] In `scripts/prerender.mjs`, after T005 and T011:
  - add `JOB, JOB_MARKERS` to the import on line 9;
  - before `if (problems.length)` (line 140), add the checks of `contracts/job-signals-contract.md`, with the exact messages it lists:
    - **while `JOB.OPEN`**, for each page with `path` `/` or `/about`:
      - C1: `meta.title` and `meta.description` each match `/remote/i` and `/fullstack/i`;
      - C2: `page.head` includes `"seeks"`;
    - **while `JOB.OPEN`**, for `path === '/'`:
      - C3: `app` includes `JOB_MARKERS[lang === 'vi' ? 0 : 1]`;
    - **while `!JOB.OPEN`**, for every page:
      - C4: neither `app` nor `head` includes `"seeks"` or any of `JOB_MARKERS`;
    - **always**, for each `[, href]` of `Object.entries(JOB.CV)` with `href` set:
      - C5: `fs.existsSync(path.join(dist, href))` is true
- [X] T013 [P] [US2] In `vercel.json`, add a third `headers` entry: `{ "source": "/cv/(.*)", "headers": [{ "key": "X-Robots-Tag", "value": "noindex" }] }` (R2, contract C7)

**Checkpoint**: `npm run build` prints `prerendered 32 pages for https://www.baoanhit.io.vn`.

---

## Phase 5: User Story 3 - The owner's public profiles tell the same story (Priority: P2)

**Goal**: A Vietnamese guide that the owner follows to align LinkedIn and GitHub with the site and to read the results in Search Console.

**Independent Test** (quickstart §5): the owner follows the guide and ticks its checklist for LinkedIn and GitHub (SC-008).

- [X] T014 [P] [US3] Create `docs/remote-job-guide.md` in Vietnamese, in the style of `docs/seo-guide.md` (numbered steps, short), with four sections (R10):
  1. **LinkedIn**:
     - headline: one Vietnamese and one English example built from the `job` texts, e.g. "Fullstack Developer · React, Next.js, Node.js, NestJS · Open to remote (UTC+7)";
     - About: start with the `job.seoAbout` text, then add the site link;
     - "Open to work": job titles Fullstack Developer, Frontend Developer (React), Backend Developer (Node.js); location type Remote; employment types Full-time and Contract. Explain the trade-off: "Recruiters only" keeps it from the current employer, while "All LinkedIn members" adds the green photo frame and reaches more people;
     - Contact info → Website: `https://www.baoanhit.io.vn/en`;
     - Featured: the site and the English CV;
  2. **GitHub**:
     - bio "Fullstack Developer (React, Next.js, Node.js, NestJS) · Open to remote · UTC+7";
     - website `https://www.baoanhit.io.vn`, location "Vietnam (UTC+7)";
     - a profile README in a public repository named `AnhHuynh1999`, with the same lines and a link to the site;
     - pin up to 6 public repositories that appear on the site, from the `githubLink` values in `src/helpers/data.ts` of projects without `privateSource`;
  3. **Search Console** (SC-007): Performance → Search results → New → Query → "Queries containing":
     - check "remote", then "fullstack", then "huynh";
     - compare the last 28 days with the 28 before;
     - the targets are at least 10 queries with "remote" or role plus technology within 60 days of release, and the site in the top 3 for "Huynh Bao Anh developer";
  4. **Checklist** (SC-008):
     - for each of LinkedIn and GitHub, tick: role, remote, main technologies, link to the site;
     - once hired: set `JOB.OPEN` to `false` in `src/helpers/data.ts`, redeploy, and turn off "Open to work" on LinkedIn
- [X] T015 [US3] Append one line to `docs/seo-guide.md`: "Tìm việc remote: xem `docs/remote-job-guide.md` để đồng bộ LinkedIn, GitHub và theo dõi kết quả."

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T016 Run quickstart §1: `npm run lint && npm test && npm run build` all pass, the build prints `prerendered 32 pages`, and the spot-check greps match (FR-012, contract C6)
- [X] T017 Run quickstart §2 (SC-004, contract C4):
  - set `OPEN: false` in `src/helpers/data.ts` and build; it must pass;
  - `grep -rlE 'Open to remote|Đang tìm việc|"seeks"' dist` must print nothing;
  - the titles are back to `titles.home` and `titles.about`;
  - restore `OPEN: true` and rebuild
- [ ] T018 After deploy, run quickstart §4 and note the results in the PR description:
  - C7: the `x-robots-tag` header on `/cv/*`;
  - SC-003: validator.schema.org shows 0 errors on the four job pages;
  - SC-006: Lighthouse SEO 100 and Accessibility ≥ 95 on `/` and `/en/about`;
  - SC-001: the 5-second test

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (T001)**: owner input. It blocks nothing: placeholders (`''`) publish nothing, and the PDFs or texts drop in later.
- **Foundational (T002–T004)**: blocks every story. The build stays red from T002 until T005 and T009.
- **US1 (T005–T009)**: depends only on Phase 2.
- **US2 (T010–T013)**: T010, T011 and T013 depend only on Phase 2. T012 also needs T005 (its C3 check reads the hero badge) and T011 (`JOB_MARKERS`).
- **US3 (T014–T015)**: needs only the T003 texts; it can run any time after Phase 2.
- **Polish (T016–T018)**: after the stories it checks. T018 runs after deploy.

### Story independence

- US1 works and can ship alone.
- US2 can ship without US1 except for check C3.
- US3 is documentation for the owner.

### Parallel opportunities

```text
# Phase 2, together:
T002 data.ts | T003 translation.json ×2 | T004 entry-server.tsx (line 18 only)

# After Phase 2, together (all different files):
T005 hero.left.tsx | T006 about/index.tsx | T007 contact/index.tsx | T008 app.footer.tsx | T009 command-palette.tsx
T010 meta.ts | T013 vercel.json | T014 docs/remote-job-guide.md
T011 entry-server.tsx (after T004, same file)

# Then:
T012 prerender.mjs → T015 → T016 → T017 → deploy → T018
```

## Implementation Strategy

- **MVP = Phase 1 + 2 + US1.** It gives recruiters arriving from LinkedIn or applications a clear remote offer and a CV right away, before search engines re-read the site.
- **US2 in the same release if possible** (both are P1). Search engines take days to weeks to pick up new titles, so the sooner it ships, the sooner SC-007 starts counting.
- **US3 in the same week.** It is the owner's own work with the guide, and LinkedIn is where most remote recruiting starts.

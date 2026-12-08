# Quickstart: validating Remote Job SEO

## Prerequisites

- The owner's two CV PDFs are in `public/cv/`, or the missing language's `JOB.CV` entry is `''`.
- The owner's working hours and English level are in the `job.hours` and `job.langs` texts of both translation files ([data-model.md](data-model.md)).

## 1. Build (contract C1–C6)

```bash
npm run lint && npm test && npm run build
```

Expected: no errors, and the last line reads `prerendered 32 pages for https://www.baoanhit.io.vn`. Any break of [contracts/job-signals-contract.md](contracts/job-signals-contract.md) is listed and the build stops.

Spot-check the output:

```bash
grep -o '<title>[^<]*' dist/index.html dist/about/index.html dist/en/index.html dist/en/about/index.html
grep -c '"seeks"' dist/index.html dist/en/about/index.html                     # 1 each
grep -o 'Open to remote Fullstack roles · UTC+7' dist/en/index.html              # found
grep -c 'Solution Architect\|Kiến Trúc Sư' dist/index.html dist/en/index.html    # 0 each
```

## 2. Switch off (SC-004, contract C4)

1. Set `OPEN: false` in `src/helpers/data.ts` and run `npm run build`. It must pass.
2. `grep -rlE 'Open to remote|Đang tìm việc|"seeks"' dist` must print nothing.
3. `/` and `/about` titles are back to "Bảo Anh — Fullstack Developer" and "Giới thiệu — Bảo Anh".
4. Set `OPEN: true` again and rebuild.

## 3. Local look (US1)

Run `npm run preview` and open DevTools device mode at 360×640:

- `/` and `/en`: without scrolling, you see the badge (role, remote, UTC+7), the name and "Fullstack Developer". The CV button downloads the page-language PDF.
- `/about` and `/en/about`: "Work preferences" shows four rows and a CV link.
- Any page: the footer has LinkedIn and email icons, and the header's "Let's Talk" reaches the contact form, each in one click (SC-005).
- Set `JOB.CV.en = ''`, rebuild, then open `/en`: the button reads "Get CV (Vietnamese)" and downloads the Vietnamese PDF. Set it back afterwards.

## 4. After deploy

- `curl -sI https://www.baoanhit.io.vn/cv/Huynh-Bao-Anh-CV-en.pdf` shows `x-robots-tag: noindex` (contract C7).
- validator.schema.org on `/`, `/about`, `/en` and `/en/about`: 0 errors, and `Person` shows `seeks`, `hasOccupation`, `knowsAbout` and `knowsLanguage` (SC-003).
- Lighthouse (mobile) on `/` and `/en/about`: SEO 100, Accessibility ≥ 95 (SC-006).
- 5-second test: show `/` to 5 people and `/en` to 5 people. At least 4 of each group can name the role, remote and the time zone (SC-001).

## 5. Profiles and tracking (US3)

- The owner follows `docs/remote-job-guide.md` and ticks its checklist for LinkedIn and GitHub (SC-008).
- 60 days after release, Search Console → Performance shows queries containing "remote" or role plus technology (target ≥ 10), and the site in the top 3 for "Huynh Bao Anh developer" (SC-007, tracked).

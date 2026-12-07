# Feature Specification: Site SEO

**Feature Branch**: `update-ui`
**Created**: 2026-12-03
**Status**: Draft
**Input**: User description: "Thêm tính năng seo cho web"

## Context

Feature 003 already gave each page its own title, description and social preview, and the automated SEO audit scores 100. That audit only checks basics. Checking the live site on 2026-12-03 showed gaps it does not catch:

- **Pages are empty until scripts run.** The content delivered for every page, including project pages, has no text. Search engines and AI assistants that do not run scripts see nothing but the title and description.
- **No site map.** `/sitemap.xml` answers with the home page instead of a list of pages.
- **Unknown addresses claim to exist.** `/khong-ton-tai` and `/project/khong-co` answer "OK" with the home page's title, so search engines may index junk copies of Home.
- **Personal pages are open to search engines.** `/love`, `/crush` and `/to-tinh` can be indexed, and they carry the home page's title and description.
- **No preferred address per page.** `/project`, `/project/` and `/project?category=x` are all served as separate pages with the same content.
- **No structured facts** about who the owner is or what each project is.
- **Missing main headings.** The Projects list and About pages have no main heading.
- **Long descriptions.** 8 of 13 project descriptions are over 160 characters (up to 237), so search results will cut them off.
- **English is invisible.** Both languages share one address, and the language choice is remembered in the visitor's browser, so search engines only ever see Vietnamese. The English text itself is complete for every project and interface label, except one sentence on About that stays Vietnamese in the English view.

## Clarifications

### Session 2026-12-03

- Q: Should the English version be findable in search, or should search cover Vietnamese only? → A: Yes. Every public page gets an English version at its own address under `/en` (Option B).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Search engines can find and read every public page (Priority: P1)

The owner wants each public page (Home, Projects, About and every project) to be discoverable and fully readable by search engines and AI assistants, including those that do not run scripts.

**Why this priority**: A page that cannot be discovered or read cannot rank. Everything else depends on this.

**Independent Test**: Turn scripts off in a browser and open each address listed in the site map. Each one shows its main heading and main text.

**Acceptance Scenarios**:

1. **Given** scripts are off, **When** a project page is opened, **Then** its title, description, technologies and any detail sections are readable.
2. **Given** the site map, **When** it is requested, **Then** it lists Home, Projects, About and every project exactly once per published language, and nothing else.
3. **Given** the crawler rules file, **When** it is requested, **Then** it points to the site map.
4. **Given** a new project is added to the site's project data, **When** the site is published, **Then** the project appears in the site map and has a readable page without any extra manual step.
5. **Given** a visitor with scripts on, **When** any page loads, **Then** it looks and behaves as it does today, with no flash of wrong content, wrong theme or wrong language.

---

### User Story 2 - Only the right pages appear in search results (Priority: P1)

The owner wants search results to show one clean entry per real page, with no duplicates, no error pages and no personal pages.

**Why this priority**: Personal pages appearing next to a professional profile would embarrass the owner, and junk copies of Home weaken the real one.

**Independent Test**: Request a mistyped address, an unknown project, each personal page and a filtered project list, and check what each one tells search engines.

**Acceptance Scenarios**:

1. **Given** an unknown address or unknown project, **When** it is requested, **Then** the site answers "not found" to search engines and the visitor still sees the existing not-found screen.
2. **Given** `/love`, `/crush` or `/to-tinh`, **When** a search engine reads it, **Then** it is told not to index the page. Visitors with the link can still open it.
3. **Given** `/project/` or `/project?category=x`, **When** a search engine reads it, **Then** it is told that `/project` is the preferred address.
4. **Given** any public page, **When** it is read, **Then** its preferred address matches its entry in the site map.

---

### User Story 3 - Results look clear and earn the click (Priority: P2)

A recruiter searching for the owner's name or a project name sees a result with a specific title and a complete description, and search engines understand that the site is about a person and their projects.

**Why this priority**: It improves how results look once pages are indexed (US1, US2).

**Independent Test**: Run each page type through a public structured-data checker and compare titles and descriptions with the length limits.

**Acceptance Scenarios**:

1. **Given** any public page, **When** its search title and description are read, **Then** both are unique among pages in the same language, the title is at most 60 characters and the description is 50–160 characters.
2. **Given** the Home or About page, **When** checked, **Then** it states the owner's name, job title, site address and public profiles in a form search engines understand, with no errors.
3. **Given** a project page, **When** checked, **Then** it states the project's name, description, author and technologies, and its place under Home › Projects, with no errors.
4. **Given** any public page, **When** its headings are read, **Then** there is exactly one main heading and it describes that page.

---

### User Story 4 - Owner can see how the site performs in search (Priority: P3)

The owner proves ownership of the site to Google Search Console and Bing Webmaster Tools, submits the site map, and then sees which pages are indexed and which searches lead to them.

**Why this priority**: It is how the owner learns whether the rest worked, but it is not needed for the site to be indexed.

**Independent Test**: Following the written guide, the owner verifies the live site in Google Search Console and submits the site map, which is accepted with no errors.

**Acceptance Scenarios**:

1. **Given** a verification code from Google or Bing, **When** the owner sets it in the hosting settings and republishes, **Then** verification succeeds without a code change.
2. **Given** no verification code is set, **When** the site is published, **Then** no empty verification tag is present.

---

### User Story 5 - English searches find English pages (Priority: P3)

A recruiter abroad searches in English and lands on an English page. Every public page has an English version at the same address under `/en` (e.g. `/en`, `/en/about`, `/en/project/chia-tien`). Vietnamese keeps today's addresses, so every link already shared still works.

**Why this priority**: It widens the audience to international employers, but it builds on US1–US3: each English page needs the same readable content, preferred address and search details.

**Independent Test**: With scripts off and no saved language, open `/en/project/chia-tien`: the page is in English and points to its Vietnamese version. Then turn scripts on, switch language, and arrive at `/project/chia-tien`.

**Acceptance Scenarios**:

1. **Given** any public page, **When** a search engine reads it, **Then** it declares its own language and the addresses of both language versions, and the two versions refer to each other.
2. **Given** a visitor on any public page, **When** they switch language from the header or the command palette, **Then** they arrive at the same page in the other language, with any active project filter kept.
3. **Given** a visitor on an English page, **When** they follow any internal link or command palette item, **Then** they stay in English.
4. **Given** an English address, **When** anyone opens it, **Then** it shows in English whatever language they chose before, and the same rule applies to Vietnamese addresses.
5. **Given** an English link, **When** it is shared on social platforms, **Then** the preview title and description are in English.
6. **Given** any English page, **When** it is read, **Then** no Vietnamese sentence remains apart from proper names and the language switch label.

### Edge Cases

- A project whose description is longer than 160 characters: the search description is shortened at a word boundary, or a separate short description is used. The text on the page stays complete.
- A project with only the required information (no challenges, results or gallery): its page is still readable without scripts and leaves no empty sections.
- Sections that rely on live data (GitHub activity) or are empty (testimonials): they are left out of the script-free content, and no placeholder text gets indexed.
- A visitor who previously chose light or dark mode opens a page: their choice still applies, with no visible error.
- A visitor who previously chose English opens a Vietnamese address: the page shows in Vietnamese, because the address decides the language. They are not redirected.
- An unknown address under `/en`: the not-found screen shows in English and its links lead to the English Home and Projects.
- `/en/love`, `/en/crush` and `/en/to-tinh` do not exist and answer "not found".
- An old shared link with a filter (`/project?category=x`) still opens with the filter applied.
- Preview deployments (temporary addresses made for each change) must not compete with the live site in search.
- The site moves to its own domain later: every address in the site map, preferred addresses and structured facts changes through one setting.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Home, Projects, About and every project page MUST deliver their main heading and main text, in the language of the address, without needing scripts.
- **FR-002**: The site MUST provide a site map listing every public page once, generated from the same project data the site displays.
- **FR-003**: The crawler rules file MUST allow public pages and point to the site map.
- **FR-004**: Unknown addresses and unknown projects MUST answer "not found" to search engines while showing the existing not-found screen to visitors.
- **FR-005**: `/love`, `/crush` and `/to-tinh` MUST tell search engines not to index them, MUST NOT appear in the site map or be named in the crawler rules file, and MUST remain reachable by link.
- **FR-006**: Every public page MUST declare one preferred address, without a trailing slash (except the Vietnamese Home, `/`) or filter parameters. English pages MUST prefer their own `/en` address, not the Vietnamese one.
- **FR-007**: Every public page MUST have a title of at most 60 characters and a description of 50–160 characters, written in the page's language and unique among pages in that language.
- **FR-008**: Every public page MUST have exactly one main heading that describes the page.
- **FR-009**: Home and About MUST provide structured facts about the owner. Each project page MUST provide structured facts about the project and its place in the site. These facts MUST match what the page visibly shows; invented ratings, reviews or figures are not allowed.
- **FR-010**: The owner MUST be able to add Google and Bing ownership codes through hosting settings, without changing code.
- **FR-011**: A short guide in Vietnamese MUST explain how to verify the site in Google Search Console and Bing Webmaster Tools and submit the site map.
- **FR-012**: The site's public address MUST come from one setting used by every SEO element.
- **FR-013**: Publishing MUST fail with a clear message if a public page is missing from the site map, lacks readable content, or breaks the title or description rules in FR-007.
- **FR-014**: Existing behavior MUST keep working: theme, language switch, command palette, project filters, contact form, social previews and page-to-page navigation. The one intended change is that the address, not the saved choice, now decides the language (FR-017).
- **FR-015**: Preview deployments MUST NOT be indexable as separate copies of the site.
- **FR-016**: Every public page MUST exist in English under `/en` at the matching address, while Vietnamese addresses stay unchanged.
- **FR-017**: The address MUST decide the page language. Switching language MUST move the visitor to the matching address in the other language and keep active filters, and internal navigation MUST stay in the current language.
- **FR-018**: Both versions of a page MUST declare each other as language versions, with Vietnamese as the default for visitors whose language matches neither.
- **FR-019**: English pages MUST contain no untranslated Vietnamese sentences, including the one found on About.

### Key Entities

- **Public page**: address, language, title, description, main heading, main text, preferred address and the address of its other language version. There will be 32: Home, Projects, About and 13 projects, each in Vietnamese and English.
- **Hidden page**: reachable by link but not indexable (`/love`, `/crush`, `/to-tinh`).
- **Owner profile**: name, job title, site address, photo and public profile links, taken from what the site already shows.
- **Project facts**: name, description, technologies, author and, where present, live and source links.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With scripts off, 32 of 32 public pages show their main heading and main text in the language of their address.
- **SC-002**: The site map lists 32 of 32 public pages, and every listed address opens successfully and names itself as the preferred address.
- **SC-003**: 100% of tested unknown addresses answer "not found", and 3 of 3 personal pages are marked as not indexable.
- **SC-004**: A public structured-data checker reports 0 errors on Home, About and every project page.
- **SC-005**: 0 duplicate titles or descriptions within a language, and 0 outside the length limits.
- **SC-006**: Every public page keeps an SEO audit score of 100 and an accessibility score of at least 95 on mobile.
- **SC-007**: On Home, the main content appears within 2.5 seconds in a simulated mid-range phone test on a slow mobile connection (4.5 seconds on 2026-11-27).
- **SC-008**: Within 30 days of the owner submitting the site map, at least 24 of 32 public pages are reported as indexed, and searching for the exact site address returns Home. This depends on the search engines, so it is tracked and does not block release.
- **SC-009**: 16 of 16 page pairs correctly refer to each other as language versions, and switching language from any public page reaches its counterpart in one action.

## Assumptions

- The live address stays `portfolio-two-azure-14.vercel.app` for now. A custom domain would help ranking and recognition but is the owner's purchase decision; FR-012 makes a later move simple.
- Personal pages should not be in search results, since they are not part of the professional portfolio.
- AI assistants' crawlers are welcome, as the owner wants to be found by recruiters however they search.
- The single shared preview image from feature 003 stays.
- Making content readable without scripts (FR-001) also covers the prerendering follow-up noted in feature 003 for the unmet performance target.
- The owner creates the Google and Bing accounts, sets the codes in the hosting settings and submits the site map.
- The existing English text is good enough to publish; it is not professionally re-edited.
- Visitors are never redirected by browser language or location, since that can hide one version from search engines.
- Structured facts use only information already shown on the site. No new personal information is published.

## Out of Scope

- A blog, articles or keyword-targeted landing pages.
- Paid ads, buying or building backlinks, and guaranteed ranking positions.
- Visitor analytics or tracking.
- Buying or configuring a custom domain.
- Rewriting the full project content, beyond shortening search descriptions.
- Languages other than Vietnamese and English, and English versions of the personal pages.

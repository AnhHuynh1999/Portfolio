# Feature Specification: Remote Job SEO

**Feature Branch**: `update-ui`
**Created**: 2026-12-08
**Status**: Draft
**Input**: User description: "Seo tìm công việc remote với vị trí phù hợp"

## Context

Feature 004 made every public page findable and readable in Vietnamese and English at `www.baoanhit.io.vn`. Search engines can now read the site, but the site never says what the owner wants: a remote job in a suitable role. The site's content on 2026-12-08 shows these gaps:

- **"Remote" appears nowhere.** No page title, search description, heading or structured fact mentions remote work. A recruiter cannot tell whether the owner works remotely, and search engines cannot match the site to remote-hiring searches.
- **The two languages say different things about availability.** The English badge says "Available for new opportunities". The Vietnamese one says "Sẵn sàng nhận dự án mới" (open to new projects), which reads as freelance only.
- **Location without time zone.** The site shows "Dong Thap / Ho Chi Minh City, Vietnam" but not the time zone or the working hours a remote team needs to overlap with.
- **No CV.** The "Get Resume / CV" button is hidden because no CV is set.
- **Role claims vary.** Page titles say "Fullstack Developer", while the rotating hero titles also claim "Solution Architect" ("Kiến Trúc Sư Phần Mềm"). The experience section shows full-time work since 10/2023, plus part-time work while studying from 2019 to 2023.
- **Structured facts** give only a job title. They do not say the owner is looking for work, for which role, or that remote work suits them.
- **Public profiles are unchecked.** LinkedIn was linked from the site on 2026-12-08. Its headline, and the GitHub bio, have not been compared with what the site says.

**What search can realistically do.** Generic searches such as "remote fullstack developer" are dominated by job boards and LinkedIn, and a personal site rarely ranks there. The site can win:

1. Searches for the owner's name, which recruiters make after seeing an application or a LinkedIn profile.
2. Narrower searches that combine role, technology, remote and Vietnam.
3. The visit itself: a recruiter who lands on the site must understand the fit and be able to act within seconds.

Most recruiters look for remote candidates on LinkedIn, so keeping LinkedIn and GitHub consistent with the site is part of this feature.

## Clarifications

### Session 2026-12-08

- Q: Which roles and which seniority level should the site present the owner for? → A: "Fullstack Developer", with React/Next.js (frontend) and Node.js/NestJS (backend) as specialties, and no seniority level stated (Option B). "Solution Architect" is removed or reworded.
- Q: How does a recruiter get the CV? → A: It can be downloaded from the site, with a Vietnamese and an English version (Option A).
- Q: Which recruiters come first? → A: Both. Each language targets its own market: Vietnamese pages for Vietnamese companies hiring remotely, English pages for companies abroad (Option C).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A recruiter sees the remote fit in seconds (Priority: P1)

A recruiter arrives from a search, LinkedIn or a job application. Without scrolling, they learn that the owner is looking for a remote job, in which role, with which main technologies and in which time zone. They can then reach the owner or get the CV in one action.

**Why this priority**: Every visit, from any channel, passes through this screen. It is what turns a visit into an interview, and it helps even before search rankings improve.

**Independent Test**: Show the Home page's first screen for 5 seconds to 5 people who do not know the owner, on a phone and on a desktop. Then ask them for the role, whether the owner works remotely, the time zone, and how to make contact.

**Acceptance Scenarios**:

1. **Given** Home in either language, **When** the first screen loads on a phone or a desktop, **Then** it states the target role, that the owner is open to remote work, and the owner's time zone.
2. **Given** the availability badge, **When** it is read in Vietnamese and in English, **Then** both say the same thing: open to remote jobs, not only to projects.
3. **Given** About in either language, **When** a recruiter reads it, **Then** it states the owner's work preferences: remote, the kinds of engagement accepted, the time zone, the working hours the owner can share with a team, and the languages the owner speaks.
4. **Given** any public page, **When** a recruiter wants to make contact, **Then** email, LinkedIn and the contact form are each reachable in one action.
5. **Given** Home or About, **When** a recruiter wants the CV, **Then** they can download it in the page's language in one action.

---

### User Story 2 - Role and remote searches lead to the site (Priority: P1)

A recruiter searches for the owner's name, or for a role together with remote and the owner's technologies (e.g. "remote fullstack developer Vietnam React NestJS"). The site's result names the role and says the owner works remotely, so it earns the click.

**Why this priority**: Searches for the owner's name and narrow role searches are the ones a personal site can win. The search result is the first thing the recruiter reads.

**Independent Test**: Read the search title, search description and structured facts of Home and About in both languages, then run both pages through a public structured-data checker.

**Acceptance Scenarios**:

1. **Given** Home and About in each language, **When** their search title and description are read, **Then** they name the role and remote availability, the description also names the main technologies, and both stay within feature 004's length limits (title at most 60 characters, description 50–160).
2. **Given** a search for the owner's full name, written with or without Vietnamese accents ("Huỳnh Bảo Anh", "Huynh Bao Anh"), **When** the site appears in the results, **Then** its title or description names the role and remote availability.
3. **Given** Home or About, **When** checked by a public structured-data checker, **Then** it states that the owner is looking for a remote job in the target role, with 0 errors, and these facts match the visible text.
4. **Given** a Vietnamese page, **When** its search text is read, **Then** it speaks to Vietnamese companies hiring remotely, using the words they search with ("remote", "làm việc từ xa").
5. **Given** an English page, **When** its search text is read, **Then** it speaks to companies abroad, using "remote", the role name and "Vietnam" or the time zone.

---

### User Story 3 - The owner's public profiles tell the same story (Priority: P2)

The owner follows a short Vietnamese guide to make LinkedIn and GitHub say what the site says: the same role, remote availability, main technologies, and a link back to the site.

**Why this priority**: LinkedIn is where most recruiters look for remote candidates. Profiles that agree with each other and link to the site strengthen name searches and the recruiter's trust. The owner makes these changes by hand, so they can happen at any time after US1 and US2.

**Independent Test**: The owner follows the guide, then ticks the guide's checklist for each profile.

**Acceptance Scenarios**:

1. **Given** the guide, **When** the owner follows it for LinkedIn, **Then** the headline names the role, remote and the main technologies, "Open to work" lists the target roles with remote selected, and the profile links to the site.
2. **Given** the guide, **When** the owner follows it for GitHub, **Then** the bio names the role and remote, the profile links to the site, and the pinned repositories match projects shown on the site.
3. **Given** the guide, **When** the owner opens Google Search Console 4 or more weeks after release, **Then** the guide shows how to see which searches with "remote", the role or the owner's name led to the site.

### Edge Cases

- **The owner gets hired.** Turning availability off in one place removes every open-to-work message from the badge, search titles, search descriptions and structured facts, in both languages, leaving nothing that still claims the owner is looking.
- **A recruiter on a small phone.** The role, remote availability and time zone still show without scrolling.
- **A name search without accents** ("Huynh Bao Anh") still matches the owner's structured facts, which already list this spelling as an alternate name.
- **Inflated titles.** No role title anywhere on the site (headings, rotating hero titles, search titles, structured facts) claims a role or seniority beyond the experience the site shows.
- **The site's experience changes.** When the role, employers or dates on the site change, both CVs are updated in the same release, so they never disagree with the site (FR-008).
- **A CV is missing in one language.** That page shows no broken download. It offers the CV in the other language and says which language it is.
- **Personal pages** (`/love`, `/crush`, `/to-tinh`) stay hidden from search and carry no job messages.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: One setting controlled by the owner MUST decide whether the site says the owner is open to work. Turning it off MUST remove every open-to-work message (badge, search titles, search descriptions, structured facts, contact invitation) in both languages at once.
- **FR-002**: While the owner is open to work, Home's first screen MUST state the target role, openness to remote work and the owner's time zone, in the page's language, without scrolling on a phone.
- **FR-003**: The availability message MUST say the same thing in both languages and MUST cover remote jobs, not only projects.
- **FR-004**: About MUST include the owner's work preferences: remote, the kinds of engagement accepted, time zone, the working hours the owner can share with a team, and the languages the owner speaks.
- **FR-005**: The search titles and descriptions of Home and About MUST name the role and remote availability in both languages. The descriptions MUST also name the main technologies. All of them MUST stay within feature 004's length and uniqueness rules, and publishing MUST still fail if they break them.
- **FR-006**: Home and About MUST state, in a form search engines understand, that the owner is looking for a remote job in the target role. These facts MUST match the visible text and MUST NOT appear while the owner is not open to work (FR-001).
- **FR-007**: The site MUST present the owner as a "Fullstack Developer", with React/Next.js (frontend) and Node.js/NestJS (backend) as specialties, and MUST NOT state a seniority level. Every role title on the site (headings, rotating hero titles, search titles, structured facts) MUST agree with this and with the experience shown, so "Solution Architect" ("Kiến Trúc Sư Phần Mềm") is removed or reworded.
- **FR-008**: Home and About MUST let a recruiter download the owner's CV in one action, in the page's language: Vietnamese on Vietnamese pages, English on English pages. Each CV MUST match the site's role, employers and dates.
- **FR-009**: From any public page, email, LinkedIn and the contact form MUST each be reachable in one action. While the owner is open to work, the contact section MUST invite remote job offers.
- **FR-010**: Each language MUST target its own market in its search titles, search descriptions and Home first screen. Vietnamese pages MUST address Vietnamese companies hiring remotely. English pages MUST address companies abroad, and MUST state the time zone and the working hours the owner can share with a team.
- **FR-011**: A short guide in Vietnamese MUST explain how to align LinkedIn (headline, About, "Open to work" with remote, link to the site) and GitHub (bio, profile page, pinned repositories, link to the site) with the site. It MUST also explain how to find searches containing "remote", the role or the owner's name in Google Search Console.
- **FR-012**: Everything from feature 004 MUST keep working: 32 public pages readable without scripts, the site map, address-based language, hidden personal pages, and the publishing checks.
- **FR-013**: The site MUST NOT publish new personal information beyond what the owner approves for this feature (target roles, engagement types, time zone, working hours, spoken languages and the CV). Salary expectations and exact addresses MUST NOT be published.

### Key Entities

- **Job preferences**: open to work (on or off), target roles, kinds of engagement, remote, time zone, working hours shared with a team, spoken languages and the CV in Vietnamese and English. The owner sets these once, and every message on the site comes from them.
- **Owner profile** (from feature 004): name, alternate names, job title, site address, photo and public profile links. It is extended with the job preferences while the owner is open to work.
- **Public profile**: LinkedIn or GitHub, with its headline or bio and its link back to the site. The owner edits it by hand.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a 5-second first-screen test with 5 people, at least 4 correctly name the role, that the owner is open to remote work, and the time zone, in each language.
- **SC-002**: 4 of 4 search title and description pairs (Home and About, in two languages) name the role and remote availability, and 0 break the length or uniqueness limits.
- **SC-003**: A public structured-data checker reports 0 errors on Home and About in both languages, and finds the owner's remote job-seeking facts on each.
- **SC-004**: Turning availability off removes 100% of open-to-work messages from the 32 public pages with one change.
- **SC-005**: On 32 of 32 public pages, email, LinkedIn and the contact form are each reachable in one action. On 4 of 4 Home and About pages, the CV in the page's language downloads in one action.
- **SC-006**: Every public page keeps an SEO audit score of 100 and an accessibility score of at least 95 on mobile.
- **SC-007**: Within 60 days of release, Search Console shows the site in results for at least 10 different searches that contain "remote", or the role together with a technology. A search for "Huynh Bao Anh developer" shows the site in the top 3 results. This depends on the search engines, so it is tracked and does not block release.
- **SC-008**: After following the guide, 2 of 2 public profiles (LinkedIn, GitHub) pass its checklist: role, remote, main technologies and a link to the site.

## Assumptions

- The owner works from Vietnam, in UTC+7. The owner supplies the working hours they can share with a team and their English level.
- The owner supplies the two CV files (Vietnamese and English) and keeps them up to date. The CV stays downloadable even when availability is turned off, since it is not an open-to-work message.
- The kinds of engagement accepted are full-time remote employment and long-term contracts. Freelance projects stay welcome but come second.
- The location shown stays at city level ("Dong Thap / Ho Chi Minh City, Vietnam"). The email and phone number are already public and stay as they are.
- There is no separate "hire me" page. Home and About carry the message, because generic remote-job searches are dominated by job boards and a thin extra page would mostly repeat Home.
- Search rankings depend on the search engines, so SC-007 is tracked after release.
- The owner edits LinkedIn and GitHub themselves, following the guide.
- This feature builds on feature 004: address-based language, structured facts, site map and publishing checks.

## Out of Scope

- Searching for jobs, tracking applications, creating job-board accounts or applying automatically.
- Keyword landing pages, a blog or articles.
- Visitor analytics or tracking, including counts of CV downloads.
- Publishing salary or rate expectations.
- Editing LinkedIn or GitHub on the owner's behalf.
- Paid promotion, backlinks or guaranteed ranking positions.

# Tasks: Affiliate Links Hub

**Input**: Design documents from /specs/001-affiliate-links-hub/
**Prerequisites**: plan.md (required), spec.md (required)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm project scaffolding and feature boundaries for the module split.

- [x] T001 Confirm feature module boundaries and paths in specs/001-affiliate-links-hub/tasks.md
- [x] T002 Create API route directory scaffold for tracking in src/app/api/track-click/
- [x] T003 [P] Add environment variable documentation for Google Sheet CSV URL in README.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build shared data contracts and data-loading primitives required by all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T004 Define core domain types (`AffiliateItem`, `Platform`, `ClickEvent`, `FilterState`) in src/lib/types.ts
- [x] T005 Implement CSV parsing + row normalization helpers with invalid-row handling in src/lib/csv.ts
- [x] T006 Implement Google Sheet CSV fetch and orchestration helpers in src/lib/sheet.ts
- [x] T007 Wire foundational exports/imports across source modules in src/lib/types.ts

**Checkpoint**: Foundation ready — user story work can begin.

---

## Phase 3: User Story 1 - Browse and open affiliate offers (Priority: P1) 🎯 MVP

**Goal**: Render valid TikTok Shop and Shopee affiliate items and allow outbound navigation.

**Independent Test**: Load the page with valid CSV data and verify item cards render and links open marketplace URLs.

### Implementation for User Story 1

- [x] T008 [US1] Build reusable affiliate item card UI in src/components/affiliate-card.tsx
- [x] T009 [US1] Implement server-rendered page data loading and base list rendering in src/app/page.tsx
- [x] T010 [US1] Add list states (loading fallback, empty results, source error) in src/app/page.tsx
- [x] T011 [US1] Wire outbound affiliate link CTA behavior for each rendered card in src/components/affiliate-card.tsx

**Checkpoint**: User Story 1 is independently functional and demo-ready.

---

## Phase 4: User Story 2 - Find relevant items with search and platform filter (Priority: P2)

**Goal**: Allow visitors to narrow results by keyword and platform without page reload.

**Independent Test**: Enter a keyword and switch platform filters; verify results update correctly and show no-results state when applicable.

### Implementation for User Story 2

- [x] T012 [US2] Create client-side search/filter container component in src/app/page-client.tsx
- [x] T013 [US2] Integrate `page-client` with server page handoff in src/app/page.tsx
- [x] T014 [US2] Implement combined keyword + platform filtering logic in src/app/page-client.tsx
- [x] T015 [US2] Render filtered result set and no-match state in src/app/page-client.tsx

**Checkpoint**: User Stories 1 and 2 both work independently.

---

## Phase 5: User Story 3 - Track outbound click activity reliably (Priority: P3)

**Goal**: Record click events to GA4 (when available) and API endpoint, without blocking outbound navigation.

**Independent Test**: Click links under normal and failure conditions; confirm event attempts are made while navigation still proceeds.

### Implementation for User Story 3

- [x] T016 [US3] Implement shared click-tracking payload + dispatch helpers in src/lib/tracking.ts
- [x] T017 [US3] Implement click tracking route handler (`POST /api/track-click`) in src/app/api/track-click/route.ts
- [x] T018 [US3] Integrate non-blocking tracking call from card click action in src/components/affiliate-card.tsx
- [x] T019 [US3] Add GA4 optional emission plus API fallback handling in src/lib/tracking.ts

**Checkpoint**: All user stories are independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improve reliability and delivery quality across stories.

- [ ] T020 [P] Improve malformed-row diagnostics and safe defaults in src/lib/csv.ts
- [ ] T021 [P] Accessibility and UI polish for card and filter controls in src/components/affiliate-card.tsx
- [ ] T022 Validate full acceptance flow and record completion notes in specs/001-affiliate-links-hub/task.md

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 (Setup): no dependencies.
- Phase 2 (Foundational): depends on Phase 1 and blocks all user stories.
- Phase 3 (US1): depends on Phase 2.
- Phase 4 (US2): depends on Phase 3 outputs for list handoff and card rendering.
- Phase 5 (US3): depends on Phase 3 outputs for outbound click surfaces.
- Phase 6 (Polish): depends on completion of desired user stories.

### User Story Dependency Graph

- US1 (P1) → enables base item rendering and outbound clicks.
- US2 (P2) depends on US1 base list rendering.
- US3 (P3) depends on US1 click surfaces; can proceed in parallel with US2 after US1 is complete.

Graph: `US1 -> {US2, US3}`

### Within Each User Story

- Build required UI/data primitives first.
- Integrate into page flow second.
- Finish with independent validation for that story.

---

## Parallel Opportunities

- Setup: T003 can run in parallel with T001–T002.
- Polish: T020 and T021 can run in parallel.
- After US1 completion: US2 (T012–T015) and US3 (T016–T019) can proceed in parallel if different contributors are available.

### Parallel Example: User Story 1

- T008 [US1] in src/components/affiliate-card.tsx
- T010 [US1] in src/app/page.tsx

### Parallel Example: User Story 2

- T014 [US2] in src/app/page-client.tsx
- T015 [US2] in src/app/page-client.tsx (after logic is complete)

### Parallel Example: User Story 3

- T017 [US3] in src/app/api/track-click/route.ts
- T016 [US3] in src/lib/tracking.ts

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (US1).
3. Validate US1 independently.
4. Demo/deploy MVP.

### Incremental Delivery

1. Deliver US1 (core list + outbound action).
2. Deliver US2 (search and platform filtering).
3. Deliver US3 (tracking reliability).
4. Apply polish tasks.

### Parallel Team Strategy

1. Team completes Setup + Foundational together.
2. One developer advances US2 while another advances US3 after US1 is done.
3. Merge and validate cross-cutting polish before release.

# Roadmap: Idea Forge

## Overview

Ship a local-first idea capture and prioritization tool by establishing a shared data core and CLI first, then layering a local web UI, followed by search/filter and export capabilities.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation + CLI** - Shared core, SQLite schema, and CLI capture/list
- [x] **Phase 2: Local Server + List UI** - Serve local UI with inline editing and sorting
- [x] **Phase 3: Search + Filter** - Text search and tag filtering in UI
- [x] **Phase 4: Export (CLI)** - CSV/JSON export from CLI
- [x] **Phase 5: Export (UI)** - Download CSV/JSON from the web UI
- [x] **Phase 6: Projects** - Organize ideas by project in UI + CLI

## Phase Details

### Phase 1: Foundation + CLI
**Goal**: Establish schema, shared domain logic, and CLI capture/list with RICE scoring
**Depends on**: Nothing (first phase)
**Requirements**: CAPT-01, DATA-01, DATA-02, RICE-01
**Success Criteria** (what must be TRUE):
  1. User can add an idea via CLI with title/description/tags and it persists to SQLite
  2. User can list ideas via CLI and see computed RICE score
  3. SQLite database exists at ~/.idea-forge/ideas.db and is used by CLI
**Plans**: 3 plans

Plans:
- [x] 01-01: Define schema + migrations and shared domain module
- [x] 01-02: Implement CLI add/list commands using shared core
- [x] 01-03: Implement RICE scoring rules and validation

### Phase 2: Local Server + List UI
**Goal**: Serve local web UI with list view and inline editing
**Depends on**: Phase 1
**Requirements**: CAPT-02, EDIT-01, EDIT-02, SERV-01, RICE-02
**Success Criteria** (what must be TRUE):
  1. User can run `idea serve` and open the UI on localhost
  2. UI lists ideas from SQLite and sorts by score
  3. Inline edits (title/description/tags/RICE) persist to SQLite
**Plans**: 3 plans

Plans:
- [x] 02-01: Implement local server + API endpoints
- [x] 02-02: Build list UI with inline editing
- [x] 02-03: Wire sorting + optimistic updates + validation feedback

### Phase 3: Search + Filter
**Goal**: Add text search and tag filtering to the UI
**Depends on**: Phase 2
**Requirements**: FIND-01, FIND-02
**Success Criteria** (what must be TRUE):
  1. User can search across title/description and see filtered list
  2. User can filter ideas by tag
**Plans**: 2 plans

Plans:
- [x] 03-01: Implement search + filter API support
- [x] 03-02: Implement UI search input and tag filters

### Phase 4: Export
**Goal**: Export ideas for portability
**Depends on**: Phase 3
**Requirements**: EXPT-01, EXPT-02
**Success Criteria** (what must be TRUE):
  1. User can export ideas to CSV via CLI
  2. User can export ideas to JSON via CLI
**Plans**: 1 plan

Plans:
- [x] 04-01: Implement CSV/JSON export commands

### Phase 5: Export (UI)
**Goal**: Export ideas from the web UI
**Depends on**: Phase 4
**Requirements**: EXPT-03
**Success Criteria** (what must be TRUE):
  1. UI provides export controls with format selector and “include filters” toggle
  2. Export triggers a browser download in selected format
  3. When filters are included, export respects current search/tags; otherwise exports all
**Plans**: 1 plan

Plans:
- [x] 05-01: Add UI export controls + download behavior

### Phase 6: Projects
**Goal**: Organize ideas by project in UI + CLI
**Depends on**: Phase 5
**Requirements**: PROJ-01, PROJ-02, PROJ-03, PROJ-04
**Success Criteria** (what must be TRUE):
  1. UI shows project cards and supports entering/exiting a project
  2. Ideas are scoped to the selected project in UI and CLI
  3. CLI supports project selection for create/list/edit/delete
**Plans**: 3 plans

Plans:
- [x] 06-01: Add projects schema + migration (reset existing ideas)
- [x] 06-02: Add CLI project support
- [x] 06-03: Add UI project selection + per-project list

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation + CLI | 3/3 | Verified | 2026-01-23 |
| 2. Local Server + List UI | 3/3 | Verified | 2026-01-23 |
| 3. Search + Filter | 2/2 | Verified | 2026-01-23 |
| 4. Export (CLI) | 1/1 | Verified | 2026-01-23 |
| 5. Export (UI) | 1/1 | Verified | 2026-01-23 |
| 6. Projects | 3/3 | Verified | 2026-01-25 |

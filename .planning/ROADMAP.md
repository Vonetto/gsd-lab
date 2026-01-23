# Roadmap: Idea Forge

## Overview

Ship a local-first idea capture and prioritization tool by establishing a shared data core and CLI first, then layering a local web UI, followed by search/filter and export capabilities.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation + CLI** - Shared core, SQLite schema, and CLI capture/list
- [ ] **Phase 2: Local Server + List UI** - Serve local UI with inline editing and sorting
- [ ] **Phase 3: Search + Filter** - Text search and tag filtering in UI
- [ ] **Phase 4: Export** - CSV/JSON export from CLI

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
- [ ] 02-01: Implement local server + API endpoints
- [ ] 02-02: Build list UI with inline editing
- [ ] 02-03: Wire sorting + optimistic updates + validation feedback

### Phase 3: Search + Filter
**Goal**: Add text search and tag filtering to the UI
**Depends on**: Phase 2
**Requirements**: FIND-01, FIND-02
**Success Criteria** (what must be TRUE):
  1. User can search across title/description and see filtered list
  2. User can filter ideas by tag
**Plans**: 2 plans

Plans:
- [ ] 03-01: Implement search + filter API support
- [ ] 03-02: Implement UI search input and tag filters

### Phase 4: Export
**Goal**: Export ideas for portability
**Depends on**: Phase 3
**Requirements**: EXPT-01, EXPT-02
**Success Criteria** (what must be TRUE):
  1. User can export ideas to CSV via CLI
  2. User can export ideas to JSON via CLI
**Plans**: 1 plan

Plans:
- [ ] 04-01: Implement CSV/JSON export commands

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation + CLI | 3/3 | Verified | 2026-01-23 |
| 2. Local Server + List UI | 3/3 | Verified | 2026-01-23 |
| 3. Search + Filter | 2/2 | Verified | 2026-01-23 |
| 4. Export | 0/1 | Not started | - |

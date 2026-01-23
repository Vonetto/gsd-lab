# Requirements: Idea Forge

**Defined:** 2026-01-23
**Core Value:** Capture and prioritize ideas fast so the next build choice is obvious.

## v1 Requirements

### Capture (CAPT)

- [x] **CAPT-01**: User can create an idea via CLI with title, description, and tags
- [x] **CAPT-02**: User can create an idea via local web form

### Editing (EDIT)

- [x] **EDIT-01**: User can edit title/description/tags inline in the web list
- [x] **EDIT-02**: User can edit RICE fields inline and see score update

### Scoring & Prioritization (RICE)

- [x] **RICE-01**: RICE fields are 1–5 and score = (Reach * Impact * Confidence) / Effort
- [x] **RICE-02**: User can sort ideas by score

### Search & Filter (FIND)

- [x] **FIND-01**: User can search by text across title/description
- [x] **FIND-02**: User can filter by tag

### Storage (DATA)

- [x] **DATA-01**: Ideas persist in SQLite at ~/.idea-forge/ideas.db
- [x] **DATA-02**: CLI and web read/write the same datastore

### Local Server (SERV)

- [x] **SERV-01**: User can run a local server via `idea serve` and open UI on localhost

### Export (EXPT)

- [ ] **EXPT-01**: User can export ideas to CSV
- [ ] **EXPT-02**: User can export ideas to JSON

## v2 Requirements

### Import (IMPT)

- **IMPT-01**: User can import ideas from CSV/JSON

### Reminders (NUDG)

- **NUDG-01**: User receives reminders for stale high-score ideas

### Local Analytics (ANLT)

- **ANLT-01**: User can view local-only analytics (counts by tag/score)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Cloud sync / hosted deployment | Local-first only |
| Multi-user/auth/roles | Solo maker v1 |
| Team voting/collaboration | Out of scope for v1 |
| Kanban/roadmap board | Scope creep vs prioritization list |
| Rich attachments | Storage/complexity vs value |
| Mobile app | Web + CLI only |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CAPT-01 | Phase 1 | Complete |
| CAPT-02 | Phase 2 | Complete |
| EDIT-01 | Phase 2 | Complete |
| EDIT-02 | Phase 2 | Complete |
| RICE-01 | Phase 1 | Complete |
| RICE-02 | Phase 2 | Complete |
| FIND-01 | Phase 3 | Complete |
| FIND-02 | Phase 3 | Complete |
| DATA-01 | Phase 1 | Complete |
| DATA-02 | Phase 1 | Complete |
| SERV-01 | Phase 2 | Complete |
| EXPT-01 | Phase 3 | Pending |
| EXPT-02 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 13 total
- Mapped to phases: 13
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-23*
*Last updated: 2026-01-23 after initial definition*

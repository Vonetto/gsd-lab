---
# Project Research Summary

**Project:** Idea Forge
**Domain:** Local-first productivity tooling (idea capture + prioritization)
**Researched:** 2026-01-22
**Confidence:** MEDIUM

## Executive Summary

Idea Forge is a local-first solo-maker tool that combines a fast CLI for capture with a minimal local web UI for editing and prioritization. Research supports a shared core domain library, SQLite as the single source of truth, and a list-based UI with inline editing and RICE scoring.

A modern TypeScript stack is a practical default: Node.js for both CLI and local server, SQLite for persistence, and a small React UI served locally. Key risks are SQLite write contention, schema drift between CLI and UI, and fragile inline-edit UX; mitigate with WAL mode, shared validation/scoring in the core layer, and optimistic UI with conflict checks.

## Key Findings

### Recommended Stack

The research recommends a single runtime and shared domain layer to avoid drift between CLI and UI. Node.js 22 LTS + TypeScript are suitable for rapid iteration and a unified codebase, with SQLite 3.46 as the local store.

**Core technologies:**
- **Node.js 22 LTS + TypeScript 5.6**: runtime + type safety for CLI/server/UI.
- **SQLite 3.46**: local-first persistence with WAL and strict schema support.
- **Fastify 5.x + React 19 + Vite 6**: local server + UI build and HMR.

### Expected Features

The v1 experience should emphasize fast capture and frictionless prioritization in a single list view with inline edits.

**Must have (table stakes):**
- CLI capture with title/description/tags.
- Local web list with inline editing.
- RICE scoring with computed priority.
- Search and tag filtering.
- Import/export (CSV/JSON) for portability.

**Should have (competitive):**
- CLI + UI parity via shared core.
- "Next build" spotlight of top ideas.

**Defer (v2+):**
- Reminders/nudges, local analytics, richer workflows.

### Architecture Approach

Use a shared domain module for schema, validation, and RICE scoring; both CLI and web server call into it. The web UI talks to a local API that reads/writes SQLite. Bind to localhost only by default.

**Major components:**
1. **Core domain library**: data model, validation, scoring, migrations.
2. **CLI application**: capture/list/edit commands.
3. **Local web server + UI**: list view, inline editing, API.

### Critical Pitfalls

1. **SQLite locking/contention**: use WAL, short transactions, busy timeout.
2. **Schema drift between CLI and UI**: shared migrations and schema checks.
3. **RICE scoring inconsistencies**: centralize scoring, add golden tests.
4. **Inline edit conflicts**: optimistic UI with version/updated_at checks.
5. **Local path portability**: use OS-appropriate app data dirs or env override.
6. **Local server exposure**: bind to 127.0.0.1 by default; warn on override.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Data foundation + CLI MVP
**Rationale:** establish schema, migrations, and core logic first.
**Delivers:** SQLite schema, shared domain module, CLI add/list/edit, RICE scoring.
**Addresses:** capture, scoring, local-first DB, portability defaults.
**Avoids:** validation drift and schema mismatch.

### Phase 2: Local web server + list UI
**Rationale:** build UI on stable domain rules.
**Delivers:** local API, list UI with inline editing, optimistic updates.
**Uses:** Fastify + React + Vite + SQLite.
**Implements:** list view, inline RICE updates, sort/filter.

### Phase 3: UX polish + exports
**Rationale:** improve daily flow after core is stable.
**Delivers:** export/import commands, keyboard shortcuts, UI refinements.

### Phase Ordering Rationale

- Core data model and CLI first to validate schema and scoring.
- UI after domain and API stabilize to avoid rework.
- UX polish and export last to keep v1 scope tight.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2:** inline editing UX patterns and conflict handling.

Phases with standard patterns (skip research-phase):
- **Phase 1:** SQLite schema, migrations, CLI CRUD.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | Solid defaults for local-first CLI + web; verify versions on setup. |
| Features | MEDIUM | Based on domain expectations and v1 goals. |
| Architecture | MEDIUM | Common pattern for shared CLI + web tools. |
| Pitfalls | MEDIUM | Consistent with SQLite + local UI constraints. |

**Overall confidence:** MEDIUM

### Gaps to Address

- Decide DB path strategy across OSes (XDG/APPDATA) and support override env var.
- Confirm export/import scope for v1 (CSV only vs CSV+JSON).
- Validate if single-binary distribution is required later.

## Sources

### Primary (HIGH confidence)
- .planning/research/STACK.md
- .planning/research/FEATURES.md
- .planning/research/ARCHITECTURE.md
- .planning/research/PITFALLS.md

---
*Research completed: 2026-01-22*
*Ready for roadmap: yes*
---

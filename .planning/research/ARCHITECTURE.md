---
# Architecture Research

**Domain:** Local-first CLI + local web app for idea capture/prioritization
**Researched:** 2026-01-22
**Confidence:** MEDIUM

## Standard Architecture

### System Overview
Idea Forge should use a single-user, local-first architecture where both the CLI (`idea`) and the local web UI (`idea serve`) share a common data model and write to the same SQLite database at `~/.idea-forge/ideas.db`. The system should keep networking on the local loopback interface only and avoid any cloud dependencies.

**Core Components**
- **Shared domain module**: Defines the Idea entity (title, description, tags, RICE fields, score), validation (RICE 1–5), and deterministic score calculation. Reused by CLI and web server to avoid drift.
- **SQLite persistence layer**: Manages schema, migrations, and queries. Use SQLite 3.45+ features where available (e.g., `STRICT` tables, `json` functions) and enable `PRAGMA foreign_keys=ON` and `PRAGMA journal_mode=WAL` for integrity and concurrent reads.
- **CLI app (`idea`)**: Command parsing, data entry, and output formatting. Writes to SQLite directly or via the shared data layer. Supports capture and list operations.
- **Local web server (`idea serve`)**: Serves the web UI on localhost, exposes a minimal JSON API for list + inline edits, and reads/writes SQLite. Should bind to `127.0.0.1` by default.
- **Web UI (list + inline edit)**: Runs in the browser, calls local API, renders the prioritized list, and supports inline edits for RICE values and text fields.

**Data Flow**
1. **CLI capture** → parse/validate input → shared domain validation → SQLite write → CLI confirmation output.
2. **Web list load** → browser requests `/api/ideas` → server queries SQLite → returns JSON → UI renders list sorted by score.
3. **Inline edit** → browser `PATCH /api/ideas/:id` with updated fields → server validates with shared domain rules → SQLite update → server returns updated record → UI re-renders affected row.

**Build Order (recommended)**
1. **Define schema + migrations**: Create `ideas` table with fields for title, description, tags (normalized or JSON), RICE scores, computed score, timestamps. Include indexes for score and updated_at.
2. **Implement shared domain module**: RICE validation, score calculation, and data types. Keep test coverage here.
3. **SQLite persistence layer**: Query helpers for create/list/update, with unit tests using a temp DB.
4. **CLI commands**: Start with `idea add` and `idea list`, wiring into the shared module + persistence layer.
5. **Local server API**: Minimal REST endpoints for list/update/create; reuse shared module + persistence.
6. **Web UI**: Build the list view with inline editing; connect to API; add optimistic updates and error handling.
7. **Polish**: Sorting, filtering by tags, and improve UX for RICE editing.

---

---
# Feature Research

**Domain:** Local-first idea capture & prioritization (solo maker)
**Researched:** 2026-01-22
**Confidence:** MEDIUM

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Fast capture via CLI | Makers want to jot ideas without leaving terminal | MEDIUM | `idea add "title" --tags ...` with optional description stdin; prioritize sub-1s latency and local writes to SQLite. |
| Local web list with inline edit | Quick triage in a browser is standard for idea lists | MEDIUM | Simple table/list with editable cells; optimistic UI with debounced writes to SQLite. |
| RICE scoring + computed priority | Prioritization frameworks are the core promise | LOW | 1–5 inputs; compute score = (Reach * Impact * Confidence) / Effort; display sort by score. |
| Search + filter | Users expect to find ideas quickly | MEDIUM | Text search across title/description; tag filter chips; SQLite FTS5 optional. |
| Import/export (CSV/JSON) | Portability is expected in local-first tools | MEDIUM | CLI commands `idea export`/`idea import`; stable schema; avoid vendor lock. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Zero-config offline-first | Works instantly without setup or accounts | LOW | Ship with embedded SQLite + migrations; default DB at `~/.idea-forge/ideas.db`. |
| CLI + UI parity | Capture anywhere, edit anywhere | MEDIUM | Shared core library and schema; ensure identical validations and scoring. |
| “Next build” spotlight | Makes the decision obvious | MEDIUM | Always highlight top 1–3 ideas by score; optionally include last-updated tie-breaker. |
| Lightweight reminders | Keeps backlog alive without noise | MEDIUM | Optional `idea nudge` to surface stale high-score ideas; local cron note. |
| Local-only analytics | Insight without cloud | HIGH | Aggregate counts by tag/score ranges; store locally; no telemetry. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Cloud sync & team collaboration | “I want access everywhere” | Adds auth, conflicts, infra; contradicts local-first | Provide export/import or optional folder-based sync (e.g., user-managed sync). |
| Full kanban/roadmap | Familiar planning UI | Scope blow-up; shifts focus from idea prioritization | Keep list + sort + filters; allow CSV export to other tools. |
| Rich attachments (files, images) | Ideas feel richer | Storage bloat, indexing complexity | Store links/paths in description; optional markdown preview. |
| Multi-user roles & voting | Team decision-making | Requires auth/permissions + consensus logic | Out of scope; document as future extension. |

## Feature Dependencies

| Dependency | Purpose | Suggested Version | Confidence | Notes |
|------------|---------|------------------|------------|-------|
| SQLite | Local storage | 3.45+ | HIGH | Modern SQLite supports JSON/FTS5; bundled via standard drivers. |
| CLI framework | Command parsing + help | TBD (e.g., Cobra 1.8+, Click 8.1+, Typer 0.12+) | MEDIUM | Choose language with good UX for local tools. |
| Web server | Local UI | TBD | MEDIUM | Minimal HTTP server + static assets; avoid heavy frameworks if possible. |
| Front-end UI | Inline editing list | TBD | MEDIUM | Lightweight reactive UI (HTMX 2.x or small React/Vue) depending on stack. |
| DB migration tool | Schema changes | TBD | LOW | Use built-in migrations or lightweight migrate lib matching stack. |

## MVP Suggestions

1. **CLI capture + list**: `idea add`, `idea list`, `idea edit` minimal fields; store to SQLite.
2. **Local web list**: single page list with inline edit of title, tags, and RICE fields.
3. **RICE scoring + sorting**: compute score and default sort descending.
4. **Search + tag filter**: simple text filter + tag chips.
5. **Export**: `idea export --format csv` for portability.

---

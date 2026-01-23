# Phase 1: Foundation + CLI - Research

**Researched:** 2026-01-23
**Domain:** Local-first CLI + SQLite data layer
**Confidence:** MEDIUM

<research_summary>
## Summary

Researched implementation patterns for a local-first CLI that shares a SQLite-backed domain model. The standard approach is a single shared core module (schema + validation + scoring) used by both CLI and future web server, with explicit migrations and SQLite WAL mode to avoid lock issues. A simple, interactive CLI can be built atop a minimal parser library with table output and JSON mode for scripting.

**Primary recommendation:** Build a shared core (schema, validation, scoring, DB access) first, then implement CLI commands that use it. Keep database path configurable and default to a local app data directory (with override via env/flag).
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|-------------|
| Node.js | 22.x LTS | Runtime for CLI | Stable LTS, broad ecosystem |
| TypeScript | 5.6+ | Types and safety | Prevents domain drift across CLI/web |
| SQLite | 3.46+ | Local database | Durable, zero-config, widely supported |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| better-sqlite3 (or sqlite + migrations) | latest | SQLite driver | Fast local reads/writes |
| Commander.js | 12.x | CLI parsing | Subcommands + help text |
| cli-table3 (or equivalent) | latest | Table output | Human-readable list output |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Node.js CLI | Python/Click | Simpler scripts but harder UI integration later |
| better-sqlite3 | libsql | libsql offers replication; not needed v1 |

**Installation:**
```bash
npm install better-sqlite3 commander cli-table3
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
src/
├── core/            # schema, validation, scoring
├── db/              # sqlite access + migrations
├── cli/             # commands + UI output
└── utils/           # shared helpers (paths, formatting)
```

### Pattern 1: Shared domain module
**What:** Centralize schema and scoring in core module used by CLI and later web server
**When to use:** Anytime two interfaces share the same data

### Pattern 2: Migrations-first SQLite
**What:** Always run migrations on startup and track schema_version
**When to use:** Any persistent store that evolves over time

### Anti-Patterns to Avoid
- **Inline SQL in CLI commands:** leads to duplicated logic and drift
- **Storing tags as CSV string:** breaks filtering and search
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CLI parsing | Custom argv parsing | Commander.js | Help text, subcommands, validations handled |
| Table formatting | Manual spacing | cli-table3 | Consistent, readable output |
| DB migrations | Ad-hoc SQL | migration runner | Prevents schema drift |

**Key insight:** Shared tooling avoids drift between CLI and future UI.
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: DB path portability
**What goes wrong:** Hardcoded ~ paths break on Windows or when HOME is unset
**How to avoid:** Use OS-specific app data dirs and allow override env var

### Pitfall 2: Schema drift
**What goes wrong:** CLI and future UI use mismatched schemas
**How to avoid:** Centralize migrations and schema in one core module

### Pitfall 3: Locking errors
**What goes wrong:** "database is locked" when CLI and server both write
**How to avoid:** WAL mode, short transactions, busy timeout
</common_pitfalls>

<sources>
## Sources

### Primary (HIGH confidence)
- SQLite docs (WAL mode, concurrency, migrations)
- Commander.js docs (CLI parsing)

### Secondary (MEDIUM confidence)
- Common patterns from local-first tooling
</sources>

<metadata>
## Metadata

**Research scope:** local-first CLI + SQLite
**Confidence breakdown:** stack MEDIUM, architecture MEDIUM, pitfalls MEDIUM
**Research date:** 2026-01-23
**Valid until:** 2026-02-22
</metadata>

---
*Phase: 01-foundation-cli*
*Research completed: 2026-01-23*
*Ready for planning: yes*

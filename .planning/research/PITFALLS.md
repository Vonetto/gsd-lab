---
# Pitfalls Research

**Domain:** Local-first idea capture + prioritization (CLI + local web UI with SQLite)
**Researched:** 2026-01-22
**Confidence:** MEDIUM

## Critical Pitfalls

### Pitfall 1: SQLite concurrency assumptions

**What goes wrong:**
The CLI and web UI both write to the same SQLite file, but the app assumes writes are always fast and conflict-free. Users experience “database is locked” errors, dropped updates, or UI freezes during simultaneous edits.

**Why it happens:**
Developers underestimate SQLite’s single-writer model and don’t design for write serialization, short transactions, or proper busy handling.

**How to avoid:**
Use WAL mode, keep write transactions short, set a busy timeout (e.g., 2–5s), and queue writes in the web UI. Consider a single write service layer shared by CLI + web process. Validate concurrency with scripted multi-process tests.

**Warning signs:**
Intermittent “database is locked” errors, UI hangs during inline edits, or missed updates after concurrent saves.

**Phase to address:**
Phase 1 (Storage + core data flow)

---

### Pitfall 2: Silent schema drift between CLI and web

**What goes wrong:**
CLI and web assume different schema versions, leading to missing columns, incorrect scoring, or corrupted records when either tool writes data.

**Why it happens:**
Schema changes are made ad hoc without a migration strategy or a shared schema contract.

**How to avoid:**
Introduce explicit migrations from day one (e.g., SQLite migrations with a schema_version table). Make both interfaces depend on the same migration runner and schema definitions, and add a preflight check on startup.

**Warning signs:**
New fields appear in one interface but not the other, or “no such column” errors after updates.

**Phase to address:**
Phase 1 (Storage + core data flow)

---

### Pitfall 3: RICE scoring inconsistency

**What goes wrong:**
RICE scores differ between CLI and web, or rounding/scale errors cause unexpected prioritization. Users lose trust in the ranking.

**Why it happens:**
The formula is duplicated across surfaces and uses different rounding, scale normalization, or missing-value logic.

**How to avoid:**
Centralize RICE computation in a shared module or database view. Define explicit rules for missing values and rounding (e.g., fixed 2-decimal precision). Add golden tests that verify scoring from both interfaces.

**Warning signs:**
Top-ranked ideas change unexpectedly after editing from a different interface, or totals don’t match manual calculation.

**Phase to address:**
Phase 2 (Scoring + prioritization)

---

### Pitfall 4: Inline editing without conflict handling

**What goes wrong:**
The list view overwrites user changes when multiple edits happen quickly (or across CLI + web). Users lose edits or see stale fields.

**Why it happens:**
Inline editing is implemented optimistically without a last-updated check or conflict resolution strategy.

**How to avoid:**
Use updated_at + version checks on write. On conflict, prompt for merge or show a toast with “stale data” and reload. Use ETag-style concurrency control in the web UI.

**Warning signs:**
Edits “bounce back,” changed values revert after refresh, or users report lost text.

**Phase to address:**
Phase 2 (UI + editing UX)

---

### Pitfall 5: Local-first data path portability

**What goes wrong:**
Hardcoding ~/.idea-forge/ideas.db breaks on Windows or when HOME is unset (containers/CI), leading to data loss or crashes.

**Why it happens:**
Assuming POSIX paths and not using platform-aware directories.

**How to avoid:**
Use XDG on Linux, %APPDATA% on Windows, and ~/Library/Application Support on macOS. Provide a CLI flag/env var override (e.g., IDEA_FORGE_DB). Document the resolved path.

**Warning signs:**
Bug reports from Windows users, CI failures, or data appearing in unexpected locations.

**Phase to address:**
Phase 1 (Storage + core data flow)

---

### Pitfall 6: Privacy/security gaps for local web UI

**What goes wrong:**
The local web server binds to 0.0.0.0 by default, exposing the idea list to the LAN. Local files can be read or modified by other users on shared machines.

**Why it happens:**
“Local-only” assumptions lead to lax binding and no origin checks.

**How to avoid:**
Bind to 127.0.0.1 by default, add explicit `--host` override, and use CSRF protections even for local apps. Set restrictive file permissions (0600) on the SQLite DB. Clearly warn if bound to non-localhost.

**Warning signs:**
Unexpected external connections, or users discovering their instance from another device.

**Phase to address:**
Phase 1 (Serve + security defaults)

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Storing tags as a comma-separated string | Simple schema and UI | Hard to filter/search reliably; escaping bugs | Never (use a tags table or JSON with constraints) |
| No migrations, “just edit tables” | Faster iteration early | Broken installs, data loss, schema drift | Only in throwaway prototypes |
| Recompute RICE in UI only | Quick to ship | Data inconsistency across CLI/web; impossible to sort reliably in DB | Never (compute in shared module or DB view) |
| No indexes on list fields | Easy setup | Slow list/filter as ideas grow | Only while <200 ideas and no filtering |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| OS notifications | Assuming notification APIs exist across OSes | Use platform-specific adapters or optional dependency (e.g., notify-rust 4.x on Linux, terminal fallback) |
| Clipboard integration | Blocking UI on clipboard access | Make clipboard optional and non-blocking; provide CLI flags |
| File import/export | Overwriting existing DB on import | Use import into temp DB + merge with explicit confirmation |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Sorting in memory only | UI lags on list load | Use SQL ORDER BY with indexes | ~1,000+ ideas |
| N+1 tag lookups | Slow list rendering | Join or prefetch tag mappings | ~500+ ideas with tags |
| Rewriting full row on every keystroke | High CPU/IO | Debounce writes (300–500ms) or save on blur | ~50+ active edits/session |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Binding to 0.0.0.0 by default | Exposes private ideas on LAN | Default to localhost; explicit opt-in for remote access |
| World-readable DB file | Other local users can read/modify ideas | Set 0600 permissions and validate on startup |
| Logging full idea content by default | Sensitive notes leak into logs | Redact content in logs; add debug-only opt-in |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Forcing a detail page | Slower capture and prioritization | Keep inline editing and quick keyboard navigation |
| No keyboard shortcuts in list | Slower workflow for power users | Add shortcuts for add/edit/save, and show hints |
| RICE fields not validated | Confusing scores, invalid inputs | Enforce 1–5 with clear inline errors |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **CLI capture:** Often missing validation for required title — verify empty titles are rejected with a helpful message
- [ ] **RICE scoring:** Often missing handling for unset values — verify defaults and calculation rules are documented
- [ ] **Local server:** Often missing localhost-only default — verify binding and warnings for non-localhost
- [ ] **SQLite persistence:** Often missing migrations — verify schema_version table and migration runner exist

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Concurrency lockups | MEDIUM | Enable WAL + busy timeout, ship hotfix to serialize writes, and add retry logic |
| Schema drift | HIGH | Provide migration scripts, run data repair, and add startup compatibility check |
| Incorrect RICE scores | MEDIUM | Recompute all scores from source fields and add tests to prevent regression |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| SQLite concurrency assumptions | Phase 1 | Simulate concurrent CLI + web writes without lock errors |
| Schema drift | Phase 1 | CLI + web pass startup schema check on same DB |
| RICE inconsistency | Phase 2 | Golden tests verify identical scores across interfaces |
| Inline edit conflicts | Phase 2 | Conflict test shows non-destructive resolution UX |
| Local-first path portability | Phase 1 | CI covers Windows/macOS/Linux path resolution |
| Local web exposure | Phase 1 | Server binds to localhost by default and logs warning on override |

## Sources

- Post-mortems referenced: None (common patterns from local-first tooling)
- Community discussions: SQLite single-writer and WAL mode guidance (e.g., SQLite docs, 2024–2025)
- Official "gotchas" documentation: SQLite locking + WAL notes, OS-specific app data directories
- Personal experience / known issues: Local-first apps with CLI + web sharing SQLite

---
*Pitfalls research for: Local-first idea capture + prioritization (CLI + local web UI with SQLite)*
*Researched: 2026-01-22*
---

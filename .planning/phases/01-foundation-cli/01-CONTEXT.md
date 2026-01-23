# Phase 1: Foundation + CLI - Context

**Gathered:** 2026-01-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish schema, shared domain logic, and CLI capture/list with RICE scoring. This phase does not include local web UI.

</domain>

<decisions>
## Implementation Decisions

### CLI commands in scope
- Commands in v1: `idea add`, `idea list`, `idea edit`, `idea delete`, `idea serve`, `idea export`
- `idea serve` exists but local web UI is not implemented until Phase 2

### CLI interaction style
- `idea add` is interactive (prompt-driven), not flag-only
- `idea list` outputs a human-readable table by default with `--json` for machine output
- Error messages should be explanatory (not terse)

### CLI selection and ordering
- `edit` and `delete` select ideas by `id`
- Default list order is score descending

### Claude's Discretion
- Exact table columns and formatting for `idea list`
- Prompt wording for interactive `idea add`
- Flag naming for non-interactive variants (if needed later)

</decisions>

<specifics>
## Specific Ideas

No specific references — open to standard CLI UX patterns.

</specifics>

<deferred>
## Deferred Ideas

- Local web UI for list + inline editing (Phase 2)
- Search/filter UI (Phase 3)
- Export UX details beyond CLI (Phase 4)

</deferred>

---
*Phase: 01-foundation-cli*
*Context gathered: 2026-01-23*

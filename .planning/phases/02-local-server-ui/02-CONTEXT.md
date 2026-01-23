# Phase 2: Local Server + List UI - Context

**Gathered:** 2026-01-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Serve a local web UI with list view and inline editing. Must include local server, list rendering, and inline edits that persist to SQLite.

</domain>

<decisions>
## Implementation Decisions

### List UI layout
- Comfortable row density (more whitespace, easier scan)
- Show score + R/I/C/E fields alongside tags as badges
- Column selection, truncation, and exact layout are at Claude's discretion

### Inline edit flow
- Edit is activated via an explicit "Edit" button
- One field edited at a time
- Provide Save/Cancel controls plus auto-save on blur
- Validation errors shown via toast (exact styling at Claude's discretion)

### Web create flow
- Creation form lives in a side panel
- Required: title + RICE fields; optional: tags + description
- Default R/I/C/E values: 3/3/3/3
- After successful create, form clears

### idea serve UX
- Default port 4000
- Auto-open browser on start
- Ctrl+C stops the server
- Startup logs (URL, DB path, mode) at Claude's discretion

### Claude's Discretion
- Exact columns shown, truncation rules, and micro‑interactions
- UI typography and spacing details
- Toast style and placement
- Server startup log formatting

</decisions>

<specifics>
## Specific Ideas

No specific references — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 02-local-server-ui*
*Context gathered: 2026-01-23*

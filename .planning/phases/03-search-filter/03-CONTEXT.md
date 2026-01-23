# Phase 3: Search + Filter - Context

**Gathered:** 2026-01-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Add search and tag filtering to the existing list UI. Search should apply to title/description/tags and work alongside tag filters.

</domain>

<decisions>
## Implementation Decisions

### Search UX
- Search input lives in the header
- Filters update live while typing and also on Enter
- Placeholder text: "Buscar ideas..." (ensure placeholder does not affect live filtering)
- Empty input shows full list

### Tag filter UX
- Tags are clickable chips
- Multi‑select allowed
- Active tag chips shown below the search bar
- Provide a clear‑all button

### Matching behavior
- Case‑insensitive search
- Match strategy: partial substring (chosen for fast implementation)
- Fields included: title, description, tags
- Multiple terms: AND semantics (all terms must match)

### Results & feedback
- Show a visible results count
- Highlight search matches in title/description
- Empty‑results state is a simple message
- Filtering uses smooth animation

### Claude's Discretion
- Exact styling of search input, chip layout, and highlight mark
- Animation specifics (duration/easing)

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
*Phase: 03-search-filter*
*Context gathered: 2026-01-23*

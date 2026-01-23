# Phase 3: Search + Filter - Research

**Researched:** 2026-01-23
**Domain:** Client-side search UX + lightweight server filtering
**Confidence:** MEDIUM

<research_summary>
## Summary

This phase can be implemented with a small query/filter layer on top of the existing list API. Given the local‑first scope and small dataset, filtering in the server using in‑memory arrays is adequate and avoids SQL complexity around JSON tags. The UI can fetch the full list, then request filtered results via query params for consistency.

Search should be case‑insensitive and use substring matching across title, description, and tags. Multi‑term search can use AND semantics (all terms must appear). Tag filters can be multi‑select with AND semantics (idea must contain all selected tags).

**Primary recommendation:** Add query params to /api/ideas (q, tags) and render client UI with live filtering, tag chips, highlight, and a clear‑all control.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| (none) | n/a | Use existing Express + vanilla JS | Keep stack minimal |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| (none) | n/a | Simple DOM helpers | Not needed for this scope |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| in‑memory filter | SQL/JSON1 filtering | More complexity for little gain |
| custom highlight | mark.js | Adds dependency for simple highlight |

**Installation:**
```bash
# no new packages required
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Pattern: Filtered list endpoint
**What:** /api/ideas accepts query params and returns filtered list in score order.
**When to use:** Avoid duplicating filtering logic in client and keep UI lean.

### Pattern: Stateless UI filter controls
**What:** UI state (query + tags) drives fetch; results are re-rendered.
**When to use:** Keeps logic simple and consistent across interactions.

### Anti-Patterns to Avoid
- **Client/Server mismatch:** ensure filter logic matches across layers.
- **Case‑sensitive search:** surprises users.
</architecture_patterns>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Unexpected results ordering
**What goes wrong:** Filtered list reorders inconsistently.
**How to avoid:** Always sort by score desc after filtering.

### Pitfall 2: Highlight breaks HTML
**What goes wrong:** naive string replacement injects HTML.
**How to avoid:** Use DOM nodes and text fragments.

### Pitfall 3: Empty state ambiguity
**What goes wrong:** User can’t tell if filters are active.
**How to avoid:** Show result count + clear filters UI.
</common_pitfalls>

<open_questions>
## Open Questions

1. **Should tags be AND or OR?**
   - Recommendation: AND for multi‑select consistency with search AND.
</open_questions>

<sources>
## Sources

No external sources used (local planning only).
</sources>

<metadata>
## Metadata

Notes: Research derived from local project context.
</metadata>

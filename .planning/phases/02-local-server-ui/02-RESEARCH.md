# Phase 2: Local Server + List UI - Research

**Researched:** 2026-01-23
**Domain:** Local web UI + lightweight server (Node)
**Confidence:** MEDIUM

<research_summary>
## Summary

This phase needs a tiny local server to serve a static UI and a JSON API backed by SQLite. The most direct approach is an Express server with a few routes and a static assets folder. A vanilla HTML/CSS/JS UI (no build tool) is sufficient and keeps the stack light.

For inline editing, the UI can render a table/list with an Edit action per row, and send PATCH updates to the server. Validation should be enforced server‑side using the shared domain rules, with a simple toast error in the UI. Sorting can be handled by the API (ORDER BY score DESC) or enforced on the client if needed.

**Primary recommendation:** Keep a minimal server (Express + JSON) and a static UI (HTML/CSS/JS) served from the same process.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| express | latest | HTTP routing + static assets | Minimal server with familiar API |
| open | latest | Auto-open browser | Cross‑platform URL open |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| fetch (browser) | built‑in | Client API calls | Default for UI data requests |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| express | node:http + custom router | More boilerplate for small win |
| static HTML | React/Vite | More complexity + build step |

**Installation:**
```bash
npm install express open
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
src/
├── server/          # Express app + API handlers
├── web/             # Static UI (index.html, app.js, styles.css)
├── cli/             # CLI commands (serve wired here)
└── db/              # Shared SQLite access
```

### Pattern 1: Server‑served static UI
**What:** Express serves `/` from a static folder and `/api/*` for JSON.
**When to use:** Local‑first tools with no build pipeline.

### Pattern 2: Thin API over shared domain
**What:** API handlers call shared DB functions (create/list/update).
**When to use:** Ensures UI + CLI behave identically.

### Anti-Patterns to Avoid
- **Duplicating validation:** UI and API should both rely on shared rules.
- **Introducing a bundler too early:** Adds complexity without benefit.
</architecture_patterns>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Broken edit UX
**What goes wrong:** Inline edits lose data or feel laggy.
**How to avoid:** Optimistic UI updates with clear save/error states.

### Pitfall 2: Confusing sorting
**What goes wrong:** UI order mismatches backend order after edits.
**How to avoid:** Re-fetch after edits or re-sort client by score desc.

### Pitfall 3: Auto-open edge cases
**What goes wrong:** Server starts but browser fails silently.
**How to avoid:** Always log the URL and keep server running even if open fails.
</common_pitfalls>

<open_questions>
## Open Questions

1. **Should the UI be build-less or bundled?**
   - What we know: Scope is small; build-less is sufficient.
   - Recommendation: Start build-less and only add a bundler if needed.
</open_questions>

<sources>
## Sources

No external sources used (local planning only).
</sources>

<metadata>
## Metadata

Notes: Research derived from local project context and CLI requirements.
</metadata>

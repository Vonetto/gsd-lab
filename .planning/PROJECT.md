# Idea Forge

## What This Is

Idea Forge is a local-first idea capture and prioritization tool for a solo maker. Capture ideas via a CLI or a simple local web UI, score them with RICE, organize them by project, and keep a prioritized list of what to build next.

## Core Value

Capture and prioritize ideas fast so the next build choice is obvious.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Capture ideas from CLI with title, description, and tags
- [ ] Capture ideas from web form (local UI)
- [ ] List ideas with inline editing and RICE scoring in the web UI
- [ ] RICE fields (Reach, Impact, Confidence, Effort) are 1–5 and compute a score
- [ ] Persist ideas in SQLite at ~/.idea-forge/ideas.db shared by CLI + web
- [ ] Run a local web server via `idea serve`
- [ ] Export ideas to CSV/JSON via CLI and web UI
- [ ] Organize ideas by project in CLI + web UI

### Out of Scope

- Multi-user accounts, auth, or roles — v1 is single-user only
- Cloud sync or hosted deployment — local-first only
- Team collaboration or voting — solo workflow only
- External integrations (Notion/Jira/Slack) — defer until core works
- Mobile app — web + CLI only in v1

## Context

This project is also a testbed to exercise the GSD workflow in Codex. Stack choices are intentionally deferred to research. The experience should be fast and low-friction for capturing and prioritizing ideas.

## Constraints

- **Stack**: To be selected via research — keep options open
- **Hosting**: Local-first only — no cloud dependencies in v1
- **User Model**: Single-user — no login/auth
- **Storage**: SQLite at ~/.idea-forge/ideas.db — shared by CLI and web
- **UX**: Minimal UI — list with inline editing and RICE scoring

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Local-first SQLite at ~/.idea-forge/ideas.db | Simple setup, portable data | — Pending |
| CLI command name is `idea` | Fast capture from terminal | — Pending |
| RICE scoring uses 1–5 scales | Simple, consistent scoring | — Pending |
| UI is list + inline editing (no detail page) | Reduce scope, speed to v1 | — Pending |

---
*Last updated: January 22, 2026 after initialization*

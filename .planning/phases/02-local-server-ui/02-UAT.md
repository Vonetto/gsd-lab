# Phase 2: Local Server + List UI - UAT

**Performed:** 2026-01-23
**Status:** Pass

## Testable Deliverables

1) `idea serve` starts server on port 4000 and auto-opens browser
2) UI loads at http://127.0.0.1:4000 with side panel + list layout
3) Create idea via side panel persists to SQLite and appears in list
4) List shows score + R/I/C/E + tags and updated time
5) Inline edit (title/description/tags/RICE) persists and re-sorts by score
6) Invalid RICE input shows toast error and does not corrupt data

## Verification Log

- `idea serve` started on port 4000 and opened the browser
- UI loaded with side panel and list layout
- Created idea via panel; entry appeared in list and persisted
- List shows score + R/I/C/E + tags + updated time
- Inline edit persisted and list re-sorted by score
- Invalid RICE input displayed toast and kept data intact

## Issues Found

None yet.

## Notes

- API runs at /api/ideas for list/create/update

---
*Phase: 02-local-server-ui*
*UAT started: 2026-01-23*

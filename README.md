# Idea Forge

Local-first CLI + web UI to capture and prioritize ideas with RICE scoring.

## Quick Start

```bash
npm install
npm run build
node dist/cli/index.js add
node dist/cli/index.js list
```

## CLI Usage

- `idea add` — interactive add
- `idea list` — list ideas (table)
- `idea list --json` — JSON output
- `idea edit <id>` — edit by id
- `idea delete <id>` — delete by id
- `idea serve` — stub (Phase 2)
- `idea export` — stub (Phase 4)

## Notes

- SQLite DB path defaults to `~/.idea-forge/ideas.db`
- Override with `IDEA_FORGE_DB=/path/to/db`

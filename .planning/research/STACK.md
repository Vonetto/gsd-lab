---
# Stack Research

**Domain:** Local-first CLI + local web UI + SQLite idea capture/prioritization
**Researched:** 2026-01-22
**Confidence:** MEDIUM

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Node.js (LTS) | 22.x | Runtime for CLI + local web server | Mature ecosystem, fast iteration for single-user tools, and easy cross-platform distribution via npm. |
| TypeScript | 5.6 | Typed language for CLI + server + UI | Improves correctness for domain logic (RICE scoring, inline edits) while keeping JS ecosystem leverage. |
| SQLite | 3.46 | Embedded local database | Zero-config, reliable local-first storage with good tooling and durability. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Commander.js | 12.x | CLI argument parsing | Build the `idea` command UX with subcommands like `idea add` and `idea serve`. |
| Fastify | 5.x | Local HTTP server + API | Serve the local UI and JSON API with good performance and a small footprint. |
| React | 19.x | UI rendering for list + inline editing | Build the list-based inline editor with predictable state updates. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Vite | 6.x | Front-end dev server + build | Fast HMR for local UI, easy static build to serve from Fastify. |
| Vitest | 2.x | Unit/integration tests | Mirrors Jest API, integrates cleanly with Vite/TypeScript. |

## Installation
---
- Install Node.js 22 LTS and npm (or pnpm) for CLI/server/UI builds.
- Ensure SQLite 3.46+ is available (system package or bundled via SQLite bindings).
- Use `npm create vite@latest` (React + TypeScript) for the UI and `npm install` for dependencies.

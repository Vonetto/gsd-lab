# Phase 6 UAT — Projects

Date: 2026-01-25
Status: PASS

## Steps

1) `npm run build`
2) `node dist/cli/index.js serve`
3) Open http://127.0.0.1:4000
4) Create a project using color/icon selectors
5) Enter project and add ideas
6) Use Export (JSON/CSV) with filters
7) Use “Eliminar proyecto” and confirm; verify project and ideas removed
8) Return to project list

## Results

- Project creation works with color/icon selectors.
- Ideas are scoped to the selected project.
- Export works and filename reflects project slug.
- Delete project removes ideas and returns to list with toast.

# 4. A workspace with a shared core

- Status: Accepted
- Date: 2026-12-08

## Context

This record decides how nichi's code is split into packages. Several programs share the same core:

- the app, on the desktop and the phone, from one build;
- the agent CLI, which runs in Node outside Tauri;
- the sync server, from the sync stage on.

The core is the model, the keymap, the day file format and the commands. It has no React and no IO.

## Options

- **One package.** The CLI is a second entry point in the app's package, and a lint rule keeps the
  core free of React and IO imports.
- **A workspace.** The core is its own package, and each program is an app that depends on it.

## Decision

nichi is a Vite+ workspace with the core in `packages/core`.

- The CLI builds for Node and the app for the webview, so one package would carry two build
  configs anyway.
- Moving the core out later rewrites every import that reaches it, in the middle of building the
  sync server.
- Each package lists its dependencies in its own `package.json`, and Knip fails any import of a
  package that list leaves out. The core lists neither React nor Tauri, so the boundary holds
  without a deny list to keep up to date.
- Vite+ runs a workspace from one root `vite.config.ts` for lint, format and staged checks, and runs
  tasks across packages in dependency order, so the second package costs a short `package.json`
  and a small config.

## Consequences

- `packages/core` holds the model, the keymap, the day file format, the commands as pure functions,
  the merge, and the `DocStorage` interface with `memoryDocStorage`.
- `apps/nichi` holds the React app with `src-tauri`, the store around the core's commands, and
  `fsDocStorage` over Tauri's file system plugin. It builds the desktop app, the PWA and the phone
  apps.
- `apps/cli` and `apps/server` join in their stages, each with its own `DocStorage` where it needs
  one. The CLI's runs on `node:fs`.
- The CLI changes days through the same commands as the app.
- Enforced by: Knip's unlisted dependencies check, run by `npm run verify:knip`.

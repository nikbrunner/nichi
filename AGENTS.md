# nichi

A keyboard-first calendar and journal: a Tauri 2 app with a React 19 webview over a shared TypeScript core, with days stored as Markdown files. The [README](README.md) has setup and checks; [`docs/product.md`](docs/product.md) and [`docs/architecture.md`](docs/architecture.md) say what nichi is and how it is built.

## Decisions

- Read the ADRs in [`docs/adr/`](docs/adr/README.md) before changing anything they cover: the stack, where state lives, the packages, themes, the day file format, storage.
- A new decision with a real alternative, which a later reader would otherwise get wrong, becomes an ADR.
- Plans and open questions live in GitHub milestones and issues.

## Words

- Code, UI and docs use the words in [`GLOSSARY.md`](GLOSSARY.md), each with its one meaning.
- "Store" is the open days in TanStack Store ([ADR 3](docs/adr/0003-where-state-lives.md)). "Storage" is `DocStorage`, the layer that reads and writes files ([ADR 9](docs/adr/0009-storage-moves-text-with-versions.md)).

## Code

- `packages/core` is pure: the model, the keymap, the day file format and the commands, with no React, no Tauri and no IO. The app and the CLI reach files through `DocStorage`. Knip fails an import of any package the core's `package.json` leaves out.
- The core runs unbuilt on Node for the CLI, so it uses Node's module rules: relative imports end in `.ts`.
- A change to a day file splices the changed text range. The file is never rebuilt from a parsed tree ([ADR 6](docs/adr/0006-markdown-day-files-that-lose-nothing.md)).
- Key bindings match the physical key, `event.code` ([ADR 2](docs/adr/0002-the-stack.md)).
- The files in `apps/nichi/src-tauri/icons/` are generated; the README's App icon section names their sources.

## Before writing code

Vite+, Tauri 2, TypeScript 7 and TanStack change faster than training data. Check their current docs or the installed CLI's `--help` before using an API from memory.

## Commits

- The subject is a lowercase imperative under 70 characters, with no type prefix, and ends with the GitHub issue it belongs to: `add the nichi app: React 19 in a Tauri 2 window (#1)`. GitHub links the issue in every commit list.
- The commit that finishes an issue carries `Closes #1` in its body, which closes the issue when the PR merges.

## Done

Work is done when `npm run verify:full` passes. The pre-push hook runs the same check.

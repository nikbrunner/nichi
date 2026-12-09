# nichi

A keyboard-first calendar and journal: a Tauri 2 app with a React 19 webview over a shared TypeScript core, with days stored as Markdown files. The [README](README.md) has setup and checks; [`docs/product.md`](docs/product.md) and [`docs/architecture.md`](docs/architecture.md) say what nichi is and how it is built.

## Decisions

- Read the ADRs in [`docs/adr/`](docs/adr/README.md) before changing anything they cover.
- A new decision with a real alternative, which a later reader would otherwise get wrong, becomes an ADR.
- Plans and open questions live in GitHub milestones and issues.

## Code

- Code, UI and docs use the words in [`GLOSSARY.md`](GLOSSARY.md), each with its one meaning.
- `packages/core` stays pure: no React, no Tauri, no IO.
- Vite+, Tauri 2, TypeScript 7 and TanStack change faster than training data. Check their current docs or the installed CLI's `--help` before using an API from memory.

## Commits

- The subject is a lowercase imperative under 70 characters, with no type prefix, and ends with the GitHub issue it belongs to: `add the nichi app: React 19 in a Tauri 2 window (#1)`.
- The commit that finishes an issue carries `Closes #1` in its body.

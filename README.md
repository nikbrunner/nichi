<picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg" />
    <img alt="nichi" src="docs/assets/logo-light.svg" width="64" />
</picture>

# nichi

A calendar and journal in one, driven from the keyboard. Each day is a Markdown file you plan as time and write in like a notebook, on the desktop and on the phone.

nichi is early: [milestone 0 · Foundation](https://github.com/nikbrunner/nichi/milestones) builds the workspace, the core model and an empty day view.

## Setup

You need Node (the versions in `engines` in `package.json`), Rust with Cargo, and Xcode on macOS. Xcode's `actool` compiles the app icon during the build.

```sh
npm install          # also installs the Git hooks
npm run git:config   # rebase on pull, fast-forward-only merges
npm run dev          # opens the app in a Tauri window
```

`npm run build` makes `nichi.app` and a DMG in `apps/nichi/src-tauri/target/release/bundle/`.

## Checks

The pre-commit hook checks format, lint and types. CI runs `npm run verify:full` on every pull request and every push to `main`: format, lint, the type checks, the unit tests, `cargo fmt` and `clippy`, the web build and Knip. A pull request merges only when CI is green ([ADR 12](docs/adr/0012-checks-run-in-ci.md)). Each check is also a `verify:*` script in `package.json`.

`npm run format` and `npm run lint` fix what they can.

## App icon

The icons in `apps/nichi/src-tauri/icons/` come from two sources:

- `apps/nichi/app-icon.svg` is the classic icon for Windows, Linux and macOS before 26. After a change, run `npx tauri icon app-icon.svg` in `apps/nichi`, then delete the `android/` and `ios/` folders it writes.
- `apps/nichi/src-tauri/icons/AppIcon.icon` is the macOS 26 icon, with a light and a dark version. Open it in Icon Composer, which comes with Xcode.

## Docs

- [Product](docs/product.md): what nichi is for, and what it leaves out
- [Architecture](docs/architecture.md): the stack, the layers, storage and sync
- [Decisions](docs/adr/README.md): the architecture decision records
- [Glossary](GLOSSARY.md): the words nichi uses, one meaning each

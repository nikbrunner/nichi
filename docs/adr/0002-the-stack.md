# 2. The stack

- Status: Accepted
- Date: 2026-12-08

## Context

This record picks the stack nichi is built on. The stack carries:

- a desktop app on macOS first, then the phone, as a PWA and later a native build;
- one TypeScript core, shared by the desktop app, the PWA and the agent CLI;
- vim editing in every block;
- day files in a folder on disk, watched for outside edits;
- colour themes on tokens.

## Options

- **A web stack in Tauri 2.** React in the system webview, WebKit on macOS, with a thin Rust shell.
  Builds for the desktop, iOS and Android from the same app.
- **A web stack in Electron.** The same React app in bundled Chromium with a Node main process.
  Desktop only.
- **A web stack in Electrobun.** The same React app in the system webview with a Bun main process.
  Desktop only.
- **Native in GPUI.** Zed's Rust UI framework, with the app written in Rust. A spike rebuilt the
  prototype in it ([findings](../research/gpui-spike.md)).

## Decision

nichi is a React app in Tauri 2.

- Tauri is the only web shell with iOS and Android builds from the same app.
- On macOS Tauri runs WebKit, the engine of a PWA on the iPhone, so the desktop and the iPhone share
  an engine.
- Tauri's bundle and memory footprint are a fraction of Electron's. Electron brings consistent
  Chromium and no WebKit quirks, but no mobile build, at several times the size.
- Electrobun is young, and its maintainer makes no promise to review issues.
- GPUI puts the logic in Rust, out of reach of the PWA, and the spike's block editor took 2,300
  lines for a partial vim.
- React 19 with strict TypeScript for the views.
- Vite+ (`vp`) for the dev server, build, tests, lint and format.
- TanStack Router, file-based, with browser history and no `basepath`, so the same build runs under
  Tauri's custom protocol and as a PWA.
- Zod at every boundary where data enters: day files, the keymap, settings, later the network.
- CSS Modules and CVA for styles, over theme tokens as CSS custom properties in OKLCH.
- CodeMirror 6 with `@replit/codemirror-vim` for the block editor. It brings all of vim, where the
  GPUI spike had to write its own.
- Vitest for the core, the keymap and storage. Playwright for end-to-end tests.

## Consequences

- The logic lives in TypeScript. The Rust shell does only what the webview cannot: the folder
  picker, file access scoped to the data folder, watching, the window and the menu.
- nichi builds its own macOS menu. Its Edit items keep copy and paste working but carry no shortcut
  keys, so Cmd shortcuts reach nichi's keymap.
- Key bindings match on the physical key (`event.code`), since Option types characters on a German
  layout.
- End-to-end tests run Playwright against the dev server with `memoryDocStorage`, in WebKit and
  Chromium. Tauri's WebDriver tool has no macOS support.
- On the phone, nichi works through the sync server, since Tauri has no folder picker on iOS or
  Android.
- Enforced by: the dependencies in `package.json` and `src-tauri/Cargo.toml`, and review of every
  change to them.

# Stack docs check

- Date: 2026-12-08
- Question: do Tauri 2, Vite+, TanStack Router and `@replit/codemirror-vim` hold up for nichi today?
- Led to: [ADR 2](../adr/0002-the-stack.md)

Items marked "unconfirmed" had no primary source.

## Tauri 2

- **Version:** tauri and tauri-cli 2.13.0, released 2026-11-28 (https://v2.tauri.app/release/core/).
  Minors come every two to five months, patches every one to four weeks.
- **The menu takes Cmd shortcuts.** On macOS the native menu gets key equivalents before the
  WKWebView. Tauri's default menu claims Cmd shortcuts before JS `keydown` fires
  (https://github.com/DaniAkash/agent-terminal/commit/a9ef5aa21b97cf1e2565eb71e456cf29a06c6567).
  Removing the default Edit items also disables Cmd+C/V/A/Z, since macOS needs them
  (https://github.com/tauri-apps/tauri/issues/7428). The fix is a custom menu with Edit items that
  carry no accelerators (https://v2.tauri.app/reference/javascript/api/namespacemenu/).
- **German layout.** Option types characters (Option+L is `@`, Option+N a dead `~`). Browsers report
  Option as `altKey`, so bindings match on `event.code`, not `event.key`
  (https://tanstack.com/hotkeys/latest/docs/guides/key-matching-and-layouts,
  https://github.com/tauri-apps/wry/pull/1156).
- **keyCode 229.** WKWebView tags Option-modified keydowns with `keyCode 229` and
  `isComposing: false`, so an IME guard on `keyCode === 229` alone swallows them
  (https://github.com/crynta/terax-ai/pull/956, unconfirmed upstream).
- **IME.** WKWebView fires composition events in a different order than Chrome (WebKit bug 165004).
- **End-to-end tests.** tauri-driver has no macOS support: "macOS has no WKWebView driver tool
  available" (https://v2.tauri.app/develop/tests/webdriver/, open request
  https://github.com/tauri-apps/tauri/issues/7068). `@wdio/tauri-service` with
  `tauri-plugin-wdio-webdriver` embeds a WebDriver server in debug builds and works on macOS
  (https://webdriver.io/docs/desktop-testing/tauri/platform-support.md). Playwright against the
  Vite dev server with `mockIPC` is unconfirmed as a documented pattern.
- **File watching.** The fs plugin has `watch` and `watchImmediate`, `recursive: true` opt-in, behind
  the Cargo feature `watch` (https://v2.tauri.app/plugin/file-system/). A folder picked at runtime
  is allowed with `app.fs_scope().allow_directory(path, recursive)`, and
  `tauri-plugin-persisted-scope` keeps it across launches (https://v2.tauri.app/plugin/persisted-scope/).
- **Mobile.** iOS and Android shipped with 2.0 stable (https://v2.tauri.app/blog/tauri-20/). The
  dialog plugin has no folder picker on iOS or Android (https://v2.tauri.app/plugin/dialog/). There
  is no official iCloud Drive support; a community plugin covers the iCloud container on iOS only.
- **Deep links.** The deep-link plugin registers a custom scheme. On macOS it must be in the config,
  and it only works for the bundled app installed in `/Applications`
  (https://v2.tauri.app/plugin/deep-linking/).

## Vite+

- Released: 1.0.0 on 2026-09-28, 1.9.0 on 2026-12-03, roughly weekly, MIT
  (https://github.com/voidzero-dev/vite-plus).
- It bundles Vite, Rolldown, Vitest, Oxlint, Oxfmt, tsdown and Vite Task (https://viteplus.dev/guide).
- `vp dev` runs the standard Vite dev server, so it serves Tauri's `devUrl`
  (https://viteplus.dev/guide/dev). An actual `vp dev` plus `tauri dev` run is unconfirmed.
- **Workspaces** (https://viteplus.dev/guide/monorepo, https://viteplus.dev/guide/run): one root
  `vite.config.ts` for lint, format and staged checks, with per-package overrides. `vp run -r` runs
  a task in every package in dependency order, cached. `vp dev` at the root picks the app, and
  `vp -C <dir>` targets one. `vp pack` builds libraries and Node entry points.

## TanStack Router

- History types: browser (default), hash, memory
  (https://tanstack.com/router/latest/docs/guide/history-types). No Tauri-specific advice.
- Tauri's asset handler falls back to `index.html` for unknown paths, so browser history works
  (https://github.com/tauri-apps/tauri/issues/10931).
- Open bug: with a `basepath` under `tauri://localhost`, the router treats its own origin as external
  (https://github.com/TanStack/router/issues/8936). Without a basepath it works.
- Version 1.171.0.

## `@replit/codemirror-vim`

- 6.4.0, published 2026-07-29; commits continue into November 2026. Maintained, a few releases a
  year (https://github.com/replit/codemirror-vim).
- The `+` register reaches the system clipboard; the unnamed register does not, and
  `clipboard=unnamedplus` is an open request (https://github.com/replit/codemirror-vim/issues/142).
- Ex commands are partial; `:w` and others are registered with `Vim.defineEx`.
- Vim state, registers and macros are global to the library. Whether registers are shared across
  several editor instances is unconfirmed.

## Shell alternatives

- **Electron** 45.6.1, bundled Chromium. One clean macOS test: 268.7 MiB against Tauri's 7.3 MiB on
  disk, idle memory 86.0 MiB against 59.5 MiB (https://wolinski.com/blog/tauri-vs-electron-ipc-memory.html).
  No mobile build.
- **Electrobun** 2.0.8, Bun main process, system webview, macOS 14+, Windows 11+, Ubuntu 24.04+. No
  mobile target, and the maintainer makes no promise to review issues
  (https://github.com/blackboardsh/electrobun).

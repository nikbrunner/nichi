# nichi: roadmap

Stages of the app, in order. Each one ends with something usable and is done when its exit holds. Stage 5 moves earlier once ImFusion IT approves nichi.

The web prototype explored the design: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP. It is reference material, not a codebase to copy.

## 0 · Foundation

Settle the decisions and set up the repo.

- Review the stack, layers and day file format in [`architecture.md`](./architecture.md) and record what changes.
- Scaffold Tauri 2 + React + tooling by the repo conventions.
- Theme tokens and the theme switch, with the current theme as the only one.
- `lib/model`, `lib/keymap`, `lib/format` and the `DayStore` interface with `memoryStore`, all tested.
- `README.md` and `AGENTS.md`.

**Exit:** a window opens with an empty day view, switching between light and dark goes through the theme layer, tests run, and the docs describe the decisions as made.

## 1 · A day on disk

The smallest version Nik uses every day.

- Choose a data folder on first run. `fsStore` reads and writes day files, and `watch` picks up outside edits.
- Anytime pane and timeline at a fixed resolution.
- Block mode, and the block editor (CodeMirror with vim) with marks and markdown typing.
- Step between days, jump to now.
- A layout that adapts down to phone width.
- Import the days written in the prototype.

**Exit:** Nik journals in nichi daily instead of the prototype.

## 2 · Prototype parity

Everything the prototype does, minus calendar events.

- Time blocks: create, rename, move, stretch, remove, pushing the next.
- Resolution 1 h to 5 min, split and join blocks, block ranges.
- Sending entries (`S` prefix), place mode, day picker, migrated and scheduled states.
- Key hints, undo and redo.
- The open design notes in [`product.md`](./product.md): static date header, full-width week strip, resolution switch by the timeline.

**Exit:** the prototype has nothing left that nichi lacks.

## 3 · iCloud calendar

The calendar route is in [`architecture.md`](./architecture.md#calendars).

- The calendar interface in the core, with CalDAV for iCloud as its first implementation.
- A settings page: connect iCloud, choose the calendars to show, choose the calendar that receives time blocks.
- Events on the timeline, clashes marked, notes linked by event id.
- Time blocks written as events, one direction, as a setting.
- Decide the layout of notes on overlapping ranges, informed by months of use.

**Exit:** Nik's iCloud calendar shows in nichi, and his time blocks show up in it.

## 4 · Sync and own server

- Decide the sync model (files with merge, or CRDT).
- Build the sync server and `syncStore`.
- Run it on a VPS (Hetzner) in Docker, set up by Nik.

**Exit:** two machines edit offline and merge without losing anything.

## 5 · Work calendar

- Register nichi in Nik's own Microsoft tenant and ask ImFusion IT to approve it.
- Microsoft Graph as the second calendar implementation, with sign-in on the settings page.

**Exit:** Nik's work calendar shows in nichi, and his work time blocks show up in it.

## 6 · Mobile capture

- PWA from the same build, on `syncStore`.
- Its own small views: capture, today, read back. No vim layer.

**Exit:** Nik captures on his iPhone and finds it on the desktop.

## 7 · Native iOS

- Tauri iOS build of the same app, once the PWA hits a real limit.

## 8 · Hosted sync service

Lowest priority, maybe never. The same server as stage 4, run for other people. Brings accounts, backups, GDPR and the responsibility of holding people's journals.

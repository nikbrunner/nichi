# nichi: roadmap

Stages of the app, in order. Each one ends with something usable and is done when its exit holds. Stage 7 moves earlier once ImFusion IT approves nichi.

The web prototype explored the design: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP. It is reference material, not a codebase to copy.

## 0 · Foundation

Set up the repo on the decisions in [`adr/`](./adr/README.md).

- Scaffold the Vite+ workspace: `packages/core`, and `apps/nichi` with Tauri 2 and React, by the repo conventions.
- Theme tokens and the theme switch, with the current theme as the only one. The prototype's palette stands in until the token set is decided.
- In `packages/core`: the model, the commands, the keymap, the day file format, the three-way merge, and the `DocStorage` interface with `memoryDocStorage`, all tested.
- `README.md` and `AGENTS.md`.

**Exit:** a window opens with an empty day view, switching between light and dark goes through the theme layer, tests run, and the docs describe the decisions as made.

## 1 · A day on disk

The smallest version Nik uses every day.

- Choose a data folder on first run. `fsDocStorage` reads and writes day files, and `watch` picks up outside edits, merged instead of overwritten.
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

## 3 · Agents read

- `apps/cli` on the shared core, with a `DocStorage` over `node:fs`: days, entries, open tasks, search.
- An MCP server over the same commands.

**Exit:** an agent answers "what is still open this week?" from the data folder.

## 4 · iCloud calendar

The calendar route is in [`architecture.md`](./architecture.md#calendars).

- The calendar interface in the core, with CalDAV for iCloud as its first implementation.
- A settings page: connect iCloud, choose the calendars to show, choose the calendar that receives time blocks.
- Events on the timeline, clashes marked, notes linked by event id.
- Time blocks written as events, one direction, as a setting.
- Week, month and year views.
- Decide the layout of notes on overlapping ranges, informed by months of use.

**Exit:** Nik's iCloud calendar shows in nichi, his time blocks show up in it, and he plans a week ahead in the week view.

## 5 · Notes and finding

- Decide where the journal lives and how lists get organized.
- The notes view for lists that belong to no day, and the journal.
- Links between entries, days and lists.
- Search across days and lists, and the command palette.
- Close the day: go through every open task once.

**Exit:** Nik keeps his lists and journal in nichi and finds any entry by search.

## 6 · Sync and own server

- Decide the sync model (files with merge, or CRDT).
- Build the sync server and its `DocStorage`.
- A recipe for hosting it in Docker on a VPS, so anyone can run their own.
- Run Nik's server from that recipe, on Hetzner.

**Exit:** two machines edit offline and merge without losing anything.

## 7 · Work calendar

- Register nichi in Nik's own Microsoft tenant and ask ImFusion IT to approve it.
- Microsoft Graph as the second calendar implementation, with sign-in on the settings page.

**Exit:** Nik's work calendar shows in nichi, and his work time blocks show up in it.

## 8 · Mobile capture

- PWA from the same build, on the sync server's `DocStorage`.
- Its own small views: capture, today, read back. No vim layer.

**Exit:** Nik captures on his iPhone and finds it on the desktop.

## 9 · Native iOS

- Tauri iOS build of the same app, once the PWA hits a real limit.

## Later

Features in [`product.md`](./product.md) with no stage yet:

- The block editor without vim, as a setting.
- A choice of mark sets.
- Agents that change days, by the same commands as the app.
- Google Calendar.

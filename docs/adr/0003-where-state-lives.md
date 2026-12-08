# 3. Where state lives

- Status: Accepted
- Date: 2026-12-08

## Context

This record decides where nichi keeps each kind of state: where the user is, what the days hold,
and what the calendars say. The state has to carry:

- undo and redo for every change, across blocks and days;
- keys that become commands, and commands that change the model, as in the prototype's key reducer;
- links to a day, an entry or a heading that survive a reload and open from outside the app;
- edits made to the day files outside the app;
- calendar data that comes over the network and goes stale.

## Options

- **URL, store and Query, each for its own kind.** The URL holds where the user is, TanStack Store
  holds the open days, and TanStack Query holds the calendars.
- **Query for everything.** Days are cached queries, and every edit is a mutation.
- **One store for everything.** The URL stays unused, and the store also holds the view and the date.

## Decision

The URL holds where the user is, TanStack Store holds the open days, and TanStack Query holds the
calendars.

- The URL is the address of a place in nichi: the view, the date, and the entry or heading in focus.
  A reload, the back key and a stored link all land on the same place.
- The store holds the open days as model values. A command changes them through the model's pure
  functions, and each change goes on one undo stack.
- Query fits the calendars: network data that goes stale and is refetched.
- Query for the days loses: its cache holds results, not a history of changes, and every keystroke
  would become an optimistic mutation for data only the user changes.
- One store for everything loses: a place without a URL can't be linked or restored.

## Consequences

- Routes name the view and the date, such as `/day/2026-12-08`. The focused entry or heading is the
  fragment, such as `/day/2026-12-08#a7f3`.
- Entries and headings carry ids that stay stable through edits, moves and sending, so links keep
  working. A heading's text is never its anchor.
- Outside the app, the same address opens through a `nichi://` scheme, registered with Tauri's
  deep-link plugin. macOS registers it only for the built app in `/Applications`, so links are
  tested on a build.
- The store writes day files through `DocStorage` ([ADR 9](0009-storage-moves-text-with-versions.md))
  after a short delay, and writes everything still pending when the window closes.
- When the watcher reports a change on disk, the store reloads a day with no pending changes, and
  merges three ways for a day that has them. Replacing the day wholesale would throw away typing
  from inside the delay.
- Views read days from the store and never call `DocStorage` themselves.
- Enforced by: review, and tests of the store's commands and undo stack.

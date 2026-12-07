# nichi: architecture

## Shape

One TypeScript core, several shells, swappable storage.

The web prototype that explored this design: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP. Reference only.

```
Desktop (Tauri)    Mobile PWA    Native iOS (Tauri, later)
        \               |               /
         Shared React app + model + keymap
                        |
                 Storage interface
                /                \
      Local folder            Sync server (self-hosted)
```

The logic lives in TypeScript, not Rust, so the PWA and a later mobile build reuse it unchanged. Rust in `src-tauri/` does only what the webview can't: choosing a folder, file access, window and menu.

## Stack

| Concern | Choice |
| --- | --- |
| Desktop shell | Tauri 2 (macOS first; Linux and Windows come along) |
| UI | React 19, strict TypeScript |
| Build and tooling | Vite+ (`vp`); if it doesn't fit, Vite, Vitest, Oxlint and `tsc` separately |
| Routing | TanStack Router, file-based |
| Data access | TanStack Query over the storage interface |
| Parsing and validation | Zod, at every boundary where data enters (files, keymap, later the network) |
| Styles | CSS Modules, CVA for variants, theme tokens as CSS custom properties |
| Block editor | CodeMirror 6 with vim bindings |
| Tests | Vitest for model, keymap and storage; Playwright for end-to-end |

Repo conventions follow the `nbr-repo-conventions` and `nbr-repo-setup` skills.

## Layers

```
src/
  lib/model/     pure TS: day, block, entry, time block, marks, scheduling rules
  lib/keymap/    loads keymap.json, resolves a key through the context stack to a command
  lib/format/    day file <-> model (parse and serialise)
  api/           storage interface and its implementations, Query hooks
  components/    styled building blocks
  partials/      compositions without own styles
  routes/        TanStack Router routes
src-tauri/       thin shell: folder picker, fs scope, window
docs/            product.md, architecture.md, keymap.json
```

Rules:

- `lib/` has no React and no IO. It is the part the server and mobile reuse, so it is where the tests go first.
- Views never touch files. They go through `api/`.
- Key handling is data driven. A key goes through the context stack (innermost first), finds a binding for the active mode, and dispatches the command. The key hints read the same data.

## Theming

Several colour themes from the first version on, even while only one ships.

- Components use semantic tokens only, as CSS custom properties: surface, ink, muted ink, rule, accent, cursor, selection, mark colours, and later calendar hues. A raw colour value in a component is a bug.
- A theme is data: a file that gives every token a value, validated with Zod so a theme missing a token fails loudly.
- Switching sets `data-theme` on the root element. No reload, no component changes.
- Colours are written in OKLCH.
- The chosen theme is a per-device app setting, not part of the data folder.
- Black Atom, Nik's OKLCH theme ecosystem, is a natural source of more themes later.

## Storage

```ts
interface DayStore {
  readDay(date: IsoDate): Promise<Day | null>
  writeDay(day: Day): Promise<void>
  listDays(range: DateRange): Promise<IsoDate[]>
  watch(onChange: (date: IsoDate) => void): Unsubscribe
}
```

Implementations:

- `fsStore`: files in the chosen folder, through the Tauri fs plugin.
- `memoryStore`: tests and plain browser dev.
- `syncStore`: later, talks to the sync server.

`watch` matters from the start: the folder is plain files, so edits from another editor or a sync tool must show up in the app.

### Folder layout

```
<data folder>/
  nichi.json              format version, folder settings
  days/2026/2026-12-05.md
  lists/<slug>.md         lists that belong to no day
```

### Day file (proposal)

Markdown, readable and editable without the app.

```md
---
nichi: 1
date: 2026-12-05
timeBlocks:
  - { id: tb_8f2k, title: Timeline prototype, start: "10:30", end: "12:00" }
---

## Anytime

- [ ] call the landlord ^e_3k9a
- buy coffee ^e_7m1q
! date header as a static element ^e_q2v8

## 10:30-11:00

- [x] scaffold the repo ^e_x81c
```

Task states as checkbox markers, compatible with common markdown tools:

| State | Marker |
| --- | --- |
| open | `[ ]` |
| started | `[/]` |
| done | `[x]` |
| migrated | `[>]` |
| scheduled | `[<]` |
| dropped | `[-]` |

Every entry carries a stable id (`^e_…`, block-reference style). Migration needs it ("today shows it as migrated, tomorrow has it as open") and so does merging in sync. The app hides ids. In the file they stay at the line end, out of the way.

## Sync

Sync is a later phase, but the format above keeps it possible: entries have stable ids, and a day splits into blocks that merge independently.

Two ways to build it, decided when the phase starts:

- **Files stay the source of truth.** The server stores day files. Clients merge per block and per entry with a three-way merge on the ids. Simple to self-host and easy to inspect, but merge rules are hand-written.
- **CRDT per day** (Automerge or Yjs). The CRDT document is the source of truth and the markdown file is written out from it. Merging offline edits is solved, but there are two representations to keep in step.

The server is the same software whether self-hosted or run as a service. It runs as a Docker container on a VPS (Hetzner).

## Platforms

| Phase | Platform | How |
| --- | --- | --- |
| Now | macOS desktop | Tauri, `fsStore` |
| After sync | Phone, capture and read back | PWA from the same build, `syncStore`, its own small views |
| Later | Native iOS | Tauri iOS build of the same app, if the PWA hits a real limit |

Mobile gets its own views (capture, today, read back) on the shared model and components. The vim layer is desktop only.

## Roadmap

The stages live in [`roadmap.md`](./roadmap.md).

## Calendars

nichi reads and writes calendars over direct connections to each provider, set up on its own settings page. The same code then serves macOS, Linux and the phone. Linux has no system calendar layer that covers every account, so a route through the operating system would work on macOS only.

Each provider is one implementation of a calendar interface in the core, next to `DayStore`.

nichi is self-contained: its calendar code never calls an outside tool such as `davit` or the `ical` CLI. Their source is reference and a working example, never a dependency.

### iCloud (first)

- CalDAV at `caldav.icloud.com` with the Apple Account email and an app-specific password, kept in the system keychain.
- iCloud has no push. nichi polls with sync tokens (RFC 6578) and writes with ETags (`If-Match`).
- `davit`, Nik's CalDAV CLI in TypeScript, does full CRUD against iCloud. Its source shows the requests that work.

### Microsoft 365 (later)

- Microsoft Graph: a public client with PKCE and a loopback redirect, scopes `Calendars.ReadWrite` and `offline_access`. Changes come from delta queries on `calendarView`, since webhooks need a public server.
- The ImFusion tenant lets no user register apps, and its consent policy most likely keeps calendar scopes for admins. nichi is registered in Nik's own Microsoft tenant, and ImFusion IT approves it for the work account.
- The tenant already approves outside apps with Graph access: Apple Internet Accounts and M365 MCP Server for Claude. They are the precedent for that request.
- Read-only fallback: Outlook can publish the work calendar as an ICS link. Anyone with the link can read the calendar, so the detail level needs a check against ImFusion policy.
- EventKit is a macOS-only bridge for the work calendar until then. It reaches every account in Calendar.app, but Calendar.app syncs Exchange over EWS, which Microsoft shuts down on 1 April 2027. Apple has announced a move to Graph for an update to macOS 27.

### Google

Google Calendar fits the same layer, over its REST API or CalDAV, both with OAuth. Nik uses no Google calendar, so it waits until someone needs it.

### Time blocks as events

- A setting: nichi writes time blocks as events into a calendar the user picks.
- One direction. Moving or deleting the event in the calendar never changes the block.
- nichi marks the events it writes and skips them when it reads, so a time block never shows up a second time as a calendar event. In CalDAV the event's UID comes from the time block id, which is both the mark and the link. Graph assigns its own ids, so nichi keeps the mapping and marks events with an extended property.

Notes linked to events stay in nichi's files, keyed by the event's id, so the calendar provider never sees them.

## UX research

Layout questions (notes on overlapping ranges, the mobile views) can use the Mobbin MCP in Claude Code to look at how other calendar and journal apps solve them.

## Open decisions

- Day file format: the proposal above, or a variant (time blocks in frontmatter or as sections).
- Layout of notes on overlapping ranges: leaning toward dynamic columns, decided through use.
- How event-linked notes appear in the file.
- Where nichi keeps the Graph event mapping: the day file or a per-device store.
- Sync model: files with merge, or CRDT.
- Themes: light and dark as two themes or as variants of one; the theme file format; whether Black Atom themes plug in directly.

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

nichi is a React app in Tauri 2 ([ADR 2](adr/0002-the-stack.md)).

| Concern                | Choice                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Desktop shell          | Tauri 2, macOS first                                                                                                               |
| UI                     | React 19, strict TypeScript                                                                                                        |
| Build and tooling      | Vite+ (`vp`)                                                                                                                       |
| Routing                | TanStack Router, file-based, browser history                                                                                       |
| State                  | URL for where the user is, TanStack Store for the open days, TanStack Query for calendars ([ADR 3](adr/0003-where-state-lives.md)) |
| Parsing and validation | Zod, at every boundary where data enters (files, keymap, later the network)                                                        |
| Styles                 | CSS Modules, CVA for variants, theme tokens as CSS custom properties                                                               |
| Block editor           | CodeMirror 6 with vim bindings                                                                                                     |
| Tests                  | Vitest for model, keymap and storage; Playwright for end-to-end, against the dev server                                            |

Repo conventions follow the `nbr-repo-conventions` and `nbr-repo-setup` skills.

## Layers

nichi is a Vite+ workspace with the core in `packages/core` ([ADR 4](adr/0004-a-workspace-with-a-shared-core.md)). The core is grouped by domain, and in the app the routes are the views ([ADR 13](adr/0013-folders-by-domain-routes-as-views.md)).

```
packages/core/src/
  day/           the day, its day file (parse, splice) and the three-way merge
  entry/         entries, types, task states
  time-block/    time blocks and stretching them
  timeline/      minutes, resolution, blocks, split and join
  keymap/        parses the keymap data, resolves a key through the context stack to a command
  storage/       the DocStorage interface and memoryDocStorage
apps/nichi/
  src/routes/    TanStack Router routes, one per view; `-` folders hold a route's own pieces
  src/components/  every component, shared by the views
  src/store/     the open days in TanStack Store, the undo stack
  src/api/       fsDocStorage over Tauri's fs plugin, Query hooks for calendars
  src-tauri/     thin shell: folder picker, fs scope, watching, window, menu
apps/cli/        from the agents stage: the CLI, with a DocStorage over node:fs
apps/server/     from the sync stage: the sync server
docs/            product.md, architecture.md, adr/, research/
```

Rules:

- `packages/core` has no React and no IO. Every program reuses it, so it is where the tests go first.
- Views read days from the store and never touch files ([ADR 3](adr/0003-where-state-lives.md)).
- Key handling is data driven. A key goes through the context stack (innermost first), finds a binding for the active mode, and dispatches the command. The key hints read the same data.

## Theming

A theme is a JSON file for one appearance that gives every nichi token a colour ([ADR 5](adr/0005-themes-are-token-files.md)). Components use only the tokens.

A theme gives the base colours, and `apps/nichi/src/styles/variables/colors.css` derives every other colour from them ([ADR 11](adr/0011-themes-give-base-colours.md)).

## Storage

Storage moves file texts with versions, and the core parses, splices and merges ([ADR 9](adr/0009-storage-moves-text-with-versions.md)).

```ts
interface DocStorage {
    read(path: string): Promise<{ text: string; version: string } | null>;
    write(path: string, text: string, baseVersion: string | null): Promise<WriteResult>;
    remove(path: string, baseVersion: string): Promise<WriteResult>;
    list(prefix: string): Promise<string[]>;
    watch(onChange: (path: string) => void): Unsubscribe;
}
```

| Implementation      | Where           | For                                        |
| ------------------- | --------------- | ------------------------------------------ |
| `memoryDocStorage`  | `packages/core` | tests and plain browser dev                |
| `fsDocStorage`      | `apps/nichi`    | the data folder, through Tauri's fs plugin |
| a `node:fs` storage | `apps/cli`      | the agent CLI                              |
| a sync storage      | later           | the sync server                            |

### Folder layout

```
<data folder>/
  nichi.json              format version, folder settings
  days/2026/2026-12-05.md
  lists/<slug>.md         lists that belong to no day
```

### Day file

A day is a Markdown file, and nichi never loses what is in it ([ADR 6](adr/0006-markdown-day-files-that-lose-nothing.md)). The file stores each entry's time, and the app derives the blocks ([ADR 7](adr/0007-the-file-stores-times-not-blocks.md)). Time blocks live in the frontmatter ([ADR 8](adr/0008-time-blocks-live-in-the-frontmatter.md)).

```md
---
nichi: 1
date: 2026-12-05
timeBlocks:
    - { id: tb-8f2k, title: Timeline prototype, start: "10:30", end: "12:00" }
---

- [ ] call the landlord ^a7f3
- buy coffee
  ! date header as a static element

## 10:30

- [x] scaffold the repo

## 10:52

- Hobonichi Planner: A6, 4 mm grid
```

Task states as checkbox markers, compatible with common markdown tools:

| State     | Marker |
| --------- | ------ |
| open      | `[ ]`  |
| started   | `[/]`  |
| done      | `[x]`  |
| migrated  | `[>]`  |
| scheduled | `[<]`  |
| dropped   | `[-]`  |

An entry gets an id (` ^a7f3`, the last token on its line) when something points at it: a link, a send, a note tied to it ([ADR 6](adr/0006-markdown-day-files-that-lose-nothing.md)). The app hides ids.

## Sync

Sync is a later phase. Entries with ids merge by id, and the rest merge as text.

Two ways to build it, decided when the phase starts:

- **Files stay the source of truth.** The server stores day files. Clients merge per block and per entry with a three-way merge on the ids. Simple to self-host and easy to inspect, but merge rules are hand-written.
- **CRDT per day** (Automerge or Yjs). The CRDT document is the source of truth and the markdown file is written out from it. Merging offline edits is solved, but there are two representations to keep in step.

The server runs as a Docker container on a VPS, set up from a documented recipe. Nik's runs on Hetzner.

## Platforms

| Phase      | Platform                     | How                                                            |
| ---------- | ---------------------------- | -------------------------------------------------------------- |
| Now        | macOS desktop                | Tauri, `fsDocStorage`                                          |
| After sync | Phone, capture and read back | PWA from the same build, the sync storage, its own small views |
| Later      | Native iOS                   | Tauri iOS build of the same app, if the PWA hits a real limit  |

Mobile gets its own views (capture, today, read back) on the shared model and components. The vim layer is desktop only.

Every build carries the bundle identifier `haus.nbr.nichi` ([ADR 10](adr/0010-the-bundle-identifier.md)).

## Plan

The stages are [milestones on GitHub](https://github.com/nikbrunner/nichi/milestones), and the work and the open decisions are their issues. An open decision carries the `decision` label.

## Calendars

nichi reads and writes calendars over direct connections to each provider, set up on its own settings page. The same code then serves macOS, Linux and the phone. Linux has no system calendar layer that covers every account, so a route through the operating system would work on macOS only.

Each provider is one implementation of a calendar interface in the core, next to `DocStorage`.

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

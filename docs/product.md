# nichi: product

A calendar and journal in one. A day is planned as time, written in like a notebook, and driven from the keyboard. Calm, quiet, ink on paper.

The design was explored in a web prototype: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP (principles, features, stories, keys, marks, glossary and the lab page with layout experiments). This repo is the real app; the prototype is reference.

## Goal

nichi is where you plan and write your days: at the desk, and on the phone to capture and read back. It works when you use it every day on both.

nichi is an open-source product, built around its author's own problem, and opinionated: a modal, keyboard-first app. Sync runs on a server you host yourself ([ADR 1](adr/0001-product-scope.md)).

## Non-goals

- A second brain or knowledge base, as Obsidian is. nichi is a calendar and journal, and its notes and links serve the days.
- Planning for a team. nichi plans one person's time.
- Sharing days or notes with other people.
- A hosted service. Sync runs on a server you host yourself, set up from a recipe.
- The vim layer on mobile.

## Principles

Every feature is measured against these.

1. **Time is the canvas.** A day is planned as time, not as a list. The block is its unit.
2. **Your time and other people's time are different things.** Time blocks are yours. Calendar events are commitments to others.
3. **A plan has to fit.** Time blocks never overlap. Growing one pushes the next.
4. **You decide, the app keeps track.** Nothing moves, carries over or disappears on its own. Every move is deliberate and leaves a trace.
5. **Capture first, sort later.** Writing something down never requires deciding where it goes.
6. **You always know where you are.** The level you're on and what a key does there are never a guess.
7. **Modes earn their place.** A level exists only where there is something to choose between. Where there is one thing, you are already in it.
8. **Quiet.** Every line on screen carries information.
9. **Local first.** Everything lives in a folder you choose, and it works without an account or a server. Sync is optional, and hosting it yourself is simple.
10. **Desktop first.** Mobile is for capturing and reading back, and is designed for exactly that.

## Glossary

Every term in this document has one meaning, defined in [`GLOSSARY.md`](../GLOSSARY.md).

## Entries

- **Types:** task, note, idea, plain. Headings `#` to `###`.
- **Task states:** open, started, done, migrated, scheduled, dropped.
- **Typing:** `- ` or `* ` makes a note, `x ` or `- [ ] ` a task, `! ` an idea, `#` to `###` a heading. `Tab` nests. A list continues on a new line. `Backspace` right after a mark makes the line plain.
- **Marks** sit in their own column beside the text. A mark's characters never show in the editor.
- **Default mark set:** squares, crossed for done. Same colour for every state.

## Layout

- The anytime block is pinned above the timeline.
- The timeline pane has the ruler, the plan and the log.
- Resolution goes from 1 h to 5 min. Zooming keeps the cursor's place on screen.
- The first version has time blocks only. Calendar events come with a real calendar connection later.
- Notes can belong to a time block, to a calendar event (linked by the event's id, never written into the event description), or to no range at all.
- How notes on overlapping ranges are laid out is undecided, and it gets decided through daily use, not up front. The current favourite is dynamic columns: ranges share one column until they overlap, a day gets as many lanes as its deepest overlap, and loose notes stay in the log. The prototype's lab page draws the cases.
- Today's date shows as a static header at the top of the anytime block: day number and weekday in the serif, month, year and week small in the mono. Not editable, outside the document. Custom H1s in the document stay.
- The week strip uses the full width of the header row.
- The resolution switch sits next to the timeline, not in the header.
- The layout adapts from a wide desktop window down to a phone screen.
- The current favourite treats panes as tiles. The desktop shows them side by side. A phone shows one at a time, as on the iOS home screen and in Rex's mobile app: swipe sideways between panes, scroll up and down between days. It gets decided when the mobile views are designed.

## Features

What nichi does, grouped by area. [`roadmap.md`](./roadmap.md) says in which order they get built. Each feature links its GitHub issue once it has one.

### Day view

- A day view with the anytime pane and the timeline pane, and a key to switch between them.
- The date header and the week strip.
- The current time on the ruler.
- Resolution from 1 h to 5 min. Changing it keeps the cursor's place on screen.
- Move the cursor between blocks in block mode.
- Split a block or join it with the next, without changing the rest of the day.
- Select a block range.
- The status line: the mode, what the cursor is on, and the resolution switch.
- A layout that adapts from desktop to phone width.

### Moving through time

- Step to the previous or next day.
- Jump to today, with the cursor at the current time.
- Jump to a date.
- Pick a day on the week strip.
- A week view.
- A month view.
- A year view, for planning further ahead, such as a vacation.

### Writing

- Edit a block's entries with vim, on by default. Later, a setting turns vim off inside the editor; the app's modes and bindings stay the same.
- Types: task, note, idea, plain.
- Headings at level 1 to 3.
- Task states: open, started, done, migrated, scheduled, dropped.
- Change an entry's type and state with a key, anywhere inside a block.
- Markdown shortcuts while typing, as listed under Entries.
- Nest entries under each other.
- Marks set apart from the text. A mark's characters never show in the editor.
- Cut, copy and paste entries between blocks.

### Notes and journal

- Notes linked to a time block or a calendar event.
- A notes view for lists that belong to no day.
- A journal. Where it lives is open: a pane in the day view, a view of its own, or part of the notes view.
- Links between entries, days and lists.
- A way to organize lists. Folders feel the most natural; tags, or a way of organizing, linking and finding that no other app has, are open.

### Agents

- An agent reads the data folder through a CLI or an MCP server: days, entries, open tasks, search.
- Later: an agent changes days too, such as adding a task or sending one to tomorrow, by the same rules as the app.

### Time blocks

- Create a time block, or make one from a block range.
- Rename, move, stretch and remove time blocks. Growing one pushes the next.

### Sending

- Send an entry to today's timeline, tomorrow, a picked day or anytime. Tomorrow migrates a task, a picked day schedules it.
- Place the entry in place mode, and give it a duration while placing it.
- Close the day: go through every open task once, and mark it done, migrate, schedule or drop it.

### Controls

- Search entries across days and lists.
- Key hints for the scope the cursor is in.
- A command palette.
- Undo and redo for every change.
- Everything works with the keyboard alone. The mouse does what it does in any desktop app: click to select or place the cursor, drag, scroll, and pick from menus.

### Calendars

- Connect calendars in the settings, and choose which ones to show.
- Calendar events in the plan, with clashes marked.
- Write time blocks as events into a calendar you pick. One direction: changing the event never changes the block.
- Create, move and edit calendar events.

### Data and sync

- Everything in a folder you choose, readable without the app.
- Edits made outside the app, in another editor or by a sync tool, show up right away.
- Import the days written in the prototype.
- Optional sync between devices, merging edits made offline.
- A sync server you can host yourself, from a documented recipe.

### Mobile

- Capture an entry into today's anytime block in a few taps.
- Today's panes as tiles, with touch for everything they show.
- Read back past days.

### Look

- Switch between colour themes.
- A choice of mark sets.

## Keys

The prototype's Keys page holds the full keymap: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP. Its names follow the prototype, so the glossary's terms win where they differ.

## Look

- **Fonts:** Instrument Serif for headings and the date header, TX-02 Condensed (400, 700) for everything else.
- **Mood:** calm, ink on paper. No decoration that carries no information.
- **Themes:** nichi supports several colour themes. It ships with one, the current ink-on-paper look in light and dark, and every colour on screen comes from the active theme. Adding a theme never touches a component.

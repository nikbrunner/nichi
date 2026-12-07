# nichi: product

A calendar and journal in one. A day is planned as time, written in like a notebook, and driven from the keyboard. Calm, quiet, ink on paper.

The design was explored in a web prototype: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP (principles, features, stories, keys, marks, glossary and the lab page with layout experiments). This repo is the real app; the prototype is reference.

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

One meaning per word.

### Elements

| Term | Meaning |
| --- | --- |
| Block | A span of time on the timeline, or the one anytime block above it, which has no time. Holds any number of lines. |
| Block range | Several blocks next to each other. |
| Line range | Characters or lines inside one block, never past it. |
| Time block | Time you assign yourself. Moved and stretched often, never overlapping another. Lives in the time block column. |
| Calendar event | A commitment from a calendar, often with other people. Rarely moves. Shown as the background of the blocks it covers, in its calendar's hue. |
| Time block column | The column between the ruler and the text that holds the time blocks. |
| Text column | The column with the blocks' lines, right of the time block column. |
| Slot | Where something being placed lands on the timeline. |

### Modes

| Mode | Meaning |
| --- | --- |
| Block mode | The top level. The cursor is on a whole block. |
| Block visual mode | Selects a block range. `V` in block mode. |
| Normal mode | One level down, inside a block: vim normal mode. |
| Insert mode | Typing inside one block. |
| Visual mode | Selects a line range, as in vim. |
| Place mode | Moves something being scheduled over the timeline until `Enter` puts it into a slot. |
| Day picker | Chooses a day for something being scheduled. |

## Entries

- **Types:** task, note, idea, plain. Headings `#` to `###`.
- **Task states:** open, started, done, migrated, scheduled, dropped.
- **Typing:** `- ` or `* ` makes a note, `x ` or `- [ ] ` a task, `! ` an idea, `#` to `###` a heading. `Tab` nests. A list continues on a new line. `Backspace` right after a mark makes the line plain.
- **Marks** sit in their own column beside the text. A mark's characters never show in the editor.
- **Default mark set:** squares, crossed for done. Same colour for every state.

## Layout

- A day is the anytime pane pinned above a timeline.
- The timeline has an hour ruler, the time block column and the text column.
- Resolution goes from 1 h to 5 min. Zooming keeps the cursor's place on screen.
- The first version has time blocks only. Calendar events come with a real calendar connection later.
- Notes can belong to a time block, to a calendar event (linked by the event's id, never written into the event description), or to no range at all.
- How notes on overlapping ranges are laid out is undecided, and it gets decided through daily use, not up front. The current favourite is dynamic columns: ranges share one column until they overlap, a day gets as many lanes as its deepest overlap, and loose notes stay in the text column. The prototype's lab page draws the cases.

## Features

Status as of the web prototype. Which stage builds what is in [`roadmap.md`](./roadmap.md). IDs stay stable.

| ID | Feature | Prototype |
| --- | --- | --- |
| F1 | A day: an untimed anytime area above a timeline. | built |
| F2 | Resolution from 1 h to 5 min; zooming keeps the cursor's place on screen. | built |
| F3 | Step to the previous or next day; jump back to now. | built |
| F4 | The current time, in the time column. | built |
| F5 | A week view. | not built |
| F6 | Split a block or join it with its neighbour, without changing the rest of the day. | built |
| F7 | Select a range of blocks. | built |
| F8 | Edit a block's lines with vim. | built |
| F9 | Types: task, note, idea, plain. | built |
| F10 | Task states: open, started, done, migrated, scheduled, dropped. | partly: nothing sets scheduled |
| F11 | Change type and state with a key, anywhere inside a block. | built |
| F12 | Lists as in markdown (see Entries). | built |
| F13 | Type and state beside the text, in their own column. | partly: stored as characters in the text |
| F14 | Lists that belong to no day. | not built |
| F15 | Create, rename, move, stretch and remove time blocks; growing one pushes the next. | built |
| F16 | Events from several calendars, with clashes marked. | built (sample data), not in the first version |
| F17 | Create, move and edit events. | not built, not in the first version |
| F18 | Send entries to today's timeline, tomorrow, a picked day or anytime. | built |
| F19 | Give an entry a duration while placing it. | not built |
| F20 | Close the day: go through every open task once. | not built |
| F21 | Key hints for the scope the cursor is in. | built |
| F22 | Undo and redo for every change. | built |
| F23 | Search across days. | not built |
| F24 | Command palette. | not built |
| F25 | Jump to a date. | not built |
| F26 | A choice of mark sets. | not built |
| F27 | Mouse and touch. | undecided |
| F28 | Everything in a folder you choose, readable without the app. | not built |
| F29 | Optional sync between devices, merging edits made offline. | not built |
| F30 | A sync server you can host yourself in one step. | not built |

## Open design notes

- Today's date shows as a static header at the top of the anytime pane: day number and weekday in the serif, month, year and week small in the mono. Not editable, outside the document. Custom H1s in the document stay.
- The week strip uses the full width of the header row.
- The resolution switch sits next to the timeline, not in the header.

## Keys

The full keymap is data in [`keymap.json`](./keymap.json): contexts (global › day › anytime / timeline › text / plan › block), modes, commands with labels for the key hints, bindings and prefix names. The app, the key hints and any keys page read this one file.

## Look

- **Fonts:** Instrument Serif for headings and the date header, TX-02 Condensed (400, 700) for everything else.
- **Mood:** calm, single column, ink on paper. No decoration that carries no information.
- **Themes:** nichi supports several colour themes. It ships with one, the current ink-on-paper look in light and dark, and every colour on screen comes from the active theme. Adding a theme never touches a component.

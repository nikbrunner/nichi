# Ubiquitous Language

The words nichi uses, one meaning each. A term names what an element is and does, never where it sits on screen; where things sit is in the Layout section of [`docs/product.md`](docs/product.md).

## Interface

![The day view with its panes, blocks and elements, and the levels from view to entry](docs/assets/interface-terms.png)

The drawing's source is the Excalidraw scene [nichi · Interface terms](https://app.excalidraw.com/s/8u3gqfPTqjO/5BiRJfNbtFW). Export it again after a change.

### Across views

| Term                | Definition                                                                       | Aliases to avoid            |
| ------------------- | -------------------------------------------------------------------------------- | --------------------------- |
| **View**            | One whole screen of nichi: a calendar view or the notes view.                    | page, screen, mode          |
| **Calendar view**   | A view along time: the day, week, month or year view.                            | calendar (alone)            |
| **Pane**            | An area of the window, moved and sized in pane mode. Most panes take the cursor. | panel, section, window      |
| **Block**           | A place the cursor can take as a whole inside a pane, in block mode.             | cell, row, slot             |
| **Block range**     | Several blocks next to each other in one pane.                                   | selection                   |
| **Cursor**          | Where you are: a block in block mode, a character inside a block.                | focus, selection            |
| **Status line**     | The mode, what the cursor is on, and the resolution switch.                      | status bar, footer          |
| **Key hints**       | The keys that work where the cursor is, with what each does.                     | cheatsheet, help, which-key |
| **Command palette** | Find and run any command by its name.                                            | launcher, quick open        |

### Day view

| Term                  | Definition                                                                     | Aliases to avoid                   |
| --------------------- | ------------------------------------------------------------------------------ | ---------------------------------- |
| **Day view**          | The view of one day.                                                           | day page, sheet                    |
| **Date header**       | The day's date, outside the day's text and not editable.                       | title, H1                          |
| **Week strip**        | The days around the current one, for stepping to a day.                        | week bar, week row                 |
| **Anytime pane**      | The pane for entries that have no time. It holds one block, the anytime block. | anytime area                       |
| **Anytime block**     | The one block of a day that has no time.                                       | anytime (alone)                    |
| **Timeline pane**     | The pane for a day's hours. It holds the ruler, the plan and the log.          | agenda, schedule, hours            |
| **Ruler**             | The time scale that labels the timeline and shows the current time.            | hour ruler, time column, day strip |
| **Plan**              | The part of the timeline pane that holds the time blocks and calendar events.  | time block column, plan area       |
| **Log**               | The part of the timeline pane where you write entries along the hours.         | text column, text area, notes      |
| **Resolution**        | The length the timeline is cut into blocks at, from 1 h to 5 min.              | zoom, zoom level, block size       |
| **Resolution switch** | The control that shows and changes the resolution.                             | zoom control                       |

### Other views

| Term           | Definition                                   | Aliases to avoid        |
| -------------- | -------------------------------------------- | ----------------------- |
| **Week view**  | The calendar view of a whole week.           | week page               |
| **Month view** | The calendar view of a whole month.          | month page              |
| **Year view**  | The calendar view of a whole year.           | year page, future log   |
| **Notes view** | The view of the lists that belong to no day. | collections, notes page |

## The day

| Term         | Definition                                                                                | Aliases to avoid |
| ------------ | ----------------------------------------------------------------------------------------- | ---------------- |
| **Day**      | Everything nichi holds for one date: its anytime block, its timeline and its time blocks. | page, day page   |
| **Timeline** | A day's hours, cut into blocks.                                                           | agenda, schedule |

## Time

| Term               | Definition                                                                                                | Aliases to avoid                    |
| ------------------ | --------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| **Time block**     | Time you assign yourself: a block that covers part of the timeline and never overlaps another time block. | band, plan block, focus block       |
| **Calendar event** | A commitment from a calendar, often with other people.                                                    | event (alone), appointment, meeting |
| **Calendar**       | A source of calendar events, such as an iCloud or work account's calendar.                                | account, feed                       |

## Writing

| Term           | Definition                                                                | Aliases to avoid                         |
| -------------- | ------------------------------------------------------------------------- | ---------------------------------------- |
| **Entry**      | One line in a block, with a type.                                         | item, bullet, line (in product language) |
| **Type**       | What an entry is: task, note, idea or plain.                              | kind, category                           |
| **Task state** | Where a task stands: open, started, done, migrated, scheduled or dropped. | status                                   |
| **Heading**    | A line that titles the entries below it, at level 1 to 3.                 | title, section                           |
| **Mark**       | The symbol that shows an entry's type and task state.                     | signifier, glyph, icon, bullet           |
| **Mark set**   | One design for all marks.                                                 | icon set, signifier set                  |
| **Line range** | Characters or lines inside one block, never past it.                      | selection                                |
| **List**       | Entries that belong to no day.                                            | collection, page, project                |

## Actions

| Term              | Definition                                                                               | Aliases to avoid     |
| ----------------- | ---------------------------------------------------------------------------------------- | -------------------- |
| **Send**          | Give an entry a new home: today's timeline, tomorrow, a picked day or the anytime block. | move                 |
| **Place**         | Put the entry being sent into a block or block range on the timeline.                    | drop, insert         |
| **Migrate**       | Send an open task to the next day; the original stays, marked migrated.                  | carry over, postpone |
| **Schedule**      | Send an open task to a picked day; the original stays, marked scheduled.                 | plan, defer          |
| **Drop**          | Mark a task as no longer needed. It stays, marked dropped.                               | delete, cancel       |
| **Split**         | Cut one block into two without changing the rest of the day.                             | divide               |
| **Join**          | Merge a block with the next one without changing the rest of the day.                    | merge                |
| **Stretch**       | Change a time block's start or end. Growing one pushes the next.                         | resize               |
| **Close the day** | Go through every open task of a day once.                                                | review, wrap up      |

## Modes

| Term                  | Definition                                                         | Aliases to avoid |
| --------------------- | ------------------------------------------------------------------ | ---------------- |
| **Block mode**        | The top level: the cursor is on a whole block.                     | navigation mode  |
| **Block visual mode** | Selecting a block range.                                           | range mode       |
| **Normal mode**       | Inside one block, with vim on: vim's normal mode.                  | edit mode        |
| **Insert mode**       | Typing inside one block.                                           | write mode       |
| **Visual mode**       | Selecting a line range.                                            |                  |
| **Place mode**        | Moving the entry being sent over the timeline until it is placed.  | drag mode        |
| **Pane mode**         | Moving between panes, and sizing them. A key of its own enters it. | window mode      |
| **Day picker**        | Choosing a day for the entry being sent, on the week strip.        | date picker      |

## Data

| Term            | Definition                                           | Aliases to avoid          |
| --------------- | ---------------------------------------------------- | ------------------------- |
| **Data folder** | The folder you choose, where nichi keeps everything. | vault, library, workspace |
| **Day file**    | The Markdown file that holds one day.                | note, document            |
| **Theme**       | The set of colours the interface uses.               | skin, colour scheme       |
| **Sync server** | The server you host that keeps devices in step.      | backend, cloud            |
| **Store**       | The open days in memory, held in TanStack Store.     | state, cache              |
| **Storage**     | The layer that reads and writes files, `DocStorage`. | store, persistence        |

## Relationships

- A **View** has one or more **Panes**. A **Pane** has one or more **Blocks**.
- The **Anytime pane** has exactly one **Block**. The cursor starts in normal mode there, and `Esc` goes up to block mode.
- The **Status line** is a **Pane** the cursor never enters.
- A **Day** has exactly one **Anytime block** and one **Timeline**.
- The **Resolution** cuts the **Timeline** into **Blocks**. **Split** and **Join** change single **Blocks** without changing the **Resolution**.
- A **Time block** covers part of the **Timeline**. Two **Time blocks** never overlap.
- A **Calendar event** comes from one **Calendar** and may overlap **Time blocks** and other events.
- A **Block** holds zero or more **Entries**. An **Entry** has one **Type**; a task has one **Task state**.
- A **Day** is stored in one **Day file** in the **Data folder**.

## Example dialogue

> **Dev:** "When I **send** a task to tomorrow, does it leave today's **Day**?"
> **Domain expert:** "No. It's **migrated**: today keeps the **Entry**, marked migrated, and tomorrow gets it as an open task. Sent to a picked day, it's **scheduled** the same way."
> **Dev:** "And if I **send** it to today's **Timeline**?"
> **Domain expert:** "Then you're in **place mode** until you **place** it into a **Block**."
> **Dev:** "And `Esc` from **block mode** takes me to the other **Pane**?"
> **Domain expert:** "No, **block mode** is the top. Switching **Panes** has its own key."

## Flagged ambiguities

- "Journal" names writing about the day that is open to place: a pane in the day view, a view of its own, or part of the notes view. It gets a definition when that is decided.

- "Time block column" and "text column" said where the timeline pane's parts sit. They are the **Plan** and the **Log**.
- "Block" meant both a place for the cursor and a span of time one resolution long. **Block** is the place for the cursor; the **Resolution** says how long the timeline's blocks are.
- "Slot" named where an entry being placed lands. It is a **Block** or **Block range**.
- "Line" and "entry" both meant one line of text. **Entry** is the product word; "line" stays only in **Line range** and in vim's own terms.
- **Migrated** and **scheduled** differ by destination: migrated means carried to the next day, scheduled means moved to a picked date. A move within the same day leaves no trace.
- "Send", "schedule" and "move" all named giving an entry a new home. **Send** is that action, and **Schedule** is one of its outcomes; "move" stays for time blocks and the cursor.
- "Collection" (from the older Dotnotes designs) and "band" (from the prototype's code) are **List** and **Time block**.

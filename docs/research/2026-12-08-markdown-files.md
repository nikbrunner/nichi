# How Markdown-first apps store their notes

- Date: 2026-12-08
- Question: how do Markdown-first apps write tasks, times and ids, parse their files, and survive
  outside edits?
- Led to: [ADR 6](../adr/0006-markdown-day-files-that-lose-nothing.md)

Items marked "unconfirmed" had no primary source; "secondary" marks a non-official source.

## NotePlan

The closest match: one Markdown note per calendar day, with time blocks. Closed source.

- **Layout.** Day notes are `YYYYMMDD.md` in a `Calendar` folder, `.md` or `.txt` by preference
  (https://help.noteplan.co/article/42-elements-task).
- **Tasks.** `- [ ]` open, `- [x]` done, `- [-]` cancelled, `- [>]` rescheduled; plain `-` is no
  task. Done stamp `@done(YYYY-MM-DD hh:mm)`.
- **Sending.** Scheduling copies the task: the source becomes `* [>] Todo` with a `>YYYY-MM-DD`
  link, the target carries `<date` (https://help.noteplan.co/article/110-how-to-schedule-tasks).
  Nothing rolls forward on its own.
- **Time blocks.** A start and optional end time inside a bullet, task or heading, 12h or 24h, such as
  `## 09:00 - 11:00 Communications` with tasks nested below
  (https://help.noteplan.co/article/121-time-blocking). Detection is natural-language and fires by
  accident; the docs suggest an emoji to suppress it.
- **Ids.** A trailing `^129abz` (6 characters), added only when the user syncs or links a line
  (https://help.noteplan.co/article/138-synced-blocks). The app hides it behind an icon. Plain
  paragraphs have no ids and are matched by line index.
- **Known problems.** Orphaned and duplicated block ids need a cleanup plugin
  (https://noteplan.co/plugins/np.Tidy). Sync conflicts are detected by modification date.
- **Parser.** Unconfirmed.

## SilverBullet

- **Layout.** Plain `.md` pages are the source of truth; journal pages are `Journal/YYYY-MM-DD`
  (https://docs.silverbullet.md/Guides/Journal).
- **Tasks.** `* [ ] text`, with custom states as bracket text such as `[IN PROGRESS]`
  (https://docs.silverbullet.md/Reference/Concepts/Task).
- **Ids.** Experimental `$name` anchors since 2.7.0, written by hand, uniqueness checked only by lint
  (https://docs.silverbullet.md/Reference/Markdown/Anchor). The fallback reference is a byte offset,
  which breaks when text shifts.
- **Parser.** `@lezer/markdown` with many `MarkdownConfig` extensions: wiki links, attributes,
  frontmatter, task lists, conflict markers
  (https://github.com/silverbulletmd/silverbullet/blob/main/client/markdown_parser/parser.ts).
- **Round trip.** The editor edits raw text, and edits splice recorded ranges.
- **Outside edits.** File watching with a three-way merge, Git-style conflict markers parsed as
  syntax (https://docs.silverbullet.md/Features/Collaboration). Open bug: unsaved typing is lost when
  an outside write arrives during an unresolved conflict, because the buffer is replaced wholesale
  (https://github.com/silverbulletmd/silverbullet/issues/2294).

## Logseq (file graphs)

- **Layout.** `journals/YYYY_MM_DD.md` and `pages/`; every block is a `-` list item.
- **Tasks.** Word markers: `TODO`/`DOING`/`DONE`, `LATER`/`NOW`, `WAITING`, `CANCELED`. Dates as
  `SCHEDULED: <2025-12-04 Thu 09:00>` lines under the block.
- **Ids.** An `id:: <uuid>` property line, written only when the block is first referenced; until
  then the uuid is regenerated on every parse (https://github.com/logseq/logseq/issues/2658).
- **Parser.** `mldoc` (OCaml compiled to JS) into DataScript.
- **Known pain.** Outside edits refreshed every uuid without `id::` until a diff-merge was added
  (https://github.com/logseq/logseq/pull/8823). Reloading a file deleted references
  (https://github.com/logseq/logseq/issues/7362). References got new ids after mobile sync
  (https://github.com/logseq/logseq/issues/10814). The maintainers name data loss with sync, whole
  file rewrites and no persistent ids as reasons for their database version
  (https://discuss.logseq.com/t/why-the-database-version-and-how-its-going/26744).

## Obsidian with Tasks and Day Planner

- **Tasks.** `[ ]`/`[x]`, plus custom symbols such as `[-]` and `[/]`; dates as emoji fields
  (https://publish.obsidian.md/tasks/Reference/Task+Formats/Tasks+Emoji+Format). No time of day.
- **Time blocks (Day Planner).** `- [ ] 10:00 - 10:30 Team meeting`, 24h. Lines without a valid
  range stay ordinary tasks (https://github.com/ivan-lednev/obsidian-day-planner).
- **Block ids.** `^id` at the end of a paragraph or list item. Only A-Z, a-z, 0-9 and `-` are
  allowed. Generated only when something links to the block (https://obsidian.md/help/links).
- **Parser.** Tasks uses a regex per line, read backwards from the line end
  (https://github.com/obsidian-tasks-group/obsidian-tasks/blob/main/src/Task/Task.ts).
- **Round trip.** Tasks re-serializes the whole line on every edit: it reordered fields
  (https://github.com/obsidian-tasks-group/obsidian-tasks/issues/2825), corrupted a date
  (https://github.com/obsidian-tasks-group/obsidian-tasks/issues/2850) and moved tags
  (https://github.com/obsidian-tasks-group/obsidian-tasks/issues/1021). Day Planner's `trim()` ate
  spaces while typing (https://github.com/ivan-lednev/obsidian-day-planner/issues/143).
- **Outside edits.** Another app appended its id after an existing `^id` and broke both
  (https://github.com/obsidian-tasks-group/obsidian-tasks/issues/3347). A Full Calendar maintainer
  declined free-form `09:00 - 10:00` times because they collide with diary text
  (https://github.com/obsidian-full-calendar-remastered/plugin-full-calendar/discussions/208).

## Libraries for lossless editing

The remark maintainers call round-tripping a syntax tree impossible, and recommend finding text by
position and splicing the change in
(https://github.com/syntax-tree/mdast-util-from-markdown/issues/31).

- **`@lezer/markdown`** 1.8.3 (2026-11-30): node offsets, incremental parsing, an extension API for
  block and inline nodes. Already CodeMirror's parser. Development moved to
  https://code.haverbeke.berlin/lezer/markdown; npm is the authority on its version.
- **`mdast-util-from-markdown` / `micromark`**: positions on every node, active.
- **`magic-string`** 1.4.5: position-based splicing. A sorted list of edits over `String.slice` does
  the same for simple cases.
- **`web-tree-sitter`** with tree-sitter-markdown: a real concrete syntax tree, at the cost of a WASM
  dependency and a second parser.
- **`remark-stringify`** canonicalizes by design; unfit for round trips.
- Newer libraries (`markspan`, `@roobli/md`, `@gotipe/markdown`, `@effected/markdown`) are recent
  with almost no adoption.

CodeMirror 6 splits lines on `\n`, `\r\n` and `\r` and joins with `\n`. `EditorState.lineSeparator`
has to be set to keep the file's own separator (https://codemirror.net/docs/ref/).

## Takeaways

- Every app writes ids lazily, only when something references the line. Logseq shows the risk:
  references to ids that existed only in memory.
- A trailing ` ^abc123` as the last token is the shared convention of Obsidian and NotePlan.
- Splice by Lezer node offsets; never stringify a tree.
- Extend `@lezer/markdown` with custom nodes, as SilverBullet does.
- Sending as a pair of marks, as NotePlan does, maps onto migrated and scheduled.
- Unparseable lines stay as plain text.
- Merge outside edits three ways against the last-read version, never replacing the buffer wholesale.
- Times need a strict grammar: 24h `HH:MM` at a fixed place.
- Ids are never unique by themselves: copies, pastes and sync create duplicates. Detect them at parse
  time, and never key identity on a line's position.

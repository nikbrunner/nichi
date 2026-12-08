# 6. Markdown day files that lose nothing

- Status: Accepted
- Date: 2026-12-08

## Context

This record picks the file format for nichi's days and how the app treats text it did not write.
The data folder is plain files: readable without the app, open to agents, and editable in any editor
or by a sync tool while nichi runs. So the parser meets text that no nichi version wrote.

## Options

- **Markdown.** Readable and editable everywhere, and exportable as it is. Loose to parse.
- **JSON or YAML.** Exact and simple to parse, but unpleasant to write by hand, and one stray
  character breaks a whole day.
- **SQLite.** Fast queries, but unreadable without the app, and harder to sync.

## Decision

A day is a Markdown file, and nichi never loses what is in it.

- Markdown keeps the days readable, exportable and editable without nichi, which the product
  promises.
- JSON and YAML trade the reader's comfort for the parser's.
- SQLite breaks the promise that the data is readable without the app.

## Consequences

- A line nichi doesn't recognise becomes a plain entry with its text kept exactly as written.
- Unknown frontmatter keys are kept and written back unchanged.
- nichi rewrites only the lines it changed. Every other line goes back byte for byte, so an outside
  edit is never reformatted.
- An entry gets an id when something points at it: a link, a send to another day, a note tied to
  it. Obsidian and NotePlan write ids the same way, so files stay clean.
- An id is the last token on its line, a space and a caret followed by letters, digits and dashes,
  such as ` ^a7f3`. The same id works as an Obsidian block link.
- A link only ever points at an id written in the file. Entries without one carry an id in memory
  for editing and undo, and that id never leaves the app. Links to ids that existed only in memory
  are what broke Logseq's references.
- Adding an id is the only change nichi makes to a line it did not otherwise change.
- Copies, pastes and sync can duplicate an id. The parser detects duplicates, and the first entry
  keeps the id.
- nichi edits by splicing the changed range, found through `@lezer/markdown` node positions, never
  by writing a parsed tree back out ([research](../research/2026-12-08-markdown-files.md)).
- A day nichi cannot parse at all, such as one with broken frontmatter, opens read-only with an
  error, and its file stays untouched.
- Enforced by: round-trip tests in `packages/core`, where every sample file comes back unchanged
  after parse and save.

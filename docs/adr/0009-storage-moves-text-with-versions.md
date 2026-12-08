# 9. Storage moves text with versions

- Status: Accepted
- Date: 2026-12-08

## Context

This record decides the interface between nichi's core and wherever its files live: the data folder
on disk, memory in tests, and later the sync server. Under [ADR 6](0006-markdown-day-files-that-lose-nothing.md)
nichi rewrites only the lines it changed, so the original text has to be at hand when a change is
written. Other editors and sync tools change the same files while nichi runs.

## Options

- **Storage takes the model.** `writeDay(day)` hands over a parsed day, and storage writes the file
  from it.
- **Storage moves text with versions.** Storage reads and writes whole file texts, each with a
  version. The core parses, splices changes into the original text, and merges.

## Decision

Storage moves text with versions, and the core does the parsing, splicing and merging.

- Writing a file from the model rewrites every line, which ADR 6 rules out.
- A version on every read and write lets a write fail on an outside edit instead of overwriting it,
  as an HTTP `If-Match` does.
- Storage that knows only paths and text serves days, lists and whatever else the data folder holds.

## Consequences

- The interface is `DocStorage`: `read(path)` returns the text and its version or `null`,
  `write(path, text, baseVersion)` and `remove(path, baseVersion)` fail with a conflict when the
  file's version differs, `list(prefix)` lists paths, and `watch` reports changed paths.
- A version is the SHA-256 of the file's bytes. Editors and sync tools restore or coarsen
  modification times, so mtime would miss real changes.
- A write reads the file, compares its hash with `baseVersion`, writes a temporary file and renames it
  over the original. The check and the rename are two steps, so a tiny window for a race remains,
  which is acceptable for one person's files. The rename means no other tool ever reads a half-written
  file.
- A `baseVersion` of `null` means the file must not exist yet.
- The watcher ignores a change whose hash equals the version nichi last wrote, so nichi's own saves
  never look like outside edits.
- A deletion on disk shows up as `read` returning `null`.
- On a conflict, the core merges three ways: the text it read, its own changes, and the text on disk.
  The same merge serves outside edits whatever the sync model becomes.
- The implementations are `memoryDocStorage` in `packages/core`, `fsDocStorage` over Tauri's fs
  plugin in `apps/nichi`, a `node:fs` one in `apps/cli`, and one for the sync server later.
- The sync model stays open. This interface fits files as the source of truth; a CRDT would merge in
  the CRDT instead.
- Enforced by: shared tests that every `DocStorage` implementation passes, conflicts included.

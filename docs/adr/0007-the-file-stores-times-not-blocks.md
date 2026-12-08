# 7. The file stores times, not blocks

- Status: Accepted
- Date: 2026-12-08

## Context

This record decides how a day file says when an entry happened. In nichi's model an entry has a
minute, or none for anytime. Blocks are the grid the view draws over the day at the current
resolution, plus the day's splits.

## Options

- **Blocks as headings.** `## 10:30-11:00` with the block's entries below.
- **Times as headings.** `## 10:30` marks the minute of the entries below it, and the app derives the
  blocks.

## Decision

A day file stores each entry's time, and the app derives the blocks.

- Stored blocks would make a change of resolution or a split rewrite the file, or cost entries their
  exact minute.
- A file of time headings reads like a log in any editor.

## Consequences

- Entries before the first time heading are anytime.
- Only a heading that is exactly a 24-hour time, `## HH:MM`, is structure. Every other heading is an
  entry. A strict grammar keeps diary text from being read as a time.
- Changing the resolution or splitting a block never touches the file.
- Enforced by: the day file parser's tests in `packages/core`.

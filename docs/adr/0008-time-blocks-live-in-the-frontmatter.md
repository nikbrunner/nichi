# 8. Time blocks live in the frontmatter

- Status: Accepted
- Date: 2026-12-08

## Context

This record decides where a day file keeps its time blocks: the user's plan for the day, each with a
title, a start and an end. The timeline pane shows the plan beside the log, the entries along the
hours.

## Options

- **Frontmatter.** A `timeBlocks` list in the YAML frontmatter, each with an id, a title, a start
  and an end.
- **Range headings.** `## 10:30-12:00 Timeline prototype` in the text, as NotePlan writes them.

## Decision

Time blocks live in the frontmatter.

- The file mirrors the timeline pane: the plan at the top, the log in the text.
- Range headings look like the time headings of [ADR 7](0007-the-file-stores-times-not-blocks.md),
  and they would cut the log apart wherever a time block starts.
- Obsidian shows frontmatter as properties, so the plan stays readable outside nichi.

## Consequences

- Every time block carries an id from the start, since notes and calendar events point at it.
- Times are 24-hour `HH:MM` strings, quoted so YAML keeps them as text.
- Enforced by: the Zod schema for the frontmatter.

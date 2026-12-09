# 11. Themes give base colours, nichi mixes the rest

- Status: Accepted
- Date: 2026-12-09

## Context

This record decides how nichi's theme tokens are structured. It says which colours a theme file
gives, where every other colour comes from, and how a new colour finds its place.
[ADR 5](0005-themes-are-token-files.md) makes a theme a JSON file that gives every nichi token a
colour. The web prototype's ink-on-paper look uses a few base colours and mixes every other colour from them. Its hairlines,
rules, hover, selection and shadows are the accent or the text colour at some strength.

## Options

- **Base colours, the rest derived.** A theme gives a few base colours, such as background, text and
  accent. nichi derives every other colour from them in CSS.
- **A full set of roles.** A theme gives a colour for each part of the interface: background,
  panel, hover, selection, border and so on. That is about fifteen tokens.

## Decision

A theme gives the base colours, and nichi derives every other colour from them.

- The ink-on-paper look holds in every theme, because the shades keep their relation to the accent
  and the text.
- A theme file stays small enough to write by hand.
- A new shade costs one line in nichi's stylesheet and no change to any theme file.
- A full set of roles fixes a name for every part of the interface before a single component
  exists, and every theme file has to fill each one.

### Tokens

Base colours, given by each theme file:

| Token            | Key      | Use                                |
| ---------------- | -------- | ---------------------------------- |
| `--color-paper`  | `paper`  | the background                     |
| `--color-ink`    | `ink`    | text                               |
| `--color-muted`  | `muted`  | secondary text                     |
| `--color-accent` | `accent` | the accent, and most derived mixes |
| `--color-alert`  | `alert`  | warnings, such as the clash badge  |

Derived colours, declared in `colors.css`:

| Token                     | Use                                      |
| ------------------------- | ---------------------------------------- |
| `--color-line`            | hairlines and borders, the header's edge |
| `--color-line-subtle`     | hairlines inside the day page            |
| `--color-rule`            | stronger dividing rules                  |
| `--color-hour-line`       | the hour rows in the timeline            |
| `--color-minute-line`     | the dashed minute rows                   |
| `--color-accent-subtle`   | quieter accent text                      |
| `--color-surface`         | time block cards                         |
| `--color-hover`           | hovered rows and buttons                 |
| `--color-selection`       | text selection                           |
| `--color-selected`        | selected rows                            |
| `--color-range`           | the range frame in the plan column       |
| `--color-scrollbar`       | scrollbar thumb                          |
| `--color-scrollbar-hover` | scrollbar thumb on hover                 |
| `--color-shadow`          | overlay shadows, such as the day picker  |
| `--color-shadow-subtle`   | quieter shadows, such as the key hints   |

## Consequences

- A new colour is derived when a mix of the base colours gives it. It becomes a base colour only
  when a theme has to choose it freely. A warning colour is one: no mix of the accent yields it.
- A new base colour is a new required key in every theme file.
- The Zod schema for theme files requires every base colour. The app sets each as `--color-<key>`
  on the root element.
- Every derived colour has a name with the `--color-` prefix and is declared once, with
  `color-mix()`, in `apps/nichi/src/styles/variables/colors.css`.
- Components use the named tokens and mix no colour themselves.
- Enforced by: the Zod schema for theme files, and review of every colour in a component and every
  key added to the schema.

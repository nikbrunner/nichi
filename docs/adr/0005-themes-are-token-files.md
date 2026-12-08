# 5. Themes are token files

- Status: Accepted
- Date: 2026-12-08

## Context

This record decides how nichi's colour themes work: what a theme is, how light and dark relate, where
themes live, and how Black Atom themes reach nichi. Black Atom defines each theme once and generates
a file per tool through an adapter. Each of its themes has one appearance, dark or light.

## Options

- **One theme per appearance, as a token file.** A theme is a JSON file that gives each of nichi's
  tokens a colour and names its appearance. Light and dark are two themes.
- **One theme with a light and a dark variant.** A theme file holds both appearances.
- **Black Atom's theme shape directly.** nichi reads Black Atom's theme type and maps it at runtime.

## Decision

A theme is a JSON file for one appearance that gives every nichi token a colour.

- One appearance per theme matches Black Atom, so each Black Atom theme becomes one nichi theme.
- nichi owns its token set. Its names describe nichi's interface, and a theme from any source maps
  onto them.
- Reading Black Atom's shape directly would tie nichi to another project's internal type. An adapter
  in Black Atom does the mapping instead, as it does for every other tool.

## Consequences

- Components use only the semantic tokens, as CSS custom properties. A raw colour value in a
  component is a bug.
- A theme file names its appearance and gives every token a CSS colour, hex or `oklch()`. Zod checks
  it on load, so a theme missing a token fails loudly.
- The config names one light and one dark theme, and nichi follows the system appearance.
- Switching a theme sets `data-theme` on the root element, with no reload and no component change.
- The built-in themes ship with the app: the ink-on-paper look as `ink-light` and `ink-dark`.
- Extra themes go in a `themes/` folder in nichi's app config directory, outside the data folder,
  since a theme belongs to the device, not the journal.
- A `nichi` adapter in Black Atom maps its UI colours onto nichi's tokens and writes one theme file per
  Black Atom theme. Livery links them into the `themes/` folder.
- Enforced by: the Zod schema for theme files, and review of every colour value in a component.

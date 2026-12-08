# 1. Single-user scope

- Status: Accepted
- Date: 2026-12-08

## Context

This record sets nichi's scope: how many users it serves, and how far it adapts to each. The scope
decides the input model, the marks, the settings, and where sync runs.

## Options

- **Single user, fixed choices.** One input model, one mark set, settings only where the user's own
  setup varies, and sync on a server the user hosts.
- **Many users, adaptable.** Vim as a toggle, a choice of mark sets, every flow possible with the
  mouse alone, a setting for each option, and a hosted sync service.

## Decision

nichi is a single-user tool with fixed choices.

- Each adaptable part is a second path through the app to design, build and test, and some raise
  design questions of their own, such as how the modes work without vim.
- A hosted service brings accounts, backups and data protection duties.
- Vim is always on in the block editor.
- One mark set: squares, crossed for done.
- The keyboard covers every action. The mouse covers what a desktop app's mouse covers: select,
  drag, scroll, pick from menus.
- The settings page holds the calendar connections and a few toggles.
- Sync runs on a server the user hosts.
- Colour themes are in scope, on theme tokens, so outside theme sets such as Black Atom plug in.
- Plain day files and local-first storage are in scope. They keep the data readable without the
  app and open to agents.

## Consequences

- A feature is in scope when the single user needs it.
- The block editor has one input model.
- The roadmap ends with the native iOS build.
- Enforced by: review of every PRD and roadmap change against this record.

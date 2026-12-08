# 1. Product scope

- Status: Accepted
- Date: 2026-12-08

## Context

This record sets what nichi is as a product: who it is built for, how it is distributed, and where
its sync runs. nichi starts from one person's problem, planning and writing days from the keyboard,
and is meant to grow with that person over years.

## Options

- **A personal tool.** Built for one user only, with fixed choices and no thought for anyone else.
- **An open-source product, self-hosted.** Built around one person's problem as a long-term product,
  open to everyone, with sync on a server each user hosts from a documented recipe.
- **A hosted service.** The same product, with sync run as a paid service for its users.

## Decision

nichi is an open-source product, built around its author's own problem, with sync that each user
hosts.

- A product frame keeps the code, the docs and the decisions in a shape others can pick up, and that
  shape is easier to reason about than a private tool.
- The author's own use sets the priorities: a feature earns its place by solving the problem nichi
  starts from.
- nichi is opinionated. It is a modal, keyboard-first application, and it promotes that way of
  working instead of hiding it.
- Every choice is a value in a config file with the author's default, so a choice opens up by adding
  values, not by restructuring.
- The author needs a sync server either way. Documenting its setup as a recipe makes the same server
  usable by everyone.
- A hosted service makes nichi paid software, brings accounts, backups and data protection duties,
  and most users would not pay for it.

## Consequences

- The app's modes and navigation are the same for everyone: block mode, the panes, sending, the key
  hints.
- Vim is on by default inside the block editor. An editor without vim comes later as a setting, and
  it changes only how text is edited inside a block, never the app's bindings or navigation.
- The sync server ships with a recipe for hosting it, Docker on a VPS. The author's own server runs
  on the same recipe.
- nichi never runs as a hosted service.
- Enforced by: review of every PRD change and every new milestone against this record.

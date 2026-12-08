# 10. The bundle identifier

- Status: Accepted
- Date: 2026-12-08

## Context

This record picks nichi's bundle identifier, the reverse-domain name the operating system knows the
app by. Tauri requires one, and the operating system files the app's own state under it: the app
config directory with the `themes/` folder of [ADR 5](0005-themes-are-token-files.md), keychain
entries, the `nichi://` scheme of [ADR 3](0003-where-state-lives.md) and granted permissions. The
data folder is chosen by the user and does not depend on it.

## Options

- **`haus.nbr.nichi`.** The author's own domain `nbr.haus`, reversed, with the app's name.
- **`io.github.nikbrunner.nichi`.** The author's GitHub Pages domain, reversed.
- **`app.nichi`.** A product domain nichi does not own.

## Decision

nichi's bundle identifier is `haus.nbr.nichi`.

- The author owns `nbr.haus`, so the identifier rests on a domain the project controls.
- It mirrors `nichi.nbr.haus`, an address the self-hosted sync server can use.
- A GitHub Pages domain ties the app to one hosting account.
- `app.nichi` would claim a domain nichi does not own.

## Consequences

- The identifier stays fixed. A changed identifier makes the operating system treat nichi as a new
  app, and its themes, keychain entries, scheme registration and permissions stay behind with the
  old one.
- The app config directory on macOS is `~/Library/Application Support/haus.nbr.nichi/`.
- Enforced by: review of every change to `identifier` in `apps/nichi/src-tauri/tauri.conf.json`.

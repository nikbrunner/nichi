# 12. Checks run in CI

- Status: Accepted, its runner superseded by [ADR 14](0014-ci-runs-on-linux.md)
- Date: 2026-12-09

## Context

This record decides where nichi's full check, `npm run verify:full`, runs. It covers format, lint,
types, tests, `cargo fmt`, `clippy`, the web build and Knip. That takes longer than a push should
wait. nichi tries a flow that moves this check off the developer's machine.

## Options

- **A pre-push hook.** Every push runs the full check locally and is blocked until it passes.
- **CI with a required check.** GitHub Actions runs the full check, and a ruleset on `main` blocks a
  pull request until it is green.

## Decision

GitHub Actions runs the full check, and a ruleset on `main` requires it to pass.

- A push returns at once, and the check runs while work goes on.
- The check runs in a fresh clone, so it catches what a local cache or an untracked file hides.
- A pull request cannot merge while the check is red, which keeps the protection the hook gave.
- A pre-push hook is skipped with `--no-verify` and runs only where the hooks are set up.

## Consequences

- The pre-commit hook checks format, lint and types, which stay fast. There is no pre-push hook.
- CI runs on every pull request and every push to `main`, on a macOS runner, nichi's own platform.
- The maintainer bypasses the ruleset, so a direct push to `main` lands before its check runs. A red
  `main` is fixed first.
- Merging a red pull request takes an explicit bypass.
- Enforced by: the `verify` job in `.github/workflows/ci.yml`, and the ruleset on `main` that
  requires it.

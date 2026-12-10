# 14. CI runs on Linux

- Status: Accepted
- Date: 2026-12-10

## Context

This record decides which GitHub-hosted runner runs the `verify` job from [ADR 12](0012-checks-run-in-ci.md). The job ran on macOS, nichi's own platform. On 2026-12-10 a pull request waited 15 minutes for a macOS runner. GitHub then cancelled the job because no runner took it, citing capacity constraints on macOS arm64 runners.

## Options

- **The standard macOS runner.** Free for a public repo. GitHub documents that macOS jobs may wait during high demand, and no plan for a personal account buys priority.
- **Larger macOS runners or a third-party runner service.** GitHub's larger runners need an organization on the Team plan. Blacksmith, Depot and WarpBuild need an organization too. Namespace may take a personal account, and it runs the jobs on outside machines.
- **The standard Linux runner.** Free for a public repo, kept ready by GitHub, and Tauri documents the packages its Rust crates need on Ubuntu.

## Decision

The `verify` job runs on `ubuntu-latest`.

- A Linux runner starts within seconds, so the check stays a step that runs while work goes on.
- Paid options either need an organization or put a public repo's jobs on outside machines.
- The full check is platform-neutral except for clippy, and the Tauri shell holds little code that builds on macOS only.

## Consequences

- The job installs Tauri's Linux packages before `npm ci`.
- Clippy does not check code behind `cfg(target_os = "macos")`. Once the shell holds macOS-only code, such as the EventKit bridge, a macOS check joins CI again.
- Enforced by: `runs-on` in `.github/workflows/ci.yml`.

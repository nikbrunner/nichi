# Kickoff prompt

Paste this into the next Claude Code session in this repo.

---

We're building nichi: a keyboard-first calendar and journal desktop app. This is the real project, not a prototype. The design was explored in a web prototype, I like where it landed, and this repo is where nichi gets built properly and grows over time.

## Context

- `docs/product.md`: the PRD. Goal, non-goals, principles, entries, layout, and the features grouped by area.
- `GLOSSARY.md`: every product term with one meaning, and a drawing of the day view. Use these words in docs, issues and code.
- `docs/architecture.md`: proposed stack, layers, storage, file format, calendars, open decisions.
- `docs/roadmap.md`: the stages of the app, from foundation to mobile.
- The web prototype: https://claude.ai/artifact/5hSyFeaG2F7xsZSVw34CSP. Read it with the claude-artifacts tools (`list_files`, `read_file`). It's a built Vite bundle, so the code is minified, but the content is readable: principles, features, stories, keys, marks and glyph paths, and the lab page with the layout experiments for notes on overlapping ranges. Its Keys page holds the full keymap. Where its names differ from `GLOSSARY.md`, the glossary wins.
- The Excalidraw collection `nichi`: the scene "nichi · Interface terms" (source of the glossary drawing) and my sketch "nichi" of the tile layout.
- `docs/research/prototype-spec.md`: the behaviour spec of the prototype's day view, with the data model, the key pipeline and modes, split and join, pushing, sending and the editor's markdown typing. The prototype's source isn't available, so this is what the model and keymap get ported from. Port the behaviour, not the structure; the prototype was shaped by running as a static web page.
- `docs/research/gpui-spike.md`: findings from a spike that rebuilt the prototype in GPUI, Zed's native UI framework. Input for the stack review: the block editor took 2,300 lines for a partial vim, where the prototype got all of vim from CodeMirror. Its German keyboard check (`{`, `}`, `Ctrl+/`, `^`) applies to any stack.

The first version has time blocks only, no calendar events. When a UX question comes up, the Mobbin MCP is there for looking at how other apps solve it.

## Settled so far

The PRD and the glossary are done. These decisions shape everything after them:

- A view holds panes, a pane holds blocks, and a block holds entries. A block is a place the cursor takes as a whole in block mode. `Esc` stops at block mode; switching panes has its own key.
- The timeline pane has three parts: the ruler, the plan (time blocks and calendar events) and the log (entries along the hours). The anytime pane holds one block.
- Send is the action that gives an entry a new home. Sending a task to tomorrow migrates it, sending it to a picked day schedules it, and both leave the original marked. A move within the same day leaves no trace.
- nichi is an open-source product built around my own problem: opinionated, modal and keyboard-first. Every choice is a config value with my default. Sync runs on a server each user hosts from a recipe; there is no hosted service (ADR 1).
- Everything works with the keyboard alone. The mouse does what it does in any desktop app: select, drag, scroll, pick from menus. Vim is on by default inside the editor; turning it off later changes only text editing, never the app's modes or bindings.
- Colour themes on theme tokens, so Black Atom themes can plug in. A choice of mark sets, squares by default.
- The stack (ADR 2), where state lives (ADR 3) and the workspace layout (ADR 4) are settled in `docs/adr/`.
- Agents read the data folder through a CLI or an MCP server. Writing comes later.
- The current favourite layout treats panes as tiles: side by side on the desktop, one at a time on the phone, swiping between panes and scrolling between days.
- nichi is a calendar and journal, not a second brain.

Open, and decided later: where the journal lives, how lists get organized, how the editor works with vim off, and how notes on overlapping ranges are laid out.

## Next: discuss, don't build

`docs/architecture.md` and `docs/roadmap.md` are proposals. Before any code, go through them with me topic by topic and challenge them:

1. Tech stack: Tauri 2, React 19, Vite+, TanStack Router and Query, Zod, CSS Modules, CodeMirror. Is each the right call for this app, today?
2. Layers and where logic lives (TypeScript core, thin Rust shell). The CLI for agents reuses the core.
3. Theming: several colour themes from the start, even with one shipped. Token set and theme format.
4. The day file format, especially stable entry ids.
5. The storage interface and how it prepares for sync.
6. The roadmap: order, scope of each stage, what's missing.

One topic at a time, one question at a time. Check current docs for Tauri 2, Vite+ and TanStack Router before judging them. Load the `nbr-repo-conventions` and `nbr-repo-setup` skills first, since they hold my preferences.

When a topic is settled, record it as an ADR in `docs/adr/` with the `nbr-adr` skill, and update `docs/architecture.md` so it states the decision. After the six topics:

1. Cut GitHub issues for stages 0 and 1, one per slice, in order. Each feature in the PRD links its issue.
2. Start the design canvas "nichi · Screens", with the tile layout as its starting point.
3. Start stage 0 from the roadmap.

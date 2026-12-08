# Findings: nichi in GPUI

> Copied from the GPUI spike, `~/repos/nikbrunner/nichi-gpui/FINDINGS.md`. The files it names
> (PARITY.md, QUESTIONS.md, `reference/web-baseline.md`, `reference/gpui-measurements.md`) live in
> that repo.

The GPUI port covers the web prototype's `/` route: every mode, time blocks, scheduling, key hints
and themes. PARITY.md has three items open, listed under Open items:
the done pop's reduced-motion check, rows sliding and fading on split and join, and a verified
check that the system theme follows the OS live. All three of Nik's prototype days are imported. It
renders the same fonts and layout, starts in about 150 ms and idles at about 80 MB. Typing on a long day costs more frame time than on the web:
GPUI re-lays out the whole day view on every key. The keymap model fits; the text editor is where
the work and the remaining gaps are.

All numbers are from one machine (Mac17,9, M5 Pro, 48 GiB, macOS 26.4.1, 120 Hz display), with the
GPUI app as a release build and the web prototype served from disk in Chrome 158. Methods, scripts
and caveats: `reference/web-baseline.md` and `reference/gpui-measurements.md`. "Long day" is the
same synthetic day on both sides: 300 lines at 5-minute resolution, 288 rows.

## Numbers

| Metric                                        | GPUI                                                          | Web                                                    |
| --------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| Start to first frame, repeat launch           | 149 ms (normal), 153 ms (long)                                | 73 ms first paint, cache warm; 198 ms, cache cold      |
| Start to window, first launch of a new binary | 443 ms                                                        | n/a                                                    |
| Idle memory after 10 s, `phys_footprint`      | 80 MB (normal), 97 MB (long)                                  | 58–60 MB (normal), 88 MB (long), renderer process only |
| Idle memory after 10 s, RSS                   | 77 MiB, 94.5 MiB                                              | 167 MiB, 210 MiB, renderer process only                |
| Typing, key to frame work done, normal day    | median 9.4–11.7 ms, p95 about 14                              | median about 9 ms, p95 about 14                        |
| Typing, key to frame work done, long day      | median 17.6–18.8 ms, p95 about 23, p99 about 23               | median 14.5 ms, p95 17.3, p99 24–30                    |
| `j` through 150 blocks at 100 ms, long day    | median 17.4–19.0 ms, p95 22–23                                | median 19 ms, p95 22–23                                |
| Scroll top to bottom, long day                | median 8.3 ms per frame, 6 of about 2,800 frames over 16.7 ms | median 8.3 ms, 0 of about 1,900 over 16.7 ms           |

How to read them:

- **Start.** The web figures measure a tab in a Chrome that is already running; the GPUI figures
  measure a whole process. The 443 ms first launch is mostly macOS checking a binary it has never
  run: `main()` starts only after 220 ms, against 4.5 ms on a repeat launch.
- **Memory.** The web figures leave out Chrome's browser and GPU processes, so the whole browser
  costs far more than the renderer shown here. Against the renderer alone, GPUI's footprint is
  higher by 10–20 MB.
- **Typing on a long day.** 13 of the 18 ms are the frame's own CPU work: GPUI rebuilds and lays out
  the whole day view on every keystroke, 288 rows included. That is more than one 8.3 ms frame at
  120 Hz. The web is cheaper here, because React and CodeMirror touch only the changed DOM. Caching
  the static rows as their own views is the likely fix; it was not profiled.
- **Input.** Keys and scroll events were injected inside the process on both sides, not from the
  keyboard, and every stamp is taken before GPU presentation. Samples are small (n = 3 to 5) on a
  shared machine.

## Text input

- **IME:** marked text works. Driven through the editor's input handler, dead keys (`^` then `ê`),
  a kana composition (`に` → `にほん` → `日本`) and emoji commit correctly. Untested from a real
  keyboard.
- **Dead keys on a German layout:** in insert mode `^` goes through AppKit's composition and works.
  In vim normal mode `^` is bound to first-non-blank and fires before the IME, so it never starts a
  composition there. That is right for vim, but only read from source.
- **Layout-dependent keys:** whether `{` and `}` (Option-8/9) and `Ctrl+/` (Shift-7) arrive as the
  bindings expect on Nik's German keyboard is unverified. GPUI delivers shifted symbols as bare
  characters (`?`, `{`, `>`), which matched on a US layout.
- **Selection:** only through vim visual modes. A click places the caret; a mouse drag selects
  nothing.
- **Cursor:** block caret in normal mode, bar in insert, kept out of the hidden mark prefix. Caret
  steps are per character, not per grapheme cluster.
- **Clipboard:** yank and delete use the app's own register, not the system clipboard. Insert-mode
  paste reads the system clipboard.

## Font rendering

Next to the web screenshots at the same scale, TX-02 Condensed, Instrument Serif and Jost look the
same: sizes, weights, baselines and line positions match, and I saw no difference in hinting or
anti-aliasing. That is a visual comparison, not a pixel diff. Compare
`~/Pictures/agents/nichi-gpui/01-web-light.png` with `21-gpui-light.png`.

The differences are styling, not rendering:

- **No letter-spacing.** GPUI has no tracking, so the spaced uppercase labels (status chips, strip
  weekdays) run at the font's own spacing.
- **No double border.** The 6-hour rules and the pane divider are two 1 px lines, 2 px apart.
- **Done marks are ink.** The brief asks for one colour for marks; the web draws done in the accent.

## The keymap and the modal model

GPUI's model fits well. Every row of the prototype's keymap data becomes one `KeyBinding`, keyed on
a context that carries the scope stack and the mode (`plan && mode == block`). The block editor sets
`vim_mode` on its own context, and the `>` child predicate lets day keys reach vim normal mode. The
key hints read the same table, so they stay true.

The friction:

- **Registration order decides** between two bindings at the same depth, silently. The editor's
  keys must be registered before the day view's.
- **A prefix without a binding of its own never times out.** After `g`, GPUI waits forever.
- **An unmatched prefix replays its keys.** `g j` runs `j`, and `S` then `Esc` replayed `S` into
  vim, which substitutes the line. An extra `S Esc` binding swallows the pair.
- **State that bindings can't express** goes through `cx.intercept_keystrokes`. The remove confirm
  takes whatever key comes next, and block mode clears the message on every key.

A custom dispatcher would read the prototype's pipeline more directly, but it would have to rebuild
GPUI's hand-off from bindings to text input and the IME. Keeping GPUI's keymap was the right call.

## Dev loop

| Build                                         | Time                      |
| --------------------------------------------- | ------------------------- |
| Cold debug build, dependencies cached         | 18.6 s                    |
| Cold release build, dependencies cached       | 33.5 s                    |
| Incremental debug build after a one-line edit | 1.2 s                     |
| Incremental release build                     | 3.3 s                     |
| Full workspace test run, 160 tests            | 7.5 s                     |
| First fetch of Zed's repo for GPUI            | about 160 s, about 400 MB |

- **No hot reload.** Every visual change is a rebuild and relaunch. `examples/shot.rs` renders a
  state to a PNG in about 3 s without opening a window, which became the visual loop.
- **The headless test context carries most of the checking.** It simulates keystrokes, typing
  through the IME path, mouse drags, scrolling and resizing, and 160 tests run in seconds.
- **Docs are thin; the source is the documentation.** crates.io `gpui` is stuck at 0.2.2 from
  October 2025, so the app depends on Zed's main branch at a fixed revision. That revision needs
  Rust 1.100, which the repo pins in `mise.toml`. Behaviours we needed and found only in the source:
    - measurements taken in prepaint arrive one frame late and need `window.on_next_frame` to redraw;
    - a window that is hidden or behind others stops painting;
    - `intercept_keystrokes` can block dispatch.
- **API stability:** nothing broke at the pinned revision. Moving the pin is a small migration each
  time, since Zed main has no semver.

## What was hard, and what would block the full app

Hard in this port:

1. **The block editor.** About 2,300 lines for wrapping, IME, the hidden mark prefix and a vim
   subset written from scratch. The prototype got all of vim from `@replit/codemirror-vim`.
2. **Geometry from measured rows.** Rows grow with their content, so time block cards, the range
   tag, half-page moves and pointer hit-testing all read row bounds from the last frame.
3. **One owner for the scroll offset per frame.** Reveal, the motion anchor and the caret scroll
   compete for it.

Would block the full app:

- **Vim parity.** The subset covers motions, operators, counts, visual modes, the register and
  `:wq`. Anyone fluent in vim will hit its edges daily.
- **Text editing quality.** Mouse selection, yanks to the system clipboard, IME placement for
  compositions that wrap, accessibility of editable text. Each is solvable; together they are weeks.
- **Layout animation.** GPUI has no transitions for layout changes. Split, join and resolution keep
  the cursor row in place, but rows don't slide or fade as on the web.
- **Typing cost on long days.** See Numbers; the whole view rebuilds per key.
- **Reduced motion.** GPUI can't query the system setting, so the done pop ignores it.

## Open items

- **PARITY.md, three items open:**
    - The done pop ignores reduced motion; GPUI can't query the setting.
    - Rows keep their anchor on split, join and resolution changes, but don't slide or fade.
    - The system theme is wired to follow the OS live, but that is unverified: GPUI's test contexts
      can't simulate an appearance change.
- **German layout:** check `{`, `}`, `Ctrl+/` and `^` on the real keyboard.
- **Short time blocks:** a 30-minute time block draws as a thin card at 1H; it may be parity
  (QUESTIONS.md).

# nichi: behaviour spec of the web prototype

> Copied from the GPUI spike, `~/repos/nikbrunner/nichi-gpui/reference/SPEC.md`. Its citations
> point at the prototype build of 4 December in that repo's `reference/artifact/`. The live artifact
> has been rebuilt since, so a detail may differ from what it shows today.

This spec describes the "/" route (PROTOTYPE) of the bundled web prototype in `reference/artifact/`.
It is the source for the GPUI rebuild, so nobody has to read the minified JS. The reference pages
(features, glossary, keys, lab, marks, principles, stories) and the app header's drop-down with size
sliders are out of scope.

## 0. Sources and conventions

Citations use `file:line` with these short names; all files sit in `reference/artifact/assets/`.

| Short    | File                                                                   | What it holds                                                                                                                                                                      |
| -------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes` | `routes-CZD6ay57.js`                                                   | Lines 1–22013: CodeMirror 6 and `@replit/codemirror-vim` (library). Lines 22014–25080: the prototype (storage, editor, components, key dispatch, view `Gh`).                       |
| `entry`  | `entry-line-TwIKJXYH.js`                                               | Model functions (blocks, lines, bands, marks, cycles), `BlockRow`, `BlockRule`, `EntryLine`, mark glyph anchor.                                                                    |
| `keymap` | `keymap-BgHW_K4A.js`                                                   | The keymap as data: contexts, modes, commands, bindings, prefixes. The hint overlay renders from it; the dispatcher in `routes` is hand-written and diverges in places (§20, §21). |
| `glyphs` | `glyphs-CT9FXvOk.js`                                                   | The mark glyph set in use (set "P2", see `marks-CLOMGRLu.js:415`).                                                                                                                 |
| `index`  | `index-CUSOIkli.js`                                                    | React, zod, router, app shell header and the theme hook (19057–19129).                                                                                                             |
| CSS      | `index-DejZAxPj.css`, `entry-line-l8lUcyNl.css`, `routes-B_5Rdyda.css` | Tokens, block row, ruler, entry line, day layout, header, overlays. `marks-B-DPbgZe.css` and `rich-text-*.css` style only reference pages.                                         |

Minified names in `routes` that point at `entry` exports (import table `routes:18–72`):

| routes alias                    | entry fn (line)                                                 | Meaning                                      |
| ------------------------------- | --------------------------------------------------------------- | -------------------------------------------- |
| `xe`                            | `s` (63)                                                        | `RES = [60, 30, 15, 5]`                      |
| `Se`                            | `D` blocksOf (246)                                              | blocks of a date                             |
| `A`                             | `O` blockAt (256)                                               | block at index, falls back to block 0        |
| `Te`                            | `A` blockIndexOf (271)                                          | index of the block holding minute t          |
| `j`                             | `k` linesIn (268)                                               | sorted lines of one block                    |
| `_`                             | `j` setBlockText (279)                                          | replace a block's lines from editor text     |
| `S` / `be`                      | `P` split (316) / `F` join (332)                                | change cuts                                  |
| `ce`                            | `N` setRes (312)                                                | step resolution                              |
| `x`                             | `T` ownCuts (230)                                               | the day's cuts if valid at the current res   |
| `ge` / `T`                      | `I` bandsOf (339) / `J` timeBlocks (433)                        | all bands / non-calendar bands               |
| `Ee`                            | `Y` timeBlockAt (436)                                           | first time block overlapping a block         |
| `oe` / `ve`                     | `K` eventsIn (423) / `q` clashes (428)                          | calendar events                              |
| `y`                             | `ue` isFree (441)                                               | no time block overlaps [start,end)           |
| `C`                             | `de` setSpan (444)                                              | move/resize a time block, pushing neighbours |
| `Ae` / `k` / `D`                | `R` addBand / `z` updateBand / `B` removeBand                   | band CRUD                                    |
| `re`                            | `_e` moveLines (492)                                            | scheduling move, with migration              |
| `ee` / `w`                      | `W` markOf (401) / `G` partsOf (414)                            | parse a line's mark                          |
| `je` / `Pe` / `de`              | `me` cycleState / `he` cycleType / `ge` toggleDropped (474–491) | entry cycles                                 |
| `fe` / `ue`                     | `ve` continueMark (506) / `xe` typedPrefix (522)                | editor helpers                               |
| `ie`                            | `Ce` upgradeDay (542)                                           | v1 → v2 day upgrade                          |
| `v` / `h`                       | `we` daysOf (553) / `Te` withDays (571)                         | DB split and merge                           |
| `Fe` / `Me`                     | `re` seed (171) / `S` empty (167)                               | sample data / empty journal                  |
| `_e` / `ae` / `le`              | `f` clock / `p` resLabel / `m` spanLabel (70–80)                | formatting                                   |
| `se` / `me` / `Ne` / `ne` / `O` | shiftDate / dateKey / dateParts / isoWeek / daysAround          | dates                                        |
| `tp`                            | (routes:21702)                                                  | the vim API object (`Vim`)                   |

## 1. Data model

### 1.1 Records

- **Line** `{ id, date, t, text, seq }` (`routes:22016`). `id` is `"l" + n`. `date` is `YYYY-MM-DD`
  (local time). `t` is minutes since local midnight (0–1439) or `null` for anytime. `text` is the
  raw line including its mark prefix (§9). `seq` orders lines with the same `t`.
- **Band** `{ id, date, start, end, title, cal, calendar?, place? }` (`routes:22017`). `id` is
  `"b" + n`. `start`/`end` are minutes, `end` exclusive, `end ≤ 1440`.
    - `cal: false` is a **time block**: user-created, editable (§7).
    - `cal: true` is a **calendar event**: read-only; only seed data creates them. `calendar` names
      the calendar (`Personal`, `Work`), `place` is free text.

### 1.2 Journal (in memory and in localStorage), schema `gp` (`routes:22035`)

```
{ v: 2,
  lines: Line[], bands: Band[],
  layout: Record<date, { res: number, cuts: number[] | null }>,
  res: number,          // current resolution in minutes, default 60
  nextId: number,       // shared counter for "l…" and "b…" ids
  seq: number }         // global line sequence counter
```

`empty()` is `{ v:2, lines:[], bands:[], layout:{}, res:60, nextId:1, seq:1 }` (`entry:167`).

### 1.3 Day document (database), schema `hp` (`routes:22027`)

`{ lines: Line[] = [], bands: Band[] = [], layout: {res, cuts} | null = null, v?: number }`, one
document per date, document id = the date.

- `daysOf(journal)` (`entry:553`) splits the journal into day docs for every date that has a line, a
  band, or a layout entry.
- `withDays(journal, docs)` (`entry:571`) replaces all lines and bands of the given dates with the
  docs' ones, sets or deletes `layout[date]`, and raises `nextId` to `max(nextId, 1 + max numeric id
  suffix)` and `seq` to `max(seq, 1 + max line seq)`.

### 1.4 Id and seq allocation

- New line: `id = "l" + nextId++`, `seq = seq++` (`entry:174`, `entry:295`, `entry:500`).
- New band: `id = "b" + nextId++` (`entry:349`). Lines and bands share `nextId`.
- `setBlockText` reassigns `seq` to every line of the block, in editor order, from the global
  counter (`entry:295`). `moveLines` gives each moved line a fresh `seq` (`entry:502`).

### 1.5 Blocks: how lines map to blocks

- `cutsOf(journal, date)` (`entry:239`): the day's cuts if `ownCuts` returns some and they start at
  ≤ 0; otherwise the grid `[0, res, 2·res, …, 1440]`. If own cuts start above 0 (never produced by
  the app), the grid points below the first cut are prepended.
- `ownCuts(journal, date)` (`entry:230`): `layout[date].cuts` only when `layout[date].res ===
  journal.res`; otherwise `null`. A day split at 30-minute resolution shows the plain grid at 60,
  and its cuts come back when the resolution returns to 30.
- `blocksOf(journal, date)` (`entry:246`): index 0 is the **anytime block** `{key:"day", start:null,
  end:null}`; index i ≥ 1 is `{key:"t"+start, start, end}` for each consecutive pair of cuts.
- Membership (`entry:259`): the anytime block holds lines with `t === null`; a timed block holds
  lines with `start ≤ t < end`.
- Order (`entry:265`): `(t ?? -1)` ascending, then `seq` ascending.
- `blockIndexOf(journal, date, t)` (`entry:271`): `t === null` → 0; the block containing t; else 1
  if t is before block 1, else the last block.
- `blockAt(blocks, k)` (`entry:256`) falls back to block 0.

### 1.6 `setBlockText(journal, date, block, texts)` (`entry:279`)

The editor writes back through this on every document change (`routes:23559`).

1. Drop trailing, then leading, whitespace-only entries of `texts`. Blank lines in the middle stay
   as lines with `text: ""`.
2. Walk the remaining texts in order with a running minute `l`, starting at `block.start` (null for
   anytime). For each text, take the first not-yet-used old line of the block with **identical
   text**: reuse its `id` and its `t`. Otherwise allocate a new id and use `t = l`.
3. Clamp: if the reused `t < l`, set it to `l`. Then `l = t`. Minutes never decrease down the
   block.
4. Assign fresh `seq` in order. Remove the block's old lines; append the new ones.

Consequence: editing a line's text gives it a new id and moves its minute to the previous line's
minute (or the block start). Only unchanged lines keep their exact minute. See §23.

### 1.7 Layout record and the LOCAL tag

`layout[date] = { res, cuts }` is written by split and join only (`entry:309`), with `res` = the
current resolution and `cuts` = the full cut list including 0 and 1440. One layout per day: a split
at another resolution overwrites it. The header shows `LOCAL` while `ownCuts` is non-null
(`routes:25020`).

### 1.8 UI state, `Cm` (`routes:23403`)

```
{ journal,                 // §1.2
  undo: Journal[], redo: Journal[],      // app-level history, max 100 (§12)
  k: number,               // cursor block index (0 = anytime)
  mode: "block" | "range" | "text" | "place" | "picker",
  anchor: number,          // other end of a block range (range, place)
  col: "text" | "plan",    // timeline column focus
  pending: "" | "g" | "d" | "y" | "z" | "S",   // first key of a sequence
  carry: { ids: string[], date, k, isVisual: bool } | null,  // lines being scheduled
  pick: date,              // day-picker cursor
  msg: string,             // status message
  prompt: { label, value, action } | null,
  confirm: { question, key, action } | null,
  hints: { isOpen: bool, isOuter: bool },
  lastTimed: number,       // last timeline block, for the anytime toggle
  timelineMode: "block" | "text",  // mode to return to on the timeline
  wantCol: number,         // column kept across block edges in normal mode
  editor: { at, col, seq, isDirty } }   // how to open the editor; seq remounts it
```

Initial: `k = blockIndexOf(journal, date, nowMinutes)`, `mode: "block"`, `col: "text"`,
`lastTimed: 0`, `editor.at: "first"`. The vim sub-mode (normal/insert/visual) lives in CodeMirror
and is mirrored into React state for the status bar (`routes:24930`).

The shown date is the URL search param `?date=YYYY-MM-DD` (validated by regex, `index:24478`),
falling back to today. Date changes navigate to `/?date=…` (`routes:24570`).

### 1.9 Seed data (`entry:171`), used by RESET and by first run without storage

All on today's date, in this order (ids `l1…`, `b…` follow insertion order):

| t / band           | Text or band                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| anytime            | `[ ] Dotnotes: pick a main view`                                                                                    |
| anytime            | `[ ] clean up the agents repo`                                                                                      |
| anytime            | `[/] Dotnotes: timeline prototype`                                                                                  |
| anytime            | `[x] cancel Ivy`                                                                                                    |
| anytime            | `[>] lager #25 Open with`                                                                                           |
| event 570–615      | `Call with the landlord`, calendar `Personal`, place `Phone`                                                        |
| event 600–630      | `Team sync`, calendar `Work`, no place                                                                              |
| 570                | `[ ] ask about the service charge statement for 2025`                                                               |
| time block 630–720 | `Timeline prototype`                                                                                                |
| 652                | `- Hobonichi Planner: A6, 4 mm grid, only a 12:00 mark on the page`                                                 |
| 680                | `blocks are the unit, not lines`                                                                                    |
| 837                | `I write too little myself, and that is the problem. It does not stay in my head when I am not the one writing it.` |
| time block 840–900 | `Notes: think it through`                                                                                           |
| time block 900–960 | `Admin`                                                                                                             |
| event 900–945      | `Bike service pick-up`, calendar `Personal`, place `Radhaus, Hauptstraße 12`                                        |
| 980                | `! mobile is its own medium, not a smaller desktop`                                                                 |

Calendar hues: `CALENDARS = { Personal: 50, Work: 250 }`, any other calendar 160 (`entry:170`,
`routes:24892`).

## 2. Persistence

### 2.1 Storage modes (`routes:23244`)

The prototype checks `window.claude` (the artifact host). The port has one local store; treat
"sample" mode as the reference behaviour and the DB mode as the model for a future sync.

- **sample** (no host): load `localStorage["dotnotes-blocks-v2"]`, validate against `gp`; invalid
  or missing → `seed(today)` (`routes:22063`). Save the whole journal there **300 ms** after the last
  journal change (debounced, `routes:23293`). The header shows RESET.
- **DB** (host present): start from `empty()`; read collection `days` once, then subscribe.
    - Every doc goes through `hp` validation and `upgradeDay`; a doc that fails → message `a saved
      day could not be read: <id>` (`routes:22098`). Docs are compared by key-sorted JSON to skip
      echoes (`routes:22075`).
    - First load: merge via `withDays`, set `k` to the block holding now on the shown date, clear
      `msg`, reveal (`routes:24450`).
    - Later snapshots merge **only while `mode === "block"`**; in any other mode they are dropped
      (`routes:24447`).
    - Save (debounced 300 ms): split by `daysOf`; write each changed day; a day known before but now
      absent is written as an empty doc. Writes per doc are serialized (`routes:22113`).
    - Status: `· NOT SAVED` is appended to the location text while loading or unsaved
      (`routes:24991`). Messages: after 10 s without a connection `can't reach your journal yet;
      nothing is saved`; subscription error `journal: <code>; changes may not be saved`; failed
      connect `journal: <code>; nothing is saved` (`routes:23256–23282`).
    - Host without a database → sample mode: loads `dotnotes-blocks-v2` (or the seed), keeps the
      current resolution (`routes:24455`).

### 2.2 Other keys

| localStorage key     | Value                          | Where                                                                                                                                                    |
| -------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dotnotes-blocks-v2` | journal JSON (§1.2)            | `routes:22044`                                                                                                                                           |
| `nichi-zoom`         | resolution, one of `RES`       | `routes:22045`; written on every change of `journal.res` (`routes:24644`); at load it **overrides** the saved `journal.res` (`routes:24427`), default 60 |
| `dotnotes-scheme`    | `"light"` / `"dark"` or absent | `index:19102`, §18                                                                                                                                       |
| `nichi-tweaks`       | size sliders                   | out of scope                                                                                                                                             |

### 2.3 Import: v1 → v2 upgrade (`entry:542`)

A day doc with `v !== 2` has its line prefixes rewritten once, first match wins:

| v1 prefix | v2 mark       |
| --------- | ------------- |
| `-- `     | `- ` (note)   |
| `- `      | `[ ] ` (task) |
| `/ `      | `[/] `        |
| `x `      | `[x] `        |
| `> `      | `[>] `        |
| `< `      | `[<] `        |
| `~ `      | `[-] `        |
| `! `      | `! ` (idea)   |

Only the start of the text is checked (no indent handling).

## 3. Resolutions

- `RES = [60, 30, 15, 5]` minutes; home is 30 (`entry:63`, `entry:12`). Labels via `resLabel`:
  `1H`, `30M`, `15M`, `5M` (`entry:73`: `≥ 60 → n/60 + "H"`, else `n + "M"`).
- `+` finer, `-` coarser, `=` home (30), or a click on the header buttons (any value).
    - Limits: finer at 5 → `5 minutes is the finest`; coarser at 60 → `an hour is the widest`
      (`routes:23582`).
    - `=` at 30, or a header click on the current value: no-op, no undo entry (`routes:23588`).
- Resolution lives in the journal, so a change is an **undo step** (`routes:23594`, `jm`). It also
  persists to `nichi-zoom`.
- Cursor keeping on change (`Km`, `routes:23594`): the anchor is the cursor line's `{t, id}` in
  text mode (§6.3 `Hm`), else the block's start. New `k = blockIndexOf(anchor.t)`. In text mode the
  editor reopens on the new block, on the line with the same id (index 0 if not found), column
  `wantCol`, without scrolling. In place mode the mode stays place; otherwise block. A FLIP
  animation runs (§17).
- Resolution is global (all days), cuts are per day (§1.5).

## 4. Blocks: split, join, cuts

- **Split** `s` (block mode, timeline) (`entry:316`): block length L; step = the first value of
  `RES` (in order 60, 30, 15, 5) with `step < L` and `L % step === 0`. New cuts at `start+step,
  start+2·step, … < end`; cuts outside the block are kept. Examples: 60 → 2×30; 30 → 2×15; 15 →
  3×5; 90 → 3×30; 120 → 2×60; 45 → 3×15. 5-minute block → `5 minutes is the finest`. Anytime →
  `the day block has no time`. Undoable; FLIP motion anchored at the block start; cursor stays on
  the block index (now the first part).
- **Join** `J` (text column) (`entry:332`): removes the cut at the cursor block's end, merging it
  with the next block. Last block or anytime → `nothing to join`. In the time block column `J` moves
  the time block instead (§7).
- Both write `layout[date] = { res: current, cuts }` and set LOCAL.
- Lines never move on split/join: membership is recomputed from `t`.

## 5. Day view layout and rendering

### 5.1 Page structure (`routes:22804`, CSS `_xj144`)

Top to bottom: app header (40 px, §18), then the day page, `height: 100dvh − 40px`, font
`16px/28px` text font, ligatures off:

1. **Day header** (§15).
2. **Anytime pane** `section#anytime`: one block row (k = 0) plus a sticky foot that hosts the
   anytime editor's vim command line (`routes:22829`, `routes:24935`).
3. **Timeline** `main#scroll` (focusable, `tabIndex 0`, no outline): the stack of timed block
   rows, the time block layer, the range tag, then a 45vh hatched tail.
4. **Prompt / confirm bar** (§7.6), only while open.
5. **Day picker overlay** (§6.7), only in picker mode.
6. **Dock**: zero-height strip that anchors the key hints panel to its bottom-right (§13).
7. **Status bar** (§14).

Two layouts, switched at **1280 px** window width (`routes:22803`):

- **Narrow (< 1280)**: everything stacked. Anytime and timeline share the leftover height by flex
  **35 : 65**. Anytime has a 1 px print top border; timeline a 3 px double print top border.
- **Wide (≥ 1280)**: grid areas `header header / timeline anytime / prompt prompt / dock dock /
  status status`, columns `1fr 1fr`. Timeline left, anytime right with a 3 px double print top
  border and a 1 px print left border. The anytime row is **bare**: only the sig and body columns,
  no ruler and no plan cell (`routes:24910`, CSS `._bare`).

The anytime pane scrolls on its own (`overflow-y: auto`); its single row grows to fill the pane.
The anytime foot is sticky at the bottom, `margin-top: −29px`, left margin `ruler + plan + sig +
4px` (narrow) or `sig + 4px` (wide), dashed hair top border when not empty.

### 5.2 Block row (`entry:697`, CSS `_56wdf`)

Grid columns: **ruler 92 px · plan 132 px · sig 28 px · body 1fr**. Cells:

- **ruler**: `BlockRule` (§5.4); 1 px print right border.
- **plan**: empty cell, `data-cell="plan"`, 1 px `rule` right border; the time block layer draws
  over it (§7.1).
- **sig**: empty cell, 1 px `hair` right border; mark glyphs and heading labels sit here (§11).
- **body**: event heads (§5.5), then the text (entry lines or the editor). The text area gets 8 px
  bottom padding when it has ≥ 2 lines.

Top border by the block's start (`entry:712`):

| Start                                         | Border top                  |
| --------------------------------------------- | --------------------------- |
| anytime                                       | none                        |
| `t > 0 && t % 360 == 0` (06:00, 12:00, 18:00) | 3 px double print ("guide") |
| `t % 60 == 0` (other hours, incl. 00:00)      | 1 px solid print 75 %       |
| otherwise                                     | 1 px dashed print 30 %      |
| first row of a container                      | none                        |

Default (overridden by the table) is 1 px `hair`.

### 5.3 Row heights

Rows are **uniform flex rows, not proportional to duration** (CSS `._stack`, `._anytimeBody`).

- Minimum: 28 px for a timed row (ruler min-height), 56 px for the anytime row.
- Content height: event heads (24 px each, 2 px top padding) + lines at 28 px (headings taller,
  §10.6) + 8 px if ≥ 2 lines. Wrapped lines add 28 px per visual line.
- The timeline stack has `min-height: 100% + 45vh` and every row `flex: 1 0 auto`, so free space is
  shared equally among all rows. After the last row comes a **45vh tail**: hatched with 1 px `hair`
  lines at −45°, every 9 px, with the ruler, plan and sig column lines continued.
- At 60 min there are 24 timed rows; at 5 min, 288.

### 5.4 Ruler cell `BlockRule` (`entry:773`, CSS `_1v1ci`)

- Label font: label font, tabular numbers, print colour; absolute `top: 4px; right: 20px`,
  15 px / weight 500 / line-height 20 px.
- Anytime row: label `ANYTIME`, 10 px, letter-spacing 0.06em, `right: 8px`.
- Timed row on the hour: the hour number without padding (`9`, `14`, `0`), 15 px.
- Timed row off the hour: the minutes, two digits (`30`, `05`), 12 px, weight 400, `print-60`.
- **Clock label** (`HH:MM`, 11 px, weight 500, letter-spacing 0.02em) replaces the label on the
  first and last row of a shown range (§6.2, §6.8): first row shows the range start, last row the
  range end (`routes:24864`).
- **Cursor chip**: the cursor row's label (block or text cursor) and every clock label get ink
  background, paper text, padding `0 5px` (`0 3px` for clocks), `right: 15px`.
- **Ticks** (`entry:366`): for a block of length L, step 60 if L ≥ 120, 15 if L ≥ 30, else 5.
  A tick at every multiple of the step strictly inside the block, at `(m − start)/L` of the row
  height; 1 px print line at the right edge, 5 px wide, 10 px on full hours. Hour ticks carry the
  hour number (11 px/18 px, `print-60`, `top: −10px`, `right: 20px`).
- **Now indicator** (`entry:808`): only when the shown date is today, in the row whose
  `[start, end)` holds now. At `top = (now − start)/L` of the row: a 2 px print line, 10 px wide,
  at the ruler's right edge, and a chip `HH:MM` (print background, paper text, label font 10 px/
  14 px weight 500, letter-spacing 0.02em, padding `0 3px`, `left: 3px`, vertically centred) with a
  4 px print triangle pointing right. "Now" refreshes every **60 s** (`routes:23309`).

### 5.5 Body content (`routes:24858`)

- **Calendar events** overlapping the block (`eventsIn`, `entry:423`):
    - Fill: 1 overlapping event → `calendar` fill, ≥ 2 → `clash` fill, using the first event's
      calendar hue (§19.3).
    - Heads: an `EventHead` for each overlapping event that **starts inside this block** (start ≥
      block start), above the lines. Content: event glyph (§11) in the sig column, title (label font
      13 px, weight 500, ink, ellipsis), `HH:MM–HH:MM · place` (12 px, tabular), a clash badge
      `clashes with A, B` when other events overlap this one (`entry:428`), and the calendar name
      right-aligned (12 px). Colour `tone` by hue (§19.3). Events are read-only.
- **Lines**: one `EntryLine` per line (§11), or the editor when this block is in text mode.
- **Empty block**: anytime shows the hint `nothing for anytime yet` (`print-60`); a timed block
  shows one empty 28 px line.
- **Carry preview** (place mode, §8.3): the carried lines render muted (`muted` colour) in the
  first row of the placement range, after the block's own lines. The originals stay visible where
  they are until put down.

### 5.6 Row states (CSS `._cursor`, `._planColumn`, …)

| State                                  | Look                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------- |
| block cursor (block mode, text column) | body outline 2 px ink, offset −2 px                                       |
| block cursor in the time block column  | plan cell gets an inset (4 px) 2 px ink frame, radius 3; body outline off |
| text cursor (block open in the editor) | body inset 3 px ink bar on the left                                       |
| selected (inside a shown range)        | body tint ink 10 %; the cursor row's outline turns dashed                 |
| placing (place mode, first range row)  | body outline 2 px dashed ink, offset −2 px                                |
| dimmed (text mode, every other row)    | opacity 0.38, 120 ms ease-out transition                                  |

### 5.7 Positions of time-of-day inside rows

Time block cards, the range tag and pointer snapping map minutes to y (`routes:24656`):
`y(m) = row.top + row.borderTop + clamp01((m − start)/L) × bodyHeight` for the row holding m
(row 1 if m is before it, the last row if after). A span `[s, e)` gets `top = y(s)`, `height =
max(8, y(e) − top − 1)`, and for `e ≥ 1440`, `y(1439) + 1` stands in for `y(e)`. Recompute on
every render and on stack resize.

### 5.8 Range tag (`routes:23012`, CSS `_1g5d1`)

Shown while a range is shown (§6.2, §6.8): spans `y(range start)` to `y(range end)`.

- Text column: an ink tag (paper text, label font 13 px/17 px weight 500, padding `4px 9px`) at
  the right of the body, vertically centred, with `HH:MM–HH:MM` and below it the length
  (`spanLabel`: `1H 30M`, `45M`; 11 px, 0.8 opacity). When the span is under 42 px tall, both sit
  in one row (padding `1px 8px`, gap 8).
- Time block column (`col === "plan"`): a dashed 1.5 px ink frame inside the plan column (inset
  4 px, radius 3, background ink 6 % over paper), tag text in ink on no background; under 42 px the
  length is hidden.

### 5.9 Scrolling (`routes:24334–24381`, `routes:24619`)

Margin `n = min(120, viewportHeight / 4)`.

- **Reveal** (after almost every keyboard action outside text mode; skipped for k = 0): if the row
  top is above `scrollTop + n − 1`, set `scrollTop = top − n`; if the row bottom is below
  `scrollTop + height − n + 1`, set `scrollTop = bottom − height + n`, or `top − n` when the row is
  taller than `height − 2n`. Instant.
- **`z t` / `z z` / `z b`**: animated scroll so the row's top is at `n`, its centre at the middle,
  or its bottom at `height − n`. 160 ms, ease-out cubic `1 − (1−p)³`; instant under reduced motion
  or for < 2 px.
- **Editor**: on open, CodeMirror scrolls the caret into view with a 120 px margin
  (`routes:22528`).
- **Half page** `Ctrl-d`/`Ctrl-u` (`routes:24506`): target row = the furthest row whose top lies
  within half a viewport of the cursor row's top in that direction (at least one row); the
  timeline also scrolls by half a viewport.
- "Top visible row" (used by the anytime toggle): the first timed row whose bottom is below
  `scrollTop + 4`.
- On mount: reveal the cursor row and focus the timeline (`routes:24650`).

## 6. Keys, modes and focus

The keymap data (`keymap`) lists the bindings and drives the hint overlay; this section is what the
dispatcher in `routes` actually does. §20 lists keys that work but are missing from the data.

### 6.1 Key pipeline (`routes:24581`, window keydown, capture phase)

1. **Confirm open**: ignore pure modifier keys; any other key goes to the confirm handler with the
   raw `event.key` (§7.5), and is consumed.
2. **Prompt open**: do nothing; the prompt input handles its own keys (§7.6).
3. **Entry keys** (text mode, editor present, vim mode not visual; Ctrl without Meta/Alt):
   `Ctrl+K` cycle state, `Ctrl+Shift+K` drop/restore, `Ctrl+L` cycle type (§9.3). Consumed.
4. Meta or Alt held → ignore (browser/OS shortcuts).
5. `Ctrl+?` or `Ctrl+/` → cycle key hints (§13), in every mode. Consumed.
6. Normalise (`routes:24405`): Ctrl + one character → `C-<lowercase>`; `ArrowDown` → `j`;
   `ArrowUp` → `k`; everything else is `event.key` (so `Shift+Tab` is `Tab`). ArrowLeft/Right are
   not mapped.
7. Target filter: in text mode handle only events from inside the editor content; in other modes
   skip events whose target is a button, input or link.
8. Dispatch by mode (`routes:24210`): `block`, `range` (block-visual), `place`, `picker`, `text`.
   If the handler returns "not handled", the event continues (to vim/CodeMirror in text mode).
9. **Anytime rule** (`routes:23508`): if the result is `mode: "block"` at `k = 0`, open the editor
   on the anytime block instead (first line, column 0). Anytime never shows block mode.
10. Apply: new state, optional date change (navigate), effects `reveal`, `focus-timeline`,
    `scroll`, `motion`. An extra reveal is added when neither the old nor the new mode is text, the
    action is a key (not pointer), and there is no scroll or motion effect (`routes:24557`).

### 6.2 Block mode (`routes:23859`)

Every key first clears `msg` and `pending`.

**Pending sequences** (second key):

| First | Second → action                                                          |
| ----- | ------------------------------------------------------------------------ |
| `g`   | `g` → first block of the pane · `t` → now (§15.3) · other → nothing      |
| `d`   | `d` → cut the block's lines · other → nothing                            |
| `y`   | `y` → yank the block's lines · other → nothing                           |
| `z`   | `t`/`z`/`b` → scroll row to top/centre/bottom (§5.9) · other → nothing   |
| `S`   | `t`/`d`/`m`/`a` → schedule all lines of the block (§8) · other → nothing |

**Column guards** (checked before the table below): in the time block column, `i I a A O p P y S`
answer `line keys work in the text column: l`; in the text column, `> < ( ) r K` answer `time block
keys work in the time block column: h`.

| Key                 | Action                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `j` `↓` / `k` `↑`   | next / previous block. Bounds: timeline `1…last`; past them `end of the day` / `top of the day`.                                                            |
| `}` / `{`           | next / previous **filled** block: has lines, or a band (time block or event) starting inside it (`routes:23524`). None → last / first block.                |
| `G` / `g g`         | last / first block of the pane                                                                                                                              |
| `Ctrl-d` / `Ctrl-u` | half page down / up (§5.9)                                                                                                                                  |
| `Tab` (`Shift+Tab`) | anytime ⇄ timeline (§6.6)                                                                                                                                   |
| `h` / `l`           | time block column / text column                                                                                                                             |
| `Enter`             | open the editor (normal mode) at line 1, column 0; column → text                                                                                            |
| `i` `I`             | open the editor, insert at the start of the first line (vim `I`)                                                                                            |
| `a` `A`             | open the editor, insert at the end of the last line (vim `A`)                                                                                               |
| `o`                 | text column: open the editor with a new line below the last (vim `o`; `i` if the block is empty). Time block column: new time block over this block (§7.2). |
| `O`                 | open the editor with a new line above the first (vim `O`; `i` if empty)                                                                                     |
| `d`                 | time block column: ask to remove the time block (§7.5). Text column: pending `d`.                                                                           |
| `p` / `P`           | paste the register's lines after / before the block's lines (§9.5)                                                                                          |
| `s`                 | split (§4)                                                                                                                                                  |
| `J`                 | text column: join with next (§4). Time block column: move the time block down (§7.3).                                                                       |
| `K`                 | move the time block up                                                                                                                                      |
| `>` `<` `(` `)`     | time block: end later / end earlier / start earlier / start later (§7.4)                                                                                    |
| `r`                 | rename the time block (§7.6)                                                                                                                                |
| `V` `v`             | block-visual, anchored here (§6.9)                                                                                                                          |
| `+` `-` `=`         | finer / coarser / 30 min (§3)                                                                                                                               |
| `H` / `L`           | previous / next day (§15.2)                                                                                                                                 |
| `t`                 | to now (§15.3)                                                                                                                                              |
| `u` / `Ctrl-r`      | undo / redo (§12)                                                                                                                                           |
| `?`                 | cycle key hints (§13)                                                                                                                                       |
| `Esc`               | clear message, close hints                                                                                                                                  |

Moving with `j`/`k` keeps the column. Anything else is not handled.

### 6.3 Text mode: vim normal inside a block (`routes:24141`)

The app intercepts a key only when the editor exists, vim is in normal mode, and vim is idle (no
operator, motion, count, register or buffered keys, `routes:22546`). Otherwise vim gets it.

| Key                      | Action                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S` then `t`/`d`/`m`/`a` | schedule the **cursor line** (§8). `S Esc` cancels. A row without a line (empty block, blank edge rows) → `nothing to schedule here`. vim's own `S` is unreachable.                         |
| `u` / `Ctrl-r`           | vim's undo/redo while CodeMirror history has a step; when it is empty, app-level undo/redo (§12.2).                                                                                         |
| `j` `↓`                  | not on the last row → vim. On the last row: next block, first line, **same column** (`wantCol`). Anytime → `anytime is one block; Tab goes to the timeline`; last block → `end of the day`. |
| `k` `↑`                  | not on row 0 → vim. On row 0: previous block, **last** line, same column. Anytime → same message; block 1 → `top of the day`.                                                               |
| `Ctrl-d` / `Ctrl-u`      | timeline: open the half-page target block at line 1, column 0. Anytime: vim's own.                                                                                                          |
| `Esc`                    | to block mode on this block (reveal, focus timeline). Anytime: stays in normal mode, clears pending and message.                                                                            |
| `Tab`                    | anytime ⇄ timeline                                                                                                                                                                          |
| `+` `-` `=`, `H` `L`     | as in block mode; the editor reopens on the same line (§3) or on the same-time block of the new day at line 1 (§15.2)                                                                       |

Rows are logical lines (vim `j`/`k` with line wrapping), counted from 0.

Ex commands (`routes:22435`): `:wq` and `:x` act like `Esc` (deferred one tick); `:w` does
nothing; `:W` and `:wa` map to `:w`. The command line renders under the block (timeline) or in the
anytime foot (anytime), in text font 16 px/28 px, messages `muted`, ellipsised.

"Cursor line" (`Hm`, `routes:23572`): editor row minus the count of leading blank editor rows,
indexed into the block's sorted lines; gives `{t, id}`, else `{t: block.start, id: null}`. Outside
text mode it is `{t: block.start, id: null}`.

### 6.4 Insert and visual (vim)

- Plain vim insert and visual inside CodeMirror; the editor features of §10 apply.
- `Esc` goes back to vim normal (status NORMAL); a second `Esc` leaves the block.
- In insert, `↑`/`↓` are CodeMirror cursor moves (the app only intercepts in normal mode).
- `Ctrl+K`, `Ctrl+Shift+K`, `Ctrl+L` work in normal and insert, not in visual. `Ctrl+?` works in
  all three.

### 6.5 Opening the editor (`routes:23537`, `routes:22439`)

- Each open remounts a fresh editor (keyed by date and an open counter), clears `msg`, sets `mode:
  "text"`, and records `lastTimed` when leaving the timeline for anytime.
- Document: the block's sorted line texts joined with `\n`; an empty block gives one empty line.
- Placement by `at`: `first` → row 0; `last` → last row; `insert-start` → row 0 + vim `I`;
  `insert-end` → last row at its end + vim `A`; `open-below` → last row + vim `o` (`i` if the doc
  is empty); `open-above` → row 0 + vim `O` (`i` if empty); `{line, col}` → that row (clamped).
- Column: the requested column, clamped to `length − 1` (vim normal cannot sit past the last
  character), except `insert-end`.
- Then focus, and scroll the caret into view with 120 px margin unless the caller says not to.
- The editor is **uncontrolled** after mount: it writes every change to the journal (§1.6) and
  never reloads from it until the next open.

### 6.6 Focus model

- **Panes**: anytime (`k = 0`, always text mode) and timeline (`k ≥ 1`).
- **Columns** (timeline): `col: "text"` (default) or `"plan"` (time block column). Block mode
  draws the cursor in the chosen column (§5.6), highlights time block cards over the cursor block
  (§7.1), and appends ` · TIME BLOCK COLUMN` (plus ` · <title> HH:MM–HH:MM` when a time block is
  there) to the status location. In text mode the column has no visual effect; it persists across
  editor sessions.
- **Toggle** `Tab` (`routes:23490`):
    - Timeline → anytime: store `lastTimed = k` and `timelineMode = text|block` (was the editor
      open?), open the anytime editor at row 0, column 0, column → text.
    - Anytime → timeline: target = `lastTimed` if it is a valid block index and its row is visible,
      else the top visible row (§5.9). `timelineMode = text` → open that block's editor at row 0,
      column 0; else block mode there and focus the timeline. Rows and columns inside blocks are not
      remembered.
- `j`/`k` never cross between panes.
- DOM focus: the timeline element in non-text modes (after `focus-timeline`), CodeMirror in text
  mode. Header buttons do not take focus on mouse down.

### 6.7 Day picker (`routes:24129`, overlay `routes:22871`)

Entered only from `S d` (§8.2), with the pick on **real today + 1**.

| Key               | Action                                                    |
| ----------------- | --------------------------------------------------------- |
| `h` / `l`         | pick − 1 / + 1 day                                        |
| `k` `↑` / `j` `↓` | pick − 7 / + 7 days                                       |
| `Enter`           | move the carried lines to the picked day's anytime (§8.2) |
| `Esc`             | cancel: back to the carry's date and block, block mode    |
| `?`               | cycle key hints                                           |

Overlay: absolute, `top: 120px`, horizontally centred, z 30, 1 px print border, paper, shadow
`0 6px 24px` ink 14 %, padding `10px 14px 12px`. Title `MON YYYY` of the pick (e.g. `DEC 2026`;
label font 12 px/18 px weight 500, letter-spacing 0.1em, print). Grid of 7 columns × 34 px, gap
2 px: headers `MO TU WE TH FR SA SU` (label font 10 px/18 px, weight 500, letter-spacing 0.08em,
muted), then 42 days starting on the Monday on or before the 1st of the pick's month (14 px, 28 px
line, tabular). Outside the month: opacity 0.6, muted. Today: print, bold. Pick: ink background,
paper text. Status mode `PICK DAY`, location `WED 9 DEC` (weekday, day, month of the pick). Not
clickable.

### 6.8 Place mode (`routes:24048`)

Entered only from `S t` (§8.3). State: `carry` (the lines), a block range `[min(anchor,k),
max(anchor,k)]`, and `carry.isVisual`.

| Key                 | Action                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `j` `↓` / `k` `↑`   | not visual: move the whole range one block, clamped so it stays in `1…last`. Visual: move only the cursor end `k`, clamped to `1…last`. |
| `Ctrl-d` / `Ctrl-u` | same, by the half-page delta                                                                                                            |
| `>`                 | longer: the lower end moves down one block (`k+1` if `k ≥ anchor`, else `anchor+1`)                                                     |
| `<`                 | shorter: no-op on a single block; else the lower end moves up one block                                                                 |
| `v` `V`             | toggle visual                                                                                                                           |
| `+` / `-`           | finer / coarser resolution, keeping the range's minutes: new ends = blocks holding `start` and `end − 1`, orientation kept. Undoable.   |
| `Enter`             | put down (§8.3)                                                                                                                         |
| `Esc`               | cancel: back to the carry's date and block, block mode, reveal                                                                          |
| `?`                 | cycle key hints                                                                                                                         |

A range is **shown** (selection tint, range tag, clock labels on the end rows) when `anchor ≠ k` or
visual is on. The first row of the range gets the dashed placing outline and the carry preview
(§5.5). Status: `PLACE` or `V-PLACE`.

### 6.9 Block-visual (`routes:24021`)

Entered with `V`/`v` in block mode on a timed block (anytime → `the day block has no time`), or
by dragging in the plan column (§16). `anchor = k`.

| Key                 | Action                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `j` `↓` / `k` `↑`   | move the cursor end, clamped to `1…last`; anchor fixed                                                              |
| `G`                 | cursor end to the last block                                                                                        |
| `Ctrl-d` / `Ctrl-u` | half page (minimum block 1)                                                                                         |
| `Enter` / `b`       | block mode with `k` = the range's first block, then the new-time-block prompt over `[first.start, last.end)` (§7.2) |
| `Esc` / `V` / `v`   | cancel: block mode, `k` stays at the cursor end                                                                     |
| `?`                 | cycle key hints                                                                                                     |

Status `V-BLOCK`, location `HH:MM–HH:MM (1H 30M)`. The range draws in the current column (§5.8).

## 7. Time blocks (bands with `cal: false`)

### 7.1 Layer and cards (`routes:23070`, CSS `_79cwd`)

An absolute layer over the plan column (`left: 92px`, `width: 132px`), above rows. One card per
time block of the shown date, positioned by §5.7 (`top`, slot height).

- Card: vertical inset `min(4px, slot/5)` top and bottom; `left: 4px`, `right: 5px`; 1.5 px print
  border, radius 3; background print 14 % over paper; label font 13 px/16 px, ink.
- Content (padding `4px 7px`): title (weight 500, wraps anywhere), then `HH:MM–HH:MM` (12 px,
  tabular, print). Card height < 56 px: title one line, ellipsis. < 40 px: one row, title then
  start time, the `–end` part hidden, padding `0 7px`. < 12 px: content hidden.
- **On** (cursor in the time block column, not in text mode, card overlaps the cursor block):
  background print, text paper.
- Resize handles: 9 px strips at the top and bottom edges (overhanging 6 px), `ns-resize` cursor,
  with a 20×2 px print pill shown on hover or when the card is on.
- Text mode: layer at opacity 0.38, cards ignore the pointer.
- Times print through `clock` (`entry:70`): `HH:MM`, hours mod 24, so an end of 1440 reads
  `00:00`.

### 7.2 Create

- `o` in the time block column: over the cursor block `[start, end)`.
- Block-visual `Enter`/`b`, or a drag in the plan column: over the range.
- Place mode put-down over a range (§8.3), titled after the first carried line, no prompt.

If any time block overlaps (`isFree`, `entry:441`) → `overlaps <title>; time blocks never overlap`.
Otherwise the prompt `TIME BLOCK HH:MM–HH:MM` opens with an empty value (§7.6). Calendar events
never block creation.

### 7.3 Move: `J` (down) / `K` (up), time block column

Resolve the time block at the cursor (`timeBlockAt`, `entry:436`: the first time block,
sorted by start then longest first, that overlaps the cursor block). None → `calendar event, read
only here` if an event overlaps, else `no time block here`. Shift both ends by ± the **cursor
block's length**, via `setSpan` (§7.7). The cursor follows: `k = blockIndexOf(cursorBlock.start ±
length)`.

### 7.4 Resize, time block column

Delta = the cursor block's length: `>` end + Δ, `<` end − Δ, `(` start − Δ, `)` start + Δ. Same
resolution and messages as §7.3; the cursor stays.

### 7.5 Remove with confirm

`d` in the time block column on a timed block → resolve as §7.3 → confirm bar `REMOVE “<title>”?`
with the hint `<kbd>d</kbd> again to confirm · any other key keeps it`; status mode `CONFIRM`. The
next non-modifier key: `d` → remove, `removed <title>`; anything else → `kept`. The key is consumed
either way (`routes:23764`). One `d` asks; the keymap's `d d` reads as "ask, confirm".

### 7.6 Prompt bar (`routes:22960`, `routes:23749`)

A bar between the timeline and the status bar: label, then a text input that takes focus
(text font 16 px, height 34 px). Label `TIME BLOCK HH:MM–HH:MM` (new) or `RENAME` (prefilled with
the title, from `r`). Status mode `TITLE` with the ink chip. `Enter` → commit the trimmed value:
new → add the time block, empty → `Time block`; rename → set the title, empty → keep the old one.
`Esc` → close, nothing changes. Both refocus the timeline. A commit is one undo step. While the
prompt is open no app keys run; a mouse press on a block row closes it.

### 7.7 `setSpan` and pushing (`entry:444`)

1. Copy all time blocks of the day, sorted by start (then longest first); set the target's new
   `[start, end)`.
2. Fail if the new length < 5 minutes.
3. Walk forward from the target: while a later block overlaps its predecessor, shift it down by the
   overlap. Walk backward: while an earlier block overlaps its successor, shift it up. Order never
   changes; blocks never overlap afterwards.
4. Fail if any block leaves `[0, 1440]`.

Failure message (`routes:23697`): `that would push past the day's edge` when the new end > 1440 or
the new length ≥ 5; otherwise `too short`. Success: one undo step, reveal, message `<title>
HH:MM–HH:MM`, plus ` · pushed A, B` naming the other time blocks whose start changed.

### 7.8 Calendar events

Read-only, drawn per §5.5. They count as "filled" for `{`/`}`, colour the rows they overlap, and
never constrain time blocks.

## 8. Scheduling (`S` + key)

### 8.1 Start (`routes:23808`)

- Block mode: all lines of the cursor block. Normal mode in a block: the cursor line (§6.3).
- No lines → `nothing to schedule here`. A second key other than `t d m a` → nothing.
- Sets `carry = { ids, date: shown date, k, isVisual: false }`, mode block, reveal, focus timeline.

| Key   | Target                                                                                                                                                                                                                             |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S a` | this day's anytime, at once                                                                                                                                                                                                        |
| `S m` | anytime of **real today + 1** (not shown date + 1), at once                                                                                                                                                                        |
| `S d` | day picker starting at real today + 1 (§6.7); `Enter` → the pick's anytime                                                                                                                                                         |
| `S t` | place mode on **today's** timeline (§6.8). Shown date ≠ today → navigate to today, range on the block holding now. Shown date = today → range on the cursor block, or from anytime on `lastTimed` (or the block holding now if 0). |

### 8.2 Moving lines (`entry:492`, `routes:23831`)

For each carried line:

- Target date ≠ the line's date **and** its mark is `[ ] ` or `[/] ` → **migration**: the original
  stays, its mark becomes `[>] ` (indent and body kept); a new line `[ ] <body>` is added on the
  target date at the target minute, **without the indent**, with a new id and seq. A started task
  arrives as open.
- Otherwise: the line itself moves (date, `t`, new seq); text unchanged.

Then: one undo step, `carry = null`, mode block, message `moved` (one line) or `moved N lines`,
followed by `to`, `DOW D MON · ` when the target date differs (e.g. `TUE 8 DEC · `), and
`anytime` or `HH:MM`. Cursor: same date → the block holding the target minute; other date → `k`
unchanged. The view stays on the shown date. Because of the anytime rule (§6.1), `S a`, and any
scheduling that leaves the cursor at k = 0, ends in the anytime editor.

### 8.3 Put down in place mode (`routes:24107`)

Range minutes `a = first.start`, `o = last.end`.

- One block, not visual: move the lines to minute `a` on today (§8.2 applies, so a task carried
  from another day migrates).
- A range or visual: if a time block overlaps `[a, o)` → `overlaps <title>; time blocks never
  overlap` and stay in place mode. Else move the lines to `a` and create a time block `[a, o)`
  titled with the first carried line's body (text after the mark, trimmed), or `Time block` if
  empty. One undo step.

## 9. Entries

### 9.1 Encoding (`entry:379–422`)

`text = indent + mark + body`. Indent is spaces; level = `floor(indent / 2)`. The mark must follow
the indent directly and includes its trailing space. Marks, tested in this order:

| Mark   | Kind        | Meaning                                                 |
| ------ | ----------- | ------------------------------------------------------- |
| `[ ] ` | `task`      | task, open                                              |
| `[/] ` | `started`   | task, started                                           |
| `[x] ` | `done`      | task, done                                              |
| `[>] ` | `migrated`  | task, migrated (left behind by a move to another day)   |
| `[<] ` | `scheduled` | task, scheduled (no key sets it; typing or import only) |
| `[-] ` | `dropped`   | task, dropped                                           |
| `- `   | `note`      | note                                                    |
| `! `   | `idea`      | idea                                                    |
| `# `   | `h1`        | heading 1                                               |
| `## `  | `h2`        | heading 2                                               |
| `### ` | `h3`        | heading 3                                               |

No match → **plain** (no mark). `##x`, `[x]x`, `-x` are plain.

### 9.2 Cycles (`entry:474–491`)

Applied to the editor's cursor line; only the prefix (indent + mark) is replaced, the body and
caret stay (`routes:22571`, `routes:24415`).

| Key                  | Rule                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `Ctrl+K` cycle state | `[ ]` → `[/]` → `[x]` → `[ ]`; any other line (other states, note, idea, heading, plain) → `[ ]`    |
| `Ctrl+L` cycle type  | any task state → note `- `; note → idea `! `; idea → plain (mark removed); plain or heading → `[ ]` |
| `Ctrl+Shift+K` drop  | `[-]` → `[ ]`; anything else → `[-]`                                                                |

Indent is always kept. Becoming done plays the done animation (§11.4).

### 9.3 Block register: cut, yank, paste (`routes:23660–23687`)

- The register is vim's unnamed register, shared with yanks and deletes inside the editor.
- `d d` / `y y` (block mode): write the block's line texts joined by `\n` as linewise; `d d` also
  empties the block (one undo step). Message `N line cut|yanked` / `N lines cut|yanked`; empty block
  → `nothing in this block`.
- `p` / `P`: read the register, strip one trailing `\n`, split by `\n`, append after / prepend
  before the block's lines through `setBlockText` (§1.6), one undo step. Empty → `register is
  empty`.

## 10. Editor: markdown-style typing

### 10.1 Hidden prefix (`routes:22180`, `routes:22237`)

For every marked line, `[line start, mark end)` (indent and mark) is replaced by a glyph widget
(§11) and the line is tagged with its kind. The prefix characters never show. The caret and both
selection ends can never sit inside the prefix: they snap to the mark end. Indented plain lines
show their spaces.

### 10.2 Conversions while typing (`routes:22292`, `entry:510–531`)

On each typed character, the text from the line start to the caret is checked:

- A literal mark at the body start already is that entry (`[ ] `, `- `, `! `, `# ` …): it turns
  into a glyph at once.
- Shortcuts are rewritten: `* ` → `- ` (note), `x ` → `[ ] ` (task), `- [?] ` with `?` one of
  space `/ x > < -` → `[?] `.
- On a heading, typing `# ` at the body start goes one level deeper (h1 → h2 → h3; at h3 the
  `# ` disappears).
- On any marked line, typing a full mark or shortcut at the body start replaces the existing mark
  (task + `! ` → idea; note + `[x] ` → done; task + `- ` → note; task + `x ` → task).
- Only text before the caret counts, so this only fires while typing at the body start.

### 10.3 Enter (`routes:22249–22291`)

For a change that only inserts `\n` (plus optional spaces or tabs) at one point:

- **Empty entry** (the line is only indent + mark, newline at its end): no newline. Level 0 → the
  mark is removed (empty plain line). Level ≥ 1 → outdent: the line becomes the parent indent plus
  the continuation mark of the nearest line above at the parent indent (searching up, stopping at
  an unmarked or shallower line), or the parent indent plus the same mark if none is found.
- **Otherwise** the new line starts with a continuation (`entry:506`): any task state → `[ ] `,
  note → `- `, idea → `! `, all at the same indent; headings and plain → nothing.
- A newline inserted inside the hidden prefix gets no continuation.
- Vim `o` and `O` count: `O` gives the new line above the current line's continuation.

### 10.4 Tab / Shift+Tab (`routes:22326`)

Insert mode only. Tab adds two spaces at the start of every line the selection touches;
Shift+Tab removes two leading spaces where present. In normal mode Tab is the anytime toggle
(§6.3).

### 10.5 Backspace at the mark (`routes:22308`)

Empty selection with the caret exactly at the mark end: delete the mark, keep the indent (the
line becomes plain). Otherwise normal Backspace.

### 10.6 Headings (`routes:22361`, CSS `_1y6nk`, tokens §19)

|     | Font         | Size  | Line height     | Above | Below | Decoration (in the space above)                                                   |
| --- | ------------ | ----- | --------------- | ----- | ----- | --------------------------------------------------------------------------------- |
| h1  | heading, 400 | 64 px | ×1.05 = 67.2 px | 60 px | 6 px  | four 1 px `rule` lines, 4 px apart, starting 19 px below the line top, full width |
| h2  | heading, 400 | 42 px | ×1.1 = 46.2 px  | 46 px | 4 px  | dotted line: 1 px `rule` dots on a 4 px pitch, 18 px below the line top           |
| h3  | heading, 400 | 28 px | ×1.2 = 33.6 px  | 22 px | 2 px  | none                                                                              |

A heading that is a block's first line uses 32 px above and no decoration. Same rules in the
editor and the read view.

### 10.7 Inline formatting

None. Bodies render verbatim: no bold, italic, code, or links (the rich-text module is not loaded
by this route). Text wraps anywhere (`pre-wrap`, `overflow-wrap: anywhere`).

### 10.8 Editor visuals (`routes:22351`)

Line height 28 px, padding `0 12px 0 14px`, transparent background, no focus outline. Insert caret
2 px ink. Vim normal: block cursor with ink background and paper text; unfocused, a 1 px muted
outline. Selection print 28 %. Line wrapping on. Spellcheck, autocorrect, autocapitalize off.

## 11. Marks

### 11.1 Placement (CSS `_vjj9p`, `entry:597`, `entry:613`)

- **Level 0**: the 16×16 glyph sits in the sig column, centred: its left edge 23 px left of the
  body's left edge (`(sig + 16)/−2 − 1`), top 6 px below the line top.
- **Level ≥ 1**: inline in the text: a box `level × 2ch + 26px` wide (1.2em tall); the glyph at
  `x = level × 2ch`, vertically centred; the body follows the box.
- **Headings**: instead of a glyph, the text `H1`/`H2`/`H3` (label font 10 px/16 px, weight 500,
  letter-spacing 0.04em, centred in 24 px), left edge 27 px left of the body, `top = above +
  (lineHeight − 16)/2`.
- Plain lines have no mark.

### 11.2 Colours

Glyph colour is ink for every kind **except done, which is print** (`--mark-color`,
`entry-line-l8lUcyNl.css ._done_1y6nk_61`, `routes:22390`). A dropped line's whole text is struck
through. Carry previews are muted. The event glyph takes the event tone.

### 11.3 Glyph geometry, set P2 "Squares, crossed" (`glyphs`)

SVG `width 16, height 16, viewBox 0 0 16 16, fill none, stroke currentColor, stroke-width 1.5,
linecap round, linejoin round`. Paths marked **fill** use `fill currentColor, stroke none,
fill-rule evenodd`.

Shared pieces:

- `FRAME` (fill, evenodd ring 1.5 px thick, outer box 2…13.5 with corner radius 1):
  `M3 2H12.5A1 1 0 0 1 13.5 3V12.5A1 1 0 0 1 12.5 13.5H3A1 1 0 0 1 2 12.5V3A1 1 0 0 1 3 2ZM3.5 3.5H12V12H3.5Z`
- `SLASH` (stroke): `M5.75 9.75L9.75 5.75`

| Kind             | Paths                                                                                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| task (open)      | `FRAME`                                                                                                                                                                                                        |
| started          | `FRAME`, `SLASH`                                                                                                                                                                                               |
| done             | `FRAME`, `SLASH`, stroke `M5.75 5.75L9.75 9.75`                                                                                                                                                                |
| migrated         | `FRAME`, stroke `M7.25 6.25L9 8L7.25 9.75` (chevron right)                                                                                                                                                     |
| scheduled        | `FRAME`, stroke `M8.75 6.25L7 8L8.75 9.75` (chevron left)                                                                                                                                                      |
| dropped          | `FRAME`, fill `M5.5 7H10A0.5 0.5 0 0 1 10.5 7.5V8A0.5 0.5 0 0 1 10 8.5H5.5A0.5 0.5 0 0 1 5 8V7.5A0.5 0.5 0 0 1 5.5 7Z` (bar 5…10.5 × 7…8.5, r 0.5)                                                             |
| note             | fill `M2.5 7H13A0.5 0.5 0 0 1 13.5 7.5V8A0.5 0.5 0 0 1 13 8.5H2.5A0.5 0.5 0 0 1 2 8V7.5A0.5 0.5 0 0 1 2.5 7Z` (bar 2…13.5 × 7…8.5, r 0.5)                                                                      |
| idea             | stroke `M5.75 10.25V9.12A3.5 3.5 0 1 1 9.75 9.12V10.25H5.75Z` (bulb), fill `M6.5 12H9A0.5 0.5 0 0 1 9.5 12.5V13A0.5 0.5 0 0 1 9 13.5H6.5A0.5 0.5 0 0 1 6 13V12.5A0.5 0.5 0 0 1 6.5 12Z` (base 6…9.5 × 12…13.5) |
| event (calendar) | stroke `M7.75 2.75L12.75 12.75H2.75Z` (triangle)                                                                                                                                                               |

The set also defines `block` (fill, `M5 4H11A1 1 0 0 1 12 5V11A1 1 0 0 1 11 12H5A1 1 0 0 1 4 11V5A1 1 0 0 1 5 4Z`)
for time blocks on the marks page; the day view does not draw it.

### 11.4 Done animation (`routes:22137`, `routes:22191`)

When an edit in the editor turns a line into done (it was not done before), its glyph animates:
scale 0.6 rotate −14° → scale 1.35 rotate 6° at 45 % → scale 1; 420 ms, `cubic-bezier(0.2, 0.8,
0.2, 1)`. At the same time six 3 px print dots at radius 13 px (hexagon: 0°, ±60°, ±120°, 180°)
scale 0.35 → 1 and fade 1 → 0 over 520 ms, then disappear. Skipped under reduced motion.

## 12. Undo and redo

### 12.1 App level (`routes:23470`, `routes:23639`)

- A stack of whole-journal snapshots, max **100**; a new change clears redo.
- One step per: split, join, resolution change, time block create/move/resize/rename/remove, cut,
  paste, scheduling move, place put-down, RESET, and **one per editor session** (the first change
  after opening the editor pushes; later changes in the same session do not, `routes:23559`).
- `u` / `Ctrl-r` in block mode → `undone` / `redone`, or `nothing to undo` / `nothing to redo`.
  Only the journal is restored (all days); `k` is clamped to the block count; date, mode and
  column stay.

### 12.2 Inside the editor (`routes:24155`)

- Vim `u` / `Ctrl-r` use CodeMirror's history while it has steps (default grouping, 500 ms new-group
  delay, `routes:20127`).
- When CodeMirror has no undo step left, `u` falls through to the app: if this session already
  changed something, its snapshot is dropped first (the content already equals it), then the
  previous app step is undone. `Ctrl-r` falls through the same way when CodeMirror has no redo
  step. The editor then reopens on the same row and column, without scrolling, and the message
  stays.
- So `u` right after opening a block undoes the last app-level action (a split, a move…).

## 13. Key hints overlay (`routes:23323`, `routes:23174`)

### 13.1 Open and close

- `?` (block, block-visual, place, day picker) or `Ctrl+?` / `Ctrl+/` (every mode, also inside a
  block where `?` is vim search) cycles: closed → **inner** (the innermost scope) → **outer** (plus
  the outer scopes) → closed (`routes:23840`).
- `Esc` in block mode closes it. Other modes keep it open; it updates live as mode and context
  change.
- A pending prefix (`g d y z S`) shows the overlay on its own, listing only the continuations.
- Hidden while a prompt or confirm is open.

### 13.2 Content, built from the keymap data

- Mode id: `range` → `block-visual`; `text` → the vim mode (`normal`, `insert`, `visual`);
  `place` → `place`; `picker` → `day-picker`; else `block` (`routes:23440`).
- Context stack, outermost first (`routes:23451`):
    - day picker: `global, day`
    - block-visual, place: `global, day, timeline`
    - anytime (k = 0): `global, day, block, anytime`
    - block mode in the time block column: `global, day, timeline, plan`
    - otherwise: `global, day, timeline, text, block`
- Bindings for the mode whose command is not `proposed`. A binding is **effective** if, scanning
  the stack innermost-first, the first binding with its key belongs to it (inner shadows outer).
- Title: `<INNERMOST CONTEXT NAME> · <MODE NAME>`, uppercase (e.g. `BLOCK · BLOCK MODE`,
  `TIME BLOCK COLUMN · BLOCK MODE`).
- Sections: the innermost context (no heading); in outer state also every outer context with
  effective bindings, innermost first, headed by its uppercase name. Empty innermost section → `No
  keys of its own here.`
- In a section, a key sequence's first key becomes a **group row** (`g`, `+ go to`, count) when
  more than one sequence in that section starts with it; otherwise the bindings are listed, merged
  by command: keys joined with `/`, then the command label.
- A **to tag** follows the label when the command leads to a different mode (filled print tag,
  mode name without " mode", uppercase: `INSERT`, `BLOCK`, `PLACE`, `DAY PICKER`, `BLOCK VISUAL`,
  `NORMAL`) or changes focus (outlined tag: `TIME BLOCK COLUMN`, `TEXT COLUMN`, `ANYTIME ⇄
  TIMELINE`).
- Pending view: title = the prefix key in a `kbd` + the prefix name (`go to`, `delete`, `yank`,
  `schedule`, `view`); rows = the effective continuations, key without the prefix.
- Key glyphs: each space-separated press in its own `kbd`; `Enter` → `⏎`, `ArrowDown` → `↓`,
  `ArrowUp` → `↑`, `-` → `−`.

### 13.3 Look (CSS `_1vfea`)

Bottom-right, anchored to the dock just above the prompt/status bars, z 20. 1 px print border on
top and left only, paper, shadow `−4px −4px 14px` ink 8 %, padding `6px 12px 8px`, 13 px/20 px
text font, `max-height: 70vh`, scrolls. Title label font 11 px/18 px, weight 500, letter-spacing
0.1em, print; its `kbd` text font 700 13 px. Section headings label font 10 px/18 px, weight 500,
letter-spacing 0.1em, muted, 6 px above. Rows: two columns `6ch auto`, gap 12 px; keys bold; the
`/` separator muted; group labels print italic with a muted count; to tags label font 9.5 px/14 px
weight 500, letter-spacing 0.06em, padding `0 4px`, 6 px left margin.

## 14. Status bar and messages

### 14.1 Status bar (`routes:23040`, `routes:24960`)

`[MODE] location message`, 1 px print top border, min height 30 px, 14 px/28 px, items 14 px
apart, wraps.

- **Mode chip** (bold, letter-spacing 0.08em, padding `0 10px`, full height, print background,
  paper text; **ink** background for INSERT and TITLE):

    | State        | Chip                                    |
    | ------------ | --------------------------------------- |
    | confirm open | `CONFIRM`                               |
    | prompt open  | `TITLE`                                 |
    | text mode    | `NORMAL`, `INSERT` or `VISUAL` from vim |
    | block        | `BLOCK`                                 |
    | range        | `V-BLOCK`                               |
    | place        | `PLACE`, `V-PLACE` when visual          |
    | picker       | `PICK DAY`                              |

- **Location** (print, tabular, letter-spacing 0.04em):
    - picker: `WED 9 DEC` (the pick)
    - a shown range: `HH:MM–HH:MM (1H 30M)`
    - anytime: `ANYTIME · WED 9`
    - timed block: `HH:MM–HH:MM · 30M`, length via `resLabel` (so a joined 90-minute block reads
      `1.5H`)
    - plus ` · TIME BLOCK COLUMN` and ` · <title> HH:MM–HH:MM` in block mode in that column (§6.6)
    - plus ` · NOT SAVED` while storage is loading or failed
- **Message**: bold, `role=status`.

### 14.2 Message lifetime

Block mode clears the message on every key before handling it. Opening the editor, moving the
cursor with `j`/`k`, jumping to now, changing days in block mode, and `Esc` in block mode clear it
too. Messages set in other modes stay until one of those happens.

### 14.3 Message catalogue

| Message                                                                                                           | When                                                 |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `anytime is one block; Tab goes to the timeline`                                                                  | `j`/`k` past the anytime block                       |
| `top of the day` / `end of the day`                                                                               | `k`/`j` past the first/last timed block              |
| `5 minutes is the finest`                                                                                         | `+` at 5 min; `s` on a 5-minute block                |
| `an hour is the widest`                                                                                           | `-` at 60 min                                        |
| `the day block has no time`                                                                                       | `s` or `V` on anytime                                |
| `nothing to join`                                                                                                 | `J` on the last block                                |
| `undone` / `redone` / `nothing to undo` / `nothing to redo`                                                       | undo/redo                                            |
| `N line(s) cut` / `N line(s) yanked` / `nothing in this block`                                                    | `d d` / `y y`                                        |
| `register is empty`                                                                                               | `p` / `P`                                            |
| `line keys work in the text column: l`                                                                            | line key in the time block column                    |
| `time block keys work in the time block column: h`                                                                | time block key in the text column                    |
| `anytime has no time blocks`                                                                                      | `h` or plan-column `o` on anytime (unreachable, §20) |
| `no time block here` / `calendar event, read only here`                                                           | time block key without a time block                  |
| `<title> HH:MM–HH:MM[ · pushed A, B]`                                                                             | time block moved or resized                          |
| `that would push past the day's edge` / `too short`                                                               | move/resize refused                                  |
| `overlaps <title>; time blocks never overlap`                                                                     | create over an existing time block                   |
| `removed <title>` / `kept`                                                                                        | confirm answered                                     |
| `nothing to schedule here`                                                                                        | `S` with no lines                                    |
| `moved[ N lines] to [DOW D MON · ]anytime\|HH:MM`                                                                 | scheduling done                                      |
| `can't reach your journal yet; nothing is saved` and the `journal: …` / `a saved day could not be read: …` family | storage (§2.1)                                       |

## 15. Day header and day navigation

### 15.1 Day header (`routes:22634`, CSS `_7k5x3`)

Height `bar-size × 5.2` = 67.6 px; text font 13 px (`bar-size`), tabular, print; grid `auto 1fr
auto auto`, padding `0 16px`.

- **Date** (1 px `rule` right border, padding-right 18, gap 10): day number two-digit, text font
  700, 2.6em (33.8 px), letter-spacing −0.02em, ink; beside it the weekday name (`Wednesday`,
  1.2em, ink) over `DEC 2026 · W49` (letter-spacing 0.08em; ISO week, `entry:126`).
- **Day strip** (horizontal scroll, no scrollbar, 0.6em bottom padding): `daysAround(date, 8)`
  (`entry:137`): 17 weeks from Monday 8 weeks before to Sunday 8 weeks after. Each cell 3em wide:
  a top label (`W49` on Mondays, the month on the 1st, both joined by a space; 0.8em, muted,
  letter-spacing 0.04em), then a 2.4em box with the two-digit day, the weekday (`MON`, 0.72em,
  muted, letter-spacing 0.06em) and a 4 px dot.
    - weekend: day number muted · week start (non-empty label): 1 px `rule` line on the left ·
      filled (the day has lines or time blocks, `entry:161`): dot ink · today: box ink, text paper,
      number bold, dot paper if filled · shown: 1 px ink outline, number ink · hover: print 16 %.
    - Centres the shown day: instantly on first render and on resize, smoothly when the date
      changes. A wheel or touch scroll by the user stops the auto-centring until the date changes.
    - Click a cell → go to that day (§15.2).
- **Resolution** (1 px `rule` left border, padding-left 18): buttons `1H 30M 15M 5M`, 2.2em tall,
  1 px `rule` borders collapsed, padding `0 0.7em`, letter-spacing 0.06em; the current one
  print-filled with paper text. `LOCAL` (muted, letter-spacing 0.08em) after them when the day has
  its own cuts.
- **RESET** (sample mode only): resets the journal to `seed(today)` as one undo step, goes to
  today, block mode, cursor on the block holding now.

### 15.2 Day navigation (`routes:23615`)

`H` / `L` (block and normal mode) → shown date ∓ 1; a strip click → that date. The cursor keeps its
time of day: the new `k` is the block holding the anchor minute (§6.3 cursor line, else block
start). Text mode reopens the editor on the new day's block at row 0; block mode stays block mode
and clears the message. The URL becomes `/?date=YYYY-MM-DD`.

### 15.3 To now

`t` and `g t` (block mode): date → today, `k` = the block holding now, block mode, reveal, focus
the timeline.

## 16. Pointer (`routes:24730–24822`)

- **Press on a row's text column, ruler or sig** (any row, including anytime): if that block is
  already open in the editor, CodeMirror handles the click. Otherwise open the editor there at the
  **last row, column 0**. Any open prompt closes.
- **Press on a timed row's plan cell**:
    - On a resize handle → start a resize drag (below).
    - Otherwise: cursor to that block, time block column, block mode. If no time block covers the
      block, block-visual starts anchored there; dragging more than 3 px extends the range to the row
      under the pointer (timed rows only); release after a drag → the new-time-block prompt over the
      range; release without a drag → back to block mode on the anchor.
- **Press on a time block card**: cursor to the block holding its start, time block column, block
  mode.
- **Resize drag** on a card's handle: select the card as above, then while dragging snap the
  dragged edge to the row under the pointer: its start if the pointer is in the row's upper half,
  else its end; the start edge only moves while `< end`, the end only while `> start`. The card
  previews live. Release → `setSpan` with pushing (§7.7), unless unchanged.
- Header buttons keep keyboard focus where it is.

## 17. Motion (`routes:24214–24333`)

Split, join and resolution changes carry a `motion` effect with an anchor (the cursor line, or the
cursor block's start minute). Timings `move 190 ms`, `enter 170 ms`, `leave 120 ms`, easing
`cubic-bezier(0.2, 0.8, 0.2, 1)`.

1. Before the change: record the screen y of the anchor (the editor caret, the anchor line, or the
   anchor minute's y), every visible row (by start minute), line (by id), event head and time block
   card.
2. After: adjust `scrollTop` so the anchor keeps its screen y.
3. Rows that persist slide from their old y (translateY, 190 ms). New visible rows fade in from
   `opacity 0, translateY(−6px)` (170 ms, 40 ms delay). Rows that vanished are drawn as fading
   copies at their old place (0.9 → 0 opacity, 120 ms, ease-out). Lines and event heads slide from
   their old y relative to their row. Time block cards animate top and height (190 ms).
4. If the anchor was off-screen before, reveal the cursor row afterwards.

Under `prefers-reduced-motion: reduce` none of this, the done animation, or smooth scrolling runs.
Rows fade their opacity over 120 ms when they dim or undim.

## 18. Theme (`index:19057–19129`)

The prototype's scheme hook:

- Stored choice `localStorage["dotnotes-scheme"]`: `"light"`, `"dark"`, or absent.
- Absent → follow the OS (`prefers-color-scheme: dark`), live: an OS change re-renders at once.
- The control is one button in the app header's menu popover, labelled `DARK`/`LIGHT` with a moon
  or sun icon; it flips to the opposite of the shown scheme and stores it. Once stored, there is no
  way back to following the OS.
- All colours are `light-dark()` pairs (§19), so the switch is instant.

Port target (from the brief, not the prototype): a three-way control **dark / system / light** in
the header, default system, follows the OS live in system, persisted. Icons from the prototype
(16×16, stroke 1.4, round caps): moon `M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z`; sun
circle `cx 8 cy 8 r 3` plus rays `M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3`.

App header (`index:18997`, CSS `_1rpoe`): 40 px, paper, 1 px print bottom border, padding `0 8px
0 14px`; brand mark (16×18, rect `1.5,1.5 13×15 rx 1.5` + line `M1.5 9h13`, print stroke 1.5) and
`nichi` in the heading font 24 px, ink, letter-spacing 0.01em; menu button 28×28 at the right.

## 19. Design tokens

### 19.1 Colours

Base pairs (`index-DejZAxPj.css :root`):

| Token                  | Light     | Dark      |
| ---------------------- | --------- | --------- |
| `paper` (background)   | `#f7f7f3` | `#151817` |
| `ink` (text)           | `#1f2328` | `#e3e4df` |
| `print` (accent, teal) | `#37726a` | `#7db3a9` |
| `muted`                | `#6a6f73` | `#969a9c` |

Derived (CSS expression → value; `#rrggbbaa` keeps the alpha, "on paper" is the flattened colour):

| Token / use                | Expression                         | Light                            | Dark                      |
| -------------------------- | ---------------------------------- | -------------------------------- | ------------------------- |
| `hair` (global)            | print 22 %                         | `#37726a38` · on paper `#cddad5` | `#7db3a938` · `#2c3a37`   |
| `hair` inside the day page | print 16 %                         | `#37726a29` · `#d8e2dd`          | `#7db3a929` · `#26312e`   |
| `rule`                     | print 45 %                         | `#37726a73` · `#a1bbb5`          | `#7db3a973` · `#445e59`   |
| `print-60`                 | print 70 % over paper              | `#719a93`                        | `#5e857d`                 |
| hour row border            | print 75 %                         | `#37726abf` · `#67938c`          | `#7db3a9bf` · `#638c85`   |
| minute row border (dashed) | print 30 %                         | `#37726a4d` · `#bdcfca`          | `#7db3a94d` · `#344743`   |
| time block card            | print 14 % over paper              | `#dce4e0`                        | `#242e2b`                 |
| text selection             | print 28 %                         | `#37726a47` · `#c1d2cd`          | `#7db3a947` · `#324340`   |
| selected rows tint         | ink 10 %                           | `#1f23281a` · `#e1e2df`          | `#e3e4df1a` · `#2a2c2b`   |
| range frame in plan column | ink 6 % over paper                 | `#eaeae7`                        | `#212423`                 |
| hover                      | print 14 % (16 % in the day strip) | `#37726a24`                      | `#7db3a924`               |
| scrollbar thumb / hover    | print 35 % / 65 %                  | `#37726a59` / `#37726aa6`        | `#7db3a959` / `#7db3a9a6` |
| overlay shadows            | ink 14 % (picker), 8 % (hints)     | `#1f232824` / `#1f232814`        | `#e3e4df24` / `#e3e4df14` |
| clash badge                | fixed                              | `#a1361f`                        | `#f08c70`                 |

Calendar colours by hue (`oklch`, converted to sRGB):

| Use                 | Expression (light / dark)                | Hue 50 (Personal) L / D | Hue 250 (Work) L / D  | Hue 160 (other) L / D |
| ------------------- | ---------------------------------------- | ----------------------- | --------------------- | --------------------- |
| row fill, one event | `oklch(.95 .03 h)` / `oklch(.27 .035 h)` | `#ffe9dd` / `#342117`   | `#e0f1ff` / `#192837` | `#def5e8` / `#162c20` |
| row fill, clash     | `oklch(.89 .05 h)` / `oklch(.33 .05 h)`  | `#f7d2be` / `#4a2d1d`   | `#c3defb` / `#21374e` | `#bfe6d0` / `#1c3d2c` |
| event head tone     | `oklch(.45 .1 h)` / `oklch(.8 .08 h)`    | `#80421a` / `#e9af90`   | `#23588a` / `#97c2f0` | `#056641` / `#90ceac` |

### 19.2 Type

| Role    | Family (fallbacks)                                                                            | Use                                                         |
| ------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| text    | **TX-02 Condensed** 400/700 (`ui-monospace, Menlo, monospace`); woff2 files ship in `assets/` | body 16 px/28 px, ligatures off; header 13 px; status 14 px |
| label   | **Jost** 400/500 from Google Fonts (`Helvetica Neue, Arial, sans-serif`)                      | ruler, events, cards, tags, hint titles, picker labels      |
| heading | **Instrument Serif** 400 (`Georgia, serif`); woff2 in `assets/`                               | headings, app name                                          |

Sizes: see each component. Tabular numbers wherever times or dates show.

### 19.3 Spacing and sizes

| Token                          | Value                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| `--header-height` (app header) | 40 px                                                                                       |
| `--bar-size` (day header base) | 13 px → header 67.6 px                                                                      |
| `--ruler`                      | 92 px                                                                                       |
| `--plan`                       | 132 px                                                                                      |
| `--sig`                        | 28 px                                                                                       |
| `--gut` (text left padding)    | 14 px; right padding 12 px                                                                  |
| `--plan-inset`                 | 4 px                                                                                        |
| line height                    | 28 px                                                                                       |
| row min height                 | 28 px timed, 56 px anytime                                                                  |
| `--h1/2/3-size`                | 64 / 42 / 28 px                                                                             |
| `--h1/2/3-lh`                  | 1.05 / 1.1 / 1.2                                                                            |
| `--h1/2/3-above`, `-below`     | 60/6, 46/4, 22/2 px; first heading above 32 px                                              |
| wide breakpoint                | 1280 px                                                                                     |
| pane split (narrow)            | anytime 35 : timeline 65                                                                    |
| timeline tail                  | 45vh                                                                                        |
| prompt bar                     | min 34 px; status bar min 30 px                                                             |
| scrollbars                     | 6 px                                                                                        |
| z-order                        | rows 0, row text 1, layers 3, plan cursor 4, now line and plan range 5, hints 20, picker 30 |

## 20. Keys that work but are missing from the keymap data

| Key                 | Where             | Does                                                                                                            |
| ------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `v`                 | block             | starts block-visual like `V` (`routes:23981`)                                                                   |
| `v`                 | block-visual      | cancels like `V`/`Esc`                                                                                          |
| `b`                 | block-visual      | makes the time block like `Enter` (`routes:24036`)                                                              |
| `↑` `↓`             | every mode        | normalised to `k`/`j` (`routes:24405`): previous/next block, picker week, place, range, normal-mode block edges |
| `Ctrl+/`            | every mode        | same as `Ctrl+?`                                                                                                |
| `?`                 | place, day picker | cycles hints (data lists block and block-visual only)                                                           |
| `Esc`               | block             | clears the message and closes hints                                                                             |
| `Ctrl-d` / `Ctrl-u` | place             | move by half a page                                                                                             |
| `S Esc`             | normal            | cancels the pending `S`                                                                                         |
| `Tab` / `Shift+Tab` | insert            | indent / outdent the selected lines by 2 spaces (§10.4)                                                         |
| `Backspace`         | insert            | at the mark end, removes the mark (§10.5)                                                                       |
| `Enter`             | insert            | entry continuation / outdent (§10.3)                                                                            |
| `:wq` `:x`          | normal            | leave the block (data lists `:wq` only); `:w` `:W` `:wa` do nothing                                             |
| any key             | confirm           | consumed; only `d` confirms                                                                                     |
| `Enter` / `Esc`     | prompt            | commit / cancel                                                                                                 |

The data's `h` binding in the `anytime` context (`anytime.noTimeBlocks`) is unreachable: anytime is
always in the editor, where `h` is vim's. Vim's own default keymap (`routes:76`…, arrows, `<C-[>`,
`s`, `S` …) is the library's and not prototype configuration.

## 21. Where the prototype differs from the brief or the keymap data

- **Mark colour**: not one colour; done glyphs are print, all others ink (§11.2).
- **Theme**: a two-way toggle in the menu popover that cannot return to "system" (§18). The
  three-way header control is a port target.
- **Remove time block**: a single `d` asks, the next `d` confirms; the data's `d d` reads that way.
- **`S m`** goes to real today + 1, and `S d` seeds the picker from real today + 1, regardless of
  the shown day.
- **Migration** happens on any move of an open or started task to another day: `S m`, `S d`, and
  `S t` from another day. The new copy loses its indent; a started task arrives open.
- **Resolution is undoable** and global; `nichi-zoom` overrides the journal's saved `res` at load.

## 22. Ambiguities

- **Indentation on Enter**: the extension list has no default keymap, so Enter in insert mode is
  probably a plain `\n`. The continuation filter accepts `\n` plus spaces/tabs; if vim `o` or a
  platform Enter inserts the line's indent too, the continuation (which carries its own indent)
  would double it. Best reading: no indentation is inserted, and the continuation supplies it.
- **Backspace precedence**: the mark-removing Backspace is a highest-precedence CodeMirror keymap.
  Whether it also fires in vim normal mode (where vim maps `<BS>` to `h`) depends on handler order.
  Best reading: it only matters in insert mode; in normal mode the caret cannot sit at the mark end
  with vim's block cursor and `<BS>` moves left.
- **Vim undo grouping**: CodeMirror history with default 500 ms grouping under the vim layer; how
  an insert session groups depends on the library. Best reading: one vim insert session = one vim
  undo step, as in vim.
- **Prompt caret**: the rename input is prefilled and focused; the caret position is the browser
  default.
- **Visual-mode Tab** passes to the browser (no app or editor binding).
- **`cutsOf` with cuts starting above 0** is defensive code; split and join always store full
  lists from 0 to 1440.

## 23. Port hazards

- **Line identity**: `setBlockText` matches lines by exact text. Any edit to a line gives it a new
  id and resets its minute to the previous line's minute (or the block start). Only untouched lines
  keep their precise `t`. Reproduce this, or decide deliberately to track ids through edits.
- **Uncontrolled editor**: the editor reads the block once per open and writes on every change;
  external journal changes while it is open are not shown (and remote snapshots are dropped
  outside block mode, §2.1).
- **Two-level undo**: CodeMirror history inside a session, whole-journal snapshots outside, with
  the fall-through of §12.2. A Rust editor needs its own per-session history with the same
  boundary.
- **Vim**: the prototype relies on `@replit/codemirror-vim` for normal/insert/visual, counts,
  operators, registers, ex commands, the fat cursor and the command line. The app only needs: an
  "idle" check, the vim mode, the unnamed register (read/write linewise), `handleKey` for `I A o O
  i`, and ex commands `w`/`wq`/`x`.
- **CodeMirror features used**: replace decorations for the prefix (§10.1), a selection filter to
  keep the caret out of it, transaction filters for Enter and typed conversions, line wrapping,
  line attributes for heading/done/dropped styling, `coordsAtPos` for motion anchors.
- **Layout is DOM-measured**: time block cards, the range tag, pointer snapping, half-page moves
  and motion all read row geometry after layout (§5.7). Uniform flex rows (§5.3) mean minutes map
  to y per row, not linearly over the day.
- **Times are local**: dates are local `YYYY-MM-DD`, minutes from local midnight; no time zones,
  no DST handling.

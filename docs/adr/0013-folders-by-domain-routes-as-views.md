# 13. Folders by domain in the core, routes as views in the app

- Status: Accepted
- Date: 2026-12-10

## Context

This record decides how the code inside `packages/core` and `apps/nichi/src` is split into folders. The core holds pure TypeScript for the data and its rules. The app holds the React views over it, and TanStack Router builds its routes from the files in `routes/`.

## Options

- **Folders by layer.** The core splits into `model/`, `commands/`, `format/` and `merge/`. The app splits into `components/` for styled building blocks and `partials/` for compositions.
- **Folders by domain in the core, by view in the app.** Each core folder is a glossary term, such as `entry/` or `time-block/`. Each view gets a folder of its own, such as `views/day/`.
- **Folders by domain in the core, routes as views in the app.** The core is grouped as in the second option. In the app, a route file is the view and composes shared components.

## Decision

The core is grouped by domain, and in the app the routes are the views.

```
packages/core/src/
├── day/
│   ├── day.ts               the day schema
│   ├── day-file.ts          parse a day file, splice changes back
│   └── merge.ts             three-way merge of a day's text
├── entry/
│   ├── entry.ts             entry schema, task state and type cycles
│   └── entry.test.ts
├── time-block/
│   ├── time-block.ts        time block schema, stretch with push
│   └── time-block.test.ts
├── timeline/
│   ├── minute.ts
│   └── blocks.ts            resolution, blocks, split and join
├── keymap/
├── storage/
└── index.ts

apps/nichi/src/
├── routes/
│   ├── __root.tsx
│   ├── index.tsx            the day view
│   ├── -day-view/           pieces only the day view uses
│   │   └── use-day-cursor.ts
│   ├── week.tsx             the week view
│   └── notes.tsx            the notes view
├── components/
│   ├── block-editor/
│   │   ├── block-editor.tsx
│   │   ├── block-editor.module.css
│   │   └── index.ts
│   ├── timeline-pane/
│   ├── week-strip/
│   └── status-line/
├── store/
└── api/
```

- In the core, layers separate little: every file is pure TypeScript, and a change to time blocks would touch `model/`, `commands/` and `format/` at once.
- Domain folders take their names from the glossary, so code and docs share one vocabulary.
- A folder name never carries a second meaning next to another. The day file is how a day is written down, so its parsing and merging live in `day/`, not in a `day-file/` folder beside it.
- The core has no screens. An entry is the same entry in every view. View folders would duplicate its rules or push them into a shared folder that holds almost everything.
- The file-based router already groups the app by view. A `views/` folder would repeat that grouping, with a component per route that only passes through.

## Consequences

- `packages/core/src` has one folder per domain: `day/`, `entry/`, `time-block/`, `timeline/`, `keymap/` and `storage/`. A command lives in the domain it changes.
- Imports between core folders go through the package's `#/` alias; siblings import with `./`.
- Each view is a route file in `apps/nichi/src/routes/`, composing components from `components/`.
- A route keeps pieces only it uses in a folder or file whose name starts with `-`, which TanStack Router leaves out of the route tree.
- Every component lives in `apps/nichi/src/components/`, including one that only one view uses.
- Enforced by: review.

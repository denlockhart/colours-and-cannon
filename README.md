# Colours & Cannon

An illustrated field manual and battle companion for Napoleonic and Civil War tabletop battles with 15 mm miniatures. Read the nine chapters in order, follow links between rules or open the quick reference at the table. Bookmarks and the grid or list preference stay in the current browser.

**Play a battle** — start a shared-phone battle, build two armies, assign secret entrances, resolve activations and finish when one side has routed half the opposing units. The companion states how many inches a unit can move. Saved battles can be resumed, renamed or deleted on the device. The same rules engine runs under Node for tests. Developers can open `/dev.html` from `npm run dev` or run `npm run simulate`.

## Why build this?

Let players keep their attention on the miniatures while one shared phone manages time, hidden information and combat bookkeeping. The [gameplay plan](docs/gameplay.md) links each decision at the table to a view, implementation task and verification case.

## Pick up the next task

The [contribution guide](CONTRIBUTING.md) provides a sample prompt and fork instructions. **Every change must keep the project purpose, direction, goals, statuses and task list current.** Follow the [maintenance checklist](AGENTS.md#maintain-the-project-record-on-every-change).

Read the [shared instructions](AGENTS.md), [status and ordered task list](TASKS.md) and [design brief](docs/design.md). Codex, Copilot, Claude Code, Cursor and Gemini have repository entry points. Other assistants can start at `AGENTS.md`.

On a current checkout, run `npm run next` with Node 24 and an authenticated GitHub CLI. It lists open PRs including drafts and recommends the first unclaimed task with completed prerequisites. Review the PRs for scope overlap before starting. If GitHub CLI is unavailable, use the [open PR list](https://github.com/megazear7/colours-and-cannon/pulls?q=is%3Apr+is%3Aopen) and apply the same rule manually.

Include every claimed task ID in the PR title or description. Update the ledger in the same PR and run `npm run check:tasks` to validate it offline. Neither command needs an npm install.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Edit chapter text and cross-references in [src/rules.js](src/rules.js). Keep the corresponding reminders in [src/reference.js](src/reference.js) in sync. Chapter IDs are used for links and saved bookmarks.

## Build and preview

```sh
npm run build
npm run preview
```

Vite builds a static site in `dist/`. Netlify can use the included [netlify.toml](netlify.toml) at the site root. No API, credentials or external font services are required.

The production build precaches the rulebook, battle companion, fonts and illustrations on the first successful online visit. It tries the network first and falls back to the cached build when offline. Battle saves stay in IndexedDB on the device and are not written into the service-worker cache. The service worker requires HTTPS or localhost and stays off during development.

## Browser tests

```sh
npx playwright install chromium
npm test
```

To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable instead. `npm test` runs the Node engine tests, then a fresh production build on port 4173. Browser tests cover chapter links, keyboard and mobile navigation, saved preferences, offline reading, army setup, numbered entrances, the rout bar, saved battles and the unit-card rings. Developer-mode tests run against the Vite server and check that production `dist/` omits `dev.html`.

## Artwork and type

The battlefield panorama and illustrated chapter plates were created for this rulebook. The app bundles EB Garamond, Source Sans 3 and Lucide icons. Their licence notices ship in [public/licenses](public/licenses).
